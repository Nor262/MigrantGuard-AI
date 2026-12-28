// Semantic search over the official Taiwan labour law corpus, served by ml/serve.py.
// Off unless AI_SEARCH_URL is set; a service that is down leaves the approved sources alone.
import type { Evidence } from './evidence';
import { toEnglish } from './to-english';

interface Hit {
  score: number;
  article: string;
  law_zh: string;
  law_en: string;
  zh: string;
  en: string;
  url_zh: string;
  url_en: string;
}

export async function modelEvidence(question: string, countryCode: string): Promise<Evidence[]> {
  const base = process.env.AI_SEARCH_URL;
  if (!base || countryCode !== 'TW' || !question.trim()) return [];
  try {
    const res = await fetch(`${base}/search`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: await toEnglish(question), k: 3 }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { threshold: number; hits: Hit[] };
    return data.hits
      .filter((hit) => hit.score >= data.threshold)
      .map((hit) => ({
        quote: hit.en || hit.zh,
        citation: `${hit.law_en || hit.law_zh}, Article ${hit.article} · Ministry of Justice, R.O.C. (Taiwan) · ${(hit.en && hit.url_en) || hit.url_zh}`,
      }));
  } catch (error) {
    console.warn('AI search unavailable:', error instanceof Error ? error.message : error);
    return [];
  }
}
