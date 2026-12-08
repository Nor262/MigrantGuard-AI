import crypto from 'node:crypto';
import { queryLawRulesBitemporal, type BitemporalQueryResult } from '../legal';
import type { LawPack, LawRule } from '../types';
import { executeWithRetryAndTimeout, getGeminiClient } from './client';

export interface RagChunk {
  id: string;
  sourceType: 'law_rule' | 'contract_snippet';
  ruleId?: string;
  countryCode: string;
  lawPackVersion: string;
  hierarchy?: LawRule['hierarchy'];
  effectiveFrom?: string;
  sourceCitation: string;
  title: string;
  text: string;
}

export interface RetrievedChunk extends RagChunk {
  score: number;
  bm25Score: number;
  vectorScore: number | null;
}

export interface HybridRagResult {
  lawQuery: BitemporalQueryResult;
  chunks: RetrievedChunk[];
  formattedContext: string;
  retrievalMode: 'hybrid_vector_bm25' | 'lexical_bm25';
  queryEmbedding: number[] | null;
  totalIndexedChunks: number;
}

const globalForEmbeddings = globalThis as unknown as {
  __mgEmbeddingStore?: Map<string, number[]>;
};

function getEmbeddingStore(): Map<string, number[]> {
  if (!globalForEmbeddings.__mgEmbeddingStore) {
    globalForEmbeddings.__mgEmbeddingStore = new Map();
  }
  return globalForEmbeddings.__mgEmbeddingStore;
}

function digestText(text: string): string {
  return crypto.createHash('sha256').update(text).digest('hex').slice(0, 24);
}

/**
 * Split long legal articles or contract snippets into overlapping chunks
 * while preserving sentence boundaries when possible.
 */
export function chunkText(
  text: string,
  options: { chunkSize?: number; overlap?: number } = {}
): string[] {
  const chunkSize = Math.max(80, options.chunkSize ?? 320);
  const overlap = Math.min(Math.floor(chunkSize / 3), Math.max(0, options.overlap ?? 64));
  const clean = text.replace(/\s+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= chunkSize) return [clean];

  const chunks: string[] = [];
  let start = 0;
  while (start < clean.length) {
    let end = Math.min(clean.length, start + chunkSize);
    if (end < clean.length) {
      const lastBreak = Math.max(
        clean.lastIndexOf('. ', end),
        clean.lastIndexOf('; ', end),
        clean.lastIndexOf(' ', end)
      );
      if (lastBreak > start + Math.floor(chunkSize * 0.5)) {
        end = lastBreak + 1;
      }
    }
    const piece = clean.slice(start, end).trim();
    if (piece) chunks.push(piece);
    if (end >= clean.length) break;
    start = Math.max(start + 1, end - overlap);
  }
  return chunks;
}

/**
 * Unicode-aware tokenizer supporting Latin, Vietnamese diacritics, Thai, Burmese, Khmer, and Nepali.
 */
export function tokenizeMultilingual(text: string): string[] {
  const normalized = text
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ');
  return normalized
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
}

/**
 * Compute cosine similarity between two numeric vectors.
 */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Build metadata-tagged chunks from an approved Bitemporal Law Pack and optional Z0 contract snippets.
 */
export function buildChunksForJurisdiction(
  lawPack: LawPack,
  rules: LawRule[],
  ephemeralContractSnippet?: string
): RagChunk[] {
  const chunks: RagChunk[] = [];

  for (const rule of rules) {
    const fullDoc = `${rule.title}. ${rule.summary} Công thức/Quy định: ${rule.formulaText}. Nguồn: ${rule.sourceCitation}. Chủ đề: ${rule.topic}.`;
    const parts = chunkText(fullDoc, { chunkSize: 340, overlap: 60 });
    parts.forEach((part, idx) => {
      chunks.push({
        id: `${lawPack.id}:${rule.id}:c${idx}`,
        sourceType: 'law_rule',
        ruleId: rule.id,
        countryCode: lawPack.countryCode,
        lawPackVersion: lawPack.version,
        hierarchy: rule.hierarchy,
        effectiveFrom: rule.effectiveFrom,
        sourceCitation: rule.sourceCitation,
        title: rule.title,
        text: part,
      });
    });
  }

  if (ephemeralContractSnippet && ephemeralContractSnippet.trim()) {
    const parts = chunkText(ephemeralContractSnippet, { chunkSize: 280, overlap: 48 });
    parts.slice(0, 6).forEach((part, idx) => {
      chunks.push({
        id: `ephemeral-contract:c${idx}`,
        sourceType: 'contract_snippet',
        countryCode: lawPack.countryCode,
        lawPackVersion: lawPack.version,
        sourceCitation: 'Trích đoạn hợp đồng cục bộ (Z0 ephemeral)',
        title: `Contract Clause Snippet #${idx + 1}`,
        text: part,
      });
    });
  }

  return chunks;
}

/**
 * Lexical BM25 scoring across chunks.
 */
export function scoreChunksBm25(query: string, chunks: RagChunk[]): Map<string, number> {
  const scores = new Map<string, number>();
  if (chunks.length === 0) return scores;

  const queryTerms = tokenizeMultilingual(query);
  const tokenizedDocs = chunks.map((c) => ({
    id: c.id,
    tokens: tokenizeMultilingual(`${c.title} ${c.text}`),
  }));

  const avgDocLen =
    tokenizedDocs.reduce((sum, d) => sum + d.tokens.length, 0) / Math.max(1, tokenizedDocs.length);
  const N = tokenizedDocs.length;
  const k1 = 1.5;
  const b = 0.75;

  const docFreq = new Map<string, number>();
  for (const term of new Set(queryTerms)) {
    let df = 0;
    for (const d of tokenizedDocs) {
      if (d.tokens.includes(term)) df += 1;
    }
    docFreq.set(term, df);
  }

  for (const d of tokenizedDocs) {
    let score = 0;
    const dl = d.tokens.length || 1;
    for (const term of queryTerms) {
      const tf = d.tokens.filter((t) => t === term).length;
      if (tf === 0) continue;
      const df = docFreq.get(term) ?? 0;
      const idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      const num = tf * (k1 + 1);
      const den = tf + k1 * (1 - b + (b * dl) / Math.max(1, avgDocLen));
      score += idf * (num / den);
    }
    scores.set(d.id, Number(score.toFixed(4)));
  }

  return scores;
}

/**
 * Compute embeddings via Gemini `gemini-embedding-2` with digest-based caching.
 * Returns null gracefully if GEMINI_API_KEY is not configured or embedding fails.
 */
