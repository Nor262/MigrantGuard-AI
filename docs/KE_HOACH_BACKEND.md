# Kế hoạch hoàn thiện backend và tích hợp full-stack

Ngày lập: 24/12/2026.

## Quyết định kiến trúc

- Backend đang chạy thật là các route trong `apps/web/app/api`. Giữ nguyên, không chuyển sang NestJS trong đợt này (ADR 0006 cho phép chuyển dần).
- PostgreSQL (ADR 0007) làm nơi lưu lâu dài, chạy bằng `docker compose`. Không đặt `DATABASE_URL` thì vẫn chạy như cũ (bộ nhớ và snapshot).
- Lớp gọi API và đồng bộ đặt trong `packages/app-core` để web và mobile dùng chung.
- Redis, MinIO, Keycloak chưa cần cho các nghiệp vụ hiện có.

## Module → Feature → Task

| Ưu tiên | Module | Feature | Task | Phụ thuộc |
|---|---|---|---|---|
| P0 | Database | Lưu bền | Migration, nạp khi khởi động, ghi sau mỗi yêu cầu thay đổi | Docker |
| P0 | Database | Dữ liệu sạch | Không nạp ca, quyền chia sẻ mẫu khi dùng DB | Lưu bền |
| P0 | Xác thực | Giữ phiên | Cookie HttpOnly để khôi phục phiên sau khi tải lại; đăng xuất thu hồi | Lưu bền |
| P1 | Hồ sơ | Dữ liệu từng màn | API `/api/portal`: đọc, ghi theo tài khoản, phân quyền theo vai, chống ghi đè | Lưu bền |
| P1 | Người lao động | Giờ làm, chi phí | Sửa và xóa trên máy chủ; ca đã khóa không sửa được | — |
| P1 | Web | Tích hợp | Tài khoản thật dùng dữ liệu máy chủ, bắt đầu trống | API hồ sơ |
| P1 | Mobile | Tích hợp | Đăng nhập, đồng bộ, ca hỗ trợ, trợ lý qua cùng lớp dùng chung | Lớp dùng chung |
| P2 | Vận hành | Luật quản trị | Xong trên `/api/portal`: không tự duyệt, gói luật và chính sách Ra-đa cần hai người, chặn xác minh thiếu giấy tờ, sàn k và khoảng ε, nhật ký chỉ ghi thêm. Cần `ADMIN_REVIEWER_CODE` cho người duyệt thứ hai | Web |
| P3 | Hạ tầng | Tệp, SMS, đẩy thông báo | Cần dịch vụ bên ngoài | — |

## Trạng thái ngày 24/12/2026

Đã xong: P0, P1 (web và mobile), pipeline nguồn luật.

Chưa làm:

- P2: luật quản trị chạy ở `/api/portal` (`lib/portal-rules.ts`). Chưa có: kiểm thử hồi quy gói luật trước khi duyệt, tệp giấy tờ thật của tổ chức.
- P3: gửi SMS/email mã xác nhận, tải tệp (chỉ lưu tên tệp), thông báo đẩy.
- Nhiều màn còn nội dung minh họa viết sẵn. Các khối có số liệu cá nhân giả đã ẩn với tài khoản thật (`sample: true`), chưa rà từng màn bằng tay.
- Máy chủ đọc từ bộ nhớ và ghi xuống PostgreSQL: chỉ chạy một phiên bản.

## AI

Luồng: dán văn bản → làm sạch → tách theo Điều → phân loại chủ đề → lưu → quản trị duyệt → tìm (BM25 và độ phủ từ khóa) → trích nguyên văn kèm nguồn; không đủ căn cứ thì từ chối.

Tìm theo ngữ nghĩa trên kho luật lao động Đài Loan chạy ở `ml/serve.py` (xem [ml/README.md](../ml/README.md), số đo ở `ml/reports/evaluation.md`). Web gọi nó khi đặt `AI_SEARCH_URL`; dịch vụ tắt thì chỉ còn tìm theo từ.

Chưa có:

- Gemini: nhánh diễn đạt đã chạy thử ở máy dev với câu hỏi về làm thêm và hộ chiếu; khóa production chưa đặt, chưa thử đính kèm ảnh/tệp.
- Độ chính xác tìm kiếm tiếng Việt: đang chạy bản tinh chỉnh theo câu hỏi (MRR@10 0,481; mô hình gốc 0,306) nhưng kết quả đầu tiên vẫn đúng chỉ khoảng 1 trên 3 câu. Câu hỏi huấn luyện do Gemini sinh, chưa ai rà.
- Bộ câu hỏi đánh giá nhỏ, chưa có chuyên gia pháp lý duyệt.
- OCR, trích trường (NER), dự báo cho Salary Twin. Phiên bản mô hình và nhật ký suy luận mới ở dạng tệp (`ml/artifacts/registry.json`, `ml/logs/inference.jsonl`), chưa có bảng `ModelRegistry` và `ai_inference_log`.
- Trợ lý trong giao diện luôn hỏi theo Đài Loan (TW).
- Gói luật có sẵn trong mã nguồn là dữ liệu mẫu, cần người có chuyên môn kiểm tra.

## Ngôn ngữ và tiền tệ

- Đổi ngay trên thanh đầu trang (web) và đầu màn hình (mobile): 8 ngôn ngữ, 16 loại tiền.
- Tiếng Việt và tiếng Anh phủ toàn bộ cổng (màn hình, hộp thoại, đăng nhập, quy trình). Sáu ngôn ngữ còn lại mới có menu, nút và tên trường; phần chưa dịch hiện tiếng Anh. Bản dịch chưa được người bản ngữ rà.
- Chữ được dịch lúc vẽ, qua JSX runtime riêng (`lib/i18n-jsx`); giá trị lưu không đổi. Câu mới viết bằng tiếng Việt phải thêm vào `packages/app-core/src/i18n/en/`, `coverage.test.ts` báo câu còn thiếu trên dữ liệu mẫu.
- Ngôn ngữ được giữ khi tải lại và đăng xuất. Ngày giờ và số vẫn theo kiểu `ngày/tháng` và dấu phẩy thập phân ở mọi ngôn ngữ.
- Số tiền quy đổi có dấu ≈, theo tỷ giá ngày của ExchangeRate-API qua `/api/rates`. Ô nhập vẫn theo "Tiền tệ của số bạn nhập" trong Cài đặt. Không lấy được tỷ giá thì giữ nguyên số gốc.

## Chạy hệ thống

Trong thư mục `MigrantGuard-AI`:

```powershell
docker compose up -d postgres
pnpm install
Copy-Item apps/web/.env.example apps/web/.env.local
```

Đặt `SESSION_SECRET` và `ADMIN_SETUP_CODE`, `SPECIALIST_ACCESS_CODE` trong `apps/web/.env.local`, rồi:

```powershell
pnpm --dir apps/web exec next dev -p 3123
pnpm --dir apps/mobile exec expo start --port 8087
```

Tìm kiếm bằng mô hình (tùy chọn, cài đặt theo [ml/README.md](../ml/README.md)):

```powershell
ml\.venv\Scripts\python ml\serve.py
```

Máy ảo Android gọi máy chủ qua `10.0.2.2:3123`; điện thoại thật cần `EXPO_PUBLIC_API_URL=http://<IP máy tính>:3123`. Bản HTTP này chỉ dùng khi phát triển.

Kiểm thử API đầu-cuối (dùng database riêng, máy chủ ở cổng 3124): `node apps/web/scripts/e2e-backend.mjs`, khởi động lại máy chủ, rồi chạy thêm `--after-restart`.
