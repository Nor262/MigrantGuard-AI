# MigrantGuard AI — Yêu cầu huấn luyện mô hình AI/ML

> Tổng hợp từ: `SRS.md`, `BRD.md`, `MO_TA_GIAO_DIEN.md`, hồ sơ dự thi "Nobi Nobi", và code hiện có (`app/api/agent/route.ts`, `lib/legal.ts`, `lib/reconcile.ts`).
> Mục tiêu: xác định **phần nào trong 9 module thực sự cần mô hình học máy/học sâu**, phần nào chỉ cần luật/thuật toán xác định (deterministic), và **dataset nào cần thu thập/gán nhãn** để huấn luyện hoặc đánh giá.

## 0. Nguyên tắc nền tảng (bắt buộc phải giữ khi làm AI)

Toàn bộ tài liệu dự án thống nhất một ràng buộc thiết kế cốt lõi, **không được vi phạm khi đưa ML vào**:

- **LLM/mô hình học sâu chỉ được "diễn đạt" và "trích xuất"**, **không bao giờ được tự quyết định nhãn pháp lý hay kết luận cuối cùng** (SRS F-AIS-02, BRD A06, DEC-18).
- Mọi kết luận "Phù hợp / Cần rà soát / Chưa đủ dữ liệu" phải đi qua **GuardProof** — 7 phép thử xác định (nguồn, quy tắc, tái lập, liên quan, giới hạn, ngôn ngữ, toàn hồ sơ) — không phải output trực tiếp của model.
- AI Studio chỉ được train/test trên **dữ liệu tổng hợp (synthetic/fixture)**; dữ liệu thật của người dùng chỉ dùng khi có "grant" riêng, được audit.
- Mô hình đã đăng ký phải **ghim phiên bản, kiểm mã băm**, có trạng thái (Đang dùng/Chờ đánh giá/Đã gỡ) — tức cần MLOps/model registry, không phải "train một lần rồi dùng mãi".

## 1. Bảng tổng quan: 9 module × có cần ML/DL không

> **Lưu ý sau rà soát lại (xem mục 1.1):** bảng dưới đây ở lần viết đầu đã đánh giá hơi vội với 4 module (Work Log, Salary Twin, Debt & Family, phần lõi Legal Compass) — gắn "❌ Không cần" cho toàn bộ module trong khi thực ra **phần đầu vào/dự báo** của chúng có chỗ hợp lý để dùng ML. Bảng đã sửa lại tách rõ "lõi tính toán" (luôn tất định, bắt buộc) với "phần đầu vào/nâng cao" (có thể dùng ML, không bắt buộc cho MVP).

| # | Module | Cần ML/DL? | Loại kỹ thuật | Lý do |
|---|---|---|---|---|
| 1 | **Contract DNA** | ✅ Bắt buộc | OCR đa ngôn ngữ + NER (Named Entity/Field Extraction) + Document diff | Đọc ảnh/PDF hợp đồng viết tay/scan nhiều ngôn ngữ, chữ viết (Thái, Khmer, Myanmar, Lào, Nepal, Tagalog...), trích trường có cấu trúc |
| 2 | **Legal Compass** | ⚠️ Một phần | Semantic retrieval/embedding (nâng cao) trên nền **rule engine** (Law Pack Engine, bắt buộc tất định) | Việc "tra đúng điều luật" là tra cứu có điều kiện; embedding chỉ hỗ trợ tìm theo câu hỏi tự nhiên, không quyết định nhãn pháp lý |
| 3 | **Rights Agent** | ✅ Bắt buộc (dùng LLM có sẵn qua API, không tự huấn luyện) | LLM (hiện dùng Gemini) trong kiến trúc RAG, chỉ để "diễn đạt lại" | Code thực tế (`app/api/agent/route.ts`) gọi Gemini để viết lại câu trả lời từ các rule đã truy xuất; không fine-tune |
| 4 | **Work Log** | ⚠️ Lõi không cần, phần nâng cao có thể cần | Lõi: rule-based (ca trùng, giờ phi lý = if/else). Nâng cao: mô hình phát hiện bất thường (anomaly detection) trên chuỗi thời gian ca làm | Rule chỉ bắt được bất thường đã biết trước (ca trùng giờ); phát hiện **mẫu hình bất thường ẩn** (ví dụ dấu hiệu cưỡng bức lao động qua lịch làm việc) cần mô hình học từ dữ liệu lịch sử nhiều người dùng |
| 5 | **PayGuard AI** | ✅ Bắt buộc (chỉ phần đọc phiếu lương) | OCR cho phiếu lương; phần đối chiếu là **thuật toán xác định** (`lib/reconcile.ts` — MG-Reconcile) | SRS nói rõ: "không so tổng với thực nhận bằng suy đoán", phép tính đối chiếu phải tái lập được 100% |
| 6 | **Evidence Vault** | ✅ Bắt buộc | NER nhận diện PII (Personally Identifiable Information) để tự động che khi chia sẻ Case Pack | Cần phân loại vùng dữ liệu nhạy cảm trong tài liệu tự do |
| 7 | **Salary Twin** | ⚠️ Lõi không cần, **đầu vào cần ML dự báo** | Lõi: mô phỏng dòng tiền tất định (công thức cộng/trừ theo kịch bản người dùng nhập). Đầu vào nâng cao: **time-series forecasting** (tỷ giá, lạm phát/chi phí sinh hoạt, xác suất có tăng ca) | Xem phân tích chi tiết ở mục 1.1 — hiện **chưa có code triển khai module này** (chỉ có nhãn giao diện trong `lib/i18n/`), nên các con số "thuận lợi/bất lợi" hiện chỉ là giả định người dùng tự nhập, chưa có nguồn dữ liệu thật |
| 8 | **Cost Ledger** | ✅ Bắt buộc (một phần) | OCR + NER cho hóa đơn/biên lai chi phí di cư | Tương tự Contract DNA nhưng cho chứng từ chi phí |
| 9 | **Debt & Family** | ⚠️ Lõi không cần, phần nâng cao có thể cần | Lõi: thuật toán tài chính định lượng (stress test theo công thức). Nâng cao: mô hình rủi ro vỡ nợ/dự báo thu nhập biến động để tạo kịch bản thực tế hơn thay vì người dùng tự đoán | Dùng Salary Twin làm bộ tính kịch bản (SRS) → cùng phụ thuộc vào dự báo đầu vào như mục 7 |

**Kết luận sau rà soát:** có **6 nhóm kỹ thuật ML/DL**, chia 2 mức:

**Bắt buộc (MVP không chạy được nếu thiếu):**
1. OCR đa ngôn ngữ/đa chữ viết — Contract DNA, PayGuard AI, Cost Ledger
2. NER / Trích xuất trường có cấu trúc từ văn bản lao động — Contract DNA, PayGuard AI, Cost Ledger
3. PII Detection — Evidence Vault
4. LLM qua API cho diễn đạt (không fine-tune) — Rights Agent

**Nâng cao (không bắt buộc cho MVP, nhưng là phần "tại sao con số này ra vậy" mà bạn hỏi):**
5. Semantic retrieval/embedding — hỗ trợ Legal Compass tìm luật theo câu hỏi tự nhiên
6. **Time-series forecasting** (tỷ giá hối đoái, lạm phát/chi phí sinh hoạt theo quốc gia, xác suất tăng ca theo mùa vụ/ngành) — nuôi số liệu đầu vào thực tế cho Salary Twin và Debt & Family, thay vì để người dùng tự đoán con số
7. (tùy chọn) Anomaly detection trên chuỗi ca làm — Work Log, hỗ trợ phát hiện dấu hiệu bóc lột sớm hơn rule cố định

Ngoài ra có **GuardProof** và **Wage Radar** — không phải mô hình dự đoán, mà là:
- GuardProof: bộ kiểm chứng xác định (rule-based verification, 7 test)
- Wage Radar: thống kê tổng hợp có k-anonymity + differential privacy (tham số k, ε) — thuộc về thống kê bảo vệ riêng tư, không phải học máy dự đoán.

---

## 2. Chi tiết kỹ thuật theo từng nhu cầu AI

### 2.1 OCR đa ngôn ngữ / đa chữ viết
- **Áp dụng cho:** Contract DNA (FR-CON-01), PayGuard AI (FR-PAY-01), Cost Ledger (FR-CST-01)
- **Yêu cầu từ SRS/BRD:** chạy **cục bộ trên thiết bị (Z0)**, không gửi ảnh ra ngoài; có "ma trận độ phủ OCR" theo ngôn ngữ/chữ viết (UC-KNW-01); khi chữ viết chưa hỗ trợ → trạng thái `unsupported script`, chuyển nhập tay.
- **Kỹ thuật đề xuất:** mô hình OCR on-device nhẹ (ví dụ kiến trúc CRNN/Transformer-OCR dạng mobile, hoặc fine-tune Tesseract/PaddleOCR) cho từng ngôn ngữ mục tiêu — đối chiếu các gói ngôn ngữ đã có trong code (`lib/i18n/`: vi, en, th, km, my, ne, tl, id).
- **Dataset cần:**
  - Ảnh/scan hợp đồng lao động, phiếu lương, hóa đơn thật (đã ẩn danh hóa) theo từng ngôn ngữ/chữ viết mục tiêu.
  - Vì dữ liệu thật nhạy cảm và khó xin phép ban đầu → **dữ liệu tổng hợp (synthetic)**: tạo mẫu hợp đồng/phiếu lương giả lập đúng định dạng từng quốc gia (có thể render từ template + font + chữ viết tay giả lập/augmentation).
  - Nguồn hợp tác: NGO lao động di cư, công đoàn, văn phòng xuất khẩu lao động, bộ Lao động các nước hành lang di cư mục tiêu (cung cấp mẫu biểu chuẩn, không phải dữ liệu cá nhân thật).
  - Bộ test độ phủ (coverage matrix) phải có **tập test riêng theo ngôn ngữ × loại tài liệu** để đo tỷ lệ nhận dạng trước khi công bố "hỗ trợ".

### 2.2 NER / Trích xuất trường có cấu trúc (Information Extraction)
- **Áp dụng cho:** Contract DNA (bên ký, thời hạn, lương, phụ cấp, khấu trừ, điều khoản chấm dứt...), PayGuard AI (lương cơ bản, tăng ca, thuế, bảo hiểm, thực nhận...), Cost Ledger (phí tuyển dụng, đào tạo, di chuyển, nhà ở...).
- **Ràng buộc bắt buộc:** mỗi trường trích xuất phải gắn **nguồn (trang/dòng)**, có trạng thái `Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu`; trường chưa xác nhận **không bao giờ** được dùng làm sự thật cho phép tính (SRS §FR-CON-01).
- **Kỹ thuật đề xuất:** mô hình NER chuyên biệt theo domain lao động (có thể fine-tune mô hình nền đa ngôn ngữ nhỏ, hoặc dùng LLM extraction có structured-output schema — nhưng **luôn qua bước xác nhận người dùng**, không tự động tin).
- **Dataset cần:**
  - Tập hợp đồng lao động/phiếu lương đã **gán nhãn thủ công** theo schema trường (bên ký, lương, kỳ, khấu trừ...) — cần chuyên gia lao động/luật sư địa phương tham gia gán nhãn vì schema khác nhau theo "Law Pack" từng quốc gia.
  - Vì mỗi "gói dữ liệu địa phương phải được rà soát và kiểm thử riêng trước khi dùng cho nhận định pháp lý" (hồ sơ dự thi), dataset phải được **chia theo quốc gia/hành lang di cư**, không gộp chung.
  - Có thể khởi đầu bằng **synthetic labeled data**: sinh hợp đồng mẫu theo luật từng nước rồi tự gán nhãn chương trình (vì biết trước cấu trúc), dùng để pretrain/test trước khi có dữ liệu thật.

### 2.3 PII Detection (phát hiện dữ liệu định danh cá nhân)
- **Áp dụng cho:** Evidence Vault — khi tạo Case Pack chia sẻ, "thông tin nhạy cảm được che trên bản chia sẻ".
- **Kỹ thuật đề xuất:** mô hình NER chuyên về PII (tên, số CMND/hộ chiếu, địa chỉ, số điện thoại) đa ngôn ngữ — có thể dùng bộ NER PII mã nguồn mở (ví dụ Presidio) rồi fine-tune thêm theo định dạng giấy tờ của các nước hành lang di cư.
- **Dataset cần:** tài liệu mẫu (hợp đồng, CMND/hộ chiếu giả lập — KHÔNG dùng giấy tờ thật) có gán nhãn vùng PII, theo từng định dạng giấy tờ quốc gia.

### 2.4 Semantic Retrieval / RAG cho Legal Compass & Rights Agent
- **Hiện trạng code:** `app/api/agent/route.ts` đã triển khai mô hình đúng tinh thần SRS: query luật theo rule xác định trước (`queryLawRulesBitemporal`) → đưa facts đã xác định vào prompt → gọi LLM (Gemini) chỉ để "diễn đạt lại", có fallback trả lời xác định nếu LLM lỗi hoặc không có key. **Đây không phải huấn luyện mô hình, mà là dùng LLM có sẵn qua API với system prompt chặt.**
- **Việc cần làm thêm (không phải "train"):**
  - Xây **embedding index** cho Law Pack để Legal Compass tìm đúng điều luật khi câu hỏi diễn đạt tự nhiên (không chỉ match từ khóa) — dùng mô hình embedding đa ngôn ngữ có sẵn (không cần tự huấn luyện).
  - Không fine-tune LLM nền; chỉ cần **bộ test case (golden set)** câu hỏi-đáp mẫu để đánh giá GuardProof (tỷ lệ từ chối đúng khi thiếu nguồn, tỷ lệ trích dẫn đúng).
- **Dataset cần:** bộ câu hỏi thật của lao động di cư (thu thập từ Support Workspace/chuyên viên hỗ trợ) ghép với câu trả lời chuẩn đã chuyên gia duyệt — dùng làm **test set đánh giá**, không phải tập huấn luyện LLM.

### 2.5 GuardProof (không phải ML, nhưng cần "đánh giá" bằng dữ liệu)
- Là bộ **7 phép thử xác định** (nguồn, quy tắc, tái lập, liên quan, giới hạn, ngôn ngữ, toàn hồ sơ) — triển khai bằng logic, không học từ dữ liệu.
- Dataset cần: **fixture/synthetic test suite** mô phỏng các ca sai (thiếu nguồn, luật hết hiệu lực, ngôn ngữ chưa hỗ trợ...) để kiểm GuardProof có bắt lỗi đúng không — đây là bộ test, không phải training set.

### 2.6 Wage Radar (thống kê bảo vệ riêng tư, không phải ML dự đoán)
- Dùng tham số **k-anonymity** và **ε (epsilon) differential privacy** để công bố tín hiệu lương tập thể mà không lộ cá nhân.
- Không cần huấn luyện mô hình; cần **dữ liệu tổng hợp** để mô phỏng chính sách (k, ε, chu kỳ công bố) trước khi áp dụng thật (FR-RAD-04/AIS-03).

---

## 3. Bảng tổng hợp nguồn dataset cần thu thập

| Loại dữ liệu | Dùng cho | Nguồn khả thi | Ghi chú riêng tư |
|---|---|---|---|
| Ảnh/scan hợp đồng lao động thật (đa ngôn ngữ) | OCR, NER | NGO lao động di cư, công đoàn, văn phòng XKLĐ, người dùng tình nguyện đồng ý | Phải ẩn danh hóa (che tên, số giấy tờ) trước khi dùng train |
| Mẫu hợp đồng chuẩn theo luật từng nước | NER, Law Pack | Bộ Lao động, đại sứ quán, luật sư địa phương | Không phải dữ liệu cá nhân — an toàn dùng ngay |
| Phiếu lương thật (đa định dạng) | OCR, PayGuard | Người dùng tình nguyện, công ty đối tác thử nghiệm | Ẩn danh hóa bắt buộc |
| Hóa đơn/biên lai chi phí di cư | OCR Cost Ledger | Người dùng, trung tâm tư vấn di cư | Ẩn danh hóa |
| Giấy tờ tùy thân mẫu (giả lập) | PII detection | Tự tạo bằng template giả, KHÔNG dùng giấy tờ thật | An toàn tuyệt đối vì không phải dữ liệu thật |
| Văn bản luật lao động chính thức | Legal Compass (Law Pack), embedding | Cổng thông tin pháp luật nhà nước, công báo | Dữ liệu công khai — an toàn |
| Câu hỏi-đáp thật của lao động di cư | Test set Rights Agent/GuardProof | Lịch sử ca hỗ trợ (Support Workspace), đã được chuyên viên duyệt câu trả lời | Cần ẩn danh hóa; chỉ dùng làm test, không train LLM |
| Dữ liệu tổng hợp/fixture (synthetic) | AI Studio benchmark, Wage Radar mô phỏng | Tự sinh bằng script dựa trên schema đã có | An toàn, bắt buộc dùng cho mọi thử nghiệm ban đầu (SYNTHETIC DATA banner) |

---

## 4. Thứ tự ưu tiên triển khai (đề xuất)

1. **Synthetic data trước** — sinh hợp đồng/phiếu lương/hóa đơn mẫu theo từng Law Pack để test OCR + NER mà chưa cần dữ liệu thật.
2. **OCR đa ngôn ngữ** — ưu tiên ngôn ngữ đã có trong `lib/i18n/` (vi, th, km, my, ne, tl, id, en), vì giao diện đã hỗ trợ sẵn.
3. **NER trích xuất trường hợp đồng/phiếu lương** — cần chuyên gia lao động gán nhãn theo từng quốc gia, song song với việc xây Law Pack.
4. **PII detection cho Evidence Vault** — có thể dùng mô hình mã nguồn mở có sẵn, fine-tune nhẹ theo định dạng giấy tờ khu vực.
5. **Embedding/retrieval cho Legal Compass** — không cần huấn luyện, chỉ cần tích hợp mô hình embedding có sẵn + xây golden test set để đánh giá qua GuardProof.
6. Rights Agent **giữ nguyên kiến trúc hiện tại** (LLM API ngoài qua prompt, không fine-tune) — chỉ cần mở rộng golden test set khi thêm Law Pack mới.

---

---

## 5. Đặc tả kỹ thuật cho BE — API contract + schema (định nghĩa thật, không suy luận từ tài liệu nữa)

Mục này định nghĩa cụ thể request/response, DB schema và service boundary để code được ngay. Mỗi dịch vụ AI là **một microservice/internal API riêng**, BE gọi vào như gọi dịch vụ xác định khác — không nhúng model trực tiếp vào logic nghiệp vụ, đúng nguyên tắc "AI chỉ đề xuất, không nằm trên đường quyết định" (mục 0).

### 5.1 `ModelRegistry` — bảng DB bắt buộc trước khi có bất kỳ model nào chạy production

```ts
interface ModelRegistryEntry {
  modelId: string;          // duy nhất, ví dụ "ocr-th-v1.2"
  task: 'ocr' | 'ner_extraction' | 'pii_detection' | 'embedding' | 'llm_rephrase' | 'forecasting' | 'anomaly_detection';
  status: 'pending_review' | 'active' | 'retired';
  version: string;          // semver, ghim cứng
  artifactHash: string;     // SHA-256 của file trọng số/weight để kiểm toàn vẹn
  allowedRole: 'extract_only' | 'rephrase_only' | 'suggest_only'; // KHÔNG có 'decide'
  countryScope: string[] | 'global';  // model nào dùng cho Law Pack quốc gia nào
  createdAt: string;
  retiredAt?: string;
}
```
- Quy tắc cứng: field `allowedRole` không bao giờ được set giá trị cho phép model tự kết luận nhãn pháp lý — enforce ở tầng DB constraint + code review, không chỉ ở tài liệu.

### 5.2 Dịch vụ OCR — `POST /internal/ai/ocr/extract`

```ts
// Request
interface OcrRequest {
  documentId: string;
  imageBase64: string;       // ảnh/scan một trang
  languageHint: 'vi'|'th'|'km'|'my'|'ne'|'tl'|'id'|'en';
  documentType: 'contract' | 'payslip' | 'receipt';
}
// Response
interface OcrResponse {
  documentId: string;
  modelId: string;           // tham chiếu ModelRegistry
  status: 'ok' | 'unsupported_script' | 'low_confidence';
  lines: Array<{
    text: string;
    page: number;
    bboxLine: number;        // vị trí dòng để gắn nguồn (SRS yêu cầu trang/dòng)
    confidence: number;      // 0..1
  }>;
}
```
- Chạy **cục bộ trên thiết bị** (Z0) theo BRD A06 — BE chỉ nhận kết quả đã OCR xong từ client, không nhận ảnh gốc, trừ khi user bật đồng bộ có mã hóa.

### 5.3 Dịch vụ NER / Trích xuất trường — `POST /internal/ai/extract-fields`

```ts
// Request
interface ExtractFieldsRequest {
  documentId: string;
  ocrLines: OcrResponse['lines'];
  documentType: 'contract' | 'payslip' | 'receipt';
  countryCode: string;       // schema trường khác nhau theo Law Pack
}
// Response
interface ExtractedField {
  fieldKey: string;          // ví dụ "base_salary", "overtime_rate", "termination_clause"
  value: string;
  sourcePage: number;
  sourceLine: number;
  status: 'confirmed_by_user' | 'needs_user_confirmation' | 'insufficient_data';
  modelId: string;
}
interface ExtractFieldsResponse {
  documentId: string;
  fields: ExtractedField[];
}
```
- **Ràng buộc BE bắt buộc:** mọi `ExtractedField.status !== 'confirmed_by_user'` **không được phép** đưa vào `lib/reconcile.ts` (MG-Reconcile) hay bất kỳ phép tính quyền lợi nào. Validate ở tầng service, không chỉ ở UI.
- Schema trường (`fieldKey` list) phải định nghĩa theo từng `countryCode` trong bảng `FieldSchemaByCountry` riêng — vì mỗi Law Pack có bộ trường khác nhau.

### 5.4 Dịch vụ PII Detection — `POST /internal/ai/pii/detect`

```ts
interface PiiDetectRequest {
  text: string;               // nội dung Case Pack trước khi chia sẻ
  documentType: 'contract' | 'payslip' | 'receipt' | 'id_document' | 'free_text';
}
interface PiiSpan {
  start: number;
  end: number;
  entityType: 'full_name' | 'id_number' | 'phone' | 'address' | 'passport_no';
  confidence: number;
}
interface PiiDetectResponse {
  spans: PiiSpan[];
  redactedText: string;       // text đã che sẵn theo mặc định
}
```
- Áp dụng ngay trước bước "xem trước bản che" của Evidence Vault (FR-EVI/UC-EVI-03 trong SRS) — user vẫn xem và chỉnh tay trước khi gửi, model chỉ đề xuất.

### 5.5 Dịch vụ Embedding/Retrieval cho Legal Compass — `POST /internal/ai/legal/search`

```ts
interface LegalSearchRequest {
  queryText: string;
  countryCode: string;
  asOfDate: string;           // bitemporal — chỉ tìm luật còn hiệu lực tại thời điểm này
}
interface LegalSearchResult {
  ruleId: string;
  score: number;               // độ tương đồng embedding, chỉ để xếp hạng
  title: string;
  sourceCitation: string;
}
interface LegalSearchResponse {
  results: LegalSearchResult[]; // top-k, đưa tiếp vào queryLawRulesBitemporal() để lọc theo rule xác định
}
```
- **Luồng bắt buộc:** `LegalSearchResponse` chỉ là gợi ý ứng viên; quyết định cuối cùng vẫn phải qua `queryLawRulesBitemporal()` (đã có trong `lib/legal.ts`) để áp bitemporal + rule xác định, đúng kiến trúc hiện tại của `app/api/agent/route.ts`.

### 5.6 Dịch vụ LLM rephrase cho Rights Agent — đã có, định nghĩa lại hợp đồng rõ ràng

Giữ nguyên route `app/api/agent/route.ts` hiện tại, nhưng tách rõ input contract để test được độc lập:

```ts
interface RephraseRequest {
  question: string;
  verifiedFacts: Array<{ title: string; summary: string; sourceCitation: string; effectiveFrom: string }>;
  shortfallSummary?: string;
  maxWords: number;            // hiện đang hardcode 160 trong prompt — nên đưa thành config
}
interface RephraseResponse {
  answerText: string;
  aiEnhanced: boolean;         // false nếu fallback về deterministicFacts
}
```
- Để test được: viết **golden test set** (câu hỏi + verifiedFacts mẫu + câu trả lời kỳ vọng) chạy qua GuardProof để đo tỷ lệ "bịa thêm điều luật" — đây là tập dữ liệu BE cần chuẩn bị trước khi launch, không phải dữ liệu huấn luyện.

### 5.7 Dịch vụ Forecasting cho Salary Twin / Debt & Family — `POST /internal/ai/forecast`

```ts
interface ForecastRequest {
  metric: 'fx_rate' | 'cost_of_living_index' | 'overtime_probability';
  countryCode: string;        // nước làm việc
  homeCountryCode?: string;   // cho fx_rate: cặp tiền tệ
  horizonMonths: number;      // ví dụ 12
}
interface ForecastPoint {
  month: string;              // YYYY-MM
  pointEstimate: number;
  lowerBound: number;         // khoảng tin cậy — bắt buộc, không trả 1 số chắc nịch
  upperBound: number;
}
interface ForecastResponse {
  metric: string;
  modelId: string;
  points: ForecastPoint[];
  dataAsOf: string;           // ngày dữ liệu nguồn gần nhất — để hiển thị "ước tính, không phải cam kết"
}
```
- **Ràng buộc bắt buộc với BE:** `ForecastResponse` chỉ là **input gợi ý mặc định** để điền sẵn form kịch bản Salary Twin; người dùng luôn xem và có thể sửa từng số trước khi mô phỏng chạy — đúng tinh thần "không gán xác suất khi chưa hiệu chỉnh" (hồ sơ dự thi, mục Salary Twin). Salary Twin engine (`lib/salary-twin.ts` — **cần tạo mới, hiện chưa tồn tại**) nhận input đã xác nhận, chạy công thức dòng tiền tất định, không gọi model trong vòng lặp tính.
- Nguồn dữ liệu thật cho forecasting (không phải giả định/suy luận): tỷ giá — API ngân hàng trung ương hoặc dịch vụ tỷ giá công khai (vd. exchangerate.host, hoặc API trả phí nếu cần độ tin cậy cao hơn); chi phí sinh hoạt — chỉ số CPI công khai của cơ quan thống kê quốc gia; xác suất tăng ca — **hiện không có nguồn dữ liệu lịch sử nào trong dự án**, phải thu thập từ Work Log tổng hợp (ẩn danh, qua Wage Radar) sau khi có đủ người dùng, giai đoạn đầu để trống hoặc disable field này.

### 5.8 DB schema tối thiểu để chạy MLOps (bắt buộc trước khi gọi model đầu tiên trong production)

```sql
CREATE TABLE model_registry (
  model_id TEXT PRIMARY KEY,
  task TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending_review','active','retired')),
  version TEXT NOT NULL,
  artifact_hash TEXT NOT NULL,
  allowed_role TEXT NOT NULL CHECK (allowed_role IN ('extract_only','rephrase_only','suggest_only')),
  country_scope TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  retired_at TIMESTAMPTZ
);

CREATE TABLE ai_inference_log (
  id BIGSERIAL PRIMARY KEY,
  model_id TEXT NOT NULL REFERENCES model_registry(model_id),
  document_id TEXT,
  task TEXT NOT NULL,
  confidence NUMERIC,
  used_in_decision BOOLEAN NOT NULL DEFAULT false, -- PHẢI luôn false, audit định kỳ check field này
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
```
- `ai_inference_log.used_in_decision` là cột để **audit tự động** phát hiện vi phạm nếu có code lỡ dùng output model trực tiếp làm kết luận pháp lý — nên có job định kỳ quét bảng này đối chiếu với log GuardProof.

---

## 6. Giới hạn của tài liệu này

- Tài liệu dự án (SRS/BRD/hồ sơ dự thi) mô tả nghiệp vụ và ràng buộc kiến trúc, **không có chương kỹ thuật ML/dataset chi tiết** — nội dung Mục 2–4 ở trên là suy luận hợp lý từ yêu cầu chức năng, cần đội AI/ML xác nhận lại trước khi lập kế hoạch thu thập dữ liệu thật.
- Chưa rà soát toàn bộ 1389 dòng hồ sơ dự thi "Nobi Nobi" (chỉ phần mô tả 9 module và đóng góp kỹ thuật); nếu tài liệu có phụ lục dataset/kiến trúc AI riêng ở phần sau, cần đọc bổ sung.
- Chưa kiểm tra `lib/reconcile.ts`, `lib/legal.ts` chi tiết để xác nhận 100% không có logic ML ẩn trong đó (mới xem `app/api/agent/route.ts`).
