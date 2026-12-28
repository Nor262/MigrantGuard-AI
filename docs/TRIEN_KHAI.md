# Triển khai

Một máy chủ web và một PostgreSQL trên cùng một máy. **Chỉ chạy một bản web**: trạng thái được giữ
trong bộ nhớ và ghi xuống cơ sở dữ liệu.

## Lần đầu

1. Tạo `apps/web/.env.production.local` theo `apps/web/.env.example`. Bắt buộc: `SESSION_SECRET`,
   `FILES_KEY`, `ADMIN_SETUP_CODE`, `ADMIN_REVIEWER_CODE`, `SPECIALIST_ACCESS_CODE`,
   `RESEND_API_KEY`, `MAIL_FROM`, `APP_URL` (địa chỉ https công khai).
2. Đặt `POSTGRES_PASSWORD` (chỉ chữ và số, vì nằm trong địa chỉ kết nối) rồi chạy:

```
docker compose -f docker-compose.prod.yml up -d --build
```

3. Đặt proxy HTTPS (Caddy, nginx) trước cổng 3000. Proxy phải **ghi đè** `X-Forwarded-For`, vì giới
   hạn số lần thử đăng nhập dựa vào địa chỉ đó.

## Sao lưu

Cần cả hai, cùng một thời điểm. Giữ `FILES_KEY` ở nơi khác: mất khóa là không mở được tệp.

```
docker compose -f docker-compose.prod.yml exec -T postgres pg_dump -U migrantguard -Fc -f /tmp/db.dump migrantguard
docker compose -f docker-compose.prod.yml cp postgres:/tmp/db.dump ./db.dump
docker compose -f docker-compose.prod.yml cp web:/data/files ./files
```

## Chưa có trong bản này

- Gửi mã qua SMS: chỉ đăng ký được bằng email.
- Dịch vụ AI (`ml/serve.py`): tìm luật theo từ khóa, không đọc tệp tự động.
