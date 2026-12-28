import { NextResponse } from 'next/server';
import type { PreparedAttachment } from '@/lib/ai/attachments';
import type { RouteTier } from '@/lib/ai/cache-router';
import { PROMPT_REGISTRY_VERSION } from '@/lib/ai/prompts';
import { recordAiTelemetry } from '@/lib/ai/telemetry';
import type { AiCallerRole } from '@/lib/ai/tools';
import { jsonResponse, SECURITY_HEADERS } from '@/lib/api-helpers';
import type { SupportedLang } from '@/lib/types';

/** Who is asking and how to answer them; every pipeline stage takes this. */
export interface AgentContext {
  startedAt: number;
  role: AiCallerRole;
  actorId: string;
  lang: SupportedLang;
  countryCode: string;
  asOfDate: string;
  wantStream: boolean;
  attachments: PreparedAttachment[];
  rateLimit: { limit: number; remaining: number };
}

type Telemetry = Parameters<typeof recordAiTelemetry>[0];

/** Records one telemetry event. Callers pass only what differs from a free, tool-less, deterministic answer. */
export function track(
  ctx: AgentContext,
  event: Partial<Telemetry> & Pick<Telemetry, 'status' | 'lawPackVersion'>,
) {
  recordAiTelemetry({
    endpoint: '/api/agent',
    role: ctx.role,
    lang: ctx.lang,
    countryCode: ctx.countryCode,
    promptVersion: PROMPT_REGISTRY_VERSION,
    routeTier: 'deterministic',
    model: 'none',
    retrievalMode: 'none',
    cacheHit: false,
    attachmentCount: ctx.attachments.length,
    attachmentKinds: ctx.attachments.map((a) => a.kind),
    toolsCalled: [],
    guardrailFlags: [],
    latencyMs: Date.now() - ctx.startedAt,
    inputTokens: 0,
    outputTokens: 0,
    estimatedCostUsd: 0,
    ...event,
  });
}

/** `aiMeta` block of the response, with the same "nothing was spent" defaults. */
export function aiMeta(ctx: AgentContext, extra: Record<string, unknown> = {}) {
  return {
    routeTier: 'deterministic' as RouteTier,
    model: 'none',
    promptVersion: PROMPT_REGISTRY_VERSION,
    retrievalMode: 'none',
    cacheHit: false,
    toolsCalled: [] as string[],
    toolTraces: [] as unknown[],
    guardrailFlags: [] as string[],
    latencyMs: Date.now() - ctx.startedAt,
    inputTokens: 0,
    outputTokens: 0,
    estimatedCostUsd: 0,
    rateLimitRemaining: ctx.rateLimit.remaining,
    ...extra,
  };
}

export function attachmentsSummary(ctx: AgentContext) {
  return ctx.attachments.map((a) => ({
    name: a.name,
    mimeType: a.mimeType,
    kind: a.kind,
    byteSize: a.byteSize,
    sha256: a.sha256,
  }));
}

export function formatSseEvent(event: string, data: unknown): Uint8Array {
  return new TextEncoder().encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`);
}

export const sseHeaders = { ...SECURITY_HEADERS, 'Content-Type': 'text/event-stream; charset=utf-8' };

export function rateLimitHeaders(ctx: AgentContext) {
  return {
    'X-RateLimit-Limit': String(ctx.rateLimit.limit),
    'X-RateLimit-Remaining': String(ctx.rateLimit.remaining),
  };
}

/** Sends an already-complete answer as JSON, or replayed as SSE when the client asked to stream. */
export function send(
  ctx: AgentContext,
  payload: { answer: string; aiMeta: unknown },
  notice?: { code: string; message: string },
) {
  if (!ctx.wantStream) return jsonResponse(payload);
  const sse = new ReadableStream({
    start(controller) {
      controller.enqueue(formatSseEvent('meta', payload.aiMeta));
      if (notice) controller.enqueue(formatSseEvent('notice', notice));
      controller.enqueue(formatSseEvent('delta', { text: payload.answer }));
      controller.enqueue(formatSseEvent('done', payload));
      controller.close();
    },
  });
  return new NextResponse(sse, { headers: sseHeaders });
}
