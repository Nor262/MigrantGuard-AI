// What the assistant may quote for one question: approved source texts, or nothing.
import { approvedPassages } from '@/lib/db/law-passages';
import { getServerStore } from '@/lib/server-store';
import { modelEvidence } from './model-search';
import { searchPassages } from './passages';

export interface Evidence {
  quote: string;
  citation: string;
  /** Share of the question's words found; absent for semantic matches. */
  confidence?: number;
}

export async function findEvidence(question: string, countryCode: string): Promise<Evidence[]> {
  const { knowledgeSources } = getServerStore();
  const approved = searchPassages(approvedPassages(knowledgeSources), question, countryCode).map((hit) => {
    const source = knowledgeSources.find((s) => s.id === hit.sourceId)!;
    return {
      quote: hit.text,
      citation: `${source.title}, ${hit.article} · ${source.authority} · ${source.url}`,
      confidence: Math.round(hit.coverage * 100),
    };
  });
  return [...approved, ...(await modelEvidence(question, countryCode))];
}
