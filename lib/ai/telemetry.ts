import crypto from 'node:crypto';
import type { SupportedLang } from '../types';
import type { RouteTier } from './cache-router';
import type { AiModelId } from './client';
import type { AiCallerRole } from './tools';

export type AiTelemetryStatus =
  | 'ok'
  | 'cached'
  | 'distress_shortcircuit'
  | 'blocked_injection'
  | 'unsupported_country'
  | 'rate_limited'
  | 'fallback'
  | 'error';

/**
 * Strictly Z3 anonymized AI telemetry event.
 * NEVER stores raw user prompts, contract text, uploaded file bytes, or worker PII.
 */
export interface AiTelemetryEvent {
  id: string;
  timestamp: string;
  endpoint: '/api/agent' | '/api/mcp';
  role: AiCallerRole;
  lang: SupportedLang;
  countryCode: string;
  lawPackVersion: string;
  promptVersion: string;
  routeTier: RouteTier;
  model: AiModelId | 'none';
  retrievalMode: 'hybrid_vector_bm25' | 'lexical_bm25' | 'none';
  cacheHit: boolean;
  cacheMatchType?: 'exact' | 'semantic';
  attachmentCount: number;
  attachmentKinds: ('image' | 'pdf' | 'text')[];
  toolsCalled: string[];
  guardrailFlags: string[];
  latencyMs: number;
  inputTokens: number;
  outputTokens: number;
  estimatedCostUsd: number;
  status: AiTelemetryStatus;
  errorCode?: string;
}

export interface AiTelemetrySummary {
  totalRequests: number;
  avgLatencyMs: number;
  p95LatencyMs: number;
  cacheHitRatePct: number;
  multimodalRequests: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  totalEstimatedCostUsd: number;
  guardrailEventsCount: number;
  statusCounts: Record<string, number>;
  routeTierCounts: Record<string, number>;
  toolUsageCounts: Record<string, number>;
  recentEvents: AiTelemetryEvent[];
}

const MAX_TELEMETRY_EVENTS = 300;

const globalForTelemetry = globalThis as unknown as {
  __mgAiTelemetry?: AiTelemetryEvent[];
};

function getTelemetryBuffer(): AiTelemetryEvent[] {
  if (!globalForTelemetry.__mgAiTelemetry) {
    globalForTelemetry.__mgAiTelemetry = [];
  }
  return globalForTelemetry.__mgAiTelemetry;
}

export function recordAiTelemetry(
  entry: Omit<AiTelemetryEvent, 'id' | 'timestamp'>
): AiTelemetryEvent {
  const full: AiTelemetryEvent = {
    id: `tel-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  const buf = getTelemetryBuffer();
  buf.unshift(full);
  if (buf.length > MAX_TELEMETRY_EVENTS) {
    buf.length = MAX_TELEMETRY_EVENTS;
  }
  return full;
}

export function getAiTelemetrySummary(): AiTelemetrySummary {
  const events = getTelemetryBuffer();
  const totalRequests = events.length;

  if (totalRequests === 0) {
    return {
      totalRequests: 0,
      avgLatencyMs: 0,
      p95LatencyMs: 0,
      cacheHitRatePct: 0,
      multimodalRequests: 0,
      totalInputTokens: 0,
      totalOutputTokens: 0,
      totalEstimatedCostUsd: 0,
      guardrailEventsCount: 0,
      statusCounts: {},
      routeTierCounts: {},
      toolUsageCounts: {},
      recentEvents: [],
    };
  }

  const latencies = events.map((e) => e.latencyMs).sort((a, b) => a - b);
  const avgLatencyMs = Math.round(latencies.reduce((s, v) => s + v, 0) / totalRequests);
  const p95Idx = Math.min(latencies.length - 1, Math.floor(latencies.length * 0.95));
  const p95LatencyMs = Math.round(latencies[p95Idx] ?? 0);

  let cacheHits = 0;
  let multimodalRequests = 0;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;
  let totalEstimatedCostUsd = 0;
  let guardrailEventsCount = 0;

  const statusCounts: Record<string, number> = {};
  const routeTierCounts: Record<string, number> = {};
  const toolUsageCounts: Record<string, number> = {};

  for (const ev of events) {
    if (ev.cacheHit) cacheHits += 1;
    if (ev.attachmentCount > 0) multimodalRequests += 1;
    totalInputTokens += ev.inputTokens;
    totalOutputTokens += ev.outputTokens;
    totalEstimatedCostUsd += ev.estimatedCostUsd;
    if (
      ev.guardrailFlags.length > 0 ||
      ev.status === 'blocked_injection' ||
      ev.status === 'distress_shortcircuit'
    ) {
      guardrailEventsCount += 1;
    }

    statusCounts[ev.status] = (statusCounts[ev.status] ?? 0) + 1;
    routeTierCounts[ev.routeTier] = (routeTierCounts[ev.routeTier] ?? 0) + 1;
    for (const tool of ev.toolsCalled) {
      toolUsageCounts[tool] = (toolUsageCounts[tool] ?? 0) + 1;
    }
  }

  return {
    totalRequests,
    avgLatencyMs,
    p95LatencyMs,
    cacheHitRatePct: Number(((cacheHits / totalRequests) * 100).toFixed(1)),
    multimodalRequests,
    totalInputTokens,
    totalOutputTokens,
    totalEstimatedCostUsd: Number(totalEstimatedCostUsd.toFixed(6)),
    guardrailEventsCount,
    statusCounts,
    routeTierCounts,
    toolUsageCounts,
    recentEvents: events.slice(0, 20),
  };
}

export function resetAiTelemetryForTests(): void {
  globalForTelemetry.__mgAiTelemetry = [];
}
