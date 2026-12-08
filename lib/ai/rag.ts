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
