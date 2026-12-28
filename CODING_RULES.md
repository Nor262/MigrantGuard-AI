# MigrantGuard AI — Luật xây dựng

Mọi code mới phải theo file này. Mục có ⛔ được `pnpm test` kiểm tra tự động (`apps/web/lib/architecture.test.ts`).

## 1. Ràng buộc nghiệp vụ bất biến
1. Dữ liệu riêng của người lao động ở lại thiết bị theo mặc định; chỉ ra ngoài qua quyền chia sẻ có phạm vi, người nhận, hạn và thu hồi được.
2. "Chưa đủ dữ liệu" là trạng thái riêng, không thay bằng `0` hay giá trị bịa.
3. Tiền dùng số nguyên đơn vị nhỏ (`...Minor`), định dạng bằng `formatMoneyMinor`. Không dùng số thực cho tiền.
4. Evidence Log chỉ thêm; đính chính tạo bản ghi mới.
5. Quản trị viên không đọc nội dung hồ sơ cá nhân. Người soạn không tự duyệt gói luật.
6. AI chỉ trích xuất, diễn đạt hoặc gợi ý, không quyết định; không tự tính tiền. Trường AI trích xuất chưa được người dùng xác nhận thì không đưa vào phép tính quyền lợi.
7. Không tự chế mật mã. Không log dữ liệu cá nhân hay khóa. Secret không vào repo.
8. Không cứng mã quốc gia, ngôn ngữ, tiền tệ hay luật trong lõi; dữ liệu địa phương nằm trong gói (Law/Language Pack).
9. Nhãn "Phù hợp / Cần rà soát / Chưa đủ dữ liệu" đi qua bộ kiểm chứng xác định (GuardProof), không lấy thẳng từ mô hình.
10. Giao diện không hiện mã nội bộ (UC-, FR-, SC-). Không giả dữ liệu mẫu là dữ liệu người dùng (dùng `SampleNotice`).

## 2. Cấu trúc và chiều phụ thuộc

Repo: `apps/*` phụ thuộc `packages/*`, không chiều ngược lại, các app không import lẫn nhau (`pnpm boundaries`).

| Gói | Chứa | Được phụ thuộc |
|---|---|---|
| `domain` | ba giá trị, Money, Evidence Log, hiệu lực quyền chia sẻ; không I/O, không đọc đồng hồ | chỉ `@noble/hashes` |
| `local-core` | cổng lưu Z0, adapter SQLite và bộ nhớ | `domain` |
| `i18n` | từ điển 8 ngôn ngữ, i18next + ICU | — |
| `ui-tokens` | màu, bo góc cho web và app | — |

Cây dưới đây là bên trong `apps/web`.

```
app/api/*/route.ts     HTTP mỏng: kiểm quyền → gọi lib → trả JSON
lib/http/              defineRoute, readJson, ApiError
lib/ai/agent/          pipeline AI, mỗi lớp một file
lib/ai/                công cụ AI: client, guardrails, prompts, rag, tools, telemetry
lib/*.ts               logic miền thuần, có test
lib/client/api.ts      lối duy nhất để giao diện gọi /api
components/ui/         thành phần trình bày, không gọi dữ liệu
components/features/<vai>/   mỗi màn một file + index.tsx đăng ký màn
components/workspace/  code cũ: chỉ sửa lỗi, không thêm màn mới
```

- ⛔ `lib/` không import từ `components/` hoặc `app/`.
- ⛔ `components/` và `app/*.tsx` không gọi `fetch` (dùng `api()`).
- ⛔ Route handler khai báo bằng `export const X = defineRoute(...)` hoặc trỏ tới một handler trong `lib/`.
- ⛔ Chỉ `lib/ai/` được import SDK `@google/genai`.
- ⛔ File tối đa 400 dòng (trừ dữ liệu: `lib/i18n/`, `lib/seed-data.ts`).

## 3. Cách thêm mới

**API:** viết logic thuần + test trong `lib/`, rồi:
```ts
export const POST = defineRoute(
  { signIn: 'Cần đăng nhập.', only: { role: 'worker', message: 'Chỉ người lao động.' } },
  async ({ req, session, store }) => {
    const body = await readJson(req);
    if (!body.title) throw new ApiError(400, 'Thiếu tiêu đề.');
    return jsonResponse({ ok: true }, 201);
  }
);
```
Kiểm quyền theo bản ghi (chủ sở hữu, quyền chia sẻ) làm trong handler và ghi audit khi từ chối.

**Màn hình:** đọc artboard trong bản thiết kế → một file trong `components/features/<vai>/` → thêm một dòng vào `index.tsx` của vai đó. Menu và điều hướng tự sinh, không sửa lõi.

**AI:** công cụ mới khai báo trong `lib/ai/tools.ts`; bước mới của pipeline là một file trong `lib/ai/agent/`. Đổi prompt phải tăng `PROMPT_REGISTRY_VERSION`. Luôn có câu trả lời xác định khi mô hình lỗi hoặc thiếu khóa.

## 4. Luật cho AI
- Vai trò mô hình chỉ là `extract_only`, `rephrase_only` hoặc `suggest_only`.
- Mô hình đã đăng ký phải ghim phiên bản và kiểm mã băm trọng số; `pending_review`/`retired` không được phục vụ.
- Huấn luyện và đánh giá ban đầu chỉ dùng dữ liệu tổng hợp.
- Không log nội dung tài liệu hay dữ liệu cá nhân.
- Có test cho: từ chối khi thiếu nguồn, rơi về câu trả lời xác định khi LLM lỗi, chặn trường chưa xác nhận khỏi phép tính.

## 5. Chất lượng
- TypeScript `strict`, không thêm `any` hay ép kiểu không kiểm.
- Lỗi nghiệp vụ là kiểu có tên (`ApiError`); không nuốt lỗi, không ném chuỗi.
- Thời gian đưa vào logic miền qua tham số, không đọc đồng hồ bên trong.
- Mỗi FR có test theo tiêu chí chấp nhận.
- Đầu vào kiểm ở biên. Lỗi trả cho người dùng là câu rõ ràng, không lộ nội bộ.
- Không thêm lớp trừu tượng chỉ có một nơi dùng, không tạo thư mục "để sau", không thêm thư viện lớn khi chưa ghi lý do.
- Một file một ý. Tên theo nghiệp vụ (`ConsentGrant`), tránh `Manager`, `Helper`, `Utils`.
- Trợ năng: nhãn cho nút, tương phản AA, tôn trọng giảm chuyển động.
- Commit theo Conventional Commits, kèm mã yêu cầu nếu có.

Trước khi giao: `pnpm check`.

## 6. Nợ đã biết
Các file cũ vượt luật được liệt kê trong `apps/web/lib/architecture.test.ts`. Danh sách chỉ được **giảm**: sửa xong file nào thì xóa dòng của nó.

Còn thiếu so với yêu cầu base đầy đủ: CSDL, hàng đợi, app di động, dịch vụ AI riêng, CI, lint ranh giới.
