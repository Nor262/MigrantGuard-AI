import type { SupportedLang } from '../types';
import type { AiModelId } from './client';
import { cosineSimilarity } from './rag';
import type { AiCallerRole } from './tools';

export type RouteTier = 'deterministic' | 'cache' | 'lite' | 'reasoning';

export interface RouteDecision {
  tier: 'lite' | 'reasoning';
  model: AiModelId;
  thinkingLevel: 'minimal' | 'low' | 'medium';
  enableTools: boolean;
  reason: string;
  complexityScore: number;
}

export interface CachedAiPayload {
  answer: string;
  citations: string[];
  lawPackVersion: string;
  disclaimer: string;
  needsHumanSpecialist?: boolean;
  confidence?: 'high' | 'medium' | 'insufficient_data';
  toolsCalled: string[];
  model: AiModelId;
  promptVersion: string;
}

interface CacheEntry {
  exactKey: string;
  partitionKey: string;
  countryCode: string;
  normalizedQuery: string;
  embedding: number[] | null;
  payload: CachedAiPayload;
  createdAtMs: number;
  expiresAtMs: number;
  hits: number;
}

export interface CacheLookupResult {
  hit: boolean;
  matchType?: 'exact' | 'semantic';
  similarity?: number;
  payload?: CachedAiPayload;
}

const COMPLEX_SIGNALS = [
  /tính|chênh lệch|lệch|giờ|tăng ca|ca đêm|khấu trừ|phụ lục|so sánh|chuyển chủ|báo trước|khiếu nại/i,
  /\b(calculate|reconcile|shortfall|overtime|night shift|deduction|addendum|compare|transfer|notice period|counterexample|dispute)\b/i,
  /\d{1,2}:\d{2}|\d+[\.,]\d+|\d+\s*(h|giờ|hours|days|ngày)/i,
  /lembur|potongan|kontrak|ค่าล่วงเวลา|หักค่า|สัญญา|ओभरटाइम|အချိန်ပို|ម៉ោងបន្ថែម/i,
];

/**
 * Layer 7 — Complexity-Aware Model Router.
 * Routes straightforward single-topic Q&A to fast/low-cost `gemini-3.5-flash-lite`,
 * and routes calculations, multi-clause comparisons, timeline checks, or tool-requiring queries
 * to `gemini-helium` with Function Calling enabled.
 */
export function routeAiQuery(params: {
  question: string;
  shortfallSummary?: string;
  contractSnippet?: string;
  hasAttachments?: boolean;
  role: AiCallerRole;
}): RouteDecision {
  let score = 0;
  const reasons: string[] = [];

  if (params.hasAttachments) {
    score += 4;
    reasons.push('multimodal_contract_ocr');
  }

  if (params.question.length >= 110) {
    score += 2;
    reasons.push('multi_sentence_query');
  }

  for (const pat of COMPLEX_SIGNALS) {
    if (pat.test(params.question)) {
      score += 2;
      reasons.push('calculation_or_policy_reasoning');
      break;
    }
  }

  if (params.shortfallSummary && params.shortfallSummary.trim().length > 10) {
    score += 2;
    reasons.push('payroll_reconcile_context');
  }

  if (params.contractSnippet && params.contractSnippet.trim().length > 20) {
    score += 3;
    reasons.push('contract_snippet_analysis');
  }

  if (params.role === 'specialist' || params.role === 'admin') {
    score += 1;
    reasons.push('privileged_governance_context');
  }

  if (score >= 2) {
    return {
      tier: 'reasoning',
      model: 'gemini-helium',
      thinkingLevel: 'low',
      enableTools: true,
      reason: reasons.join(', ') || 'complex_reasoning',
      complexityScore: score,
    };
  }

  return {
    tier: 'lite',
    model: 'gemini-3.5-flash-lite',
    thinkingLevel: 'minimal',
    enableTools: false,
    reason: 'simple_lookup',
    complexityScore: score,
  };
}

export function normalizeQueryForCache(query: string): string {
  return query
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const DEFAULT_MAX_ENTRIES = 160;
const DEFAULT_TTL_MS = 15 * 60 * 1000;
const SEMANTIC_SIMILARITY_THRESHOLD = 0.92;

export class AiResponseCache {
  private entries = new Map<string, CacheEntry>();
  private maxEntries: number;
  private ttlMs: number;
  private totalHits = 0;
  private totalMisses = 0;

  constructor(maxEntries = DEFAULT_MAX_ENTRIES, ttlMs = DEFAULT_TTL_MS) {
    this.maxEntries = maxEntries;
    this.ttlMs = ttlMs;
  }

  private buildPartitionKey(params: {
    countryCode: string;
    lawPackVersion: string;
    lang: SupportedLang;
    promptVersion: string;
    role: AiCallerRole;
  }): string {
    const roleBucket = params.role === 'admin' ? 'admin' : 'standard';
    return `${params.countryCode.toUpperCase()}|${params.lawPackVersion}|${params.lang}|${params.promptVersion}|${roleBucket}`;
  }

  lookup(params: {
    countryCode: string;
    lawPackVersion: string;
    lang: SupportedLang;
    promptVersion: string;
    role: AiCallerRole;
    query: string;
    queryEmbedding?: number[] | null;
    nowMs?: number;
  }): CacheLookupResult {
    const now = params.nowMs ?? Date.now();
    const partitionKey = this.buildPartitionKey(params);
    const normalizedQuery = normalizeQueryForCache(params.query);
    const exactKey = `${partitionKey}::${normalizedQuery}`;

    // 1. Exact normalized match
    const exact = this.entries.get(exactKey);
    if (exact) {
      if (exact.expiresAtMs > now) {
        exact.hits += 1;
        this.totalHits += 1;
        // Refresh LRU order
        this.entries.delete(exactKey);
        this.entries.set(exactKey, exact);
        return { hit: true, matchType: 'exact', similarity: 1, payload: exact.payload };
      }
      this.entries.delete(exactKey);
    }

    // 2. Semantic vector cosine match within the SAME jurisdiction/version/lang partition
    if (params.queryEmbedding && params.queryEmbedding.length > 0) {
      let bestEntry: CacheEntry | null = null;
      let bestSim = 0;

      for (const [k, entry] of this.entries.entries()) {
        if (entry.expiresAtMs <= now) {
          this.entries.delete(k);
          continue;
        }
        if (entry.partitionKey !== partitionKey || !entry.embedding) continue;
        const sim = cosineSimilarity(params.queryEmbedding, entry.embedding);
        if (sim >= SEMANTIC_SIMILARITY_THRESHOLD && sim > bestSim) {
          bestSim = sim;
          bestEntry = entry;
        }
      }

      if (bestEntry) {
        bestEntry.hits += 1;
        this.totalHits += 1;
        return {
          hit: true,
          matchType: 'semantic',
          similarity: Number(bestSim.toFixed(4)),
          payload: bestEntry.payload,
        };
      }
    }

    this.totalMisses += 1;
    return { hit: false };
  }

  set(params: {
    countryCode: string;
    lawPackVersion: string;
    lang: SupportedLang;
    promptVersion: string;
    role: AiCallerRole;
    query: string;
    queryEmbedding?: number[] | null;
    payload: CachedAiPayload;
    nowMs?: number;
  }): void {
    const now = params.nowMs ?? Date.now();
    const partitionKey = this.buildPartitionKey(params);
    const normalizedQuery = normalizeQueryForCache(params.query);
    const exactKey = `${partitionKey}::${normalizedQuery}`;

    if (this.entries.size >= this.maxEntries && !this.entries.has(exactKey)) {
      const oldestKey = this.entries.keys().next().value;
      if (oldestKey) this.entries.delete(oldestKey);
    }

    this.entries.set(exactKey, {
      exactKey,
      partitionKey,
      countryCode: params.countryCode.toUpperCase(),
      normalizedQuery,
      embedding: params.queryEmbedding ?? null,
      payload: params.payload,
      createdAtMs: now,
      expiresAtMs: now + this.ttlMs,
      hits: 0,
    });
  }

  /**
   * Automatically purge stale cached answers when a new Law Pack is approved for a country.
   */
  invalidateCountry(countryCode: string): number {
    const target = countryCode.toUpperCase();
    let removed = 0;
    for (const [k, entry] of this.entries.entries()) {
      if (entry.countryCode === target) {
        this.entries.delete(k);
        removed += 1;
      }
    }
    return removed;
  }

  clear(): void {
    this.entries.clear();
    this.totalHits = 0;
    this.totalMisses = 0;
  }

  getStats() {
    const total = this.totalHits + this.totalMisses;
    return {
      size: this.entries.size,
      maxEntries: this.maxEntries,
      totalHits: this.totalHits,
      totalMisses: this.totalMisses,
      hitRatePct: total > 0 ? Number(((this.totalHits / total) * 100).toFixed(1)) : 0,
    };
  }
}

const globalForCache = globalThis as unknown as {
  __mgAiResponseCache?: AiResponseCache;
};

export function getAiResponseCache(): AiResponseCache {
  if (!globalForCache.__mgAiResponseCache) {
    globalForCache.__mgAiResponseCache = new AiResponseCache();
  }
  return globalForCache.__mgAiResponseCache;
}
