// Masks personal data before text leaves for Gemini: the local model for names and addresses
// (ml/serve.py, when AI_SEARCH_URL is set), then the rules. A service that is down leaves the rules.
import { getGeminiClient } from './client';
import { redactPiiBeforeLlm, type PiiRedactionResult } from './guardrails';

export async function maskPii(text: string): Promise<PiiRedactionResult> {
  const base = process.env.AI_SEARCH_URL;
  // Without a Gemini key nothing is sent out, so the slower model pass is skipped.
  if (!base || !text.trim() || !getGeminiClient()) return redactPiiBeforeLlm(text);
  try {
    const res = await fetch(`${base}/mask`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { text?: unknown; categories?: string[] };
    if (typeof data.text !== 'string') throw new Error('unexpected reply');
    const rules = redactPiiBeforeLlm(data.text);
    return {
      redactedText: rules.redactedText,
      redactedCategories: [...new Set([...(data.categories ?? []), ...rules.redactedCategories])],
    };
  } catch (error) {
    console.warn('PII model unavailable, rules only:', error instanceof Error ? error.message : error);
    return redactPiiBeforeLlm(text);
  }
}
