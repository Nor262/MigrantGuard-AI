// The rights agent pipeline. Each layer is one step here; details live in sibling modules.
import { NextRequest, NextResponse } from 'next/server';
import { readScans, validateAndPrepareAttachments } from '@/lib/ai/attachments';
import { routeAiQuery, type RouteTier } from '@/lib/ai/cache-router';
import { estimateTokens, getGeminiClient } from '@/lib/ai/client';
import { maskPii } from '@/lib/ai/mask';
import {
  buildRightsAgentSystemPrompt,
  buildRightsAgentUserPrompt,
  LOCALIZED_DISCLAIMERS,
  PROMPT_REGISTRY_VERSION,
} from '@/lib/ai/prompts';
import { retrieveBitemporalRag } from '@/lib/ai/rag';
import { findEvidence } from '@/lib/ai/evidence';
import { coverage } from '@/lib/ai/passages';
import { getGeminiToolDeclarations, type AiCallerRole } from '@/lib/ai/tools';
import { authenticateRequest, jsonResponse, SECURITY_HEADERS, verifySameOrigin } from '@/lib/api-helpers';
import { checkRateLimit, getServerStore, recordAudit, ROLE_RATE_LIMITS } from '@/lib/server-store';
import { aiMeta, attachmentsSummary, send, track, type AgentContext } from './context';
import { buildDeterministicFallback, buildMultimodalUserContent } from './content';
import { bufferedAnswer, streamAnswer, type Generation } from './generate';
import { DEFAULT_OCR_QUESTIONS, parseAgentRequest } from './request';
import { cachedReply, distressReply, injectionReply, unsupportedReply } from './shortcuts';
import { evidenceReply, noEvidenceReply, withQuotes } from './evidence-reply';

export async function handleAgentRequest(req: NextRequest) {
  const startedAt = Date.now();

  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }

  // Layer 5 — Auth & Role-based Sliding-Window Rate Limiting
  const { session } = authenticateRequest(req);
  const role: AiCallerRole = session?.role ?? 'guest';
  const actorId = session?.sub ?? 'guest-local';
  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    req.headers.get('x-real-ip')?.trim() ||
    'local';
  const rateLimitKey = `${role}:${session ? actorId : clientIp}:agent`;
  const limitPerMin = ROLE_RATE_LIMITS[role];
  const rl = checkRateLimit(rateLimitKey, limitPerMin, 60_000);

  if (!rl.allowed) return rateLimited(startedAt, role, rl);

  const parsed = await parseAgentRequest(req);
  if (!parsed.ok) {
    return jsonResponse({ error: parsed.error }, 400);
  }
  const {
    countryCode,
    asOfDate,
    lang,
    shortfallSummary,
    contractSnippet,
    stream: wantStream,
    rawAttachments,
  } = parsed.data;

  // Validate & prepare multimodal attachments (JPG/PNG/WebP/PDF/TXT/MD/CSV with magic-byte checks)
  const attResult = validateAndPrepareAttachments(rawAttachments);
  if (!attResult.ok) {
    if (attResult.blockedInjection) {
      recordAudit(getServerStore(), {
        actorId,
        actorRole: role === 'guest' ? 'worker' : role,
        action: 'Chặn chỉ thị tiêm nhiễm trong tệp đính kèm',
        target: '/api/agent',
        outcome: 'denied',
        detail: 'Phát hiện mẫu prompt injection trong tệp văn bản tải lên.',
      });
    }
    return jsonResponse({ error: attResult.error }, 400);
  }

  const attachments = attResult.attachments;
  const hasAttachments = attachments.length > 0;
  const question = parsed.data.question || (hasAttachments ? DEFAULT_OCR_QUESTIONS[lang] : '');
  if (!question) {
    return jsonResponse({ error: 'Hãy nhập câu hỏi hoặc đính kèm ảnh/PDF hợp đồng để kiểm tra.' }, 400);
  }

  const ctx: AgentContext = {
    startedAt,
    role,
    actorId,
    lang,
    countryCode,
    asOfDate,
    wantStream,
    attachments,
    rateLimit: rl,
  };
  const unread = await readScans(attachments);
  if (unread) return jsonResponse({ error: unread }, 400);

  const store = getServerStore();
  const disclaimer = LOCALIZED_DISCLAIMERS[lang] ?? LOCALIZED_DISCLAIMERS.vi;

  // Combine extracted text from text attachments into ephemeral contract snippet for RAG & distress checks
  const fullContractContext = [
    contractSnippet,
    attachments
      .filter((a) => a.extractedText)
      .map((a) => `[Document: ${a.name}]\n${a.extractedText}`)
      .join('\n\n'),
  ]
    .filter(Boolean)
    .join('\n\n')
    .slice(0, 12_000);

  const distress = await distressReply(ctx, question, fullContractContext);
  if (distress) return distress;

  const blocked = injectionReply(ctx, `${question}\n${contractSnippet}`);
  if (blocked) return blocked;

  // Layer 6c — Pre-LLM PII Redaction
  const [piiQuestion, piiShortfall, piiContract] = await Promise.all(
    [question, shortfallSummary, fullContractContext].map(maskPii),
  );
  // Attached text is sent to the model on its own, so it is masked on its own too.
  for (const file of attachments) {
    if (file.extractedText) file.extractedText = (await maskPii(file.extractedText)).redactedText;
  }
  const guardrailFlags: string[] = [];
  const totalPiiRedacted =
    piiQuestion.redactedCategories.length +
    piiShortfall.redactedCategories.length +
    piiContract.redactedCategories.length +
    attachments.reduce((s, a) => s + a.piiRedactedCount, 0);
  if (totalPiiRedacted > 0) {
    guardrailFlags.push(`pii_redacted:${totalPiiRedacted}`);
  }
  if (hasAttachments) {
    guardrailFlags.push(`ephemeral_z0_ocr:${attachments.length}`);
  }

  // Layer 3 — Hybrid Bitemporal RAG (Hard Jurisdiction Pre-Filter + BM25 + Gemini Embedding RRF)
  const rag = await retrieveBitemporalRag({
    lawPacks: store.lawPacks,
    countryCode,
    asOfDate,
    query: piiQuestion.redactedText,
    contractSnippet: piiContract.redactedText || undefined,
    topK: 4,
    enableVectorEmbedding: true,
  });

  // Approved source texts, quoted as they are.
  const evidence = await findEvidence(piiQuestion.redactedText, countryCode);
  const approvedLawPack = rag.lawQuery.lawPack;
  const approvedRules = rag.lawQuery.rules;
  if (!rag.lawQuery.supported || !approvedLawPack)
    return evidence.length
      ? evidenceReply(ctx, guardrailFlags, evidence)
      : unsupportedReply(ctx, guardrailFlags);

  const lawPackLabel = `${approvedLawPack.countryName} ${approvedLawPack.version}`;

  // Layer 7a — NEVER cache personal Z0 contract/attachment requests
  const isCacheEligible = !hasAttachments && !piiContract.redactedText && !piiShortfall.redactedText;
  if (isCacheEligible) {
    const hit = cachedReply(ctx, {
      lawPackVersion: approvedLawPack.version,
      lawPackLabel,
      query: piiQuestion.redactedText,
      queryEmbedding: rag.queryEmbedding,
      retrievalMode: rag.retrievalMode,
      guardrailFlags,
    });
    if (hit) return hit;
  }

  // Layer 7b — Complexity-Aware Model Router
  const route = routeAiQuery({
    question: piiQuestion.redactedText,
    shortfallSummary: piiShortfall.redactedText,
    contractSnippet: piiContract.redactedText,
    hasAttachments,
    role,
  });

  // Layer 2 — Versioned 8-Language System Prompt + Delimited User Prompt
  const retrievedContextText = rag.chunks
    .map(
      (c, i) =>
        `[Chunk ${i + 1} | ruleId=${c.ruleId ?? 'contract_z0'} | source=${c.sourceCitation} | score=${c.score}]\n${c.title}: ${c.text}`,
    )
    .join('\n\n');

  const systemInstruction = buildRightsAgentSystemPrompt({
    lang,
    role,
    countryName: approvedLawPack.countryName,
    countryCode,
    lawPackVersion: approvedLawPack.version,
    asOfDate,
    retrievedContext: withQuotes(retrievedContextText, evidence),
    shortfallSummary: piiShortfall.redactedText,
    toolsEnabled: route.enableTools,
    hasAttachments,
  });

  const userPromptText = buildRightsAgentUserPrompt({
    redactedQuestion: piiQuestion.redactedText,
    countryName: approvedLawPack.countryName,
    countryCode,
    lawPackVersion: approvedLawPack.version,
    asOfDate,
    retrievedContext: retrievedContextText,
    shortfallSummary: piiShortfall.redactedText,
  });

  // Without any evidence the answer is a refusal, not a list of unrelated rules.
  const relevant = rag.chunks.some((c) => coverage(piiQuestion.redactedText, `${c.title} ${c.text}`) > 0);
  if (!evidence.length && !relevant && !hasAttachments && !piiShortfall.redactedText && !contractSnippet)
    return noEvidenceReply(ctx, lawPackLabel, guardrailFlags);

  const rulesAnswer = buildDeterministicFallback({
    countryName: approvedLawPack.countryName,
    lawPackVersion: approvedLawPack.version,
    effectiveFrom: approvedLawPack.effectiveFrom,
    chunks: rag.chunks,
    shortfallSummary: piiShortfall.redactedText,
    hasAttachments,
    lang,
  });
  const fallbackAnswer = withQuotes(rulesAnswer, evidence);

  // Layer 1 — Gemini Client Check
  const ai = getGeminiClient();
  if (!ai) {
    const code = 'MISSING_API_KEY';
    const message =
      lang === 'en'
        ? 'Gemini API key is not configured on the server; showing deterministic verified Law Pack rules.'
        : 'Chưa cấu hình GEMINI_API_KEY trên máy chủ; đang hiển thị đối chiếu quy tắc xác định từ Gói luật đã duyệt.';
    const payload = {
      safetyAlert: false,
      supported: true,
      lawPackVersion: lawPackLabel,
      answer: fallbackAnswer,
      citations: [
        ...evidence.map((e) => e.citation),
        ...approvedRules.map((r) => `${r.title} · ${r.sourceCitation}`),
      ],
      emergencyChannels: [],
      disclaimer,
      aiEnhanced: false,
      aiNotice: message,
      aiErrorCode: code,
      attachmentsSummary: attachmentsSummary(ctx),
      aiMeta: aiMeta(ctx, {
        routeTier: route.tier as RouteTier,
        model: route.model,
        retrievalMode: rag.retrievalMode,
        guardrailFlags,
        errorCode: code,
      }),
    };
    track(ctx, {
      status: 'fallback',
      errorCode: code,
      lawPackVersion: lawPackLabel,
      routeTier: route.tier,
      model: route.model,
      retrievalMode: rag.retrievalMode,
      guardrailFlags,
    });
    return send(ctx, payload, { code, message });
  }

  const generation: Generation = {
    ctx,
    ai,
    route,
    tools: route.enableTools ? getGeminiToolDeclarations(role) : undefined,
    systemInstruction,
    userContentParts: buildMultimodalUserContent(userPromptText, attachments, piiContract.redactedText),
    inputTokens:
      estimateTokens(
        systemInstruction +
          userPromptText +
          piiContract.redactedText +
          attachments.map((a) => a.extractedText ?? '').join(''),
      ),
    lawPackVersion: approvedLawPack.version,
    lawPackLabel,
    disclaimer,
    approvedRules,
    fallbackAnswer,
    guardrailFlags,
    retrievalMode: rag.retrievalMode,
    query: piiQuestion.redactedText,
    queryEmbedding: rag.queryEmbedding,
    isCacheEligible,
  };
  return wantStream ? streamAnswer(generation) : bufferedAnswer(generation);
}

function rateLimited(startedAt: number, role: AiCallerRole, rl: { limit: number; retryAfterSec: number }) {
  track(
    {
      startedAt,
      role,
      actorId: '',
      lang: 'vi',
      countryCode: 'N/A',
      asOfDate: '',
      wantStream: false,
      attachments: [],
      rateLimit: { limit: rl.limit, remaining: 0 },
    },
    { status: 'rate_limited', lawPackVersion: 'N/A', guardrailFlags: ['rate_limited'] },
  );
  return NextResponse.json(
    {
      error: `Bạn đã gửi quá số lượt cho phép (${rl.limit} lượt/phút). Vui lòng chờ ${rl.retryAfterSec} giây.`,
      retryAfterSec: rl.retryAfterSec,
    },
    {
      status: 429,
      headers: {
        ...SECURITY_HEADERS,
        'Retry-After': String(rl.retryAfterSec),
        'X-RateLimit-Limit': String(rl.limit),
        'X-RateLimit-Remaining': '0',
      },
    },
  );
}
