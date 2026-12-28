# Bàn giao huấn luyện mô hình — MigrantGuard AI

Lập ngày 28/12/2026.

## Trong gói có gì

| Thư mục      | Nội dung                                                                   |
| ------------ | -------------------------------------------------------------------------- |
| `dataset/`   | Dữ liệu đã chuẩn hóa (JSONL, UTF-8), `manifest.json` ghi số dòng và mã băm |
| `code/`      | Mã huấn luyện, đo, và dữ liệu đúng như mã đang đọc                         |
| `HANDOFF.md` | Tài liệu này                                                               |

Không có trọng số mô hình, khóa API hay dữ liệu người dùng. Phần lấy từ bên thứ ba ghi ở `dataset/LICENSES.md`, khi chuyển tiếp phải giữ ghi công.

## Định dạng dữ liệu

**Tìm điều luật** (`dataset/retrieval/`)

- `corpus.jsonl`: mỗi dòng một điều luật Đài Loan (`id`, `law_zh`, `law_en`, `article`, `zh`, `en`, ...).
- Các tệp câu hỏi: `{"id", "query", "lang", "positive_ids": [...], "refuse", "source"}`. Câu phải từ chối có `positive_ids` rỗng.

| Tệp                           | Dùng để                                     | Nguồn                   |
| ----------------------------- | ------------------------------------------- | ----------------------- |
| `train.jsonl`                 | Huấn luyện                                  | Gemini viết, chưa ai rà |
| `valid.jsonl`                 | Chọn epoch                                  | Gemini viết, chưa ai rà |
| `benchmark.jsonl`             | Chọn mô hình và ngưỡng                      | Trợ lý lập trình viết   |
| `golden.jsonl`                | Chỉ chấm điểm cuối                          | Trợ lý lập trình viết   |
| `calibration_negatives.jsonl` | Chọn ngưỡng từ chối                         | Trợ lý lập trình viết   |
| `held_out_articles.jsonl`     | Điều luật **không được** đưa vào huấn luyện | Tám luật chính          |

**Trích trường** (`dataset/fields/`): `{"id", "lang", "text", "spans": [{"label", "start", "end", "text"}]}`. `start`/`end` là vị trí ký tự Unicode (Python). Chín ngôn ngữ: vi, en, id, tl, zh, th, km, my, ne. Toàn bộ là tài liệu giả sinh từ `code/fields.py`. `test_unseen` dùng cách viết nhãn không có trong train. Riêng `valid` chỉ để theo dõi, mã hiện tại chưa dùng.

**Che thông tin cá nhân** (`dataset/pii/`): cùng dạng `{"id", "lang", "text", "spans"}`.

| Tệp                                       | Nội dung                                                   |
| ----------------------------------------- | ---------------------------------------------------------- |
| `labour_train.jsonl`, `labour_test.jsonl` | Tên và số điện thoại trên giấy tờ lao động giả, 9 ngôn ngữ |
| `openpii_test.jsonl`                      | OpenPII validation (vi, en, id, tl, zh), chỉ để đo         |

Tập huấn luyện của OpenPII **chưa tải** (khoảng 4,3 GB, `data/train.jsonl` trên Hugging Face, CC BY 4.0).

**Đọc ảnh** (`dataset/ocr/`): `{"id", "lang", "image", "text", ...}`, đường dẫn ảnh tính từ `dataset/`.

| Tệp                                     | Nội dung                                                    |
| --------------------------------------- | ----------------------------------------------------------- |
| `pages_train.jsonl`, `pages_test.jsonl` | 360 trang giả dựng thành ảnh, làm mờ và nghiêng, 9 ngôn ngữ |
| `thai_test.jsonl`                       | Ảnh tiếng Thái của OpenThaiGPT, có chữ viết tay, chỉ để đo  |

Chừng này đủ để đo, **chưa đủ để huấn luyện OCR**. Không có ảnh chụp thật của hợp đồng hay phiếu lương.

**Chưa có dữ liệu:** dự báo tỷ giá, chi phí, tăng ca và phát hiện ca làm bất thường.

## Cài đặt

Python 3.12. Chạy trong `code/`:

```powershell
py -3.12 -m venv .venv
.venv\Scripts\pip install -r requirements.lock.txt --extra-index-url https://download.pytorch.org/whl/cpu
```

Máy có GPU: cài `torch` bản CUDA phù hợp thay cho dòng `torch==2.16.0+cpu`. Mã tự dùng GPU nếu có, **nhưng mới chỉ chạy thử trên CPU**. Mô hình nền `intfloat/multilingual-e5-small` (MIT) tự tải từ Hugging Face ở lần chạy đầu.

## Việc cần làm

Trong các lệnh dưới đây, `python` là `.venv\Scripts\python`.

### 1. Mô hình tìm luật (ưu tiên 1)

Số đo bản đang chạy, câu tiếng Việt trên `golden`: đúng ở kết quả đầu **36%**, trong 3 kết quả **52%**, câu gần chủ đề bị từ chối đúng **42%**. Trên `benchmark`: Recall@1 0,32.

```powershell
python train_questions.py --out e5-small-twlabour-q2
python eval_golden.py --model artifacts/e5-small-twlabour-q2
python evaluate.py
```

- Trên CPU 8 nhân mất khoảng 2–3 giờ. Lần chạy ở máy cũ bị dừng giữa chừng nên **chưa có số đo** cho bản này.
- Đạt: Recall@1 tiếng Việt từ 0,50 trở lên. Không đạt thì giữ bản cũ.
- `evaluate.py` chọn mô hình theo `benchmark`, ghi lại `artifacts/index.npy`, `registry.json` và ngưỡng. Sau đó chạy `python eval_golden.py --register`.
- Hướng thử tiếp: reranker trên 20 kết quả đầu (ví dụ `cross-encoder/mmarco-mMiniLMv2-L12-H384-v1`, khoảng 471 MB); thêm câu hỏi tiếng Việt viết theo cách nói của người lao động; thêm câu phủ định gần chủ đề.

### 2. Mô hình trích trường (ưu tiên 2)

```powershell
python train_fields.py --out fields-small2
```

- Xem `reports/fields_fields-small2.md` sau khi chạy.
- Đạt: F1 với nhãn chưa thấy từ 88% trở lên, không ngôn ngữ nào dưới 75%.
- So với bản cũ (cần bản cũ ở `artifacts/fields-small`): `python compare_fields.py artifacts/fields-small artifacts/fields-small2`.
- Cách viết nhãn th, km, my, ne (`fields_more.py`) **cần người bản ngữ xem lại**.
- Muốn dùng trên web: đổi `MODEL_DIR` trong `read_doc.py`, thêm gói `tha`, `khm`, `mya`, `nep` cho Tesseract.

### 3. Đọc ảnh (ưu tiên 3)

Bản `fields-small` cũ: F1 56% trên chữ gõ, **28% trên ảnh giả lập qua OCR** (`reports/labour_ocr.md`).

```powershell
python eval_labour.py ocr --model artifacts/fields-small2
```

Cần Tesseract, gói `tessdata_best` ở `data/external/tessdata` và Microsoft Edge. Nên thử: cho mô hình học trên chữ đã qua OCR; xử lý ảnh trước khi OCR; đo trên 30–50 ảnh thật được phép dùng.

### 4. Chưa làm, không nên huấn luyện lúc này

Dự báo tỷ giá, chi phí, tăng ca và phát hiện ca làm bất thường: chưa có dữ liệu. Che dữ liệu cá nhân dùng GLiNER có sẵn (`reports/labour_mask.md`); Gemini dùng qua API.

## Quy tắc bắt buộc

- Không đưa `golden` vào huấn luyện, chọn epoch hay chọn ngưỡng.
- Không đưa điều luật trong `held_out_articles.jsonl` vào huấn luyện, và không gửi chúng cho công cụ sinh câu hỏi.
- Không dùng tài liệu thật của người lao động khi chưa được phép và chưa che tên, số giấy tờ.
- Mô hình chỉ gợi ý và trích xuất, không tự kết luận pháp lý.
- Giao lại: thư mục mô hình, `training_log*.json`, báo cáo đo và mã băm SHA-256.

## Giới hạn của dữ liệu

- Chỉ có luật Đài Loan (bản tải ngày 11/12/2026). Kiểm tra lại điều khoản nguồn trước khi phát hành thương mại.
- Câu hỏi do mô hình và trợ lý viết, **không phải câu hỏi người dùng thật, chưa có luật sư duyệt**. Kiểm tra điều khoản của Gemini API về việc dùng đầu ra để huấn luyện.
- Chỉ 2.546 trong số điều luật train/validation có câu hỏi.
- Tài liệu trích trường là giả, sạch, ít đa dạng; điểm số trên đó cao hơn thực tế.
- `gen_questions.py` và `eval_ocr.py` đọc thêm tệp của toàn bộ dự án, không chạy được từ riêng gói này. Các lệnh ở trên không cần chúng (`eval_labour.py ocr` chỉ mượn hàm của `eval_ocr.py`).
