# Câu hỏi mở

Khoảng trống giữa thiết kế, SRS và code, chờ quyết định. Phát hiện khi làm khung app (24/12/2026).

1. **Đăng nhập trên app**: thiết kế có `APP_Auth` nhưng API chưa có xác thực; app đang vào thẳng Tổng quan.
2. **Tiện ích**: bản demo liệt kê thêm hàng chục mục đặt theo tên use case, bị cắt cụt chữ. App chỉ lấy 19 tiện ích chính.
3. **Bằng chứng**: thiết kế cho đính kèm ảnh và tệp; app mới lưu ghi chú. Ảnh cần kho tệp mã hóa riêng.
4. **Xóa bằng chứng**: nội dung và ghi chú bị xóa, nhưng tên mục vẫn lưu để chuỗi niêm phong còn kiểm được. Có chấp nhận không, hay tên cũng phải xóa được?
5. **Ảnh gửi Gemini** (đã xử lý): `/api/agent` đọc ảnh và PDF trên máy chủ rồi chỉ gửi chữ đã che thông tin cho Gemini. Ảnh gốc vẫn đi từ thiết bị tới máy chủ của chính hệ thống.
