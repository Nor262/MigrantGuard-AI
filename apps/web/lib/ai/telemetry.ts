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

export function recordAiTelemetry(entry: Omit<AiTelemetryEvent, 'id' | 'timestamp'>): AiTelemetryEvent {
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

export function resetAiTelemetryForTests(): void {
  globalForTelemetry.__mgAiTelemetry = [];
}
