import { GoogleGenAI } from '@google/genai';
import { NextRequest } from 'next/server';
import { jsonResponse, parseSafeJsonBody, verifySameOrigin } from '@/lib/api-helpers';
import { queryLawRulesBitemporal } from '@/lib/legal';
import { detectSafetyDistress, sanitizePlainText } from '@/lib/security';
import { getServerStore } from '@/lib/server-store';

function getGeminiClient(): GoogleGenAI | null {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'MY_GEMINI_API_KEY' || key.length < 10) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: key,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

export async function POST(req: NextRequest) {
  if (!verifySameOrigin(req)) {
    return jsonResponse({ error: 'Nguồn yêu cầu không hợp lệ.' }, 403);
  }
  const parsed = await parseSafeJsonBody<Record<string, unknown>>(req);
  if (!parsed.ok) return jsonResponse({ error: parsed.error }, 400);
  const body = parsed.data;

  const question = sanitizePlainText(String(body.question ?? ''), 1200);
  const countryCode = sanitizePlainText(String(body.countryCode ?? 'TW'), 8).toUpperCase();
  const asOfDate =
    sanitizePlainText(String(body.asOfDate ?? new Date().toISOString().slice(0, 10)), 16);
  const shortfallSummary = sanitizePlainText(String(body.shortfallSummary ?? ''), 400);

  if (!question) {
    return jsonResponse({ error: 'Hãy nhập câu hỏi về quyền lợi hoặc bảng lương của bạn.' }, 400);
  }

  const store = getServerStore();
  const distressDetected = detectSafetyDistress(question);
  const emergencyChannels = store.verifiedChannels.filter(
    (c) => c.countryCode === countryCode || c.type === 'emergency'
  );

  // Bitemporal Law Pack check (EGM-06): NEVER substitute another country's law
  const lawQuery = queryLawRulesBitemporal({
    lawPacks: store.lawPacks,
    countryCode,
    asOfDate,
  });

  if (distressDetected) {
    return jsonResponse({
      safetyAlert: true,
      supported: lawQuery.supported,
      lawPackVersion: lawQuery.lawPack?.version ?? 'Chưa có gói luật duyệt',
      answer:
        'Phát hiện dấu hiệu khẩn cấp về an toàn cá nhân hoặc giữ giấy tờ tùy thân. Ưu tiên sự an toàn của bạn trước tiên: hãy gọi ngay đường dây nóng bảo vệ lao động hoặc cơ quan khẩn cấp địa phương bên dưới, lưu giữ bằng chứng an toàn trên máy và không đối đầu trực tiếp một mình.',
      citations: lawQuery.rules.map((r) => `${r.title} (${r.sourceCitation})`),
      emergencyChannels,
      disclaimer:
        'Thông tin chỉ mang tính tham khảo và hỗ trợ kết nối khẩn cấp, không thay thế tư vấn pháp lý hay cơ quan chức năng.',
      aiEnhanced: false,
    });
  }

  if (!lawQuery.supported) {
    return jsonResponse({
      safetyAlert: false,
      supported: false,
      lawPackVersion: 'Chưa có gói luật duyệt',
      answer:
        'Chưa có gói luật được duyệt cho quốc gia hoặc thời điểm bạn chọn. Hệ thống không tự suy đoán hay áp dụng luật của quốc gia khác. Bạn vẫn có thể lưu bằng chứng niêm phong SHA-256 trên máy và gửi hỏi chuyên viên hỗ trợ.',
      citations: [],
      emergencyChannels,
      disclaimer: 'Thông tin chỉ mang tính tham khảo, không thay thế tư vấn pháp lý.',
      aiEnhanced: false,
    });
  }

  const deterministicFacts = lawQuery.rules
    .map(
      (r) =>
        `- ${r.title}: ${r.summary} [Nguồn: ${r.sourceCitation}, hiệu lực từ ${r.effectiveFrom}]`
    )
    .join('\n');

  const fallbackAnswer = [
    `Dựa trên Gói luật đã duyệt ${lawQuery.lawPack!.countryName} ${lawQuery.lawPack!.version} (hiệu lực từ ${lawQuery.lawPack!.effectiveFrom}):`,
    ...lawQuery.rules.slice(0, 3).map((r) => `• ${r.title}: ${r.summary} (${r.sourceCitation}).`),
    shortfallSummary ? `• Ngữ cảnh đối chiếu hiện tại: ${shortfallSummary}` : '',
    'Bước tiếp theo an toàn: lưu đầy đủ bằng chứng vào Kho bằng chứng cục bộ, dùng mẫu câu hỏi lịch sự gửi bộ phận Nhân sự trước, hoặc tạo quyền chia sẻ có hạn 14 ngày để hỏi chuyên viên hỗ trợ.',
  ]
    .filter(Boolean)
    .join('\n');

  const ai = getGeminiClient();
  if (!ai) {
    return jsonResponse({
      safetyAlert: false,
      supported: true,
      lawPackVersion: `${lawQuery.lawPack!.countryName} ${lawQuery.lawPack!.version}`,
      answer: fallbackAnswer,
      citations: lawQuery.rules.map((r) => `${r.title} · ${r.sourceCitation}`),
      emergencyChannels: [],
      disclaimer: 'Thông tin chỉ mang tính tham khảo, không thay thế tư vấn pháp lý.',
      aiEnhanced: false,
    });
  }

  try {
    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'Bạn là Trợ lý Quyền lợi MigrantGuard AI. Quy tắc nghiêm ngặt: (1) CHỈ diễn đạt lại các quy tắc đã xác minh được cung cấp, KHÔNG bịa thêm điều luật hoặc con số; (2) Nếu thiếu dữ liệu hãy nói rõ "Chưa đủ dữ liệu"; (3) Dùng tiếng Việt rõ ràng, bình tĩnh, tối đa 160 từ; (4) Luôn nhắc đây chỉ là thông tin tham khảo, không thay thế tư vấn pháp lý.',
      input: `Câu hỏi của người lao động: ${question}\n\nGói luật đã duyệt (${lawQuery.lawPack!.countryName} ${lawQuery.lawPack!.version}):\n${deterministicFacts}\n\nNgữ cảnh đối chiếu: ${shortfallSummary || 'Chưa có dữ liệu đối chiếu kèm theo.'}`,
      store: false,
    });

    const aiText = interaction.output_text?.trim();
    return jsonResponse({
      safetyAlert: false,
      supported: true,
      lawPackVersion: `${lawQuery.lawPack!.countryName} ${lawQuery.lawPack!.version}`,
      answer: aiText || fallbackAnswer,
      citations: lawQuery.rules.map((r) => `${r.title} · ${r.sourceCitation}`),
      emergencyChannels: [],
      disclaimer: 'Thông tin chỉ mang tính tham khảo, không thay thế tư vấn pháp lý.',
      aiEnhanced: Boolean(aiText),
    });
  } catch {
    return jsonResponse({
      safetyAlert: false,
      supported: true,
      lawPackVersion: `${lawQuery.lawPack!.countryName} ${lawQuery.lawPack!.version}`,
      answer: fallbackAnswer,
      citations: lawQuery.rules.map((r) => `${r.title} · ${r.sourceCitation}`),
      emergencyChannels: [],
      disclaimer: 'Thông tin chỉ mang tính tham khảo, không thay thế tư vấn pháp lý.',
      aiEnhanced: false,
      aiNotice:
        'Đang hiển thị bản đối chiếu quy tắc xác định do dịch vụ diễn đạt AI tạm thời chưa khả dụng.',
    });
  }
}
