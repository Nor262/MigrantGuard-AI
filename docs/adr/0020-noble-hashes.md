# ADR 0020: `@noble/hashes` cho SHA-256

Trạng thái: chấp nhận.

**Lý do:** luật cấm tự chế mật mã; bản SHA-256 viết tay trước đó được thay bằng thư viện đã kiểm toán, không phụ thuộc thêm, chạy đồng bộ trên web, Node và React Native. Kết quả băm không đổi (có test đối chiếu với `node:crypto`).

**Hiện trạng:** đã áp dụng trong `packages/domain`.
