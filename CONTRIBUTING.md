# Đóng góp

## Nhánh

| Nhánh | Dùng để | Tách từ | Gộp về |
|---|---|---|---|
| `main` | Bản ổn định, chỉ nhận qua pull request | | |
| `development` | Gom thay đổi đang làm | `main` | `main` |
| `feat/<tên>` | Tính năng mới | `development` | `development` |
| `fix/<tên>` | Sửa lỗi | `development` | `development` |
| `docs/<tên>`, `chore/<tên>`, `refactor/<tên>` | Tài liệu, cấu hình, dọn mã | `development` | `development` |
| `hotfix/<tên>` | Sửa gấp bản đang chạy | `main` | `main` và `development` |

Tên nhánh viết thường, không dấu, nối bằng gạch ngang: `fix/payslip-ocr`.

## Commit

Theo Conventional Commits, `commitlint` kiểm tra khi commit:

```
<loại>(<phạm vi>): <mô tả ngắn>
```

| Loại | Khi nào |
|---|---|
| `feat` | Thêm tính năng |
| `fix` | Sửa lỗi |
| `docs` | Chỉ sửa tài liệu |
| `style` | Định dạng mã, không đổi cách chạy |
| `refactor` | Sửa cấu trúc, không thêm tính năng, không sửa lỗi |
| `perf` | Tăng tốc |
| `test` | Thêm hoặc sửa kiểm thử |
| `build` | Công cụ build, thư viện |
| `ci` | Quy trình CI |
| `chore` | Việc vặt còn lại |
| `revert` | Hoàn tác commit trước |

- Phạm vi: `web`, `mobile`, `api`, `ai`, `ml`, `ui`, `app-core`, `domain`.
- Mô tả tiếng Anh hoặc tiếng Việt, chữ đầu viết thường, không dấu chấm cuối, cả dòng tối đa 100 ký tự.
- Mỗi commit một việc. Kèm mã FR/UC nếu có: `feat(web): FR-SHR-01 tạo yêu cầu đồng ý`.
- Thay đổi làm hỏng cách dùng cũ: thêm `!` (`feat(api)!: ...`).

Ví dụ: `fix(ai): fall back to the fast model when the main one times out`.

## Quy trình

1. Đọc [CODING_RULES.md](CODING_RULES.md).
2. Mỗi thay đổi truy được về một FR/UC hoặc một ADR trong `docs/adr`.
3. Tách nhánh từ `development`, chạy `pnpm check` và `pnpm build` trước khi mở pull request vào `development`.
4. Pull request gồm: mô tả, mã FR/UC, ảnh giao diện nếu có, việc đã kiểm.
5. Thư viện lớn hoặc đổi công nghệ: viết ADR trước.
6. Không commit `.env`, khóa hay dữ liệu người thật.

## CI/CD

Cấu hình ở `.github/workflows/ci.yml`.

| Bước | Chạy khi | Làm gì |
|---|---|---|
| `check` | push `main`, `development` và mọi pull request | `pnpm check`, `pnpm build`, kiểm tra commit của pull request |
| `secrets` | như trên | quét khóa bí mật bằng gitleaks |
| `image` | push `main`, sau khi hai bước trên đạt | đóng gói web và đẩy lên `ghcr.io/thaole-udud24/ai_migrantguard/web` |

Đưa ảnh lên máy chủ chạy thật vẫn làm tay, xem [docs/TRIEN_KHAI.md](docs/TRIEN_KHAI.md).
