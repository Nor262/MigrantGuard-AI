// Model execution (streaming and buffered). Both end in the same guardrail + cache + telemetry step.
import { NextResponse } from 'next/server';
import { getAiResponseCache, routeAiQuery, type RouteTier } from '@/lib/ai/cache-router';
import {
  classifyAiError,
  estimateModelCostUsd,
  estimateTokens,
  executeWithRetryAndTimeout,
} from '@/lib/ai/client';
import { parseStructuredAgentJson, validateAndSanitizeAiOutput } from '@/lib/ai/guardrails';
import { PROMPT_REGISTRY_VERSION, RIGHTS_AGENT_OUTPUT_SCHEMA } from '@/lib/ai/prompts';
import type { getGeminiToolDeclarations, ToolTraceRecord } from '@/lib/ai/tools';
import { SECURITY_HEADERS } from '@/lib/api-helpers';
import type { LawRule } from '@/lib/types';
import {
  aiMeta,
  attachmentsSummary,
  formatSseEvent,
  rateLimitHeaders,
  sseHeaders,
  track,
  type AgentContext,
} from './context';
import { extractTextFromInteraction } from './content';
import { runToolLoop, type GeminiClient } from './tool-loop';

/** Everything prepared before the model is called. */
export interface Generation {
  ctx: AgentContext;
  ai: GeminiClient;
  route: ReturnType<typeof routeAiQuery>;
  tools: ReturnType<typeof getGeminiToolDeclarations> | undefined;
  systemInstruction: string;
  userContentParts: Array<Record<string, unknown>>;
  inputTokens: number;
  lawPackVersion: string;
  lawPackLabel: string;
  disclaimer: string;
  approvedRules: LawRule[];
  fallbackAnswer: string;
  guardrailFlags: string[];
  retrievalMode: string;
  query: string;
  queryEmbedding: number[] | null;
  isCacheEligible: boolean;
}

const FAST_MODEL = 'gemini-3.5-flash-lite';

// The reasoning model sometimes hangs, so it gets one short try before the fast one takes over.
const timeoutFor = (g: Generation) =>
  g.ctx.attachments.length > 0 ? 60_000 : g.route.model === FAST_MODEL ? 25_000 : 15_000;

const traceSummary = (traces: ToolTraceRecord[]) =>
  traces.map((t) => ({ toolName: t.toolName, ok: t.ok, durationMs: t.durationMs }));

/** Layer 6d — output guardrail, then cache, telemetry and the response payload. */
function finalize(
  g: Generation,
  out: {
    answerText: string;
    modelText: string;
    citedRuleIds: string[];
    toolsCalled: string[];
    toolTraces: ToolTraceRecord[];
    structured?: ReturnType<typeof parseStructuredAgentJson>;
    meta?: Record<string, unknown>;
  },
) {
  const guarded = validateAndSanitizeAiOutput({
    rawAnswer: out.answerText,
    citedRuleIds: out.citedRuleIds,
    approvedRules: g.approvedRules,
    lang: g.ctx.lang,
  });
  const guardrailFlags = [...g.guardrailFlags, ...guarded.guardrailFlags];
  const citations = guarded.verifiedCitations.length > 0 ? guarded.verifiedCitations : baseCitations(g);
  const outputTokens = estimateTokens(guarded.answer);
  const estimatedCostUsd = estimateModelCostUsd(g.route.model, g.inputTokens, outputTokens);

  if (g.isCacheEligible && out.modelText.trim()) {
    getAiResponseCache().set({
      countryCode: g.ctx.countryCode,
      lawPackVersion: g.lawPackVersion,
      lang: g.ctx.lang,
      promptVersion: PROMPT_REGISTRY_VERSION,
      role: g.ctx.role,
      query: g.query,
      queryEmbedding: g.queryEmbedding,
      payload: {
        answer: guarded.answer,
        citations,
        lawPackVersion: g.lawPackLabel,
        disclaimer: guarded.disclaimer,
        needsHumanSpecialist: out.structured?.needsHumanSpecialist,
        confidence: out.structured?.confidence,
        toolsCalled: out.toolsCalled,
        model: g.route.model,
        promptVersion: PROMPT_REGISTRY_VERSION,
      },
    });
  }

  track(g.ctx, {
    status: 'ok',
    ...spent(g),
    lawPackVersion: g.lawPackLabel,
    toolsCalled: out.toolsCalled,
    guardrailFlags,
    inputTokens: g.inputTokens,
    outputTokens,
    estimatedCostUsd,
  });

  return {
    safetyAlert: false,
    supported: true,
    lawPackVersion: g.lawPackLabel,
    answer: guarded.answer,
    citations,
    emergencyChannels: [],
    disclaimer: guarded.disclaimer,
    aiEnhanced: Boolean(out.modelText.trim()),
    attachmentsSummary: attachmentsSummary(g.ctx),
    aiMeta: aiMeta(g.ctx, {
      routeTier: g.route.tier as RouteTier,
      model: g.route.model,
      thinkingLevel: g.route.thinkingLevel,
      routeReason: g.route.reason,
      retrievalMode: g.retrievalMode,
      toolsCalled: out.toolsCalled,
      toolTraces: traceSummary(out.toolTraces),
      guardrailFlags,
      inputTokens: g.inputTokens,
      outputTokens,
      estimatedCostUsd,
      ...out.meta,
    }),
  };
}

const baseCitations = (g: Generation) => g.approvedRules.map((r) => `${r.title} · ${r.sourceCitation}`);

const spent = (g: Generation) => ({
  routeTier: g.route.tier,
  model: g.route.model,
  retrievalMode: g.retrievalMode as never,
});

/** Deterministic answer used when the model call fails. */
function errorPayload(
  g: Generation,
  err: unknown,
  toolsCalled: string[],
  toolTraces: ToolTraceRecord[],
  english: boolean,
) {
  const { code } = classifyAiError(err);
  const aiNotice = english
    ? `Live AI service notice (${code}): showing verified deterministic Law Pack rules instead.`
    : `Thông báo dịch vụ AI (${code}): đang hiển thị đối chiếu quy tắc xác định từ Gói luật đã duyệt.`;
  track(g.ctx, {
    status: 'error',
    errorCode: code,
    ...spent(g),
    lawPackVersion: g.lawPackLabel,
    toolsCalled,
    guardrailFlags: g.guardrailFlags,
    inputTokens: g.inputTokens,
  });
  return {
    safetyAlert: false,
    supported: true,
    lawPackVersion: g.lawPackLabel,
    answer: g.fallbackAnswer,
    citations: baseCitations(g),
    emergencyChannels: [],
    disclaimer: g.disclaimer,
    aiEnhanced: false,
    aiNotice,
    aiErrorCode: code,
    attachmentsSummary: attachmentsSummary(g.ctx),
    aiMeta: aiMeta(g.ctx, {
      routeTier: g.route.tier,
      model: g.route.model,
      retrievalMode: g.retrievalMode,
      toolsCalled,
      toolTraces: traceSummary(toolTraces),
      guardrailFlags: g.guardrailFlags,
      inputTokens: g.inputTokens,
      errorCode: code,
    }),
  };
}

export function streamAnswer(g: Generation) {
  const sse = new ReadableStream({
    async start(controller) {
      const emit = (event: string, data: unknown) => controller.enqueue(formatSseEvent(event, data));
      const toolTraces: ToolTraceRecord[] = [];
      const toolsCalled: string[] = [];
      try {
        emit('meta', {
          routeTier: g.route.tier,
          model: g.route.model,
          thinkingLevel: g.route.thinkingLevel,
          routeReason: g.route.reason,
          promptVersion: PROMPT_REGISTRY_VERSION,
          retrievalMode: g.retrievalMode,
          cacheHit: false,
          attachmentsSummary: attachmentsSummary(g.ctx),
          rateLimitRemaining: g.ctx.rateLimit.remaining,
        });

        const steps: Array<Record<string, unknown>> = [{ type: 'user_input', content: g.userContentParts }];
        const request = {
          model: g.route.model,
          system_instruction: g.systemInstruction,
          generation_config: { thinking_level: g.route.thinkingLevel },
        };
        let rawAnswer = '';
        let usedStreamDirect = false;

        // Tool turns first, with live tool SSE updates.
        if (g.tools && g.tools.length > 0) {
          rawAnswer = await runToolLoop({
            ctx: g.ctx,
            ai: g.ai,
            request: { ...request, tools: g.tools },
            steps,
            maxTurns: 2,
            timeoutMs: timeoutFor(g),
            toolTraces,
            toolsCalled,
            onCall: (name, args) => emit('tool_call', { name, args }),
            onResult: (name, ok, durationMs) => emit('tool_result', { name, ok, durationMs }),
          });
        }

        if (rawAnswer) {
          emit('delta', { text: rawAnswer });
        } else {
          usedStreamDirect = true;
          const response = await executeWithRetryAndTimeout(
            () => g.ai.interactions.create({ ...request, input: steps, stream: true, store: false } as never),
            { timeoutMs: timeoutFor(g), maxRetries: 1 },
          );
          for await (const event of response as unknown as AsyncIterable<{
            event_type?: string;
            delta?: { type?: string; text?: string };
          }>) {
            if (event.event_type === 'step.delta' && event.delta?.type === 'text' && event.delta.text) {
              rawAnswer += event.delta.text;
              emit('delta', { text: event.delta.text });
            }
          }
        }

        emit(
          'done',
          finalize(g, {
            answerText: rawAnswer || g.fallbackAnswer,
            modelText: rawAnswer,
            citedRuleIds: g.approvedRules.map((r) => r.id).filter((id) => rawAnswer.includes(id)),
            toolsCalled,
            toolTraces,
            meta: { streamed: usedStreamDirect },
          }),
        );
      } catch (err) {
        const payload = errorPayload(g, err, toolsCalled, toolTraces, g.ctx.lang === 'en');
        emit('notice', { code: payload.aiErrorCode, message: payload.aiNotice });
        emit('delta', { text: payload.answer });
        emit('done', payload);
      } finally {
        controller.close();
      }
    },
  });
  return new NextResponse(sse, { headers: { ...sseHeaders, ...rateLimitHeaders(g.ctx) } });
}

export async function bufferedAnswer(g: Generation): Promise<NextResponse> {
  const toolTraces: ToolTraceRecord[] = [];
  const toolsCalled: string[] = [];
  try {
    const steps: Array<Record<string, unknown>> = [{ type: 'user_input', content: g.userContentParts }];
    const request = {
      model: g.route.model,
      system_instruction: g.systemInstruction,
      generation_config: { thinking_level: g.route.thinkingLevel },
    };
    let rawText = '';
    const useStructuredJson = !g.tools || g.tools.length === 0;

    if (useStructuredJson) {
      const interaction = await executeWithRetryAndTimeout(
        () =>
          g.ai.interactions.create({
            ...request,
            input: steps,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: RIGHTS_AGENT_OUTPUT_SCHEMA,
            },
            store: false,
          } as never),
        { timeoutMs: timeoutFor(g), maxRetries: g.route.model === FAST_MODEL ? 2 : 0 },
      );
      rawText = extractTextFromInteraction(interaction as never);
    } else {
      rawText = await runToolLoop({
        ctx: g.ctx,
        ai: g.ai,
        request: { ...request, tools: g.tools },
        steps,
        maxTurns: 3,
        timeoutMs: timeoutFor(g),
        maxRetries: 0,
        toolTraces,
        toolsCalled,
      });
    }

    const structured = useStructuredJson ? parseStructuredAgentJson(rawText) : null;
    const answerText = structured?.answer || rawText || g.fallbackAnswer;
    const payload = finalize(g, {
      answerText,
      modelText: rawText,
      citedRuleIds:
        structured?.citedRuleIds ?? g.approvedRules.map((r) => r.id).filter((id) => answerText.includes(id)),
      toolsCalled,
      toolTraces,
      structured,
    });
    return NextResponse.json(
      {
        ...payload,
        needsHumanSpecialist: structured?.needsHumanSpecialist ?? false,
        confidence: structured?.confidence ?? 'high',
      },
      { status: 200, headers: { ...SECURITY_HEADERS, ...rateLimitHeaders(g.ctx) } },
    );
  } catch (err) {
    if (g.route.model !== FAST_MODEL)
      return bufferedAnswer({
        ...g,
        route: { ...g.route, model: FAST_MODEL, thinkingLevel: 'minimal', enableTools: false },
        tools: undefined,
      });
    return NextResponse.json(errorPayload(g, err, toolsCalled, toolTraces, false), {
      headers: SECURITY_HEADERS,
    });
  }
}
