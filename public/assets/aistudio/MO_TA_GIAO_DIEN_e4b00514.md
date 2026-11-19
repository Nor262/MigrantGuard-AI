# MigrantGuard AI — Tài liệu mô tả giao diện (UI/UX Specification)

| Mục | Nội dung |
|---|---|
| Đối tượng đọc | Frontend, Mobile, UI/UX, Tester, BA, chủ đầu tư |
| Tài liệu đi kèm | `BRD.md` (mục 19), `SRS.md` (mục 22), file thiết kế "MigrantGuard AI — Thiết kế đầy đủ" |
| Nguồn dữ liệu | Sinh trực tiếp từ các màn đã thiết kế (68 màn chính, 131 hộp thoại, 1.040 màn theo use case, landing page, xác thực) |

## Mục lục

1. Mục đích và cách đọc
2. Cấu trúc file thiết kế
3. Nguyên tắc thiết kế
4. Design tokens
5. Thư viện thành phần
6. Bố cục, điều hướng và responsive
7. Điều hướng theo vai trò
8. Trang chủ (landing page)
9. Xác thực và onboarding
10. Danh mục màn hình chính theo vai trò
11. Màn hình theo use case (luồng từng bước)
12. Prototype tương tác
13. Thông điệp hệ thống và nguyên tắc viết
14. Trợ năng, hiệu năng và kiểm thử giao diện
15. Truy vết use case và màn hình
16. Hạn chế đã biết và việc cần làm

## 1. Mục đích và cách đọc

Tài liệu mô tả **mọi thứ nhìn thấy và bấm được** trong thiết kế MigrantGuard AI: màu, chữ, thành phần, bố cục, từng màn, từng hộp thoại, từng luồng. Frontend dựng theo tài liệu này và đối chiếu với file thiết kế; nếu hai nơi khác nhau, file thiết kế là chuẩn nhìn, BRD/SRS là chuẩn nghiệp vụ.

**Quy ước:**

- Giao diện người dùng **không hiển thị mã màn hình** hay tên vai trò. Mã như `UI-03`, `HX05` chỉ xuất hiện trong tài liệu này để truy vết.
- "Khối nội dung" là các thẻ (card) xếp từ trên xuống; "nút hành động" là các nút chính/phụ nằm trong màn.
- Dữ liệu trong thiết kế là dữ liệu mẫu để dựng giao diện, không phải dữ liệu thật hay quy tắc nghiệp vụ.
- Thông tin chưa có căn cứ trong BRD ghi là **cần xác nhận**.

## 2. Cấu trúc file thiết kế

File thiết kế là một canvas gồm các trang (page). Mỗi trang chứa các bảng (board).

| Trang | Nội dung | Tương tác |
|---|---|---|
| Tổng quan | Áp phích giới thiệu toàn bộ hệ thống | Không |
| Dùng thử web | 3 bản web chạy thử theo từng vai trò (menu thu gọn, popup, thông báo, chuyển trang) | Có (Play) |
| Dùng thử ứng dụng | 3 bản app trên khung điện thoại (tab dưới, nút thêm nhanh, menu tất cả màn hình) | Có |
| Web · từng vai trò (3 trang) | Mỗi màn web là một bảng tĩnh, nền rộng 1534 px | Không |
| Ứng dụng · từng vai trò (3 trang) | Mỗi bảng gồm 3 khung điện thoại | Không |
| Hộp thoại | 22 bảng, tổng 131 hộp thoại | Không |
| Responsive | Màn mẫu ở 1024 px và 390 px | Không |
| Trang chủ và đăng nhập | Landing page và xác thực (web), mở app và xác thực (app) | Có |
| Demo toàn luồng | Landing → đăng nhập → ứng dụng web của từng vai trò → đăng xuất | Có |

## 3. Nguyên tắc thiết kế

1. **Rõ ràng trước, đẹp sau, nhưng phải đẹp.** Người lao động có thể đang căng thẳng; câu chữ ngắn, nút nói đúng việc sẽ xảy ra.
2. **Không đoán.** Thiếu dữ liệu thì ghi "Chưa đủ dữ liệu", không hiển thị số 0 thay thế (logic ba giá trị).
3. **Có nguồn, có thời điểm.** Mọi kết quả liên quan luật hoặc tiền đều kèm nguồn hoặc ngày; bằng chứng hiển thị trạng thái niêm phong.
4. **Người dùng kiểm soát.** Mọi chia sẻ đều hỏi lại, có hạn, thu hồi được; hộp thoại nguy hiểm dùng màu đỏ và nút nêu rõ hậu quả.
5. **Một ngôn ngữ thiết kế cho web và app.** Cùng màu, cùng thành phần, khác bố cục theo màn hình.
6. **Không đánh dấu nội bộ.** Không mã màn hình, không tên vai trò, không nhãn "bản dùng thử" trong giao diện.
7. **Mọi nút phải làm gì đó.** Trong bản mẫu, nút chưa có màn riêng sẽ hiện thông báo ngắn; không có nút chết.
8. **Chuyển động có chủ đích.** Hiệu ứng tự chạy chỉ dùng ở landing và màn mở app; mọi hiệu ứng tắt khi người dùng bật giảm chuyển động.
9. **Dùng được khi mất mạng và màn nhỏ.** Bố cục co lại ở 1180 px (menu thu thành cột biểu tượng) và 760 px (thay menu bằng thanh tab dưới).
10. **Sai thì nói rõ cách sửa.** Thông báo lỗi nêu nguyên nhân và bước tiếp theo, không xin lỗi chung chung, giữ lại dữ liệu đã nhập.

## 4. Design tokens

### 4.1 Màu

Bảng màu lấy từ logo (xanh nhạt, tím nhạt, hồng nhạt) và một màu đậm để giữ độ tương phản.

| Token | Mã màu | Dùng cho |
|---|---|---|
| `ink` | `#2B3656` | Chữ chính, nền khối tối, nút chính |
| `ink-2` | `#343F5C` | Nền thẻ tối, sidebar giữa |
| `ink-3` | `#46567F` | Chữ phụ đậm, sidebar cuối gradient |
| `primary` | `#5B84BF` | Liên kết, biểu đồ chính, nhấn |
| `sky` | `#99BEE0` | Nền nhấn nhẹ, đường lưới |
| `sky-50` | `#D9EBFB` / `#EFF4FE` | Nền xanh rất nhạt, chip |
| `lilac` | `#DBD4E6` | Nền tím nhạt, vùng minh họa |
| `pink` | `#E8BCC8` | Nhấn phụ, nút phụ hồng |
| `pink-600` | `#D98BA6` | Biểu đồ phụ, điểm nhấn |
| `paper` | `#F3F6FC` | Nền trang |
| `surface` | `#FFFFFF` | Nền thẻ |
| `line` | `#E2E8F4` / `#D5DDEE` | Viền, đường kẻ |
| `muted` | `#6B7794` | Chữ mô tả, nhãn |
| `ok` | `#5DBB9C` (nền `#DDF3EA`, chữ `#25775C`) | Thành công, khớp |
| `warn` | `#E7B24C` (nền `#FCEBCF`, chữ `#9A6A12`) | Cảnh báo, thiếu duyệt |
| `danger` | `#C2546E` (nền `#FDECEF`, chữ `#9B2C3F`) | Lỗi, thiếu tiền, hành động nguy hiểm |
| `violet` | `#9A8FD0` | Biểu đồ thứ ba |

**Màu biểu đồ theo thứ tự:** `#5B84BF`, `#D98BA6`, `#9A8FD0`, `#5DBB9C`, `#E7B24C`. Không dùng màu làm tín hiệu duy nhất: luôn kèm nhãn chữ hoặc biểu tượng.

**Nền gradient:** thanh bên `#2B3656 → #343F5C → #46567F` (góc 160°); khối tối nổi bật `#2B3656 → #343F5C → #4A5A8C`; banner kêu gọi `#DBD4E6 → #E8BCC8 → #99BEE0`.

**Hoa văn guilloche:** đường mảnh đan xen như hoa văn giấy bạc, SVG dạng data-URI, lặp ở nền khối tối và khung minh họa; độ mờ 10–20%, không đè lên chữ.

### 4.2 Chữ

| Vai trò | Font | Kích thước / độ đậm | Ghi chú |
|---|---|---|---|
| Tiêu đề lớn (landing) | Bricolage Grotesque | 64 / 800, giãn dòng 1.02, chữ cách −0.035em | Co còn 46 px ở ≤1100 px, 38 px ở ≤700 px |
| Tiêu đề mục | Bricolage Grotesque | 44 / 800 (landing), 36 (xác thực), 29–31 (app) | Chữ cách −0.03em |
| Tiêu đề thẻ | Bricolage Grotesque | 21–23 / 700 | |
| Con số lớn (KPI) | Bricolage Grotesque | 26–34 / 800 | |
| Nội dung | Be Vietnam Pro | 14–15 / 400–500, giãn dòng 1.6 | Độ dài dòng ≤ 80 ký tự |
| Nhãn, chú thích | Be Vietnam Pro | 12–13 / 600 | Không viết hoa toàn bộ |
| Mã, số tham chiếu | JetBrains Mono | 12 / 500 | Chỉ dùng cho mã dữ liệu |

Font tải từ Google Fonts; phải có phương án dự phòng `sans-serif` và hiển thị đủ dấu tiếng Việt.

### 4.3 Khoảng cách, bo góc, đổ bóng

| Nhóm | Giá trị |
|---|---|
| Thang khoảng cách | 4, 8, 12, 16, 24, 32, 48, 64 px |
| Lề trang web | 48 px (28 px ≤1100 px, 20 px ≤700 px) |
| Khoảng cách giữa các thẻ | 16 px (lưới ghép), 20 px (lưới thông thường) |
| Bo góc thẻ | 22–24 px (thẻ dữ liệu), 30–38 px (thẻ ghép ở landing), 46 px (khối lớn) |
| Bo góc nút / ô nhập | 14–18 px |
| Bo góc chip | tròn hoàn toàn (99 px) |
| Đổ bóng thẻ | `0 0 0 1px rgba(43,54,86,.06), 0 18px 40px -26px rgba(43,54,86,.35)` |
| Đổ bóng nút chính | `0 10px 24px -10px rgba(43,54,86,.7)` |
| Đổ bóng popup | `0 30px 70px -18px rgba(43,54,86,.5)` |

### 4.4 Chuyển động

| Hiệu ứng | Thời lượng | Dùng ở |
|---|---|---|
| Bay nhẹ (lên xuống 12 px) | 6–7 s, lặp | Minh họa hero, thẻ kính nổi |
| Mảng màu trôi | 14 s, lặp qua lại | Nền hero landing |
| Ánh sáng quét qua nút chính | 4.5 s, lặp | Nút chính |
| Chạy ngang liên tục | 34 s, tuyến tính | Dải tên quốc gia |
| Nổi lên khi rê chuột | 250 ms, lên 4–6 px | Thẻ ghép, thẻ quốc gia |
| Thông báo ngắn trượt vào | 250 ms | Toast |
| Nhấn nút | thu 3% khi nhấn | Mọi nút |

Khi hệ điều hành bật "giảm chuyển động", **tắt toàn bộ** hiệu ứng tự chạy.

### 4.5 Biểu tượng và logo

- Bộ biểu tượng nét 1.8 px, bo đầu, kích thước 14–24 px, dùng `currentColor`.
- Logo gồm biểu tượng (khiên có hình người) cắt từ logo gốc và chữ "MigrantGuard" kèm "AI" màu hồng. Kích thước biểu tượng 36–38 px ở thanh trên, 92 px ở màn khởi động.
- Minh họa phẳng (shield, wallet, law, chat, globe, phone, lock, key, ok) vẽ bằng SVG theo bảng màu trên, nền là mảng hữu cơ màu nhạt, có thêm hình ngôi sao 4 cánh làm điểm nhấn.

## 5. Thư viện thành phần

Mỗi thành phần cần đủ các trạng thái: **mặc định, rê chuột, nhấn, tiêu điểm bàn phím, vô hiệu hóa, lỗi** (nếu có nhập liệu).

| Thành phần | Cấu tạo và quy tắc |
|---|---|
| Nút chính | Nền gradient `ink → #46598C`, chữ trắng, cao ≥ 44 px (54 px ở hero), bo 14–16 px; có ánh quét. Vô hiệu hóa: nhạt 45%, không ánh quét |
| Nút phụ | Nền trắng, viền trong 1.5 px `#D5DDEE`, chữ `ink`; rê chuột nền `#EFF4FE` |
| Nút hồng | Nền gradient hồng, dùng trên nền tối |
| Nút nguy hiểm | Nền đỏ nhạt chữ đỏ đậm trong hộp thoại; nút xác nhận nêu rõ hậu quả (ví dụ "Thu hồi quyền") |
| Ô nhập | Cao 52–54 px, nền `#F8FAFE`, viền 1.5 px; tiêu điểm: viền `primary` + vòng mờ 4 px; biểu tượng bên trái; nhãn phía trên; gợi ý nhỏ bên dưới; lỗi hiển thị trong khung đỏ nhạt phía trên form |
| Mật khẩu | Ô nhập có nút mắt hiện/ẩn bên phải; có nhãn trợ năng "Hiện mật khẩu" |
| Ô mã 6 số | 6 ô vuông cao 68 px, số 28 px đậm, tự cho phép dán; mỗi ô có nhãn trợ năng "Chữ số n" |
| Công tắc | 50×30 px, bật = gradient xanh lá, có vai trò `switch` |
| Ô chọn (checkbox) | 22 px, bo 7 px, chọn = nền `ink` có dấu tích |
| Chip / nhãn | Bo tròn, 12–13 px đậm, nền theo tông (xanh, hồng, xanh lá, vàng, xám); chip lọc có trạng thái chọn nền `ink` chữ trắng |
| Phân đoạn (tab) | Thanh bo tròn, mục chọn có nền trắng đổ bóng nhẹ |
| Thẻ (card) | Nền trắng, bo 22–24 px, viền + bóng nhẹ; đầu thẻ gồm tiêu đề, khoảng đệm, hành động bên phải |
| Thẻ chỉ số (KPI) | Nhãn nhỏ + số lớn + chú thích + đường xu hướng mini; thẻ đầu là thẻ tối có con dấu guilloche |
| Bảng | Tiêu đề cột nhạt, dòng có đường kẻ mảnh; ở ≤760 px mỗi dòng xếp thành thẻ, mỗi ô có nhãn cột (thuộc tính `data-l`) |
| Biểu đồ đường / cột | Trục có làm tròn số "đẹp", lưới ngang mảnh, chú giải bên trên, không quá 5 chuỗi |
| Biểu đồ tròn | Tổng ở giữa, chú giải bên phải kèm phần trăm |
| Biểu ngữ (banner) | Nền theo tông, biểu tượng bên trái, tiêu đề đậm + 1 dòng mô tả |
| Thanh bước | Các bước có trạng thái xong / đang / chưa; bước xong hiện dấu tích |
| Hộp thoại | Giữa màn hình (web) hoặc kéo từ dưới lên (app); nền sau mờ + làm nhòe; đóng bằng nút Hủy, nhấn nền hoặc phím Esc (khi dựng thật) |
| Thông báo ngắn (toast) | Nền `ink`, chữ trắng, hiện 2.4–2.6 s ở giữa phía dưới, có biểu tượng |
| Menu cạnh (web) | Rộng 248 px; nhóm thu/mở được; nút thu gọn đưa menu về cột biểu tượng; mục đang chọn có vạch hồng bên trái |
| Thanh tab dưới (app) | 4 tab + nút giữa "Thêm nhanh"; mục chọn tô nền |
| Bàn phím số (PIN) | Lưới 3×4, phím cao 62 px, có phím sinh trắc học và xóa |
| Thẻ kính nổi | Nền trắng 92%, làm nhòe nền, bo 20 px, bay nhẹ |

## 6. Bố cục, điều hướng và responsive

### 6.1 Khung web (ứng dụng)

```
┌──────────────┬──────────────────────────────────────────┐
│  Menu cạnh   │ Thanh trên: tiêu đề · tìm kiếm · ngôn ngữ · chuông │
│  (thu gọn    ├──────────────────────────────────────────┤
│   được)      │ Nội dung cuộn: KPI → biểu đồ → bảng/danh sách │
│  Tài khoản   │                                          │
└──────────────┴──────────────────────────────────────────┘
```

- Menu cạnh: logo, các nhóm (thu/mở), tài khoản ở cuối có menu nhỏ (Cài đặt tài khoản, Ngôn ngữ, Đăng xuất).
- Thanh trên: tiêu đề màn, ô tìm kiếm (mở hộp gợi ý), chọn ngôn ngữ, chuông thông báo có chấm chưa đọc.
- Chuông mở danh sách thông báo; bấm một thông báo sẽ chuyển tới màn liên quan.

### 6.2 Khung app (điện thoại 390×844)

- Thanh trạng thái hệ thống, tiêu đề màn, nội dung cuộn, thanh tab dưới.
- Bốn tab theo vai trò; nút giữa mở trang "Thêm nhanh"; tab cuối mở menu "Tất cả màn hình".
- Hộp thoại và thông báo hiện dạng tờ kéo từ dưới lên.

### 6.3 Điểm ngắt responsive

| Chiều rộng | Thay đổi |
|---|---|
| > 1180 px | Menu đầy đủ 248 px, lưới nhiều cột |
| ≤ 1180 px | Menu thu thành cột biểu tượng; lưới giảm cột |
| ≤ 1100 px (trang công khai) | Hero một cột, lưới ghép 6 cột, khối tối một cột, khung xác thực ẩn nửa minh họa |
| ≤ 760 px | Ẩn menu cạnh, hiện thanh tab dưới; bảng thành thẻ; đường xu hướng mini ẩn; KPI xếp dọc |
| ≤ 700 px (trang công khai) | Ẩn liên kết trên thanh menu, lưới ghép một cột, tiêu đề lớn 38 px |

## 7. Điều hướng theo vai trò

### 7.1 Menu web

**Người lao động**

| Nhóm | Mục menu |
|---|---|
| Hành trình | Tổng quan; Hồ sơ hợp đồng; Nhật ký giờ làm; Kiểm tra lương; Hành trình của tôi |
| Quyền lợi và pháp lý | La bàn pháp lý; Trợ lý quyền lợi; Dựng lại quyền lợi; Hoa tiêu quyền lợi |
| Tài chính | Mô phỏng thu nhập; Sổ chi phí; Nợ và gia đình |
| Bằng chứng và riêng tư | Kho bằng chứng; Chia sẻ gia đình; Ra-đa lương; Bảo mật |
| Hỗ trợ | Ca hỗ trợ của tôi; Kênh hỗ trợ; Thông báo; Cài đặt |

**Chuyên viên hỗ trợ**

| Nhóm | Mục menu |
|---|---|
| Công việc | Hàng đợi ca; Ca đang mở; Phân công và ưu tiên; Ý kiến chuyên gia; Ca đã đóng |
| Tra cứu | Hồ sơ kiểm chứng; Rà soát lịch; Lương đã chia sẻ; Tra cứu luật; Ra-đa lương; Kho phản ví dụ |
| Giao tiếp và nhóm | Tin nhắn người dùng; Mẫu phản hồi; Báo cáo ca; Quản lý nhóm; Thông báo |

**Quản trị hệ thống**

| Nhóm | Mục menu |
|---|---|
| Hệ thống | Tổng quan hệ thống; Vùng dữ liệu; Nhật ký kiểm toán; Hàng đợi vận hành; Sự cố bảo mật |
| Tri thức và AI | Quản trị tri thức; Nguồn luật; Gói luật; Tác động pháp lý; Giám sát AI; Chính sách Ra-đa |
| Quản trị | Người dùng và tổ chức; Danh bạ hỗ trợ; Vai trò; Chính sách đồng ý; Khóa và chữ ký; Cài đặt |

### 7.2 Tab dưới và Thêm nhanh (app)

| Vai trò | Tab (theo thứ tự) | Thêm nhanh |
|---|---|---|
| Người lao động | Tổng quan hành trình · Kiểm tra lương · Thêm nhanh · Kho bằng chứng · Tất cả màn hình | Ghi giờ làm; Thêm chi phí; Thêm hợp đồng hoặc phiếu lương; Lưu bằng chứng; Hỏi trợ lý |
| Chuyên viên hỗ trợ | Không gian hỗ trợ · Phân công, ưu tiên và chuyển ca · Thêm nhanh · Thông báo · Tất cả màn hình | Nhận ca mới; Nhắn người dùng; Dùng mẫu phản hồi |
| Quản trị hệ thống | Tổng quan quản trị (web) · Quản trị tri thức · Thêm nhanh · Nhật ký kiểm toán · Tất cả màn hình | Duyệt gói luật; Xem sự cố; Xác minh chuyên viên |

### 7.3 Thông báo mẫu (bấm vào sẽ chuyển màn)

| Vai trò | Thông báo | Mô tả | Mở tới |
|---|---|---|---|
| Người lao động | Kỳ lương T11 lệch 1 khoản | Xem chi tiết và đối chiếu giờ làm | Kiểm tra lương |
| Người lao động | Hợp đồng cần bổ sung phụ lục | Thêm bản gốc để đối chiếu | Hồ sơ hợp đồng |
| Người lao động | Chuyên viên đã trả lời bạn | Mở cuộc trò chuyện | Trợ lý quyền lợi |
| Người lao động | Quyền chia sẻ sắp hết hạn | Anh Hùng · còn 2 ngày | Chia sẻ gia đình |
| Người lao động | Nhắc ghi giờ làm | Bạn chưa ghi ca đêm hôm qua | Nhật ký giờ làm |
| Chuyên viên hỗ trợ | Có 3 ca mới chờ nhận | Ưu tiên cao: 1 ca | Không gian hỗ trợ |
| Chuyên viên hỗ trợ | Người dùng gửi thêm bằng chứng | Ca đang xử lý | Phân công, ưu tiên và chuyển ca |
| Chuyên viên hỗ trợ | Ca sắp quá hạn phản hồi | Còn 2 giờ | Thông báo |
| Chuyên viên hỗ trợ | Tin nhắn mới từ người dùng | Mở hộp thư | Tin nhắn người dùng |
| Quản trị hệ thống | Có 1 sự cố cần xem | Độ trễ tăng ở dịch vụ tra cứu | Sự cố bảo mật |
| Quản trị hệ thống | Gói luật chờ duyệt | Cập nhật quy định lương tối thiểu | Gói luật |
| Quản trị hệ thống | Chuyên viên mới chờ xác minh | Hồ sơ đầy đủ | Người dùng, tổ chức và xác minh chuyên viên |
| Quản trị hệ thống | Báo cáo tuần đã sẵn sàng | Mở tổng quan | Tổng quan quản trị (web) |

## 8. Trang chủ (landing page)

Trang công khai, mở đầu cho người chưa đăng nhập. Mục tiêu: người lao động hiểu trong 10 giây ứng dụng giúp gì, và có đường vào đăng ký hoặc đăng nhập mà không cần tài khoản để bắt đầu.

### 8.1 Thanh menu trên cùng

Dính trên đầu khi cuộn, nền kính mờ. Gồm: logo + tên (bấm cuộn về đầu trang), liên kết **Tính năng**, **Cách hoạt động**, **Phạm vi luật**, **Riêng tư**, **Câu hỏi thường gặp** (cuộn mượt tới phần tương ứng), chọn ngôn ngữ (mở danh sách 8 ngôn ngữ), nút phụ **Đăng nhập**, nút chính **Bắt đầu miễn phí**. Ở ≤700 px ẩn các liên kết và nút Đăng nhập.

### 8.2 Các phần theo thứ tự cuộn

| # | Phần | Nội dung | Hành vi |
|---|---|---|---|
| 1 | Hero | Nhãn "Mới · Dữ liệu mặc định ở lại trên máy bạn"; tiêu đề "Biết rõ quyền lao động của bạn, có bằng chứng đi kèm"; mô tả 2 dòng; nút **Bắt đầu miễn phí** (→ Đăng ký bước 1) và **Tôi đã có tài khoản** (→ Đăng nhập); hàng ảnh đại diện + "Dùng được bằng 8 ngôn ngữ, không cần tài khoản để bắt đầu". Bên phải: khung minh họa khiên + tài liệu, 3 thẻ kính nổi (lương lệch 1.240.000 ₫; bằng chứng đã khóa 03/12; hợp đồng 14 điều khoản, 2 điều cần hỏi lại) | Mảng màu nền trôi, minh họa và thẻ bay nhẹ |
| 2 | Dải quốc gia | Tên các nơi làm việc chạy ngang liên tục | Mờ dần hai đầu |
| 3 | Dải số liệu | 4 ô liền khối: Miễn phí / 8 ngôn ngữ / Ngoại tuyến / Mã hóa | Không tương tác |
| 4 | Tính năng (lưới ghép) | 7 mảng khít nhau, chia 12 cột: Kiểm tra lương (7) + Luật theo nơi (5); Kho bằng chứng (4) + Chuyên viên đồng hành (4) + Riêng tư (4, nền tối); Nhiều ngôn ngữ (5) + Đọc hợp đồng (7). Kiểm tra lương có bảng mẫu phải trả 8.420.000 ₫, đã nhận 7.180.000 ₫, chênh lệch −1.240.000 ₫ và thanh tỷ lệ; Kho bằng chứng có mốc 03/12, 05/12, 11/12; Đọc hợp đồng có 3 nhãn (đã đọc, cần hỏi lại, chưa đủ dữ liệu) | Rê chuột: nổi lên 4 px |
| 5 | Ba bước | Ghi lại → Đối chiếu → Hành động, một khối trắng chia 3 ô liền nhau, số lớn mờ làm nền | Không tương tác |
| 6 | Phạm vi luật | Khối trái giải thích; 6 ô quốc gia (Đài Loan, Hàn Quốc, Nhật Bản, Malaysia, Singapore, Ả Rập Xê Út) mỗi ô có trạng thái **Đã duyệt / Thiếu duyệt / Chưa có dữ liệu**. Trạng thái trên landing là dữ liệu mẫu, **cần xác nhận** theo gói luật thật | Ô nổi lên khi rê chuột |
| 7 | Dữ liệu thuộc về bạn | Khối tối: 3 cam kết + nút **Tạo hồ sơ riêng tư**; 4 ô vùng dữ liệu (Trên máy, Có hạn, Ẩn danh, Có dấu vết) | Nút → Đăng ký |
| 8 | Hai đối tượng khác | Chuyên viên hỗ trợ; tổ chức và quản trị: mô tả + 3 ý + nút Tìm hiểu thêm | Nút hiện thông báo (chưa có trang đích) |
| 9 | Người dùng nói gì | 3 thẻ trích dẫn, ghi rõ "Ví dụ minh họa, không phải lời chứng thực thật" | Không tương tác. **Không dùng lời chứng thực thật khi chưa có đồng ý bằng văn bản** |
| 10 | Tải ứng dụng | Khối tối + nút App Store, Google Play | Hiện thông báo; liên kết thật **cần xác nhận** |
| 11 | Câu hỏi thường gặp | 6 câu, mở/đóng từng câu (mỗi lần mở một câu); nút Liên hệ hỗ trợ | Câu hỏi xổ ra, mũi tên xoay 180° |
| 12 | Kêu gọi hành động | Tiêu đề + nút Tạo hồ sơ miễn phí, Đăng nhập | → Đăng ký / Đăng nhập |
| 13 | Chân trang | Xem 8.3 | |

### 8.3 Chân trang

- Cột 1: logo, mô tả sứ mệnh, ô nhập email nhận tin + nút **Đăng ký**, 4 nút mạng xã hội.
- 4 cột liên kết: **Sản phẩm** (Kiểm tra lương, Đọc hợp đồng, Kho bằng chứng, Luật theo nơi, Chuyên viên hỗ trợ); **Tài nguyên** (Hướng dẫn bắt đầu, Quyền của người lao động, Mẫu đơn khiếu nại, Danh bạ hỗ trợ khẩn cấp, Nhật ký thay đổi); **Về chúng tôi** (Sứ mệnh, Nguyên tắc dữ liệu, Đối tác và tổ chức, Tuyển dụng, Liên hệ); **Pháp lý** (Điều khoản sử dụng, Chính sách quyền riêng tư, Chính sách cookie, Tuyên bố miễn trừ, Báo cáo minh bạch).
- Khung nhắc: "Cần giúp đỡ khẩn cấp? Nếu bạn đang gặp nguy hiểm, hãy gọi số khẩn cấp của nơi bạn đang ở trước…".
- Thanh cuối: bản quyền, chọn ngôn ngữ, lời miễn trừ "Thông tin chỉ mang tính tham khảo, không thay thế tư vấn pháp lý".
- Mọi liên kết chân trang trong bản mẫu chỉ hiện thông báo; trang đích **cần xác nhận** nội dung pháp lý.

### 8.4 Thay đổi theo kích thước

Lưới ghép về 6 cột (≤1100 px) rồi 1 cột (≤700 px); khối "Ba bước" xếp dọc; khối tối và khối kêu gọi xếp dọc; chân trang 2 cột rồi 1 cột.

## 9. Xác thực và onboarding

Mọi màn xác thực dùng chung quy tắc: lỗi hiện trong khung đỏ nhạt ở đầu form; **nội dung đã nhập không bị mất** khi lỗi hoặc khi bấm nút khác; nút chính nằm dưới cùng của form; liên kết chuyển giữa đăng nhập và đăng ký nằm **dưới form**, căn giữa.

### 9.1 Web: bố cục

Chia đôi. Nửa trái (nền tối, hoa văn): logo, thẻ kính chứa minh họa + tiêu đề + mô tả + chấm tiến trình. Nửa phải (nền trắng): nút quay lại (nếu có), form tối đa 440 px, căn giữa. Ở ≤1100 px ẩn nửa trái.

### 9.2 Web: danh sách màn và luật

| Màn | Trường (nhãn · bắt buộc) | Luật kiểm tra | Nút và điều hướng |
|---|---|---|---|
| Đăng nhập | Email hoặc số điện thoại · có; Mật khẩu · có (hiện/ẩn); Ghi nhớ trên thiết bị này | Email trống → lỗi; mật khẩu < 6 ký tự → lỗi (bản mẫu) | **Đăng nhập** → vào ứng dụng; **Quên mật khẩu?** → Quên mật khẩu; **Dùng khóa Passkey** → Passkey; **Google** → thông báo (chưa tích hợp); **Đăng ký** (dưới form) → Đăng ký 1 |
| Đăng ký 1/4 · Tạo tài khoản | Tên hiển thị · không (gợi ý dùng biệt danh); Email hoặc số điện thoại · có; Mật khẩu · có, ≥10 ký tự; Đồng ý điều khoản · có | Thanh độ mạnh mật khẩu; thiếu mục nào báo mục đó | **Tiếp tục** → mã xác minh; **Dùng chỉ trên máy** → bước 3; **Đăng nhập** (dưới form) |
| Đăng ký 2/4 · Mã xác minh | 6 chữ số · có | Đủ 6 số; mã hiệu lực 10 phút; gửi lại sau 00:42 | **Xác minh** → bước 3; **Gửi lại mã**; **Đổi email hoặc số điện thoại** → bước 1 |
| Đăng ký 3/4 · Bạn làm việc ở đâu? | Ngôn ngữ giao diện (chọn 1 trong 6); Quốc gia nơi làm việc · có; Tiền tệ · có; Giai đoạn (Trước khi sang, Ký hợp đồng, Đang làm việc, Lương và quyền, Về nước) | Chưa chọn quốc gia → lỗi; được **Bỏ qua bước này** | **Tiếp tục** → bước 4 |
| Đăng ký 4/4 · Cách dùng | Chọn 1 trong: Chỉ trên thiết bị này; Có chuyên viên hỗ trợ; Đồng bộ nhiều thiết bị | Có thể đổi sau trong Cài đặt | **Hoàn tất** → màn hoàn tất |
| Hoàn tất | — | — | **Vào không gian làm việc** → ứng dụng; **Về trang chủ** |
| Quên mật khẩu 1/3 | Email hoặc số điện thoại · có | Trống → lỗi | **Gửi mã** → bước 2; **Dùng cụm từ khôi phục** |
| Quên mật khẩu 2/3 | Mã xác minh (6 số) · có; Mật khẩu mới · có, ≥10 ký tự | Mã đủ 6 số; mật khẩu đủ dài | **Đổi mật khẩu** → bước 3 |
| Quên mật khẩu 3/3 | — | Thông báo các thiết bị khác đã đăng xuất | **Đăng nhập** |
| Khôi phục bằng cụm từ | 12 từ khôi phục · có | Phải đủ 12 từ | **Khôi phục** → vào ứng dụng. Nhắc: không chia sẻ cụm từ cho ai |
| Passkey | — | — | **Xác nhận trên thiết bị** → vào ứng dụng; **Dùng mật khẩu** |

**Thông báo lỗi hiện có trong thiết kế:**

- Nhập email hoặc số điện thoại của bạn.
- Mật khẩu chưa đúng. Kiểm tra lại hoặc chọn Quên mật khẩu.
- Nhập email hoặc số điện thoại.
- Mật khẩu cần ít nhất 10 ký tự.
- Bạn cần đồng ý với điều khoản để tiếp tục.
- Nhập đủ 6 chữ số của mã.
- Chọn quốc gia nơi làm việc để dùng đúng gói luật.
- Nhập email hoặc số điện thoại đã đăng ký.
- Mã gồm 6 chữ số.
- Mật khẩu mới cần ít nhất 10 ký tự.
- Cụm từ khôi phục gồm 12 từ.

### 9.3 App: luồng mở lần đầu

| Thứ tự | Màn | Nội dung chính | Chuyển |
|---|---|---|---|
| 1 | Khởi động | Logo nhịp thở, tên, khẩu hiệu, thanh tải chạy | Tự chuyển sau ~2.6 s |
| 2–5 | Giới thiệu 1–4 | Minh họa + tiêu đề + 1 câu: Giữ bằng chứng ở một nơi; Kiểm tra lương trong vài giây; Luật rõ ràng, có nguồn; Có người đồng hành khi cần; chấm tiến trình 4 điểm | **Tiếp theo**; **Bỏ qua** → chọn ngôn ngữ |
| 6 | Chọn ngôn ngữ | 8 ngôn ngữ (Tiếng Việt, English, Bahasa Indonesia, ภาษาไทย, Filipino, မြန်မာ, ខ្មែរ, नेपाली), chọn 1 | **Tiếp tục** |
| 7 | Chào mừng | Minh họa; **Tạo tài khoản**, **Đăng nhập**, **Dùng chỉ trên máy** | |
| 8 | Đăng nhập | Như web; **Dùng Passkey** | Thành công → màn khóa PIN |
| 9 | Đăng ký 1/4 | Tên hiển thị, email/điện thoại, mật khẩu, đồng ý điều khoản | |
| 10 | Mã xác minh | 6 ô | |
| 11 | Nơi làm việc | Quốc gia, tiền tệ, giai đoạn (chip) | **Bỏ qua** được |
| 12 | Bảo vệ dữ liệu | Giải thích; **Đặt mã PIN** hoặc **Để sau** | |
| 13 | Tạo mã PIN | 6 chấm + bàn phím số; đủ 6 số tự chuyển | Sai/chưa đủ: không chuyển |
| 14 | Sinh trắc học | **Bật vân tay hoặc khuôn mặt** / **Không, dùng PIN** | |
| 15 | Quyền truy cập | Công tắc Thông báo, Camera, Tệp và ảnh | **Tiếp tục** |
| 16 | Hoàn tất | **Vào ứng dụng**; **Xem lại từ đầu** | |
| — | Quên mật khẩu / Đặt mật khẩu mới / Đã đổi / Cụm từ khôi phục / Passkey / Màn khóa | Như web; màn khóa có 6 chấm PIN, phím sinh trắc học | |

**Nguyên tắc:** quyền hệ điều hành chỉ xin ở bước 15, mỗi quyền có giải thích mục đích; từ chối một quyền không chặn việc dùng ứng dụng.

## 10. Danh mục màn hình chính theo vai trò

Gồm 68 màn: Người lao động 33, Chuyên viên hỗ trợ 17, Quản trị hệ thống 18. Tổng cộng 131 hộp thoại.

Mỗi màn có bản **web** (nền 1534 px) và bản **app** (khung 390 px) với cùng nội dung; app xếp dọc một cột.

### 10.1 Người lao động

#### Bắt đầu với MigrantGuard

- **Mã tham chiếu (trong file thiết kế):** `HX01`
- **Vai trò:** Người lao động
- **Vị trí menu:** —
- **Nền tảng:** UC-AUT-01
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Thiết lập lần đầu → Mã khôi phục của bạn → Bạn muốn đăng nhập bằng gì?
- **Các bước:** Chọn ngôn ngữ → Tạo khóa và mã khôi phục → Bối cảnh việc làm (tùy chọn)
- **Danh sách:** Khóa bảo mật hoặc passkey; Khóa ứng dụng trên thiết bị; Email hoặc số điện thoại
- **Thông báo trên màn hình:** Mã này chỉ hiện một lần
- **Nhãn trạng thái/bộ lọc:** Khuyến nghị
- **Công tắc bật/tắt:** 1
- **Nút hành động:** Sao chép, Lưu thành tệp, Đã lưu mã, tiếp tục

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Xác nhận đã lưu mã | Bạn đã cất mã khôi phục ở nơi an toàn chưa? Mất mã và thiết bị thì không lấy lại được dữ liệu. | — | Tôi đã lưu mã |
| Chọn cách đăng nhập khác | Bạn có thể dùng khóa ứng dụng hoặc email. | Cách đăng nhập | Đổi |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Bối cảnh việc làm

- **Mã tham chiếu (trong file thiết kế):** `HX02`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hành trình › Hành trình của tôi
- **Nền tảng:** UC-AUT-03
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Lịch sử bối cảnh → Thêm bối cảnh mới
- **Bảng 1:** cột Nơi làm, Ngành, Tư cách cư trú, Từ, Đến, Trạng thái (mẫu 3 dòng)
- **Trường nhập:** Quốc gia nơi làm, Vùng, Ngành, Tư cách cư trú (có thể bỏ qua), Bắt đầu hiệu lực, Kết thúc
- **Thông báo trên màn hình:** Hai bối cảnh trùng thời gian ở cùng một nơi
- **Nhãn trạng thái/bộ lọc:** Đang áp dụng, Trùng ngày, Đã kết thúc
- **Nút hành động:** Thêm bối cảnh, Lưu bối cảnh, Hủy

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm bối cảnh | Bối cảnh mới sẽ đánh dấu kết quả liên quan là cần tính lại. | Quốc gia, Ngành, Bắt đầu | Lưu bối cảnh |
| Kết thúc bối cảnh | Đặt ngày kết thúc cho bối cảnh đang áp dụng. | Ngày kết thúc | Kết thúc |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Thông báo

- **Mã tham chiếu (trong file thiết kế):** `HX03`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hỗ trợ › Thông báo
- **Nền tảng:** UC-DSH-02
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Mới nhất → Cách nhận thông báo
- **Trường nhập:** Kênh
- **Danh sách:** Kỳ lương tháng 11 lệch 1 khoản; Quyền xem của chuyên viên còn 3 ngày; Gói luật đã cập nhật 2026.11; Chuyên viên cần thêm ảnh phiếu lương; Nhắc kỳ lương; Hạn quyền chia sẻ; Cập nhật gói luật
- **Nhãn trạng thái/bộ lọc:** Tất cả, Cần làm, Hạn quyền chia sẻ, Gói luật, Hỗ trợ
- **Công tắc bật/tắt:** 3

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Đánh dấu tất cả đã đọc | Có 4 thông báo chưa đọc. | — | Đánh dấu |
| Cách nhận thông báo | Chọn kênh và loại thông báo. | Kênh | Lưu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Hồ sơ hợp đồng · So sánh

- **Mã tham chiếu (trong file thiết kế):** `HX04`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hành trình › Hồ sơ hợp đồng
- **Nền tảng:** UC-CON-03
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Hợp đồng gốc và phụ lục 1 → Trước khi ký
- **Tab/phân đoạn:** Điều khoản, So sánh phiên bản, So sánh trước khi ký
- **Bảng 1:** cột Điều khoản, Bản gốc, Phụ lục 1, Thay đổi (mẫu 4 dòng)
- **Thông báo trên màn hình:** So sánh theo quy tắc mẫu, không phải kết luận pháp lý
- **Nhãn trạng thái/bộ lọc:** Không đổi, Bất lợi, Cần hỏi lại, Có lợi
- **Nút hành động:** Chọn phụ lục khác, Chụp bản chưa ký

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Chọn phụ lục để so sánh | Chọn hai phiên bản của cùng hợp đồng. | Bản gốc, Bản so sánh | So sánh |
| Chụp bản chưa ký | Dùng camera hoặc chọn tệp. Hợp đồng chỉ xử lý trên máy bạn. | — | Chụp |
| Điều khoản bất lợi | Làm thêm giờ: phụ lục bỏ hệ số, ghi "theo thỏa thuận". Nên hỏi lại trước khi ký. | — | Hỏi chuyên viên |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Hiệu chỉnh giờ làm sau khi khóa kỳ

- **Mã tham chiếu (trong file thiết kế):** `HX05`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hành trình › Nhật ký giờ làm
- **Nền tảng:** UC-LOG-04
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Hiệu chỉnh → Lịch sử hiệu chỉnh → Ảnh hưởng của hiệu chỉnh
- **Bảng 1:** cột Kết quả, Trước, Sau (mẫu 2 dòng)
- **Trường nhập:** Sự kiện, Giá trị cũ, Giá trị mới, Lý do
- **Danh sách:** Hiệu chỉnh #2; Hiệu chỉnh #1; Bản gốc
- **Thông báo trên màn hình:** Kỳ 11/2026 đã khóa
- **Nhãn trạng thái/bộ lọc:** Mới, Cần tính lại
- **Nút hành động:** Lưu hiệu chỉnh, Đính kèm ảnh chấm công

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Lưu hiệu chỉnh | Bản cũ vẫn được giữ. Kỳ này sẽ được tính lại. | Giá trị mới, Lý do | Lưu hiệu chỉnh |
| Đính kèm ảnh chấm công | Ảnh được lưu vào kho bằng chứng. | — | Chọn ảnh |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Ca hỗ trợ của tôi

- **Mã tham chiếu (trong file thiết kế):** `HX06`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hỗ trợ › Ca hỗ trợ của tôi
- **Nền tảng:** UC-SUP-01
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Các ca → Ca #214 · Khấu trừ chỗ ở
- **Danh sách:** Ca #214 · Khấu trừ chỗ ở; Ca #198 · Phiếu lương thiếu; Ca #176 · Hợp đồng; Chuyên viên · 11/12; Cần bổ sung
- **Nhãn trạng thái/bộ lọc:** Chờ bạn, Đã phản hồi, Đã đóng, Quyền xem của chuyên viên còn 12 ngày
- **Nút hành động:** Yêu cầu mới, Chọn từ kho, Gửi trả lời, Thu hồi

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Yêu cầu hỗ trợ mới | Chọn chủ đề và những gì bạn muốn chia sẻ. Bạn xem trước trước khi gửi. | Chủ đề, Mô tả | Tiếp tục |
| Thu hồi quyền xem | Chuyên viên sẽ không thấy nội dung ca nữa. | — | Thu hồi (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Tìm kênh hỗ trợ

- **Mã tham chiếu (trong file thiết kế):** `HX07`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hỗ trợ › Kênh hỗ trợ
- **Nền tảng:** UC-SUP-14
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Bạn cần hỗ trợ ở đâu? → Tổ chức và kênh đã xác minh
- **Trường nhập:** Quốc gia, Ngôn ngữ, Loại hỗ trợ
- **Danh sách:** Tổ chức hỗ trợ lao động A; Hội cộng đồng B; Đường dây khẩn của địa phương
- **Thông báo trên màn hình:** Chỉ hiển thị kênh đã được xác minh
- **Nhãn trạng thái/bộ lọc:** Đã xác minh, Khẩn cấp
- **Nút hành động:** Chuẩn bị với Trợ lý, Gửi yêu cầu, Xem cách liên hệ, Gọi

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Chuẩn bị với Trợ lý | Trợ lý giúp bạn tóm tắt vấn đề trước khi liên hệ. | — | Bắt đầu |
| Gửi yêu cầu cho tổ chức | Bạn xem trước bản đã che. Hạn xem mặc định 14 ngày. | Gửi cho, Hạn xem | Gửi yêu cầu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Bạn có đang an toàn không?

- **Mã tham chiếu (trong file thiết kế):** `HX08`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hỗ trợ › Ca hỗ trợ của tôi
- **Nền tảng:** UC-AGT-03
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Bạn có gặp điều nào dưới đây không? → Bạn có thể làm gì ngay
- **Danh sách:** Liên hệ kênh khẩn đã xác minh; Lưu bằng chứng an toàn; Gửi cho chuyên viên
- **Thông báo trên màn hình:** Nếu bạn đang gặp nguy hiểm ngay lúc này
- **Nút hành động:** Mở, Lưu, Chuẩn bị

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Gọi đường dây khẩn | Cuộc gọi dùng ứng dụng gọi của máy, ứng dụng không ghi lại. | Số | Gọi |
| Lưu bằng chứng an toàn | Chỉ lưu trên máy bạn, có thể che trong ứng dụng. | — | Lưu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Luật đổi, quyền của tôi đổi thế nào

- **Mã tham chiếu (trong file thiết kế):** `HX09`
- **Vai trò:** Người lao động
- **Vị trí menu:** Quyền lợi và pháp lý › La bàn pháp lý
- **Nền tảng:** UC-LEG-03
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Quyền bị ảnh hưởng → Điều bạn nên làm → Nguồn và phiên bản
- **Bảng 1:** cột Quyền, Trước 01/12, Từ 01/12, Tác động (mẫu 3 dòng)
- **Thông báo trên màn hình:** Gói luật 2026.12 có hiệu lực từ 01/12/2026
- **Nhãn trạng thái/bộ lọc:** Có lợi, Cần xem, Chưa đủ dữ liệu
- **Nút hành động:** Xem nguồn

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Nguồn thay đổi | Gói luật 2026.12 · hiệu lực 01/12/2026 · ghi nhận 05/11/2026. | — | Đóng |
| Kiểm tra lại kỳ lương | Tính lại kỳ T12 theo quy tắc mới. | — | Kiểm tra lại |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### So sánh lời đề nghị việc làm

- **Mã tham chiếu (trong file thiết kế):** `HX10`
- **Vai trò:** Người lao động
- **Vị trí menu:** Tài chính › Mô phỏng thu nhập
- **Nền tảng:** UC-TWN-02
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Ba lời đề nghị → Kịch bản → Việc cần làm trước khi quyết định
- **Bảng 1:** cột , Đề nghị A, Đề nghị B, Đề nghị C (mẫu 7 dòng)
- **Thông báo trên màn hình:** Hệ thống không nói nơi nào an toàn hơn
- **Nhãn trạng thái/bộ lọc:** Chưa có gói, Cơ sở, Thuận lợi, Bất lợi
- **Nút hành động:** Thêm lời đề nghị

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm lời đề nghị | Nhập từ bản đề nghị bạn nhận được. | Quốc gia, Lương/tháng, Chi phí tuyển dụng | Thêm |
| Đổi kịch bản | Chọn kịch bản để xem khoảng kết quả khác. | Kịch bản | Áp dụng |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Đính chính bằng chứng

- **Mã tham chiếu (trong file thiết kế):** `HX11`
- **Vai trò:** Người lao động
- **Vị trí menu:** Bằng chứng và riêng tư › Kho bằng chứng
- **Nền tảng:** UC-EVI-04
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Đính chính cho "Phiếu lương tháng 10" → Chuỗi bằng chứng
- **Trường nhập:** Bằng chứng gốc, Điều cần đính chính, Giá trị đúng, Lý do
- **Danh sách:** Bản gốc; Đính chính #1; Liên kết kế tiếp
- **Thông báo trên màn hình:** Bằng chứng gốc không bị sửa
- **Nhãn trạng thái/bộ lọc:** Mới, Cần tính lại
- **Nút hành động:** Thêm đính chính, Đính kèm ảnh mới

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm đính chính | Bản gốc không bị sửa. Đính chính là bản ghi mới. | Giá trị đúng, Lý do | Thêm đính chính |
| Hủy đính chính | Đính chính chưa lưu sẽ bị bỏ. | — | Bỏ (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Mục được chia sẻ với tôi

- **Mã tham chiếu (trong file thiết kế):** `HX12`
- **Vai trò:** Người lao động
- **Vị trí menu:** Bằng chứng và riêng tư › Chia sẻ gia đình
- **Nền tảng:** UC-DBT-06
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Lời mời mới → Các mục bạn xem được
- **Bảng 1:** cột Mục, Cấp bởi, Còn hạn, Quyền (mẫu 3 dòng)
- **Danh sách:** Nguyễn Thị Lan mời bạn xem 3 mục
- **Thông báo trên màn hình:** Bạn không thấy hợp đồng, nhật ký hay vấn đề pháp lý
- **Nhãn trạng thái/bộ lọc:** Chỉ đọc, Đã hết quyền
- **Nút hành động:** Chấp nhận, Từ chối

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Chấp nhận lời mời | Bạn sẽ xem được 3 mục đến 15/01/2027, chỉ đọc. | — | Chấp nhận |
| Từ chối lời mời | Người gửi sẽ được báo là bạn từ chối. | — | Từ chối (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Cài đặt tài khoản

- **Mã tham chiếu (trong file thiết kế):** `HX13`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hỗ trợ › Cài đặt
- **Nền tảng:** UC-AUT-04
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Hồ sơ và ngôn ngữ → Thiết bị → Đồng bộ
- **Tab/phân đoạn:** Hồ sơ, Thiết bị, Đồng bộ
- **Trường nhập:** Tên hiển thị, Ngôn ngữ giao diện, Ngôn ngữ nơi làm việc, Múi giờ, Kênh thông báo
- **Danh sách:** Điện thoại này; Trình duyệt máy tính; Đã đồng bộ
- **Nhãn trạng thái/bộ lọc:** Thiết bị hiện tại
- **Nút hành động:** Lưu thay đổi, Gỡ

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Gỡ thiết bị | Thiết bị này sẽ bị đăng xuất. | — | Gỡ thiết bị (hành động nguy hiểm, nền đỏ) |
| Đổi múi giờ | Các kỳ lương đang mở sẽ cần tính lại. | Múi giờ | Lưu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Trạng thái hệ thống và dữ liệu

- **Mã tham chiếu (trong file thiết kế):** `HX31`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hành trình › Tổng quan
- **Nền tảng:** UC-DSH-03
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Chưa đủ dữ liệu → Quyền chia sẻ đã hết hạn → Đồng bộ lỗi → Chưa có gói luật → Kết quả đã cũ
- **Thông báo trên màn hình:** Bạn đang ngoại tuyến
- **Nút hành động:** Thêm giờ làm, Cấp quyền mới, Thử lại, Tìm kênh hỗ trợ, Tính lại

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thử đồng bộ lại | Gửi 2 thao tác đang chờ. | — | Thử lại |
| Tính lại kết quả | Dùng bối cảnh việc làm hiện tại. | — | Tính lại |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Tổng quan hành trình

- **Mã tham chiếu (trong file thiết kế):** `UI-01`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hành trình › Tổng quan
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-DSH-01, UC-LOG-03, UC-PAY-02
- **Mô tả nghiệp vụ:** Dashboard hành trình

- **Chỉ số nổi bật:** Giai đoạn hiện tại: Đang làm việc; Kiểm tra lương T11: Lệch 1 khoản; Giờ làm tháng này: 168 giờ; Bằng chứng đã lưu: 42 mục
- **Khối nội dung (từ trên xuống):** Hành trình của bạn → Việc nên làm tuần này
- **Các bước:** Trước khi đi → Ký hợp đồng → Đang làm việc → Khi có vấn đề → Về nước
- **Danh sách:** Xem khoản lệch kỳ lương T11; Thêm phụ lục hợp đồng số 1; Ghi giờ ca đêm hôm qua
- **Thông báo trên màn hình:** Mọi dữ liệu nhạy cảm ở lại trên máy bạn
- **Nút hành động:** Xem, Thêm, Ghi

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Ghi giờ làm hôm nay | Nhập nhanh giờ vào và ra. | Giờ vào, Giờ ra | Lưu |
| Bỏ qua việc này | Việc sẽ ẩn trong 7 ngày. | — | Bỏ qua |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Tổng quan người lao động (web)

- **Mã tham chiếu (trong file thiết kế):** `UI-17`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hành trình › Tổng quan
- **Nền tảng:** Web
- **Use case liên kết:** UC-DSH-01; UC-PAY-02; UC-LOG-03; UC-EVI-02
- **Mô tả nghiệp vụ:** Tổng quan hành trình, kỳ lương, việc nên làm, chuỗi nhật ký bằng chứng (bản web của UI-01)

- **Chỉ số nổi bật:** Thu nhập tháng 11: Khoảng 1.180; Còn lại sau chi phí: Chưa đủ dữ liệu; Nợ còn lại: 2.400; Ca hỗ trợ: 1 đang mở
- **Khối nội dung (từ trên xuống):** Thu nhập 6 tháng → Cần chú ý → Lối tắt → Gần đây
- **Danh sách:** Kỳ lương T11 lệch 1 khoản; Quyền xem của chuyên viên còn 12 ngày; Gói luật 2026.11 đã cập nhật
- **Nhãn trạng thái/bộ lọc:** Mới
- **Nút hành động:** Ghi giờ làm, Thêm chi phí, Hỏi trợ lý, Lưu bằng chứng

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm chi phí | Ghi khoản chi nhanh. | Khoản, Số tiền | Lưu |
| Ghi giờ làm | Nhập nhanh giờ vào và ra. | Giờ vào, Giờ ra | Lưu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Điều hướng ứng dụng người lao động

- **Mã tham chiếu (trong file thiết kế):** `UI-18`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hành trình › Tổng quan
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-DSH-01; UC-SEC-01; UC-DBT-04
- **Mô tả nghiệp vụ:** Lưới 12 chức năng, hoạt động gần đây, lối tắt, tài khoản (khóa truy cập, chia sẻ, ngôn ngữ)

- **Khối nội dung (từ trên xuống):** Nút + thêm nhanh → Tab Thêm → Khi ngoại tuyến
- **Thông báo trên màn hình:** Ứng dụng di động dùng 4 tab và nút giữa

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm nhanh | Chọn việc muốn thêm. | — | Đóng |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Hồ sơ hợp đồng

- **Mã tham chiếu (trong file thiết kế):** `UI-02`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hành trình › Hồ sơ hợp đồng
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-CON-01, UC-CON-02
- **Mô tả nghiệp vụ:** Bảng điều khoản

- **Khối nội dung (từ trên xuống):** Hợp đồng và phụ lục → Thông tin đã trích từ hợp đồng
- **Danh sách:** Hợp đồng lao động; Phụ lục 1; Phiếu lương T10
- **Thông báo trên màn hình:** Có 2 điều khoản nên hỏi lại
- **Nhãn trạng thái/bộ lọc:** Đã đọc, Cần xem, Bạn xác nhận
- **Nút hành động:** Thêm tài liệu

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm tài liệu | Chụp hoặc chọn hợp đồng, phiếu lương. Xử lý trên máy bạn. | Loại | Thêm |
| Sửa giá trị đã trích | Giá trị dẫn về trang gốc. | Lương cơ bản | Lưu |
| Xóa tài liệu | Tài liệu và bằng chứng liên kết sẽ bị xóa khỏi máy. | — | Xóa (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Kiểm tra lương

- **Mã tham chiếu (trong file thiết kế):** `UI-03`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hành trình › Kiểm tra lương
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-AGT-02, UC-GRD-01, UC-PAY-01, UC-PAY-02, UC-PAY-03
- **Mô tả nghiệp vụ:** Đối chiếu kỳ lương

- **Khối nội dung (từ trên xuống):** Đối chiếu kỳ lương T11 → Vì sao lệch
- **Bảng 1:** cột Khoản, Phải trả theo quy tắc, Thực nhận, Kết quả (mẫu 4 dòng)
- **Thông báo trên màn hình:** Đây là đối chiếu theo quy tắc, không phải kết luận pháp lý
- **Nhãn trạng thái/bộ lọc:** Tháng 11/2026, Tháng 10, Tháng 9, Khớp, Lệch 56, Vượt mức, Chưa đủ dữ liệu
- **Nút hành động:** Xuất bản tóm tắt

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Chi tiết khoản lệch | Làm thêm giờ: phải trả khoảng 168, thực nhận 112. Quy tắc OT_01. | — | Hỏi chuyên viên |
| Xuất bản tóm tắt | Bản tóm tắt dùng để hỏi chuyên viên. | Định dạng | Xuất |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Kho bằng chứng

- **Mã tham chiếu (trong file thiết kế):** `UI-04`
- **Vai trò:** Người lao động
- **Vị trí menu:** Bằng chứng và riêng tư › Kho bằng chứng
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-EVI-01, UC-EVI-02, UC-EVI-03, UC-LOG-02, UC-SHR-01
- **Mô tả nghiệp vụ:** Chuỗi mã băm, xuất gói

- **Khối nội dung (từ trên xuống):** Bằng chứng đã lưu (42) → Chuỗi bằng chứng → Chỉ trên máy bạn
- **Bảng 1:** cột Tên, Loại, Ngày, Mã băm, Trạng thái (mẫu 3 dòng)
- **Nhãn trạng thái/bộ lọc:** Tất cả, Hợp đồng, Phiếu lương, Ảnh, Tin nhắn, Đã niêm phong, Có đính chính
- **Nút hành động:** Thêm bằng chứng, Chia sẻ có thời hạn

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm bằng chứng | Ảnh, tệp hoặc ghi chú. Mã băm tạo tự động. | Tên, Loại | Lưu |
| Chia sẻ có thời hạn | Bạn chọn mục, xem trước, đặt hạn. | Gửi cho, Hạn | Chia sẻ |
| Xóa bằng chứng | Không thể khôi phục. | — | Xóa (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Mô phỏng thu nhập

- **Mã tham chiếu (trong file thiết kế):** `UI-05`
- **Vai trò:** Người lao động
- **Vị trí menu:** Tài chính › Mô phỏng thu nhập
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-DBT-03, UC-TWN-01
- **Mô tả nghiệp vụ:** Kịch bản thu nhập

- **Khối nội dung (từ trên xuống):** Giả định → Kết quả (khoảng, 12 tháng)
- **Trường nhập:** Lương cơ bản/tháng, Giờ làm thêm/tháng, Chi phí chỗ ở, Chi phí tuyển dụng còn nợ, Gửi về nhà/tháng
- **Thông báo trên màn hình:** Chưa đủ dữ liệu không có nghĩa là 0
- **Nhãn trạng thái/bộ lọc:** Cơ sở, Thuận lợi, Bất lợi
- **Nút hành động:** Chạy mô phỏng

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Chạy mô phỏng | Dùng các giả định đã nhập. | — | Chạy |
| Đặt lại giả định | Xóa tất cả ô đã nhập. | — | Đặt lại (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### La bàn pháp lý

- **Mã tham chiếu (trong file thiết kế):** `UI-06`
- **Vai trò:** Người lao động
- **Vị trí menu:** Quyền lợi và pháp lý › La bàn pháp lý
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-LEG-01, UC-LEG-02
- **Mô tả nghiệp vụ:** Tra cứu quy định

- **Khối nội dung (từ trên xuống):** Bạn muốn biết điều gì? → Kết quả → Nguồn và phiên bản
- **Thông báo trên màn hình:** Nếu bạn đang bị giữ giấy tờ
- **Nhãn trạng thái/bộ lọc:** Nước A · Sản xuất, Độ chắc chắn: cao
- **Nút hành động:** Tìm câu trả lời, Xem nguồn, Hỏi chuyên viên

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Xem nguồn | Điều 12, Bộ luật lao động A · gói 2026.11. | — | Đóng |
| Hỏi chuyên viên | Gửi câu hỏi kèm kết quả này. | Câu hỏi | Gửi |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Trợ lý quyền lợi

- **Mã tham chiếu (trong file thiết kế):** `UI-07`
- **Vai trò:** Người lao động
- **Vị trí menu:** Quyền lợi và pháp lý › Trợ lý quyền lợi
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-AGT-01, UC-AGT-02, UC-GRD-01, UC-SHR-01, UC-SUP-01
- **Mô tả nghiệp vụ:** Hỏi đáp có kiểm chứng

- **Khối nội dung (từ trên xuống):** Hội thoại
- **Thông báo trên màn hình:** Trợ lý chỉ trả lời từ nguồn đã duyệt
- **Nhãn trạng thái/bộ lọc:** Xem điều khoản, Soạn tin nhắn hỏi chủ, Gửi chuyên viên

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Soạn tin nhắn hỏi chủ | Trợ lý soạn sẵn, bạn xem trước khi gửi. | Nội dung | Sao chép |
| Gửi chuyên viên | Gửi hội thoại này cho chuyên viên. | — | Gửi |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Nhật ký giờ làm

- **Mã tham chiếu (trong file thiết kế):** `UI-08`
- **Vai trò:** Người lao động
- **Vị trí menu:** Hành trình › Nhật ký giờ làm
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-LOG-01, UC-LOG-02, UC-LOG-03
- **Mô tả nghiệp vụ:** Lịch & ghi nhận

- **Khối nội dung (từ trên xuống):** Tháng 11/2026 → Tổng kết tuần
- **Bảng 1:** cột Ngày, Giờ vào, Giờ ra, Tổng, Ghi chú (mẫu 4 dòng)
- **Thông báo trên màn hình:** Kỳ 11/2026 chưa khóa
- **Nhãn trạng thái/bộ lọc:** Nghỉ
- **Nút hành động:** Thêm giờ làm, Xuất nhật ký

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm giờ làm | Ghi giờ vào, giờ ra và ghi chú. | Ngày, Giờ vào, Giờ ra | Lưu |
| Khóa kỳ 11/2026 | Sau khi khóa, sửa đổi thành bản hiệu chỉnh. | — | Khóa kỳ |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Sổ chi phí

- **Mã tham chiếu (trong file thiết kế):** `UI-09`
- **Vai trò:** Người lao động
- **Vị trí menu:** Tài chính › Sổ chi phí
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-CST-01, UC-CST-02
- **Mô tả nghiệp vụ:** Chi phí di cư

- **Chỉ số nổi bật:** Chi tháng này: 640; Gửi về nhà: 600; Chi phí tuyển dụng: 800
- **Khối nội dung (từ trên xuống):** Khoản chi
- **Bảng 1:** cột Ngày, Khoản, Loại, Số tiền (mẫu 3 dòng)
- **Nút hành động:** Thêm chi phí

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm chi phí | Ghi khoản chi. | Khoản, Số tiền, Loại | Lưu |
| Xóa khoản chi | Khoản chi sẽ bị xóa. | — | Xóa (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Nợ và gia đình

- **Mã tham chiếu (trong file thiết kế):** `UI-10`
- **Vai trò:** Người lao động
- **Vị trí menu:** Tài chính › Nợ và gia đình
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-DBT-01, UC-DBT-02, UC-DBT-03
- **Mô tả nghiệp vụ:** Nợ, kế hoạch gửi tiền

- **Khối nội dung (từ trên xuống):** Khoản nợ → Kế hoạch gửi tiền
- **Danh sách:** Phí tuyển dụng; Vay gia đình
- **Nhãn trạng thái/bộ lọc:** Còn 16 tháng, Không lãi
- **Nút hành động:** Thêm khoản nợ, Cấp quyền cho người thân

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm khoản nợ | Ghi khoản nợ và kế hoạch trả. | Khoản, Còn lại, Trả/tháng | Lưu |
| Cấp quyền cho người thân | Chọn mục, xem trước, đặt hạn. | Người nhận, Hạn | Cấp quyền |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Ra-đa lương: quyền tham gia

- **Mã tham chiếu (trong file thiết kế):** `UI-11`
- **Vai trò:** Người lao động
- **Vị trí menu:** Bằng chứng và riêng tư › Ra-đa lương
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-RAD-01, UC-RAD-02
- **Mô tả nghiệp vụ:** Đồng ý & gói gửi

- **Khối nội dung (từ trên xuống):** Bạn đồng ý chia sẻ gì cho tín hiệu tập thể? → Chính sách đang áp dụng
- **Danh sách:** Mức lương theo ngành và vùng; Chậm trả lương; Khấu trừ chỗ ở
- **Thông báo trên màn hình:** Tham gia là tùy chọn và có thể rút bất kỳ lúc nào
- **Công tắc bật/tắt:** 3
- **Nút hành động:** Lưu lựa chọn

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Rút khỏi Ra-đa | Dữ liệu đã đóng góp vẫn là số liệu tổng hợp, không thể tách ra. | — | Rút (hành động nguy hiểm, nền đỏ) |
| Lưu lựa chọn | Áp dụng từ kỳ sau. | — | Lưu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Ra-đa lương: tín hiệu tập thể (mô phỏng)

- **Mã tham chiếu (trong file thiết kế):** `UI-12`
- **Vai trò:** Người lao động
- **Vị trí menu:** Bằng chứng và riêng tư › Ra-đa lương
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-RAD-03, UC-RAD-05
- **Mô tả nghiệp vụ:** Tín hiệu đã công bố

- **Khối nội dung (từ trên xuống):** Sản xuất · Vùng 1 · Q4 → Điều bạn có thể làm
- **Bảng 1:** cột Tín hiệu, Xu hướng, Số người đóng góp (mẫu 3 dòng)
- **Thông báo trên màn hình:** Dữ liệu mô phỏng

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Về dữ liệu mô phỏng | Số liệu minh họa, không phải dữ liệu thật. | — | Đã hiểu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Chia sẻ gia đình

- **Mã tham chiếu (trong file thiết kế):** `UI-16`
- **Vai trò:** Người lao động
- **Vị trí menu:** Bằng chứng và riêng tư › Chia sẻ gia đình
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-DBT-04, UC-DBT-05
- **Mô tả nghiệp vụ:** Grant người thân

- **Khối nội dung (từ trên xuống):** Quyền bạn đã cấp → Cách chia sẻ hoạt động → Nhật ký truy cập
- **Bảng 1:** cột Người nhận, Mục, Hết hạn, Trạng thái (mẫu 3 dòng)
- **Nhãn trạng thái/bộ lọc:** Đang hiệu lực, Còn 12 ngày
- **Nút hành động:** Cấp quyền mới

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Cấp quyền mới | Chọn mục, xem trước, đặt hạn. | Người nhận, Mục, Hạn | Cấp quyền |
| Thu hồi quyền | Người nhận sẽ không thấy nữa. | — | Thu hồi (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Bảo mật và chia sẻ

- **Mã tham chiếu (trong file thiết kế):** `UI-22`
- **Vai trò:** Người lao động
- **Vị trí menu:** Bằng chứng và riêng tư › Bảo mật
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-RAD-02, UC-SEC-01, UC-SEC-02, UC-SEC-03, UC-SEC-04, UC-SHR-01, UC-SHR-02
- **Mô tả nghiệp vụ:** Khóa, khôi phục, nhật ký Z1

- **Chỉ số nổi bật:** Mã hóa trên máy: Đang bật; Thiết bị: 2; Quyền chia sẻ: 3
- **Khối nội dung (từ trên xuống):** Thiết bị đã đăng nhập → Khôi phục
- **Danh sách:** Điện thoại này; Trình duyệt máy tính
- **Thông báo trên màn hình:** Ứng dụng không tự thu thập bằng chứng
- **Nhãn trạng thái/bộ lọc:** Hiện tại
- **Nút hành động:** Gỡ, Tạo mã mới, Xóa dữ liệu trên máy

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Tạo mã khôi phục mới | Mã cũ sẽ vô hiệu. Mã mới chỉ hiện một lần. | — | Tạo mã mới |
| Xóa dữ liệu trên máy | Không thể khôi phục nếu mất mã. | Gõ XOA để xác nhận | Xóa dữ liệu (hành động nguy hiểm, nền đỏ) |
| Gỡ thiết bị | Thiết bị bị đăng xuất. | — | Gỡ (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Dựng lại quyền lợi

- **Mã tham chiếu (trong file thiết kế):** `UI-23`
- **Vai trò:** Người lao động
- **Vị trí menu:** Quyền lợi và pháp lý › Dựng lại quyền lợi
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-ERR-01
- **Mô tả nghiệp vụ:** Khoảng quyền lợi, giả thuyết

- **Khối nội dung (từ trên xuống):** Khoản có thể được trả thêm (phạm vi) → Chuỗi sự kiện → Xuất hồ sơ
- **Các bước:** Ký hợp đồng → Phụ lục 1 → Kỳ lương T10 → Kỳ lương T11
- **Bảng 1:** cột Khoản, Từ, Đến, Căn cứ (mẫu 3 dòng)
- **Thông báo trên màn hình:** Dựng lại từ chứng cứ bạn có
- **Nút hành động:** Thêm chứng cứ, Tạo hồ sơ kiểm chứng

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm chứng cứ | Chọn từ kho bằng chứng. | Mục | Thêm |
| Tạo hồ sơ kiểm chứng | Hồ sơ chỉ chứa mục bạn chọn. | — | Tạo hồ sơ |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Bằng chứng chủ động

- **Mã tham chiếu (trong file thiết kế):** `UI-24`
- **Vai trò:** Người lao động
- **Vị trí menu:** Quyền lợi và pháp lý › Dựng lại quyền lợi
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-ERR-02
- **Mô tả nghiệp vụ:** Đề xuất bằng chứng

- **Khối nội dung (từ trên xuống):** Nên lưu thêm → Lưu nhanh
- **Danh sách:** Phiếu lương T11; Ảnh bảng chấm công tuần này; Tin nhắn về giờ làm thêm
- **Thông báo trên màn hình:** Bạn chủ động lưu, hệ thống không tự ghi
- **Nút hành động:** Lưu, Bỏ qua, Chụp ảnh, Ghi chú giọng nói, Chọn tệp

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Lưu bằng chứng | Lưu vào kho, chỉ trên máy bạn. | Tên | Lưu |
| Bỏ qua gợi ý | Gợi ý ẩn 7 ngày. | — | Bỏ qua |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Hoa tiêu quyền lợi

- **Mã tham chiếu (trong file thiết kế):** `UI-27`
- **Vai trò:** Người lao động
- **Vị trí menu:** Quyền lợi và pháp lý › Hoa tiêu quyền lợi
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-RCN-01, UC-RCN-02
- **Mô tả nghiệp vụ:** Trục thời gian

- **Khối nội dung (từ trên xuống):** Bạn đang ở bước nào? → Quyền ở bước này → Việc nên làm
- **Các bước:** Tìm việc → Ký hợp đồng → Đang làm việc → Có vấn đề → Kết thúc
- **Danh sách:** Được nhận bản hợp đồng bằng ngôn ngữ bạn hiểu; Được trả lương đúng hạn; Được giữ giấy tờ tùy thân; Lưu bản hợp đồng; Ghi giờ làm hằng ngày; Biết kênh hỗ trợ gần bạn

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Xem nguồn quyền | Điều 15, Bộ luật lao động A. | — | Đóng |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

### 10.2 Chuyên viên hỗ trợ

#### Xác minh tư cách chuyên viên

- **Mã tham chiếu (trong file thiết kế):** `HX14`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** —
- **Nền tảng:** UC-AUT-05
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Hồ sơ xác minh → Nhóm quyền đề nghị → Trạng thái
- **Các bước:** Chọn tổ chức → Tải chứng nhận → Nhóm quyền đề nghị → Chờ xác minh
- **Trường nhập:** Tổ chức, Nhóm quyền, Chứng nhận, Hết hạn chứng nhận
- **Thông báo trên màn hình:** Quyền chuyên viên không tự đăng ký
- **Nhãn trạng thái/bộ lọc:** Chưa nộp
- **Nút hành động:** Gửi hồ sơ, Lưu nháp

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Gửi hồ sơ xác minh | Quản trị viên sẽ xem hồ sơ và quyết định nhóm quyền. | — | Gửi hồ sơ |
| Lưu nháp | Hồ sơ nháp được giữ 7 ngày. | — | Lưu nháp |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Phân công, ưu tiên và chuyển ca

- **Mã tham chiếu (trong file thiết kế):** `HX15`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Công việc › Phân công và ưu tiên
- **Nền tảng:** UC-SUP-04
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Ca trong tổ chức → Cách xếp ưu tiên → Lịch sử chuyển ca
- **Bảng 1:** cột Ca, Chủ đề, Ưu tiên, Người xử lý, Quyền đọc còn (mẫu 4 dòng)
- **Nhãn trạng thái/bộ lọc:** Chưa phân công, Cao, Sắp hết quyền đọc, Của nhóm tôi, Trung bình, Thấp
- **Nút hành động:** Phân công đã chọn, Chuyển ca

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Phân công ca | Chọn người xử lý và ghi lý do nếu đổi ưu tiên. | Người xử lý, Lý do | Phân công |
| Chuyển ca | Ca chuyển sang người khác, lịch sử được giữ. | Chuyển cho, Lý do | Chuyển ca |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Ý kiến chuyên gia pháp lý

- **Mã tham chiếu (trong file thiết kế):** `HX16`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Công việc › Ý kiến chuyên gia
- **Nền tảng:** UC-SUP-11
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Ca chờ ý kiến → Ca #221 · Câu hỏi của chuyên viên
- **Trường nhập:** Ý kiến
- **Danh sách:** #221 · Khấu trừ chỗ ở; #205 · Phí tuyển dụng; Gói trong phạm vi quyền
- **Nhãn trạng thái/bộ lọc:** Mới, Đã gửi, Cần dẫn nguồn
- **Nút hành động:** Gửi ý kiến, Trả lại chuyên viên

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Gửi ý kiến | Ý kiến gửi lại cho chuyên viên đã hỏi, kèm dẫn nguồn. | Ý kiến | Gửi ý kiến |
| Trả lại chuyên viên | Ghi rõ cần bổ sung gì. | Lý do | Trả lại |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Ra-đa lương (chỉ xem)

- **Mã tham chiếu (trong file thiết kế):** `HX17`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Tra cứu › Ra-đa lương
- **Nền tảng:** UC-RAD-03
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Tín hiệu đủ điều kiện công bố → Cách đọc → Phiên bản chính sách
- **Bảng 1:** cột Ngành · vùng · kỳ, Tín hiệu, Số người đóng góp, Điều kiện (mẫu 3 dòng)
- **Thông báo trên màn hình:** Chỉ có tín hiệu tổng hợp
- **Nhãn trạng thái/bộ lọc:** Đủ điều kiện, Chưa đủ nhóm

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Cách đọc tín hiệu | Tín hiệu là tổng hợp, không dùng để kết luận về một bên cụ thể. | — | Đã hiểu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Ca đã đóng và mở lại

- **Mã tham chiếu (trong file thiết kế):** `HX18`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Công việc › Ca đã đóng
- **Nền tảng:** UC-SUP-12
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Ca đã đóng → Lịch sử ca #198 → Khi mở lại
- **Bảng 1:** cột Ca, Chủ đề, Đóng ngày, Người đóng, Nội dung ca (mẫu 3 dòng)
- **Danh sách:** Mở ca; Phản hồi; Đóng ca
- **Nhãn trạng thái/bộ lọc:** 30 ngày qua, Tất cả, Đã mở lại, Chỉ còn siêu dữ liệu
- **Nút hành động:** Mở lại ca

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Mở lại ca | Cần quyền chia sẻ mới từ người dùng. | Lý do | Mở lại ca |
| Xem lịch sử ca | Mở ca, phản hồi, đóng ca. | — | Đóng |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Quản lý nhóm

- **Mã tham chiếu (trong file thiết kế):** `HX19`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Giao tiếp và nhóm › Quản lý nhóm
- **Nền tảng:** UC-SUP-13
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Chỉ số nổi bật:** Ca đang mở: 24; Thời gian phản hồi: 1,8 ngày; Đã đóng tuần này: 11; Sắp hết quyền đọc: 3
- **Khối nội dung (từ trên xuống):** Thành viên và tải công việc → Báo cáo tổng hợp
- **Bảng 1:** cột Thành viên, Nhóm quyền, Ca mở, Tải (mẫu 3 dòng)
- **Nút hành động:** Mời thành viên, Xuất báo cáo tuần

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Mời thành viên | Gửi lời mời vào nhóm. | Email công việc, Nhóm quyền | Gửi lời mời |
| Xuất báo cáo tuần | Số liệu đã che, không có nội dung hồ sơ. | — | Xuất |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Thông báo

- **Mã tham chiếu (trong file thiết kế):** `HX20`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Giao tiếp và nhóm › Thông báo
- **Nền tảng:** UC-DSH-02
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Mới nhất
- **Danh sách:** Ca mới #221 được giao cho bạn; Quyền đọc ca #214 còn 12 ngày; Người dùng đã bổ sung phiếu lương; Quyền đọc ca #176 đã hết
- **Nhãn trạng thái/bộ lọc:** Tất cả, Ca mới, Quyền đọc, Cần bổ sung, Mới

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Đánh dấu đã đọc | Tất cả thông báo chuyên viên. | — | Đánh dấu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Hồ sơ kiểm chứng

- **Mã tham chiếu (trong file thiết kế):** `UI-25`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Tra cứu › Hồ sơ kiểm chứng
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-GRD-01, UC-SUP-06, UC-SUP-08, UC-SUP-12
- **Mô tả nghiệp vụ:** Mệnh đề–nguồn–kết quả

- **Khối nội dung (từ trên xuống):** Ca #214 · Gói hồ sơ → Kiểm chứng → Ghi chú của chuyên viên
- **Nhãn trạng thái/bộ lọc:** Đã được cấp quyền
- **Nút hành động:** Lưu ghi chú

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Lưu ghi chú | Ghi chú chỉ chuyên viên thấy. | — | Lưu |
| Báo hồ sơ có sai lệch | Gửi lại cho người dùng đính chính. | Lý do | Báo sai lệch |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Rà soát lịch và phản ví dụ

- **Mã tham chiếu (trong file thiết kế):** `UI-28`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Tra cứu › Rà soát lịch
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-SUP-09
- **Mô tả nghiệp vụ:** Kịch bản RCN

- **Khối nội dung (từ trên xuống):** Lịch làm việc của người dùng (đã cấp quyền) · Ca #214 → Phản ví dụ
- **Bảng 1:** cột Ngày, Ghi, Quy tắc, Kiểm tra (mẫu 4 dòng)
- **Thông báo trên màn hình:** Hệ thống chỉ gợi ý để chuyên viên rà soát
- **Nhãn trạng thái/bộ lọc:** Hợp lệ, Cần phản ví dụ, Vượt giới hạn
- **Nút hành động:** Thêm vào kho phản ví dụ

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm vào kho phản ví dụ | Cần người duyệt. | Mô tả | Gửi duyệt |
| Ghi kết luận rà soát | Ghi vào ca. | Kết luận | Lưu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Không gian hỗ trợ

- **Mã tham chiếu (trong file thiết kế):** `UI-13`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Công việc › Hàng đợi ca
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-SUP-03, UC-SUP-05, UC-SUP-06, UC-SUP-10, UC-SUP-13
- **Mô tả nghiệp vụ:** Hàng đợi ca, gói chia sẻ

- **Chỉ số nổi bật:** Ca của tôi: 9; Quyền đọc sắp hết: 2; Đã đóng tuần này: 5
- **Khối nội dung (từ trên xuống):** Hàng đợi → Ca #221 · Tóm tắt
- **Danh sách:** #221 · Khấu trừ chỗ ở; #219 · Phiếu lương thiếu; #214 · Hợp đồng phụ lục
- **Nhãn trạng thái/bộ lọc:** Cao, Chờ
- **Nút hành động:** Nhận ca, Chuyển ca

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Nhận ca | Ca sẽ gán cho bạn. | — | Nhận ca |
| Chuyển ca | Chọn người nhận. | Chuyển cho | Chuyển |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Ứng dụng chuyên viên

- **Mã tham chiếu (trong file thiết kế):** `UI-19`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Công việc › Ca đang mở
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-SUP-02, UC-SUP-03, UC-SUP-07
- **Mô tả nghiệp vụ:** Soạn phản hồi

- **Khối nội dung (từ trên xuống):** Ca đang xử lý → Ca #214
- **Danh sách:** #214 · Hợp đồng phụ lục; #198 · Phiếu lương thiếu; Người dùng · 11/12
- **Nhãn trạng thái/bộ lọc:** Chờ
- **Nút hành động:** Gửi trả lời

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Gửi trả lời | Tin nhắn gửi cho người dùng. | — | Gửi |
| Hỏi chuyên gia pháp lý | Gửi câu hỏi kèm phạm vi đã cấp. | — | Gửi |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Lương đã chia sẻ

- **Mã tham chiếu (trong file thiết kế):** `N01`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Tra cứu › Lương đã chia sẻ

- **Khối nội dung (từ trên xuống):** Kỳ lương người dùng đã cấp · Ca #214
- **Bảng 1:** cột Kỳ, Thực nhận, Quy tắc, Kết quả (mẫu 2 dòng)
- **Thông báo trên màn hình:** Chỉ thấy kỳ lương được cấp quyền
- **Nhãn trạng thái/bộ lọc:** Lệch 1 khoản, Lệch 2 khoản
- **Nút hành động:** Ghi vào ca

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Ghi vào ca | Ghi nhận xét về kỳ lương vào ca. | — | Ghi |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Tra cứu luật

- **Mã tham chiếu (trong file thiết kế):** `N02`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Tra cứu › Tra cứu luật

- **Khối nội dung (từ trên xuống):** Tìm quy tắc → Kết quả
- **Bảng 1:** cột Mã, Quy tắc, Nguồn, Hiệu lực (mẫu 2 dòng)
- **Trường nhập:** Quốc gia, Chủ đề
- **Nút hành động:** Tìm

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Xem chi tiết quy tắc | OT_01 · Điều 98 · hiệu lực 2019. | — | Đóng |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Kho phản ví dụ

- **Mã tham chiếu (trong file thiết kế):** `N03`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Tra cứu › Kho phản ví dụ

- **Khối nội dung (từ trên xuống):** Phản ví dụ đã duyệt → Cách dùng
- **Bảng 1:** cột Mã, Trường hợp, Quy tắc liên quan, Người thêm (mẫu 2 dòng)
- **Nút hành động:** Thêm phản ví dụ

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm phản ví dụ | Cần người duyệt. | Mô tả | Gửi duyệt |
| Xóa phản ví dụ | Chỉ xóa bản đã hết hiệu lực. | — | Xóa (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Tin nhắn người dùng

- **Mã tham chiếu (trong file thiết kế):** `N04`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Giao tiếp và nhóm › Tin nhắn người dùng

- **Khối nội dung (từ trên xuống):** Hội thoại → Người dùng #214
- **Danh sách:** Người dùng #214; Người dùng #198
- **Nhãn trạng thái/bộ lọc:** Mới
- **Nút hành động:** Gửi, Dùng mẫu phản hồi

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Dùng mẫu phản hồi | Chọn mẫu theo ngôn ngữ người dùng. | Mẫu | Chèn |
| Gửi tin nhắn | Gửi cho người dùng #214. | — | Gửi |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Mẫu phản hồi

- **Mã tham chiếu (trong file thiết kế):** `N05`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Giao tiếp và nhóm › Mẫu phản hồi

- **Khối nội dung (từ trên xuống):** Mẫu theo ngôn ngữ
- **Bảng 1:** cột Mẫu, Ngôn ngữ, Dùng gần đây (mẫu 3 dòng)
- **Thông báo trên màn hình:** Mẫu không chứa dữ liệu của người dùng
- **Nút hành động:** Tạo mẫu

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Tạo mẫu | Mẫu không chứa dữ liệu người dùng. | Tên, Ngôn ngữ | Tạo |
| Xóa mẫu | Mẫu bị xóa khỏi danh sách. | — | Xóa (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Báo cáo ca

- **Mã tham chiếu (trong file thiết kế):** `N06`
- **Vai trò:** Chuyên viên hỗ trợ
- **Vị trí menu:** Giao tiếp và nhóm › Báo cáo ca

- **Chỉ số nổi bật:** Ca xử lý tháng này: 31; Thời gian phản hồi: 1,8 ngày; Ca có kết quả: 22
- **Khối nội dung (từ trên xuống):** Chủ đề ca
- **Bảng 1:** cột Chủ đề, Số ca (mẫu 3 dòng)
- **Nút hành động:** Xuất báo cáo

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Xuất báo cáo | Số liệu đã che. | Định dạng | Xuất |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

### 10.3 Quản trị hệ thống

#### Người dùng, tổ chức và xác minh chuyên viên

- **Mã tham chiếu (trong file thiết kế):** `HX21`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Quản trị › Người dùng và tổ chức
- **Nền tảng:** UC-ADM-02
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Chờ xử lý → Hồ sơ Trần Minh Khoa
- **Tab/phân đoạn:** Yêu cầu xác minh, Tổ chức, Tài khoản
- **Trường nhập:** Nhóm quyền cấp
- **Danh sách:** Trần Minh Khoa; Phạm Mai; Đỗ Dũng
- **Nhãn trạng thái/bộ lọc:** Chờ xác minh, Cần bổ sung, Hết hạn
- **Nút hành động:** Xem, Duyệt, Yêu cầu bổ sung, Từ chối

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Duyệt chuyên viên | Cấp nhóm quyền Chuyên viên hỗ trợ cho Trần Minh Khoa. | Nhóm quyền | Duyệt |
| Từ chối hồ sơ | Phải có ghi chú, không chứa dữ liệu ca. | Ghi chú | Từ chối (hành động nguy hiểm, nền đỏ) |
| Yêu cầu bổ sung | Gửi yêu cầu cho chuyên viên. | Cần bổ sung | Gửi |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Vai trò và phân quyền

- **Mã tham chiếu (trong file thiết kế):** `HX22`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Quản trị › Vai trò
- **Nền tảng:** UC-ADM-04
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Ma trận quyền → Thay đổi đang chờ → Quy tắc
- **Bảng 1:** cột Khả năng, Người lao động, Chuyên viên, Quản trị, Security (mẫu 6 dòng)
- **Thông báo trên màn hình:** Người soạn không tự duyệt, người duyệt không tự phát hành
- **Nút hành động:** Gán vai trò, Phê duyệt, Trả lại

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Gán vai trò | Thay đổi cần người duyệt khác. | Người dùng, Vai trò | Gửi duyệt |
| Phê duyệt thay đổi | Bạn không phải người đề xuất nên được duyệt. | — | Phê duyệt |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Nguồn luật, quốc gia và hành lang di cư

- **Mã tham chiếu (trong file thiết kế):** `HX23`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Tri thức và AI › Nguồn luật
- **Nền tảng:** UC-KNW-01
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Phạm vi gói theo quốc gia → Nguồn chính thức → Chưa có gói được duyệt
- **Tab/phân đoạn:** Nguồn luật, Quốc gia, Hành lang
- **Bảng 1:** cột Quốc gia, Gói luật, Ngôn ngữ, Độ phủ OCR, Trạng thái (mẫu 3 dòng)
- **Bảng 2:** cột Nguồn, Loại, Hiệu lực (mẫu 2 dòng)
- **Nhãn trạng thái/bộ lọc:** Đã duyệt, Đang kiểm thử, Chưa có gói
- **Nút hành động:** Thêm quốc gia

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm quốc gia | Thêm quốc gia và ngôn ngữ cho gói luật. | Quốc gia, Ngôn ngữ | Thêm |
| Thêm nguồn luật | Dán đường dẫn văn bản chính thức. | Tên nguồn, Loại | Thêm |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Chính sách Ra-đa lương

- **Mã tham chiếu (trong file thiết kế):** `HX24`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Tri thức và AI › Chính sách Ra-đa
- **Nền tảng:** UC-RAD-04
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Tham số chính sách → Kết quả mô phỏng → Phê duyệt
- **Trường nhập:** Ngưỡng người tối thiểu (k), Ngân sách riêng tư (ε), Chu kỳ công bố, Nhóm được công bố
- **Nhãn trạng thái/bộ lọc:** 18 nhóm đủ điều kiện, 7 nhóm bị ẩn, Chờ
- **Nút hành động:** Mô phỏng tác động, Gửi duyệt

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Mô phỏng tác động | Chạy trên dữ liệu tổng hợp. | k, Chu kỳ | Chạy mô phỏng |
| Gửi duyệt chính sách | Cần 2 người duyệt khác người soạn. | — | Gửi duyệt |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Chính sách đồng ý và bảo mật

- **Mã tham chiếu (trong file thiết kế):** `HX25`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Quản trị › Chính sách đồng ý
- **Nền tảng:** UC-AUD-02
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Phiên bản chính sách → Thiết lập mặc định → Thay đổi gần nhất
- **Bảng 1:** cột Chính sách, Phiên bản, Hiệu lực, Trạng thái (mẫu 3 dòng)
- **Nhãn trạng thái/bộ lọc:** Đang áp dụng, Chờ duyệt
- **Công tắc bật/tắt:** 3
- **Nút hành động:** Tạo bản mới

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Tạo bản chính sách mới | Bản mới cần duyệt trước khi áp dụng. | Phiên bản, Hiệu lực | Tạo |
| Xem khác biệt | So sánh 3.1 và 3.2. | — | Đóng |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Cấu hình tính năng và gói dịch vụ

- **Mã tham chiếu (trong file thiết kế):** `HX26`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Quản trị › Cài đặt
- **Nền tảng:** UC-ADM-05
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Bật tắt theo gói → Mẫu thông báo
- **Tab/phân đoạn:** Tính năng, Gói dịch vụ, Mẫu thông báo
- **Bảng 1:** cột Tính năng, Cơ bản, Tổ chức, Giai đoạn (mẫu 4 dòng)
- **Danh sách:** Nhắc kỳ lương; Quyền sắp hết hạn
- **Nhãn trạng thái/bộ lọc:** Đang dùng
- **Công tắc bật/tắt:** 5
- **Nút hành động:** Thêm mẫu

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm mẫu thông báo | Mẫu đa ngôn ngữ, không ghi số tiền hay tên tổ chức. | Tên mẫu, Ngôn ngữ | Thêm |
| Bật tính năng cho gói | Áp dụng cho gói Tổ chức. | Tính năng | Bật |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Hàng đợi vận hành

- **Mã tham chiếu (trong file thiết kế):** `HX27`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Hệ thống › Hàng đợi vận hành
- **Nền tảng:** UC-ADM-06
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Chỉ số nổi bật:** Việc chờ: 12; Cảnh báo: 3; Đã xử lý hôm nay: 9
- **Khối nội dung (từ trên xuống):** Việc cần xử lý → Xử lý sự cố
- **Bảng 1:** cột Việc, Loại, Mức độ, Hạn, Người xử lý (mẫu 3 dòng)
- **Nhãn trạng thái/bộ lọc:** Trung bình, Cao, Thấp
- **Nút hành động:** Nhận việc

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Nhận việc | Việc sẽ gán cho bạn. | — | Nhận việc |
| Đóng việc | Ghi chú xử lý bắt buộc. | Ghi chú | Đóng việc |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Sự cố bảo mật

- **Mã tham chiếu (trong file thiết kế):** `HX28`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Hệ thống › Sự cố bảo mật
- **Nền tảng:** UC-AUD-04
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Tiến trình xử lý sự cố SC-014 → Chi tiết → Nhật ký sự cố
- **Các bước:** Tiếp nhận → Điều tra → Ngăn chặn → Thông báo người dùng → Đóng
- **Danh sách:** Tiếp nhận; Bắt đầu điều tra; Chưa thông báo người dùng
- **Thông báo trên màn hình:** Nếu dữ liệu người dùng bị ảnh hưởng
- **Nhãn trạng thái/bộ lọc:** Đang điều tra
- **Nút hành động:** Khóa tài khoản, Ghi chú điều tra, Sang bước ngăn chặn

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Khóa tài khoản | Tài khoản bị khóa ngay, nhật ký ghi lại. | Tài khoản | Khóa tài khoản (hành động nguy hiểm, nền đỏ) |
| Ghi chú điều tra | Ghi chú không chỉnh sửa được sau khi lưu. | Ghi chú | Lưu ghi chú |
| Sang bước ngăn chặn | Xác nhận đã điều tra xong. | — | Chuyển bước |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Danh bạ tổ chức và kênh hỗ trợ

- **Mã tham chiếu (trong file thiết kế):** `HX29`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Quản trị › Danh bạ hỗ trợ
- **Nền tảng:** UC-ADM-07
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Khối nội dung (từ trên xuống):** Danh bạ đã xác minh → Thêm kênh hỗ trợ
- **Bảng 1:** cột Tổ chức, Quốc gia, Ngôn ngữ, Giờ hoạt động, Trạng thái (mẫu 3 dòng)
- **Trường nhập:** Tên tổ chức, Quốc gia, Ngôn ngữ, Loại hỗ trợ, Giờ hoạt động, Cách liên hệ
- **Thông báo trên màn hình:** Người dùng chỉ thấy kênh đã xác minh
- **Nhãn trạng thái/bộ lọc:** Đã xác minh, Chờ xác minh
- **Nút hành động:** Thêm kênh, Lưu và gửi xác minh

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Thêm kênh hỗ trợ | Gửi xác minh trước khi hiển thị cho người dùng. | Tên, Quốc gia | Lưu và gửi xác minh |
| Ngừng hiển thị kênh | Kênh biến mất khỏi danh bạ người dùng. | — | Ngừng hiển thị (hành động nguy hiểm, nền đỏ) |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Khóa và chữ ký

- **Mã tham chiếu (trong file thiết kế):** `HX30`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Quản trị › Khóa và chữ ký
- **Nền tảng:** UC-AUD-03
- **Mô tả nghiệp vụ:** Đã chốt – chờ thiết kế UI/UX

- **Chỉ số nổi bật:** Khóa ký gói luật: Đang dùng; Metadata hết hạn: 6 ngày; Ngưỡng chữ ký: 2 trên 3
- **Khối nội dung (từ trên xuống):** Khóa
- **Bảng 1:** cột Khóa, Mục đích, Hết hạn, Trạng thái (mẫu 3 dòng)
- **Thông báo trên màn hình:** Xoay khóa cần hai người ký
- **Nhãn trạng thái/bộ lọc:** Đang dùng, Sắp hết hạn
- **Nút hành động:** Xoay khóa, Gia hạn metadata

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Xoay khóa | Cần hai người ký. | Khóa | Bắt đầu xoay |
| Gia hạn metadata | Gia hạn thêm 30 ngày. | — | Gia hạn |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Tác động pháp lý

- **Mã tham chiếu (trong file thiết kế):** `UI-26`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Tri thức và AI › Tác động pháp lý
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-IMP-01, UC-IMP-02, UC-KNW-04
- **Mô tả nghiệp vụ:** So sánh phiên bản [Nhóm quyền: Knowledge Editor/Knowledge Reviewer]

- **Khối nội dung (từ trên xuống):** Thay đổi quy tắc chờ phát hành → Kết quả mô phỏng
- **Bảng 1:** cột Quy tắc, Thay đổi, Người dùng bị ảnh hưởng, Trạng thái (mẫu 2 dòng)
- **Thông báo trên màn hình:** Chỉ phát hành khi người duyệt thứ hai đồng ý
- **Nhãn trạng thái/bộ lọc:** Chờ duyệt, Đang mô phỏng, Có lợi 62%, Bất lợi 9%, Chưa rõ 29%
- **Nút hành động:** Chạy mô phỏng

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Chạy mô phỏng | Dùng dữ liệu tổng hợp. | — | Chạy |
| Gửi duyệt phát hành | Cần người duyệt thứ hai. | — | Gửi duyệt |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Quản trị tri thức

- **Mã tham chiếu (trong file thiết kế):** `UI-14`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Tri thức và AI › Quản trị tri thức
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-AUD-03, UC-KNW-02, UC-KNW-03, UC-KNW-04, UC-KNW-05
- **Mô tả nghiệp vụ:** Law Pack, quy tắc, phê duyệt [Nhóm quyền: Knowledge Editor/Knowledge Reviewer/Knowledge Publisher]

- **Khối nội dung (từ trên xuống):** Quy tắc → Trình soạn quy tắc
- **Tab/phân đoạn:** Quy tắc, Gói luật, Nguồn
- **Bảng 1:** cột Mã, Tên, Phiên bản, Trạng thái (mẫu 3 dòng)
- **Nhãn trạng thái/bộ lọc:** Đang dùng, Chờ duyệt, Bản nháp
- **Nút hành động:** Soạn quy tắc

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Soạn quy tắc | Người soạn không tự duyệt. | Mã, Tên | Tạo bản nháp |
| Gửi duyệt quy tắc | Cần một người duyệt khác. | — | Gửi duyệt |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Giám sát AI

- **Mã tham chiếu (trong file thiết kế):** `UI-15`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Tri thức và AI › Giám sát AI
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-ADM-01, UC-AIS-01, UC-AIS-02, UC-AIS-03
- **Mô tả nghiệp vụ:** Chỉ số, mô hình [Nhóm quyền: AI Studio]

- **Chỉ số nổi bật:** Câu trả lời hôm nay: 1.240; Bị từ chối do thiếu căn cứ: 86; Bị báo sai: 3
- **Khối nội dung (từ trên xuống):** Câu trả lời bị báo
- **Bảng 1:** cột Câu hỏi (đã che), Lý do, Mã quy tắc, Trạng thái (mẫu 2 dòng)
- **Thông báo trên màn hình:** Nhật ký không chứa nội dung hồ sơ cá nhân
- **Nhãn trạng thái/bộ lọc:** Đang rà soát, Chờ
- **Nút hành động:** Mở hàng đợi rà soát

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Mở hàng đợi rà soát | Xem từng câu trả lời bị báo. | — | Mở |
| Ghi nhận lỗi | Đánh dấu sai và liên kết quy tắc. | Quy tắc | Ghi nhận |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Tổng quan quản trị (web)

- **Mã tham chiếu (trong file thiết kế):** `UI-20`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Hệ thống › Tổng quan hệ thống
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-ADM-01; UC-ADM-06; UC-AUD-01
- **Mô tả nghiệp vụ:** Vùng Z0–Z3, tình trạng thành phần, việc cần xử lý, nhật ký kiểm toán rút gọn

- **Chỉ số nổi bật:** Người dùng hoạt động: 12.480; Việc chờ: 12; Cảnh báo bảo mật: 1; Gói luật đang dùng: 3 nước
- **Khối nội dung (từ trên xuống):** Sức khỏe hệ thống → Cần xử lý
- **Bảng 1:** cột Thành phần, Trạng thái, Độ trễ (mẫu 3 dòng)
- **Danh sách:** Sự cố SC-014; Gói luật 2026.12-rc1; Khóa metadata
- **Nhãn trạng thái/bộ lọc:** Tốt, Chậm

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Xem cảnh báo | SC-014: đăng nhập thất bại nhiều lần. | — | Mở sự cố |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Ứng dụng quản trị

- **Mã tham chiếu (trong file thiết kế):** `UI-21`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Hệ thống › Tổng quan hệ thống
- **Nền tảng:** Web + App
- **Use case liên kết:** UC-KNW-04; UC-AUD-01; UC-AUD-03; UC-ADM-03
- **Mô tả nghiệp vụ:** Cảnh báo cần xử lý, duyệt nhanh gói luật (2 người duyệt), nhật ký kiểm toán

- **Khối nội dung (từ trên xuống):** Phê duyệt nhanh → Cảnh báo
- **Thông báo trên màn hình:** Ứng dụng di động cho quản trị: theo dõi và duyệt nhanh
- **Nút hành động:** Duyệt

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Duyệt nhanh | Xác nhận duyệt trên di động. | — | Duyệt |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Vùng dữ liệu

- **Mã tham chiếu (trong file thiết kế):** `N07`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Hệ thống › Vùng dữ liệu

- **Khối nội dung (từ trên xuống):** Vùng tin cậy
- **Bảng 1:** cột Vùng, Dữ liệu, Ai truy cập, Mã hóa (mẫu 4 dòng)
- **Thông báo trên màn hình:** Quản trị viên không đọc được dữ liệu Z0 và Z1
- **Nhãn trạng thái/bộ lọc:** E2EE, Che nhóm nhỏ, Ký số

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Về vùng dữ liệu | Z0 và Z1 mã hóa đầu cuối, quản trị không đọc được. | — | Đã hiểu |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Nhật ký kiểm toán

- **Mã tham chiếu (trong file thiết kế):** `N08`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Hệ thống › Nhật ký kiểm toán

- **Khối nội dung (từ trên xuống):** Sự kiện gần đây
- **Bảng 1:** cột Thời gian, Người thực hiện, Hành động, Đối tượng (mẫu 3 dòng)
- **Thông báo trên màn hình:** Nhật ký không chỉnh sửa được
- **Nhãn trạng thái/bộ lọc:** Tất cả, Quản trị, Tri thức, Bảo mật
- **Nút hành động:** Xuất nhật ký

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Xuất nhật ký | Xuất theo bộ lọc hiện tại. | Định dạng | Xuất |
| Xem chi tiết sự kiện | Có chữ ký và liên kết với sự kiện trước. | — | Đóng |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).

#### Gói luật

- **Mã tham chiếu (trong file thiết kế):** `N09`
- **Vai trò:** Quản trị hệ thống
- **Vị trí menu:** Tri thức và AI › Gói luật

- **Khối nội dung (từ trên xuống):** Gói luật → So sánh 2026.11 và 2026.12-rc1 → Phát hành
- **Bảng 1:** cột Gói, Quốc gia, Quy tắc, Trạng thái, Chữ ký (mẫu 3 dòng)
- **Nhãn trạng thái/bộ lọc:** Đang dùng, Chờ duyệt
- **Nút hành động:** Tạo gói mới

**Hộp thoại mở từ màn này:**

| Hộp thoại | Nội dung | Trường | Nút xác nhận |
|---|---|---|---|
| Tạo gói luật mới | Tạo từ phiên bản đang dùng. | Quốc gia, Phiên bản | Tạo |
| Phát hành gói | Cần 2 người ký. | — | Phát hành |

**Trạng thái cần có khi dựng:** mặc định; đang tải (khung xương); dữ liệu trống (có nút hướng dẫn hành động đầu tiên); lỗi (nói rõ nguyên nhân và cách xử lý, giữ dữ liệu đã nhập); thành công (thông báo ngắn).


## 11. Màn hình theo use case (luồng từng bước)

Mỗi use case được tách thành **các màn riêng, không gộp**: một màn cho mỗi bước của luồng chính, một màn cho mỗi luồng thay thế (A), một màn cho mỗi luồng ngoại lệ/lỗi (E), và một màn hoàn tất. Các màn này chạy được trong bản demo web và app (nhóm menu theo phân hệ). Mã màn có dạng `UC-AAA-nn/sK` (bước K), `/An`, `/En`, `/done`.

**Quy tắc chung cho mọi màn bước:**

- Đầu màn: tên use case, nhãn nhóm chức năng, thanh bước "Bước k / n".
- Thân: câu mô tả bước, các trường nhập thuộc bước đó (nhãn có dấu * nếu bắt buộc, gợi ý quy tắc kiểm tra bên dưới); bước do hệ thống xử lý hiện thanh tiến trình và nói dữ liệu không mất nếu lỗi.
- Cuối: **Quay lại** (trừ bước 1) và **Tiếp tục** (bước cuối là **Hoàn tất**); khối "Tình huống khác" liệt kê mọi luồng thay thế và ngoại lệ để mở.
- Màn lỗi (E): biểu ngữ đỏ nêu lỗi, giữ dữ liệu, nút **Về bước 1** và **Thử lại**. Màn thay thế (A): biểu ngữ vàng, nút **Tiếp tục theo luồng này**.
- Màn hoàn tất: biểu ngữ xanh nêu điều kiện sau (post-condition), kết quả, trạng thái dữ liệu, nút **Làm lại từ đầu** và liên kết tới use case liên quan.

Trường nhập và quy tắc lấy từ đặc tả use case trong BRD; kiểu dữ liệu quyết định dạng ô (văn bản, danh sách chọn, ngày, công tắc).

### 11.1 Người lao động

#### Phân hệ PH01 · Tài khoản, Onboarding & Bối cảnh việc làm

##### UC-AUT-01 · Onboarding & thiết lập hồ sơ ban đầu

- **Mục tiêu:** Khởi tạo hồ sơ người lao động và chọn chế độ dùng (chỉ cục bộ hoặc có tài khoản để chia sẻ).
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Cài đặt ứng dụng/truy cập web; chưa có hồ sơ.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUT-01/s1` | Mở ứng dụng, chọn ngôn ngữ giao diện. | Ngôn ngữ giao diện *, Tên hiển thị *, Tình trạng lưu trú/giấy phép lao động | — |
| `UC-AUT-01/s2` | Chọn nơi làm việc (quốc gia/vùng) và tiền tệ; các trường khác có thể bỏ qua. | Quốc gia xuất phát, Quốc gia nơi làm việc *, Vùng/tỉnh/bang nơi làm việc, Ngành/nhóm việc làm, Đơn vị tiền nơi làm việc *, Đơn vị tiền quê nhà | — |
| `UC-AUT-01/s3` | Hệ thống kiểm tra trạng thái gói tri thức của phạm vi đã chọn và hiển thị độ phủ (đã có / thiếu duyệt / chưa có dữ liệu). | — | — |
| `UC-AUT-01/s4` | User chọn chế độ: chỉ cục bộ hoặc đăng ký tài khoản (UC-AUT-02) để dùng hỗ trợ/chia sẻ. | Giai đoạn hành trình * | — |
| `UC-AUT-01/s5` | Hệ thống tạo hồ sơ, EmploymentContext đầu tiên và chuyển tới UC-SEC-01 (khóa ứng dụng) rồi Tổng quan. | — | — |
| `UC-AUT-01/A1` | Bỏ qua trường tùy chọn → hồ sơ vẫn tạo; các chức năng cần trường đó hiển thị 'chưa đủ dữ liệu'. | — | — |
| `UC-AUT-01/A2` | Người chuẩn bị di cư chưa có nơi làm việc → chọn quốc gia dự kiến, đánh dấu giai đoạn 'Trước khi sang'. | — | — |
| `UC-AUT-01/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-AUT-01/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-AUT-01/done` | Hồ sơ người lao động; EmploymentContext #1. | — | — |

##### UC-AUT-02 · Đăng ký, đăng nhập & quản lý phiên theo role

- **Mục tiêu:** Xác thực người dùng với mức bảo đảm tăng theo role và duy trì phiên an toàn.
- **Số màn:** 11 (bước 5, thay thế 2, ngoại lệ 3, hoàn tất 1)
- **Điều kiện tiên quyết:** Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUT-02/s1` | User chọn đăng ký/đăng nhập; chọn passkey hoặc khóa bảo mật. | Mã tổ chức của tài khoản | — |
| `UC-AUT-02/s2` | Hệ thống xác thực theo OIDC (mã ủy quyền + PKCE), gán role và phạm vi. | — | — |
| `UC-AUT-02/s3` | Với Specialist/Admin: yêu cầu MFA chống phishing, thiết lập phiên ngắn. | Tên hiển thị * | — |
| `UC-AUT-02/s4` | Hệ thống mở workspace theo role (User/Specialist/Admin) trên Web hoặc App. | — | — |
| `UC-AUT-02/s5` | Thao tác nhạy cảm (chia sẻ, xuất, phát hành, quản trị) yêu cầu xác thực lại. | Phương thức xác thực * | — |
| `UC-AUT-02/A1` | User không có email ổn định → dùng phương án khôi phục không phụ thuộc email (đã chốt, xem DEC-02). | — | — |
| `UC-AUT-02/A2` | Người thân đăng nhập bằng tài khoản User qua lời mời (UC-DBT-06). | — | — |
| `UC-AUT-02/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-AUT-02/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-AUT-02/E3` | Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro. | — | — |
| `UC-AUT-02/done` | Phiên đăng nhập; token theo role. | — | — |

##### UC-AUT-03 · Quản lý bối cảnh việc làm (EmploymentContext) theo thời gian

- **Mục tiêu:** Giữ lịch sử bối cảnh việc làm để chọn đúng quy tắc pháp lý theo thời điểm và phục vụ RCN.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Hồ sơ đã tạo (UC-AUT-01).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUT-03/s1` | User chọn 'Thêm/sửa bối cảnh'. | Quốc gia nơi làm việc *, Vùng/tỉnh/bang nơi làm việc | — |
| `UC-AUT-03/s2` | Nhập các trường bối cảnh mới và ngày hiệu lực. | Hạn hiệu lực giấy phép, Ngày hiệu lực bối cảnh *, Ngành/nhóm việc làm | — |
| `UC-AUT-03/s3` | Hệ thống kiểm tra không chồng khoảng hiệu lực và gói tri thức của phạm vi mới. | — | — |
| `UC-AUT-03/s4` | Lưu bối cảnh mới; bối cảnh cũ đóng khoảng hiệu lực. | Tình trạng lưu trú/giấy phép lao động, Giai đoạn hành trình * | — |
| `UC-AUT-03/s5` | Hệ thống đánh dấu các kết quả (PayGuard, Legal Compass, RCN, Salary Twin) phụ thuộc bối cảnh cũ là stale. | — | — |
| `UC-AUT-03/A1` | Sửa nhầm bối cảnh → tạo bản đính chính, không xóa lịch sử. | — | — |
| `UC-AUT-03/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-AUT-03/E2` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-AUT-03/done` | EmploymentContext mới; danh sách kết quả cần tính lại. | — | — |

##### UC-AUT-04 · Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)

- **Mục tiêu:** Cho mọi role thiết lập ngôn ngữ giao diện, ngôn ngữ nơi làm việc, múi giờ và kênh thông báo để kết quả, bản nháp song ngữ và kỳ lương hiển thị đúng ngữ cảnh.
- **Số màn:** 11 (bước 6, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUT-04/s1` | Người dùng mở Cài đặt tài khoản. | Tên hiển thị * | — |
| `UC-AUT-04/s2` | Hệ thống hiển thị giá trị hiện tại của từng trường. | — | — |
| `UC-AUT-04/s3` | Người dùng sửa một hoặc nhiều trường. | — | — |
| `UC-AUT-04/s4` | Hệ thống kiểm tra giá trị theo danh mục (Language Pack, múi giờ). | — | — |
| `UC-AUT-04/s5` | Lưu cục bộ; nếu đổi múi giờ thì đánh dấu stale các kết quả phụ thuộc kỳ/ca. | Múi giờ *, Kênh nhận thông báo | — |
| `UC-AUT-04/s6` | Giao diện đổi ngôn ngữ ngay. | Ngôn ngữ giao diện *, Ngôn ngữ nơi làm việc | — |
| `UC-AUT-04/A1` | Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị nhãn bản dịch chưa được chuyên gia xác nhận. | — | — |
| `UC-AUT-04/A2` | Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ. | — | — |
| `UC-AUT-04/E1` | Kênh Email chọn khi chưa có tài khoản → chặn và giải thích. | — | — |
| `UC-AUT-04/E2` | Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường. | — | — |
| `UC-AUT-04/done` | Hồ sơ cài đặt tài khoản đã cập nhật. | — | — |

#### Phân hệ PH02 · Tổng quan, Thông báo & Hành trình

##### UC-DSH-01 · Xem tổng quan hành trình & việc cần làm

- **Mục tiêu:** Cho user thấy trạng thái quyền lợi hiện tại và việc cần làm tiếp theo trong một màn hình.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có hồ sơ; dữ liệu càng đầy đủ kết quả càng đầy đủ.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DSH-01/s1` | User mở Tổng quan. | — | — |
| `UC-DSH-01/s2` | Hệ thống tổng hợp dữ liệu cục bộ (không gửi ra ngoài). | — | — |
| `UC-DSH-01/s3` | Hiển thị thẻ tiến độ, kỳ lương, giờ làm thêm, thực nhận và danh sách kết quả đối chiếu theo trạng thái. | Trạng thái hạng mục đối chiếu *, Ngày kết thúc kỳ lương *, Tiến độ hồ sơ, Giai đoạn hành trình * | — |
| `UC-DSH-01/s4` | Hiển thị 'Việc nên làm' sinh từ kết quả kiểm tra (bổ sung ảnh chấm công, soạn câu hỏi nhân sự, cập nhật kế hoạch gửi tiền). | Tên việc cần làm *, Hạn việc, Ngày bắt đầu kỳ lương * | — |
| `UC-DSH-01/s5` | User chọn một mục để đi tới màn hình chi tiết. | Vị trí trong chuỗi * | — |
| `UC-DSH-01/A1` | Chưa có dữ liệu → hiển thị trạng thái empty kèm hướng dẫn thêm dữ liệu. | — | — |
| `UC-DSH-01/E1` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-DSH-01/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-DSH-01/done` | Bảng tổng quan, danh sách việc cần làm. | — | — |

##### UC-DSH-02 · Nhận & xử lý thông báo, cảnh báo có lý do

- **Mục tiêu:** Báo cho các role về sự kiện cần chú ý mà không lộ dữ liệu nhạy cảm.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Sự kiện kích hoạt thuộc phạm vi quyền của người nhận.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DSH-02/s1` | Một sự kiện nghiệp vụ xảy ra. | — | — |
| `UC-DSH-02/s2` | Hệ thống tạo thông báo với nội dung trung tính và lý do. | — | — |
| `UC-DSH-02/s3` | Dịch vụ thông báo gửi tới thiết bị/Web của đúng role. | Loại thông báo *, Trạng thái thông báo *, Lý do hiển thị * | — |
| `UC-DSH-02/s4` | Người nhận mở thông báo, hệ thống điều hướng tới màn hình xử lý. | — | — |
| `UC-DSH-02/s5` | Người nhận đánh dấu đã xử lý hoặc bỏ qua. | — | — |
| `UC-DSH-02/A1` | Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng. | — | — |
| `UC-DSH-02/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-DSH-02/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-DSH-02/done` | Thông báo, huy hiệu. | — | — |

##### UC-DSH-03 · Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu

- **Mục tiêu:** Cho người dùng biết hệ thống đang ngoại tuyến hay trực tuyến, dữ liệu đã đồng bộ chưa, và vì sao một kết quả đang ở trạng thái Chưa đủ dữ liệu, Stale hoặc Hết hạn quyền.
- **Số màn:** 8 (bước 4, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Ứng dụng đang chạy.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DSH-03/s1` | Hệ thống theo dõi kết nối và hàng đợi. | — | — |
| `UC-DSH-03/s2` | Hiển thị dải trạng thái ở đầu màn hình. | Trạng thái kết nối * | — |
| `UC-DSH-03/s3` | Người dùng mở chi tiết để xem thao tác chờ và lý do của nhãn trạng thái. | Số thao tác chờ đồng bộ *, Nhãn trạng thái dữ liệu * | — |
| `UC-DSH-03/s4` | Khi có mạng lại, hệ thống đồng bộ theo thứ tự và cập nhật nhãn. | Thời điểm đồng bộ gần nhất | — |
| `UC-DSH-03/A1` | Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện trạng thái cục bộ. | — | — |
| `UC-DSH-03/E1` | Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ. | — | — |
| `UC-DSH-03/E2` | Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu. | — | — |
| `UC-DSH-03/done` | Dải trạng thái và chi tiết hàng chờ. | — | — |

#### Phân hệ PH03 · Contract DNA

##### UC-CON-01 · Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị

- **Mục tiêu:** Biến hợp đồng ngoại ngữ thành dữ liệu điều khoản có nguồn mà vẫn giữ bản gốc.
- **Số màn:** 11 (bước 5, thay thế 2, ngoại lệ 3, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-CON-01/s1` | User chọn 'Tải hợp đồng' (Web: nhập tệp; App: chụp). | Mã hợp đồng *, Tệp hợp đồng (ảnh/PDF) *, Số phiên bản hợp đồng/phụ lục *, Thời hạn hợp đồng *, Bên ký (bên sử dụng lao động) *, Đơn vị lương và mức lương *, Kỳ chốt công & ngày trả lương * | — |
| `UC-CON-01/s2` | Hệ thống lưu bản gốc, tính mã băm và ghi vào Evidence Log. | — | — |
| `UC-CON-01/s3` | OCR + trích xuất điều khoản trên máy, gắn trang/dòng nguồn. | Điều khoản tăng ca (giờ tối đa, hệ số), Điều khoản khấu trừ, Điều khoản nghỉ phép, Điều khoản chấm dứt/thông báo trước, Điều khoản phí/giữ giấy tờ, Nguồn điều khoản (trang, dòng) *, Trạng thái xác nhận điều khoản * | — |
| `UC-CON-01/s4` | Hệ thống phân loại từng điều khoản: Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. | — | — |
| `UC-CON-01/s5` | Hiển thị bảng điều khoản và số liệu tổng (đã chốt, xem DEC-09). | — | — |
| `UC-CON-01/A1` | Điều khoản không tìm thấy (ví dụ phí môi giới) → trạng thái 'Chưa đủ dữ liệu', không điểm tổng. | — | — |
| `UC-CON-01/A2` | Điều khoản giữ giấy tờ → gắn cờ cần rà soát (UC-LEG-01). | — | — |
| `UC-CON-01/E1` | Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay. | — | — |
| `UC-CON-01/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-CON-01/E3` | Tệp độc hại/vượt tài nguyên → từ chối phân tích, báo lỗi, không thực thi nội dung nhúng. | — | — |
| `UC-CON-01/done` | Bảng điều khoản; bản gốc bất biến. | — | — |

##### UC-CON-02 · Xác nhận/sửa trường điều khoản và đối chiếu bản gốc

- **Mục tiêu:** Bảo đảm mọi trường tiền/thời gian/điều kiện đều được user xác nhận trước khi đi vào phép tính.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Hợp đồng đã trích (UC-CON-01).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-CON-02/s1` | User chọn điều khoản trong bảng. | Trạng thái xác nhận điều khoản *, Nguồn điều khoản (trang, dòng) *, Điều khoản tăng ca (giờ tối đa, hệ số), Điều khoản khấu trừ, Bản dịch song ngữ | — |
| `UC-CON-02/s2` | Hệ thống hiển thị bản gốc trang/dòng và bản dịch hỗ trợ. | — | — |
| `UC-CON-02/s3` | User bấm Xác nhận hoặc Sửa giá trị. | Đơn vị lương và mức lương * | — |
| `UC-CON-02/s4` | Hệ thống cập nhật trạng thái và đánh dấu kết quả phụ thuộc là stale. | — | — |
| `UC-CON-02/s5` | Cập nhật số liệu tổng quan (đã xác nhận/cần xác nhận). | — | — |
| `UC-CON-02/A1` | User không đồng ý với bản dịch → chỉ dựa vào bản gốc; bản dịch chưa được chuyên gia xác nhận có nhãn riêng. | — | — |
| `UC-CON-02/E1` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-CON-02/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-CON-02/done` | Điều khoản đã xác nhận. | — | — |

##### UC-CON-03 · So sánh phiên bản hợp đồng/phụ lục theo điều khoản

- **Mục tiêu:** Phát hiện nội dung thêm/bỏ/đổi giữa các bản cam kết và tác động tới quyền lợi.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có ít nhất hai phiên bản hợp đồng.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-CON-03/s1` | User chọn hai phiên bản để so sánh. | Số phiên bản hợp đồng/phụ lục *, Loại thay đổi giữa hai phiên bản *, Nguồn điều khoản (trang, dòng) * | — |
| `UC-CON-03/s2` | Hệ thống ghép điều khoản theo thực thể. | — | — |
| `UC-CON-03/s3` | Phân loại thay đổi và đối chiếu quy tắc hiệu lực theo thời điểm. | — | — |
| `UC-CON-03/s4` | Hiển thị danh sách thay đổi kèm kỳ/khoản bị ảnh hưởng. | — | — |
| `UC-CON-03/s5` | User có thể chuyển thay đổi vào Case Pack hoặc hỏi Rights Agent. | — | — |
| `UC-CON-03/A1` | Điều khoản không ghép được → nhãn 'Chưa ghép được', để user chọn thủ công. | — | — |
| `UC-CON-03/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-CON-03/E2` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-CON-03/done` | Danh sách thay đổi điều khoản. | — | — |

##### UC-CON-04 · So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng)

- **Mục tiêu:** Giúp user hiểu điều kiện và điểm cần làm rõ trước khi ký.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có dự thảo hợp đồng/lời đề nghị.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-CON-04/s1` | User tải dự thảo. | Tệp hợp đồng (ảnh/PDF) *, Đơn vị lương và mức lương * | — |
| `UC-CON-04/s2` | Hệ thống trích điều khoản (UC-CON-01). | — | — |
| `UC-CON-04/s3` | So sánh với quy tắc và với phương án khác. | — | — |
| `UC-CON-04/s4` | Hiển thị điểm cần làm rõ trước khi ký, không kết luận hợp pháp/vô hiệu. | Điều khoản phí/giữ giấy tờ | — |
| `UC-CON-04/s5` | User lưu hoặc đưa sang Salary Twin. | Quốc gia của lời đề nghị việc làm | — |
| `UC-CON-04/A1` | Dự thảo thiếu điều khoản quan trọng → liệt kê 'Chưa đủ dữ liệu'. | — | — |
| `UC-CON-04/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-CON-04/E2` | Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay. | — | — |
| `UC-CON-04/done` | Báo cáo so sánh trước ký. | — | — |

#### Phân hệ PH04 · Work Log

##### UC-LOG-01 · Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)

- **Mục tiêu:** Lưu sự kiện lao động có nguồn và mức xác nhận để làm đầu vào đối chiếu lương.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có hồ sơ và kỳ lương xác định.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-LOG-01/s1` | User bấm 'Thêm giờ'. | Mã sự kiện làm việc * | — |
| `UC-LOG-01/s2` | Nhập ngày, giờ bắt đầu–kết thúc, loại sự kiện. | Loại sự kiện *, Thời điểm bắt đầu *, Thời điểm kết thúc *, Múi giờ IANA * | — |
| `UC-LOG-01/s3` | Hệ thống chuẩn hóa múi giờ, tính thời lượng và kiểm tra trùng/bất hợp lý. | — | — |
| `UC-LOG-01/s4` | Lưu sự kiện với mức nguồn; hiển thị trên lịch. | Mức nguồn *, Thời lượng (giờ) | — |
| `UC-LOG-01/s5` | Cập nhật tổng giờ kỳ và đánh dấu kết quả đối chiếu liên quan (nếu có) là stale. | Ghi chú sự kiện | — |
| `UC-LOG-01/A1` | Ghi ngoại tuyến → lưu cục bộ, không cần mạng. | — | — |
| `UC-LOG-01/A2` | Ca qua nửa đêm → tự cắt theo kỳ nửa mở. | — | — |
| `UC-LOG-01/E1` | Ca trùng hoặc khoảng thời gian bất hợp lý → cảnh báo, user xác nhận lại. | — | — |
| `UC-LOG-01/E2` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-LOG-01/done` | Sự kiện làm việc. | — | — |

##### UC-LOG-02 · Đính kèm bằng chứng cho sự kiện giờ làm

- **Mục tiêu:** Gắn ảnh bảng chấm công/tin nhắn quản lý làm căn cứ cho giờ làm.
- **Số màn:** 11 (bước 5, thay thế 3, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-LOG-02/s1` | Từ màn hình ghi nhận, chọn 'Chụp bảng chấm công' hoặc 'Dán tin nhắn'. | Bằng chứng đính kèm (ảnh bảng chấm công/tin nhắn), Tệp chứng cứ * | — |
| `UC-LOG-02/s2` | Hệ thống lưu tệp, chuẩn hóa nội dung, tính mã băm. | — | — |
| `UC-LOG-02/s3` | Ghi vào chuỗi mã băm Evidence Log. | Mã băm nội dung * | — |
| `UC-LOG-02/s4` | Liên kết với sự kiện; cập nhật mức nguồn. | Mức nguồn * | — |
| `UC-LOG-02/s5` | Hiển thị số giờ có bằng chứng kèm (ví dụ 18/24 giờ – minh họa). | — | — |
| `UC-LOG-02/A1` | Tin nhắn dán không có ngày → hệ thống yêu cầu user bổ sung ngày trước khi lưu. | — | — |
| `UC-LOG-02/A2` | Một bằng chứng dùng cho nhiều sự kiện → user chọn nhiều ngày để liên kết. | — | — |
| `UC-LOG-02/A3` | User bỏ qua bằng chứng → sự kiện giữ mức nguồn "tự khai". | — | — |
| `UC-LOG-02/E1` | Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay. | — | — |
| `UC-LOG-02/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-LOG-02/done` | Mục chứng cứ đã liên kết với sự kiện; tỷ lệ giờ có bằng chứng của kỳ. | — | — |

##### UC-LOG-03 · Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo

- **Mục tiêu:** Cho user thấy phân bố giờ làm và chênh với phiếu lương.
- **Số màn:** 10 (bước 5, thay thế 3, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-LOG-03/s1` | User mở Nhật ký giờ làm. | Ngày bắt đầu kỳ lương * | — |
| `UC-LOG-03/s2` | Chọn chế độ Tháng hoặc Kỳ lương. | Ngày kết thúc kỳ lương * | — |
| `UC-LOG-03/s3` | Hệ thống tổng hợp giờ theo ngày/tuần/kỳ (kỳ nửa mở). | — | — |
| `UC-LOG-03/s4` | Hiển thị chênh so với phiếu lương nếu đã nhập phiếu. | Thời lượng (giờ) | — |
| `UC-LOG-03/s5` | User chọn một ngày để xem/sửa sự kiện. | Mức nguồn * | — |
| `UC-LOG-03/A1` | Giờ ngoài kỳ → đẩy sang kỳ kế tiếp và đánh dấu. | — | — |
| `UC-LOG-03/A2` | Chưa nhập phiếu lương → chỉ hiển thị tổng giờ, không hiển thị chênh lệch. | — | — |
| `UC-LOG-03/A3` | Có ngày thiếu dữ liệu → hiển thị "Chưa đủ dữ liệu", không coi là 0 giờ. | — | — |
| `UC-LOG-03/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-LOG-03/done` | Lịch giờ làm; tổng hợp ngày/tuần/kỳ; cảnh báo chênh so với phiếu lương. | — | — |

##### UC-LOG-04 · Hiệu chỉnh sự kiện sau khi khóa kỳ

- **Mục tiêu:** Sửa dữ liệu giờ làm mà không viết lại lịch sử.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Kỳ đã khóa.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-LOG-04/s1` | User chọn sự kiện trong kỳ đã khóa. | Trạng thái khóa kỳ * | — |
| `UC-LOG-04/s2` | Hệ thống yêu cầu nhập lý do hiệu chỉnh. | — | — |
| `UC-LOG-04/s3` | Tạo sự kiện hiệu chỉnh mới (không sửa bản cũ). | Lý do hiệu chỉnh *, Thời điểm bắt đầu * | — |
| `UC-LOG-04/s4` | Kỳ chuyển 'Cần tính lại'; kết quả cũ đánh dấu stale và giữ nguyên. | Thời điểm kết thúc * | — |
| `UC-LOG-04/s5` | User chạy lại đối chiếu (UC-PAY-04). | — | — |
| `UC-LOG-04/A1` | User hủy hiệu chỉnh → không thay đổi. | — | — |
| `UC-LOG-04/E1` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-LOG-04/done` | Sự kiện hiệu chỉnh. | — | — |

#### Phân hệ PH05 · PayGuard AI

##### UC-PAY-01 · Nhập phiếu lương và trích xuất thành phần

- **Mục tiêu:** Đưa phiếu lương vào hệ thống dưới dạng các thành phần có thể đối chiếu.
- **Số màn:** 11 (bước 5, thay thế 3, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã chọn kỳ lương; Local Core đã sẵn sàng OCR.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-PAY-01/s1` | User chọn 'Tải phiếu lương'. | Ảnh/PDF phiếu lương *, Kỳ lương của phiếu *, Lương cơ bản *, Tiền làm thêm, Phụ cấp | — |
| `UC-PAY-01/s2` | Hệ thống OCR cục bộ và trích thành phần. | — | — |
| `UC-PAY-01/s3` | User xác nhận hoặc sửa từng thành phần. | Thưởng, Thuế và bảo hiểm | — |
| `UC-PAY-01/s4` | Kiểm khép kín số học (gộp − khấu trừ = thực nhận). | Khoản khấu trừ, Thực nhận ghi trên phiếu *, Số tiền thực nhận (đã nhận) | — |
| `UC-PAY-01/s5` | Lưu phiếu; ghi vào Evidence Log; chuyển sang đối chiếu. | Tổng lương gộp *, Ngày thanh toán * | — |
| `UC-PAY-01/A1` | Nhiều khoản thanh toán trong kỳ → nhập nhiều khoản và cộng theo loại. | — | — |
| `UC-PAY-01/A2` | OCR sai → user sửa từng thành phần thủ công. | — | — |
| `UC-PAY-01/A3` | Phiếu bằng ngôn ngữ khác → OCR theo ngôn ngữ đã chọn, thành phần nào không nhận diện được để trống và đánh dấu. | — | — |
| `UC-PAY-01/E1` | Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay. | — | — |
| `UC-PAY-01/E2` | Số học không khép kín → báo lỗi trích xuất để user sửa. | — | — |
| `UC-PAY-01/done` | Phiếu lương có cấu trúc (gộp, khấu trừ, thực nhận); mục trong Evidence Log. | — | — |

##### UC-PAY-02 · Đối chiếu bốn nguồn theo kỳ lương

- **Mục tiêu:** Phát hiện chênh lệch có căn cứ giữa hợp đồng, giờ làm, phiếu lương, tiền thực nhận.
- **Số màn:** 10 (bước 5, thay thế 1, ngoại lệ 3, hoàn tất 1)
- **Điều kiện tiên quyết:** Có hợp đồng đã xác nhận, giờ làm kỳ và phiếu lương.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-PAY-02/s1` | User chọn kỳ lương. | Trạng thái hạng mục đối chiếu *, Giả thuyết nguyên nhân, Mã băm lần chạy đối chiếu * | — |
| `UC-PAY-02/s2` | Hệ thống chạy tám bước đối chiếu. | — | — |
| `UC-PAY-02/s3` | Hiển thị bảng từng dòng: tính từ bằng chứng / trên phiếu / chênh lệch / nhãn. | Chênh lệch quan sát | — |
| `UC-PAY-02/s4` | Hiển thị 'Mệnh đề đã kiểm', bước tiếp theo và câu hỏi gợi ý. | — | — |
| `UC-PAY-02/s5` | Ghi kết quả với mã băm đầu vào, phiên bản gói và bộ tính. | Ngày bắt đầu kỳ lương *, Ngày kết thúc kỳ lương * | — |
| `UC-PAY-02/A1` | Input đổi → tạo lần chạy mới, giữ lần cũ. | — | — |
| `UC-PAY-02/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-PAY-02/E2` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-PAY-02/E3` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-PAY-02/done` | Bảng đối chiếu. | — | — |

##### UC-PAY-03 · Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu

- **Mục tiêu:** Chuyển chênh lệch thành hành động an toàn, không kết luận vi phạm.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có hạng mục 'Lệch cần làm rõ'.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-PAY-03/s1` | User mở kết quả có lệch. | — | — |
| `UC-PAY-03/s2` | Hệ thống sinh nháp từ mẫu. | — | — |
| `UC-PAY-03/s3` | User chỉnh sửa nếu muốn. | Nội dung câu hỏi nháp, Trạng thái hạng mục đối chiếu * | — |
| `UC-PAY-03/s4` | User chọn Sao chép hoặc Gửi bản nháp (qua UC-AGT-02/UC-SHR-01). | Xác nhận hành động (gửi/chia sẻ/xóa) * | — |
| `UC-PAY-03/s5` | Hệ thống ghi nhật ký. | — | — |
| `UC-PAY-03/A1` | User không gửi → lưu nháp trong hồ sơ. | — | — |
| `UC-PAY-03/A2` | Chọn ngôn ngữ khác → hệ thống sinh lại bản nháp song ngữ. | — | — |
| `UC-PAY-03/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-PAY-03/E2` | Hạng mục thiếu dữ liệu → nháp chỉ nêu câu hỏi xin bổ sung, không khẳng định bị thiếu lương. | — | — |
| `UC-PAY-03/done` | Bản nháp câu hỏi giải trình (song ngữ) và danh sách bước tiếp theo. | — | — |

##### UC-PAY-04 · Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi

- **Mục tiêu:** Bảo đảm kết quả tái lập được và lịch sử không bị viết lại.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có kết quả đối chiếu.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-PAY-04/s1` | Hệ thống phát hiện đầu vào đổi. | — | — |
| `UC-PAY-04/s2` | Đánh dấu kết quả liên quan stale. | — | — |
| `UC-PAY-04/s3` | Thông báo user. | — | — |
| `UC-PAY-04/s4` | User chạy lại; hệ thống tạo lần chạy mới. | Mã băm lần chạy đối chiếu *, Trạng thái khóa kỳ *, Trạng thái nhận định * | — |
| `UC-PAY-04/s5` | Bản cũ vẫn xem được. | — | — |
| `UC-PAY-04/A1` | User bỏ qua → giữ stale. | — | — |
| `UC-PAY-04/E1` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-PAY-04/done` | Lần chạy mới. | — | — |

#### Phân hệ PH06 · GuardProof – Kiểm chứng nhận định

##### UC-GRD-01 · Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')

- **Mục tiêu:** Cho phép user và chuyên viên kiểm tra lại mọi nhận định.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-GRD-01/s1` | Chọn 'Vì sao?'. | Mã nhận định *, Trạng thái nhận định *, Tham chiếu chứng cứ * | — |
| `UC-GRD-01/s2` | Hệ thống hiển thị nguồn, quy tắc, phép tính, dữ liệu thiếu và giới hạn. | — | — |
| `UC-GRD-01/s3` | Cho phép mở từng căn cứ. | — | — |
| `UC-GRD-01/s4` | Hiển thị mức kiểm chứng đã đạt. | Quy tắc và phiên bản được dẫn, Mã băm dấu vết phép tính *, Dữ liệu thiếu và giới hạn * | — |
| `UC-GRD-01/s5` | Có thể đưa vào Case Pack. | — | — |
| `UC-GRD-01/A1` | Không tái lập được → hiển thị mức kiểm chứng từng phần. | — | — |
| `UC-GRD-01/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-GRD-01/E2` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-GRD-01/done` | Gói căn cứ: nguồn, quy tắc, phép tính, dữ liệu thiếu, giới hạn, mức kiểm chứng. | — | — |

#### Phân hệ PH07 · Evidence Vault & Case Pack

##### UC-EVI-01 · Thêm chứng cứ vào kho và ghi vào chuỗi mã băm

- **Mục tiêu:** Lưu tài liệu/sự kiện có nguồn gốc kiểm chứng được.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có hồ sơ.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-EVI-01/s1` | User bấm 'Thêm bằng chứng'. | Mã mục chứng cứ *, Loại chứng cứ * | — |
| `UC-EVI-01/s2` | Chọn loại, tệp, ngày. | Tệp chứng cứ *, Ngày của chứng cứ * | — |
| `UC-EVI-01/s3` | Hệ thống mã hóa, chuẩn hóa, tính mã băm. | — | — |
| `UC-EVI-01/s4` | Nối vào chuỗi và ký điểm kiểm. | Chữ ký điểm kiểm *, Mã băm nội dung * | — |
| `UC-EVI-01/s5` | Hiển thị mục mới 'Trong chuỗi'. | Vị trí trong chuỗi * | — |
| `UC-EVI-01/A1` | Thêm từ các module khác (hợp đồng, phiếu lương) → tự động. | — | — |
| `UC-EVI-01/E1` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-EVI-01/E2` | Tệp độc hại → từ chối. | — | — |
| `UC-EVI-01/done` | Mục chứng cứ; điểm kiểm mới. | — | — |

##### UC-EVI-02 · Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi

- **Mục tiêu:** Chứng minh dữ liệu không bị thay đổi sau khi lập mốc.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có ít nhất một mục chứng cứ trong Evidence Log.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-EVI-02/s1` | User mở Kho bằng chứng. | Vị trí trong chuỗi * | — |
| `UC-EVI-02/s2` | Hệ thống hiển thị danh sách và chuỗi mã băm. | — | — |
| `UC-EVI-02/s3` | User bấm Kiểm chứng. | Chữ ký điểm kiểm *, Mã băm nội dung * | — |
| `UC-EVI-02/s4` | Hệ thống tính lại và so với điểm kiểm đã ký. | — | — |
| `UC-EVI-02/s5` | Hiển thị Toàn vẹn / Đứt chuỗi. | Dấu thời gian ngoài (tùy chọn) | — |
| `UC-EVI-02/A1` | Chọn bật dấu thời gian ngoài → gửi mã băm (không gửi nội dung) qua Z1 tới dịch vụ dấu thời gian. | — | — |
| `UC-EVI-02/A2` | Lọc theo loại chứng cứ/kỳ lương. | — | — |
| `UC-EVI-02/E1` | Đứt chuỗi → cảnh báo, nêu mục bị thay đổi. | — | — |
| `UC-EVI-02/done` | Báo cáo toàn vẹn chuỗi; danh sách mục chứng cứ theo thời gian. | — | — |

##### UC-EVI-03 · Lập và xuất Case Pack (gói chứng cứ có chọn lọc)

- **Mục tiêu:** Chuẩn bị hồ sơ song ngữ có căn cứ để chia sẻ hoặc xuất, tiết lộ chọn lọc.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có nhận định hoặc chứng cứ cần đóng gói.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-EVI-03/s1` | User bấm 'Xuất gói'. | — | — |
| `UC-EVI-03/s2` | Bật/tắt từng mục để chia sẻ. | — | — |
| `UC-EVI-03/s3` | Hệ thống tạo bản xem trước đã che. | — | — |
| `UC-EVI-03/s4` | User xác nhận → xuất hoặc chuyển UC-SHR-01. | Mã Case Pack *, Mục được chọn vào gói * | — |
| `UC-EVI-03/s5` | Ghi nhật ký tại Z1. | Cam kết mã băm theo trường *, Ngôn ngữ Case Pack * | — |
| `UC-EVI-03/A1` | Thiếu dữ liệu để chạy lại → người nhận chỉ xác minh phần đủ căn cứ, phần còn lại nhãn "Chưa đủ dữ liệu". | — | — |
| `UC-EVI-03/A2` | User chỉ xuất tệp cục bộ, không chia sẻ → ghi nhật ký xuất, không qua Z1. | — | — |
| `UC-EVI-03/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-EVI-03/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-EVI-03/done` | Case Pack (tệp hoặc gói chuẩn bị chia sẻ) kèm cam kết mã băm. | — | — |

##### UC-EVI-04 · Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ)

- **Mục tiêu:** Sửa sai sót mà vẫn giữ lịch sử nguyên vẹn.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có mục chứng cứ cần đính chính.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-EVI-04/s1` | Chọn mục. | Tệp chứng cứ * | — |
| `UC-EVI-04/s2` | Chọn 'Đính chính'. | Mục được đính chính | — |
| `UC-EVI-04/s3` | Nhập nội dung/lý do. | Lý do hiệu chỉnh * | — |
| `UC-EVI-04/s4` | Tạo mục mới nối chuỗi. | — | — |
| `UC-EVI-04/s5` | Hiển thị liên kết gốc–đính chính. | — | — |
| `UC-EVI-04/A1` | User muốn xóa hẳn dữ liệu → chuyển UC-SEC-04 (đã chốt, xem DEC-26). | — | — |
| `UC-EVI-04/A2` | Đính chính nhiều mục → tạo từng bản ghi bổ sung riêng. | — | — |
| `UC-EVI-04/E1` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-EVI-04/E2` | Mục gốc đã nằm trong Case Pack đang chia sẻ → cảnh báo bản chia sẻ cũ chưa có đính chính. | — | — |
| `UC-EVI-04/done` | Bản ghi đính chính nối chuỗi, liên kết với bản gốc. | — | — |

#### Phân hệ PH08 · Chia sẻ & Đồng ý (Consent)

##### UC-SHR-01 · Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)

- **Mục tiêu:** Gửi nội dung riêng ra khỏi thiết bị chỉ khi user đồng ý, người nhận được xác minh.
- **Số màn:** 12 (bước 5, thay thế 3, ngoại lệ 3, hoàn tất 1)
- **Điều kiện tiên quyết:** Có Case Pack; tổ chức đã xác minh.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SHR-01/s1` | Chọn 'Chọn gói chia sẻ'. | Mã grant *, Mục đích chia sẻ * | — |
| `UC-SHR-01/s2` | Chọn người nhận và phạm vi. | Người nhận (chuyên viên/tổ chức/người thân) *, Hạn truy cập *, Phạm vi chia sẻ (danh sách trường) * | — |
| `UC-SHR-01/s3` | Xem trước bản đã che. | — | — |
| `UC-SHR-01/s4` | Đối chiếu mã khóa người nhận. | Mã so khớp khóa người nhận * | — |
| `UC-SHR-01/s5` | Xác nhận → mã hóa và gửi. | Trạng thái grant * | — |
| `UC-SHR-01/A1` | Rủi ro cao → đối chiếu mã khóa người nhận qua kênh khác. | — | — |
| `UC-SHR-01/A2` | User chọn thời hạn khác mặc định → hệ thống cảnh báo nếu vượt mức tối đa. | — | — |
| `UC-SHR-01/A3` | Gửi lại cho người nhận khác → tạo grant mới, không dùng lại grant cũ. | — | — |
| `UC-SHR-01/E1` | Khóa người nhận bị đổi bất ngờ → chặn gửi. | — | — |
| `UC-SHR-01/E2` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-SHR-01/E3` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SHR-01/done` | Grant (phạm vi, hạn); bản mã gửi qua Cổng đồng ý; mục nhật ký Cổng. | — | — |

##### UC-SHR-02 · Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra

- **Mục tiêu:** Cho user kiểm soát quyền đã cấp.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có ít nhất một grant đang hoạt động hoặc đã hết hạn.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SHR-02/s1` | Mở Bảo mật và chia sẻ. | — | — |
| `UC-SHR-02/s2` | Xem nhật ký. | Trạng thái grant * | — |
| `UC-SHR-02/s3` | Chọn grant → Thu hồi hoặc Gia hạn. | Kết quả gửi * | — |
| `UC-SHR-02/s4` | Máy chủ cập nhật. | — | — |
| `UC-SHR-02/s5` | Ghi nhật ký. | Hạn truy cập * | — |
| `UC-SHR-02/A1` | Gia hạn cần user đồng ý lại và xem lại phạm vi. | — | — |
| `UC-SHR-02/A2` | Thu hồi hàng loạt → thu hồi tất cả grant của một người nhận. | — | — |
| `UC-SHR-02/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-SHR-02/E2` | Thu hồi khi mất mạng → hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là đã thu hồi cho đến khi máy chủ xác nhận. | — | — |
| `UC-SHR-02/done` | Grant cập nhật; nhật ký Cổng gửi ra. | — | — |

#### Phân hệ PH09 · Legal Compass

##### UC-LEG-01 · Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm

- **Mục tiêu:** Cho user biết quyền/nghĩa vụ nào có thể áp dụng cho mình, với điều kiện, ngoại lệ và nguồn.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có bối cảnh; Law Pack của phạm vi (nếu có).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-LEG-01/s1` | User nhập câu hỏi (ví dụ khấu trừ ký túc xá). | Thời điểm phát sinh sự kiện, Nhãn pháp lý *, Nguyên văn và nguồn chính thức * | — |
| `UC-LEG-01/s2` | Hệ thống xác định phạm vi và phiên bản quy tắc hiệu lực theo thời điểm. | — | — |
| `UC-LEG-01/s3` | Trả kết quả theo quy tắc kèm nhãn, nguồn và điều kiện. | — | — |
| `UC-LEG-01/s4` | Hiển thị thứ tự ưu tiên và dòng thời gian hai chiều. | Thứ tự ưu tiên áp dụng * | — |
| `UC-LEG-01/s5` | Ghi mỗi lần tra cứu vào nhật ký bằng chứng; có thể hỏi tiếp Rights Agent. | Câu hỏi tra cứu *, Phiên bản Law Pack đã cài *, Trạng thái phạm vi gói * | — |
| `UC-LEG-01/A1` | Thiếu dữ liệu loại hợp đồng → nhãn 'Chưa rõ', nêu dữ liệu cần bổ sung. | — | — |
| `UC-LEG-01/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-LEG-01/E2` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-LEG-01/done` | Danh sách kết quả theo quy tắc. | — | — |

##### UC-LEG-02 · Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ

- **Mục tiêu:** Bảo đảm user dùng gói tri thức đã ký, đúng phiên bản.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có kết nối mạng.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-LEG-02/s1` | Ứng dụng kiểm tra metadata registry. | — | — |
| `UC-LEG-02/s2` | Tải gói mới và xác minh chữ ký/hạn. | Trạng thái phạm vi gói * | — |
| `UC-LEG-02/s3` | Cài và chuyển phiên bản; gói cũ lưu trữ. | Phiên bản Law Pack đã cài *, Chữ ký phát hành * | — |
| `UC-LEG-02/s4` | Đánh dấu kết quả phụ thuộc là stale. | — | — |
| `UC-LEG-02/s5` | Thông báo user. | — | — |
| `UC-LEG-02/A1` | Tải gói không đủ dung lượng → hoãn và nhắc lại. | — | — |
| `UC-LEG-02/A2` | User đổi phạm vi → kiểm tra gói của phạm vi mới. | — | — |
| `UC-LEG-02/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-LEG-02/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-LEG-02/done` | Phiên bản Law Pack đã cài; báo cáo độ phủ phạm vi; danh sách kết quả bị stale. | — | — |

##### UC-LEG-03 · Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi

- **Mục tiêu:** Cho user biết quyền/nghĩa vụ nào bị ảnh hưởng mà không viết lại lịch sử.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã cài Law Pack mới.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-LEG-03/s1` | Hệ thống so sánh phiên bản. | — | — |
| `UC-LEG-03/s2` | Xác định nhận định bị ảnh hưởng. | Trạng thái nhận định * | — |
| `UC-LEG-03/s3` | Gắn nhãn thay đổi. | — | — |
| `UC-LEG-03/s4` | Gửi thông báo. | Phiên bản Law Pack đã cài * | — |
| `UC-LEG-03/s5` | User xem chi tiết và có thể hỏi Rights Agent. | — | — |
| `UC-LEG-03/A1` | Không ảnh hưởng → thông báo "không đổi". | — | — |
| `UC-LEG-03/A2` | Một phần bị ảnh hưởng → hiển thị phần đổi và đề nghị tính lại. | — | — |
| `UC-LEG-03/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-LEG-03/E2` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-LEG-03/done` | Danh sách nhận định bị ảnh hưởng, nhãn thay đổi, đề nghị hành động. | — | — |

#### Phân hệ PH10 · Rights Agent

##### UC-AGT-01 · Hỏi đáp có kiểm chứng với Rights Agent

- **Mục tiêu:** Hỗ trợ user hiểu hợp đồng, lương, quyền bằng câu trả lời có nguồn và biết lúc nào phải dừng.
- **Số màn:** 10 (bước 5, thay thế 1, ngoại lệ 3, hoàn tất 1)
- **Điều kiện tiên quyết:** Có dữ liệu liên quan.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AGT-01/s1` | User nhập câu hỏi. | Chế độ trả lời *, Mệnh đề đã kiểm *, Trạng thái nhận định * | — |
| `UC-AGT-01/s2` | Agent chọn quy trình có kiểm soát (hiểu hợp đồng/kiểm kỳ lương/tra cứu quyền/xác định chứng cứ thiếu). | — | — |
| `UC-AGT-01/s3` | Công cụ tính và GuardProof kiểm chứng. | — | — |
| `UC-AGT-01/s4` | Agent diễn đạt bằng mẫu đã duyệt và nêu mệnh đề đã kiểm. | — | — |
| `UC-AGT-01/s5` | Nếu thiếu dữ liệu: hỏi đúng thông tin cần và đề nghị chuyển chuyên viên. | Tin nhắn người dùng * | — |
| `UC-AGT-01/A1` | Giọng nói không nhận dạng được → nhập tay. | — | — |
| `UC-AGT-01/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-AGT-01/E2` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-AGT-01/E3` | Tài liệu chứa chỉ dẫn độc hại → bỏ qua chỉ dẫn (chống chèn lệnh). | — | — |
| `UC-AGT-01/done` | Câu trả lời + mệnh đề đã kiểm. | — | — |

##### UC-AGT-02 · Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động

- **Mục tiêu:** Giúp user chuẩn bị yêu cầu giải trình, thư liên hệ mà vẫn kiểm soát.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AGT-02/s1` | Chọn 'Soạn nháp'. | Nội dung câu hỏi nháp | — |
| `UC-AGT-02/s2` | Agent sinh nháp song ngữ. | — | — |
| `UC-AGT-02/s3` | User sửa. | — | — |
| `UC-AGT-02/s4` | User xác nhận hành động. | Xác nhận hành động (gửi/chia sẻ/xóa) * | — |
| `UC-AGT-02/s5` | Thực hiện (sao chép/gửi qua UC-SHR-01/UC-SUP-01). | — | — |
| `UC-AGT-02/A1` | User hủy → lưu nháp. | — | — |
| `UC-AGT-02/A2` | User chỉ sao chép → không ghi nhận gửi. | — | — |
| `UC-AGT-02/E1` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-AGT-02/E2` | Văn bản chứa khẳng định chưa được kiểm chứng → Agent loại hoặc gắn nhãn "chưa kiểm chứng" trước khi cho phép gửi. | — | — |
| `UC-AGT-02/done` | Bản nháp song ngữ; hành động user đã xác nhận. | — | — |

##### UC-AGT-03 · Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn

- **Mục tiêu:** Ưu tiên an toàn của user, không thúc đẩy đối đầu.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Cuộc hội thoại chứa dấu hiệu ép buộc, đe dọa hoặc trả đũa; đã có danh bạ kênh hỗ trợ đã xác minh (UC-ADM-07).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AGT-03/s1` | Agent nhận diện dấu hiệu. | — | — |
| `UC-AGT-03/s2` | Hiển thị thông điệp an toàn. | — | — |
| `UC-AGT-03/s3` | Đưa kênh hỗ trợ đã xác minh. | Kênh hỗ trợ đã xác minh (danh bạ) | — |
| `UC-AGT-03/s4` | User chọn liên hệ hoặc bỏ qua. | Dấu hiệu ép buộc/đe dọa/trả đũa | — |
| `UC-AGT-03/s5` | Có thể chuyển UC-SUP-01. | — | — |
| `UC-AGT-03/A1` | User không muốn liên hệ → ghi nhận lựa chọn, không ép buộc. | — | — |
| `UC-AGT-03/A2` | User muốn chuyển ca → UC-SUP-01. | — | — |
| `UC-AGT-03/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-AGT-03/done` | Thông điệp an toàn; danh sách kênh hỗ trợ đã xác minh theo vùng. | — | — |

#### Phân hệ PH11 · Support Center & Support Workspace

##### UC-SUP-01 · Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ

- **Mục tiêu:** Chuyển hồ sơ cần hỗ trợ tới tổ chức có kiểm soát.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** User có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-01/s1` | User mở Hỗ trợ và chọn "Tạo yêu cầu". | Mã ca * | — |
| `UC-SUP-01/s2` | Nhập mô tả vấn đề bằng ngôn ngữ của mình. | Trạng thái ca * | — |
| `UC-SUP-01/s3` | Chọn hoặc tạo gói chia sẻ (UC-SHR-01) và xem trước bản đã che. | Mã grant * | — |
| `UC-SUP-01/s4` | Xác nhận gửi; hệ thống mã hóa và gửi qua Cổng đồng ý. | — | — |
| `UC-SUP-01/s5` | Hệ thống tạo ca ở trạng thái Mới, vào hàng đợi và thông báo cho user mã ca. | — | — |
| `UC-SUP-01/A1` | Gửi từ Rights Agent ("Chuyển cho chuyên viên") → mô tả được điền sẵn, user xác nhận. | — | — |
| `UC-SUP-01/A2` | Chưa có gói chia sẻ → user chỉ gửi mô tả, ca ghi "chưa có hồ sơ đính kèm". | — | — |
| `UC-SUP-01/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-SUP-01/E2` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-01/done` | Ca hỗ trợ (mã ca) ở trạng thái Mới; grant gắn với ca. | — | — |

##### UC-SUP-02 · Theo dõi ca và trả lời yêu cầu bổ sung/giải thích

- **Mục tiêu:** Giúp user theo dõi tiến độ và phản hồi chuyên viên.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Ca đang mở; user nhận được yêu cầu bổ sung hoặc giải thích.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-02/s1` | User nhận thông báo có phản hồi trên ca. | Nội dung phản hồi/yêu cầu bổ sung * | — |
| `UC-SUP-02/s2` | Mở ca và đọc yêu cầu/giải thích của chuyên viên. | — | — |
| `UC-SUP-02/s3` | Trả lời bằng văn bản hoặc chọn thêm mục chứng cứ để chia sẻ (qua grant hiện có hoặc grant mới). | — | — |
| `UC-SUP-02/s4` | Gửi phản hồi; hệ thống đổi trạng thái ca sang Đã phản hồi. | Trạng thái ca * | — |
| `UC-SUP-02/s5` | Hệ thống thông báo chuyên viên phụ trách. | — | — |
| `UC-SUP-02/A1` | User thu hồi grant → ca chuyển chỉ đọc metadata, chuyên viên không còn xem được nội dung. | — | — |
| `UC-SUP-02/A2` | User không trả lời → ca giữ Chờ người dùng; nhắc theo quy tắc (đã chốt, xem DEC-31). | — | — |
| `UC-SUP-02/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-SUP-02/done` | Tin nhắn/tài liệu phản hồi; trạng thái ca cập nhật. | — | — |

##### UC-SUP-14 · Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ

- **Mục tiêu:** Cho người lao động biết nên liên hệ ai, bằng ngôn ngữ nào và vào giờ nào trước hoặc song song với việc gửi yêu cầu hỗ trợ.
- **Số màn:** 9 (bước 4, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có bối cảnh việc làm hoặc user tự chọn quốc gia.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-14/s1` | Người dùng mở Tìm kênh hỗ trợ. | Ngôn ngữ cần hỗ trợ, Kênh hỗ trợ đã xác minh (danh bạ) | — |
| `UC-SUP-14/s2` | Hệ thống điền sẵn quốc gia từ bối cảnh việc làm; người dùng chọn ngôn ngữ và loại hỗ trợ. | — | — |
| `UC-SUP-14/s3` | Hệ thống tra danh bạ đã xác minh và hiển thị kết quả. | — | — |
| `UC-SUP-14/s4` | Người dùng xem chi tiết kênh và chọn Chuẩn bị với Rights Agent hoặc Gửi yêu cầu (UC-SUP-01). | Quốc gia cần hỗ trợ *, Loại hỗ trợ, Thời gian hoạt động của kênh | — |
| `UC-SUP-14/A1` | Có dấu hiệu ép buộc/đe dọa → hiển thị ngay hướng dẫn an toàn (UC-AGT-03) trước danh sách. | — | — |
| `UC-SUP-14/A2` | Ngoại tuyến → dùng bản danh bạ đã lưu cục bộ, ghi rõ ngày cập nhật. | — | — |
| `UC-SUP-14/E1` | Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ → hiển thị Chưa có dữ liệu, không gợi ý kênh chưa xác minh. | — | — |
| `UC-SUP-14/E2` | Danh bạ hết hạn → hiển thị cảnh báo, vẫn cho xem. | — | — |
| `UC-SUP-14/done` | Danh sách kênh/tổ chức hỗ trợ đã xác minh. | — | — |

#### Phân hệ PH12 · Salary Twin

##### UC-TWN-01 · Mô phỏng kịch bản thu nhập – chi phí

- **Mục tiêu:** Cho user hiểu tài chính tương lai dưới các giả định.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có dữ liệu thu nhập và chi phí tối thiểu.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-TWN-01/s1` | Chọn hoặc tạo kịch bản. | Loại kịch bản *, Thu nhập gộp kỳ *, Tỷ giá quy đổi * | — |
| `UC-TWN-01/s2` | Điều chỉnh giả định (giờ làm thêm, tỷ giá, gửi về, chi phí). | Chi phí cố định *, Giờ làm thêm mỗi kỳ, Ngày tỷ giá * | — |
| `UC-TWN-01/s3` | Hệ thống tính bằng số thập phân chính xác, không làm tròn trung gian. | — | — |
| `UC-TWN-01/s4` | Hiển thị tiền còn lại và cơ cấu thu chi, ghi rõ giả định. | Lãi vay giả định, Tiền gửi về mỗi kỳ | — |
| `UC-TWN-01/s5` | Lưu kịch bản để so sánh. | Tiền dư dự kiến | — |
| `UC-TWN-01/A1` | Thiếu lãi vay → nhãn "ước tính không lãi". | — | — |
| `UC-TWN-01/A2` | Thiếu tỷ giá → không quy đổi, hiển thị riêng từng loại tiền. | — | — |
| `UC-TWN-01/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-TWN-01/done` | Kết quả mô phỏng và giả định kèm theo. | — | — |

##### UC-TWN-02 · So sánh lời đề nghị việc làm nhiều quốc gia

- **Mục tiêu:** Hỗ trợ lựa chọn việc làm.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có ít nhất hai lời đề nghị.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-TWN-02/s1` | Thêm từng lời đề nghị với quốc gia và điều kiện. | Quốc gia của lời đề nghị việc làm, Đơn vị lương và mức lương * | — |
| `UC-TWN-02/s2` | Hệ thống nạp quy tắc theo Law Pack từng quốc gia. | — | — |
| `UC-TWN-02/s3` | Tính thu nhập dự kiến sau chi phí. | Thu nhập gộp kỳ * | — |
| `UC-TWN-02/s4` | Hiển thị khác biệt và điểm chưa đủ dữ liệu. | — | — |
| `UC-TWN-02/s5` | Lưu so sánh. | — | — |
| `UC-TWN-02/A1` | Thiếu Law Pack một quốc gia → nêu giới hạn, không kết luận. | — | — |
| `UC-TWN-02/A2` | Khác tiền tệ → quy đổi theo tỷ giá user nhập. | — | — |
| `UC-TWN-02/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-TWN-02/done` | Bảng so sánh các lời đề nghị. | — | — |

#### Phân hệ PH13 · Cost Ledger

##### UC-CST-01 · Ghi nhận và phân loại chi phí di cư

- **Mục tiêu:** Theo dõi tổng chi phí thực tế và chứng từ.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có hồ sơ và ngữ cảnh việc làm.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-CST-01/s1` | Bấm "Thêm khoản". | Tên khoản chi *, Nhóm chi phí * | — |
| `UC-CST-01/s2` | Nhập loại, số tiền, tiền tệ, ngày, bên nhận. | Số tiền *, Đơn vị tiền * | — |
| `UC-CST-01/s3` | Đính biên lai (ảnh) nếu có; đưa vào Evidence Log. | Biên lai/chứng từ | — |
| `UC-CST-01/s4` | Chọn trạng thái Dự kiến/Đã trả/Hoàn lại. | Trạng thái khoản chi *, Người chịu phí * | — |
| `UC-CST-01/s5` | Hệ thống cập nhật tổng theo từng loại tiền. | — | — |
| `UC-CST-01/A1` | Không cộng hai loại tiền khi chưa có tỷ giá. | — | — |
| `UC-CST-01/A2` | Khoản đã hoàn → ghi nhận khoản hoàn liên kết. | — | — |
| `UC-CST-01/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-CST-01/done` | Sổ chi phí cập nhật. | — | — |

##### UC-CST-02 · Đối chiếu khoản phí với hợp đồng và quy tắc hành lang

- **Mục tiêu:** Phát hiện khoản cần làm rõ.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có khoản chi và Law Pack/hợp đồng liên quan.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-CST-02/s1` | Chọn khoản chi cần đối chiếu. | Biên lai/chứng từ | — |
| `UC-CST-02/s2` | Hệ thống tìm quy tắc về phí theo phạm vi. | — | — |
| `UC-CST-02/s3` | Đối chiếu với hợp đồng và quy tắc (không kết luận hợp pháp). | Trạng thái đối chiếu quy tắc phí * | — |
| `UC-CST-02/s4` | Hiển thị trạng thái và mục "Cần bổ sung". | — | — |
| `UC-CST-02/s5` | Cho phép hỏi Rights Agent hoặc chuyển hỗ trợ. | — | — |
| `UC-CST-02/A1` | Không có quy tắc → "Chưa đủ dữ liệu". | — | — |
| `UC-CST-02/A2` | Hợp đồng chưa nhập → gợi ý nhập hợp đồng (UC-CON-01). | — | — |
| `UC-CST-02/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-CST-02/done` | Kết quả đối chiếu phí và danh sách cần bổ sung. | — | — |

#### Phân hệ PH14 · Debt & Family

##### UC-DBT-01 · Quản lý sổ khoản vay và lịch trả nợ

- **Mục tiêu:** Theo dõi dư nợ và kỳ trả.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có hồ sơ.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DBT-01/s1` | Thêm khoản vay. | Dư nợ gốc * | — |
| `UC-DBT-01/s2` | Nhập số gốc, lãi suất, kỳ hạn, ngày trả. | Lãi suất, Số tiền mỗi kỳ trả * | — |
| `UC-DBT-01/s3` | Hệ thống tính lịch trả nợ. | — | — |
| `UC-DBT-01/s4` | Hiển thị dư nợ và kỳ tới. | Số kỳ còn lại * | — |
| `UC-DBT-01/s5` | Lưu và nhắc hạn (nếu bật). | Bên cho vay/người thân | — |
| `UC-DBT-01/A1` | Thiếu lãi → ghi chú "không lãi". | — | — |
| `UC-DBT-01/A2` | Trả trước hạn → tính lại lịch. | — | — |
| `UC-DBT-01/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-DBT-01/done` | Lịch trả nợ. | — | — |

##### UC-DBT-02 · Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu

- **Mục tiêu:** Phân bổ tiền gửi về theo mục tiêu.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có thông tin thu nhập.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DBT-02/s1` | Thêm mục tiêu (gửi về, quỹ dự phòng, tiết kiệm). | Mục tiêu gửi về/tích lũy *, Số đã tích lũy | — |
| `UC-DBT-02/s2` | Chọn người nhận (nếu có). | Người nhận tiền gửi về | — |
| `UC-DBT-02/s3` | Phân bổ từ thu nhập. | Tiền gửi về mỗi kỳ | — |
| `UC-DBT-02/s4` | Lưu kế hoạch. | — | — |
| `UC-DBT-02/s5` | Hiển thị tiến độ so với mục tiêu. | Số tiền mục tiêu * | — |
| `UC-DBT-02/A1` | Hệ thống không cung cấp dịch vụ chuyển tiền; chỉ lập kế hoạch. | — | — |
| `UC-DBT-02/A2` | Thu nhập thiếu → "Chưa đủ dữ liệu". | — | — |
| `UC-DBT-02/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-DBT-02/done` | Kế hoạch và tiến độ. | — | — |

##### UC-DBT-03 · Kiểm tra chịu áp lực kế hoạch trả nợ

- **Mục tiêu:** Biết kế hoạch còn khả thi khi thu nhập giảm.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có khoản vay.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DBT-03/s1` | Chọn kiểm tra áp lực. | Khoảng thu nhập kiểm tra áp lực, Tiền dư dự kiến | — |
| `UC-DBT-03/s2` | Nhập khoảng thu nhập min–max. | — | — |
| `UC-DBT-03/s3` | Hệ thống chạy các kịch bản trong khoảng. | — | — |
| `UC-DBT-03/s4` | Hiển thị kịch bản không đủ trả. | — | — |
| `UC-DBT-03/s5` | Lưu kết quả. | — | — |
| `UC-DBT-03/A1` | Khoảng min>max → báo lỗi. | — | — |
| `UC-DBT-03/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-DBT-03/done` | Kết quả chịu áp lực. | — | — |

##### UC-DBT-04 · Mời người thân và cấp quyền xem theo từng mục

- **Mục tiêu:** Chia sẻ tài chính có giới hạn.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có dữ liệu để chia sẻ; user đã có tài khoản.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DBT-04/s1` | Bấm "Mời người thân". | Liên hệ mời người thân *, Mục tài chính chia sẻ cho người thân *, Thời hạn chia sẻ cho người thân * | — |
| `UC-DBT-04/s2` | Chọn các mục được xem (từng mục). | Trạng thái grant * | — |
| `UC-DBT-04/s3` | Đặt thời hạn. | — | — |
| `UC-DBT-04/s4` | Xem trước dữ liệu người thân sẽ thấy. | — | — |
| `UC-DBT-04/s5` | Gửi lời mời; tạo grant. | — | — |
| `UC-DBT-04/A1` | Người thân chưa có ứng dụng → tạo mã mời. | — | — |
| `UC-DBT-04/A2` | Mặc định thời hạn khác nhau trong báo cáo → xem Gap. | — | — |
| `UC-DBT-04/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-DBT-04/done` | Lời mời và grant cho người thân. | — | — |

##### UC-DBT-05 · Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập

- **Mục tiêu:** Kiểm soát quyền người thân.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có grant người thân.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DBT-05/s1` | Chọn người thân. | Thời hạn chia sẻ cho người thân *, Trạng thái grant * | — |
| `UC-DBT-05/s2` | Xem nhật ký truy cập. | — | — |
| `UC-DBT-05/s3` | Chọn Gia hạn hoặc Thu hồi. | — | — |
| `UC-DBT-05/s4` | Xác nhận. | — | — |
| `UC-DBT-05/s5` | Cập nhật grant và ghi nhật ký. | — | — |
| `UC-DBT-05/A1` | Thu hồi tất cả. | — | — |
| `UC-DBT-05/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-DBT-05/done` | Grant cập nhật; nhật ký truy cập. | — | — |

##### UC-DBT-06 · Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ

- **Mục tiêu:** Cho người thân xem đúng phạm vi.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Người thân nhận được lời mời còn hạn.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DBT-06/s1` | Nhận lời mời. | — | — |
| `UC-DBT-06/s2` | Xác thực danh tính người thân. | Mục tài chính chia sẻ cho người thân * | — |
| `UC-DBT-06/s3` | Chấp nhận lời mời. | — | — |
| `UC-DBT-06/s4` | Xem dữ liệu chỉ đọc trong phạm vi. | — | — |
| `UC-DBT-06/s5` | Quyền hết hạn thì mất truy cập. | Hạn truy cập * | — |
| `UC-DBT-06/A1` | Từ chối lời mời. | — | — |
| `UC-DBT-06/A2` | Hết hạn → mời lại. | — | — |
| `UC-DBT-06/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-DBT-06/done` | Dữ liệu chỉ đọc. | — | — |

#### Phân hệ PH15 · Wage Radar

##### UC-RAD-01 · Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý)

- **Mục tiêu:** Cho user toàn quyền quyết định có đóng góp tín hiệu lương tập thể hay không.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có kết quả đối chiếu hợp lệ.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-RAD-01/s1` | User mở Ra-đa lương – quyền tham gia. | Đồng ý tham gia Wage Radar * | — |
| `UC-RAD-01/s2` | Đọc giải thích dữ liệu đóng góp, không gửi dữ liệu thô. | Chia sẻ mức lương theo giờ (nhiễu), Chia sẻ ngành và vùng | — |
| `UC-RAD-01/s3` | Bật từng nhóm thông tin; xem 'Gói sẽ gửi (xem trước)'. | Chia sẻ số giờ làm thêm, Chia sẻ mức thưởng | — |
| `UC-RAD-01/s4` | Chọn chế độ (A đang dùng; B bị chặn). | Chia sẻ thời gian làm việc, Chế độ Radar * | — |
| `UC-RAD-01/s5` | Bấm 'Bật chia sẻ'; hệ thống ghi lịch sử đồng ý. | Chia sẻ loại hợp đồng, Ngưỡng nhóm tối thiểu k *, Ngân sách riêng tư ε * | — |
| `UC-RAD-01/A1` | Bấm 'Thu hồi đồng ý' → dừng gửi từ kỳ kế tiếp; dữ liệu đã tổng hợp không rút lại được từng cá nhân (cần nêu rõ cho user). | — | — |
| `UC-RAD-01/A2` | Tắt từng trường → hiệu lực từ kỳ kế tiếp. | — | — |
| `UC-RAD-01/E1` | Chế độ B chưa đủ điều kiện → chặn và giải thích. | — | — |
| `UC-RAD-01/E2` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-RAD-01/done` | Cấu hình đồng ý; lịch sử đồng ý. | — | — |

##### UC-RAD-02 · Gửi báo cáo ẩn danh qua Cổng gửi ra

- **Mục tiêu:** Chuyển kết quả cá nhân thành báo cáo đã nhiễu một cách an toàn.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đồng ý còn hiệu lực; kết quả đủ điều kiện tham gia.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-RAD-02/s1` | Đến kỳ gửi. | Đồng ý tham gia Wage Radar *, Chế độ Radar * | — |
| `UC-RAD-02/s2` | Hệ thống lọc bản ghi. | — | — |
| `UC-RAD-02/s3` | Làm nhiễu trên máy. | — | — |
| `UC-RAD-02/s4` | Gửi qua Z1. | Kết quả gửi *, Ngân sách riêng tư ε * | — |
| `UC-RAD-02/s5` | Ghi nhật ký. | Thời hạn lưu báo cáo * | — |
| `UC-RAD-02/A1` | Rút đồng ý trước kỳ → bỏ qua. | — | — |
| `UC-RAD-02/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-RAD-02/E2` | Vượt ngân sách ε → không gửi. | — | — |
| `UC-RAD-02/done` | Báo cáo Radar. | — | — |

##### UC-RAD-03 · Xem tín hiệu tập thể đã qua chính sách công bố

- **Mục tiêu:** Cung cấp tham chiếu thống kê mà không truy ngược cá nhân.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Radar có dữ liệu đủ điều kiện.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-RAD-03/s1` | Mở Ra-đa lương – tín hiệu tập thể. | Trạng thái ô tổng hợp * | — |
| `UC-RAD-03/s2` | Hệ thống tải các ô đã công bố. | — | — |
| `UC-RAD-03/s3` | Hiển thị khoảng và cỡ mẫu. | — | — |
| `UC-RAD-03/s4` | Ẩn ô n<k. | Ngưỡng nhóm tối thiểu k * | — |
| `UC-RAD-03/s5` | Hiển thị so sánh cục bộ. | — | — |
| `UC-RAD-03/A1` | Dữ liệu mô phỏng → gắn nhãn 'Mô phỏng'. | — | — |
| `UC-RAD-03/A2` | Ô dưới ngưỡng k → hiển thị "ẩn – dưới ngưỡng". | — | — |
| `UC-RAD-03/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-RAD-03/done` | Bảng tín hiệu. | — | — |

#### Phân hệ PH16 · Bảo mật & Quyền riêng tư (User)

##### UC-SEC-01 · Thiết lập khóa ứng dụng, khóa truy cập và thiết bị

- **Mục tiêu:** Bảo vệ dữ liệu cục bộ.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã hoàn tất onboarding; thiết bị hỗ trợ phương thức khóa.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SEC-01/s1` | Mở Bảo mật. | — | — |
| `UC-SEC-01/s2` | Chọn phương thức khóa ứng dụng. | Khóa ứng dụng *, Phương thức xác thực *, Thiết bị tin cậy | — |
| `UC-SEC-01/s3` | Xác thực lại để xác nhận. | — | — |
| `UC-SEC-01/s4` | Thêm hoặc gỡ thiết bị. | — | — |
| `UC-SEC-01/s5` | Lưu; ghi lịch sử bảo mật cục bộ. | — | — |
| `UC-SEC-01/A1` | Thêm thiết bị mới → xác thực từ thiết bị cũ. | — | — |
| `UC-SEC-01/A2` | Quên khóa → dùng cụm khôi phục (UC-SEC-02). | — | — |
| `UC-SEC-01/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-SEC-01/done` | Cài đặt khóa và danh sách thiết bị. | — | — |

##### UC-SEC-02 · Tạo, lưu và kiểm tra cụm khôi phục

- **Mục tiêu:** Cho phép khôi phục dữ liệu mã hóa mà không có ký quỹ khóa.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã thiết lập khóa.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SEC-02/s1` | Mở Khôi phục. | Cụm khôi phục * | — |
| `UC-SEC-02/s2` | Hệ thống hiển thị cụm khôi phục một lần. | — | — |
| `UC-SEC-02/s3` | User xác nhận đã lưu an toàn. | Thiết bị tin cậy | — |
| `UC-SEC-02/s4` | Hệ thống kiểm tra bằng cách yêu cầu nhập lại một phần. | — | — |
| `UC-SEC-02/s5` | Nhắc thêm thiết bị dự phòng. | — | — |
| `UC-SEC-02/A1` | Thêm thiết bị dự phòng thay cho cụm khôi phục. | — | — |
| `UC-SEC-02/A2` | User bỏ qua → hiển thị cảnh báo mất dữ liệu nếu mất thiết bị. | — | — |
| `UC-SEC-02/E1` | Mất cả thiết bị và cụm khôi phục → không thể khôi phục dữ liệu (theo thiết kế riêng tư). | — | — |
| `UC-SEC-02/done` | Trạng thái khôi phục (Chưa lưu/Đã ghi/Đã kiểm tra). | — | — |

##### UC-SEC-03 · Quản lý quyền riêng tư và đồng ý

- **Mục tiêu:** Điều chỉnh các đồng ý.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có hồ sơ.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SEC-03/s1` | Mở Quyền riêng tư. | — | — |
| `UC-SEC-03/s2` | Xem trạng thái từng quyền đồng ý. | Cài đặt Radar * | — |
| `UC-SEC-03/s3` | Bật/tắt và đọc mô tả hệ quả. | — | — |
| `UC-SEC-03/s4` | Xác nhận thay đổi. | Cho phép chia sẻ cho chuyên viên * | — |
| `UC-SEC-03/s5` | Lưu; ghi lịch sử đồng ý. | Gửi báo cáo ẩn danh để cải thiện * | — |
| `UC-SEC-03/A1` | Rút đồng ý → dừng gửi ngay; dữ liệu đã gửi không thể thu hồi theo thiết kế ẩn danh (đã chốt, xem DEC-30). | — | — |
| `UC-SEC-03/A2` | Tự động chụp (Hình 20) xung đột nguyên tắc riêng tư → xem Gap. | — | — |
| `UC-SEC-03/E1` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-SEC-03/done` | Cài đặt đồng ý và lịch sử. | — | — |

##### UC-SEC-04 · Xuất toàn bộ dữ liệu và xóa dữ liệu

- **Mục tiêu:** Quyền kiểm soát dữ liệu.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Xác thực lại.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SEC-04/s1` | Chọn Xuất hoặc Xóa dữ liệu. | Phạm vi xuất dữ liệu *, Xác nhận xóa dữ liệu * | — |
| `UC-SEC-04/s2` | Chọn phạm vi. | — | — |
| `UC-SEC-04/s3` | Xác thực lại. | — | — |
| `UC-SEC-04/s4` | Xác nhận hệ quả; thực hiện. | — | — |
| `UC-SEC-04/s5` | Thông báo kết quả; xóa cục bộ gắn dấu tombstone. | — | — |
| `UC-SEC-04/A1` | Hủy trước khi xác nhận → không đổi gì. | — | — |
| `UC-SEC-04/A2` | Xóa tài khoản máy chủ nhưng giữ dữ liệu cục bộ. | — | — |
| `UC-SEC-04/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-SEC-04/E2` | Xung đột với chuỗi băm bất biến → chỉ xóa nội dung, giữ mã băm (đã chốt, xem DEC-26). | — | — |
| `UC-SEC-04/done` | Tệp xuất hoặc xác nhận đã xóa. | — | — |

#### Phân hệ PH17 · Employment Rights Reconstruction (nâng cấp)

##### UC-ERR-01 · Dựng lại quyền lợi (Rights Reconstruction)

- **Mục tiêu:** Tách chênh lệch quan sát khỏi khoảng quyền lợi và nêu rõ giả thuyết.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có kết quả đối chiếu.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ERR-01/s1` | Mở Dựng lại quyền lợi. | Đơn vị quyền lợi mô phỏng (CU), Cận dưới khoảng quyền lợi, Cận trên khoảng quyền lợi | — |
| `UC-ERR-01/s2` | Hệ thống dựng đồ thị. | — | — |
| `UC-ERR-01/s3` | Sinh và kiểm tra giả thuyết. | Mã giả thuyết *, Trạng thái giả thuyết * | — |
| `UC-ERR-01/s4` | Hiển thị khoảng và bảng giả thuyết. | — | — |
| `UC-ERR-01/s5` | Hiển thị điều thu hẹp khoảng. | — | — |
| `UC-ERR-01/A1` | Không có nghiệm → nêu ràng buộc mâu thuẫn. | — | — |
| `UC-ERR-01/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-ERR-01/E2` | Hết thời gian giải → 'chưa xác định'. | — | — |
| `UC-ERR-01/done` | Khoảng quyền lợi. | — | — |

##### UC-ERR-02 · Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau

- **Mục tiêu:** Giảm bất định bằng ít việc nhất.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có kết quả ERR.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ERR-02/s1` | Xem đề xuất bằng chứng tiếp theo. | Câu hỏi/bằng chứng đề xuất * | — |
| `UC-ERR-02/s2` | Chọn Làm hoặc Bỏ qua cho từng đề xuất. | Mức hữu ích *, Mức nỗ lực *, Quyết định của người dùng * | — |
| `UC-ERR-02/s3` | Thu thập bằng chứng (UC-EVI-01/UC-LOG-02). | — | — |
| `UC-ERR-02/s4` | Hệ thống tái tính khoảng quyền lợi. | — | — |
| `UC-ERR-02/s5` | Hiển thị so sánh trước/sau. | — | — |
| `UC-ERR-02/A1` | Không còn câu hỏi an toàn → dừng. | — | — |
| `UC-ERR-02/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-ERR-02/done` | Trước/sau. | — | — |

#### Phân hệ PH18 · Rights Continuity Navigator (nâng cấp)

##### UC-RCN-01 · Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)

- **Mục tiêu:** Kiểm tra kế hoạch có thỏa mọi ràng buộc thời hạn/tư cách/hợp đồng.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có bối cảnh và quy tắc.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-RCN-01/s1` | Chọn mục tiêu. | Mục tiêu chuyển tiếp *, Ngày mục tiêu, Chân trời tính (ngày) *, Ngày thông báo (mốc 0) * | — |
| `UC-RCN-01/s2` | Nhập mốc. | Hạn cuối, Ngày giấy phép có thể làm | — |
| `UC-RCN-01/s3` | Hệ thống kiểm tra. | — | — |
| `UC-RCN-01/s4` | Hiển thị trục thời gian và nhãn. | — | — |
| `UC-RCN-01/s5` | Lưu kịch bản. | Nhóm áp dụng (A/B), Trạng thái kết quả * | — |
| `UC-RCN-01/A1` | Thiếu nhóm áp dụng → Chưa rõ. | — | — |
| `UC-RCN-01/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-RCN-01/E2` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-RCN-01/done` | Kịch bản. | — | — |

##### UC-RCN-02 · Xem lịch thử, phản ví dụ và việc cần làm

- **Mục tiêu:** Giúp chuẩn bị theo mốc.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có kết quả.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-RCN-02/s1` | Mở kết quả. | Trạng thái kết quả * | — |
| `UC-RCN-02/s2` | Xem trạng thái theo ngày. | — | — |
| `UC-RCN-02/s3` | Xem phản ví dụ. | — | — |
| `UC-RCN-02/s4` | Đặt nhắc hạn. | Phản ví dụ | — |
| `UC-RCN-02/s5` | Gửi chuyên viên. | — | — |
| `UC-RCN-02/A1` | Chưa có kết quả → hướng dẫn lập kế hoạch (UC-RCN-01). | — | — |
| `UC-RCN-02/A2` | User đặt nhắc hạn → tạo thông báo cục bộ. | — | — |
| `UC-RCN-02/E1` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-RCN-02/done` | Danh sách việc. | — | — |

### 11.2 Chuyên viên hỗ trợ

#### Phân hệ PH01 · Tài khoản, Onboarding & Bối cảnh việc làm

##### UC-AUT-02 · Đăng ký, đăng nhập & quản lý phiên theo role

- **Mục tiêu:** Xác thực người dùng với mức bảo đảm tăng theo role và duy trì phiên an toàn.
- **Số màn:** 11 (bước 5, thay thế 2, ngoại lệ 3, hoàn tất 1)
- **Điều kiện tiên quyết:** Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUT-02/s1` | User chọn đăng ký/đăng nhập; chọn passkey hoặc khóa bảo mật. | Mã tổ chức của tài khoản | — |
| `UC-AUT-02/s2` | Hệ thống xác thực theo OIDC (mã ủy quyền + PKCE), gán role và phạm vi. | — | — |
| `UC-AUT-02/s3` | Với Specialist/Admin: yêu cầu MFA chống phishing, thiết lập phiên ngắn. | Tên hiển thị * | — |
| `UC-AUT-02/s4` | Hệ thống mở workspace theo role (User/Specialist/Admin) trên Web hoặc App. | — | — |
| `UC-AUT-02/s5` | Thao tác nhạy cảm (chia sẻ, xuất, phát hành, quản trị) yêu cầu xác thực lại. | Phương thức xác thực * | — |
| `UC-AUT-02/A1` | User không có email ổn định → dùng phương án khôi phục không phụ thuộc email (đã chốt, xem DEC-02). | — | — |
| `UC-AUT-02/A2` | Người thân đăng nhập bằng tài khoản User qua lời mời (UC-DBT-06). | — | — |
| `UC-AUT-02/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-AUT-02/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-AUT-02/E3` | Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro. | — | — |
| `UC-AUT-02/done` | Phiên đăng nhập; token theo role. | — | — |

##### UC-AUT-04 · Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)

- **Mục tiêu:** Cho mọi role thiết lập ngôn ngữ giao diện, ngôn ngữ nơi làm việc, múi giờ và kênh thông báo để kết quả, bản nháp song ngữ và kỳ lương hiển thị đúng ngữ cảnh.
- **Số màn:** 11 (bước 6, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUT-04/s1` | Người dùng mở Cài đặt tài khoản. | Tên hiển thị * | — |
| `UC-AUT-04/s2` | Hệ thống hiển thị giá trị hiện tại của từng trường. | — | — |
| `UC-AUT-04/s3` | Người dùng sửa một hoặc nhiều trường. | — | — |
| `UC-AUT-04/s4` | Hệ thống kiểm tra giá trị theo danh mục (Language Pack, múi giờ). | — | — |
| `UC-AUT-04/s5` | Lưu cục bộ; nếu đổi múi giờ thì đánh dấu stale các kết quả phụ thuộc kỳ/ca. | Múi giờ *, Kênh nhận thông báo | — |
| `UC-AUT-04/s6` | Giao diện đổi ngôn ngữ ngay. | Ngôn ngữ giao diện *, Ngôn ngữ nơi làm việc | — |
| `UC-AUT-04/A1` | Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị nhãn bản dịch chưa được chuyên gia xác nhận. | — | — |
| `UC-AUT-04/A2` | Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ. | — | — |
| `UC-AUT-04/E1` | Kênh Email chọn khi chưa có tài khoản → chặn và giải thích. | — | — |
| `UC-AUT-04/E2` | Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường. | — | — |
| `UC-AUT-04/done` | Hồ sơ cài đặt tài khoản đã cập nhật. | — | — |

##### UC-AUT-05 · Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái

- **Mục tiêu:** Cho chuyên viên đề nghị cấp quyền Support Specialist và theo dõi kết quả xác minh, vì quyền chuyên viên không được tự đăng ký.
- **Số màn:** 12 (bước 6, thay thế 2, ngoại lệ 3, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã đăng ký tài khoản (UC-AUT-02).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUT-05/s1` | Chuyên viên mở màn hình Xác minh tư cách. | Tư cách hành nghề/chứng nhận chuyên viên, Trạng thái xác minh tư cách chuyên viên *, Ghi chú xác minh | — |
| `UC-AUT-05/s2` | Chọn tổ chức hoặc đề nghị đăng ký tổ chức mới. | Tổ chức đề nghị liên kết *, Tên tổ chức * | — |
| `UC-AUT-05/s3` | Tải chứng nhận tư cách và chọn nhóm quyền đề nghị. | — | — |
| `UC-AUT-05/s4` | Gửi hồ sơ; trạng thái chuyển Chờ xác minh. | — | — |
| `UC-AUT-05/s5` | Admin xử lý ở UC-ADM-03; hệ thống thông báo kết quả (UC-DSH-02). | — | — |
| `UC-AUT-05/s6` | Khi Đã xác minh, chuyên viên được truy cập Support Workspace theo nhóm quyền được gán. | Role được gán * | — |
| `UC-AUT-05/A1` | Admin yêu cầu bổ sung → trạng thái Cần bổ sung; chuyên viên nộp lại. | — | — |
| `UC-AUT-05/A2` | Hồ sơ hết hạn → trạng thái Hết hạn; chặn nhận ca mới, ca đang mở giữ chế độ chỉ đọc đến khi gia hạn. | — | — |
| `UC-AUT-05/E1` | Tổ chức chưa được xác minh → hồ sơ chờ xử lý tổ chức trước. | — | — |
| `UC-AUT-05/E2` | Tài liệu không đọc được → yêu cầu tải lại. | — | — |
| `UC-AUT-05/E3` | Bị từ chối → hiển thị ghi chú và không cấp quyền. | — | — |
| `UC-AUT-05/done` | Trạng thái xác minh tư cách chuyên viên. | — | — |

#### Phân hệ PH02 · Tổng quan, Thông báo & Hành trình

##### UC-DSH-02 · Nhận & xử lý thông báo, cảnh báo có lý do

- **Mục tiêu:** Báo cho các role về sự kiện cần chú ý mà không lộ dữ liệu nhạy cảm.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Sự kiện kích hoạt thuộc phạm vi quyền của người nhận.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DSH-02/s1` | Một sự kiện nghiệp vụ xảy ra. | — | — |
| `UC-DSH-02/s2` | Hệ thống tạo thông báo với nội dung trung tính và lý do. | — | — |
| `UC-DSH-02/s3` | Dịch vụ thông báo gửi tới thiết bị/Web của đúng role. | Loại thông báo *, Trạng thái thông báo *, Lý do hiển thị * | — |
| `UC-DSH-02/s4` | Người nhận mở thông báo, hệ thống điều hướng tới màn hình xử lý. | — | — |
| `UC-DSH-02/s5` | Người nhận đánh dấu đã xử lý hoặc bỏ qua. | — | — |
| `UC-DSH-02/A1` | Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng. | — | — |
| `UC-DSH-02/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-DSH-02/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-DSH-02/done` | Thông báo, huy hiệu. | — | — |

##### UC-DSH-03 · Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu

- **Mục tiêu:** Cho người dùng biết hệ thống đang ngoại tuyến hay trực tuyến, dữ liệu đã đồng bộ chưa, và vì sao một kết quả đang ở trạng thái Chưa đủ dữ liệu, Stale hoặc Hết hạn quyền.
- **Số màn:** 8 (bước 4, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Ứng dụng đang chạy.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DSH-03/s1` | Hệ thống theo dõi kết nối và hàng đợi. | — | — |
| `UC-DSH-03/s2` | Hiển thị dải trạng thái ở đầu màn hình. | Trạng thái kết nối * | — |
| `UC-DSH-03/s3` | Người dùng mở chi tiết để xem thao tác chờ và lý do của nhãn trạng thái. | Số thao tác chờ đồng bộ *, Nhãn trạng thái dữ liệu * | — |
| `UC-DSH-03/s4` | Khi có mạng lại, hệ thống đồng bộ theo thứ tự và cập nhật nhãn. | Thời điểm đồng bộ gần nhất | — |
| `UC-DSH-03/A1` | Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện trạng thái cục bộ. | — | — |
| `UC-DSH-03/E1` | Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ. | — | — |
| `UC-DSH-03/E2` | Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu. | — | — |
| `UC-DSH-03/done` | Dải trạng thái và chi tiết hàng chờ. | — | — |

#### Phân hệ PH06 · GuardProof – Kiểm chứng nhận định

##### UC-GRD-01 · Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')

- **Mục tiêu:** Cho phép user và chuyên viên kiểm tra lại mọi nhận định.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-GRD-01/s1` | Chọn 'Vì sao?'. | Mã nhận định *, Trạng thái nhận định *, Tham chiếu chứng cứ * | — |
| `UC-GRD-01/s2` | Hệ thống hiển thị nguồn, quy tắc, phép tính, dữ liệu thiếu và giới hạn. | — | — |
| `UC-GRD-01/s3` | Cho phép mở từng căn cứ. | — | — |
| `UC-GRD-01/s4` | Hiển thị mức kiểm chứng đã đạt. | Quy tắc và phiên bản được dẫn, Mã băm dấu vết phép tính *, Dữ liệu thiếu và giới hạn * | — |
| `UC-GRD-01/s5` | Có thể đưa vào Case Pack. | — | — |
| `UC-GRD-01/A1` | Không tái lập được → hiển thị mức kiểm chứng từng phần. | — | — |
| `UC-GRD-01/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-GRD-01/E2` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-GRD-01/done` | Gói căn cứ: nguồn, quy tắc, phép tính, dữ liệu thiếu, giới hạn, mức kiểm chứng. | — | — |

#### Phân hệ PH08 · Chia sẻ & Đồng ý (Consent)

##### UC-SHR-01 · Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)

- **Mục tiêu:** Gửi nội dung riêng ra khỏi thiết bị chỉ khi user đồng ý, người nhận được xác minh.
- **Số màn:** 12 (bước 5, thay thế 3, ngoại lệ 3, hoàn tất 1)
- **Điều kiện tiên quyết:** Có Case Pack; tổ chức đã xác minh.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SHR-01/s1` | Chọn 'Chọn gói chia sẻ'. | Mã grant *, Mục đích chia sẻ * | — |
| `UC-SHR-01/s2` | Chọn người nhận và phạm vi. | Người nhận (chuyên viên/tổ chức/người thân) *, Hạn truy cập *, Phạm vi chia sẻ (danh sách trường) * | — |
| `UC-SHR-01/s3` | Xem trước bản đã che. | — | — |
| `UC-SHR-01/s4` | Đối chiếu mã khóa người nhận. | Mã so khớp khóa người nhận * | — |
| `UC-SHR-01/s5` | Xác nhận → mã hóa và gửi. | Trạng thái grant * | — |
| `UC-SHR-01/A1` | Rủi ro cao → đối chiếu mã khóa người nhận qua kênh khác. | — | — |
| `UC-SHR-01/A2` | User chọn thời hạn khác mặc định → hệ thống cảnh báo nếu vượt mức tối đa. | — | — |
| `UC-SHR-01/A3` | Gửi lại cho người nhận khác → tạo grant mới, không dùng lại grant cũ. | — | — |
| `UC-SHR-01/E1` | Khóa người nhận bị đổi bất ngờ → chặn gửi. | — | — |
| `UC-SHR-01/E2` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-SHR-01/E3` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SHR-01/done` | Grant (phạm vi, hạn); bản mã gửi qua Cổng đồng ý; mục nhật ký Cổng. | — | — |

##### UC-SHR-02 · Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra

- **Mục tiêu:** Cho user kiểm soát quyền đã cấp.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có ít nhất một grant đang hoạt động hoặc đã hết hạn.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SHR-02/s1` | Mở Bảo mật và chia sẻ. | — | — |
| `UC-SHR-02/s2` | Xem nhật ký. | Trạng thái grant * | — |
| `UC-SHR-02/s3` | Chọn grant → Thu hồi hoặc Gia hạn. | Kết quả gửi * | — |
| `UC-SHR-02/s4` | Máy chủ cập nhật. | — | — |
| `UC-SHR-02/s5` | Ghi nhật ký. | Hạn truy cập * | — |
| `UC-SHR-02/A1` | Gia hạn cần user đồng ý lại và xem lại phạm vi. | — | — |
| `UC-SHR-02/A2` | Thu hồi hàng loạt → thu hồi tất cả grant của một người nhận. | — | — |
| `UC-SHR-02/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-SHR-02/E2` | Thu hồi khi mất mạng → hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là đã thu hồi cho đến khi máy chủ xác nhận. | — | — |
| `UC-SHR-02/done` | Grant cập nhật; nhật ký Cổng gửi ra. | — | — |

#### Phân hệ PH09 · Legal Compass

##### UC-LEG-01 · Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm

- **Mục tiêu:** Cho user biết quyền/nghĩa vụ nào có thể áp dụng cho mình, với điều kiện, ngoại lệ và nguồn.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có bối cảnh; Law Pack của phạm vi (nếu có).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-LEG-01/s1` | User nhập câu hỏi (ví dụ khấu trừ ký túc xá). | Thời điểm phát sinh sự kiện, Nhãn pháp lý *, Nguyên văn và nguồn chính thức * | — |
| `UC-LEG-01/s2` | Hệ thống xác định phạm vi và phiên bản quy tắc hiệu lực theo thời điểm. | — | — |
| `UC-LEG-01/s3` | Trả kết quả theo quy tắc kèm nhãn, nguồn và điều kiện. | — | — |
| `UC-LEG-01/s4` | Hiển thị thứ tự ưu tiên và dòng thời gian hai chiều. | Thứ tự ưu tiên áp dụng * | — |
| `UC-LEG-01/s5` | Ghi mỗi lần tra cứu vào nhật ký bằng chứng; có thể hỏi tiếp Rights Agent. | Câu hỏi tra cứu *, Phiên bản Law Pack đã cài *, Trạng thái phạm vi gói * | — |
| `UC-LEG-01/A1` | Thiếu dữ liệu loại hợp đồng → nhãn 'Chưa rõ', nêu dữ liệu cần bổ sung. | — | — |
| `UC-LEG-01/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-LEG-01/E2` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-LEG-01/done` | Danh sách kết quả theo quy tắc. | — | — |

#### Phân hệ PH11 · Support Center & Support Workspace

##### UC-SUP-01 · Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ

- **Mục tiêu:** Chuyển hồ sơ cần hỗ trợ tới tổ chức có kiểm soát.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** User có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-01/s1` | User mở Hỗ trợ và chọn "Tạo yêu cầu". | Mã ca * | — |
| `UC-SUP-01/s2` | Nhập mô tả vấn đề bằng ngôn ngữ của mình. | Trạng thái ca * | — |
| `UC-SUP-01/s3` | Chọn hoặc tạo gói chia sẻ (UC-SHR-01) và xem trước bản đã che. | Mã grant * | — |
| `UC-SUP-01/s4` | Xác nhận gửi; hệ thống mã hóa và gửi qua Cổng đồng ý. | — | — |
| `UC-SUP-01/s5` | Hệ thống tạo ca ở trạng thái Mới, vào hàng đợi và thông báo cho user mã ca. | — | — |
| `UC-SUP-01/A1` | Gửi từ Rights Agent ("Chuyển cho chuyên viên") → mô tả được điền sẵn, user xác nhận. | — | — |
| `UC-SUP-01/A2` | Chưa có gói chia sẻ → user chỉ gửi mô tả, ca ghi "chưa có hồ sơ đính kèm". | — | — |
| `UC-SUP-01/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-SUP-01/E2` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-01/done` | Ca hỗ trợ (mã ca) ở trạng thái Mới; grant gắn với ca. | — | — |

##### UC-SUP-02 · Theo dõi ca và trả lời yêu cầu bổ sung/giải thích

- **Mục tiêu:** Giúp user theo dõi tiến độ và phản hồi chuyên viên.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Ca đang mở; user nhận được yêu cầu bổ sung hoặc giải thích.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-02/s1` | User nhận thông báo có phản hồi trên ca. | Nội dung phản hồi/yêu cầu bổ sung * | — |
| `UC-SUP-02/s2` | Mở ca và đọc yêu cầu/giải thích của chuyên viên. | — | — |
| `UC-SUP-02/s3` | Trả lời bằng văn bản hoặc chọn thêm mục chứng cứ để chia sẻ (qua grant hiện có hoặc grant mới). | — | — |
| `UC-SUP-02/s4` | Gửi phản hồi; hệ thống đổi trạng thái ca sang Đã phản hồi. | Trạng thái ca * | — |
| `UC-SUP-02/s5` | Hệ thống thông báo chuyên viên phụ trách. | — | — |
| `UC-SUP-02/A1` | User thu hồi grant → ca chuyển chỉ đọc metadata, chuyên viên không còn xem được nội dung. | — | — |
| `UC-SUP-02/A2` | User không trả lời → ca giữ Chờ người dùng; nhắc theo quy tắc (đã chốt, xem DEC-31). | — | — |
| `UC-SUP-02/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-SUP-02/done` | Tin nhắn/tài liệu phản hồi; trạng thái ca cập nhật. | — | — |

##### UC-SUP-03 · Tiếp nhận ca và phân loại hàng đợi

- **Mục tiêu:** Chuyên viên nhận ca đúng phạm vi.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-03/s1` | Mở Hàng đợi ca, hệ thống chỉ hiển thị ca trong tổ chức và quyền của người dùng. | — | — |
| `UC-SUP-03/s2` | Lọc/sắp xếp theo trạng thái, ưu tiên, thời hạn grant. | Trạng thái ca * | — |
| `UC-SUP-03/s3` | Chọn một ca để xem tóm tắt (metadata, loại vấn đề, hạn grant). | Mã ca *, Chuyên viên phụ trách * | — |
| `UC-SUP-03/s4` | Bấm "Nhận ca" (hoặc quản lý giám sát chỉ xem). | — | — |
| `UC-SUP-03/s5` | Ca chuyển sang Đang xem; ghi nhật ký tiếp nhận. | Quyền đọc đến * | — |
| `UC-SUP-03/A1` | Ca cần tư cách hành nghề → chuyển UC-SUP-11. | — | — |
| `UC-SUP-03/A2` | Ca đã có người nhận → hiển thị người đang phụ trách, không cho nhận trùng. | — | — |
| `UC-SUP-03/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-03/E2` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-SUP-03/done` | Ca được tiếp nhận, gán người phụ trách. | — | — |

##### UC-SUP-04 · Phân công, đặt ưu tiên và chuyển ca

- **Mục tiêu:** Phân bổ ca hợp lý.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quản lý ca có quyền trong tổ chức; ca đang mở.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-04/s1` | Quản lý chọn ca trong hàng đợi. | Chuyên viên phụ trách * | — |
| `UC-SUP-04/s2` | Chọn người xử lý trong tổ chức (đang hoạt động, đủ tư cách). | — | — |
| `UC-SUP-04/s3` | Đặt mức ưu tiên và ghi chú. | Mức ưu tiên, Trạng thái ca * | — |
| `UC-SUP-04/s4` | Lưu; hệ thống kiểm tra grant còn hiệu lực với người nhận mới. | — | — |
| `UC-SUP-04/s5` | Thông báo người nhận và ghi nhật ký phân công. | — | — |
| `UC-SUP-04/A1` | Chuyển sang tổ chức khác → cần grant mới của user, ca hiện tại chuyển chỉ đọc. | — | — |
| `UC-SUP-04/A2` | Người nhận mới không có quyền với phạm vi grant → chặn và báo lý do. | — | — |
| `UC-SUP-04/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-04/done` | Ca được phân công; lịch sử chuyển ca. | — | — |

##### UC-SUP-05 · Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm

- **Mục tiêu:** Cho chuyên viên đọc đúng phạm vi và xác minh tính toàn vẹn.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Grant còn hạn; chuyên viên đã nhận ca.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-05/s1` | Chuyên viên mở ca đang phụ trách. | — | — |
| `UC-SUP-05/s2` | Hệ thống giải mã gói bằng khóa của chuyên viên (Z2). | — | — |
| `UC-SUP-05/s3` | Hiển thị các mục được chia sẻ với nhãn Khớp/Lệch/Chưa đủ dữ liệu. | — | — |
| `UC-SUP-05/s4` | Hệ thống xác minh cam kết mã băm của từng mục. | — | — |
| `UC-SUP-05/s5` | Chuyên viên đánh dấu mục cần rà soát; ghi nhật ký mở ca. | Quyền đọc đến *, Cam kết mã băm theo trường *, Phạm vi chia sẻ (danh sách trường) * | — |
| `UC-SUP-05/A1` | Trường user giữ kín → chỉ xác minh cam kết mã băm, không xem nội dung. | — | — |
| `UC-SUP-05/A2` | Gói đã được thay bằng gói mới → mở phiên bản mới nhất và giữ lịch sử. | — | — |
| `UC-SUP-05/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-05/E2` | Cam kết không khớp → cảnh báo, không dùng mục đó làm căn cứ, ghi nhật ký. | — | — |
| `UC-SUP-05/done` | Hồ sơ ca đã giải mã trong phạm vi grant; danh sách mục cần rà soát. | — | — |

##### UC-SUP-06 · Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant

- **Mục tiêu:** Giúp chuyên viên xác định nội dung cần làm rõ.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã mở ca; dữ liệu nằm trong phạm vi grant.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-06/s1` | Chọn loại rà soát (hợp đồng, lương, chi phí, chứng cứ). | Trạng thái nhận định * | — |
| `UC-SUP-06/s2` | Xem kết quả đối chiếu do hệ thống đã tính trên máy người dùng. | Trạng thái hạng mục đối chiếu * | — |
| `UC-SUP-06/s3` | Mở căn cứ (UC-GRD-01) của từng hạng mục. | — | — |
| `UC-SUP-06/s4` | Ghi nhận xét và đánh dấu hạng mục cần hỏi thêm. | Trạng thái ca * | — |
| `UC-SUP-06/s5` | Quyết định: yêu cầu bổ sung (UC-SUP-07), chuyển chuyên gia (UC-SUP-11) hoặc lập hồ sơ kiểm chứng (UC-SUP-08). | — | — |
| `UC-SUP-06/A1` | Thiếu dữ liệu → yêu cầu bổ sung thay vì kết luận. | — | — |
| `UC-SUP-06/A2` | Hạng mục ngoài phạm vi grant → hệ thống không hiển thị và ghi nhận cần grant mới. | — | — |
| `UC-SUP-06/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-06/E2` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-SUP-06/done` | Ghi chú rà soát; quyết định bước tiếp theo. | — | — |

##### UC-SUP-07 · Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng

- **Mục tiêu:** Giao tiếp an toàn, dễ hiểu.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Chuyên viên đã rà soát; ca đang Đang xử lý.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-07/s1` | Chuyên viên chọn mẫu phản hồi phù hợp. | Mẫu phản hồi, Trạng thái ca * | — |
| `UC-SUP-07/s2` | Soạn nội dung, nêu rõ mục cần bổ sung và lý do. | Nội dung phản hồi/yêu cầu bổ sung * | — |
| `UC-SUP-07/s3` | Hệ thống chạy checklist an toàn (không cam kết kết quả pháp lý, không yêu cầu dữ liệu ngoài phạm vi grant). | — | — |
| `UC-SUP-07/s4` | Gửi tới user qua kênh trong ứng dụng. | — | — |
| `UC-SUP-07/s5` | Ca chuyển Chờ người dùng; user nhận thông báo (UC-DSH-02). | — | — |
| `UC-SUP-07/A1` | Lưu nháp để gửi sau. | — | — |
| `UC-SUP-07/A2` | Quản lý ca duyệt trước khi gửi với ca nhạy cảm (đã chốt, xem DEC-34). | — | — |
| `UC-SUP-07/E1` | Checklist chưa đạt → chặn gửi, nêu mục chưa đạt. | — | — |
| `UC-SUP-07/E2` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-07/done` | Tin nhắn đã gửi; ca ở trạng thái Chờ người dùng. | — | — |

##### UC-SUP-08 · Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói

- **Mục tiêu:** Chuẩn hóa căn cứ có thể tái kiểm.
- **Số màn:** 10 (bước 5, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã rà soát; có kết quả cần chứng minh.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-08/s1` | Mở Hồ sơ kiểm chứng của ca. | Chữ ký điểm kiểm *, Trạng thái nhận định * | — |
| `UC-SUP-08/s2` | Xem từng mệnh đề cùng căn cứ và mức kiểm chứng. | — | — |
| `UC-SUP-08/s3` | Bấm "Xác minh lại" để chạy lại trên dữ liệu được chia sẻ. | Lý do đóng ca * | — |
| `UC-SUP-08/s4` | Loại bỏ hoặc gắn nhãn mệnh đề không đủ nguồn. | — | — |
| `UC-SUP-08/s5` | Xuất gói kiểm chứng; chuyển sang đóng ca (UC-SUP-12) khi đủ. | — | — |
| `UC-SUP-08/A1` | Mệnh đề không đủ nguồn → Từ chối. | — | — |
| `UC-SUP-08/A2` | Chuyên gia pháp lý ký xác nhận thêm (UC-SUP-11). | — | — |
| `UC-SUP-08/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-08/E2` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-SUP-08/done` | Hồ sơ kiểm chứng và gói xuất. | — | — |

##### UC-SUP-09 · Rà soát lịch chuyển tiếp và phản ví dụ

- **Mục tiêu:** Giúp chuyên viên kiểm tra các kịch bản RCN.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có kế hoạch RCN được chia sẻ trong grant.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-09/s1` | Chuyên viên mở Rà soát lịch. | — | — |
| `UC-SUP-09/s2` | Xem trạng thái từng ngày của từng kịch bản. | Trạng thái kết quả * | — |
| `UC-SUP-09/s3` | Thêm kịch bản/phản ví dụ nếu cần. | Phản ví dụ | — |
| `UC-SUP-09/s4` | Soạn giải thích cho user. | — | — |
| `UC-SUP-09/s5` | Gửi cùng lịch và phản ví dụ đính kèm. | — | — |
| `UC-SUP-09/A1` | Lưu nháp. | — | — |
| `UC-SUP-09/A2` | Chuyển chuyên gia nếu cần ý kiến pháp lý. | — | — |
| `UC-SUP-09/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-09/done` | Phản hồi rà soát lịch gửi user. | — | — |

##### UC-SUP-10 · Tra cứu luật theo phạm vi và Kho phản ví dụ

- **Mục tiêu:** Hỗ trợ nghiên cứu pháp lý trong phạm vi chuyên môn.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã đăng nhập; tổ chức được cấp quyền tra cứu.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-10/s1` | Chọn Tra cứu luật. | Nguyên văn và nguồn chính thức * | — |
| `UC-SUP-10/s2` | Chọn phạm vi và nhập câu tra cứu. | Câu hỏi tra cứu * | — |
| `UC-SUP-10/s3` | Hệ thống trả kết quả từ gói luật đã duyệt và Kho phản ví dụ. | — | — |
| `UC-SUP-10/s4` | Xem căn cứ và phiên bản áp dụng. | — | — |
| `UC-SUP-10/s5` | Lưu kết quả vào ghi chú ca. | — | — |
| `UC-SUP-10/A1` | Ngoài phạm vi chuyên môn → chuyển chuyên gia. | — | — |
| `UC-SUP-10/A2` | Không có kết quả → nêu "chưa có dữ liệu phạm vi này". | — | — |
| `UC-SUP-10/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-SUP-10/done` | Kết quả tra cứu kèm phiên bản; ghi chú ca. | — | — |

##### UC-SUP-11 · Chuyển ca cho chuyên gia pháp lý và nhận ý kiến

- **Mục tiêu:** Nhiệm vụ cần tư cách hành nghề được xử lý đúng người.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-11/s1` | Chuyên viên chọn "Chuyển chuyên gia" và nêu câu hỏi. | Tư cách hành nghề/chứng nhận chuyên viên, Trạng thái ca * | — |
| `UC-SUP-11/s2` | Chuyên gia nhận ca và xem gói trong phạm vi grant. | Chuyên gia nhận ca | — |
| `UC-SUP-11/s3` | Chuyên gia cho ý kiến, có thể yêu cầu bổ sung. | — | — |
| `UC-SUP-11/s4` | Ý kiến gắn vào ca, ghi nhật ký. | — | — |
| `UC-SUP-11/s5` | Chuyên viên dùng ý kiến để phản hồi user (UC-SUP-07). | — | — |
| `UC-SUP-11/A1` | Chuyên gia từ chối → chuyển chuyên gia khác. | — | — |
| `UC-SUP-11/A2` | Cần grant mở rộng → yêu cầu user cấp thêm (UC-SUP-02). | — | — |
| `UC-SUP-11/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-11/done` | Ý kiến chuyên gia gắn với ca. | — | — |

##### UC-SUP-12 · Đóng/mở lại ca và báo cáo ca

- **Mục tiêu:** Kết thúc ca có kiểm soát.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Ca đã xử lý và phản hồi user; checklist đóng ca đạt.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-12/s1` | Chuyên viên đề nghị đóng ca với lý do. | — | — |
| `UC-SUP-12/s2` | Quản lý ca xem lại kết quả và checklist. | — | — |
| `UC-SUP-12/s3` | Quản lý phê duyệt hoặc trả lại. | — | — |
| `UC-SUP-12/s4` | Ca chuyển Đã đóng; grant hết hiệu lực theo cấu hình. | — | — |
| `UC-SUP-12/s5` | Báo cáo ca cập nhật; thông báo user. | Lý do đóng ca *, Trạng thái ca * | — |
| `UC-SUP-12/A1` | Mở lại ca cần grant mới của user. | — | — |
| `UC-SUP-12/A2` | Quản lý trả lại → chuyên viên bổ sung. | — | — |
| `UC-SUP-12/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-12/done` | Ca đã đóng và báo cáo ca. | — | — |

##### UC-SUP-13 · Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức

- **Mục tiêu:** Giám sát hiệu quả mà không lộ cá nhân.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quản lý được ủy quyền; dữ liệu chỉ ở dạng tổng hợp/metadata.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-13/s1` | Chọn loại báo cáo ca. | Tên tổ chức * | — |
| `UC-SUP-13/s2` | Chọn kỳ và bộ lọc. | Trạng thái ca * | — |
| `UC-SUP-13/s3` | Xem hoặc xuất báo cáo (không có nội dung hồ sơ cá nhân). | — | — |
| `UC-SUP-13/s4` | Quản lý mẫu phản hồi (thêm/sửa/ngừng dùng). | Mẫu phản hồi | — |
| `UC-SUP-13/s5` | Quản lý nhóm/thành viên của tổ chức. | — | — |
| `UC-SUP-13/A1` | Ngoài phạm vi tổ chức → từ chối. | — | — |
| `UC-SUP-13/A2` | Báo cáo cho nhà tài trợ chưa có đặc tả → xem Gap. | — | — |
| `UC-SUP-13/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-SUP-13/done` | Báo cáo tổng hợp; mẫu và nhóm cập nhật. | — | — |

##### UC-SUP-14 · Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ

- **Mục tiêu:** Cho người lao động biết nên liên hệ ai, bằng ngôn ngữ nào và vào giờ nào trước hoặc song song với việc gửi yêu cầu hỗ trợ.
- **Số màn:** 9 (bước 4, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có bối cảnh việc làm hoặc user tự chọn quốc gia.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-SUP-14/s1` | Người dùng mở Tìm kênh hỗ trợ. | Ngôn ngữ cần hỗ trợ, Kênh hỗ trợ đã xác minh (danh bạ) | — |
| `UC-SUP-14/s2` | Hệ thống điền sẵn quốc gia từ bối cảnh việc làm; người dùng chọn ngôn ngữ và loại hỗ trợ. | — | — |
| `UC-SUP-14/s3` | Hệ thống tra danh bạ đã xác minh và hiển thị kết quả. | — | — |
| `UC-SUP-14/s4` | Người dùng xem chi tiết kênh và chọn Chuẩn bị với Rights Agent hoặc Gửi yêu cầu (UC-SUP-01). | Quốc gia cần hỗ trợ *, Loại hỗ trợ, Thời gian hoạt động của kênh | — |
| `UC-SUP-14/A1` | Có dấu hiệu ép buộc/đe dọa → hiển thị ngay hướng dẫn an toàn (UC-AGT-03) trước danh sách. | — | — |
| `UC-SUP-14/A2` | Ngoại tuyến → dùng bản danh bạ đã lưu cục bộ, ghi rõ ngày cập nhật. | — | — |
| `UC-SUP-14/E1` | Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ → hiển thị Chưa có dữ liệu, không gợi ý kênh chưa xác minh. | — | — |
| `UC-SUP-14/E2` | Danh bạ hết hạn → hiển thị cảnh báo, vẫn cho xem. | — | — |
| `UC-SUP-14/done` | Danh sách kênh/tổ chức hỗ trợ đã xác minh. | — | — |

#### Phân hệ PH15 · Wage Radar

##### UC-RAD-03 · Xem tín hiệu tập thể đã qua chính sách công bố

- **Mục tiêu:** Cung cấp tham chiếu thống kê mà không truy ngược cá nhân.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Radar có dữ liệu đủ điều kiện.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-RAD-03/s1` | Mở Ra-đa lương – tín hiệu tập thể. | Trạng thái ô tổng hợp * | — |
| `UC-RAD-03/s2` | Hệ thống tải các ô đã công bố. | — | — |
| `UC-RAD-03/s3` | Hiển thị khoảng và cỡ mẫu. | — | — |
| `UC-RAD-03/s4` | Ẩn ô n<k. | Ngưỡng nhóm tối thiểu k * | — |
| `UC-RAD-03/s5` | Hiển thị so sánh cục bộ. | — | — |
| `UC-RAD-03/A1` | Dữ liệu mô phỏng → gắn nhãn 'Mô phỏng'. | — | — |
| `UC-RAD-03/A2` | Ô dưới ngưỡng k → hiển thị "ẩn – dưới ngưỡng". | — | — |
| `UC-RAD-03/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-RAD-03/done` | Bảng tín hiệu. | — | — |

#### Phân hệ PH17 · Employment Rights Reconstruction (nâng cấp)

##### UC-ERR-01 · Dựng lại quyền lợi (Rights Reconstruction)

- **Mục tiêu:** Tách chênh lệch quan sát khỏi khoảng quyền lợi và nêu rõ giả thuyết.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có kết quả đối chiếu.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ERR-01/s1` | Mở Dựng lại quyền lợi. | Đơn vị quyền lợi mô phỏng (CU), Cận dưới khoảng quyền lợi, Cận trên khoảng quyền lợi | — |
| `UC-ERR-01/s2` | Hệ thống dựng đồ thị. | — | — |
| `UC-ERR-01/s3` | Sinh và kiểm tra giả thuyết. | Mã giả thuyết *, Trạng thái giả thuyết * | — |
| `UC-ERR-01/s4` | Hiển thị khoảng và bảng giả thuyết. | — | — |
| `UC-ERR-01/s5` | Hiển thị điều thu hẹp khoảng. | — | — |
| `UC-ERR-01/A1` | Không có nghiệm → nêu ràng buộc mâu thuẫn. | — | — |
| `UC-ERR-01/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-ERR-01/E2` | Hết thời gian giải → 'chưa xác định'. | — | — |
| `UC-ERR-01/done` | Khoảng quyền lợi. | — | — |

#### Phân hệ PH18 · Rights Continuity Navigator (nâng cấp)

##### UC-RCN-01 · Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)

- **Mục tiêu:** Kiểm tra kế hoạch có thỏa mọi ràng buộc thời hạn/tư cách/hợp đồng.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Có bối cảnh và quy tắc.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-RCN-01/s1` | Chọn mục tiêu. | Mục tiêu chuyển tiếp *, Ngày mục tiêu, Chân trời tính (ngày) *, Ngày thông báo (mốc 0) * | — |
| `UC-RCN-01/s2` | Nhập mốc. | Hạn cuối, Ngày giấy phép có thể làm | — |
| `UC-RCN-01/s3` | Hệ thống kiểm tra. | — | — |
| `UC-RCN-01/s4` | Hiển thị trục thời gian và nhãn. | — | — |
| `UC-RCN-01/s5` | Lưu kịch bản. | Nhóm áp dụng (A/B), Trạng thái kết quả * | — |
| `UC-RCN-01/A1` | Thiếu nhóm áp dụng → Chưa rõ. | — | — |
| `UC-RCN-01/E1` | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khá | — | — |
| `UC-RCN-01/E2` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-RCN-01/done` | Kịch bản. | — | — |

#### Phân hệ PH22 · Quản trị hệ thống & Tổ chức

##### UC-ADM-02 · Quản lý tài khoản người dùng và tổ chức

- **Mục tiêu:** Duy trì danh mục.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ADM-02/s1` | Chọn tài khoản hoặc tổ chức. | Mã tài khoản *, Trạng thái tài khoản *, Tên tổ chức * | — |
| `UC-ADM-02/s2` | Thêm mới hoặc sửa thông tin. | Loại tổ chức * | — |
| `UC-ADM-02/s3` | Gán membership và trạng thái. | — | — |
| `UC-ADM-02/s4` | Xác thực nhiều lớp cho thao tác nhạy cảm. | — | — |
| `UC-ADM-02/s5` | Lưu; ghi audit. | — | — |
| `UC-ADM-02/A1` | — | — | — |
| `UC-ADM-02/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-ADM-02/done` | Tài khoản. | — | — |

##### UC-ADM-03 · Đăng ký tổ chức và xác minh chuyên viên

- **Mục tiêu:** Đảm bảo chỉ người đủ điều kiện có quyền.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Hồ sơ.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ADM-03/s1` | Tổ chức hoặc chuyên viên nộp hồ sơ. | Tư cách hành nghề/chứng nhận chuyên viên, Tên tổ chức * | — |
| `UC-ADM-03/s2` | Admin kiểm tra giấy tờ. | — | — |
| `UC-ADM-03/s3` | Admin phê duyệt hoặc từ chối kèm lý do. | — | — |
| `UC-ADM-03/s4` | Gán role (Specialist/Manager/Legal Expert). | Role được gán * | — |
| `UC-ADM-03/s5` | Thông báo kết quả; tạo nhật ký. | Trạng thái xác minh * | — |
| `UC-ADM-03/A1` | Từ chối → nộp lại. | — | — |
| `UC-ADM-03/A2` | Bổ sung hồ sơ → quay lại bước kiểm tra. | — | — |
| `UC-ADM-03/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-ADM-03/done` | Kết quả xác minh. | — | — |

### 11.3 Quản trị hệ thống

#### Phân hệ PH01 · Tài khoản, Onboarding & Bối cảnh việc làm

##### UC-AUT-02 · Đăng ký, đăng nhập & quản lý phiên theo role

- **Mục tiêu:** Xác thực người dùng với mức bảo đảm tăng theo role và duy trì phiên an toàn.
- **Số màn:** 11 (bước 5, thay thế 2, ngoại lệ 3, hoàn tất 1)
- **Điều kiện tiên quyết:** Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUT-02/s1` | User chọn đăng ký/đăng nhập; chọn passkey hoặc khóa bảo mật. | Mã tổ chức của tài khoản | — |
| `UC-AUT-02/s2` | Hệ thống xác thực theo OIDC (mã ủy quyền + PKCE), gán role và phạm vi. | — | — |
| `UC-AUT-02/s3` | Với Specialist/Admin: yêu cầu MFA chống phishing, thiết lập phiên ngắn. | Tên hiển thị * | — |
| `UC-AUT-02/s4` | Hệ thống mở workspace theo role (User/Specialist/Admin) trên Web hoặc App. | — | — |
| `UC-AUT-02/s5` | Thao tác nhạy cảm (chia sẻ, xuất, phát hành, quản trị) yêu cầu xác thực lại. | Phương thức xác thực * | — |
| `UC-AUT-02/A1` | User không có email ổn định → dùng phương án khôi phục không phụ thuộc email (đã chốt, xem DEC-02). | — | — |
| `UC-AUT-02/A2` | Người thân đăng nhập bằng tài khoản User qua lời mời (UC-DBT-06). | — | — |
| `UC-AUT-02/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-AUT-02/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-AUT-02/E3` | Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro. | — | — |
| `UC-AUT-02/done` | Phiên đăng nhập; token theo role. | — | — |

##### UC-AUT-04 · Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)

- **Mục tiêu:** Cho mọi role thiết lập ngôn ngữ giao diện, ngôn ngữ nơi làm việc, múi giờ và kênh thông báo để kết quả, bản nháp song ngữ và kỳ lương hiển thị đúng ngữ cảnh.
- **Số màn:** 11 (bước 6, thay thế 2, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUT-04/s1` | Người dùng mở Cài đặt tài khoản. | Tên hiển thị * | — |
| `UC-AUT-04/s2` | Hệ thống hiển thị giá trị hiện tại của từng trường. | — | — |
| `UC-AUT-04/s3` | Người dùng sửa một hoặc nhiều trường. | — | — |
| `UC-AUT-04/s4` | Hệ thống kiểm tra giá trị theo danh mục (Language Pack, múi giờ). | — | — |
| `UC-AUT-04/s5` | Lưu cục bộ; nếu đổi múi giờ thì đánh dấu stale các kết quả phụ thuộc kỳ/ca. | Múi giờ *, Kênh nhận thông báo | — |
| `UC-AUT-04/s6` | Giao diện đổi ngôn ngữ ngay. | Ngôn ngữ giao diện *, Ngôn ngữ nơi làm việc | — |
| `UC-AUT-04/A1` | Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị nhãn bản dịch chưa được chuyên gia xác nhận. | — | — |
| `UC-AUT-04/A2` | Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ. | — | — |
| `UC-AUT-04/E1` | Kênh Email chọn khi chưa có tài khoản → chặn và giải thích. | — | — |
| `UC-AUT-04/E2` | Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường. | — | — |
| `UC-AUT-04/done` | Hồ sơ cài đặt tài khoản đã cập nhật. | — | — |

##### UC-AUT-05 · Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái

- **Mục tiêu:** Cho chuyên viên đề nghị cấp quyền Support Specialist và theo dõi kết quả xác minh, vì quyền chuyên viên không được tự đăng ký.
- **Số màn:** 12 (bước 6, thay thế 2, ngoại lệ 3, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã đăng ký tài khoản (UC-AUT-02).

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUT-05/s1` | Chuyên viên mở màn hình Xác minh tư cách. | Tư cách hành nghề/chứng nhận chuyên viên, Trạng thái xác minh tư cách chuyên viên *, Ghi chú xác minh | — |
| `UC-AUT-05/s2` | Chọn tổ chức hoặc đề nghị đăng ký tổ chức mới. | Tổ chức đề nghị liên kết *, Tên tổ chức * | — |
| `UC-AUT-05/s3` | Tải chứng nhận tư cách và chọn nhóm quyền đề nghị. | — | — |
| `UC-AUT-05/s4` | Gửi hồ sơ; trạng thái chuyển Chờ xác minh. | — | — |
| `UC-AUT-05/s5` | Admin xử lý ở UC-ADM-03; hệ thống thông báo kết quả (UC-DSH-02). | — | — |
| `UC-AUT-05/s6` | Khi Đã xác minh, chuyên viên được truy cập Support Workspace theo nhóm quyền được gán. | Role được gán * | — |
| `UC-AUT-05/A1` | Admin yêu cầu bổ sung → trạng thái Cần bổ sung; chuyên viên nộp lại. | — | — |
| `UC-AUT-05/A2` | Hồ sơ hết hạn → trạng thái Hết hạn; chặn nhận ca mới, ca đang mở giữ chế độ chỉ đọc đến khi gia hạn. | — | — |
| `UC-AUT-05/E1` | Tổ chức chưa được xác minh → hồ sơ chờ xử lý tổ chức trước. | — | — |
| `UC-AUT-05/E2` | Tài liệu không đọc được → yêu cầu tải lại. | — | — |
| `UC-AUT-05/E3` | Bị từ chối → hiển thị ghi chú và không cấp quyền. | — | — |
| `UC-AUT-05/done` | Trạng thái xác minh tư cách chuyên viên. | — | — |

#### Phân hệ PH02 · Tổng quan, Thông báo & Hành trình

##### UC-DSH-02 · Nhận & xử lý thông báo, cảnh báo có lý do

- **Mục tiêu:** Báo cho các role về sự kiện cần chú ý mà không lộ dữ liệu nhạy cảm.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Sự kiện kích hoạt thuộc phạm vi quyền của người nhận.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DSH-02/s1` | Một sự kiện nghiệp vụ xảy ra. | — | — |
| `UC-DSH-02/s2` | Hệ thống tạo thông báo với nội dung trung tính và lý do. | — | — |
| `UC-DSH-02/s3` | Dịch vụ thông báo gửi tới thiết bị/Web của đúng role. | Loại thông báo *, Trạng thái thông báo *, Lý do hiển thị * | — |
| `UC-DSH-02/s4` | Người nhận mở thông báo, hệ thống điều hướng tới màn hình xử lý. | — | — |
| `UC-DSH-02/s5` | Người nhận đánh dấu đã xử lý hoặc bỏ qua. | — | — |
| `UC-DSH-02/A1` | Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng. | — | — |
| `UC-DSH-02/E1` | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | — | — |
| `UC-DSH-02/E2` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-DSH-02/done` | Thông báo, huy hiệu. | — | — |

##### UC-DSH-03 · Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu

- **Mục tiêu:** Cho người dùng biết hệ thống đang ngoại tuyến hay trực tuyến, dữ liệu đã đồng bộ chưa, và vì sao một kết quả đang ở trạng thái Chưa đủ dữ liệu, Stale hoặc Hết hạn quyền.
- **Số màn:** 8 (bước 4, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Ứng dụng đang chạy.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-DSH-03/s1` | Hệ thống theo dõi kết nối và hàng đợi. | — | — |
| `UC-DSH-03/s2` | Hiển thị dải trạng thái ở đầu màn hình. | Trạng thái kết nối * | — |
| `UC-DSH-03/s3` | Người dùng mở chi tiết để xem thao tác chờ và lý do của nhãn trạng thái. | Số thao tác chờ đồng bộ *, Nhãn trạng thái dữ liệu * | — |
| `UC-DSH-03/s4` | Khi có mạng lại, hệ thống đồng bộ theo thứ tự và cập nhật nhãn. | Thời điểm đồng bộ gần nhất | — |
| `UC-DSH-03/A1` | Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện trạng thái cục bộ. | — | — |
| `UC-DSH-03/E1` | Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ. | — | — |
| `UC-DSH-03/E2` | Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu. | — | — |
| `UC-DSH-03/done` | Dải trạng thái và chi tiết hàng chờ. | — | — |

#### Phân hệ PH06 · GuardProof – Kiểm chứng nhận định

##### UC-GRD-01 · Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')

- **Mục tiêu:** Cho phép user và chuyên viên kiểm tra lại mọi nhận định.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-GRD-01/s1` | Chọn 'Vì sao?'. | Mã nhận định *, Trạng thái nhận định *, Tham chiếu chứng cứ * | — |
| `UC-GRD-01/s2` | Hệ thống hiển thị nguồn, quy tắc, phép tính, dữ liệu thiếu và giới hạn. | — | — |
| `UC-GRD-01/s3` | Cho phép mở từng căn cứ. | — | — |
| `UC-GRD-01/s4` | Hiển thị mức kiểm chứng đã đạt. | Quy tắc và phiên bản được dẫn, Mã băm dấu vết phép tính *, Dữ liệu thiếu và giới hạn * | — |
| `UC-GRD-01/s5` | Có thể đưa vào Case Pack. | — | — |
| `UC-GRD-01/A1` | Không tái lập được → hiển thị mức kiểm chứng từng phần. | — | — |
| `UC-GRD-01/E1` | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | — | — |
| `UC-GRD-01/E2` | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | — | — |
| `UC-GRD-01/done` | Gói căn cứ: nguồn, quy tắc, phép tính, dữ liệu thiếu, giới hạn, mức kiểm chứng. | — | — |

#### Phân hệ PH15 · Wage Radar

##### UC-RAD-04 · Quản trị chính sách Wage Radar

- **Mục tiêu:** Đặt giới hạn công bố an toàn.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Được cấp quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-RAD-04/s1` | Mở chính sách Wage Radar. | — | — |
| `UC-RAD-04/s2` | Chỉnh tham số (k, ε, chu kỳ, nhóm được công bố). | Ngưỡng nhóm tối thiểu k *, Ngân sách riêng tư ε * | — |
| `UC-RAD-04/s3` | Mô phỏng tác động trên dữ liệu tổng hợp. | — | — |
| `UC-RAD-04/s4` | Gửi phê duyệt theo quy định tách vai (đã chốt, xem DEC-32). | Thời hạn lưu báo cáo * | — |
| `UC-RAD-04/s5` | Sau khi xác nhận → áp dụng; ghi nhật ký audit. | Chế độ Radar * | — |
| `UC-RAD-04/A1` | Giảm k dưới ngưỡng an toàn → chặn. | — | — |
| `UC-RAD-04/A2` | Chế độ B (bị chặn trong báo cáo) → không cho bật. | — | — |
| `UC-RAD-04/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-RAD-04/done` | Chính sách. | — | — |

##### UC-RAD-05 · Tổng hợp và công bố tín hiệu theo ngưỡng

- **Mục tiêu:** Chỉ công bố ô đủ điều kiện.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Báo cáo đủ.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-RAD-05/s1` | Nhận báo cáo qua Cổng. | — | — |
| `UC-RAD-05/s2` | Loại bản trùng/không hợp lệ. | — | — |
| `UC-RAD-05/s3` | Cộng dồn theo ô (ngành, vùng, kỳ). | Ngưỡng nhóm tối thiểu k * | — |
| `UC-RAD-05/s4` | Áp ngưỡng k và ngân sách ε. | Ngân sách riêng tư ε * | — |
| `UC-RAD-05/s5` | Công bố ô đủ điều kiện; ghi nhật ký tổng hợp. | Trạng thái ô tổng hợp * | — |
| `UC-RAD-05/A1` | Ô dưới ngưỡng ẩn. | — | — |
| `UC-RAD-05/E1` | Cạn ngân sách → dừng công bố. | — | — |
| `UC-RAD-05/done` | Tín hiệu. | — | — |

#### Phân hệ PH19 · Knowledge Admin & Law Pack Studio

##### UC-KNW-01 · Quản lý nguồn luật và dữ liệu Global

- **Mục tiêu:** Cung cấp danh mục nền cho Law Pack.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Editor có quyền tri thức; danh mục thẩm quyền đã khai báo.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-KNW-01/s1` | Chọn danh mục nguồn. | Mã nguồn luật * | — |
| `UC-KNW-01/s2` | Thêm hoặc sửa nguồn. | — | — |
| `UC-KNW-01/s3` | Gán thẩm quyền và phạm vi. | Mã thẩm quyền (quốc gia/vùng/hành lang) * | — |
| `UC-KNW-01/s4` | Lưu nháp. | Loại gói * | — |
| `UC-KNW-01/s5` | Ghi audit; Reviewer thấy khi duyệt bản kế tiếp. | — | — |
| `UC-KNW-01/A1` | Nguồn trùng → từ chối và gợi ý bản có sẵn. | — | — |
| `UC-KNW-01/A2` | Nguồn mất hiệu lực → đánh dấu ngừng dùng. | — | — |
| `UC-KNW-01/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-KNW-01/done` | Danh mục. | — | — |

##### UC-KNW-02 · Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian)

- **Mục tiêu:** Biến luật thành quy tắc có phiên bản.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có nguồn luật.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-KNW-02/s1` | Tạo phiên bản Law Pack mới. | Phiên bản Law Pack *, Thứ tự ưu tiên áp dụng * | — |
| `UC-KNW-02/s2` | Soạn quy tắc theo Rule DSL gắn nguồn luật. | Mã quy tắc *, Nội dung quy tắc (Rule DSL) *, Ngày hiệu lực quy tắc * | — |
| `UC-KNW-02/s3` | Đặt hiệu lực (thời điểm có hiệu lực, thời điểm ghi nhận). | Ngày ghi nhận vào hệ thống * | — |
| `UC-KNW-02/s4` | Hệ thống kiểm tra cú pháp và xung đột. | — | — |
| `UC-KNW-02/s5` | Lưu nháp. | — | — |
| `UC-KNW-02/A1` | Quy tắc vượt DSL → quy trình thay đổi DSL. | — | — |
| `UC-KNW-02/E1` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-KNW-02/done` | Phiên bản. | — | — |

##### UC-KNW-03 · Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt

- **Mục tiêu:** Bảo đảm quy tắc đúng.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có bản nháp.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-KNW-03/s1` | Chạy kiểm tra cú pháp và xung đột. | — | — |
| `UC-KNW-03/s2` | Chạy bộ test hồi quy. | — | — |
| `UC-KNW-03/s3` | Xem kết quả; sửa lỗi. | Trạng thái quy tắc * | — |
| `UC-KNW-03/s4` | Chạy So sánh tác động (UC-IMP-01). | — | — |
| `UC-KNW-03/s5` | Gửi duyệt khi đạt. | Phiên bản Law Pack * | — |
| `UC-KNW-03/A1` | Không đạt → sửa. | — | — |
| `UC-KNW-03/E1` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-KNW-03/done` | Kết quả kiểm tra. | — | — |

##### UC-KNW-04 · Rà soát và phê duyệt/trả lại (hai người duyệt)

- **Mục tiêu:** Kiểm soát chất lượng.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đã gửi duyệt.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-KNW-04/s1` | Reviewer mở bản chờ duyệt. | Quyết định rà soát * | — |
| `UC-KNW-04/s2` | Xem thay đổi so với bản trước. | — | — |
| `UC-KNW-04/s3` | Xem báo cáo tác động (UC-IMP-01). | Trạng thái phiên bản * | — |
| `UC-KNW-04/s4` | Duyệt hoặc Trả lại kèm lý do. | Lý do trả lại * | — |
| `UC-KNW-04/s5` | Đủ số người duyệt → chuyển Publisher. | — | — |
| `UC-KNW-04/A1` | Trả lại → Editor sửa. | — | — |
| `UC-KNW-04/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-KNW-04/E2` | Reviewer trùng Editor → chặn. | — | — |
| `UC-KNW-04/done` | Quyết định. | — | — |

##### UC-KNW-05 · Ký và phát hành Law Pack

- **Mục tiêu:** Phân phối tri thức an toàn.
- **Số màn:** 9 (bước 5, thay thế 1, ngoại lệ 2, hoàn tất 1)
- **Điều kiện tiên quyết:** Đủ duyệt.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-KNW-05/s1` | Publisher chọn bản đã duyệt. | Trạng thái phiên bản * | — |
| `UC-KNW-05/s2` | Xác thực nhiều lớp và ký bằng khóa. | — | — |
| `UC-KNW-05/s3` | Phát hành lên Registry (Z3). | Chữ ký phát hành * | — |
| `UC-KNW-05/s4` | Thiết bị tải về theo UC-LEG-02. | Hạn khóa/metadata * | — |
| `UC-KNW-05/s5` | Theo dõi tỷ lệ cài và ghi audit. | — | — |
| `UC-KNW-05/A1` | Thu hồi bản đã phát hành → phát hành bản thay thế. | — | — |
| `UC-KNW-05/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-KNW-05/E2` | Metadata hết hạn → chặn. | — | — |
| `UC-KNW-05/done` | Law Pack. | — | — |

#### Phân hệ PH20 · Legal Impact Lab

##### UC-IMP-01 · So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp

- **Mục tiêu:** Biết tác động của thay đổi quy tắc.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có hai phiên bản.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-IMP-01/s1` | Chọn hai phiên bản cần so sánh. | Phiên bản so sánh (từ) *, Phiên bản so sánh (đến) *, Chuyển nhãn trước → sau * | — |
| `UC-IMP-01/s2` | Chạy lại bộ hồ sơ mẫu tổng hợp. | Bộ hồ sơ mẫu tổng hợp * | — |
| `UC-IMP-01/s3` | Xem danh sách kết quả thay đổi. | — | — |
| `UC-IMP-01/s4` | Xem phân bố tác động theo nhóm. | — | — |
| `UC-IMP-01/s5` | Gửi báo cáo cho Reviewer. | — | — |
| `UC-IMP-01/A1` | Không có thay đổi → báo "không tác động". | — | — |
| `UC-IMP-01/E1` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-IMP-01/done` | Báo cáo tác động. | — | — |

##### UC-IMP-02 · Xem phản ví dụ và quyết định phát hành

- **Mục tiêu:** Ra quyết định dựa trên tác động.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có kết quả.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-IMP-02/s1` | Xem phản ví dụ sinh ra. | — | — |
| `UC-IMP-02/s2` | Đánh giá mức chấp nhận. | — | — |
| `UC-IMP-02/s3` | Quyết định phát hành hoặc giữ bản cũ. | Quyết định phát hành * | — |
| `UC-IMP-02/s4` | Gửi quyết định. | Phản ví dụ được tạo | — |
| `UC-IMP-02/s5` | Ghi nhận và thông báo. | — | — |
| `UC-IMP-02/A1` | Giữ bản cũ. | — | — |
| `UC-IMP-02/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-IMP-02/done` | Quyết định phát hành. | — | — |

#### Phân hệ PH21 · Intelligence Studio – Giám sát AI

##### UC-AIS-01 · Giám sát chất lượng AI và GuardProof

- **Mục tiêu:** Theo dõi chất lượng bằng số liệu tổng hợp.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AIS-01/s1` | Mở Giám sát AI. | — | — |
| `UC-AIS-01/s2` | Xem chỉ số chất lượng và tỷ lệ GuardProof từ chối. | — | — |
| `UC-AIS-01/s3` | Xem cảnh báo suy giảm. | — | — |
| `UC-AIS-01/s4` | Điều tra trace trên dữ liệu tổng hợp. | Cờ dữ liệu tổng hợp * | — |
| `UC-AIS-01/s5` | Ghi chú và gửi đề xuất. | Chỉ số đánh giá * | — |
| `UC-AIS-01/A1` | Cảnh báo nghiêm trọng → tạm ngừng mô hình (UC-AIS-02). | — | — |
| `UC-AIS-01/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-AIS-01/done` | Dashboard. | — | — |

##### UC-AIS-02 · Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ

- **Mục tiêu:** Kiểm soát việc dùng LLM.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AIS-02/s1` | Chọn mô hình. | Mã mô hình *, Nhiệm vụ mô hình * | — |
| `UC-AIS-02/s2` | Đăng ký. | Trạng thái mô hình * | — |
| `UC-AIS-02/s3` | Đánh giá. | — | — |
| `UC-AIS-02/s4` | Đưa vào dùng. | — | — |
| `UC-AIS-02/s5` | Ghi audit. | Quyền vai trò mô hình ngôn ngữ * | — |
| `UC-AIS-02/A1` | Gỡ mô hình khỏi danh mục. | — | — |
| `UC-AIS-02/A2` | Quay lại mô hình trước khi đánh giá không đạt. | — | — |
| `UC-AIS-02/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-AIS-02/done` | Danh mục mô hình. | — | — |

##### UC-AIS-03 · Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp

- **Mục tiêu:** Kiểm thử an toàn.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AIS-03/s1` | Chọn bộ test và mô hình. | Chỉ số đánh giá * | — |
| `UC-AIS-03/s2` | Chạy benchmark trên fixture tổng hợp. | Cờ dữ liệu tổng hợp * | — |
| `UC-AIS-03/s3` | Xem trace từng ca. | — | — |
| `UC-AIS-03/s4` | So sánh với lần trước. | — | — |
| `UC-AIS-03/s5` | Lưu báo cáo. | — | — |
| `UC-AIS-03/A1` | — | — | — |
| `UC-AIS-03/E1` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-AIS-03/done` | Báo cáo benchmark. | — | — |

#### Phân hệ PH22 · Quản trị hệ thống & Tổ chức

##### UC-ADM-01 · Xem dashboard hệ thống và giám sát vận hành

- **Mục tiêu:** Nắm tình trạng hệ thống.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ADM-01/s1` | Mở dashboard vận hành. | — | — |
| `UC-ADM-01/s2` | Xem chỉ số sức khỏe dịch vụ, hàng đợi, lỗi. | — | — |
| `UC-ADM-01/s3` | Xem các cảnh báo đang mở. | — | — |
| `UC-ADM-01/s4` | Chọn sự cố để xem chi tiết (UC-ADM-06). | Trạng thái tài khoản *, Mã sự cố * | — |
| `UC-ADM-01/s5` | Ghi chú và đóng cảnh báo đã xử lý. | Mức độ sự cố * | — |
| `UC-ADM-01/A1` | — | — | — |
| `UC-ADM-01/E1` | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | — | — |
| `UC-ADM-01/done` | Dashboard vận hành (không chứa nội dung hồ sơ cá nhân). | — | — |

##### UC-ADM-02 · Quản lý tài khoản người dùng và tổ chức

- **Mục tiêu:** Duy trì danh mục.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ADM-02/s1` | Chọn tài khoản hoặc tổ chức. | Mã tài khoản *, Trạng thái tài khoản *, Tên tổ chức * | — |
| `UC-ADM-02/s2` | Thêm mới hoặc sửa thông tin. | Loại tổ chức * | — |
| `UC-ADM-02/s3` | Gán membership và trạng thái. | — | — |
| `UC-ADM-02/s4` | Xác thực nhiều lớp cho thao tác nhạy cảm. | — | — |
| `UC-ADM-02/s5` | Lưu; ghi audit. | — | — |
| `UC-ADM-02/A1` | — | — | — |
| `UC-ADM-02/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-ADM-02/done` | Tài khoản. | — | — |

##### UC-ADM-03 · Đăng ký tổ chức và xác minh chuyên viên

- **Mục tiêu:** Đảm bảo chỉ người đủ điều kiện có quyền.
- **Số màn:** 9 (bước 5, thay thế 2, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Hồ sơ.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ADM-03/s1` | Tổ chức hoặc chuyên viên nộp hồ sơ. | Tư cách hành nghề/chứng nhận chuyên viên, Tên tổ chức * | — |
| `UC-ADM-03/s2` | Admin kiểm tra giấy tờ. | — | — |
| `UC-ADM-03/s3` | Admin phê duyệt hoặc từ chối kèm lý do. | — | — |
| `UC-ADM-03/s4` | Gán role (Specialist/Manager/Legal Expert). | Role được gán * | — |
| `UC-ADM-03/s5` | Thông báo kết quả; tạo nhật ký. | Trạng thái xác minh * | — |
| `UC-ADM-03/A1` | Từ chối → nộp lại. | — | — |
| `UC-ADM-03/A2` | Bổ sung hồ sơ → quay lại bước kiểm tra. | — | — |
| `UC-ADM-03/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-ADM-03/done` | Kết quả xác minh. | — | — |

##### UC-ADM-04 · Phân quyền role và permission

- **Mục tiêu:** Kiểm soát quyền.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ADM-04/s1` | Chọn tài khoản. | Mã tài khoản * | — |
| `UC-ADM-04/s2` | Chọn role/permission cần gán hoặc gỡ. | Role được gán * | — |
| `UC-ADM-04/s3` | Hệ thống kiểm tra tách vai (người soạn ≠ người duyệt; Admin không đọc hồ sơ cá nhân). | — | — |
| `UC-ADM-04/s4` | Security & Audit Admin phê duyệt thay đổi phân quyền nhạy cảm (đã chốt, xem DEC-32). | — | — |
| `UC-ADM-04/s5` | Lưu; ghi audit. | — | — |
| `UC-ADM-04/A1` | — | — | — |
| `UC-ADM-04/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-ADM-04/done` | Phân quyền. | — | — |

##### UC-ADM-05 · Cấu hình chức năng, gói dịch vụ và thông báo hệ thống

- **Mục tiêu:** Điều chỉnh sản phẩm.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ADM-05/s1` | Chọn nhóm cấu hình (chức năng, gói dịch vụ, thông báo hệ thống). | Cấu hình chức năng *, Gói dịch vụ/thuê bao, Nội dung thông báo hệ thống | — |
| `UC-ADM-05/s2` | Sửa giá trị. | — | — |
| `UC-ADM-05/s3` | Xem trước ảnh hưởng. | — | — |
| `UC-ADM-05/s4` | Xác thực và lưu. | — | — |
| `UC-ADM-05/s5` | Ghi audit; áp dụng theo thời gian đặt. | — | — |
| `UC-ADM-05/A1` | Hoàn tác về cấu hình trước. | — | — |
| `UC-ADM-05/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-ADM-05/done` | Cấu hình. | — | — |

##### UC-ADM-06 · Theo dõi hàng đợi và xử lý sự cố vận hành

- **Mục tiêu:** Duy trì dịch vụ.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ADM-06/s1` | Nhận cảnh báo hàng đợi/sự cố. | — | — |
| `UC-ADM-06/s2` | Xem chi tiết và mức độ. | — | — |
| `UC-ADM-06/s3` | Xử lý (thử lại, tạm dừng, chuyển hàng đợi). | — | — |
| `UC-ADM-06/s4` | Xác nhận hệ thống ổn định, đóng sự cố. | Mã sự cố *, Mức độ sự cố * | — |
| `UC-ADM-06/s5` | Lập báo cáo sự cố. | — | — |
| `UC-ADM-06/A1` | Sự cố liên quan bảo mật → chuyển UC-AUD-04. | — | — |
| `UC-ADM-06/E1` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-ADM-06/done` | Báo cáo sự cố. | — | — |

##### UC-ADM-07 · Quản lý danh bạ kênh hỗ trợ và tổ chức đã xác minh

- **Mục tiêu:** Cung cấp kênh an toàn cho Rights Agent.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-ADM-07/s1` | Thêm kênh hỗ trợ/tổ chức vào danh bạ. | Kênh hỗ trợ đã xác minh (danh bạ), Tên tổ chức * | — |
| `UC-ADM-07/s2` | Xác minh thông tin và vùng phục vụ. | — | — |
| `UC-ADM-07/s3` | Công bố cho người dùng. | — | — |
| `UC-ADM-07/s4` | Định kỳ rà soát, cập nhật. | — | — |
| `UC-ADM-07/s5` | Ghi audit. | — | — |
| `UC-ADM-07/A1` | Kênh không còn hoạt động → ngừng công bố. | — | — |
| `UC-ADM-07/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-ADM-07/done` | Danh bạ. | — | — |

#### Phân hệ PH23 · Bảo mật, Kiểm toán & Khóa

##### UC-AUD-01 · Xem và điều tra nhật ký kiểm toán

- **Mục tiêu:** Phát hiện truy cập bất thường.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUD-01/s1` | Mở nhật ký kiểm toán. | Sự kiện kiểm toán *, Người thực hiện *, Thời điểm * | — |
| `UC-AUD-01/s2` | Lọc theo người dùng, sự kiện, thời gian. | — | — |
| `UC-AUD-01/s3` | Xem chi tiết (không lộ nội dung hồ sơ cá nhân). | — | — |
| `UC-AUD-01/s4` | Đánh dấu sự kiện cần điều tra. | — | — |
| `UC-AUD-01/s5` | Xuất báo cáo kiểm toán. | — | — |
| `UC-AUD-01/A1` | Phát hiện bất thường → mở sự cố bảo mật (UC-AUD-04). | — | — |
| `UC-AUD-01/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-AUD-01/done` | Nhật ký. | — | — |

##### UC-AUD-02 · Quản lý chính sách đồng ý và bảo mật

- **Mục tiêu:** Duy trì chính sách.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUD-02/s1` | Chọn chính sách đồng ý/bảo mật. | Chính sách đồng ý * | — |
| `UC-AUD-02/s2` | Sửa nội dung, thời hạn mặc định. | Thời hạn lưu metadata * | — |
| `UC-AUD-02/s3` | Trình phê duyệt theo quy định. | — | — |
| `UC-AUD-02/s4` | Áp dụng và thông báo. | — | — |
| `UC-AUD-02/s5` | Ghi audit. | — | — |
| `UC-AUD-02/A1` | Hoàn tác về phiên bản trước. | — | — |
| `UC-AUD-02/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-AUD-02/done` | Chính sách. | — | — |

##### UC-AUD-03 · Quản lý khóa ký và hạn metadata

- **Mục tiêu:** Bảo vệ chuỗi cung ứng gói luật.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Quyền.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUD-03/s1` | Xem danh sách khóa ký và hạn metadata. | Hạn khóa/metadata *, Mã khóa ký * | — |
| `UC-AUD-03/s2` | Nhận cảnh báo sắp hết hạn. | — | — |
| `UC-AUD-03/s3` | Thực hiện xoay khóa/gia hạn metadata. | — | — |
| `UC-AUD-03/s4` | Xác nhận bản mới được Registry công bố. | — | — |
| `UC-AUD-03/s5` | Ghi audit. | — | — |
| `UC-AUD-03/A1` | Khóa nghi bị lộ → thu hồi khẩn cấp (UC-AUD-04). | — | — |
| `UC-AUD-03/E1` | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | — | — |
| `UC-AUD-03/done` | Khóa. | — | — |

##### UC-AUD-04 · Xử lý sự cố bảo mật

- **Mục tiêu:** Ứng phó sự cố.
- **Số màn:** 8 (bước 5, thay thế 1, ngoại lệ 1, hoàn tất 1)
- **Điều kiện tiên quyết:** Có sự cố.

| Mã màn | Mô tả | Trường nhập | Hành động |
|---|---|---|---|
| `UC-AUD-04/s1` | Nhận báo cáo/cảnh báo sự cố bảo mật. | Mã sự cố * | — |
| `UC-AUD-04/s2` | Phân loại mức độ. | — | — |
| `UC-AUD-04/s3` | Khoanh vùng và xử lý. | Mức độ sự cố * | — |
| `UC-AUD-04/s4` | Thông báo bên liên quan theo quy định. | — | — |
| `UC-AUD-04/s5` | Đóng sự cố và lập báo cáo. | — | — |
| `UC-AUD-04/A1` | Sự cố ảnh hưởng dữ liệu người dùng → thông báo người dùng (đã chốt, xem DEC-33). | — | — |
| `UC-AUD-04/E1` | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | — | — |
| `UC-AUD-04/done` | Báo cáo. | — | — |

**Tổng số màn theo use case:** 1043.

## 12. Prototype tương tác

Bản mẫu mô phỏng hành vi thật để kiểm tra luồng trước khi lập trình.

### 12.1 Các bản chạy

| Bản | Phạm vi | Cách chạy |
|---|---|---|
| Dùng thử web (3 vai trò) | Toàn bộ màn web, popup, thông báo, tìm kiếm, ngôn ngữ, menu thu gọn | Bấm Play trên bảng |
| Dùng thử ứng dụng (3 vai trò) | Toàn bộ màn app trên khung điện thoại | Bấm Play |
| Trang chủ và đăng nhập (web, app) | Landing, đăng nhập, đăng ký, khôi phục (web); mở app, giới thiệu, PIN, quyền (app) | Bấm Play; bảng app có danh sách nhảy nhanh tới từng màn |
| Demo toàn luồng (3 vai trò) | Landing → đăng nhập (đã điền tài khoản mẫu) → ứng dụng web → Đăng xuất → landing | Bấm Play hoặc mở toàn màn hình |

### 12.2 Hành vi chung

| Hành động của người dùng | Kết quả |
|---|---|
| Bấm mục menu | Chuyển màn, mục đó sáng, nội dung cuộn về đầu |
| Bấm nhóm menu | Thu/mở nhóm |
| Bấm nút thu gọn menu | Menu về cột biểu tượng và ngược lại |
| Bấm chuông | Mở danh sách thông báo; bấm thông báo → chuyển tới màn liên quan; có nút đánh dấu đã đọc |
| Bấm nút có tên trùng một hộp thoại | Mở hộp thoại đó (nền nhòe); Hủy/nhấn nền đóng |
| Bấm nút xác nhận trong hộp thoại | Đóng hộp thoại, hiện thông báo ngắn |
| Bấm nút có tên trùng một màn | Chuyển tới màn đó |
| Bấm nút khác | Hiện thông báo ngắn "Đã chọn …" (không có nút chết) |
| Bấm chip lọc, phân đoạn, công tắc | Đổi trạng thái chọn |
| Gõ vào ô nhập | Nhập được thật; nội dung giữ khi đổi trạng thái khác trong cùng màn |
| Bấm tài khoản › Đăng xuất (demo toàn luồng) | Về landing, xóa phiên mẫu |

### 12.3 Mô hình trạng thái của bản mẫu

Một trạng thái chung gồm: màn hiện tại, hộp thoại đang mở, menu nhỏ đang mở (thông báo, tìm kiếm, ngôn ngữ, tài khoản), thông báo ngắn, trạng thái thu gọn menu, nhóm đã thu, công tắc, phân đoạn, đã đọc, ngôn ngữ. Dựng thật có thể thay bằng định tuyến (URL theo màn) và kho trạng thái.

### 12.4 Tài khoản mẫu cho demo toàn luồng

| Vai trò | Email mẫu | Mật khẩu mẫu |
|---|---|---|
| Người lao động | nguoi.lao.dong@demo.vn | demo1234 |
| Chuyên viên hỗ trợ | chuyen.vien@demo.vn | demo1234 |
| Quản trị hệ thống | quan.tri@demo.vn | demo1234 |

Chỉ dùng để chạy bản mẫu; **không** phải cơ chế xác thực thật.

## 13. Thông điệp hệ thống và nguyên tắc viết

| Loại | Quy tắc | Ví dụ |
|---|---|---|
| Nút | Động từ nói đúng việc; cùng một hành động giữ một tên xuyên suốt luồng | "Lưu", "Gửi mã", "Thu hồi quyền" (không dùng "OK", "Submit") |
| Lỗi nhập | Nêu thiếu gì và cần gì | "Mật khẩu cần ít nhất 10 ký tự." |
| Lỗi hệ thống | Nêu chuyện gì xảy ra, dữ liệu còn không, làm gì tiếp; không xin lỗi chung chung | "Chưa gửi được. Bản nháp của bạn vẫn còn. Thử lại khi có mạng." |
| Trống | Mời làm việc đầu tiên | "Chưa có hợp đồng. Thêm hợp đồng đầu tiên để so sánh." |
| Thành công | Ngắn, cùng động từ với nút | "Đã lưu" |
| Thiếu dữ liệu | Không dùng số 0 thay | "Chưa đủ dữ liệu" |
| Nguy hiểm | Nêu hậu quả và cách hoàn tác nếu có | "Thu hồi quyền của Anh Hùng. Họ sẽ không xem được ngay." |

Giọng văn: câu ngắn, từ phổ thông, viết hoa chữ đầu câu, không viết hoa toàn bộ, không dùng thuật ngữ kỹ thuật với người lao động. Văn bản chính thức của thông báo lỗi theo mã lỗi trong SRS mục 17 **cần xác nhận**.

## 14. Trợ năng, hiệu năng và kiểm thử giao diện

### 14.1 Trợ năng

- Tương phản chữ/nền tối thiểu 4.5:1 (chữ thường), 3:1 (chữ lớn, biểu tượng).
- Mọi điều khiển dùng được bằng bàn phím; thứ tự Tab theo thứ tự đọc; có viền tiêu điểm nhìn thấy.
- Nút chỉ có biểu tượng phải có nhãn trợ năng (ví dụ "Hiện mật khẩu", "Quay lại", "Đóng").
- Công tắc có vai trò `switch`; ô mã 6 số có nhãn từng ô.
- Không dùng màu làm thông tin duy nhất.
- Vùng chạm tối thiểu 44×44 px trên app.
- Tôn trọng "giảm chuyển động" và cỡ chữ hệ thống.

### 14.2 Hiệu năng giao diện (mục tiêu đề xuất, **cần xác nhận**)

- Màn đầu hiển thị nội dung chính trong ≤ 2.5 s trên mạng 4G trung bình.
- Biểu đồ và bảng lớn tải theo từng khối; hiện khung xương khi chờ.
- Ảnh minh họa dùng SVG; font có dự phòng để không nhảy bố cục.

### 14.3 Danh sách kiểm thử giao diện

| Mã | Kiểm tra | Kết quả mong đợi |
|---|---|---|
| UIT-01 | So sánh từng màn với file thiết kế ở 1534 px và 390 px | Khớp bố cục, màu, chữ |
| UIT-02 | Thay đổi chiều rộng 1440 → 1180 → 760 → 390 px | Bố cục chuyển đúng điểm ngắt; không cuộn ngang |
| UIT-03 | Duyệt bằng bàn phím toàn bộ landing và xác thực | Tiêu điểm thấy được, không bẫy |
| UIT-04 | Gõ tiếng Việt đủ dấu vào mọi ô | Hiển thị đúng, không mất dấu |
| UIT-05 | Lỗi nhập ở mọi form xác thực | Hiện thông báo đúng, giữ dữ liệu |
| UIT-06 | Bật giảm chuyển động | Mọi hiệu ứng tự chạy dừng |
| UIT-07 | Mở/đóng từng hộp thoại, nhấn nền, Esc | Đóng đúng, tiêu điểm trả về nút gọi |
| UIT-08 | Mọi nút trong demo | Không có nút chết |
| UIT-09 | Mất mạng giữa form | Dữ liệu nhập còn, báo rõ cách thử lại |
| UIT-10 | Ngôn ngữ dài (Tiếng Việt, ภาษาไทย, မြန်မာ) | Không tràn, không cắt chữ |

## 15. Truy vết use case và màn hình

| Use case | Tên | Role | Màn thiết kế liên kết (mã tham chiếu) | Số màn theo bước |
|---|---|---|---|---|
| UC-AUT-01 | Onboarding & thiết lập hồ sơ ban đầu | Người lao động | HX01 | 10 |
| UC-AUT-02 | Đăng ký, đăng nhập & quản lý phiên theo role | Người lao động | HX01, HX14 | 11 |
| UC-AUT-03 | Quản lý bối cảnh việc làm (EmploymentContext) theo thời gian | Người lao động | HX02 | 9 |
| UC-AUT-04 | Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo) | Người lao động | HX13 | 11 |
| UC-DSH-01 | Xem tổng quan hành trình & việc cần làm | Người lao động | UI-01, UI-17, UI-18 | 9 |
| UC-DSH-02 | Nhận & xử lý thông báo, cảnh báo có lý do | Người lao động | HX03, HX20, HX31 | 9 |
| UC-DSH-03 | Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu | Người lao động | HX31 | 8 |
| UC-CON-01 | Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị | Người lao động | UI-02 | 11 |
| UC-CON-02 | Xác nhận/sửa trường điều khoản và đối chiếu bản gốc | Người lao động | UI-02 | 9 |
| UC-CON-03 | So sánh phiên bản hợp đồng/phụ lục theo điều khoản | Người lao động | HX04 | 9 |
| UC-CON-04 | So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng) | Người lao động | HX04 | 9 |
| UC-LOG-01 | Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến) | Người lao động | UI-08 | 10 |
| UC-LOG-02 | Đính kèm bằng chứng cho sự kiện giờ làm | Người lao động | UI-04, UI-08 | 11 |
| UC-LOG-03 | Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo | Người lao động | UI-01, UI-08, UI-17 | 10 |
| UC-LOG-04 | Hiệu chỉnh sự kiện sau khi khóa kỳ | Người lao động | HX05 | 8 |
| UC-PAY-01 | Nhập phiếu lương và trích xuất thành phần | Người lao động | UI-03 | 11 |
| UC-PAY-02 | Đối chiếu bốn nguồn theo kỳ lương | Người lao động | UI-01, UI-03, UI-17 | 10 |
| UC-PAY-03 | Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu | Người lao động | UI-03 | 10 |
| UC-PAY-04 | Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi | Người lao động | — | 8 |
| UC-GRD-01 | Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?') | Người lao động | UI-03, UI-07, UI-25 | 9 |
| UC-EVI-01 | Thêm chứng cứ vào kho và ghi vào chuỗi mã băm | Người lao động | UI-04 | 9 |
| UC-EVI-02 | Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi | Người lao động | UI-04, UI-17 | 9 |
| UC-EVI-03 | Lập và xuất Case Pack (gói chứng cứ có chọn lọc) | Người lao động | UI-04 | 10 |
| UC-EVI-04 | Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ) | Người lao động | HX11 | 10 |
| UC-SHR-01 | Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE) | Người lao động | UI-04, UI-07, UI-22 | 12 |
| UC-SHR-02 | Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra | Người lao động | UI-22 | 10 |
| UC-LEG-01 | Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm | Người lao động | UI-06 | 9 |
| UC-LEG-02 | Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ | Người lao động | UI-06 | 10 |
| UC-LEG-03 | Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi | Người lao động | HX09 | 10 |
| UC-AGT-01 | Hỏi đáp có kiểm chứng với Rights Agent | Người lao động | UI-07, HX07 | 10 |
| UC-AGT-02 | Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động | Người lao động | UI-03, UI-07 | 10 |
| UC-AGT-03 | Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn | Người lao động | HX08 | 9 |
| UC-SUP-01 | Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ | Người lao động | UI-07, HX06 | 10 |
| UC-SUP-02 | Theo dõi ca và trả lời yêu cầu bổ sung/giải thích | Người lao động | UI-19, HX06 | 9 |
| UC-SUP-14 | Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ | Người lao động | HX07 | 9 |
| UC-TWN-01 | Mô phỏng kịch bản thu nhập – chi phí | Người lao động | UI-05 | 9 |
| UC-TWN-02 | So sánh lời đề nghị việc làm nhiều quốc gia | Người lao động | HX10 | 9 |
| UC-CST-01 | Ghi nhận và phân loại chi phí di cư | Người lao động | UI-09 | 9 |
| UC-CST-02 | Đối chiếu khoản phí với hợp đồng và quy tắc hành lang | Người lao động | UI-09 | 9 |
| UC-DBT-01 | Quản lý sổ khoản vay và lịch trả nợ | Người lao động | UI-10 | 9 |
| UC-DBT-02 | Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu | Người lao động | UI-10 | 9 |
| UC-DBT-03 | Kiểm tra chịu áp lực kế hoạch trả nợ | Người lao động | UI-05, UI-10 | 8 |
| UC-DBT-04 | Mời người thân và cấp quyền xem theo từng mục | Người lao động | UI-16, UI-18 | 9 |
| UC-DBT-05 | Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập | Người lao động | UI-16 | 8 |
| UC-DBT-06 | Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ | Người lao động | HX12 | 9 |
| UC-RAD-01 | Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý) | Người lao động | UI-11 | 10 |
| UC-RAD-02 | Gửi báo cáo ẩn danh qua Cổng gửi ra | Người lao động | UI-11, UI-22 | 9 |
| UC-RAD-03 | Xem tín hiệu tập thể đã qua chính sách công bố | Người lao động | UI-12, HX17 | 9 |
| UC-SEC-01 | Thiết lập khóa ứng dụng, khóa truy cập và thiết bị | Người lao động | UI-22, UI-18, HX13 | 9 |
| UC-SEC-02 | Tạo, lưu và kiểm tra cụm khôi phục | Người lao động | UI-22 | 9 |
| UC-SEC-03 | Quản lý quyền riêng tư và đồng ý | Người lao động | UI-22, HX13 | 9 |
| UC-SEC-04 | Xuất toàn bộ dữ liệu và xóa dữ liệu | Người lao động | UI-22 | 10 |
| UC-ERR-01 | Dựng lại quyền lợi (Rights Reconstruction) | Người lao động | UI-23 | 9 |
| UC-ERR-02 | Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau | Người lao động | UI-24 | 8 |
| UC-RCN-01 | Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator) | Người lao động | UI-27 | 9 |
| UC-RCN-02 | Xem lịch thử, phản ví dụ và việc cần làm | Người lao động | UI-27 | 9 |
| UC-AUT-02 | Đăng ký, đăng nhập & quản lý phiên theo role | Chuyên viên hỗ trợ | HX01, HX14 | 11 |
| UC-AUT-04 | Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo) | Chuyên viên hỗ trợ | HX13 | 11 |
| UC-AUT-05 | Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái | Chuyên viên hỗ trợ | HX14 | 12 |
| UC-DSH-02 | Nhận & xử lý thông báo, cảnh báo có lý do | Chuyên viên hỗ trợ | HX03, HX20, HX31 | 9 |
| UC-DSH-03 | Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu | Chuyên viên hỗ trợ | HX31 | 8 |
| UC-GRD-01 | Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?') | Chuyên viên hỗ trợ | UI-03, UI-07, UI-25 | 9 |
| UC-SHR-01 | Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE) | Chuyên viên hỗ trợ | UI-04, UI-07, UI-22 | 12 |
| UC-SHR-02 | Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra | Chuyên viên hỗ trợ | UI-22 | 10 |
| UC-LEG-01 | Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm | Chuyên viên hỗ trợ | UI-06 | 9 |
| UC-SUP-01 | Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ | Chuyên viên hỗ trợ | UI-07, HX06 | 10 |
| UC-SUP-02 | Theo dõi ca và trả lời yêu cầu bổ sung/giải thích | Chuyên viên hỗ trợ | UI-19, HX06 | 9 |
| UC-SUP-03 | Tiếp nhận ca và phân loại hàng đợi | Chuyên viên hỗ trợ | UI-13, UI-19 | 10 |
| UC-SUP-04 | Phân công, đặt ưu tiên và chuyển ca | Chuyên viên hỗ trợ | HX15 | 9 |
| UC-SUP-05 | Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm | Chuyên viên hỗ trợ | UI-13 | 10 |
| UC-SUP-06 | Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant | Chuyên viên hỗ trợ | UI-13, UI-25 | 10 |
| UC-SUP-07 | Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng | Chuyên viên hỗ trợ | UI-19 | 10 |
| UC-SUP-08 | Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói | Chuyên viên hỗ trợ | UI-25 | 10 |
| UC-SUP-09 | Rà soát lịch chuyển tiếp và phản ví dụ | Chuyên viên hỗ trợ | UI-28 | 9 |
| UC-SUP-10 | Tra cứu luật theo phạm vi và Kho phản ví dụ | Chuyên viên hỗ trợ | UI-13 | 9 |
| UC-SUP-11 | Chuyển ca cho chuyên gia pháp lý và nhận ý kiến | Chuyên viên hỗ trợ | HX16 | 9 |
| UC-SUP-12 | Đóng/mở lại ca và báo cáo ca | Chuyên viên hỗ trợ | UI-25, HX18 | 9 |
| UC-SUP-13 | Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức | Chuyên viên hỗ trợ | UI-13, HX19 | 9 |
| UC-SUP-14 | Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ | Chuyên viên hỗ trợ | HX07 | 9 |
| UC-RAD-03 | Xem tín hiệu tập thể đã qua chính sách công bố | Chuyên viên hỗ trợ | UI-12, HX17 | 9 |
| UC-ERR-01 | Dựng lại quyền lợi (Rights Reconstruction) | Chuyên viên hỗ trợ | UI-23 | 9 |
| UC-RCN-01 | Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator) | Chuyên viên hỗ trợ | UI-27 | 9 |
| UC-ADM-02 | Quản lý tài khoản người dùng và tổ chức | Chuyên viên hỗ trợ | HX21 | 8 |
| UC-ADM-03 | Đăng ký tổ chức và xác minh chuyên viên | Chuyên viên hỗ trợ | UI-21, HX14, HX21 | 9 |
| UC-AUT-02 | Đăng ký, đăng nhập & quản lý phiên theo role | Quản trị hệ thống | HX01, HX14 | 11 |
| UC-AUT-04 | Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo) | Quản trị hệ thống | HX13 | 11 |
| UC-AUT-05 | Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái | Quản trị hệ thống | HX14 | 12 |
| UC-DSH-02 | Nhận & xử lý thông báo, cảnh báo có lý do | Quản trị hệ thống | HX03, HX20, HX31 | 9 |
| UC-DSH-03 | Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu | Quản trị hệ thống | HX31 | 8 |
| UC-GRD-01 | Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?') | Quản trị hệ thống | UI-03, UI-07, UI-25 | 9 |
| UC-RAD-04 | Quản trị chính sách Wage Radar | Quản trị hệ thống | HX24 | 9 |
| UC-RAD-05 | Tổng hợp và công bố tín hiệu theo ngưỡng | Quản trị hệ thống | UI-12 | 8 |
| UC-KNW-01 | Quản lý nguồn luật và dữ liệu Global | Quản trị hệ thống | HX23 | 9 |
| UC-KNW-02 | Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian) | Quản trị hệ thống | UI-14 | 8 |
| UC-KNW-03 | Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt | Quản trị hệ thống | UI-14 | 8 |
| UC-KNW-04 | Rà soát và phê duyệt/trả lại (hai người duyệt) | Quản trị hệ thống | UI-14, UI-26, UI-21 | 9 |
| UC-KNW-05 | Ký và phát hành Law Pack | Quản trị hệ thống | UI-14 | 9 |
| UC-IMP-01 | So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp | Quản trị hệ thống | UI-26 | 8 |
| UC-IMP-02 | Xem phản ví dụ và quyết định phát hành | Quản trị hệ thống | UI-26 | 8 |
| UC-AIS-01 | Giám sát chất lượng AI và GuardProof | Quản trị hệ thống | UI-15 | 8 |
| UC-AIS-02 | Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ | Quản trị hệ thống | UI-15 | 9 |
| UC-AIS-03 | Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp | Quản trị hệ thống | UI-15 | 8 |
| UC-ADM-01 | Xem dashboard hệ thống và giám sát vận hành | Quản trị hệ thống | UI-15, UI-20 | 8 |
| UC-ADM-02 | Quản lý tài khoản người dùng và tổ chức | Quản trị hệ thống | HX21 | 8 |
| UC-ADM-03 | Đăng ký tổ chức và xác minh chuyên viên | Quản trị hệ thống | UI-21, HX14, HX21 | 9 |
| UC-ADM-04 | Phân quyền role và permission | Quản trị hệ thống | HX22 | 8 |
| UC-ADM-05 | Cấu hình chức năng, gói dịch vụ và thông báo hệ thống | Quản trị hệ thống | HX26 | 8 |
| UC-ADM-06 | Theo dõi hàng đợi và xử lý sự cố vận hành | Quản trị hệ thống | UI-20, HX27 | 8 |
| UC-ADM-07 | Quản lý danh bạ kênh hỗ trợ và tổ chức đã xác minh | Quản trị hệ thống | HX07, HX29 | 8 |
| UC-AUD-01 | Xem và điều tra nhật ký kiểm toán | Quản trị hệ thống | UI-20, UI-21 | 8 |
| UC-AUD-02 | Quản lý chính sách đồng ý và bảo mật | Quản trị hệ thống | HX25 | 8 |
| UC-AUD-03 | Quản lý khóa ký và hạn metadata | Quản trị hệ thống | UI-14, UI-21, HX30 | 8 |
| UC-AUD-04 | Xử lý sự cố bảo mật | Quản trị hệ thống | HX28 | 8 |

## 16. Hạn chế đã biết và việc cần làm

| # | Hạn chế | Tác động | Đề xuất |
|---|---|---|---|
| 1 | Bản vẽ 28 màn gốc (UI-xx) không đọc được từ file ngoài; thiết kế lại theo tên màn, BRD và menu | Có thể khác ý đồ ban đầu | Đối chiếu với chủ sở hữu mockup gốc và chỉnh |
| 2 | Các màn theo use case (mục 11) sinh tự động từ BRD, bố cục thẻ đơn giản | Chưa đẹp ngang màn chính | Thiết kế tay các luồng ưu tiên (đăng ký, khóa ứng dụng, kiểm tra lương) |
| 3 | Màn theo use case chưa có hộp thoại riêng và biểu đồ | Thiếu chi tiết tương tác | Bổ sung sau khi chốt luồng ưu tiên |
| 4 | Demo toàn luồng mới có phần web; app chưa nối từ mở app tới ứng dụng từng vai trò | Chưa demo liền mạch trên điện thoại | Nối giống bản web |
| 5 | Trạng thái luật theo quốc gia, lời chứng thực, liên kết cửa hàng ứng dụng, trang pháp lý là dữ liệu mẫu | Không dùng làm nội dung thật | Cần xác nhận nội dung chính thức |
| 6 | Mọi liên kết chân trang, nút App Store/Google Play chỉ hiện thông báo | Không có trang đích | Xác định trang đích khi lập trình |
| 7 | Font web có thể không tải được ở môi trường kiểm thử | Hiển thị font dự phòng | Nhúng font hoặc tự lưu trữ khi dựng thật |

— Hết tài liệu —
