# ADR 0006: NestJS adapter Fastify, modular monolith

Trạng thái: chấp nhận.

**Lý do:** Mỗi module nghiệp vụ một ranh giới.

**Hiện trạng:** Khung có `/health`. Route trong `apps/web/app/api` chuyển dần sang; chưa chuyển cái nào.
