import type { PreparedAttachment } from '@/lib/ai/attachments';
import type { SupportedLang } from '@/lib/types';

export function extractTextFromInteraction(interaction: {
  output_text?: string;
  steps?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }>;
}): string {
  const parts: string[] = [];
  if (Array.isArray(interaction.steps)) {
    for (const step of interaction.steps) {
      if (step.type === 'model_output' && Array.isArray(step.content)) {
        for (const item of step.content) {
          if (item.type === 'text' && typeof item.text === 'string' && item.text.trim()) {
            parts.push(item.text);
          }
        }
      }
    }
  }
  const combined = parts.join('\n').trim();
  if (combined) return combined;
  return interaction.output_text?.trim() ?? '';
}

export function buildMultimodalUserContent(
  userPrompt: string,
  attachments: PreparedAttachment[],
  standaloneContractSnippet?: string,
): Array<Record<string, unknown>> {
  const parts: Array<Record<string, unknown>> = [{ type: 'text', text: userPrompt }];
  let hasTextAttachment = false;
  for (const att of attachments) {
    if (!att.extractedText) continue;
    hasTextAttachment = true;
    parts.push({
      type: 'text',
      text: `<attached_document name="${att.name}" mime="${att.mimeType}" sha256="${att.sha256}">\n${att.extractedText}\n</attached_document>`,
    });
  }
  if (!hasTextAttachment && standaloneContractSnippet && standaloneContractSnippet.trim().length > 0) {
    parts.push({
      type: 'text',
      text: `<user_contract_snippet>\n${standaloneContractSnippet.trim()}\n</user_contract_snippet>`,
    });
  }
  return parts;
}

export function buildDeterministicFallback(params: {
  countryName: string;
  lawPackVersion: string;
  effectiveFrom: string;
  chunks: { title: string; text: string; sourceCitation: string }[];
  shortfallSummary: string;
  hasAttachments: boolean;
  lang: SupportedLang;
}): string {
  if (params.lang === 'en') {
    return [
      `Based on verified Law Pack ${params.countryName} ${params.lawPackVersion} (effective ${params.effectiveFrom}):`,
      ...params.chunks.slice(0, 3).map((c) => `• ${c.title}: ${c.text} (${c.sourceCitation}).`),
      params.shortfallSummary ? `• Payroll context: ${params.shortfallSummary}` : '',
      params.hasAttachments
        ? '• The attached document was checked, but the AI answer is unavailable right now — please try again later.'
        : '',
      'Safe next step: keep sealed SHA-256 evidence on your device, send a polite written question to HR, or share a time-limited 14-day grant with a verified specialist.',
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `Dựa trên Gói luật đã duyệt ${params.countryName} ${params.lawPackVersion} (hiệu lực từ ${params.effectiveFrom}):`,
    ...params.chunks.slice(0, 3).map((c) => `• ${c.title}: ${c.text} (${c.sourceCitation}).`),
    params.shortfallSummary ? `• Ngữ cảnh đối chiếu hiện tại: ${params.shortfallSummary}` : '',
    params.hasAttachments
      ? '• Tệp đính kèm đã được kiểm tra định dạng và băm vân tay SHA-256 tạm thời (không lưu máy chủ). Trợ lý AI hiện tạm gián đoạn — vui lòng thử lại sau.'
      : '',
    'Bước tiếp theo an toàn: lưu bằng chứng vào Kho cục bộ (Z0), gửi câu hỏi lịch sự bằng văn bản cho Nhân sự, hoặc mở quyền chia sẻ có hạn 14 ngày cho chuyên viên đã xác minh.',
  ]
    .filter(Boolean)
    .join('\n');
}
