import type { LawPassage } from '@/lib/ai/passages';
import type { KnowledgeSourceRecord } from '@/lib/types';

const globalForPassages = globalThis as unknown as { __mgPassages?: LawPassage[] };

/** Passages of every ingested source; only those of verified sources are ever searched. */
export const lawPassages = (): LawPassage[] => (globalForPassages.__mgPassages ??= []);

export const approvedPassages = (sources: KnowledgeSourceRecord[]): LawPassage[] => {
  const verified = new Set(sources.filter((s) => s.status === 'verified').map((s) => s.id));
  return lawPassages().filter((p) => verified.has(p.sourceId));
};
