// Replies built only from approved source texts, and the refusal when there is none.
import type { Evidence } from '@/lib/ai/evidence';
import { LOCALIZED_DISCLAIMERS } from '@/lib/ai/prompts';
import { aiMeta, attachmentsSummary, send, track, type AgentContext } from './context';

export const withQuotes = (answer: string, evidence: Evidence[]): string =>
  [
    answer,
    ...evidence.map(
      (e) =>
        `Trích nguyên văn (${e.confidence === undefined ? 'tìm theo ngữ nghĩa, có thể chưa đúng câu hỏi' : `khớp ${e.confidence}% câu hỏi`}): “${e.quote}”\nNguồn: ${e.citation}`,
    ),
  ]
    .filter(Boolean)
    .join('\n\n');

function reply(ctx: AgentContext, label: string, flags: string[], answer: string, evidence: Evidence[]) {
  const payload = {
    safetyAlert: false,
    supported: evidence.length > 0,
    lawPackVersion: label,
    answer,
    citations: evidence.map((e) => e.citation),
    emergencyChannels: [],
    disclaimer: LOCALIZED_DISCLAIMERS[ctx.lang] ?? LOCALIZED_DISCLAIMERS.vi,
    aiEnhanced: false,
    attachmentsSummary: attachmentsSummary(ctx),
    aiMeta: aiMeta(ctx, { guardrailFlags: flags }),
  };
  track(ctx, { status: 'fallback', lawPackVersion: label, guardrailFlags: flags });
  return send(ctx, payload);
}

export const evidenceReply = (ctx: AgentContext, flags: string[], evidence: Evidence[]) =>
  reply(
    ctx,
    evidence.some((e) => e.confidence !== undefined) ? 'Nguồn đã duyệt' : 'CSDL pháp luật',
    flags,
    withQuotes('', evidence),
    evidence,
  );

export const noEvidenceReply = (ctx: AgentContext, label: string, flags: string[]) =>
  reply(
    ctx,
    label,
    [...flags, 'no_evidence'],
    ctx.lang === 'vi'
      ? 'Chưa tìm thấy căn cứ trong các nguồn đã duyệt cho câu hỏi này, nên tôi không trả lời phỏng đoán. ' +
          'Bạn có thể hỏi cụ thể hơn (lương, làm thêm, chỗ ở, phí môi giới, hộ chiếu, báo trước) hoặc mở ca để chuyên viên hỗ trợ.'
      : 'No approved source covers this question, so I will not guess. Ask more specifically (pay, overtime, ' +
          'housing, broker fees, passport, notice) or open a case so a specialist can help.',
    [],
  );
