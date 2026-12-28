# MigrantGuard AI

Nền tảng giúp người lao động di cư giữ bằng chứng, đối chiếu lương, tra cứu luật nơi làm và nhờ chuyên viên hỗ trợ. Có bản web và ứng dụng di động, ba vai trò: người lao động, chuyên viên, quản trị.

## Chức năng chính

| Vai trò | Làm được gì |
|---|---|
| Người lao động | Lưu hợp đồng, phiếu lương, giờ làm; đối chiếu lương; hỏi trợ lý kèm trích dẫn; niêm phong bằng chứng; mở ca hỗ trợ; chia sẻ có thời hạn |
| Chuyên viên | Nhận ca được cấp quyền, kiểm tra an toàn trước khi trả lời, ghi chú, phân công |
| Quản trị | Soạn và duyệt luật (người soạn không tự duyệt), danh bạ hỗ trợ, chính sách, sự cố, nhật ký thao tác |

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `apps/web` | Next.js 15: giao diện web và toàn bộ API đang chạy |
| `apps/mobile` | Expo: ứng dụng di động, dùng chung màn hình với web |
| `apps/api` | NestJS, mới có khung |
| `packages/app-core` | Màn hình, nghiệp vụ và đồng bộ máy chủ dùng chung |
| `packages/domain`, `i18n`, `ui-tokens`, `local-core` | Quy tắc tính, ngôn ngữ, màu và chữ, lưu trữ trên máy |
| `ml` | Tìm điều luật, che thông tin cá nhân, đọc phiếu lương (chạy cục bộ) |
| `docs` | Tài liệu nghiệp vụ, ADR, nguồn luật |

## Chạy trên máy

Cần pnpm 10 (Node 22 được pnpm tự tải) và Docker cho PostgreSQL.

```powershell
pnpm install
```

```powershell
docker compose up -d --wait postgres
```

Sao `apps/web/.env.example` thành `apps/web/.env.local` rồi điền giá trị.

```powershell
pnpm env:check development
```

```powershell
pnpm dev
```

Web: http://localhost:3000. Ứng dụng di động: quét mã QR của Expo.

## AI

| Phần | Cách làm | Khi không bật |
|---|---|---|
| Trợ lý | Tìm trong luật đã duyệt, Gemini diễn đạt lại và kèm trích dẫn (`GEMINI_API_KEY`) | Trả nguyên văn quy tắc đã tìm |
| Tìm điều luật Đài Loan | Mô hình e5-small tinh chỉnh, chạy bằng `ml/serve.py` (`AI_SEARCH_URL`) | Tìm theo từ khóa |
| Che thông tin cá nhân, đọc phiếu lương | Cũng qua `ml/serve.py` | Che theo luật cố định; người dùng tự nhập số |

Trọng số mô hình không nằm trong repo. Cách huấn luyện và số đo: [ml/README.md](ml/README.md).

## Nạp dữ liệu luật

Luật Nhật Bản có sẵn ở `apps/web/data/luat-jp.json`, vào hệ thống ở trạng thái chờ duyệt:

```powershell
cd apps/web; node --env-file=.env.local scripts/nap-luat.mjs data/luat-jp.json http://localhost:3000
```

Nguồn và giới hạn: [docs/NGUON_LUAT.md](docs/NGUON_LUAT.md).

## Kiểm tra

```powershell
pnpm check
```

Kiểm thử đầu cuối (cần máy chủ đang chạy với PostgreSQL): `apps/web/scripts/e2e-backend.mjs`.

## Giới hạn đã biết

- Thông tin trợ lý đưa ra chỉ để tham khảo, không phải tư vấn pháp lý.
- Tóm tắt luật tiếng Việt chưa được người hành nghề luật rà soát.
- Câu hỏi tiếng Anh hoặc tiếng Việt về luật Đài Loan có thể không tìm được căn cứ.
- Một số màn chưa có xử lý thật cho tài khoản máy chủ (so sánh hợp đồng, phân tích luật đổi) và ghi rõ như vậy.
- Xác thực hai lớp (mã trên ứng dụng xác thực) là tùy chọn, tự bật trong tài khoản. Vai trò chuyên viên và quản trị chưa có cách tự gỡ khi mất điện thoại.
- Ảnh và PDF gửi cho trợ lý được đọc trên máy chủ, chỉ chữ đã che thông tin được gửi tới Gemini. Cần dịch vụ `ml/serve.py`; thiếu nó thì tệp bị từ chối.

Luật code: [CODING_RULES.md](CODING_RULES.md). Cách đóng góp: [CONTRIBUTING.md](CONTRIBUTING.md).
