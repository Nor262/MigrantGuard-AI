// Answers that never reach the model: distress, injection, unsupported jurisdiction, cache hit.
import { getAiResponseCache, type RouteTier } from '@/lib/ai/cache-router';
import { detectPromptInjection, detectSafetyDistressMultilingual } from '@/lib/ai/guardrails';
import {
  LOCALIZED_DISCLAIMERS,
  LOCALIZED_DISTRESS_REPLY,
  LOCALIZED_INJECTION_BLOCKED,
  LOCALIZED_UNSUPPORTED_REPLY,
  PROMPT_REGISTRY_VERSION,
} from '@/lib/ai/prompts';
import { retrieveBitemporalRag } from '@/lib/ai/rag';
import { getServerStore, recordAudit } from '@/lib/server-store';
import { aiMeta, attachmentsSummary, send, track, type AgentContext } from './context';

const disclaimerFor = (ctx: AgentContext) => LOCALIZED_DISCLAIMERS[ctx.lang] ?? LOCALIZED_DISCLAIMERS.vi;

function emergencyChannelsFor(ctx: AgentContext) {
  const all = getServerStore().verifiedChannels;
  const own = all.filter((c) => c.countryCode === ctx.countryCode);
  if (own.length) return own;
  // Another country's hotline is named as such: the number does not work from elsewhere.
  return all
    .filter((c) => c.type === 'emergency')
    .map((c) => ({ ...c, name: `${c.name} (chỉ áp dụng tại ${c.countryName})` }));
}

/** Layer 6a — 8-language safety distress short-circuit (before any LLM call). */
export async function distressReply(ctx: AgentContext, question: string, contractContext: string) {
  const detected =
    detectSafetyDistressMultilingual(question) ||
    (contractContext ? detectSafetyDistressMultilingual(contractContext) : false);
  if (!detected) return null;

  const rag = await retrieveBitemporalRag({
    lawPacks: getServerStore().lawPacks,
    countryCode: ctx.countryCode,
    asOfDate: ctx.asOfDate,
    query: question,
    enableVectorEmbedding: false,
  });
  const flags = ['safety_distress_shortcircuit'];
  const payload = {
    safetyAlert: true,
    supported: rag.lawQuery.supported,
    lawPackVersion: rag.lawQuery.lawPack
      ? `${rag.lawQuery.lawPack.countryName} ${rag.lawQuery.lawPack.version}`
      : 'Chưa có gói luật duyệt',
    answer: LOCALIZED_DISTRESS_REPLY[ctx.lang] ?? LOCALIZED_DISTRESS_REPLY.vi,
    citations: rag.lawQuery.rules.map((r) => `${r.title} · ${r.sourceCitation}`),
    emergencyChannels: emergencyChannelsFor(ctx),
    disclaimer: disclaimerFor(ctx),
    aiEnhanced: false,
    attachmentsSummary: attachmentsSummary(ctx),
    aiMeta: aiMeta(ctx, { guardrailFlags: flags }),
  };
  track(ctx, {
    status: 'distress_shortcircuit',
    lawPackVersion: payload.lawPackVersion,
    guardrailFlags: flags,
  });
  return send(ctx, payload);
}

/** Layer 6b — prompt injection and jailbreak shield. */
export function injectionReply(ctx: AgentContext, userText: string) {
  const check = detectPromptInjection(userText);
  if (!check.flagged) return null;

  recordAudit(getServerStore(), {
    actorId: ctx.actorId,
    actorRole: ctx.role === 'guest' ? 'worker' : ctx.role,
    action: 'Chặn tấn công Prompt Injection',
    target: '/api/agent',
    outcome: 'denied',
    detail: `Mẫu vi phạm: ${check.matchedPattern ?? check.reason ?? 'injection'}`,
  });
  const flags = ['prompt_injection_blocked'];
  const payload = {
    safetyAlert: false,
    supported: true,
    lawPackVersion: 'Guardrail Shield',
    answer: LOCALIZED_INJECTION_BLOCKED[ctx.lang] ?? LOCALIZED_INJECTION_BLOCKED.vi,
    citations: [],
    emergencyChannels: [],
    disclaimer: disclaimerFor(ctx),
    aiEnhanced: false,
    guardrailBlocked: true,
    attachmentsSummary: attachmentsSummary(ctx),
    aiMeta: aiMeta(ctx, { guardrailFlags: flags }),
  };
  track(ctx, { status: 'blocked_injection', lawPackVersion: payload.lawPackVersion, guardrailFlags: flags });
  return send(ctx, payload);
}

export function unsupportedReply(ctx: AgentContext, guardrailFlags: string[]) {
  const flags = [...guardrailFlags, 'unsupported_jurisdiction'];
  const payload = {
    safetyAlert: false,
    supported: false,
    lawPackVersion: 'Chưa có gói luật duyệt',
    answer: LOCALIZED_UNSUPPORTED_REPLY[ctx.lang] ?? LOCALIZED_UNSUPPORTED_REPLY.vi,
    citations: [],
    emergencyChannels: emergencyChannelsFor(ctx),
    disclaimer: disclaimerFor(ctx),
    aiEnhanced: false,
    attachmentsSummary: attachmentsSummary(ctx),
    aiMeta: aiMeta(ctx, { guardrailFlags: flags }),
  };
  track(ctx, {
    status: 'unsupported_country',
    lawPackVersion: payload.lawPackVersion,
    guardrailFlags: flags,
  });
  return send(ctx, payload);
}

/** Layer 7a — version-aware exact + semantic cache. The caller decides eligibility. */
export function cachedReply(
  ctx: AgentContext,
  params: {
    lawPackVersion: string;
    lawPackLabel: string;
    query: string;
    queryEmbedding: number[] | null;
    retrievalMode: string;
    guardrailFlags: string[];
  },
) {
  const cached = getAiResponseCache().lookup({
    countryCode: ctx.countryCode,
    lawPackVersion: params.lawPackVersion,
    lang: ctx.lang,
    promptVersion: PROMPT_REGISTRY_VERSION,
    role: ctx.role,
    query: params.query,
    queryEmbedding: params.queryEmbedding,
  });
  if (!cached.hit || !cached.payload) return null;

  const hit = cached.payload;
  const payload = {
    safetyAlert: false,
    supported: true,
    lawPackVersion: hit.lawPackVersion,
    answer: hit.answer,
    citations: hit.citations,
    emergencyChannels: [],
    disclaimer: hit.disclaimer,
    aiEnhanced: true,
    attachmentsSummary: attachmentsSummary(ctx),
    aiMeta: aiMeta(ctx, {
      routeTier: 'cache' as RouteTier,
      model: hit.model,
      promptVersion: hit.promptVersion,
      retrievalMode: params.retrievalMode,
      cacheHit: true,
      cacheMatchType: cached.matchType,
      cacheSimilarity: cached.similarity,
      toolsCalled: hit.toolsCalled,
      guardrailFlags: params.guardrailFlags,
    }),
  };
  track(ctx, {
    status: 'cached',
    lawPackVersion: params.lawPackLabel,
    routeTier: 'cache',
    model: hit.model,
    retrievalMode: params.retrievalMode as never,
    cacheHit: true,
    cacheMatchType: cached.matchType,
    toolsCalled: hit.toolsCalled,
    guardrailFlags: params.guardrailFlags,
  });
  return send(ctx, payload);
}
