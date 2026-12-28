# AI: tìm điều luật lao động Đài Loan

## Cái gì là của ai

| Thành phần                             | Nguồn gốc                                                                        |
| -------------------------------------- | -------------------------------------------------------------------------------- |
| `intfloat/multilingual-e5-small`       | Mô hình nền do bên thứ ba huấn luyện sẵn (giấy phép MIT)                         |
| `artifacts/e5-small-twlabour`, `...-q` | Hai bản **tinh chỉnh** của mô hình nền, huấn luyện tại máy này                   |
| BM25 (`common.py`)                     | Thuật toán tìm theo từ khóa, không huấn luyện                                    |
| Gemini (nếu đặt `GEMINI_API_KEY`)      | API bên ngoài, viết câu trả lời từ quy tắc và trích đoạn đã tìm; bật khi có khóa |

Không có mô hình nào được huấn luyện từ đầu. Trợ lý không tự sinh điều luật: nó trích nguyên văn điều tìm được.

## Dịch vụ đang chạy mô hình nào

**`e5-small-twlabour-q`**: mô hình nền được tinh chỉnh trên cặp (câu hỏi, điều luật). `evaluate.py` chọn mô hình có MRR@10 cao nhất trên bộ câu hỏi:

| Phép đo                                                            | Mô hình gốc | Tinh chỉnh v1 (ghép Anh–Trung) | Tinh chỉnh theo câu hỏi |
| ------------------------------------------------------------------ | ----------- | ------------------------------ | ----------------------- |
| Câu hỏi tiếng Anh (28), MRR@10                                     | 0,579       | 0,355                          | **0,682**               |
| Câu hỏi tiếng Việt (28), MRR@10                                    | 0,306       | 0,314                          | **0,481**               |
| Câu hỏi tiếng Việt, Recall@1                                       | 0,179       | 0,214                          | **0,321**               |
| Điều tiếng Anh tìm điều tiếng Trung, luật chưa học (504), Recall@1 | 0,318       | **0,960**                      | 0,865                   |

Số đầy đủ, gồm cả hybrid, ở `reports/evaluation.md`; hai lần đánh giá trước ở `reports/evaluation-run1.md` và `evaluation-run2.md`.

Câu hỏi tiếng Việt vẫn thường sai ở kết quả đầu tiên (khoảng 2 trên 3 câu), kể cả khi vượt ngưỡng. Trợ lý ghi rõ "có thể chưa đúng câu hỏi" bên cạnh trích dẫn. Web dịch câu hỏi tiếng Việt sang tiếng Anh bằng Gemini trước khi tìm: trên 28 câu trên, Recall@1 tăng từ 0,321 lên 0,393, MRR@10 từ 0,481 lên 0,530.

## Bộ câu chuẩn

`python eval_golden.py` chấm mô hình đang chạy trên `data/benchmark/golden.tsv` và ghi `reports/golden.md`: 67 câu có đáp án, 20 câu phải từ chối. Bộ này không dùng để huấn luyện hay chọn ngưỡng. Lệnh dừng nếu file mô hình khác mã băm trong `registry.json`; sau khi huấn luyện lại, chạy với `--register`.

Lần đo ngày 28/12/2026 (câu tiếng Việt): đúng ở kết quả đầu 36%, đúng trong 3 kết quả 52%. Câu gần chủ đề nhưng kho không có chỉ bị từ chối 42%. Phép đo không tính bước web dịch câu hỏi sang tiếng Anh.

## Dữ liệu

- Nguồn: R.O.C. (Taiwan) Laws & Regulations Database, Bộ Tư pháp: `https://law.moj.gov.tw/api/{Ch,En}/{Law,Order}/JSON` (bản cập nhật 2026/12/11).
- Giấy phép: Luật Bản quyền Đài Loan điều 9 loại luật, quy định và bản dịch chính thức khỏi đối tượng bảo hộ. Trang nguồn không có trang điều khoản dữ liệu mở mà tôi xác nhận được, nên kiểm tra lại trước khi phát hành thương mại.
- `build_dataset.py`: lọc nhóm lao động/việc làm, bỏ văn bản và điều đã bãi bỏ, ghép Trung và Anh theo mã văn bản và số điều. Số liệu ở `data/processed/quality_report.json`.
- Tám luật chính được giữ riêng, không dùng khi huấn luyện, để làm tập test.
- `data/benchmark/questions.jsonl`: câu hỏi Việt và Anh tổng hợp bằng mô hình ngôn ngữ từ nội dung điều luật. Không phải câu hỏi của người dùng thật, chưa có luật sư kiểm tra.
- Cập nhật: tải lại bốn tệp zip vào `data/raw/moj`, chạy `build_dataset.py`, `gen_questions.py`, `train_questions.py`, `evaluate.py`.

## Câu hỏi huấn luyện và sao lưu

- `gen_questions.py`: dùng Gemini viết câu hỏi Việt và Anh cho các điều luật trong tập train và validation, lưu ở `data/synthetic/questions.jsonl`. Đây là dữ liệu do mô hình sinh, chưa ai rà. Tám luật giữ riêng không được gửi đi.
- `push_hf.py`: đẩy dữ liệu và mô hình lên repo riêng tư trên Hugging Face, sau khi chạy `hf auth login`.

## Chạy

```powershell
cd D:\Pinno\MigrantGuard-AI\ml
py -3.12 -m venv .venv
.venv\Scripts\pip install -r requirements.lock.txt --extra-index-url https://download.pytorch.org/whl/cpu
.venv\Scripts\python build_dataset.py
.venv\Scripts\python train.py
.venv\Scripts\python train_questions.py   # cần data/synthetic/questions.jsonl
.venv\Scripts\python evaluate.py
.venv\Scripts\python serve.py
```

Web gọi dịch vụ này khi `AI_SEARCH_URL=http://127.0.0.1:8765`. Dịch vụ tắt thì web chỉ tìm theo từ khóa trên nguồn quản trị viên đã duyệt.

## Đọc ảnh hợp đồng và phiếu lương

`serve.py` nhận `POST /read`: Tesseract đọc chữ, rồi `fields-small` trích trường (`read_doc.py`). Cần Tesseract, `data/external/tessdata` và `artifacts/fields-small`. Mô hình trích trường chỉ được đo trên văn bản tổng hợp; chưa đo trên ảnh chụp thật. PDF có sẵn chữ được lấy chữ trực tiếp, PDF scan được dựng thành ảnh rồi mới OCR; chỉ đọc 5 trang đầu.

## Bằng chứng

- `artifacts/training_log.json`, `training_log_questions.json`: cấu hình, loss từng bước, điểm validation trước và sau.
- `logs/train.log`, `artifacts/checkpoints/`: log và checkpoint.
- `reports/evaluation.md`: so sánh BM25, mô hình nền, bản tinh chỉnh, hybrid.
- `artifacts/registry.json`: mô hình và phiên bản đang chạy (băm SHA-256 của trọng số), ngưỡng từ chối.
- `logs/inference.jsonl`: mỗi yêu cầu một dòng (thời gian, phiên bản, độ trễ, điều trả về; không lưu câu hỏi).

## Che dữ liệu cá nhân

Trước khi gửi chữ sang Gemini, web gọi `POST /mask` của `serve.py` (GLiNER, `mask.py`), rồi áp thêm quy tắc (`apps/web/lib/ai/guardrails.ts`). Dịch vụ tắt hoặc thiếu mô hình thì chỉ còn quy tắc.

- Che tên người, địa chỉ nhà, số điện thoại, email, số giấy tờ. Cố ý giữ tuổi, ngày tháng, thành phố, chức danh vì câu hỏi pháp lý cần đến.
- **Ảnh và PDF đính kèm, cùng tên tệp, vẫn được gửi nguyên.**
- Mô hình tải vào `data/external/models/gliner-pii` từ `urchade/gliner_multi_pii-v1` (Apache 2.0); thư viện có trong `requirements.lock.txt`.
- Số đo: `reports/pii-rules.md` (`eval_pii.mjs`), `reports/pii-models.md` (`eval_ner.py`, dòng `app` là cấu hình đang dùng). Đo trên OpenPII 1.5M validation (Ai4Privacy, CC BY 4.0), tải vào `data/external/openpii`.

## Trích trường từ hợp đồng và phiếu lương (app chưa dùng)

- `fields.py` sinh tài liệu giả (vi, en, id, tl, zh); `train_fields.py` huấn luyện đầu phân loại trên `multilingual-e5-small`, lưu `artifacts/fields-small`.
- F1: 99,9% với nhãn đã thấy, 81,4% với nhãn chưa từng thấy (tiếng Tagalog 63,4%). Số đo ở `reports/fields.md`; lần đầu (68,8% / 56,7%) ở `reports/fields-run1.md`.
- Chưa thử trên hợp đồng, phiếu lương thật hay chữ đọc từ OCR.

## OCR (app chưa dùng)

- `eval_ocr.py` đo Tesseract (gói `tessdata_best` trong `data/external/tessdata`). Số đo ở `reports/ocr.md`.

## Giới hạn

- Ngưỡng từ chối và việc chọn mô hình đều dựa trên chính bộ câu hỏi đánh giá, nên các con số là lạc quan.
- Chỉ có luật Đài Loan. Văn bản tiếng Việt chưa có trong kho; câu hỏi tiếng Việt được khớp xuyên ngôn ngữ.
- Chưa có reranker và vector DB: vài nghìn đoạn so trực tiếp bằng numpy là đủ.
- Chạy được sản phẩm thật cần người có chuyên môn pháp lý duyệt câu hỏi đánh giá và câu trả lời.
