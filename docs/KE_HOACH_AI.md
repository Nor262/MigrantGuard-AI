# Kế hoạch hoàn thiện phần AI

Lập ngày 27/12/2026, từ `docs/AI_TRAINING_REQUIREMENTS.md`, `ml/README.md` và `ml/reports/`. Thời gian là ước lượng phần máy chạy và viết mã, chưa tính việc phải chờ người.

## Hiện trạng

| Hạng mục                           | Hiện có                                           | Còn thiếu                                                                      |
| ---------------------------------- | ------------------------------------------------- | ------------------------------------------------------------------------------ |
| Tìm điều luật                      | e5-small đã tinh chỉnh, đang chạy                 | Câu tiếng Việt: Recall@1 0,32 (0,39 khi dịch sang Anh); chỉ có 56 câu đánh giá |
| Trích trường hợp đồng, phiếu lương | `fields-small`, đang chạy qua `/read`             | Nhãn lạ F1 81% (Tagalog 63%); thiếu th, km, my, ne; chưa có biên lai chi phí   |
| OCR                                | Tesseract có sẵn, không huấn luyện                | Chưa đo trên ảnh chụp thật; chữ viết tay tiếng Thái sai 34% ký tự              |
| Che dữ liệu cá nhân                | GLiNER có sẵn, đang chạy                          | Chưa đo trên giấy tờ lao động, chưa đo th, km, my, ne                          |
| Viết câu trả lời                   | Gemini qua API, không huấn luyện                  | Đã có bộ câu chuẩn cho phần tìm luật; chưa đo trả lời bịa của Gemini           |
| Dự báo tỷ giá, chi phí, tăng ca    | Không có                                          | Xem mục "Không nên huấn luyện"                                                 |
| Phát hiện bất thường ca làm        | Không có                                          | Xem mục "Không nên huấn luyện"                                                 |
| Sổ đăng ký mô hình                 | `artifacts/registry.json` có mã băm cả ba mô hình | Chỉ kiểm khi chạy `eval_golden.py`                                             |

## Thứ tự làm

### 1. Thước đo trước — đã làm ngày 28/12/2026

Kết quả ở `ml/reports/golden.md`. Câu tiếng Việt: đúng ở kết quả đầu 36%, trong 3 kết quả 52%; câu gần chủ đề phải từ chối chỉ đạt 42%. Bước 2 phải cải thiện cả phần từ chối này.

- Bộ câu chuẩn cho trợ lý: 50–100 câu kèm điều luật đúng, gồm cả câu phải từ chối.
- Ghi `fields-small` và GLiNER vào `registry.json` kèm mã băm.
- Xong khi: một lệnh in ra tỷ lệ trích đúng, từ chối đúng.

### 2. Tìm luật tiếng Việt (khoảng 1 ngày, tốn lượt gọi Gemini)

- Sinh thêm câu hỏi Việt cho các điều trong tập train, huấn luyện lại, đo trên tập giữ riêng.
- Thử reranker có sẵn trên 20 kết quả đầu.
- Đạt khi Recall@1 tiếng Việt từ 0,50 trở lên; không đạt thì giữ bản đang chạy.

### 3. Trích trường (khoảng 1 ngày)

- Thêm cách viết cho Tagalog; thêm biên lai chi phí; thêm th, km, my, ne (cần người bản ngữ xem lại nhãn).
- Đo trên chữ đọc từ OCR của ảnh tài liệu giả đã làm mờ, nghiêng.
- Đạt khi F1 nhãn lạ từ 88% trở lên, không ngôn ngữ nào dưới 75%.

### 4. OCR và che dữ liệu cá nhân trên ảnh thật (chờ ảnh)

- Cần 30–50 ảnh hợp đồng, phiếu lương được phép dùng, đã che tên và số giấy tờ.
- Đo trước; chỉ tinh chỉnh khi số đo cho thấy cần.

## Không nên huấn luyện lúc này

- **Dự báo tỷ giá, chi phí sống:** mô hình không đoán tỷ giá tốt hơn việc lấy giá trị mới nhất. Lấy số công khai, hiện kèm ngày và khoảng dao động, cho người dùng sửa.
- **Xác suất tăng ca, bất thường ca làm:** chưa có dữ liệu người dùng. Giữ quy tắc; xem lại khi có dữ liệu được đồng ý chia sẻ.
- **Mô hình ngôn ngữ viết câu trả lời:** tiếp tục dùng API.

## Việc cần bạn hoặc người ngoài

- Ảnh tài liệu thật (mục 4).
- Luật sư hoặc người làm công đoàn duyệt bộ câu chuẩn và bản tóm tắt luật.
- Người bản ngữ xem nhãn th, km, my, ne.
