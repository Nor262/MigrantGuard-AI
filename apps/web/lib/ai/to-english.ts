// The Taiwan search model finds English questions better than Vietnamese ones (ml/README.md), so a
// Vietnamese question is put into English first. It has already been masked. Any failure keeps it as is.
import { extractTextFromInteraction } from './agent/content';
import { getGeminiClient } from './client';

const VIETNAMESE = /[ăâđêôơưĂÂĐÊÔƠƯ\u1EA0-\u1EF9]/;

export async function toEnglish(question: string): Promise<string> {
  const ai = VIETNAMESE.test(question) ? getGeminiClient() : null;
  if (!ai) return question;
  try {
    const reply = await ai.interactions.create(
      {
        model: 'gemini-3.5-flash-lite',
        // In the input, not a system instruction: there the model echoed the question back.
        input: `Translate this Vietnamese question into English. Reply with the English translation only, do not answer it.\n\n${question}`,
        generation_config: { thinking_level: 'minimal' },
        store: false,
      },
      { timeout: 6000, maxRetries: 0 },
    );
    return extractTextFromInteraction(reply) || question;
  } catch {
    return question;
  }
}
