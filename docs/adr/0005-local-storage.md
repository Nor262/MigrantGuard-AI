# ADR 0005: SQLite mã hóa (SQLCipher), khóa trong Keychain/Keystore

Trạng thái: chấp nhận.

**Lý do:** Dữ liệu riêng không rời máy.

**Hiện trạng:** adapter SQLite trong `packages/local-core`; mở bằng SQLCipher làm cùng app.
