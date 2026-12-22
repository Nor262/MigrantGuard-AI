# BRD – HỆ THỐNG MigrantGuard AI

> Tài liệu yêu cầu nghiệp vụ (BRD) của hệ thống MigrantGuard AI, dùng làm căn cứ phát triển. Đi kèm: `SRS.md` (đặc tả hệ thống) và `MO_TA_GIAO_DIEN.md` (đặc tả giao diện).

**Quy ước nhãn:** `[NGUỒN]` = yêu cầu đã được xác định trong tài liệu gốc; `[BA-PT]` = suy ra từ tài liệu gốc; `[BA-ĐX]` = đề xuất bổ sung, chưa được chủ đầu tư phê duyệt; **CẦN XÁC NHẬN** = chưa có căn cứ, tài liệu không tự đặt giá trị.

## Mục lục

1. Tổng quan tài liệu
2. Mục đích xây dựng hệ thống
3. Phạm vi hệ thống
4. Stakeholders và Actors
5. Tổng quan quy trình nghiệp vụ
6. Danh mục Module và phân cấp chức năng
7. Functional Requirements (FR)
8. Use Case Overview
9. Business Rules (BR)
10. Business Process và Workflow
11. CRUD Matrix theo từng module
12. Data Requirements
13. Integration Requirements
14. Non-functional Requirements (NFR)
15. GAP Analysis và chức năng đề xuất bổ sung
16. Open Issues
17. Requirements Traceability Matrix
18. Tổng kết đánh giá mức độ hoàn thiện
19. Yêu cầu giao diện và trải nghiệm người dùng (UI/UX)

## 1. Tổng quan tài liệu

**Mục đích tài liệu:** mô tả đầy đủ yêu cầu nghiệp vụ để nhóm phát triển, kiểm thử và thiết kế xây dựng hệ thống MigrantGuard AI: phạm vi, vai trò, chức năng theo từng use case, quy tắc nghiệp vụ, dữ liệu, tích hợp, yêu cầu phi chức năng và yêu cầu giao diện.

**Đối tượng đọc:** lập trình viên (web, app, máy chủ), kiểm thử viên, thiết kế UI/UX, kiến trúc sư, quản lý dự án, chủ đầu tư.

**Cách đọc:** mục 2–6 cho bối cảnh, phạm vi và vai trò; mục 7–9 cho chức năng và quy tắc; mục 11–14 cho dữ liệu, tích hợp và phi chức năng; mục 15–16 cho điểm còn mở; mục 17 cho truy vết; mục 19 cho yêu cầu giao diện.

**Quy mô:** 91 use case, 3 vai trò hệ thống (11 nhóm quyền), 23 phân hệ, 242 trường dữ liệu, 15 luồng nghiệp vụ, 49 mục GAP, 39 quyết định đã chốt.

## 2. Mục đích xây dựng hệ thống

- Xây dựng MigrantGuard AI: nền tảng giúp người lao động di cư hiểu quyền của mình, lưu bằng chứng, đối chiếu tiền lương và hợp đồng với quy định tại nơi làm việc, và nhận hỗ trợ từ chuyên viên khi cần, trong khi dữ liệu cá nhân vẫn do người lao động kiểm soát.
- Tài liệu này là đầu vào cho đặc tả hệ thống (SRS), thiết kế giao diện, từ điển dữ liệu và thiết kế phân quyền.
- Use case (UC) được nhóm theo mục tiêu nghiệp vụ, không tách từng thao tác. Ba vai trò hệ thống: R01 Người lao động, R02 Chuyên viên hỗ trợ, R03 Quản trị hệ thống; nhóm quyền chi tiết ở mục 4.

**Nguyên tắc nền tảng (nguồn báo cáo §2.3):**

• Dữ liệu thuộc về người lao động, ưu tiên xử lý cục bộ; chia sẻ phải có đồng ý và có thể thu hồi.
• Logic ba giá trị: thiếu dữ liệu ≠ 0, hiển thị “Chưa đủ dữ liệu”; không đưa kết luận pháp lý khi chưa đủ căn cứ.
• Mọi kết quả phải truy vết được tới căn cứ (điều luật, bản ghi, phiên bản gói luật).

**Định vị:** nền tảng trí tuệ pháp lý và tái dựng quyền lợi xuyên biên giới (global-first), không thay phán quyết pháp lý của chuyên gia, không phải hệ thống giám sát bên sử dụng lao động.

## 3. Phạm vi hệ thống

**In Scope:** 23 phân hệ (PH01–PH23) gồm 9 module cá nhân của người lao động, Wage Radar, Support Workspace, Knowledge Admin/Law Pack, Legal Impact Lab, Intelligence Studio, ERR, RCN, quản trị và kiểm toán.

**Out of Scope / chưa rõ:** Thanh toán/billing, báo cáo cho nhà tài trợ, đào tạo người dùng, nghiệp vụ của đơn vị phái cử/bên sử dụng lao động (không có role trong hệ thống) – ghi nhận ở 07_Gap_Analysis.

**Nguyên tắc phạm vi toàn cầu (DEC-40):** BRD không gắn quốc gia, quốc tịch hay hành lang di cư nào; dữ liệu địa phương (luật, mẫu chứng từ, tham số lương/thuế, danh bạ, OCR, tiền tệ) nằm trong Country/Corridor/Law/Language Pack có manifest. Khi chưa có gói được duyệt, hệ thống nêu giới hạn và chuyển chuyên gia, không thay bằng luật nước khác.

**Phạm vi theo giai đoạn:** MVP gồm H01–H18; năng lực nâng cấp (H19–H24: ERR, RCN, Legal Impact Lab, Giám sát AI) thuộc Giai đoạn 2, không chặn MVP (DEC-36, DEC-27).

## 4. Stakeholders và Actors

| Mã Role | Tên Role | Loại | Mô tả | Trách nhiệm | Phạm vi quyền/dữ liệu | Nguồn căn cứ | Trạng thái xác nhận | Sheet | Số UC tham gia | Quyền truy cập mặc định |
|---|---|---|---|---|---|---|---|---|---|---|
| R01 | User – Người lao động (gồm Người thân được cấp quyền) | Role hệ thống | Người lao động di cư (hoặc người chuẩn bị di cư/đổi việc/trở về) và người thân được mời, cùng dùng tài khoản User. Người thân chỉ xem tài nguyên được cấp quyền theo từng mục. | Dùng chín module cá nhân; chọn chia sẻ hồ sơ qua Cổng đồng ý; gửi yêu cầu hỗ trợ; bật/tắt Wage Radar; thiết lập khóa, khôi phục, xuất/xóa dữ liệu. Người thân: nhận lời mời và xem các mục tài chính được cấp. | Chỉ dữ liệu của chính mình (Z0); hồ sơ gửi ra ngoài chỉ theo grant có phạm vi và hạn. Người thân: chỉ các mục được cấp, có thể gia hạn/thu hồi; không xem hợp đồng, nhật ký, vấn đề pháp lý, hồ sơ tranh chấp mặc định. | Báo cáo Bảng 4, §3.1, §16.1, Hình 16 | Có căn cứ | R01_User | 56 | Theo nhóm quyền trong bảng "Nhóm quyền/năng lực" bên dưới; chi tiết ở 02_Ma_tran_Role_UC |
| R02 | Support Specialist – Chuyên viên hỗ trợ | Role hệ thống | Chuyên viên NGO, công đoàn độc lập, nhân viên hỗ trợ, quản lý ca và chuyên gia pháp lý đủ tư cách. Quyền chuyên viên phải được xác minh và phê duyệt, không tự đăng ký. | Tiếp nhận, rà soát và xử lý hồ sơ được giao; trao đổi và yêu cầu bổ sung; chuyển chuyên gia; phân công/ưu tiên/đóng-mở ca (nhóm Case Manager); cho ý kiến pháp lý (nhóm Legal Expert); xem tín hiệu Radar đủ điều kiện. | Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. | Báo cáo Bảng 4, §3.1, §16.1, Hình 13/17/21/24 | Có căn cứ | R02_Support_Specialist | 28 | Theo nhóm quyền trong bảng "Nhóm quyền/năng lực" bên dưới; chi tiết ở 02_Ma_tran_Role_UC |
| R03 | Admin – Quản trị hệ thống, tri thức, AI và bảo mật | Role hệ thống | Quản trị hệ thống, tri thức, AI và bảo mật theo bốn mặt phẳng quyền (Bảng 26). Quyền quản trị phải được xác minh và phê duyệt. Không có quyền đọc nội dung hồ sơ riêng. | Xác minh tổ chức và chuyên viên, phân quyền, quản lý Law Pack (soạn – duyệt – phát hành tách vai), giám sát AI, kiểm toán, quản lý khóa ký và chính sách đồng ý. | Dữ liệu tri thức (Z3), cấu hình, nhật ký; không truy cập nội dung hồ sơ cá nhân; mã hóa đầu cuối là kiểm soát mục tiêu. | Báo cáo Bảng 4, Bảng 26, §14.2, §14.4, §16.1 | Có căn cứ | R03_Admin | 29 | Theo nhóm quyền trong bảng "Nhóm quyền/năng lực" bên dưới; chi tiết ở 02_Ma_tran_Role_UC |

| Nhóm quyền/năng lực thuộc từng Role (KHÔNG phải Role hệ thống; theo Bảng 4: "nhóm năng lực nằm trong ba vai trò") |  |  |  |  |  |  |  |  |  |  |
|---|---|---|---|---|---|---|---|---|---|---|
| Mã nhóm quyền | Tên nhóm quyền | Thuộc Role | Mô tả | Trách nhiệm | Phạm vi quyền/dữ liệu | Nguồn căn cứ | Trạng thái xác nhận | Sheet | Số UC tham gia | Quyền truy cập mặc định |
| R01-A | User – Người lao động | Nhóm quyền trong Role R01 | Người lao động di cư (và người chuẩn bị di cư/đổi việc/trở về) sở hữu và kiểm soát dữ liệu của mình trên thiết bị. | Dùng 9 module cá nhân, chọn chia sẻ hồ sơ, bật/tắt Wage Radar, gửi và theo dõi yêu cầu hỗ trợ, cấp quyền cho người thân. | Chỉ dữ liệu của chính mình; nội dung hồ sơ nằm trên thiết bị (Z0); chỉ rời máy qua Cổng đồng ý (Z1) khi user đồng ý. | Báo cáo §3.1 (Bảng 4), §16.1 | Có căn cứ | R01_User | 55 | Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. |
| R01-B | Người thân được cấp quyền (Family Grantee) | Nhóm quyền trong Role R01 | Người thân của người lao động, dùng tài khoản User kèm grant theo từng mục tài chính. Không phải role/ứng dụng riêng. | Nhận lời mời, xem đúng các mục tài chính được chia sẻ (chỉ đọc, không tải về, không chuyển tiếp) cho tới khi hết hạn/thu hồi. | Chỉ trường được cấp; không thấy toàn bộ thu nhập, hợp đồng, nhật ký, tranh chấp. | Báo cáo §3.1, §16.1 (mục Chia sẻ gia đình), Hình 16 | Có căn cứ | R01_User | 7 | Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. |
| R02-A | Support Specialist – Chuyên viên hỗ trợ | Nhóm quyền trong Role R02 | Chuyên viên NGO, công đoàn độc lập, nhân viên hỗ trợ của tổ chức đã được xác minh. | Tiếp nhận, rà soát hợp đồng/lương/chứng cứ trong hồ sơ được cấp quyền, trao đổi và yêu cầu bổ sung, rà soát lịch, chuyển chuyên gia, xem tín hiệu Radar đủ điều kiện. | Chỉ ca và trường trong grant còn hạn; không tải ngoài grant; không truy ngược cá nhân từ Radar; không tự nhận tư vấn pháp lý. | Báo cáo §3.1, §16.1, Hình 13/17/21/24 | Có căn cứ | R02_Support_Specialist | 26 | Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. |
| R02-B | Case/Team Manager – Quản lý ca & nhóm tổ chức | Nhóm quyền trong Role R02 | Quản lý ca/nhóm thuộc tổ chức hỗ trợ, được ủy quyền phân công và xem báo cáo tổ chức. | Phân công/ưu tiên ca, chuyển chuyên gia, theo dõi tiến độ, quản lý nhóm và mẫu phản hồi, xem báo cáo tổng hợp tổ chức. | Ca và thống kê của tổ chức mình; không vượt quá grant của từng ca. | Báo cáo §3.1 ("quản lý ca"), §16.1 (Quản lý hồ sơ; Báo cáo và tổ chức) [Đã chốt (xem DEC-35): tách nhóm quyền này] | Suy luận hợp lý | R02_Support_Specialist | 15 | Ca và thống kê của tổ chức mình; không vượt grant từng ca. |
| R02-C | Legal Expert – Chuyên gia pháp lý đủ tư cách | Nhóm quyền trong Role R02 | Chuyên gia có tư cách hành nghề, nhận các nhiệm vụ pháp lý được chuyển từ chuyên viên. | Nhận ca được chuyển, cho ý kiến chuyên môn, xác nhận/hiệu chỉnh bản dịch và căn cứ trong phạm vi chuyên môn. | Chỉ ca được chuyển và trường trong grant. | Báo cáo §3.1, §16.1 (Support Workspace) [Đã chốt (xem DEC-35): tách nhóm quyền này] | Suy luận hợp lý | R02_Support_Specialist | 12 | Chỉ ca được chuyển; trường trong grant. |
| R03-A | Admin Hệ thống & Tổ chức | Nhóm quyền trong Role R03 | Quản trị tài khoản, tổ chức, cấu hình, giám sát vận hành. | Quản lý tài khoản/tổ chức, xác minh chuyên viên, phân quyền, cấu hình chức năng/gói dịch vụ/thông báo, giám sát. | Không có khóa giải mã nội dung hồ sơ; không có quyền xuất bản luật. | Báo cáo Bảng 26, §16.1 | Có căn cứ | R03_Admin | 14 | Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. |
| R03-B | Knowledge Editor – Soạn thảo tri thức | Nhóm quyền trong Role R03 | Người soạn nguồn luật, quy tắc, Law Pack. | Quản lý nguồn luật, soạn quy tắc, tạo phiên bản Law Pack, gửi duyệt. | Dữ liệu tri thức công khai (Z3); không truy cập hồ sơ cá nhân; không tự duyệt. | Báo cáo §16.1 (Editor/Reviewer/Publisher tách vai), Bảng 26 | Có căn cứ | R03_Admin | 8 | Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. |
| R03-C | Knowledge Reviewer – Rà soát tri thức | Nhóm quyền trong Role R03 | Người duyệt quy tắc/Law Pack (hai người duyệt độc lập). | Xem thay đổi, tác động, duyệt hoặc trả lại. | Như Editor; không được duyệt bản do chính mình soạn. | Báo cáo Bảng 26; Hình 14 (Người duyệt 1, 2) | Có căn cứ | R03_Admin | 6 | Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. |
| R03-D | Knowledge Publisher – Phát hành tri thức | Nhóm quyền trong Role R03 | Người ký và phát hành Law Pack sau khi đủ duyệt. | Ký (ngưỡng), phát hành, thu hồi/lùi phiên bản. | Không soạn, không duyệt bản đang phát hành. | Báo cáo §14.2, §16.1, Hình 14 | Có căn cứ | R03_Admin | 5 | Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. |
| R03-E | Security & Audit Admin – Bảo mật và kiểm toán | Nhóm quyền trong Role R03 | Quản trị chính sách bảo mật/riêng tư, nhật ký kiểm toán, khóa và chữ ký. | Đọc nhật ký kiểm toán, quản lý consent policy, chính sách Radar, khóa ký, xử lý sự cố bảo mật. | Không đọc nội dung hồ sơ; truy cập đặc quyền phải ghi nhật ký không chỉnh sửa được. | Báo cáo Bảng 26, §14.4, §16.1 | Có căn cứ | R03_Admin | 11 | Nhật ký/chính sách; không có nội dung hồ sơ. |
| R03-F | AI Studio Admin – Intelligence Studio | Nhóm quyền trong Role R03 | Quản trị mô hình, pipeline, benchmark, mô phỏng Radar. | Giám sát AI, quản lý mô hình, chạy benchmark/fixture, xem trace trên dữ liệu tổng hợp. | Chỉ dữ liệu tổng hợp; dữ liệu thật chỉ khi có grant riêng hợp lệ. | Báo cáo Bảng 26, §16.1, Hình 15 | Có căn cứ | R03_Admin | 11 | Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. |

| Actor không phải người dùng (hệ thống) |  |  |  |
|---|---|---|---|
| Mã | Tên | Loại | Mô tả |
| A01 | Local Core (thiết bị – Z0) | Hệ thống | Lõi xử lý cục bộ: OCR, Law Pack Engine (phân giải), MG-Reconcile, GuardProof, Evidence Log, RCN; lưu CSDL mã hóa. |
| A02 | Cổng đồng ý / Outbound Gateway (Z1) | Hệ thống | Cổng ra duy nhất cho nội dung riêng: xem trước, che dữ liệu, xác nhận người nhận/mục đích/hạn, ghi nhật ký gửi. |
| A03 | Máy chủ vùng (Z2) | Hệ thống | Lưu grant, bản mã Case Pack, tổ chức, hồ sơ hỗ trợ, báo cáo Radar; bảo mật theo hàng, nhật ký kiểm toán. |
| A04 | Registry Law Pack (Z3) | Hệ thống | Registry công khai, chữ ký TUF, phân phối Law Pack có phiên bản. |
| A05 | Bộ tổng hợp Wage Radar | Hệ thống | Cộng dồn/tổng hợp báo cáo đã nhiễu; áp ngưỡng k, ngân sách riêng tư; công bố ô đủ điều kiện. |
| A06 | Dịch vụ OCR/LLM được phép | Hệ thống | Chỉ đề xuất trích xuất/diễn đạt; không nằm trên đường quyết định; không gửi hồ sơ cho dịch vụ ngoài. |
| A07 | Dịch vụ thông báo | Hệ thống | Gửi thông báo trung tính (không lộ nội dung nhạy cảm) cho các role. |

| Bên liên quan bên ngoài (KHÔNG có role) |  |  |  |
|---|---|---|---|
| E01 | Nhà tài trợ / tổ chức phát triển | Bên liên quan ngoài hệ thống – KHÔNG có role | Chỉ nhận báo cáo/chỉ số tổng hợp có kiểm soát; không truy cập hồ sơ cá nhân (Báo cáo §7.7, Bảng 8). |
| E02 | Đơn vị phái cử có giấy phép | Bên liên quan ngoài hệ thống – KHÔNG có role | Chỉ nhận thống kê đào tạo; không xem hồ sơ, lương, tranh chấp (Bảng 8). |
| E03 | Bên sử dụng lao động | Bên liên quan ngoài hệ thống – KHÔNG có role | Không được cấp role để giám sát người lao động; đối tượng của hợp đồng/lương được đối chiếu. |
| E04 | Cơ quan tài phán / cơ quan nhà nước | Bên liên quan ngoài hệ thống | Nguồn luật chính thức; hệ thống không tuyên bố chứng cứ được cơ quan chấp nhận. |
| E05 | Đối tác tài chính được cấp phép (dài hạn) | Bên liên quan ngoài hệ thống | Giới thiệu tự nguyện khi user yêu cầu; chưa triển khai (Bảng 8). |

**Phân quyền theo UC:** xem dòng "Quyền truy cập" của từng FR ở mục 7. Ký hiệu: V=Xem, C=Tạo, U=Sửa, D=Xóa/Thu hồi, A=Phê duyệt, X=Xuất, S=Gửi/Chia sẻ.

| Role | Số UC tham gia |
|---|---|
| R01 | 56 |
| R02 | 28 |
| R03 | 29 |

## 5. Tổng quan quy trình nghiệp vụ

| Mã luồng | Tên luồng | Chuỗi Role | Số bước | Nguồn |
|---|---|---|---|---|
| FL-01 | Vòng đời kiểm tra lương và hỗ trợ | R01 → R02 → R01 | 9 | Nguồn/BA-PT |
| FL-02 | Chia sẻ có kiểm soát và thu hồi | R01 → R02 | 4 | Nguồn/BA-PT |
| FL-03 | Vòng đời Law Pack | R03 → R01 | 6 | Nguồn/BA-PT |
| FL-04 | Wage Radar | R01 → Hệ thống → R01/R02 | 5 | Nguồn/BA-PT |
| FL-05 | Chia sẻ gia đình | R01 | 3 | Nguồn/BA-PT |
| FL-06 | Xác minh chuyên viên và tổ chức | R02 → R03 | 4 | Nguồn/BA-PT |
| FL-07 | Kiểm tra kế hoạch chuyển tiếp (RCN) | R01 → R02 → R01 | 4 | Nguồn/BA-PT |
| FL-08 | Vòng lặp Active Evidence | R01 | 3 | Nguồn/BA-PT |
| FL-09 | Giám sát AI và mô hình | R03 | 3 | Nguồn/BA-PT |
| FL-10 | Hợp đồng, giờ làm và đối chiếu lương theo kỳ (bổ sung, đề xuất BA) | R01 | 6 | BA đề xuất (bổ sung) |
| FL-11 | Tài chính cá nhân: chi phí, nợ và mô phỏng (bổ sung, đề xuất BA) | R01 | 5 | BA đề xuất (bổ sung) |
| FL-12 | Tra cứu luật và hỏi đáp có kiểm chứng (bổ sung, đề xuất BA) | R01 → R02 | 4 | BA đề xuất (bổ sung) |
| FL-13 | Bảo mật, quyền riêng tư và vòng đời dữ liệu (bổ sung, đề xuất BA) | R01 → R03 | 5 | BA đề xuất (bổ sung) |
| FL-14 | Vận hành hệ thống và xử lý sự cố (bổ sung, đề xuất BA) | R03 | 4 | BA đề xuất (bổ sung) |
| FL-15 | Thiết lập tài khoản, xác minh chuyên viên và kênh hỗ trợ (bổ sung, đề xuất BA) | R02 → R03 → R01 | 5 | BA đề xuất (bổ sung) |

Chi tiết từng bước, nhánh ngoại lệ ở mục 10.

## 6. Danh mục Module và phân cấp chức năng

Phân cấp: **Module (Phân hệ) → Nhóm chức năng → Use Case**; mỗi UC là một nghiệp vụ độc lập, không tách theo từng thao tác CRUD.

### AUT – Tài khoản, Onboarding & Bối cảnh việc làm

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Tài khoản & bối cảnh | UC-AUT-01 | Onboarding & thiết lập hồ sơ ban đầu | Người lao động | R01 (Khởi tạo) | Thiếu |
| Tài khoản & bối cảnh | UC-AUT-02 | Đăng ký, đăng nhập & quản lý phiên theo role | User / Specialist / Admin | R01 (Khởi tạo), R02 (Khởi tạo), R03 (Khởi tạo) | Thiếu |
| Tài khoản & bối cảnh | UC-AUT-03 | Quản lý bối cảnh việc làm (EmploymentContext) theo thời gian | Người lao động | R01 (Khởi tạo) | Thiếu |
| Tài khoản & bối cảnh | UC-AUT-04 | Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo) | Mọi role | R01 (Sửa), R02 (Sửa), R03 (Sửa) | Đề xuất |
| Tài khoản & bối cảnh | UC-AUT-05 | Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái | Chuyên viên | R02 (Khởi tạo), R03 (Phê duyệt (xử lý ở UC-ADM-03)) | Đề xuất |

### DSH – Tổng quan, Thông báo & Hành trình

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Tổng quan & thông báo | UC-DSH-01 | Xem tổng quan hành trình & việc cần làm | Người lao động | R01 (Theo dõi) | Đã có |
| Tổng quan & thông báo | UC-DSH-02 | Nhận & xử lý thông báo, cảnh báo có lý do | Mọi role | R01 (Theo dõi), R02 (Theo dõi), R03 (Theo dõi) | Thiếu |
| Tổng quan & thông báo | UC-DSH-03 | Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu | Mọi role | R01 (Theo dõi), R02 (Theo dõi), R03 (Theo dõi) | Đề xuất |

### CON – Contract DNA

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Trí tuệ hợp đồng | UC-CON-01 | Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị | Người lao động | R01 (Khởi tạo) | Đã có |
| Trí tuệ hợp đồng | UC-CON-02 | Xác nhận/sửa trường điều khoản và đối chiếu bản gốc | Người lao động | R01 (Xử lý) | Đã có |
| Trí tuệ hợp đồng | UC-CON-03 | So sánh phiên bản hợp đồng/phụ lục theo điều khoản | Người lao động | R01 (Xử lý) | Thiếu |
| Trí tuệ hợp đồng | UC-CON-04 | So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng) | Người lao động | R01 (Khởi tạo) | Thiếu |

### LOG – Work Log

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Nhật ký giờ làm | UC-LOG-01 | Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến) | Người lao động | R01 (Khởi tạo) | Đã có |
| Nhật ký giờ làm | UC-LOG-02 | Đính kèm bằng chứng cho sự kiện giờ làm | Người lao động | R01 (Khởi tạo) | Đã có |
| Nhật ký giờ làm | UC-LOG-03 | Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo | Người lao động | R01 (Theo dõi) | Đã có |
| Nhật ký giờ làm | UC-LOG-04 | Hiệu chỉnh sự kiện sau khi khóa kỳ | Người lao động | R01 (Xử lý) | Thiếu |

### PAY – PayGuard AI

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Đối chiếu lương | UC-PAY-01 | Nhập phiếu lương và trích xuất thành phần | Người lao động | R01 (Khởi tạo) | Đã có |
| Đối chiếu lương | UC-PAY-02 | Đối chiếu bốn nguồn theo kỳ lương | Người lao động | R01 (Xử lý) | Đã có |
| Đối chiếu lương | UC-PAY-03 | Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu | Người lao động | R01 (Khởi tạo) | Đã có |
| Đối chiếu lương | UC-PAY-04 | Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi | Hệ thống / User | R01 (Xử lý) | Thiếu |

### GRD – GuardProof – Kiểm chứng nhận định

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Kiểm chứng nhận định | UC-GRD-01 | Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?') | Người lao động / Chuyên viên | R01 (Theo dõi), R02 (Kiểm tra), R03 (Kiểm tra) | Thiếu |

### EVI – Evidence Vault & Case Pack

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Kho chứng cứ & Case Pack | UC-EVI-01 | Thêm chứng cứ vào kho và ghi vào chuỗi mã băm | Người lao động | R01 (Khởi tạo) | Đã có |
| Kho chứng cứ & Case Pack | UC-EVI-02 | Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi | Người lao động | R01 (Kiểm tra) | Đã có |
| Kho chứng cứ & Case Pack | UC-EVI-03 | Lập và xuất Case Pack (gói chứng cứ có chọn lọc) | Người lao động | R01 (Khởi tạo) | Thiếu |
| Kho chứng cứ & Case Pack | UC-EVI-04 | Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ) | Người lao động | R01 (Xử lý) | Thiếu |

### SHR – Chia sẻ & Đồng ý (Consent)

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Chia sẻ & đồng ý | UC-SHR-01 | Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE) | Người lao động | R01 (Khởi tạo), R02 (Theo dõi) | Thiếu |
| Chia sẻ & đồng ý | UC-SHR-02 | Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra | Người lao động | R01 (Quản trị), R02 (Theo dõi) | Đã có |

### LEG – Legal Compass

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Tra cứu pháp lý | UC-LEG-01 | Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm | Người lao động | R01 (Khởi tạo), R02 (Kiểm tra) | Đã có |
| Tra cứu pháp lý | UC-LEG-02 | Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ | Hệ thống / User | R01 (Theo dõi) | Thiếu |
| Tra cứu pháp lý | UC-LEG-03 | Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi | Người lao động | R01 (Theo dõi) | Thiếu |

### AGT – Rights Agent

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Trợ lý quyền lợi | UC-AGT-01 | Hỏi đáp có kiểm chứng với Rights Agent | Người lao động | R01 (Khởi tạo) | Đã có |
| Trợ lý quyền lợi | UC-AGT-02 | Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động | Người lao động | R01 (Khởi tạo) | Đã có |
| Trợ lý quyền lợi | UC-AGT-03 | Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn | Người lao động | R01 (Khởi tạo) | Thiếu |

### SUP – Support Center & Support Workspace

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Yêu cầu hỗ trợ (User) | UC-SUP-01 | Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ | Người lao động | R01 (Khởi tạo), R02 (Theo dõi) | Thiếu |
| Yêu cầu hỗ trợ (User) | UC-SUP-02 | Theo dõi ca và trả lời yêu cầu bổ sung/giải thích | Người lao động | R01 (Xử lý), R02 (Phối hợp) | Thiếu |
| Yêu cầu hỗ trợ (User) | UC-SUP-14 | Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ | Người lao động | R01 (Theo dõi), R02 (Theo dõi) | Đề xuất |
| Tiếp nhận & phân công | UC-SUP-03 | Tiếp nhận ca và phân loại hàng đợi | Chuyên viên | R02 (Tiếp nhận/Giám sát) | Đã có |
| Tiếp nhận & phân công | UC-SUP-04 | Phân công, đặt ưu tiên và chuyển ca | Quản lý ca | R02 (Phối hợp/Xử lý) | Thiếu |
| Xử lý ca hỗ trợ | UC-SUP-05 | Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm | Chuyên viên | R02 (Xử lý) | Đã có |
| Xử lý ca hỗ trợ | UC-SUP-06 | Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant | Chuyên viên | R02 (Xử lý) | Đã có |
| Xử lý ca hỗ trợ | UC-SUP-07 | Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng | Chuyên viên | R02 (Xử lý/Giám sát) | Đã có |
| Xử lý ca hỗ trợ | UC-SUP-08 | Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói | Chuyên viên | R02 (Kiểm tra) | Đã có |
| Xử lý ca hỗ trợ | UC-SUP-09 | Rà soát lịch chuyển tiếp và phản ví dụ | Chuyên viên | R02 (Kiểm tra) | Đã có |
| Xử lý ca hỗ trợ | UC-SUP-10 | Tra cứu luật theo phạm vi và Kho phản ví dụ | Chuyên viên | R02 (Xử lý) | Thiếu |
| Chuyển chuyên gia | UC-SUP-11 | Chuyển ca cho chuyên gia pháp lý và nhận ý kiến | Chuyên viên / Chuyên gia | R02 (Khởi tạo/Giám sát/Xử lý) | Thiếu |
| Đóng ca & báo cáo | UC-SUP-12 | Đóng/mở lại ca và báo cáo ca | Chuyên viên / Quản lý | R02 (Xử lý/Phê duyệt) | Thiếu |
| Đóng ca & báo cáo | UC-SUP-13 | Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức | Quản lý | R02 (Quản trị) | Đề xuất |

### TWN – Salary Twin

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Mô phỏng tài chính | UC-TWN-01 | Mô phỏng kịch bản thu nhập – chi phí | Người lao động | R01 (Khởi tạo) | Đã có |
| Mô phỏng tài chính | UC-TWN-02 | So sánh lời đề nghị việc làm nhiều quốc gia | Người lao động | R01 (Khởi tạo) | Thiếu |

### CST – Cost Ledger

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Chi phí di cư | UC-CST-01 | Ghi nhận và phân loại chi phí di cư | Người lao động | R01 (Khởi tạo) | Đã có |
| Chi phí di cư | UC-CST-02 | Đối chiếu khoản phí với hợp đồng và quy tắc hành lang | Người lao động | R01 (Xử lý) | Đã có |

### DBT – Debt & Family

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Nợ & kế hoạch gửi tiền | UC-DBT-01 | Quản lý sổ khoản vay và lịch trả nợ | Người lao động | R01 (Khởi tạo) | Đã có |
| Nợ & kế hoạch gửi tiền | UC-DBT-02 | Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu | Người lao động | R01 (Khởi tạo) | Đã có |
| Nợ & kế hoạch gửi tiền | UC-DBT-03 | Kiểm tra chịu áp lực kế hoạch trả nợ | Người lao động | R01 (Xử lý) | Thiếu |
| Chia sẻ gia đình | UC-DBT-04 | Mời người thân và cấp quyền xem theo từng mục | Người lao động | R01 (Khởi tạo/Phối hợp) | Đã có |
| Chia sẻ gia đình | UC-DBT-05 | Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập | Người lao động | R01 (Quản trị/Phối hợp) | Đã có |
| Chia sẻ gia đình | UC-DBT-06 | Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ | Người thân | R01 (Xử lý) | Thiếu |

### RAD – Wage Radar

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Đóng góp Radar | UC-RAD-01 | Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý) | Người lao động | R01 (Khởi tạo) | Đã có |
| Đóng góp Radar | UC-RAD-02 | Gửi báo cáo ẩn danh qua Cổng gửi ra | Hệ thống (thay mặt User) | R01 (Theo dõi) | Đã có |
| Tín hiệu lương tập thể | UC-RAD-03 | Xem tín hiệu tập thể đã qua chính sách công bố | User / Chuyên viên | R01 (Theo dõi), R02 (Theo dõi) | Đã có |
| Quản trị Radar | UC-RAD-04 | Quản trị chính sách Wage Radar | Security & Audit Admin | R03 (Theo dõi/Quản trị) | Thiếu |
| Quản trị Radar | UC-RAD-05 | Tổng hợp và công bố tín hiệu theo ngưỡng | Hệ thống | R03 (Theo dõi) | Thiếu |

### SEC – Bảo mật & Quyền riêng tư (User)

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Bảo mật & quyền riêng tư | UC-SEC-01 | Thiết lập khóa ứng dụng, khóa truy cập và thiết bị | Người lao động | R01 (Khởi tạo) | Đã có |
| Bảo mật & quyền riêng tư | UC-SEC-02 | Tạo, lưu và kiểm tra cụm khôi phục | Người lao động | R01 (Khởi tạo) | Đã có |
| Bảo mật & quyền riêng tư | UC-SEC-03 | Quản lý quyền riêng tư và đồng ý | Người lao động | R01 (Quản trị) | Đã có |
| Bảo mật & quyền riêng tư | UC-SEC-04 | Xuất toàn bộ dữ liệu và xóa dữ liệu | Người lao động | R01 (Quản trị) | Đã có |

### ERR – Employment Rights Reconstruction (nâng cấp)

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Dựng lại quyền lợi | UC-ERR-01 | Dựng lại quyền lợi (Rights Reconstruction) | Người lao động | R01 (Xử lý), R02 (Kiểm tra) | Đề xuất |
| Dựng lại quyền lợi | UC-ERR-02 | Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau | Người lao động | R01 (Xử lý) | Đề xuất |

### RCN – Rights Continuity Navigator (nâng cấp)

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Kiểm tra kế hoạch chuyển tiếp | UC-RCN-01 | Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator) | Người lao động | R01 (Khởi tạo), R02 (Kiểm tra) | Đề xuất |
| Kiểm tra kế hoạch chuyển tiếp | UC-RCN-02 | Xem lịch thử, phản ví dụ và việc cần làm | Người lao động | R01 (Theo dõi) | Đề xuất |

### KNW – Knowledge Admin & Law Pack Studio

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Vòng đời tri thức pháp lý | UC-KNW-01 | Quản lý nguồn luật và dữ liệu Global | Knowledge Editor | R03 (Xử lý/Theo dõi) | Thiếu |
| Vòng đời tri thức pháp lý | UC-KNW-02 | Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian) | Knowledge Editor | R03 (Xử lý) | Đã có |
| Vòng đời tri thức pháp lý | UC-KNW-03 | Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt | Knowledge Editor | R03 (Kiểm tra/Phối hợp) | Đã có |
| Vòng đời tri thức pháp lý | UC-KNW-04 | Rà soát và phê duyệt/trả lại (hai người duyệt) | Knowledge Reviewer | R03 (Phối hợp/Phê duyệt/Theo dõi) | Đã có |
| Vòng đời tri thức pháp lý | UC-KNW-05 | Ký và phát hành Law Pack | Knowledge Publisher | R03 (Phê duyệt) | Đã có |

### IMP – Legal Impact Lab

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Phân tích tác động | UC-IMP-01 | So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp | Knowledge Editor | R03 (Xử lý/Kiểm tra/Phối hợp) | Đã có |
| Phân tích tác động | UC-IMP-02 | Xem phản ví dụ và quyết định phát hành | Knowledge Editor/Reviewer | R03 (Xử lý/Phê duyệt) | Đã có |

### AIS – Intelligence Studio – Giám sát AI

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Giám sát & mô hình AI | UC-AIS-01 | Giám sát chất lượng AI và GuardProof | AI Studio Admin | R03 (Theo dõi) | Đã có |
| Giám sát & mô hình AI | UC-AIS-02 | Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ | AI Studio Admin | R03 (Quản trị) | Đã có |
| Giám sát & mô hình AI | UC-AIS-03 | Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp | AI Studio Admin | R03 (Xử lý) | Thiếu |

### ADM – Quản trị hệ thống & Tổ chức

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Vận hành hệ thống | UC-ADM-01 | Xem dashboard hệ thống và giám sát vận hành | Admin Hệ thống | R03 (Theo dõi) | Thiếu |
| Vận hành hệ thống | UC-ADM-06 | Theo dõi hàng đợi và xử lý sự cố vận hành | Admin Hệ thống | R03 (Xử lý) | Đề xuất |
| Quản trị tài khoản & tổ chức | UC-ADM-02 | Quản lý tài khoản người dùng và tổ chức | Admin Hệ thống | R02 (Phối hợp), R03 (Quản trị) | Thiếu |
| Quản trị tài khoản & tổ chức | UC-ADM-03 | Đăng ký tổ chức và xác minh chuyên viên | Admin Hệ thống | R02 (Khởi tạo), R03 (Phê duyệt) | Thiếu |
| Quản trị tài khoản & tổ chức | UC-ADM-04 | Phân quyền role và permission | Admin Hệ thống | R03 (Quản trị/Phê duyệt) | Thiếu |
| Quản trị tài khoản & tổ chức | UC-ADM-07 | Quản lý danh bạ kênh hỗ trợ và tổ chức đã xác minh | Admin Hệ thống | R03 (Quản trị) | Đề xuất |
| Cấu hình sản phẩm | UC-ADM-05 | Cấu hình chức năng, gói dịch vụ và thông báo hệ thống | Admin Hệ thống | R03 (Quản trị) | Đề xuất |

### AUD – Bảo mật, Kiểm toán & Khóa

| Nhóm chức năng | UC | Tên UC | Actor chính | Role | Mức độ |
|---|---|---|---|---|---|
| Kiểm toán & khóa | UC-AUD-01 | Xem và điều tra nhật ký kiểm toán | Security & Audit Admin | R03 (Theo dõi/Kiểm tra) | Thiếu |
| Kiểm toán & khóa | UC-AUD-02 | Quản lý chính sách đồng ý và bảo mật | Security & Audit Admin | R03 (Quản trị) | Thiếu |
| Kiểm toán & khóa | UC-AUD-03 | Quản lý khóa ký và hạn metadata | Security & Audit Admin | R03 (Phối hợp/Quản trị) | Thiếu |
| Kiểm toán & khóa | UC-AUD-04 | Xử lý sự cố bảo mật | Security & Audit Admin | R03 (Xử lý) | Đề xuất |

## 7. Functional Requirements (FR)

Mỗi FR tương ứng một UC (FR-xxx-nn ↔ UC-xxx-nn). Dữ liệu chi tiết từng trường ở mục 12; luật kiểm tra ở mục 9.

### AUT – Tài khoản, Onboarding & Bối cảnh việc làm

#### FR-AUT-01 – Onboarding & thiết lập hồ sơ ban đầu

- **UC:** UC-AUT-01 | **Nhóm:** Tài khoản & bối cảnh | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Khởi tạo hồ sơ người lao động và chọn chế độ dùng (chỉ cục bộ hoặc có tài khoản để chia sẻ).
- **Mô tả:** Lần đầu mở ứng dụng, user chọn ngôn ngữ, nơi làm việc, tiền tệ và giai đoạn hành trình; có thể bỏ qua các trường không cần thiết. Hệ thống tạo CSDL cục bộ mã hóa và gợi ý thiết lập khóa ứng dụng. Chế độ chỉ cục bộ không cần tài khoản.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Local Core (A01)
- **Điều kiện tiên quyết:** Cài đặt ứng dụng/truy cập web; chưa có hồ sơ.
- **Đầu vào:** Ngôn ngữ, quốc gia nơi làm việc, tiền tệ, giai đoạn hành trình, (tùy chọn) quốc gia xuất phát, ngành, tình trạng lưu trú.
- **Luồng chính:** 1. Mở ứng dụng, chọn ngôn ngữ giao diện.<br>2. Chọn nơi làm việc (quốc gia/vùng) và tiền tệ; các trường khác có thể bỏ qua.<br>3. Hệ thống kiểm tra trạng thái gói tri thức của phạm vi đã chọn và hiển thị độ phủ (đã có / thiếu duyệt / chưa có dữ liệu).<br>4. User chọn chế độ: chỉ cục bộ hoặc đăng ký tài khoản (UC-AUT-02) để dùng hỗ trợ/chia sẻ.<br>5. Hệ thống tạo hồ sơ, EmploymentContext đầu tiên và chuyển tới UC-SEC-01 (khóa ứng dụng) rồi Tổng quan.
- **Luồng thay thế:** A1: Bỏ qua trường tùy chọn → hồ sơ vẫn tạo; các chức năng cần trường đó hiển thị 'chưa đủ dữ liệu'.<br>A2: Người chuẩn bị di cư chưa có nơi làm việc → chọn quốc gia dự kiến, đánh dấu giai đoạn 'Trước khi sang'.
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.<br>E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Hồ sơ cục bộ và bối cảnh việc làm đầu tiên được tạo, dữ liệu nằm trên thiết bị. | **Đầu ra:** Hồ sơ người lao động; EmploymentContext #1.
- **Trạng thái dữ liệu:** Chưa có → Đã tạo
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa.
- **Business Rules liên quan:** BR-AUT-01, BR-AUT-02, BR-AUT-03, BR-AUT-04, BR-AUT-05, BR-AUT-06, BR-AUT-07, BR-AUT-09, BR-AUT-10, BR-AUT-12 | Quyết định: DEC-01
- **Màn hình mockup:** HX01 – Onboarding, đăng ký/đăng nhập, khôi phục tài khoản (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1 (Mobile: Onboarding); §14.4 (User chỉ dùng cục bộ không cần tài khoản).<br>[ĐÃ CHỐT DEC-01] Không có mockup onboarding trong 24 hình; luồng và trường là suy luận từ báo cáo. Đã chốt (xem DEC-01) danh sách bước và trường bắt buộc.

#### FR-AUT-02 – Đăng ký, đăng nhập & quản lý phiên theo role

- **UC:** UC-AUT-02 | **Nhóm:** Tài khoản & bối cảnh | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Xác thực người dùng với mức bảo đảm tăng theo role và duy trì phiên an toàn.
- **Mô tả:** User chỉ dùng cục bộ không cần tài khoản; User chia sẻ/hỗ trợ dùng tài khoản định danh tối thiểu (ưu tiên passkey, khôi phục không phụ thuộc email). Specialist và Admin bắt buộc MFA chống phishing (AAL2+), phiên ngắn, xác thực lại cho thao tác nhạy cảm; Admin dùng kênh quản trị tách riêng. Chuyên viên/quản trị không tự đăng ký quyền, phải qua UC-ADM-03.
- **Actor chính:** User / Specialist / Admin
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo); Người thân (Khởi tạo); R02 – Support Specialist: Chuyên viên (Khởi tạo); Case Manager (Khởi tạo); Legal Expert (Khởi tạo); R03 – Admin: Admin hệ thống (Khởi tạo); Knowledge Editor (Khởi tạo); Knowledge Reviewer (Khởi tạo); Knowledge Publisher (Khởi tạo); Security & Audit (Khởi tạo); AI Studio (Khởi tạo)
- **Actor/Role phối hợp:** Keycloak/OIDC (PKCE), WebAuthn; R02 (Khởi tạo); R03 (Khởi tạo)
- **Điều kiện tiên quyết:** Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03).
- **Đầu vào:** Định danh tối thiểu, passkey/khóa bảo mật, mã mời (người thân).
- **Luồng chính:** 1. User chọn đăng ký/đăng nhập; chọn passkey hoặc khóa bảo mật.<br>2. Hệ thống xác thực theo OIDC (mã ủy quyền + PKCE), gán role và phạm vi.<br>3. Với Specialist/Admin: yêu cầu MFA chống phishing, thiết lập phiên ngắn.<br>4. Hệ thống mở workspace theo role (User/Specialist/Admin) trên Web hoặc App.<br>5. Thao tác nhạy cảm (chia sẻ, xuất, phát hành, quản trị) yêu cầu xác thực lại.
- **Luồng thay thế:** A1: User không có email ổn định → dùng phương án khôi phục không phụ thuộc email (đã chốt, xem DEC-02).<br>A2: Người thân đăng nhập bằng tài khoản User qua lời mời (UC-DBT-06).
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).<br>E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.<br>E3: Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro.
- **Kết quả (Post-condition):** Phiên hợp lệ theo role; mọi truy cập đặc quyền được ghi nhật ký. | **Đầu ra:** Phiên đăng nhập; token theo role.
- **Trạng thái dữ liệu:** Chưa xác thực → Đã xác thực → Hết hạn
- **Quyền truy cập:** R01: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.<br>[Người thân] Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. Quyền trong UC: Xem, Tạo.; R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.; R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem.<br>[Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem.<br>[Knowledge Publisher] Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. Quyền trong UC: Xem.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-AUT-01, BR-AUT-13, BR-AUT-14 | Quyết định: DEC-02
- **Màn hình mockup:** HX01 – Onboarding, đăng ký/đăng nhập, khôi phục tài khoản (bổ sung)<br>HX14 – Đăng nhập, xác minh tư cách chuyên viên, hồ sơ tổ chức (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo Bảng 25 (yêu cầu xác thực theo role).<br>[ĐÃ CHỐT DEC-02] Không có mockup đăng nhập/đăng ký/khôi phục. Đã chốt (xem DEC-02) phương án khôi phục không phụ thuộc email.

#### FR-AUT-03 – Quản lý bối cảnh việc làm (EmploymentContext) theo thời gian

- **UC:** UC-AUT-03 | **Nhóm:** Tài khoản & bối cảnh | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Giữ lịch sử bối cảnh việc làm để chọn đúng quy tắc pháp lý theo thời điểm và phục vụ RCN.
- **Mô tả:** Khi đổi việc, đổi nơi làm, tư cách cư trú hoặc hợp đồng, user tạo bối cảnh mới có ngày hiệu lực; bối cảnh cũ được giữ, không ghi đè. Các kết quả phụ thuộc bối cảnh bị đánh dấu stale và tính lại phần liên quan.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Hồ sơ đã tạo (UC-AUT-01).
- **Đầu vào:** Nơi làm việc, vùng, ngành, tư cách cư trú, hạn giấy phép, ngày hiệu lực.
- **Luồng chính:** 1. User chọn 'Thêm/sửa bối cảnh'.<br>2. Nhập các trường bối cảnh mới và ngày hiệu lực.<br>3. Hệ thống kiểm tra không chồng khoảng hiệu lực và gói tri thức của phạm vi mới.<br>4. Lưu bối cảnh mới; bối cảnh cũ đóng khoảng hiệu lực.<br>5. Hệ thống đánh dấu các kết quả (PayGuard, Legal Compass, RCN, Salary Twin) phụ thuộc bối cảnh cũ là stale.
- **Luồng thay thế:** A1: Sửa nhầm bối cảnh → tạo bản đính chính, không xóa lịch sử.
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.<br>E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- **Kết quả (Post-condition):** Bối cảnh mới có hiệu lực, lịch sử được giữ. | **Đầu ra:** EmploymentContext mới; danh sách kết quả cần tính lại.
- **Trạng thái dữ liệu:** Hiệu lực → Đóng khoảng hiệu lực
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa.
- **Business Rules liên quan:** BR-AUT-04, BR-AUT-05, BR-AUT-06, BR-AUT-07, BR-AUT-08, BR-AUT-11, BR-AUT-12 | Quyết định: DEC-03
- **Màn hình mockup:** HX02 – Bối cảnh việc làm (EmploymentContext): quốc gia, nơi làm, ngành, tư cách, hợp đồng theo thời gian (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §9.4, §13.2 (EmploymentContext); §1.3 (tình huống chuyển việc).<br>[ĐÃ CHỐT DEC-03] Không có màn hình quản lý bối cảnh. Suy luận từ thực thể EmploymentContext; Đã chốt (xem DEC-03) quy tắc chồng khoảng.

#### FR-AUT-04 – Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)

- **UC:** UC-AUT-04 | **Nhóm:** Tài khoản & bối cảnh | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Cho mọi role thiết lập ngôn ngữ giao diện, ngôn ngữ nơi làm việc, múi giờ và kênh thông báo để kết quả, bản nháp song ngữ và kỳ lương hiển thị đúng ngữ cảnh.
- **Mô tả:** Người dùng mở Cài đặt (web: menu Cài đặt; app: tab Thêm → Tài khoản), xem và đổi tên hiển thị, ngôn ngữ giao diện, ngôn ngữ nơi làm việc, múi giờ, kênh nhận thông báo. Thay đổi lưu cục bộ (Z0); với tài khoản có máy chủ chỉ đồng bộ các trường không nhạy cảm. Đổi múi giờ làm các kết quả phụ thuộc kỳ/ca bị đánh dấu stale. Khóa truy cập, thiết bị và khôi phục được quản lý ở UC-SEC-01 và UC-SEC-02.
- **Actor chính:** Mọi role
- **Role thực hiện:** R01 – User: Người lao động (Sửa); Người thân (Sửa); R02 – Support Specialist: Chuyên viên (Sửa); Case Manager (Sửa); Legal Expert (Sửa); R03 – Admin: Admin hệ thống (Sửa)
- **Actor/Role phối hợp:** Local Core; Dịch vụ thông báo (A07); R02 (Sửa); R03 (Sửa)
- **Điều kiện tiên quyết:** Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02).
- **Đầu vào:** Tên hiển thị, ngôn ngữ giao diện, ngôn ngữ nơi làm việc, múi giờ, kênh thông báo.
- **Luồng chính:** 1. Người dùng mở Cài đặt tài khoản.<br>2. Hệ thống hiển thị giá trị hiện tại của từng trường.<br>3. Người dùng sửa một hoặc nhiều trường.<br>4. Hệ thống kiểm tra giá trị theo danh mục (Language Pack, múi giờ).<br>5. Lưu cục bộ; nếu đổi múi giờ thì đánh dấu stale các kết quả phụ thuộc kỳ/ca.<br>6. Giao diện đổi ngôn ngữ ngay.
- **Luồng thay thế:** A1: Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị nhãn bản dịch chưa được chuyên gia xác nhận.<br>A2: Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ.
- **Ngoại lệ:** E1: Kênh Email chọn khi chưa có tài khoản → chặn và giải thích.<br>E2: Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường.
- **Kết quả (Post-condition):** Cài đặt mới có hiệu lực; kết quả phụ thuộc múi giờ được đánh dấu stale. | **Đầu ra:** Hồ sơ cài đặt tài khoản đã cập nhật.
- **Trạng thái dữ liệu:** Đã lưu → Có hiệu lực
- **Quyền truy cập:** R01: Toàn quyền trên hồ sơ cài đặt của chính mình (Z0). Quyền trong UC: Xem, Sửa.; R02: Chỉ hồ sơ tài khoản của chính mình; không liên quan dữ liệu ca. Quyền trong UC: Xem, Sửa.; R03: Chỉ hồ sơ tài khoản của chính mình; không liên quan cấu hình hệ thống (UC-ADM-05). Quyền trong UC: Xem, Sửa.
- **Business Rules liên quan:** BR-AUT-01, BR-AUT-02, BR-AUT-15, BR-AUT-16, BR-AUT-17 | Quyết định: DEC-04
- **Màn hình mockup:** HX13 – Cài đặt tài khoản và hồ sơ: ngôn ngữ, múi giờ, thiết bị, đồng bộ (bổ sung)
- **Căn cứ/ghi chú:** [Bổ sung BA – đã chốt] Mockup UI-18 (app: tab Thêm → Tài khoản → Ngôn ngữ); báo cáo §5.6 (bản nháp theo ngôn ngữ người dùng và nơi làm việc), §5.7 (múi giờ, ca qua nửa đêm).<br>[ĐÃ CHỐT DEC-04] Danh sách ngôn ngữ hỗ trợ; có đồng bộ cài đặt lên máy chủ hay không.

#### FR-AUT-05 – Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái

- **UC:** UC-AUT-05 | **Nhóm:** Tài khoản & bối cảnh | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Cho chuyên viên đề nghị cấp quyền Support Specialist và theo dõi kết quả xác minh, vì quyền chuyên viên không được tự đăng ký.
- **Mô tả:** Chuyên viên (NGO, công đoàn, nhân viên hỗ trợ, quản lý ca, chuyên gia pháp lý) đăng ký tài khoản, chọn hoặc đề nghị đăng ký tổ chức, nộp chứng nhận tư cách và chọn nhóm quyền đề nghị. Hồ sơ chuyển sang Admin xử lý tại UC-ADM-03. Chuyên viên theo dõi trạng thái (chờ, cần bổ sung, đã xác minh, từ chối, hết hạn) và bổ sung hồ sơ khi được yêu cầu. Chưa được xác minh thì không thấy ca nào.
- **Actor chính:** Chuyên viên
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Khởi tạo); Case Manager (Khởi tạo); Legal Expert (Khởi tạo); R03 – Admin: Admin hệ thống (Phê duyệt (xử lý ở UC-ADM-03))
- **Actor/Role phối hợp:** Keycloak/OIDC (PKCE), WebAuthn; R03 (Phê duyệt (xử lý ở UC-ADM-03))
- **Điều kiện tiên quyết:** Đã đăng ký tài khoản (UC-AUT-02).
- **Đầu vào:** Tổ chức đề nghị liên kết, chứng nhận tư cách hành nghề, nhóm quyền đề nghị.
- **Luồng chính:** 1. Chuyên viên mở màn hình Xác minh tư cách.<br>2. Chọn tổ chức hoặc đề nghị đăng ký tổ chức mới.<br>3. Tải chứng nhận tư cách và chọn nhóm quyền đề nghị.<br>4. Gửi hồ sơ; trạng thái chuyển Chờ xác minh.<br>5. Admin xử lý ở UC-ADM-03; hệ thống thông báo kết quả (UC-DSH-02).<br>6. Khi Đã xác minh, chuyên viên được truy cập Support Workspace theo nhóm quyền được gán.
- **Luồng thay thế:** A1: Admin yêu cầu bổ sung → trạng thái Cần bổ sung; chuyên viên nộp lại.<br>A2: Hồ sơ hết hạn → trạng thái Hết hạn; chặn nhận ca mới, ca đang mở giữ chế độ chỉ đọc đến khi gia hạn.
- **Ngoại lệ:** E1: Tổ chức chưa được xác minh → hồ sơ chờ xử lý tổ chức trước.<br>E2: Tài liệu không đọc được → yêu cầu tải lại.<br>E3: Bị từ chối → hiển thị ghi chú và không cấp quyền.
- **Kết quả (Post-condition):** Hồ sơ xác minh được ghi nhận; trạng thái cập nhật. | **Đầu ra:** Trạng thái xác minh tư cách chuyên viên.
- **Trạng thái dữ liệu:** Chưa nộp → Chờ xác minh → Cần bổ sung / Đã xác minh / Từ chối → Hết hạn
- **Quyền truy cập:** R02: Chỉ hồ sơ xác minh của chính mình; chưa xác minh thì không truy cập ca. Quyền trong UC: Xem, Tạo, Sửa.; R03: Hồ sơ xác minh và tổ chức, không xem dữ liệu ca. Quyền trong UC: Xem, Phê duyệt.
- **Business Rules liên quan:** BR-ADM-03, BR-ADM-06, BR-AUT-18, BR-AUT-19, BR-AUT-20 | Quyết định: DEC-05
- **Màn hình mockup:** HX14 – Đăng nhập, xác minh tư cách chuyên viên, hồ sơ tổ chức (bổ sung)
- **Căn cứ/ghi chú:** [Bổ sung BA – đã chốt] Báo cáo Bảng 4 ("quyền chuyên viên phải được xác minh và phê duyệt, không tự đăng ký"), Bảng 25, §16.1.<br>[ĐÃ CHỐT DEC-05] Danh mục chứng nhận chấp nhận được; thời hạn hiệu lực; có cho phép tự đề nghị nhóm quyền hay không.

### DSH – Tổng quan, Thông báo & Hành trình

#### FR-DSH-01 – Xem tổng quan hành trình & việc cần làm

- **UC:** UC-DSH-01 | **Nhóm:** Tổng quan & thông báo | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Cho user thấy trạng thái quyền lợi hiện tại và việc cần làm tiếp theo trong một màn hình.
- **Mô tả:** Dashboard hiển thị các giai đoạn hành trình (Trước khi sang → Ký hợp đồng → Đang làm việc → Lương và quyền → Về nước), tiến độ hồ sơ, kỳ lương hiện tại, giờ làm thêm, thực nhận, kết quả đối chiếu theo dòng, giờ làm theo tuần, việc nên làm tiếp và chuỗi nhật ký bằng chứng. Cảnh báo luôn có lý do và dẫn tới căn cứ.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Đã có hồ sơ; dữ liệu càng đầy đủ kết quả càng đầy đủ.
- **Đầu vào:** Dữ liệu từ Contract DNA, Work Log, PayGuard, Evidence Vault, Salary Twin.
- **Luồng chính:** 1. User mở Tổng quan.<br>2. Hệ thống tổng hợp dữ liệu cục bộ (không gửi ra ngoài).<br>3. Hiển thị thẻ tiến độ, kỳ lương, giờ làm thêm, thực nhận và danh sách kết quả đối chiếu theo trạng thái.<br>4. Hiển thị 'Việc nên làm' sinh từ kết quả kiểm tra (bổ sung ảnh chấm công, soạn câu hỏi nhân sự, cập nhật kế hoạch gửi tiền).<br>5. User chọn một mục để đi tới màn hình chi tiết.
- **Luồng thay thế:** A1: Chưa có dữ liệu → hiển thị trạng thái empty kèm hướng dẫn thêm dữ liệu.
- **Ngoại lệ:** E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.<br>E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Không đổi dữ liệu nghiệp vụ. | **Đầu ra:** Bảng tổng quan, danh sách việc cần làm.
- **Trạng thái dữ liệu:** Hiển thị theo trạng thái từng thẻ
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.
- **Business Rules liên quan:** BR-AUT-12, BR-DSH-04, BR-DSH-05, BR-DSH-06, BR-LOG-10, BR-LOG-11, BR-PAY-13, BR-EVI-06 | Quyết định: DEC-06
- **Màn hình mockup:** H01 – Tổng quan người lao động
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §16.1 (Tổng quan); Hình 01 (Web & App).<br>[ĐÃ CHỐT DEC-06] Quy tắc sinh 'Việc nên làm' chưa được mô tả (đã chốt, xem DEC-06).

#### FR-DSH-02 – Nhận & xử lý thông báo, cảnh báo có lý do

- **UC:** UC-DSH-02 | **Nhóm:** Tổng quan & thông báo | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Báo cho các role về sự kiện cần chú ý mà không lộ dữ liệu nhạy cảm.
- **Mô tả:** Hệ thống sinh thông báo trung tính (cảnh báo lệch cần làm rõ, hết hạn grant, Law Pack mới ảnh hưởng, phản hồi chuyên viên, yêu cầu bổ sung, sự cố hệ thống). Mỗi thông báo có lý do và liên kết đến nơi xử lý; user đánh dấu đã đọc/đã xử lý.
- **Actor chính:** Mọi role
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi); Người thân (Theo dõi); R02 – Support Specialist: Chuyên viên (Theo dõi); Case Manager (Theo dõi); Legal Expert (Theo dõi); R03 – Admin: Admin hệ thống (Theo dõi); Knowledge Editor (Theo dõi); Knowledge Reviewer (Theo dõi); Knowledge Publisher (Theo dõi); Security & Audit (Theo dõi); AI Studio (Theo dõi)
- **Actor/Role phối hợp:** Dịch vụ thông báo (A07); R02 (Theo dõi); R03 (Theo dõi)
- **Điều kiện tiên quyết:** Sự kiện kích hoạt thuộc phạm vi quyền của người nhận.
- **Đầu vào:** Sự kiện nguồn, role người nhận, mức hiển thị.
- **Luồng chính:** 1. Một sự kiện nghiệp vụ xảy ra.<br>2. Hệ thống tạo thông báo với nội dung trung tính và lý do.<br>3. Dịch vụ thông báo gửi tới thiết bị/Web của đúng role.<br>4. Người nhận mở thông báo, hệ thống điều hướng tới màn hình xử lý.<br>5. Người nhận đánh dấu đã xử lý hoặc bỏ qua.
- **Luồng thay thế:** A1: Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng.
- **Ngoại lệ:** E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.<br>E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Thông báo được ghi nhận trạng thái. | **Đầu ra:** Thông báo, huy hiệu.
- **Trạng thái dữ liệu:** Mới → Đã đọc → Đã xử lý / Đã bỏ qua
- **Quyền truy cập:** R01: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Sửa.<br>[Người thân] Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. Quyền trong UC: Xem, Sửa.; R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Sửa.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Sửa.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem, Sửa.; R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Sửa.<br>[Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem, Sửa.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem, Sửa.<br>[Knowledge Publisher] Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. Quyền trong UC: Xem, Sửa.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Sửa.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem, Sửa.
- **Business Rules liên quan:** BR-DSH-01, BR-DSH-02, BR-DSH-03 | Quyết định: DEC-07
- **Màn hình mockup:** HX03 – Trung tâm thông báo (chuông chỉ là biểu tượng, chưa có màn hình) (bổ sung)<br>HX20 – Thông báo cho chuyên viên (ca mới, gia hạn/hết quyền đọc, yêu cầu bổ sung) (bổ sung)<br>HX31 – Màn hình trạng thái hệ thống: ngoại tuyến, đồng bộ lỗi, chưa đủ dữ liệu, đã hết hạn quyền (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §14.1 (thông báo trung tính), §16.1; mockup chỉ có biểu tượng chuông.<br>[ĐÃ CHỐT DEC-07] Chưa có danh mục loại thông báo, kênh và ngôn ngữ; không có màn hình trung tâm thông báo.

#### FR-DSH-03 – Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu

- **UC:** UC-DSH-03 | **Nhóm:** Tổng quan & thông báo | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Cho người dùng biết hệ thống đang ngoại tuyến hay trực tuyến, dữ liệu đã đồng bộ chưa, và vì sao một kết quả đang ở trạng thái Chưa đủ dữ liệu, Stale hoặc Hết hạn quyền.
- **Mô tả:** Hệ thống hiển thị thống nhất ở mọi màn hình một dải trạng thái: kết nối (trực tuyến/ngoại tuyến/hạn chế), lần đồng bộ gần nhất, số thao tác đang chờ, và nhãn trạng thái dữ liệu của kết quả đang xem. Khi ngoại tuyến, chức năng chạy cục bộ vẫn dùng được; chức năng cần máy chủ (gửi gói, chuyên viên đọc ca) hiển thị lý do và hàng chờ. Nhãn Chưa đủ dữ liệu không bao giờ hiển thị như 0.
- **Actor chính:** Mọi role
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi); Người thân (Theo dõi); R02 – Support Specialist: Chuyên viên (Theo dõi); Case Manager (Theo dõi); Legal Expert (Theo dõi); R03 – Admin: Admin hệ thống (Theo dõi)
- **Actor/Role phối hợp:** Local Core; Dịch vụ thông báo (A07); R02 (Theo dõi); R03 (Theo dõi)
- **Điều kiện tiên quyết:** Ứng dụng đang chạy.
- **Đầu vào:** Trạng thái kết nối do Local Core xác định, hàng đợi đồng bộ, trạng thái kết quả/quyền.
- **Luồng chính:** 1. Hệ thống theo dõi kết nối và hàng đợi.<br>2. Hiển thị dải trạng thái ở đầu màn hình.<br>3. Người dùng mở chi tiết để xem thao tác chờ và lý do của nhãn trạng thái.<br>4. Khi có mạng lại, hệ thống đồng bộ theo thứ tự và cập nhật nhãn.
- **Luồng thay thế:** A1: Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện trạng thái cục bộ.
- **Ngoại lệ:** E1: Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ.<br>E2: Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu.
- **Kết quả (Post-condition):** Trạng thái hiển thị đúng; không đổi dữ liệu nghiệp vụ. | **Đầu ra:** Dải trạng thái và chi tiết hàng chờ.
- **Trạng thái dữ liệu:** Trực tuyến / Ngoại tuyến / Hạn chế
- **Quyền truy cập:** R01: Chỉ trạng thái của thiết bị/tài khoản của chính mình. Quyền trong UC: Xem.; R02: Chỉ trạng thái của chính mình và hạn quyền đọc các ca được cấp. Quyền trong UC: Xem.; R03: Chỉ trạng thái của chính mình; chỉ số tổng hợp xem ở UC-ADM-01. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-DSH-07, BR-DSH-08, BR-DSH-09, BR-DSH-10 | Quyết định: DEC-08
- **Màn hình mockup:** HX31 – Màn hình trạng thái hệ thống: ngoại tuyến, đồng bộ lỗi, chưa đủ dữ liệu, đã hết hạn quyền (bổ sung)
- **Căn cứ/ghi chú:** [Bổ sung BA – đã chốt] Báo cáo §2.3 (nguyên tắc offline-capable), §14.1; mockup dùng nhãn Chưa đủ dữ liệu/Lệch cần làm rõ nhưng không có màn hình trạng thái hệ thống.<br>[ĐÃ CHỐT DEC-08] Chính sách thử lại đồng bộ; nội dung hiển thị khi ngoại tuyến lâu.

### CON – Contract DNA

#### FR-CON-01 – Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị

- **UC:** UC-CON-01 | **Nhóm:** Trí tuệ hợp đồng | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Biến hợp đồng ngoại ngữ thành dữ liệu điều khoản có nguồn mà vẫn giữ bản gốc.
- **Mô tả:** User chụp ảnh hoặc nhập PDF; hệ thống giữ bản gốc, xử lý trích xuất cục bộ (Z0) và lập bảng điều khoản với giá trị trích, nguồn (trang/dòng) và trạng thái. Bộ phân tích coi tài liệu là dữ liệu không tin cậy, không thực thi chỉ dẫn nhúng. OCR/LLM chỉ đề xuất, không kết luận.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** OCR/LLM cục bộ (A06)
- **Điều kiện tiên quyết:** Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết.
- **Đầu vào:** Ảnh/PDF hợp đồng hoặc phụ lục.
- **Luồng chính:** 1. User chọn 'Tải hợp đồng' (Web: nhập tệp; App: chụp).<br>2. Hệ thống lưu bản gốc, tính mã băm và ghi vào Evidence Log.<br>3. OCR + trích xuất điều khoản trên máy, gắn trang/dòng nguồn.<br>4. Hệ thống phân loại từng điều khoản: Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu.<br>5. Hiển thị bảng điều khoản và số liệu tổng (đã chốt, xem DEC-09).
- **Luồng thay thế:** A1: Điều khoản không tìm thấy (ví dụ phí môi giới) → trạng thái 'Chưa đủ dữ liệu', không điểm tổng.<br>A2: Điều khoản giữ giấy tờ → gắn cờ cần rà soát (UC-LEG-01).
- **Ngoại lệ:** E1: Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.<br>E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.<br>E3: Tệp độc hại/vượt tài nguyên → từ chối phân tích, báo lỗi, không thực thi nội dung nhúng.
- **Kết quả (Post-condition):** Hợp đồng và điều khoản trích xuất được lưu cục bộ, chưa tin cậy cho tới khi xác nhận. | **Đầu ra:** Bảng điều khoản; bản gốc bất biến.
- **Trạng thái dữ liệu:** Chưa trích → Đã trích (chờ xác nhận)
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.
- **Business Rules liên quan:** BR-CON-01, BR-CON-02, BR-CON-03, BR-CON-04, BR-CON-05, BR-CON-06, BR-CON-07, BR-CON-08, BR-CON-09, BR-CON-10, BR-CON-11, BR-CON-12, BR-CON-13, BR-CON-14 | Quyết định: DEC-09
- **Màn hình mockup:** H02 – Contract DNA – Hợp đồng
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.1; §14.1 (Tài liệu độc hại); Hình 02 (Tải hợp đồng, bảng điều khoản).<br>[ĐÃ CHỐT DEC-09] Khả năng OCR theo từng ngôn ngữ/chữ viết cần ma trận độ phủ (UC-KNW-01).

#### FR-CON-02 – Xác nhận/sửa trường điều khoản và đối chiếu bản gốc

- **UC:** UC-CON-02 | **Nhóm:** Trí tuệ hợp đồng | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Bảo đảm mọi trường tiền/thời gian/điều kiện đều được user xác nhận trước khi đi vào phép tính.
- **Mô tả:** User chọn một điều khoản, xem đoạn gốc được tô sáng cùng bản dịch song ngữ hỗ trợ, rồi Xác nhận hoặc Sửa giá trị. Trường chưa xác nhận không bao giờ được dùng như sự thật.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Xử lý)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Hợp đồng đã trích (UC-CON-01).
- **Đầu vào:** Lựa chọn điều khoản và giá trị xác nhận/sửa.
- **Luồng chính:** 1. User chọn điều khoản trong bảng.<br>2. Hệ thống hiển thị bản gốc trang/dòng và bản dịch hỗ trợ.<br>3. User bấm Xác nhận hoặc Sửa giá trị.<br>4. Hệ thống cập nhật trạng thái và đánh dấu kết quả phụ thuộc là stale.<br>5. Cập nhật số liệu tổng quan (đã xác nhận/cần xác nhận).
- **Luồng thay thế:** A1: User không đồng ý với bản dịch → chỉ dựa vào bản gốc; bản dịch chưa được chuyên gia xác nhận có nhãn riêng.
- **Ngoại lệ:** E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.<br>E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Điều khoản chuyển 'Đã xác nhận' có thể dùng trong PayGuard/Salary Twin. | **Đầu ra:** Điều khoản đã xác nhận.
- **Trạng thái dữ liệu:** Cần bạn xác nhận → Đã xác nhận (hoặc sửa)
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Sửa.
- **Business Rules liên quan:** BR-CON-06, BR-CON-07, BR-CON-09, BR-CON-13, BR-CON-14, BR-CON-16
- **Màn hình mockup:** H02 – Contract DNA – Hợp đồng
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.1 (điều kiện kiểm chứng); Hình 02 (nút Xác nhận/Sửa).

#### FR-CON-03 – So sánh phiên bản hợp đồng/phụ lục theo điều khoản

- **UC:** UC-CON-03 | **Nhóm:** Trí tuệ hợp đồng | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Phát hiện nội dung thêm/bỏ/đổi giữa các bản cam kết và tác động tới quyền lợi.
- **Mô tả:** Khi tải phiên bản mới (phụ lục, hợp đồng gia hạn), hệ thống so sánh theo điều khoản và thực thể, phân loại Thêm/Bỏ/Thay đổi/Chưa ghép được, đối chiếu với quy tắc đã duyệt của Legal Compass và chỉ ra kỳ/quyền lợi bị ảnh hưởng.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Xử lý)
- **Actor/Role phối hợp:** Local Core, Law Pack Engine
- **Điều kiện tiên quyết:** Có ít nhất hai phiên bản hợp đồng.
- **Đầu vào:** Hai phiên bản hợp đồng đã trích.
- **Luồng chính:** 1. User chọn hai phiên bản để so sánh.<br>2. Hệ thống ghép điều khoản theo thực thể.<br>3. Phân loại thay đổi và đối chiếu quy tắc hiệu lực theo thời điểm.<br>4. Hiển thị danh sách thay đổi kèm kỳ/khoản bị ảnh hưởng.<br>5. User có thể chuyển thay đổi vào Case Pack hoặc hỏi Rights Agent.
- **Luồng thay thế:** A1: Điều khoản không ghép được → nhãn 'Chưa ghép được', để user chọn thủ công.
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.<br>E2: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- **Kết quả (Post-condition):** Kết quả so sánh được lưu kèm phiên bản. | **Đầu ra:** Danh sách thay đổi điều khoản.
- **Trạng thái dữ liệu:** Thêm / Bỏ / Thay đổi / Chưa ghép được
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.
- **Business Rules liên quan:** BR-CON-03, BR-CON-13, BR-CON-15 | Quyết định: DEC-10
- **Màn hình mockup:** HX04 – Hồ sơ hợp đồng: tab So sánh phiên bản / So sánh trước khi ký (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §5.1 (so sánh phiên bản).<br>[ĐÃ CHỐT DEC-10] Không có mockup so sánh phiên bản.

#### FR-CON-04 – So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng)

- **UC:** UC-CON-04 | **Nhóm:** Trí tuệ hợp đồng | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Giúp user hiểu điều kiện và điểm cần làm rõ trước khi ký.
- **Mô tả:** Chế độ so sánh mô phỏng các điều kiện đã khai báo (không phán xét hợp pháp hay vô hiệu), đối chiếu với quy tắc đã duyệt và gợi ý điểm cần hỏi trước khi ký; có thể kết nối Salary Twin để so lời đề nghị nhiều quốc gia.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Law Pack Engine
- **Điều kiện tiên quyết:** Có dự thảo hợp đồng/lời đề nghị.
- **Đầu vào:** Dự thảo hợp đồng, điều kiện khai báo.
- **Luồng chính:** 1. User tải dự thảo.<br>2. Hệ thống trích điều khoản (UC-CON-01).<br>3. So sánh với quy tắc và với phương án khác.<br>4. Hiển thị điểm cần làm rõ trước khi ký, không kết luận hợp pháp/vô hiệu.<br>5. User lưu hoặc đưa sang Salary Twin.
- **Luồng thay thế:** A1: Dự thảo thiếu điều khoản quan trọng → liệt kê 'Chưa đủ dữ liệu'.
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.<br>E2: Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.
- **Kết quả (Post-condition):** Danh sách điểm cần làm rõ trước khi ký. | **Đầu ra:** Báo cáo so sánh trước ký.
- **Trạng thái dữ liệu:** Dự thảo → Đã so sánh
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.
- **Business Rules liên quan:** BR-CON-02, BR-CON-06, BR-CON-12, BR-TWN-10 | Quyết định: DEC-18
- **Màn hình mockup:** HX04 – Hồ sơ hợp đồng: tab So sánh phiên bản / So sánh trước khi ký (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §5.1 (chế độ so sánh trước khi ký), §3 (người chuẩn bị di cư).<br>[ĐÃ CHỐT DEC-18] Không có mockup.

### LOG – Work Log

#### FR-LOG-01 – Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)

- **UC:** UC-LOG-01 | **Nhóm:** Nhật ký giờ làm | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Lưu sự kiện lao động có nguồn và mức xác nhận để làm đầu vào đối chiếu lương.
- **Mô tả:** User ghi bắt đầu/kết thúc ca, nghỉ, làm thêm, nghỉ phép; hỗ trợ ca qua nửa đêm, múi giờ, hiệu chỉnh. Mỗi sự kiện có mức nguồn (tự khai / user xác nhận / bên độc lập xác nhận). Hệ thống tính thời lượng và cảnh báo ca trùng/bất hợp lý nhưng không tự coi giờ vượt chuẩn là làm thêm được hưởng. Không dùng định vị liên tục.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Có hồ sơ và kỳ lương xác định.
- **Đầu vào:** Giờ bắt đầu/kết thúc, loại sự kiện, ghi chú, nguồn.
- **Luồng chính:** 1. User bấm 'Thêm giờ'.<br>2. Nhập ngày, giờ bắt đầu–kết thúc, loại sự kiện.<br>3. Hệ thống chuẩn hóa múi giờ, tính thời lượng và kiểm tra trùng/bất hợp lý.<br>4. Lưu sự kiện với mức nguồn; hiển thị trên lịch.<br>5. Cập nhật tổng giờ kỳ và đánh dấu kết quả đối chiếu liên quan (nếu có) là stale.
- **Luồng thay thế:** A1: Ghi ngoại tuyến → lưu cục bộ, không cần mạng.<br>A2: Ca qua nửa đêm → tự cắt theo kỳ nửa mở.
- **Ngoại lệ:** E1: Ca trùng hoặc khoảng thời gian bất hợp lý → cảnh báo, user xác nhận lại.<br>E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- **Kết quả (Post-condition):** Sự kiện được lưu; tổng giờ kỳ cập nhật. | **Đầu ra:** Sự kiện làm việc.
- **Trạng thái dữ liệu:** Tự khai → Đã xác nhận → Được bên độc lập xác nhận
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.
- **Business Rules liên quan:** BR-LOG-01, BR-LOG-02, BR-LOG-03, BR-LOG-04, BR-LOG-05, BR-LOG-06, BR-LOG-07, BR-LOG-09 | Quyết định: DEC-11
- **Màn hình mockup:** H08 – Work Log – Nhật ký giờ làm
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.7; Hình 08 (Ghi nhận mới).<br>[ĐÃ CHỐT DEC-11] 'Bên độc lập xác nhận' ai thực hiện và bằng cơ chế nào chưa nêu (đã chốt, xem DEC-11).

#### FR-LOG-02 – Đính kèm bằng chứng cho sự kiện giờ làm

- **UC:** UC-LOG-02 | **Nhóm:** Nhật ký giờ làm | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Gắn ảnh bảng chấm công/tin nhắn quản lý làm căn cứ cho giờ làm.
- **Mô tả:** User chụp bảng chấm công hoặc dán tin nhắn quản lý; tệp được lưu vào Evidence Vault và liên kết sự kiện; nguồn hiển thị 'Ảnh chấm công', 'Tin nhắn quản lý', 'Nhập tay'.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Evidence Vault
- **Điều kiện tiên quyết:** Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp.
- **Đầu vào:** Ảnh bảng chấm công (tệp ảnh) hoặc nội dung tin nhắn dán vào; sự kiện giờ làm cần gắn.
- **Luồng chính:** 1. Từ màn hình ghi nhận, chọn 'Chụp bảng chấm công' hoặc 'Dán tin nhắn'.<br>2. Hệ thống lưu tệp, chuẩn hóa nội dung, tính mã băm.<br>3. Ghi vào chuỗi mã băm Evidence Log.<br>4. Liên kết với sự kiện; cập nhật mức nguồn.<br>5. Hiển thị số giờ có bằng chứng kèm (ví dụ 18/24 giờ – minh họa).
- **Luồng thay thế:** A1: Tin nhắn dán không có ngày → hệ thống yêu cầu user bổ sung ngày trước khi lưu.<br>A2: Một bằng chứng dùng cho nhiều sự kiện → user chọn nhiều ngày để liên kết.<br>A3: User bỏ qua bằng chứng → sự kiện giữ mức nguồn "tự khai".
- **Ngoại lệ:** E1: Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.<br>E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Bằng chứng gắn vào sự kiện. | **Đầu ra:** Mục chứng cứ đã liên kết với sự kiện; tỷ lệ giờ có bằng chứng của kỳ.
- **Trạng thái dữ liệu:** Chưa có bằng chứng → Có bằng chứng
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.
- **Business Rules liên quan:** BR-LOG-07, BR-LOG-08, BR-EVI-03, BR-EVI-05
- **Màn hình mockup:** H08 – Work Log – Nhật ký giờ làm<br>H04 – Evidence Vault – Kho bằng chứng
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.7, §5.3; Hình 08 (Chụp bảng chấm công, Dán tin nhắn).

#### FR-LOG-03 – Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo

- **UC:** UC-LOG-03 | **Nhóm:** Nhật ký giờ làm | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Cho user thấy phân bố giờ làm và chênh với phiếu lương.
- **Mô tả:** Lịch tháng/kỳ lương hiển thị giờ làm thêm theo ngày, tổng giờ trong tháng và trong kỳ, số giờ có bằng chứng, chênh với phiếu; biểu đồ theo tuần; danh sách ghi nhận gần đây.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm.
- **Đầu vào:** Chế độ xem (tháng/kỳ lương), kỳ lương được chọn, bộ lọc ngày.
- **Luồng chính:** 1. User mở Nhật ký giờ làm.<br>2. Chọn chế độ Tháng hoặc Kỳ lương.<br>3. Hệ thống tổng hợp giờ theo ngày/tuần/kỳ (kỳ nửa mở).<br>4. Hiển thị chênh so với phiếu lương nếu đã nhập phiếu.<br>5. User chọn một ngày để xem/sửa sự kiện.
- **Luồng thay thế:** A1: Giờ ngoài kỳ → đẩy sang kỳ kế tiếp và đánh dấu.<br>A2: Chưa nhập phiếu lương → chỉ hiển thị tổng giờ, không hiển thị chênh lệch.<br>A3: Có ngày thiếu dữ liệu → hiển thị "Chưa đủ dữ liệu", không coi là 0 giờ.
- **Ngoại lệ:** E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- **Kết quả (Post-condition):** Không đổi dữ liệu. | **Đầu ra:** Lịch giờ làm; tổng hợp ngày/tuần/kỳ; cảnh báo chênh so với phiếu lương.
- **Trạng thái dữ liệu:** Kỳ mở → Kỳ đã chốt (theo kỳ lương)
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.
- **Business Rules liên quan:** BR-LOG-06, BR-LOG-07, BR-LOG-10, BR-LOG-11
- **Màn hình mockup:** H08 – Work Log – Nhật ký giờ làm<br>H01 – Tổng quan người lao động
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.7; Hình 08; Hình 01.

#### FR-LOG-04 – Hiệu chỉnh sự kiện sau khi khóa kỳ

- **UC:** UC-LOG-04 | **Nhóm:** Nhật ký giờ làm | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Sửa dữ liệu giờ làm mà không viết lại lịch sử.
- **Mô tả:** Kỳ đã đối chiếu được khóa thành snapshot; chỉnh sửa sau đó tạo sự kiện hiệu chỉnh mới với lý do, kích hoạt tính lại cục bộ các kỳ/điều khoản liên quan và đánh dấu kết quả cũ.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Xử lý)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Kỳ đã khóa.
- **Đầu vào:** Sự kiện hiệu chỉnh và lý do.
- **Luồng chính:** 1. User chọn sự kiện trong kỳ đã khóa.<br>2. Hệ thống yêu cầu nhập lý do hiệu chỉnh.<br>3. Tạo sự kiện hiệu chỉnh mới (không sửa bản cũ).<br>4. Kỳ chuyển 'Cần tính lại'; kết quả cũ đánh dấu stale và giữ nguyên.<br>5. User chạy lại đối chiếu (UC-PAY-04).
- **Luồng thay thế:** A1: User hủy hiệu chỉnh → không thay đổi.
- **Ngoại lệ:** E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- **Kết quả (Post-condition):** Bản hiệu chỉnh được lưu; kết quả cũ còn nguyên. | **Đầu ra:** Sự kiện hiệu chỉnh.
- **Trạng thái dữ liệu:** Đã khóa → Cần tính lại
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.
- **Business Rules liên quan:** BR-LOG-03, BR-LOG-04, BR-LOG-12, BR-LOG-13 | Quyết định: DEC-18
- **Màn hình mockup:** HX05 – Nhật ký giờ làm: hiệu chỉnh sau khóa kỳ (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §5.7 (snapshot, hiệu chỉnh bằng sự kiện mới).<br>[ĐÃ CHỐT DEC-18] Không có mockup.

### PAY – PayGuard AI

#### FR-PAY-01 – Nhập phiếu lương và trích xuất thành phần

- **UC:** UC-PAY-01 | **Nhóm:** Đối chiếu lương | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Đưa phiếu lương vào hệ thống dưới dạng các thành phần có thể đối chiếu.
- **Mô tả:** User chụp/tải phiếu; hệ thống nhận dạng trên máy và trích lương cơ bản, tăng ca, phụ cấp, thưởng, thuế, bảo hiểm, khấu trừ, tổng, thực nhận, ngày thanh toán; user xác nhận kết quả nhận dạng.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** OCR cục bộ
- **Điều kiện tiên quyết:** Đã chọn kỳ lương; Local Core đã sẵn sàng OCR.
- **Đầu vào:** Ảnh/PDF phiếu lương; kỳ lương; tiền tệ.
- **Luồng chính:** 1. User chọn 'Tải phiếu lương'.<br>2. Hệ thống OCR cục bộ và trích thành phần.<br>3. User xác nhận hoặc sửa từng thành phần.<br>4. Kiểm khép kín số học (gộp − khấu trừ = thực nhận).<br>5. Lưu phiếu; ghi vào Evidence Log; chuyển sang đối chiếu.
- **Luồng thay thế:** A1: Nhiều khoản thanh toán trong kỳ → nhập nhiều khoản và cộng theo loại.<br>A2: OCR sai → user sửa từng thành phần thủ công.<br>A3: Phiếu bằng ngôn ngữ khác → OCR theo ngôn ngữ đã chọn, thành phần nào không nhận diện được để trống và đánh dấu.
- **Ngoại lệ:** E1: Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.<br>E2: Số học không khép kín → báo lỗi trích xuất để user sửa.
- **Kết quả (Post-condition):** Phiếu lương đã xác nhận. | **Đầu ra:** Phiếu lương có cấu trúc (gộp, khấu trừ, thực nhận); mục trong Evidence Log.
- **Trạng thái dữ liệu:** Đã nhập
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa.
- **Business Rules liên quan:** BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-04, BR-PAY-05, BR-PAY-06, BR-PAY-07, BR-PAY-08, BR-PAY-09, BR-PAY-10, BR-PAY-11, BR-PAY-12 | Quyết định: DEC-12
- **Màn hình mockup:** H03 – PayGuard AI – Kiểm tra lương
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.2; Hình 03 (Tải phiếu lương; Phiếu lương 11/2026).<br>[ĐÃ CHỐT DEC-12] Cần màn hình thiết lập kỳ lương theo hợp đồng.

#### FR-PAY-02 – Đối chiếu bốn nguồn theo kỳ lương

- **UC:** UC-PAY-02 | **Nhóm:** Đối chiếu lương | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Phát hiện chênh lệch có căn cứ giữa hợp đồng, giờ làm, phiếu lương, tiền thực nhận.
- **Mô tả:** MG-Reconcile căn chỉnh kỳ/đơn vị/cơ sở tính rồi tính độc lập ba lớp: theo hợp đồng, theo pháp luật (phạm vi hỗ trợ), nhất quán nội tại; kết quả theo từng hạng mục với 3 trạng thái (Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu) và giả thuyết nguyên nhân. Hạng mục thiếu dữ liệu không che chênh lệch đã xác minh.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Xử lý)
- **Actor/Role phối hợp:** Local Core, GuardProof, Law Pack Engine
- **Điều kiện tiên quyết:** Có hợp đồng đã xác nhận, giờ làm kỳ và phiếu lương.
- **Đầu vào:** Kỳ lương, ba nguồn đã xác nhận, quy tắc hiệu lực.
- **Luồng chính:** 1. User chọn kỳ lương.<br>2. Hệ thống chạy tám bước đối chiếu.<br>3. Hiển thị bảng từng dòng: tính từ bằng chứng / trên phiếu / chênh lệch / nhãn.<br>4. Hiển thị 'Mệnh đề đã kiểm', bước tiếp theo và câu hỏi gợi ý.<br>5. Ghi kết quả với mã băm đầu vào, phiên bản gói và bộ tính.
- **Luồng thay thế:** A1: Input đổi → tạo lần chạy mới, giữ lần cũ.
- **Ngoại lệ:** E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.<br>E2: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.<br>E3: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- **Kết quả (Post-condition):** Kết quả đối chiếu được lưu kèm trace. | **Đầu ra:** Bảng đối chiếu.
- **Trạng thái dữ liệu:** Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.
- **Business Rules liên quan:** BR-LOG-10, BR-LOG-11, BR-PAY-13, BR-PAY-14, BR-PAY-15, BR-PAY-16 | Quyết định: DEC-13
- **Màn hình mockup:** H03 – PayGuard AI – Kiểm tra lương<br>H01 – Tổng quan người lao động
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.2, §10.2; Hình 03.<br>[ĐÃ CHỐT DEC-13] Lớp so với pháp luật chưa hiển thị riêng; số bước trên mockup khác với 8 bước của MG-Reconcile (xem Gap).

#### FR-PAY-03 – Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu

- **UC:** UC-PAY-03 | **Nhóm:** Đối chiếu lương | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Chuyển chênh lệch thành hành động an toàn, không kết luận vi phạm.
- **Mô tả:** Hệ thống sinh bản nháp 'Câu hỏi nên hỏi nhân sự' từ mẫu đã duyệt và gợi ý bước tiếp theo (hỏi nhân sự, bổ sung ảnh bảng chấm công). User sao chép hoặc gửi nháp; mọi việc gửi cần xác nhận.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Rights Agent
- **Điều kiện tiên quyết:** Có hạng mục 'Lệch cần làm rõ'.
- **Đầu vào:** Kết quả đối chiếu có hạng mục "Lệch cần làm rõ"; ngôn ngữ nháp.
- **Luồng chính:** 1. User mở kết quả có lệch.<br>2. Hệ thống sinh nháp từ mẫu.<br>3. User chỉnh sửa nếu muốn.<br>4. User chọn Sao chép hoặc Gửi bản nháp (qua UC-AGT-02/UC-SHR-01).<br>5. Hệ thống ghi nhật ký.
- **Luồng thay thế:** A1: User không gửi → lưu nháp trong hồ sơ.<br>A2: Chọn ngôn ngữ khác → hệ thống sinh lại bản nháp song ngữ.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.<br>E2: Hạng mục thiếu dữ liệu → nháp chỉ nêu câu hỏi xin bổ sung, không khẳng định bị thiếu lương.
- **Kết quả (Post-condition):** Nháp được lưu hoặc gửi theo xác nhận. | **Đầu ra:** Bản nháp câu hỏi giải trình (song ngữ) và danh sách bước tiếp theo.
- **Trạng thái dữ liệu:** Nháp → Đã sao chép/Đã gửi
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Gửi/Chia sẻ.
- **Business Rules liên quan:** BR-PAY-13, BR-PAY-17, BR-AGT-04
- **Màn hình mockup:** H03 – PayGuard AI – Kiểm tra lương
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.2; Hình 03.

#### FR-PAY-04 – Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi

- **UC:** UC-PAY-04 | **Nhóm:** Đối chiếu lương | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Bảo đảm kết quả tái lập được và lịch sử không bị viết lại.
- **Mô tả:** Kỳ đã đối chiếu được khóa; khi giờ làm, hợp đồng, bối cảnh hoặc Law Pack đổi, đồ thị phụ thuộc đánh dấu stale và chỉ tính lại phần phụ thuộc, giữ bản cũ.
- **Actor chính:** Hệ thống / User
- **Role thực hiện:** R01 – User: Người lao động (Xử lý)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Có kết quả đối chiếu.
- **Đầu vào:** Sự kiện thay đổi dữ liệu.
- **Luồng chính:** 1. Hệ thống phát hiện đầu vào đổi.<br>2. Đánh dấu kết quả liên quan stale.<br>3. Thông báo user.<br>4. User chạy lại; hệ thống tạo lần chạy mới.<br>5. Bản cũ vẫn xem được.
- **Luồng thay thế:** A1: User bỏ qua → giữ stale.
- **Ngoại lệ:** E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- **Kết quả (Post-condition):** Có lần chạy mới, bản cũ còn. | **Đầu ra:** Lần chạy mới.
- **Trạng thái dữ liệu:** Đã khóa → Cần tính lại → Đã tính lại
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.
- **Business Rules liên quan:** BR-LOG-12, BR-PAY-16, BR-GRD-02 | Quyết định: DEC-18
- **Màn hình mockup:** Chưa có mockup
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §5.7, §9.5.<br>[ĐÃ CHỐT DEC-18] Không có mockup.

### GRD – GuardProof – Kiểm chứng nhận định

#### FR-GRD-01 – Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')

- **UC:** UC-GRD-01 | **Nhóm:** Kiểm chứng nhận định | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Cho phép user và chuyên viên kiểm tra lại mọi nhận định.
- **Mô tả:** Mỗi kết quả có nút 'Vì sao?' mở phép tính, căn cứ, dữ liệu thiếu, phiên bản gói, mốc thời gian. GuardProof chạy bảy phép thử (nguồn, quy tắc, tái lập, liên quan, giới hạn, ngôn ngữ, toàn hồ sơ); không đạt → 'Chưa đủ dữ liệu'.
- **Actor chính:** Người lao động / Chuyên viên
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi); R02 – Support Specialist: Chuyên viên (Kiểm tra); Legal Expert (Kiểm tra); R03 – Admin: AI Studio (Kiểm tra)
- **Actor/Role phối hợp:** GuardProof; R02 (Kiểm tra); R03 (Kiểm tra)
- **Điều kiện tiên quyết:** Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc.
- **Đầu vào:** Mã nhận định/kết quả cần xem căn cứ.
- **Luồng chính:** 1. Chọn 'Vì sao?'.<br>2. Hệ thống hiển thị nguồn, quy tắc, phép tính, dữ liệu thiếu và giới hạn.<br>3. Cho phép mở từng căn cứ.<br>4. Hiển thị mức kiểm chứng đã đạt.<br>5. Có thể đưa vào Case Pack.
- **Luồng thay thế:** A1: Không tái lập được → hiển thị mức kiểm chứng từng phần.
- **Ngoại lệ:** E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.<br>E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- **Kết quả (Post-condition):** Không đổi dữ liệu. | **Đầu ra:** Gói căn cứ: nguồn, quy tắc, phép tính, dữ liệu thiếu, giới hạn, mức kiểm chứng.
- **Trạng thái dữ liệu:** Đạt / Từ chối / Chưa đủ dữ liệu / Stale
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.; R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.; R03: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-GRD-01, BR-GRD-02, BR-GRD-03, BR-GRD-04, BR-GRD-05, BR-GRD-06 | Quyết định: DEC-14
- **Màn hình mockup:** H03 – PayGuard AI – Kiểm tra lương<br>H07 – Rights Agent – Trợ lý quyền lợi<br>H21 – Hồ sơ kiểm chứng (Specialist)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §10.3, §16.2.<br>[ĐÃ CHỐT DEC-14] Chưa có màn hình chi tiết trace riêng.

### EVI – Evidence Vault & Case Pack

#### FR-EVI-01 – Thêm chứng cứ vào kho và ghi vào chuỗi mã băm

- **UC:** UC-EVI-01 | **Nhóm:** Kho chứng cứ & Case Pack | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Lưu tài liệu/sự kiện có nguồn gốc kiểm chứng được.
- **Mô tả:** User thêm ảnh, PDF, chứng từ, tin nhắn; hệ thống mã hóa, tính mã băm đã chuẩn hóa, nối vào chuỗi và ký điểm kiểm bằng khóa thiết bị. Không yêu cầu ghi âm bí mật hay thu thập trái quy định.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Đã có hồ sơ.
- **Đầu vào:** Tệp chứng cứ, loại, ngày.
- **Luồng chính:** 1. User bấm 'Thêm bằng chứng'.<br>2. Chọn loại, tệp, ngày.<br>3. Hệ thống mã hóa, chuẩn hóa, tính mã băm.<br>4. Nối vào chuỗi và ký điểm kiểm.<br>5. Hiển thị mục mới 'Trong chuỗi'.
- **Luồng thay thế:** A1: Thêm từ các module khác (hợp đồng, phiếu lương) → tự động.
- **Ngoại lệ:** E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.<br>E2: Tệp độc hại → từ chối.
- **Kết quả (Post-condition):** Mục chứng cứ nằm trong chuỗi. | **Đầu ra:** Mục chứng cứ; điểm kiểm mới.
- **Trạng thái dữ liệu:** Trong chuỗi
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.
- **Business Rules liên quan:** BR-EVI-01, BR-EVI-02, BR-EVI-03, BR-EVI-04, BR-EVI-05, BR-EVI-06, BR-EVI-07
- **Màn hình mockup:** H04 – Evidence Vault – Kho bằng chứng
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.3; Hình 04.

#### FR-EVI-02 – Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi

- **UC:** UC-EVI-02 | **Nhóm:** Kho chứng cứ & Case Pack | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Chứng minh dữ liệu không bị thay đổi sau khi lập mốc.
- **Mô tả:** User xem danh sách chứng cứ theo ngày, xem chuỗi mã băm (khối #10, #11, #12), chạy 'Kiểm tra gần nhất'; có thể bật dấu thời gian ngoài (chỉ gửi mã băm). Sửa một mục làm đứt chuỗi và bị phát hiện.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Kiểm tra)
- **Actor/Role phối hợp:** Evidence Log
- **Điều kiện tiên quyết:** Có ít nhất một mục chứng cứ trong Evidence Log.
- **Đầu vào:** Yêu cầu kiểm chứng chuỗi; khoảng thời gian cần xem.
- **Luồng chính:** 1. User mở Kho bằng chứng.<br>2. Hệ thống hiển thị danh sách và chuỗi mã băm.<br>3. User bấm Kiểm chứng.<br>4. Hệ thống tính lại và so với điểm kiểm đã ký.<br>5. Hiển thị Toàn vẹn / Đứt chuỗi.
- **Luồng thay thế:** A1: Chọn bật dấu thời gian ngoài → gửi mã băm (không gửi nội dung) qua Z1 tới dịch vụ dấu thời gian.<br>A2: Lọc theo loại chứng cứ/kỳ lương.
- **Ngoại lệ:** E1: Đứt chuỗi → cảnh báo, nêu mục bị thay đổi.
- **Kết quả (Post-condition):** Kết quả kiểm chứng được ghi nhận. | **Đầu ra:** Báo cáo toàn vẹn chuỗi; danh sách mục chứng cứ theo thời gian.
- **Trạng thái dữ liệu:** Toàn vẹn / Đứt chuỗi / Chưa kiểm
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.
- **Business Rules liên quan:** BR-EVI-05, BR-EVI-06, BR-EVI-07, BR-EVI-08
- **Màn hình mockup:** H04 – Evidence Vault – Kho bằng chứng
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.3, §14.2; Hình 04.

#### FR-EVI-03 – Lập và xuất Case Pack (gói chứng cứ có chọn lọc)

- **UC:** UC-EVI-03 | **Nhóm:** Kho chứng cứ & Case Pack | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Chuẩn bị hồ sơ song ngữ có căn cứ để chia sẻ hoặc xuất, tiết lộ chọn lọc.
- **Mô tả:** User chọn từng mục đưa vào gói (kết quả kiểm tra lương, điều khoản, ảnh phiếu gốc, nhật ký giờ), xem trước bản đã che dữ liệu nhạy cảm; phần không chọn giữ kín bằng cam kết theo trường. Gói gồm tóm tắt sự kiện, nhận định, nguồn quy tắc, phép tính. Có thể xuất gói và 'kiểm chứng ngoại tuyến'.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Cổng đồng ý (A02)
- **Điều kiện tiên quyết:** Có nhận định hoặc chứng cứ cần đóng gói.
- **Đầu vào:** Các mục chứng cứ/nhận định được chọn; mức che dữ liệu cho từng mục.
- **Luồng chính:** 1. User bấm 'Xuất gói'.<br>2. Bật/tắt từng mục để chia sẻ.<br>3. Hệ thống tạo bản xem trước đã che.<br>4. User xác nhận → xuất hoặc chuyển UC-SHR-01.<br>5. Ghi nhật ký tại Z1.
- **Luồng thay thế:** A1: Thiếu dữ liệu để chạy lại → người nhận chỉ xác minh phần đủ căn cứ, phần còn lại nhãn "Chưa đủ dữ liệu".<br>A2: User chỉ xuất tệp cục bộ, không chia sẻ → ghi nhật ký xuất, không qua Z1.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.<br>E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Case Pack được tạo. | **Đầu ra:** Case Pack (tệp hoặc gói chuẩn bị chia sẻ) kèm cam kết mã băm.
- **Trạng thái dữ liệu:** Soạn → Đã xuất
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.
- **Business Rules liên quan:** BR-EVI-10, BR-EVI-11, BR-EVI-12, BR-EVI-13 | Quyết định: DEC-15
- **Màn hình mockup:** H04 – Evidence Vault – Kho bằng chứng
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §5.3; Hình 04 (Xuất gói bằng chứng).<br>[ĐÃ CHỐT DEC-15] Chưa có màn hình xem trước bản che, chọn người nhận.

#### FR-EVI-04 – Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ)

- **UC:** UC-EVI-04 | **Nhóm:** Kho chứng cứ & Case Pack | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Sửa sai sót mà vẫn giữ lịch sử nguyên vẹn.
- **Mô tả:** Khi phát hiện sai, user thêm bản đính chính liên kết tới mục gốc; chuỗi mã băm giữ cả hai.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Xử lý)
- **Actor/Role phối hợp:** Evidence Log
- **Điều kiện tiên quyết:** Có mục chứng cứ cần đính chính.
- **Đầu vào:** Mục chứng cứ gốc; nội dung đính chính; lý do.
- **Luồng chính:** 1. Chọn mục.<br>2. Chọn 'Đính chính'.<br>3. Nhập nội dung/lý do.<br>4. Tạo mục mới nối chuỗi.<br>5. Hiển thị liên kết gốc–đính chính.
- **Luồng thay thế:** A1: User muốn xóa hẳn dữ liệu → chuyển UC-SEC-04 (đã chốt, xem DEC-26).<br>A2: Đính chính nhiều mục → tạo từng bản ghi bổ sung riêng.
- **Ngoại lệ:** E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.<br>E2: Mục gốc đã nằm trong Case Pack đang chia sẻ → cảnh báo bản chia sẻ cũ chưa có đính chính.
- **Kết quả (Post-condition):** Bản đính chính lưu. | **Đầu ra:** Bản ghi đính chính nối chuỗi, liên kết với bản gốc.
- **Trạng thái dữ liệu:** Gốc → Có đính chính
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.
- **Business Rules liên quan:** BR-LOG-13, BR-EVI-03, BR-EVI-09 | Quyết định: DEC-18, DEC-26
- **Màn hình mockup:** HX11 – Kho bằng chứng: Đính chính chứng cứ (bản ghi bổ sung) (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §5.3, §13.2.<br>[ĐÃ CHỐT DEC-18] Không có mockup.

### SHR – Chia sẻ & Đồng ý (Consent)

#### FR-SHR-01 – Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)

- **UC:** UC-SHR-01 | **Nhóm:** Chia sẻ & đồng ý | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Gửi nội dung riêng ra khỏi thiết bị chỉ khi user đồng ý, người nhận được xác minh.
- **Mô tả:** User chọn gói/mục, người nhận (chuyên viên/tổ chức đã xác minh), mục đích và hạn; xem trước bản đã che; đối chiếu mã so khớp khóa người nhận; xác nhận. Thiết bị mã hóa bằng khóa nội dung ngẫu nhiên và bọc khóa cho người nhận (HPKE). Máy chủ chỉ lưu bản mã, khóa bọc, metadata grant.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo); R02 – Support Specialist: Chuyên viên (Theo dõi)
- **Actor/Role phối hợp:** Máy chủ Z2, Cổng đồng ý; R02 (Theo dõi)
- **Điều kiện tiên quyết:** Có Case Pack; tổ chức đã xác minh.
- **Đầu vào:** Case Pack; người nhận (tổ chức/chuyên viên đã xác minh); mục đích; thời hạn; phạm vi từng mục.
- **Luồng chính:** 1. Chọn 'Chọn gói chia sẻ'.<br>2. Chọn người nhận và phạm vi.<br>3. Xem trước bản đã che.<br>4. Đối chiếu mã khóa người nhận.<br>5. Xác nhận → mã hóa và gửi.
- **Luồng thay thế:** A1: Rủi ro cao → đối chiếu mã khóa người nhận qua kênh khác.<br>A2: User chọn thời hạn khác mặc định → hệ thống cảnh báo nếu vượt mức tối đa.<br>A3: Gửi lại cho người nhận khác → tạo grant mới, không dùng lại grant cũ.
- **Ngoại lệ:** E1: Khóa người nhận bị đổi bất ngờ → chặn gửi.<br>E2: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.<br>E3: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Grant hiệu lực; người nhận thấy ca. | **Đầu ra:** Grant (phạm vi, hạn); bản mã gửi qua Cổng đồng ý; mục nhật ký Cổng.
- **Trạng thái dữ liệu:** Đang chia sẻ
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Tạo, Gửi/Chia sẻ.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-SHR-01, BR-SHR-02, BR-SHR-03, BR-SHR-04, BR-SHR-05, BR-SHR-06, BR-SHR-07 | Quyết định: DEC-15
- **Màn hình mockup:** H07 – Rights Agent – Trợ lý quyền lợi<br>H18 – Bảo mật và chia sẻ<br>H04 – Evidence Vault – Kho bằng chứng
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §9.4 DF-2, §14.3; Hình 07, Hình 18.<br>[ĐÃ CHỐT DEC-15] Mockup không có màn hình xem trước bản che/mã so khớp.

#### FR-SHR-02 – Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra

- **UC:** UC-SHR-02 | **Nhóm:** Chia sẻ & đồng ý | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Cho user kiểm soát quyền đã cấp.
- **Mô tả:** User xem nhật ký (thời điểm, nội dung, đích, kết quả), thu hồi grant bất kỳ lúc nào; máy chủ chặn tải mới và xóa khóa bọc; bản đã tải có thể không thu hồi được – user được giải thích.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Quản trị); R02 – Support Specialist: Chuyên viên (Theo dõi)
- **Actor/Role phối hợp:** Máy chủ Z2; R02 (Theo dõi)
- **Điều kiện tiên quyết:** Có ít nhất một grant đang hoạt động hoặc đã hết hạn.
- **Đầu vào:** Grant được chọn; hành động (Thu hồi/Gia hạn); thời hạn mới nếu gia hạn.
- **Luồng chính:** 1. Mở Bảo mật và chia sẻ.<br>2. Xem nhật ký.<br>3. Chọn grant → Thu hồi hoặc Gia hạn.<br>4. Máy chủ cập nhật.<br>5. Ghi nhật ký.
- **Luồng thay thế:** A1: Gia hạn cần user đồng ý lại và xem lại phạm vi.<br>A2: Thu hồi hàng loạt → thu hồi tất cả grant của một người nhận.
- **Ngoại lệ:** E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.<br>E2: Thu hồi khi mất mạng → hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là đã thu hồi cho đến khi máy chủ xác nhận.
- **Kết quả (Post-condition):** Grant cập nhật. | **Đầu ra:** Grant cập nhật; nhật ký Cổng gửi ra.
- **Trạng thái dữ liệu:** Đang chia sẻ → Hết hạn / Đã thu hồi
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Sửa, Xóa/Thu hồi.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-SHR-04, BR-SHR-06, BR-SHR-08 | Quyết định: DEC-15
- **Màn hình mockup:** H18 – Bảo mật và chia sẻ
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §14.3; Hình 18.

### LEG – Legal Compass

#### FR-LEG-01 – Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm

- **UC:** UC-LEG-01 | **Nhóm:** Tra cứu pháp lý | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Cho user biết quyền/nghĩa vụ nào có thể áp dụng cho mình, với điều kiện, ngoại lệ và nguồn.
- **Mô tả:** User khai báo (hoặc dùng) bối cảnh và đặt câu hỏi. Law Pack Engine xác định quy tắc theo nơi làm việc, vùng, ngành, tư cách và thời điểm, trả kết quả theo từng quy tắc với nhãn pháp lý (Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ), nguyên văn, bản dịch hỗ trợ, nguồn chính thức, hiệu lực, thứ tự ưu tiên áp dụng và dòng thời gian hai chiều. Thiếu gói được duyệt thì không thay bằng luật nước khác.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo); R02 – Support Specialist: Chuyên viên (Kiểm tra)
- **Actor/Role phối hợp:** Law Pack Engine (Z0); R02 (Kiểm tra)
- **Điều kiện tiên quyết:** Đã có bối cảnh; Law Pack của phạm vi (nếu có).
- **Đầu vào:** Câu hỏi, bối cảnh, thời điểm sự kiện.
- **Luồng chính:** 1. User nhập câu hỏi (ví dụ khấu trừ ký túc xá).<br>2. Hệ thống xác định phạm vi và phiên bản quy tắc hiệu lực theo thời điểm.<br>3. Trả kết quả theo quy tắc kèm nhãn, nguồn và điều kiện.<br>4. Hiển thị thứ tự ưu tiên và dòng thời gian hai chiều.<br>5. Ghi mỗi lần tra cứu vào nhật ký bằng chứng; có thể hỏi tiếp Rights Agent.
- **Luồng thay thế:** A1: Thiếu dữ liệu loại hợp đồng → nhãn 'Chưa rõ', nêu dữ liệu cần bổ sung.
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.<br>E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- **Kết quả (Post-condition):** Kết quả tra cứu được ghi nhật ký. | **Đầu ra:** Danh sách kết quả theo quy tắc.
- **Trạng thái dữ liệu:** Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-LEG-01, BR-LEG-02, BR-LEG-03, BR-LEG-04, BR-LEG-05, BR-LEG-06, BR-KNW-11 | Quyết định: DEC-13
- **Màn hình mockup:** H06 – Legal Compass – La bàn pháp lý
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.5, §11; Hình 06.<br>[ĐÃ CHỐT DEC-13] Nhãn 'Phù hợp' cần được hiểu là phù hợp với quy tắc mẫu, không phải kết luận hợp pháp.

#### FR-LEG-02 – Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ

- **UC:** UC-LEG-02 | **Nhóm:** Tra cứu pháp lý | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Bảo đảm user dùng gói tri thức đã ký, đúng phiên bản.
- **Mô tả:** Máy khách tải Law Pack từ registry (Z3), kiểm chữ ký TUF, chống lùi phiên bản, lưu đệm cục bộ; hiển thị trạng thái gói và độ phủ chức năng theo từng quốc gia/ngôn ngữ.
- **Actor chính:** Hệ thống / User
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi)
- **Actor/Role phối hợp:** Registry Law Pack (A04)
- **Điều kiện tiên quyết:** Có kết nối mạng.
- **Đầu vào:** Metadata registry (Z3); gói Law Pack mới (có chữ ký); phạm vi pháp lý của user.
- **Luồng chính:** 1. Ứng dụng kiểm tra metadata registry.<br>2. Tải gói mới và xác minh chữ ký/hạn.<br>3. Cài và chuyển phiên bản; gói cũ lưu trữ.<br>4. Đánh dấu kết quả phụ thuộc là stale.<br>5. Thông báo user.
- **Luồng thay thế:** A1: Tải gói không đủ dung lượng → hoãn và nhắc lại.<br>A2: User đổi phạm vi → kiểm tra gói của phạm vi mới.
- **Ngoại lệ:** E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.<br>E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Gói mới có hiệu lực cục bộ. | **Đầu ra:** Phiên bản Law Pack đã cài; báo cáo độ phủ phạm vi; danh sách kết quả bị stale.
- **Trạng thái dữ liệu:** Cũ → Mới
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-LEG-05, BR-LEG-06, BR-KNW-14 | Quyết định: DEC-17
- **Màn hình mockup:** H06 – Legal Compass – La bàn pháp lý
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §9.4 DF-3, §14.2; Hình 06 (Gói luật 2026.11).<br>[ĐÃ CHỐT DEC-17] Chưa có màn hình trạng thái gói.

#### FR-LEG-03 – Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi

- **UC:** UC-LEG-03 | **Nhóm:** Tra cứu pháp lý | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Cho user biết quyền/nghĩa vụ nào bị ảnh hưởng mà không viết lại lịch sử.
- **Mô tả:** Sau khi cài phiên bản quy tắc mới, hệ thống tính cục bộ các nhận định bị ảnh hưởng (kể cả quyền phi tiền tệ), giữ nguyên nhận định cũ, nêu mốc chuyển tiếp và điều kiện chưa biết.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi)
- **Actor/Role phối hợp:** Law Pack Engine
- **Điều kiện tiên quyết:** Đã cài Law Pack mới.
- **Đầu vào:** Phiên bản Law Pack cũ và mới; hồ sơ của user.
- **Luồng chính:** 1. Hệ thống so sánh phiên bản.<br>2. Xác định nhận định bị ảnh hưởng.<br>3. Gắn nhãn thay đổi.<br>4. Gửi thông báo.<br>5. User xem chi tiết và có thể hỏi Rights Agent.
- **Luồng thay thế:** A1: Không ảnh hưởng → thông báo "không đổi".<br>A2: Một phần bị ảnh hưởng → hiển thị phần đổi và đề nghị tính lại.
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.<br>E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- **Kết quả (Post-condition):** Nhận định cũ giữ, nhận định mới có thể tạo. | **Đầu ra:** Danh sách nhận định bị ảnh hưởng, nhãn thay đổi, đề nghị hành động.
- **Trạng thái dữ liệu:** Bị ảnh hưởng / Không đổi
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-GRD-02, BR-LEG-05 | Quyết định: DEC-18
- **Màn hình mockup:** HX09 – La bàn pháp lý: Tác động thay đổi luật lên hồ sơ của tôi (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §5.5 (Legal Transition & Impact Intelligence).<br>[ĐÃ CHỐT DEC-18] Không có mockup phía người dùng.

### AGT – Rights Agent

#### FR-AGT-01 – Hỏi đáp có kiểm chứng với Rights Agent

- **UC:** UC-AGT-01 | **Nhóm:** Trợ lý quyền lợi | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Hỗ trợ user hiểu hợp đồng, lương, quyền bằng câu trả lời có nguồn và biết lúc nào phải dừng.
- **Mô tả:** User hỏi bằng văn bản (hoặc giọng nói nếu nhận dạng ngoại tuyến được). Agent chỉ dùng dữ liệu đã cấp quyền và kết quả của các công cụ đã kiểm chứng; không tự tính tiền. Hiển thị 'Trả lời có nguồn', mệnh đề đã kiểm và từ chối kết luận khi thiếu nguồn. Chế độ trả lời: mô hình chỉ diễn đạt kết quả có cấu trúc / từ chối khi thiếu nguồn / chỉ dùng dữ liệu trên máy.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** GuardProof, Law Pack Engine
- **Điều kiện tiên quyết:** Có dữ liệu liên quan.
- **Đầu vào:** Câu hỏi của user (văn bản hoặc giọng nói); dữ liệu hồ sơ liên quan.
- **Luồng chính:** 1. User nhập câu hỏi.<br>2. Agent chọn quy trình có kiểm soát (hiểu hợp đồng/kiểm kỳ lương/tra cứu quyền/xác định chứng cứ thiếu).<br>3. Công cụ tính và GuardProof kiểm chứng.<br>4. Agent diễn đạt bằng mẫu đã duyệt và nêu mệnh đề đã kiểm.<br>5. Nếu thiếu dữ liệu: hỏi đúng thông tin cần và đề nghị chuyển chuyên viên.
- **Luồng thay thế:** A1: Giọng nói không nhận dạng được → nhập tay.
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.<br>E2: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.<br>E3: Tài liệu chứa chỉ dẫn độc hại → bỏ qua chỉ dẫn (chống chèn lệnh).
- **Kết quả (Post-condition):** Phiên hội thoại lưu cục bộ. | **Đầu ra:** Câu trả lời + mệnh đề đã kiểm.
- **Trạng thái dữ liệu:** Đã kiểm / Từ chối kết luận
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.
- **Business Rules liên quan:** BR-GRD-02, BR-AGT-01, BR-AGT-02, BR-AGT-03
- **Màn hình mockup:** H07 – Rights Agent – Trợ lý quyền lợi<br>HX07 – Tìm kênh hỗ trợ / tổ chức đã xác minh theo quốc gia (bổ sung)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.6; Hình 07.

#### FR-AGT-02 – Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động

- **UC:** UC-AGT-02 | **Nhóm:** Trợ lý quyền lợi | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Giúp user chuẩn bị yêu cầu giải trình, thư liên hệ mà vẫn kiểm soát.
- **Mô tả:** Agent soạn nháp bằng ngôn ngữ user và ngôn ngữ nơi làm việc; bản dịch chưa được chuyên gia xác nhận gắn nhãn. Hành động gửi, chia sẻ, xóa chỉ thực hiện sau thao tác xác nhận riêng; hệ thống không tự gửi hồ sơ.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Rights Agent
- **Điều kiện tiên quyết:** Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi.
- **Đầu vào:** Mục đích văn bản (hỏi giải trình, yêu cầu tài liệu, cảm ơn…); ngôn ngữ; kết quả/ngữ cảnh liên quan.
- **Luồng chính:** 1. Chọn 'Soạn nháp'.<br>2. Agent sinh nháp song ngữ.<br>3. User sửa.<br>4. User xác nhận hành động.<br>5. Thực hiện (sao chép/gửi qua UC-SHR-01/UC-SUP-01).
- **Luồng thay thế:** A1: User hủy → lưu nháp.<br>A2: User chỉ sao chép → không ghi nhận gửi.
- **Ngoại lệ:** E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.<br>E2: Văn bản chứa khẳng định chưa được kiểm chứng → Agent loại hoặc gắn nhãn "chưa kiểm chứng" trước khi cho phép gửi.
- **Kết quả (Post-condition):** Nháp hoặc hành động đã thực hiện. | **Đầu ra:** Bản nháp song ngữ; hành động user đã xác nhận.
- **Trạng thái dữ liệu:** Nháp → Đã gửi
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Gửi/Chia sẻ.
- **Business Rules liên quan:** BR-PAY-17, BR-AGT-04
- **Màn hình mockup:** H07 – Rights Agent – Trợ lý quyền lợi<br>H03 – PayGuard AI – Kiểm tra lương
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.6.

#### FR-AGT-03 – Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn

- **UC:** UC-AGT-03 | **Nhóm:** Trợ lý quyền lợi | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Ưu tiên an toàn của user, không thúc đẩy đối đầu.
- **Mô tả:** Khi phát hiện dấu hiệu, Agent đưa lựa chọn liên hệ kênh hỗ trợ đã xác minh (danh bạ) và không khuyến khích đối đầu trực tiếp với bên sử dụng lao động; user xác nhận mọi bước.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Danh bạ kênh hỗ trợ
- **Điều kiện tiên quyết:** Cuộc hội thoại chứa dấu hiệu ép buộc, đe dọa hoặc trả đũa; đã có danh bạ kênh hỗ trợ đã xác minh (UC-ADM-07).
- **Đầu vào:** Nội dung hội thoại/văn bản user cung cấp.
- **Luồng chính:** 1. Agent nhận diện dấu hiệu.<br>2. Hiển thị thông điệp an toàn.<br>3. Đưa kênh hỗ trợ đã xác minh.<br>4. User chọn liên hệ hoặc bỏ qua.<br>5. Có thể chuyển UC-SUP-01.
- **Luồng thay thế:** A1: User không muốn liên hệ → ghi nhận lựa chọn, không ép buộc.<br>A2: User muốn chuyển ca → UC-SUP-01.
- **Ngoại lệ:** E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- **Kết quả (Post-condition):** User được biết kênh an toàn. | **Đầu ra:** Thông điệp an toàn; danh sách kênh hỗ trợ đã xác minh theo vùng.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-AGT-05, BR-ADM-11 | Quyết định: DEC-18
- **Màn hình mockup:** HX08 – Màn hình an toàn khẩn: dấu hiệu ép buộc, đe dọa, trả đũa (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §5.6 (ưu tiên an toàn).<br>[ĐÃ CHỐT DEC-18] Không có mockup; danh bạ kênh hỗ trợ chưa có UC quản trị (xem UC-ADM-07).

### SUP – Support Center & Support Workspace

#### FR-SUP-01 – Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ

- **UC:** UC-SUP-01 | **Nhóm:** Yêu cầu hỗ trợ (User) | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Chuyển hồ sơ cần hỗ trợ tới tổ chức có kiểm soát.
- **Mô tả:** User chọn 'Hỗ trợ', mô tả vấn đề, đính kèm Case Pack và gửi qua UC-SHR-01. Hệ thống tạo ca với metadata tối thiểu tại Z2.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo); R02 – Support Specialist: Chuyên viên (Theo dõi); Case Manager (Theo dõi)
- **Actor/Role phối hợp:** Máy chủ Z2; R02 (Theo dõi)
- **Điều kiện tiên quyết:** User có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh.
- **Đầu vào:** Mô tả vấn đề; Case Pack/grant đã tạo qua UC-SHR-01; mức khẩn cấp user tự chọn (nếu có).
- **Luồng chính:** 1. User mở Hỗ trợ và chọn "Tạo yêu cầu".<br>2. Nhập mô tả vấn đề bằng ngôn ngữ của mình.<br>3. Chọn hoặc tạo gói chia sẻ (UC-SHR-01) và xem trước bản đã che.<br>4. Xác nhận gửi; hệ thống mã hóa và gửi qua Cổng đồng ý.<br>5. Hệ thống tạo ca ở trạng thái Mới, vào hàng đợi và thông báo cho user mã ca.
- **Luồng thay thế:** A1: Gửi từ Rights Agent ("Chuyển cho chuyên viên") → mô tả được điền sẵn, user xác nhận.<br>A2: Chưa có gói chia sẻ → user chỉ gửi mô tả, ca ghi "chưa có hồ sơ đính kèm".
- **Ngoại lệ:** E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.<br>E2: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Ca mới trong hàng đợi. | **Đầu ra:** Ca hỗ trợ (mã ca) ở trạng thái Mới; grant gắn với ca.
- **Trạng thái dữ liệu:** Mới
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Tạo, Gửi/Chia sẻ.; R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-SHR-01, BR-SUP-01, BR-SUP-02 | Quyết định: DEC-18
- **Màn hình mockup:** H07 – Rights Agent – Trợ lý quyền lợi<br>HX06 – Yêu cầu hỗ trợ và Ca của tôi (trạng thái, tin nhắn từ chuyên viên, bổ sung theo yêu cầu) (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1 (Support Center); Hình 07.<br>[ĐÃ CHỐT DEC-18] Chưa có mockup Support Center phía user.

#### FR-SUP-02 – Theo dõi ca và trả lời yêu cầu bổ sung/giải thích

- **UC:** UC-SUP-02 | **Nhóm:** Yêu cầu hỗ trợ (User) | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Giúp user theo dõi tiến độ và phản hồi chuyên viên.
- **Mô tả:** User xem trạng thái ca, đọc yêu cầu bổ sung, trả lời hoặc từ chối cung cấp thông tin; xem lịch sử.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Xử lý); R02 – Support Specialist: Chuyên viên (Phối hợp)
- **Actor/Role phối hợp:** Chuyên viên; R02 (Phối hợp)
- **Điều kiện tiên quyết:** Ca đang mở; user nhận được yêu cầu bổ sung hoặc giải thích.
- **Đầu vào:** Phản hồi/tài liệu bổ sung của user theo yêu cầu của chuyên viên.
- **Luồng chính:** 1. User nhận thông báo có phản hồi trên ca.<br>2. Mở ca và đọc yêu cầu/giải thích của chuyên viên.<br>3. Trả lời bằng văn bản hoặc chọn thêm mục chứng cứ để chia sẻ (qua grant hiện có hoặc grant mới).<br>4. Gửi phản hồi; hệ thống đổi trạng thái ca sang Đã phản hồi.<br>5. Hệ thống thông báo chuyên viên phụ trách.
- **Luồng thay thế:** A1: User thu hồi grant → ca chuyển chỉ đọc metadata, chuyên viên không còn xem được nội dung.<br>A2: User không trả lời → ca giữ Chờ người dùng; nhắc theo quy tắc (đã chốt, xem DEC-31).
- **Ngoại lệ:** E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- **Kết quả (Post-condition):** Phản hồi ghi nhận. | **Đầu ra:** Tin nhắn/tài liệu phản hồi; trạng thái ca cập nhật.
- **Trạng thái dữ liệu:** Chờ người dùng → Đã phản hồi
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-SUP-02, BR-SUP-06 | Quyết định: DEC-18, DEC-31
- **Màn hình mockup:** H17 – Tin nhắn người dùng (Specialist)<br>HX06 – Yêu cầu hỗ trợ và Ca của tôi (trạng thái, tin nhắn từ chuyên viên, bổ sung theo yêu cầu) (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1; Hình 17.<br>[ĐÃ CHỐT DEC-18] Mockup chỉ phía chuyên viên.

#### FR-SUP-03 – Tiếp nhận ca và phân loại hàng đợi

- **UC:** UC-SUP-03 | **Nhóm:** Tiếp nhận & phân công | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Chuyên viên nhận ca đúng phạm vi.
- **Mô tả:** Hàng đợi hiển thị ca mới, đang xem, chờ người dùng, đã phản hồi; lọc, xem sơ bộ; chỉ thấy ca được cấp quyền.
- **Actor chính:** Chuyên viên
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Tiếp nhận); Case Manager (Giám sát)
- **Actor/Role phối hợp:** Hàng đợi (Z2)
- **Điều kiện tiên quyết:** Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ.
- **Đầu vào:** Bộ lọc hàng đợi (trạng thái, ưu tiên, loại ca); ca được chọn.
- **Luồng chính:** 1. Mở Hàng đợi ca, hệ thống chỉ hiển thị ca trong tổ chức và quyền của người dùng.<br>2. Lọc/sắp xếp theo trạng thái, ưu tiên, thời hạn grant.<br>3. Chọn một ca để xem tóm tắt (metadata, loại vấn đề, hạn grant).<br>4. Bấm "Nhận ca" (hoặc quản lý giám sát chỉ xem).<br>5. Ca chuyển sang Đang xem; ghi nhật ký tiếp nhận.
- **Luồng thay thế:** A1: Ca cần tư cách hành nghề → chuyển UC-SUP-11.<br>A2: Ca đã có người nhận → hiển thị người đang phụ trách, không cho nhận trùng.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.<br>E2: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Ca gán cho chuyên viên. | **Đầu ra:** Ca được tiếp nhận, gán người phụ trách.
- **Trạng thái dữ liệu:** Mới → Đang xem
- **Quyền truy cập:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Sửa.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Sửa.
- **Business Rules liên quan:** BR-SUP-01, BR-SUP-02, BR-SUP-04, BR-SUP-05
- **Màn hình mockup:** H13 – Support Workspace – Không gian hỗ trợ<br>H17 – Tin nhắn người dùng (Specialist)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §16.1; Hình 13, 17.

#### FR-SUP-04 – Phân công, đặt ưu tiên và chuyển ca

- **UC:** UC-SUP-04 | **Nhóm:** Tiếp nhận & phân công | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Phân bổ ca hợp lý.
- **Mô tả:** Quản lý phân công ca, đặt mức ưu tiên, chuyển ca cho chuyên viên/chuyên gia khác; mọi chuyển giao ghi nhật ký.
- **Actor chính:** Quản lý ca
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Phối hợp); Case Manager (Xử lý)
- **Actor/Role phối hợp:** Chuyên viên
- **Điều kiện tiên quyết:** Quản lý ca có quyền trong tổ chức; ca đang mở.
- **Đầu vào:** Ca; người nhận mới; mức ưu tiên; ghi chú chuyển.
- **Luồng chính:** 1. Quản lý chọn ca trong hàng đợi.<br>2. Chọn người xử lý trong tổ chức (đang hoạt động, đủ tư cách).<br>3. Đặt mức ưu tiên và ghi chú.<br>4. Lưu; hệ thống kiểm tra grant còn hiệu lực với người nhận mới.<br>5. Thông báo người nhận và ghi nhật ký phân công.
- **Luồng thay thế:** A1: Chuyển sang tổ chức khác → cần grant mới của user, ca hiện tại chuyển chỉ đọc.<br>A2: Người nhận mới không có quyền với phạm vi grant → chặn và báo lý do.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Ca được phân công. | **Đầu ra:** Ca được phân công; lịch sử chuyển ca.
- **Trạng thái dữ liệu:** Đang xem → Đang xử lý
- **Quyền truy cập:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Sửa, Phê duyệt.
- **Business Rules liên quan:** BR-SUP-02, BR-SUP-03, BR-SUP-04 | Quyết định: DEC-18, DEC-38
- **Màn hình mockup:** HX15 – Phân công, ưu tiên và chuyển ca (nhóm Case Manager) (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1 (phân công có quyền, ưu tiên).<br>[ĐÃ CHỐT DEC-18] Không có mockup; quy tắc ưu tiên/SLA chưa rõ.

#### FR-SUP-05 – Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm

- **UC:** UC-SUP-05 | **Nhóm:** Xử lý ca hỗ trợ | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Cho chuyên viên đọc đúng phạm vi và xác minh tính toàn vẹn.
- **Mô tả:** Chuyên viên giải mã trên máy mình, xem gói người dùng chia sẻ, trường đã cam kết, xác minh mã băm; danh sách việc: Đọc gói, Xác minh cam kết, Gửi giải thích, Đóng ca.
- **Actor chính:** Chuyên viên
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Xử lý); Legal Expert (Xử lý)
- **Actor/Role phối hợp:** Cổng đồng ý
- **Điều kiện tiên quyết:** Grant còn hạn; chuyên viên đã nhận ca.
- **Đầu vào:** Mã ca; bản mã gói chia sẻ; khóa giải mã của chuyên viên.
- **Luồng chính:** 1. Chuyên viên mở ca đang phụ trách.<br>2. Hệ thống giải mã gói bằng khóa của chuyên viên (Z2).<br>3. Hiển thị các mục được chia sẻ với nhãn Khớp/Lệch/Chưa đủ dữ liệu.<br>4. Hệ thống xác minh cam kết mã băm của từng mục.<br>5. Chuyên viên đánh dấu mục cần rà soát; ghi nhật ký mở ca.
- **Luồng thay thế:** A1: Trường user giữ kín → chỉ xác minh cam kết mã băm, không xem nội dung.<br>A2: Gói đã được thay bằng gói mới → mở phiên bản mới nhất và giữ lịch sử.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.<br>E2: Cam kết không khớp → cảnh báo, không dùng mục đó làm căn cứ, ghi nhật ký.
- **Kết quả (Post-condition):** Ca đã đọc; audit ghi lại. | **Đầu ra:** Hồ sơ ca đã giải mã trong phạm vi grant; danh sách mục cần rà soát.
- **Trạng thái dữ liệu:** Đang xem
- **Quyền truy cập:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-EVI-12, BR-SHR-05, BR-SUP-05
- **Màn hình mockup:** H13 – Support Workspace – Không gian hỗ trợ
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 13.

#### FR-SUP-06 – Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant

- **UC:** UC-SUP-06 | **Nhóm:** Xử lý ca hỗ trợ | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Giúp chuyên viên xác định nội dung cần làm rõ.
- **Mô tả:** Contract Review, Payroll Investigation, Evidence Review chỉ trên dữ liệu được cấp quyền; kết quả chỉ nêu chỗ cần làm rõ, không kết luận vi phạm.
- **Actor chính:** Chuyên viên
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Xử lý)
- **Actor/Role phối hợp:** GuardProof
- **Điều kiện tiên quyết:** Đã mở ca; dữ liệu nằm trong phạm vi grant.
- **Đầu vào:** Dữ liệu hợp đồng, phiếu lương, giờ làm, chứng cứ trong phạm vi grant.
- **Luồng chính:** 1. Chọn loại rà soát (hợp đồng, lương, chi phí, chứng cứ).<br>2. Xem kết quả đối chiếu do hệ thống đã tính trên máy người dùng.<br>3. Mở căn cứ (UC-GRD-01) của từng hạng mục.<br>4. Ghi nhận xét và đánh dấu hạng mục cần hỏi thêm.<br>5. Quyết định: yêu cầu bổ sung (UC-SUP-07), chuyển chuyên gia (UC-SUP-11) hoặc lập hồ sơ kiểm chứng (UC-SUP-08).
- **Luồng thay thế:** A1: Thiếu dữ liệu → yêu cầu bổ sung thay vì kết luận.<br>A2: Hạng mục ngoài phạm vi grant → hệ thống không hiển thị và ghi nhận cần grant mới.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.<br>E2: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- **Kết quả (Post-condition):** Nhận xét ca. | **Đầu ra:** Ghi chú rà soát; quyết định bước tiếp theo.
- **Trạng thái dữ liệu:** Đang xử lý
- **Quyền truy cập:** R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-PAY-13, BR-GRD-02, BR-SUP-02
- **Màn hình mockup:** H13 – Support Workspace – Không gian hỗ trợ<br>H21 – Hồ sơ kiểm chứng (Specialist)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §16.1.

#### FR-SUP-07 – Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng

- **UC:** UC-SUP-07 | **Nhóm:** Xử lý ca hỗ trợ | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Giao tiếp an toàn, dễ hiểu.
- **Mô tả:** Chuyên viên chọn mẫu (Giải thích chênh lệch giờ làm, Hướng dẫn bổ sung bằng chứng, Hướng dẫn gửi câu hỏi cho nhân sự), soạn, kiểm checklist trước khi gửi (không kết luận vi phạm, đã dẫn nguồn, không nêu dữ liệu ngoài phạm vi, đã xác minh cam kết, ngôn ngữ dễ hiểu, user có thể trả lời) rồi gửi; lịch sử tin nhắn ghi nhật ký.
- **Actor chính:** Chuyên viên
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Xử lý); Case Manager (Giám sát)
- **Actor/Role phối hợp:** Người dùng
- **Điều kiện tiên quyết:** Chuyên viên đã rà soát; ca đang Đang xử lý.
- **Đầu vào:** Nội dung phản hồi; mẫu phản hồi; tệp đính kèm (nếu có); danh sách thông tin cần user bổ sung.
- **Luồng chính:** 1. Chuyên viên chọn mẫu phản hồi phù hợp.<br>2. Soạn nội dung, nêu rõ mục cần bổ sung và lý do.<br>3. Hệ thống chạy checklist an toàn (không cam kết kết quả pháp lý, không yêu cầu dữ liệu ngoài phạm vi grant).<br>4. Gửi tới user qua kênh trong ứng dụng.<br>5. Ca chuyển Chờ người dùng; user nhận thông báo (UC-DSH-02).
- **Luồng thay thế:** A1: Lưu nháp để gửi sau.<br>A2: Quản lý ca duyệt trước khi gửi với ca nhạy cảm (đã chốt, xem DEC-34).
- **Ngoại lệ:** E1: Checklist chưa đạt → chặn gửi, nêu mục chưa đạt.<br>E2: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Phản hồi đã gửi, có nhật ký. | **Đầu ra:** Tin nhắn đã gửi; ca ở trạng thái Chờ người dùng.
- **Trạng thái dữ liệu:** Đang xử lý → Chờ người dùng
- **Quyền truy cập:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Tạo, Gửi/Chia sẻ.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-SUP-02, BR-SUP-06, BR-SUP-07 | Quyết định: DEC-34
- **Màn hình mockup:** H17 – Tin nhắn người dùng (Specialist)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 17.

#### FR-SUP-08 – Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói

- **UC:** UC-SUP-08 | **Nhóm:** Xử lý ca hỗ trợ | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Chuẩn hóa căn cứ có thể tái kiểm.
- **Mô tả:** Chuyên viên xem mệnh đề–nguồn–kết quả (Đạt/Từ chối thiếu nguồn), bộ kiểm độc lập, chuỗi bằng chứng toàn vẹn, gói có thể kiểm chứng; xác minh lại; xuất gói và đóng ca. Không dùng điểm tổng.
- **Actor chính:** Chuyên viên
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Kiểm tra); Legal Expert (Kiểm tra)
- **Actor/Role phối hợp:** GuardProof
- **Điều kiện tiên quyết:** Đã rà soát; có kết quả cần chứng minh.
- **Đầu vào:** Các mệnh đề cần xác minh; dữ liệu và quy tắc liên quan trong grant.
- **Luồng chính:** 1. Mở Hồ sơ kiểm chứng của ca.<br>2. Xem từng mệnh đề cùng căn cứ và mức kiểm chứng.<br>3. Bấm "Xác minh lại" để chạy lại trên dữ liệu được chia sẻ.<br>4. Loại bỏ hoặc gắn nhãn mệnh đề không đủ nguồn.<br>5. Xuất gói kiểm chứng; chuyển sang đóng ca (UC-SUP-12) khi đủ.
- **Luồng thay thế:** A1: Mệnh đề không đủ nguồn → Từ chối.<br>A2: Chuyên gia pháp lý ký xác nhận thêm (UC-SUP-11).
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.<br>E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- **Kết quả (Post-condition):** Gói kiểm chứng. | **Đầu ra:** Hồ sơ kiểm chứng và gói xuất.
- **Trạng thái dữ liệu:** Toàn vẹn / Từ chối / Chưa đủ dữ liệu
- **Quyền truy cập:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Xuất.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-GRD-02, BR-EVI-07, BR-SUP-09
- **Màn hình mockup:** H21 – Hồ sơ kiểm chứng (Specialist)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 21.

#### FR-SUP-09 – Rà soát lịch chuyển tiếp và phản ví dụ

- **UC:** UC-SUP-09 | **Nhóm:** Xử lý ca hỗ trợ | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Giúp chuyên viên kiểm tra các kịch bản RCN.
- **Mô tả:** Chuyên viên xem kịch bản và kết quả (Không có phương án/Vững/Có điều kiện/Chưa rõ), khoảng ngày khả thi, phản ví dụ nổi bật, và gửi giải thích cho user. Nhãn chỉ đúng trong mô hình.
- **Actor chính:** Chuyên viên
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Kiểm tra); Legal Expert (Kiểm tra)
- **Actor/Role phối hợp:** RCN
- **Điều kiện tiên quyết:** Có kế hoạch RCN được chia sẻ trong grant.
- **Đầu vào:** Kế hoạch/kịch bản chuyển tiếp user chia sẻ; ngày mốc.
- **Luồng chính:** 1. Chuyên viên mở Rà soát lịch.<br>2. Xem trạng thái từng ngày của từng kịch bản.<br>3. Thêm kịch bản/phản ví dụ nếu cần.<br>4. Soạn giải thích cho user.<br>5. Gửi cùng lịch và phản ví dụ đính kèm.
- **Luồng thay thế:** A1: Lưu nháp.<br>A2: Chuyển chuyên gia nếu cần ý kiến pháp lý.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Giải thích gửi user. | **Đầu ra:** Phản hồi rà soát lịch gửi user.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Tạo, Gửi/Chia sẻ.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-RCN-08, BR-RCN-09
- **Màn hình mockup:** H24 – Rà soát lịch và phản ví dụ
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 24.

#### FR-SUP-10 – Tra cứu luật theo phạm vi và Kho phản ví dụ

- **UC:** UC-SUP-10 | **Nhóm:** Xử lý ca hỗ trợ | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Hỗ trợ nghiên cứu pháp lý trong phạm vi chuyên môn.
- **Mô tả:** Legal Research: tra Law Pack và nguồn; Kho phản ví dụ: danh mục ca tham chiếu.
- **Actor chính:** Chuyên viên
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Xử lý); Legal Expert (Xử lý)
- **Actor/Role phối hợp:** Law Pack Engine
- **Điều kiện tiên quyết:** Đã đăng nhập; tổ chức được cấp quyền tra cứu.
- **Đầu vào:** Câu tra cứu; phạm vi pháp lý; loại nguồn.
- **Luồng chính:** 1. Chọn Tra cứu luật.<br>2. Chọn phạm vi và nhập câu tra cứu.<br>3. Hệ thống trả kết quả từ gói luật đã duyệt và Kho phản ví dụ.<br>4. Xem căn cứ và phiên bản áp dụng.<br>5. Lưu kết quả vào ghi chú ca.
- **Luồng thay thế:** A1: Ngoài phạm vi chuyên môn → chuyển chuyên gia.<br>A2: Không có kết quả → nêu "chưa có dữ liệu phạm vi này".
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- **Kết quả (Post-condition):** Kết quả tra cứu. | **Đầu ra:** Kết quả tra cứu kèm phiên bản; ghi chú ca.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-LEG-01, BR-LEG-04 | Quyết định: DEC-18
- **Màn hình mockup:** H13 – Support Workspace – Không gian hỗ trợ
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Hình 13 (menu).<br>[ĐÃ CHỐT DEC-18] Không có màn hình riêng.

#### FR-SUP-11 – Chuyển ca cho chuyên gia pháp lý và nhận ý kiến

- **UC:** UC-SUP-11 | **Nhóm:** Chuyển chuyên gia | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Nhiệm vụ cần tư cách hành nghề được xử lý đúng người.
- **Mô tả:** Chuyên viên chuyển ca; chuyên gia xem gói trong grant, cho ý kiến/xác nhận bản dịch; chuyên viên chuyển tiếp phản hồi cho user.
- **Actor chính:** Chuyên viên / Chuyên gia
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Khởi tạo); Case Manager (Giám sát); Legal Expert (Xử lý)
- **Actor/Role phối hợp:** Quản lý ca
- **Điều kiện tiên quyết:** Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép.
- **Đầu vào:** Ca; câu hỏi cần ý kiến; hồ sơ trong grant.
- **Luồng chính:** 1. Chuyên viên chọn "Chuyển chuyên gia" và nêu câu hỏi.<br>2. Chuyên gia nhận ca và xem gói trong phạm vi grant.<br>3. Chuyên gia cho ý kiến, có thể yêu cầu bổ sung.<br>4. Ý kiến gắn vào ca, ghi nhật ký.<br>5. Chuyên viên dùng ý kiến để phản hồi user (UC-SUP-07).
- **Luồng thay thế:** A1: Chuyên gia từ chối → chuyển chuyên gia khác.<br>A2: Cần grant mở rộng → yêu cầu user cấp thêm (UC-SUP-02).
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Ý kiến chuyên gia. | **Đầu ra:** Ý kiến chuyên gia gắn với ca.
- **Trạng thái dữ liệu:** Đang xử lý → Đã chuyển → Có ý kiến
- **Quyền truy cập:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Sửa.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem, Tạo, Sửa.
- **Business Rules liên quan:** BR-SUP-02, BR-SUP-08, BR-ADM-06 | Quyết định: DEC-18
- **Màn hình mockup:** HX16 – Ý kiến chuyên gia pháp lý (hộp thư chuyển ca và trả lời) (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1.<br>[ĐÃ CHỐT DEC-18] Không có mockup.

#### FR-SUP-12 – Đóng/mở lại ca và báo cáo ca

- **UC:** UC-SUP-12 | **Nhóm:** Đóng ca & báo cáo | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Kết thúc ca có kiểm soát.
- **Mô tả:** Đóng ca với lý do; mở lại cần grant còn hạn; báo cáo ca (thời gian xử lý, số yêu cầu bổ sung).
- **Actor chính:** Chuyên viên / Quản lý
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Xử lý); Case Manager (Phê duyệt)
- **Actor/Role phối hợp:** Người dùng
- **Điều kiện tiên quyết:** Ca đã xử lý và phản hồi user; checklist đóng ca đạt.
- **Đầu vào:** Lý do đóng/mở lại; kết quả xử lý.
- **Luồng chính:** 1. Chuyên viên đề nghị đóng ca với lý do.<br>2. Quản lý ca xem lại kết quả và checklist.<br>3. Quản lý phê duyệt hoặc trả lại.<br>4. Ca chuyển Đã đóng; grant hết hiệu lực theo cấu hình.<br>5. Báo cáo ca cập nhật; thông báo user.
- **Luồng thay thế:** A1: Mở lại ca cần grant mới của user.<br>A2: Quản lý trả lại → chuyên viên bổ sung.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Ca đóng. | **Đầu ra:** Ca đã đóng và báo cáo ca.
- **Trạng thái dữ liệu:** Đã xong → Đã đóng
- **Quyền truy cập:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Sửa, Xuất.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Sửa, Phê duyệt, Xuất.
- **Business Rules liên quan:** BR-SUP-02, BR-SUP-09 | Quyết định: DEC-41
- **Màn hình mockup:** H21 – Hồ sơ kiểm chứng (Specialist)<br>HX18 – Ca đã đóng và mở lại; lịch sử ca (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Hình 13, 21 (Đóng ca).<br>[ĐÃ CHỐT DEC-41] Chính sách lưu sau đóng chưa rõ.

#### FR-SUP-13 – Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức

- **UC:** UC-SUP-13 | **Nhóm:** Đóng ca & báo cáo | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Giám sát hiệu quả mà không lộ cá nhân.
- **Mô tả:** Quản lý xem thống kê tổng hợp, quản lý thư viện mẫu phản hồi và thành viên nhóm (nếu được ủy quyền).
- **Actor chính:** Quản lý
- **Role thực hiện:** R02 – Support Specialist: Case Manager (Quản trị)
- **Actor/Role phối hợp:** Admin tổ chức
- **Điều kiện tiên quyết:** Quản lý được ủy quyền; dữ liệu chỉ ở dạng tổng hợp/metadata.
- **Đầu vào:** Kỳ báo cáo; bộ lọc tổ chức/nhóm; mẫu phản hồi; danh sách thành viên.
- **Luồng chính:** 1. Chọn loại báo cáo ca.<br>2. Chọn kỳ và bộ lọc.<br>3. Xem hoặc xuất báo cáo (không có nội dung hồ sơ cá nhân).<br>4. Quản lý mẫu phản hồi (thêm/sửa/ngừng dùng).<br>5. Quản lý nhóm/thành viên của tổ chức.
- **Luồng thay thế:** A1: Ngoài phạm vi tổ chức → từ chối.<br>A2: Báo cáo cho nhà tài trợ chưa có đặc tả → xem Gap.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Báo cáo. | **Đầu ra:** Báo cáo tổng hợp; mẫu và nhóm cập nhật.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R02: Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi, Xuất.
- **Business Rules liên quan:** BR-SUP-02, BR-SUP-07, BR-ADM-03 | Quyết định: DEC-18
- **Màn hình mockup:** H13 – Support Workspace – Không gian hỗ trợ<br>HX19 – Quản lý nhóm tổ chức: thành viên, tải công việc, báo cáo tổng hợp (bổ sung)
- **Căn cứ/ghi chú:** [Đã chốt theo ý tưởng] Báo cáo §16.1 (Báo cáo và tổ chức).<br>[ĐÃ CHỐT DEC-18] Không có mockup.

#### FR-SUP-14 – Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ

- **UC:** UC-SUP-14 | **Nhóm:** Yêu cầu hỗ trợ (User) | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Cho người lao động biết nên liên hệ ai, bằng ngôn ngữ nào và vào giờ nào trước hoặc song song với việc gửi yêu cầu hỗ trợ.
- **Mô tả:** Người dùng chọn quốc gia (mặc định theo bối cảnh việc làm), ngôn ngữ và loại hỗ trợ. Hệ thống tra danh bạ do Admin quản lý (UC-ADM-07) và hiển thị tổ chức/kênh đã xác minh cùng phạm vi, ngôn ngữ, giờ hoạt động, cách liên hệ. Người dùng có thể mở Rights Agent để chuẩn bị nội dung hoặc chọn Gửi yêu cầu (UC-SUP-01). Hệ thống không tự gửi dữ liệu cá nhân khi tra danh bạ.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi); R02 – Support Specialist: Chuyên viên (Theo dõi)
- **Actor/Role phối hợp:** Registry danh bạ (Z3); quản trị tại UC-ADM-07; R02 (Theo dõi)
- **Điều kiện tiên quyết:** Có bối cảnh việc làm hoặc user tự chọn quốc gia.
- **Đầu vào:** Quốc gia, ngôn ngữ, loại hỗ trợ.
- **Luồng chính:** 1. Người dùng mở Tìm kênh hỗ trợ.<br>2. Hệ thống điền sẵn quốc gia từ bối cảnh việc làm; người dùng chọn ngôn ngữ và loại hỗ trợ.<br>3. Hệ thống tra danh bạ đã xác minh và hiển thị kết quả.<br>4. Người dùng xem chi tiết kênh và chọn Chuẩn bị với Rights Agent hoặc Gửi yêu cầu (UC-SUP-01).
- **Luồng thay thế:** A1: Có dấu hiệu ép buộc/đe dọa → hiển thị ngay hướng dẫn an toàn (UC-AGT-03) trước danh sách.<br>A2: Ngoại tuyến → dùng bản danh bạ đã lưu cục bộ, ghi rõ ngày cập nhật.
- **Ngoại lệ:** E1: Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ → hiển thị Chưa có dữ liệu, không gợi ý kênh chưa xác minh.<br>E2: Danh bạ hết hạn → hiển thị cảnh báo, vẫn cho xem.
- **Kết quả (Post-condition):** Không đổi dữ liệu nghiệp vụ. | **Đầu ra:** Danh sách kênh/tổ chức hỗ trợ đã xác minh.
- **Trạng thái dữ liệu:** Không có trạng thái riêng
- **Quyền truy cập:** R01: Danh bạ công khai đã xác minh; không gửi dữ liệu cá nhân. Quyền trong UC: Xem.; R02: Danh bạ công khai đã xác minh (để chuyển ca). Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-AUT-03, BR-AUT-04, BR-ADM-11, BR-SUP-10, BR-SUP-11, BR-SUP-12, BR-SUP-13 | Quyết định: DEC-19
- **Màn hình mockup:** HX07 – Tìm kênh hỗ trợ / tổ chức đã xác minh theo quốc gia (bổ sung)
- **Căn cứ/ghi chú:** [Bổ sung BA – đã chốt] Báo cáo §5.5 (kênh hỗ trợ), §5.6 (hướng dẫn liên hệ tổ chức hỗ trợ); mockup UI-07 chỉ có nút Chuyển cho chuyên viên.<br>[ĐÃ CHỐT DEC-19] Phạm vi địa lý ban đầu; quy tắc ẩn kênh khi có rủi ro an toàn.

### TWN – Salary Twin

#### FR-TWN-01 – Mô phỏng kịch bản thu nhập – chi phí

- **UC:** UC-TWN-01 | **Nhóm:** Mô phỏng tài chính | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Cho user hiểu tài chính tương lai dưới các giả định.
- **Mô tả:** Dựng kịch bản cơ sở, -10%, mất làm thêm, tùy chỉnh từ hợp đồng/kỳ đã đối chiếu và giả định user; hiển thị tiền dư, cơ cấu, quy đổi tiền theo tỷ giá do user nhập. Không gán xác suất; nêu giả định, đơn vị tiền, ngày tỷ giá.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Có dữ liệu thu nhập và chi phí tối thiểu.
- **Đầu vào:** Kịch bản; thu nhập; tỷ giá; giờ làm thêm; khoản gửi về; chi phí.
- **Luồng chính:** 1. Chọn hoặc tạo kịch bản.<br>2. Điều chỉnh giả định (giờ làm thêm, tỷ giá, gửi về, chi phí).<br>3. Hệ thống tính bằng số thập phân chính xác, không làm tròn trung gian.<br>4. Hiển thị tiền còn lại và cơ cấu thu chi, ghi rõ giả định.<br>5. Lưu kịch bản để so sánh.
- **Luồng thay thế:** A1: Thiếu lãi vay → nhãn "ước tính không lãi".<br>A2: Thiếu tỷ giá → không quy đổi, hiển thị riêng từng loại tiền.
- **Ngoại lệ:** E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- **Kết quả (Post-condition):** Kịch bản lưu. | **Đầu ra:** Kết quả mô phỏng và giả định kèm theo.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xuất.
- **Business Rules liên quan:** BR-TWN-01, BR-TWN-02, BR-TWN-03, BR-TWN-04, BR-TWN-05, BR-TWN-06, BR-TWN-07, BR-TWN-08, BR-TWN-09 | Quyết định: DEC-20
- **Màn hình mockup:** H05 – Salary Twin – Mô phỏng
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.4; Hình 05.<br>[ĐÃ CHỐT DEC-20] Nguồn tỷ giá chưa rõ.

#### FR-TWN-02 – So sánh lời đề nghị việc làm nhiều quốc gia

- **UC:** UC-TWN-02 | **Nhóm:** Mô phỏng tài chính | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Hỗ trợ lựa chọn việc làm.
- **Mô tả:** So sánh các lời đề nghị khi có dữ liệu, kèm điều kiện pháp lý, khả năng đủ tư cách, dữ liệu chưa biết; không gợi ý nước 'an toàn tuyệt đối'.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Law Pack Engine
- **Điều kiện tiên quyết:** Có ít nhất hai lời đề nghị.
- **Đầu vào:** Hai hoặc nhiều lời đề nghị việc làm: quốc gia, lương, chi phí, điều kiện.
- **Luồng chính:** 1. Thêm từng lời đề nghị với quốc gia và điều kiện.<br>2. Hệ thống nạp quy tắc theo Law Pack từng quốc gia.<br>3. Tính thu nhập dự kiến sau chi phí.<br>4. Hiển thị khác biệt và điểm chưa đủ dữ liệu.<br>5. Lưu so sánh.
- **Luồng thay thế:** A1: Thiếu Law Pack một quốc gia → nêu giới hạn, không kết luận.<br>A2: Khác tiền tệ → quy đổi theo tỷ giá user nhập.
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- **Kết quả (Post-condition):** So sánh lưu. | **Đầu ra:** Bảng so sánh các lời đề nghị.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.
- **Business Rules liên quan:** BR-CON-06, BR-TWN-02, BR-TWN-10 | Quyết định: DEC-18
- **Màn hình mockup:** HX10 – Mô phỏng thu nhập: So sánh lời đề nghị nhiều quốc gia (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §5.4.<br>[ĐÃ CHỐT DEC-18] Không có mockup.

### CST – Cost Ledger

#### FR-CST-01 – Ghi nhận và phân loại chi phí di cư

- **UC:** UC-CST-01 | **Nhóm:** Chi phí di cư | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Theo dõi tổng chi phí thực tế và chứng từ.
- **Mô tả:** Thêm khoản chi (phí đào tạo, vé, khám sức khỏe, hồ sơ visa, dịch vụ trung gian...), đơn vị tiền, trạng thái, người chịu phí và biên lai; hiển thị tổng, cơ cấu và quy đổi nhanh.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Evidence Vault
- **Điều kiện tiên quyết:** Có hồ sơ và ngữ cảnh việc làm.
- **Đầu vào:** Khoản chi: loại, số tiền, tiền tệ, ngày, bên nhận, biên lai.
- **Luồng chính:** 1. Bấm "Thêm khoản".<br>2. Nhập loại, số tiền, tiền tệ, ngày, bên nhận.<br>3. Đính biên lai (ảnh) nếu có; đưa vào Evidence Log.<br>4. Chọn trạng thái Dự kiến/Đã trả/Hoàn lại.<br>5. Hệ thống cập nhật tổng theo từng loại tiền.
- **Luồng thay thế:** A1: Không cộng hai loại tiền khi chưa có tỷ giá.<br>A2: Khoản đã hoàn → ghi nhận khoản hoàn liên kết.
- **Ngoại lệ:** E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- **Kết quả (Post-condition):** Khoản chi lưu. | **Đầu ra:** Sổ chi phí cập nhật.
- **Trạng thái dữ liệu:** Dự kiến / Đã trả / Hoàn lại
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi, Xuất.
- **Business Rules liên quan:** BR-CST-01, BR-CST-02, BR-CST-03, BR-CST-04, BR-CST-05, BR-CST-06, BR-CST-07
- **Màn hình mockup:** H09 – Cost Ledger – Sổ chi phí
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.8; Hình 09.

#### FR-CST-02 – Đối chiếu khoản phí với hợp đồng và quy tắc hành lang

- **UC:** UC-CST-02 | **Nhóm:** Chi phí di cư | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Phát hiện khoản cần làm rõ.
- **Mô tả:** Đối chiếu từng khoản với cam kết hợp đồng và quy định xuất phát/nơi làm việc/hành lang khi có quy tắc; thiếu chứng từ → khoảng chi phí kèm giả định; không có quy tắc → 'chưa đủ dữ liệu pháp lý'.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Xử lý)
- **Actor/Role phối hợp:** Law Pack Engine
- **Điều kiện tiên quyết:** Có khoản chi và Law Pack/hợp đồng liên quan.
- **Đầu vào:** Khoản chi; hợp đồng liên quan; quy tắc về phí.
- **Luồng chính:** 1. Chọn khoản chi cần đối chiếu.<br>2. Hệ thống tìm quy tắc về phí theo phạm vi.<br>3. Đối chiếu với hợp đồng và quy tắc (không kết luận hợp pháp).<br>4. Hiển thị trạng thái và mục "Cần bổ sung".<br>5. Cho phép hỏi Rights Agent hoặc chuyển hỗ trợ.
- **Luồng thay thế:** A1: Không có quy tắc → "Chưa đủ dữ liệu".<br>A2: Hợp đồng chưa nhập → gợi ý nhập hợp đồng (UC-CON-01).
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- **Kết quả (Post-condition):** Trạng thái đối chiếu. | **Đầu ra:** Kết quả đối chiếu phí và danh sách cần bổ sung.
- **Trạng thái dữ liệu:** Phù hợp/Cần rà soát/Chưa đủ dữ liệu
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.
- **Business Rules liên quan:** BR-CST-07, BR-CST-08 | Quyết định: DEC-13
- **Màn hình mockup:** H09 – Cost Ledger – Sổ chi phí
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.8; Hình 09.<br>[ĐÃ CHỐT DEC-13] Mockup ghi 'không kết luận hợp pháp' trong khi báo cáo mô tả đối chiếu quy tắc.

### DBT – Debt & Family

#### FR-DBT-01 – Quản lý sổ khoản vay và lịch trả nợ

- **UC:** UC-DBT-01 | **Nhóm:** Nợ & kế hoạch gửi tiền | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Theo dõi dư nợ và kỳ trả.
- **Mô tả:** Nhập khoản vay (dư nợ, lãi, số tiền mỗi kỳ); hệ thống lập lịch trả bằng số học chính xác và hiển thị còn nợ sau từng kỳ.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Có hồ sơ.
- **Đầu vào:** Khoản vay: số gốc, lãi, kỳ hạn, ngày bắt đầu, bên cho vay.
- **Luồng chính:** 1. Thêm khoản vay.<br>2. Nhập số gốc, lãi suất, kỳ hạn, ngày trả.<br>3. Hệ thống tính lịch trả nợ.<br>4. Hiển thị dư nợ và kỳ tới.<br>5. Lưu và nhắc hạn (nếu bật).
- **Luồng thay thế:** A1: Thiếu lãi → ghi chú "không lãi".<br>A2: Trả trước hạn → tính lại lịch.
- **Ngoại lệ:** E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- **Kết quả (Post-condition):** Lịch trả lưu. | **Đầu ra:** Lịch trả nợ.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi, Xuất.
- **Business Rules liên quan:** BR-DBT-01, BR-DBT-02, BR-DBT-03, BR-DBT-04, BR-DBT-05
- **Màn hình mockup:** H10 – Debt & Family – Nợ và gia đình
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.9; Hình 10.

#### FR-DBT-02 – Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu

- **UC:** UC-DBT-02 | **Nhóm:** Nợ & kế hoạch gửi tiền | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Phân bổ tiền gửi về theo mục tiêu.
- **Mô tả:** Nhập mục tiêu và người nhận; hiển thị tiến độ từng mục và tiền gửi về mỗi kỳ.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Salary Twin
- **Điều kiện tiên quyết:** Có thông tin thu nhập.
- **Đầu vào:** Mục tiêu: tên, số tiền, hạn; người nhận; tỷ lệ phân bổ.
- **Luồng chính:** 1. Thêm mục tiêu (gửi về, quỹ dự phòng, tiết kiệm).<br>2. Chọn người nhận (nếu có).<br>3. Phân bổ từ thu nhập.<br>4. Lưu kế hoạch.<br>5. Hiển thị tiến độ so với mục tiêu.
- **Luồng thay thế:** A1: Hệ thống không cung cấp dịch vụ chuyển tiền; chỉ lập kế hoạch.<br>A2: Thu nhập thiếu → "Chưa đủ dữ liệu".
- **Ngoại lệ:** E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- **Kết quả (Post-condition):** Kế hoạch lưu. | **Đầu ra:** Kế hoạch và tiến độ.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.
- **Business Rules liên quan:** BR-TWN-08, BR-DBT-06, BR-DBT-07, BR-DBT-08, BR-DBT-09 | Quyết định: DEC-22
- **Màn hình mockup:** H10 – Debt & Family – Nợ và gia đình
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §5.9; Hình 10.<br>[ĐÃ CHỐT DEC-22] 'Người nhận' ≠ 'người được cấp quyền' (xem Gap).

#### FR-DBT-03 – Kiểm tra chịu áp lực kế hoạch trả nợ

- **UC:** UC-DBT-03 | **Nhóm:** Nợ & kế hoạch gửi tiền | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Biết kế hoạch còn khả thi khi thu nhập giảm.
- **Mô tả:** Chạy stress test theo khoảng thu nhập và sự kiện bất lợi; hiển thị tiền dư; không gán xác suất.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Xử lý)
- **Actor/Role phối hợp:** Salary Twin
- **Điều kiện tiên quyết:** Có khoản vay.
- **Đầu vào:** Khoảng thu nhập thấp–cao; kế hoạch trả nợ.
- **Luồng chính:** 1. Chọn kiểm tra áp lực.<br>2. Nhập khoảng thu nhập min–max.<br>3. Hệ thống chạy các kịch bản trong khoảng.<br>4. Hiển thị kịch bản không đủ trả.<br>5. Lưu kết quả.
- **Luồng thay thế:** A1: Khoảng min>max → báo lỗi.
- **Ngoại lệ:** E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- **Kết quả (Post-condition):** Kết quả kiểm tra. | **Đầu ra:** Kết quả chịu áp lực.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.
- **Business Rules liên quan:** BR-TWN-09, BR-DBT-13 | Quyết định: DEC-18
- **Màn hình mockup:** H10 – Debt & Family – Nợ và gia đình<br>H05 – Salary Twin – Mô phỏng
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §5.9 (nâng cấp).<br>[ĐÃ CHỐT DEC-18] Chỉ có một phần hiển thị.

#### FR-DBT-04 – Mời người thân và cấp quyền xem theo từng mục

- **UC:** UC-DBT-04 | **Nhóm:** Chia sẻ gia đình | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Chia sẻ tài chính có giới hạn.
- **Mô tả:** Mời người thân, chọn mục từng người, đặt hạn (mặc định 14 ngày); hợp đồng, nhật ký, vấn đề pháp lý không chia sẻ mặc định; mã hóa riêng cho người nhận.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo); Người thân (Phối hợp)
- **Actor/Role phối hợp:** Cổng đồng ý
- **Điều kiện tiên quyết:** Có dữ liệu để chia sẻ; user đã có tài khoản.
- **Đầu vào:** Người thân (tên, cách liên hệ); các mục chia sẻ; thời hạn.
- **Luồng chính:** 1. Bấm "Mời người thân".<br>2. Chọn các mục được xem (từng mục).<br>3. Đặt thời hạn.<br>4. Xem trước dữ liệu người thân sẽ thấy.<br>5. Gửi lời mời; tạo grant.
- **Luồng thay thế:** A1: Người thân chưa có ứng dụng → tạo mã mời.<br>A2: Mặc định thời hạn khác nhau trong báo cáo → xem Gap.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Grant gia đình. | **Đầu ra:** Lời mời và grant cho người thân.
- **Trạng thái dữ liệu:** Đang chia sẻ
- **Quyền truy cập:** R01: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Tạo, Gửi/Chia sẻ.<br>[Người thân] Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-SHR-06, BR-DBT-10, BR-DBT-11, BR-DBT-12
- **Màn hình mockup:** H16 – Chia sẻ gia đình
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 16.

#### FR-DBT-05 – Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập

- **UC:** UC-DBT-05 | **Nhóm:** Chia sẻ gia đình | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Kiểm soát quyền người thân.
- **Mô tả:** Gia hạn/thu hồi từng người; xem nhật ký (xem 'Kết quả kiểm tra lương', chỉ đọc không tải).
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Quản trị); Người thân (Phối hợp)
- **Actor/Role phối hợp:** Máy chủ Z2
- **Điều kiện tiên quyết:** Đã có grant người thân.
- **Đầu vào:** Người thân; hành động (gia hạn/thu hồi).
- **Luồng chính:** 1. Chọn người thân.<br>2. Xem nhật ký truy cập.<br>3. Chọn Gia hạn hoặc Thu hồi.<br>4. Xác nhận.<br>5. Cập nhật grant và ghi nhật ký.
- **Luồng thay thế:** A1: Thu hồi tất cả.
- **Ngoại lệ:** E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- **Kết quả (Post-condition):** Quyền cập nhật. | **Đầu ra:** Grant cập nhật; nhật ký truy cập.
- **Trạng thái dữ liệu:** Đang chia sẻ → Đã thu hồi
- **Quyền truy cập:** R01: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Sửa, Xóa/Thu hồi.<br>[Người thân] Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-SHR-06, BR-DBT-12
- **Màn hình mockup:** H16 – Chia sẻ gia đình
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 16.

#### FR-DBT-06 – Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ

- **UC:** UC-DBT-06 | **Nhóm:** Chia sẻ gia đình | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Cho người thân xem đúng phạm vi.
- **Mô tả:** Chấp nhận lời mời qua khóa truy cập; chỉ xem các mục được cấp, chỉ đọc, hết hạn tự đóng.
- **Actor chính:** Người thân
- **Role thực hiện:** R01 – User: Người thân (Xử lý)
- **Actor/Role phối hợp:** Cổng đồng ý
- **Điều kiện tiên quyết:** Người thân nhận được lời mời còn hạn.
- **Đầu vào:** Mã mời; thông tin xác thực người thân.
- **Luồng chính:** 1. Nhận lời mời.<br>2. Xác thực danh tính người thân.<br>3. Chấp nhận lời mời.<br>4. Xem dữ liệu chỉ đọc trong phạm vi.<br>5. Quyền hết hạn thì mất truy cập.
- **Luồng thay thế:** A1: Từ chối lời mời.<br>A2: Hết hạn → mời lại.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Xem dữ liệu. | **Đầu ra:** Dữ liệu chỉ đọc.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-SHR-04, BR-DBT-11 | Quyết định: DEC-15, DEC-18
- **Màn hình mockup:** HX12 – Màn hình Người thân: chấp nhận lời mời và xem mục được cấp (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1.<br>[ĐÃ CHỐT DEC-18] Không có mockup phía người thân.

### RAD – Wage Radar

#### FR-RAD-01 – Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý)

- **UC:** UC-RAD-01 | **Nhóm:** Đóng góp Radar | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Cho user toàn quyền quyết định có đóng góp tín hiệu lương tập thể hay không.
- **Mô tả:** Wage Radar tắt mặc định. User bật từng loại thông tin được phép đóng góp (mức lương theo giờ, ngành và vùng, số giờ làm thêm, loại hợp đồng, mức thưởng, thời gian làm việc), xem trước gói sẽ gửi (vùng, ngành, lương giờ dạng nhiều, ngưỡng k, ngân sách ε), chọn chế độ A (riêng tư vi phân cục bộ; đang bật) – chế độ B (tổng hợp riêng tư) đang bị chặn cho tới khi có hai bộ tổng hợp độc lập. User có thể thu hồi đồng ý bất kỳ lúc nào (dừng gửi từ kỳ kế tiếp). Lịch sử đồng ý được lưu.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Cổng đồng ý Z1
- **Điều kiện tiên quyết:** Đã có kết quả đối chiếu hợp lệ.
- **Đầu vào:** Lựa chọn đồng ý theo trường, chế độ.
- **Luồng chính:** 1. User mở Ra-đa lương – quyền tham gia.<br>2. Đọc giải thích dữ liệu đóng góp, không gửi dữ liệu thô.<br>3. Bật từng nhóm thông tin; xem 'Gói sẽ gửi (xem trước)'.<br>4. Chọn chế độ (A đang dùng; B bị chặn).<br>5. Bấm 'Bật chia sẻ'; hệ thống ghi lịch sử đồng ý.
- **Luồng thay thế:** A1: Bấm 'Thu hồi đồng ý' → dừng gửi từ kỳ kế tiếp; dữ liệu đã tổng hợp không rút lại được từng cá nhân (cần nêu rõ cho user).<br>A2: Tắt từng trường → hiệu lực từ kỳ kế tiếp.
- **Ngoại lệ:** E1: Chế độ B chưa đủ điều kiện → chặn và giải thích.<br>E2: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- **Kết quả (Post-condition):** Đồng ý được lưu; mọi gói gửi đều qua UC-RAD-02. | **Đầu ra:** Cấu hình đồng ý; lịch sử đồng ý.
- **Trạng thái dữ liệu:** Tắt → Bật; Bật → Đã thu hồi
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.
- **Business Rules liên quan:** BR-RAD-01, BR-RAD-02, BR-RAD-03, BR-RAD-04, BR-RAD-05, BR-RAD-06, BR-RAD-07, BR-RAD-08, BR-RAD-09, BR-RAD-10 | Quyết định: DEC-23
- **Màn hình mockup:** H11 – Wage Radar – Quyền tham gia
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §12; Hình 11.<br>[ĐÃ CHỐT DEC-23] Phân loại ngành/vùng (taxonomy) và giá trị ngưỡng k, ε chưa cố định.

#### FR-RAD-02 – Gửi báo cáo ẩn danh qua Cổng gửi ra

- **UC:** UC-RAD-02 | **Nhóm:** Đóng góp Radar | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Chuyển kết quả cá nhân thành báo cáo đã nhiễu một cách an toàn.
- **Mô tả:** Theo đồng ý, thiết bị lọc theo schema, áp đáp ứng ngẫu nhiên (chế độ A) và gửi qua kênh không gắn tài khoản khi có thể; mã băm gói ghi vào Nhật ký bằng chứng; không gửi tên, ảnh, hợp đồng.
- **Actor chính:** Hệ thống (thay mặt User)
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi)
- **Actor/Role phối hợp:** Cổng Z1, Máy chủ Z2
- **Điều kiện tiên quyết:** Đồng ý còn hiệu lực; kết quả đủ điều kiện tham gia.
- **Đầu vào:** Bản ghi đủ điều kiện (ngành, vùng, khoảng lương đã làm nhiễu); trạng thái đồng ý; ngân sách ε còn lại.
- **Luồng chính:** 1. Đến kỳ gửi.<br>2. Hệ thống lọc bản ghi.<br>3. Làm nhiễu trên máy.<br>4. Gửi qua Z1.<br>5. Ghi nhật ký.
- **Luồng thay thế:** A1: Rút đồng ý trước kỳ → bỏ qua.
- **Ngoại lệ:** E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.<br>E2: Vượt ngân sách ε → không gửi.
- **Kết quả (Post-condition):** Báo cáo được Z2 lưu theo thời hạn. | **Đầu ra:** Báo cáo Radar.
- **Trạng thái dữ liệu:** Đã gửi
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-SHR-08, BR-RAD-01, BR-RAD-08, BR-RAD-10, BR-RAD-12
- **Màn hình mockup:** H11 – Wage Radar – Quyền tham gia<br>H18 – Bảo mật và chia sẻ
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §12, §9.4 DF-4; Hình 11, 18.

#### FR-RAD-03 – Xem tín hiệu tập thể đã qua chính sách công bố

- **UC:** UC-RAD-03 | **Nhóm:** Tín hiệu lương tập thể | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Cung cấp tham chiếu thống kê mà không truy ngược cá nhân.
- **Mô tả:** Hiển thị khoảng lương giờ theo nhóm (vùng–ngành), cỡ mẫu, ô hiển thị hoặc ẩn dưới ngưỡng k, phân bố tương đối, cách đọc; chỉ là tín hiệu tham khảo, không kết luận về hợp đồng; dữ liệu mô phỏng được gắn nhãn.
- **Actor chính:** User / Chuyên viên
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi); R02 – Support Specialist: Chuyên viên (Theo dõi); Case Manager (Theo dõi)
- **Actor/Role phối hợp:** Bộ tổng hợp; R02 (Theo dõi)
- **Điều kiện tiên quyết:** Radar có dữ liệu đủ điều kiện.
- **Đầu vào:** Bộ lọc nhóm (ngành, vùng, kỳ); phạm vi người xem.
- **Luồng chính:** 1. Mở Ra-đa lương – tín hiệu tập thể.<br>2. Hệ thống tải các ô đã công bố.<br>3. Hiển thị khoảng và cỡ mẫu.<br>4. Ẩn ô n<k.<br>5. Hiển thị so sánh cục bộ.
- **Luồng thay thế:** A1: Dữ liệu mô phỏng → gắn nhãn 'Mô phỏng'.<br>A2: Ô dưới ngưỡng k → hiển thị "ẩn – dưới ngưỡng".
- **Ngoại lệ:** E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- **Kết quả (Post-condition):** Không đổi dữ liệu. | **Đầu ra:** Bảng tín hiệu.
- **Trạng thái dữ liệu:** Hiển thị / Ẩn – dưới ngưỡng
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.; R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-RAD-09, BR-RAD-11 | Quyết định: DEC-18
- **Màn hình mockup:** H12 – Wage Radar – Tín hiệu tập thể<br>HX17 – Ra-đa lương: tín hiệu tập thể đủ điều kiện (chỉ xem) (bổ sung)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §12; Hình 12.<br>[ĐÃ CHỐT DEC-18] Màn hình dành cho chuyên viên chưa có.

#### FR-RAD-04 – Quản trị chính sách Wage Radar

- **UC:** UC-RAD-04 | **Nhóm:** Quản trị Radar | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Đặt giới hạn công bố an toàn.
- **Mô tả:** Đặt ngưỡng k, ngân sách ε, thời hạn lưu, chế độ; không đọc báo cáo thô; thay đổi có audit.
- **Actor chính:** Security & Audit Admin
- **Role thực hiện:** R03 – Admin: Admin hệ thống (Theo dõi); Security & Audit (Quản trị); AI Studio (Theo dõi)
- **Actor/Role phối hợp:** Bộ tổng hợp
- **Điều kiện tiên quyết:** Được cấp quyền.
- **Đầu vào:** Tham số chính sách: ngưỡng k, ngân sách ε, chu kỳ công bố, chế độ A/B.
- **Luồng chính:** 1. Mở chính sách Wage Radar.<br>2. Chỉnh tham số (k, ε, chu kỳ, nhóm được công bố).<br>3. Mô phỏng tác động trên dữ liệu tổng hợp.<br>4. Gửi phê duyệt theo quy định tách vai (đã chốt, xem DEC-32).<br>5. Sau khi xác nhận → áp dụng; ghi nhật ký audit.
- **Luồng thay thế:** A1: Giảm k dưới ngưỡng an toàn → chặn.<br>A2: Chế độ B (bị chặn trong báo cáo) → không cho bật.
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Chính sách mới. | **Đầu ra:** Chính sách.
- **Trạng thái dữ liệu:** Nháp → Hiệu lực
- **Quyền truy cập:** R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Phê duyệt.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-RAD-08, BR-RAD-09, BR-RAD-10, BR-RAD-12 | Quyết định: DEC-18, DEC-32
- **Màn hình mockup:** HX24 – Chính sách Wage Radar: ngưỡng k, ngân sách ε, điều kiện công bố (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1 (Chính sách Radar).<br>[ĐÃ CHỐT DEC-18] Không có mockup.

#### FR-RAD-05 – Tổng hợp và công bố tín hiệu theo ngưỡng

- **UC:** UC-RAD-05 | **Nhóm:** Quản trị Radar | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Chỉ công bố ô đủ điều kiện.
- **Mô tả:** Bộ tổng hợp cộng dồn, tính nhiễu, loại ô dưới ngưỡng; theo dõi ngân sách ε.
- **Actor chính:** Hệ thống
- **Role thực hiện:** R03 – Admin: Security & Audit (Theo dõi); AI Studio (Theo dõi)
- **Actor/Role phối hợp:** Z2
- **Điều kiện tiên quyết:** Báo cáo đủ.
- **Đầu vào:** Báo cáo ẩn danh đã làm nhiễu từ thiết bị; chính sách đang hiệu lực.
- **Luồng chính:** 1. Nhận báo cáo qua Cổng.<br>2. Loại bản trùng/không hợp lệ.<br>3. Cộng dồn theo ô (ngành, vùng, kỳ).<br>4. Áp ngưỡng k và ngân sách ε.<br>5. Công bố ô đủ điều kiện; ghi nhật ký tổng hợp.
- **Luồng thay thế:** A1: Ô dưới ngưỡng ẩn.
- **Ngoại lệ:** E1: Cạn ngân sách → dừng công bố.
- **Kết quả (Post-condition):** Ô công bố. | **Đầu ra:** Tín hiệu.
- **Trạng thái dữ liệu:** Hiển thị/Ẩn
- **Quyền truy cập:** R03: [Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-RAD-09, BR-RAD-10, BR-RAD-11 | Quyết định: DEC-42
- **Màn hình mockup:** H12 – Wage Radar – Tín hiệu tập thể
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §12.3.<br>[ĐÃ CHỐT DEC-42] Quy trình vận hành chế độ A chưa đặc tả.

### SEC – Bảo mật & Quyền riêng tư (User)

#### FR-SEC-01 – Thiết lập khóa ứng dụng, khóa truy cập và thiết bị

- **UC:** UC-SEC-01 | **Nhóm:** Bảo mật & quyền riêng tư | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Bảo vệ dữ liệu cục bộ.
- **Mô tả:** Bật khóa ứng dụng, quản lý khóa truy cập (passkey) và thiết bị đã đăng ký; trạng thái 'Dữ liệu ở trên máy – không ký quỹ'.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Đã hoàn tất onboarding; thiết bị hỗ trợ phương thức khóa.
- **Đầu vào:** Phương thức khóa (mã PIN/sinh trắc); thiết bị cần thêm hoặc gỡ.
- **Luồng chính:** 1. Mở Bảo mật.<br>2. Chọn phương thức khóa ứng dụng.<br>3. Xác thực lại để xác nhận.<br>4. Thêm hoặc gỡ thiết bị.<br>5. Lưu; ghi lịch sử bảo mật cục bộ.
- **Luồng thay thế:** A1: Thêm thiết bị mới → xác thực từ thiết bị cũ.<br>A2: Quên khóa → dùng cụm khôi phục (UC-SEC-02).
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Khóa bật. | **Đầu ra:** Cài đặt khóa và danh sách thiết bị.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.
- **Business Rules liên quan:** BR-AUT-13, BR-SEC-01, BR-SEC-03
- **Màn hình mockup:** H18 – Bảo mật và chia sẻ<br>HX13 – Cài đặt tài khoản và hồ sơ: ngôn ngữ, múi giờ, thiết bị, đồng bộ (bổ sung)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §14.4; Hình 18.

#### FR-SEC-02 – Tạo, lưu và kiểm tra cụm khôi phục

- **UC:** UC-SEC-02 | **Nhóm:** Bảo mật & quyền riêng tư | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Cho phép khôi phục dữ liệu mã hóa mà không có ký quỹ khóa.
- **Mô tả:** Hiển thị cụm khôi phục một lần, giải thích rủi ro, nhắc thêm thiết bị dự phòng; ghi lần kiểm tra gần nhất.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo)
- **Actor/Role phối hợp:** Local Core
- **Điều kiện tiên quyết:** Đã thiết lập khóa.
- **Đầu vào:** Không có dữ liệu nhập; user xác nhận đã lưu và nhập thử cụm khôi phục.
- **Luồng chính:** 1. Mở Khôi phục.<br>2. Hệ thống hiển thị cụm khôi phục một lần.<br>3. User xác nhận đã lưu an toàn.<br>4. Hệ thống kiểm tra bằng cách yêu cầu nhập lại một phần.<br>5. Nhắc thêm thiết bị dự phòng.
- **Luồng thay thế:** A1: Thêm thiết bị dự phòng thay cho cụm khôi phục.<br>A2: User bỏ qua → hiển thị cảnh báo mất dữ liệu nếu mất thiết bị.
- **Ngoại lệ:** E1: Mất cả thiết bị và cụm khôi phục → không thể khôi phục dữ liệu (theo thiết kế riêng tư).
- **Kết quả (Post-condition):** Cụm khôi phục đã ghi. | **Đầu ra:** Trạng thái khôi phục (Chưa lưu/Đã ghi/Đã kiểm tra).
- **Trạng thái dữ liệu:** Chưa lưu → Đã ghi
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.
- **Business Rules liên quan:** BR-SEC-02, BR-SEC-03
- **Màn hình mockup:** H18 – Bảo mật và chia sẻ
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Báo cáo §14.2 (AD-6); Hình 18.

#### FR-SEC-03 – Quản lý quyền riêng tư và đồng ý

- **UC:** UC-SEC-03 | **Nhóm:** Bảo mật & quyền riêng tư | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Điều chỉnh các đồng ý.
- **Mô tả:** Bật/tắt Ra-đa, chia sẻ cho chuyên viên, báo cáo ẩn danh để cải thiện.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Quản trị)
- **Actor/Role phối hợp:** Cổng đồng ý
- **Điều kiện tiên quyết:** Đã có hồ sơ.
- **Đầu vào:** Lựa chọn cho từng loại chia sẻ: Wage Radar, tự động chụp, thông báo, chia sẻ gia đình.
- **Luồng chính:** 1. Mở Quyền riêng tư.<br>2. Xem trạng thái từng quyền đồng ý.<br>3. Bật/tắt và đọc mô tả hệ quả.<br>4. Xác nhận thay đổi.<br>5. Lưu; ghi lịch sử đồng ý.
- **Luồng thay thế:** A1: Rút đồng ý → dừng gửi ngay; dữ liệu đã gửi không thể thu hồi theo thiết kế ẩn danh (đã chốt, xem DEC-30).<br>A2: Tự động chụp (Hình 20) xung đột nguyên tắc riêng tư → xem Gap.
- **Ngoại lệ:** E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Cài đặt lưu. | **Đầu ra:** Cài đặt đồng ý và lịch sử.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Sửa.
- **Business Rules liên quan:** BR-SEC-04, BR-SEC-05, BR-SEC-06 | Quyết định: DEC-25, DEC-30
- **Màn hình mockup:** H18 – Bảo mật và chia sẻ<br>HX13 – Cài đặt tài khoản và hồ sơ: ngôn ngữ, múi giờ, thiết bị, đồng bộ (bổ sung)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 18.<br>[ĐÃ CHỐT DEC-25] 'Báo cáo ẩn danh để cải thiện' chưa được mô tả trong báo cáo.

#### FR-SEC-04 – Xuất toàn bộ dữ liệu và xóa dữ liệu

- **UC:** UC-SEC-04 | **Nhóm:** Bảo mật & quyền riêng tư | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Quyền kiểm soát dữ liệu.
- **Mô tả:** Xuất toàn bộ hoặc theo module; xóa dữ liệu cục bộ ngay, dữ liệu tại Z2 xóa theo chính sách lưu.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Quản trị)
- **Actor/Role phối hợp:** Máy chủ Z2
- **Điều kiện tiên quyết:** Xác thực lại.
- **Đầu vào:** Phạm vi xuất/xóa; xác thực lại.
- **Luồng chính:** 1. Chọn Xuất hoặc Xóa dữ liệu.<br>2. Chọn phạm vi.<br>3. Xác thực lại.<br>4. Xác nhận hệ quả; thực hiện.<br>5. Thông báo kết quả; xóa cục bộ gắn dấu tombstone.
- **Luồng thay thế:** A1: Hủy trước khi xác nhận → không đổi gì.<br>A2: Xóa tài khoản máy chủ nhưng giữ dữ liệu cục bộ.
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).<br>E2: Xung đột với chuỗi băm bất biến → chỉ xóa nội dung, giữ mã băm (đã chốt, xem DEC-26).
- **Kết quả (Post-condition):** Dữ liệu xuất/xóa. | **Đầu ra:** Tệp xuất hoặc xác nhận đã xóa.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xóa/Thu hồi, Xuất.
- **Business Rules liên quan:** BR-SEC-07, BR-SEC-08 | Quyết định: DEC-26
- **Màn hình mockup:** H18 – Bảo mật và chia sẻ
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 18.<br>[ĐÃ CHỐT DEC-26] Xung đột giữa xóa dữ liệu và chuỗi chứng cứ bất biến.

### ERR – Employment Rights Reconstruction (nâng cấp)

#### FR-ERR-01 – Dựng lại quyền lợi (Rights Reconstruction)

- **UC:** UC-ERR-01 | **Nhóm:** Dựng lại quyền lợi | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Tách chênh lệch quan sát khỏi khoảng quyền lợi và nêu rõ giả thuyết.
- **Mô tả:** Đồ thị sự kiện–luật–hợp đồng–phiếu lương–chứng từ; ERR sinh các giả thuyết đã kiểm duyệt, loại giả thuyết bất khả, trả khoảng quyền lợi theo từng giả thuyết (không phải xác suất), nêu điều thu hẹp khoảng và dữ kiện thiếu.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Xử lý); R02 – Support Specialist: Chuyên viên (Kiểm tra)
- **Actor/Role phối hợp:** MG-Reconcile, GuardProof; R02 (Kiểm tra)
- **Điều kiện tiên quyết:** Có kết quả đối chiếu.
- **Đầu vào:** Snapshot hồ sơ (hợp đồng, giờ, phiếu lương, chứng cứ); Law Pack hiệu lực.
- **Luồng chính:** 1. Mở Dựng lại quyền lợi.<br>2. Hệ thống dựng đồ thị.<br>3. Sinh và kiểm tra giả thuyết.<br>4. Hiển thị khoảng và bảng giả thuyết.<br>5. Hiển thị điều thu hẹp khoảng.
- **Luồng thay thế:** A1: Không có nghiệm → nêu ràng buộc mâu thuẫn.
- **Ngoại lệ:** E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.<br>E2: Hết thời gian giải → 'chưa xác định'.
- **Kết quả (Post-condition):** Kết quả lưu. | **Đầu ra:** Khoảng quyền lợi.
- **Trạng thái dữ liệu:** Khả thi/Bị loại
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-ERR-01, BR-ERR-02, BR-ERR-03, BR-ERR-04, BR-ERR-05 | Quyết định: DEC-27
- **Màn hình mockup:** H19 – Dựng lại quyền lợi (ERR)
- **Căn cứ/ghi chú:** [Đã chốt theo ý tưởng] Báo cáo §10.2; Hình 19 (thiết kế nâng cấp).<br>[ĐÃ CHỐT DEC-27] Là thiết kế nâng cấp, chưa kiểm chứng.

#### FR-ERR-02 – Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau

- **UC:** UC-ERR-02 | **Nhóm:** Dựng lại quyền lợi | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Giảm bất định bằng ít việc nhất.
- **Mô tả:** Hệ thống đề xuất việc nên làm xếp theo mức hữu ích; user làm hoặc bỏ qua; mỗi bằng chứng mới tính lại khoảng và ghi nhật ký. Không tự thu thập: tùy chọn tự chụp/đọc tin nhắn mặc định tắt.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Xử lý)
- **Actor/Role phối hợp:** Rights Agent
- **Điều kiện tiên quyết:** Có kết quả ERR.
- **Đầu vào:** Quyết định user.
- **Luồng chính:** 1. Xem đề xuất bằng chứng tiếp theo.<br>2. Chọn Làm hoặc Bỏ qua cho từng đề xuất.<br>3. Thu thập bằng chứng (UC-EVI-01/UC-LOG-02).<br>4. Hệ thống tái tính khoảng quyền lợi.<br>5. Hiển thị so sánh trước/sau.
- **Luồng thay thế:** A1: Không còn câu hỏi an toàn → dừng.
- **Ngoại lệ:** E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- **Kết quả (Post-condition):** Khoảng cập nhật. | **Đầu ra:** Trước/sau.
- **Trạng thái dữ liệu:** Làm/Bỏ qua
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa.
- **Business Rules liên quan:** BR-ERR-06, BR-ERR-07, BR-ERR-08, BR-ERR-09 | Quyết định: DEC-28
- **Màn hình mockup:** H20 – Bằng chứng chủ động
- **Căn cứ/ghi chú:** [Đã chốt theo ý tưởng] Báo cáo §10.2; Hình 20.<br>[ĐÃ CHỐT DEC-28] Tùy chọn 'Tự chụp ảnh hoặc đọc tin nhắn' Đã chốt (xem DEC-28).

### RCN – Rights Continuity Navigator (nâng cấp)

#### FR-RCN-01 – Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)

- **UC:** UC-RCN-01 | **Nhóm:** Kiểm tra kế hoạch chuyển tiếp | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Kiểm tra kế hoạch có thỏa mọi ràng buộc thời hạn/tư cách/hợp đồng.
- **Mô tả:** User chọn mục tiêu và nhập mốc; RCN biên dịch ràng buộc thời gian (STN) và tìm kiếm giới hạn; trả kết quả một trong năm trạng thái.
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Khởi tạo); R02 – Support Specialist: Chuyên viên (Kiểm tra)
- **Actor/Role phối hợp:** Law Pack Engine; R02 (Kiểm tra)
- **Điều kiện tiên quyết:** Có bối cảnh và quy tắc.
- **Đầu vào:** Mục tiêu chuyển tiếp; ngày thông báo; mốc hợp đồng/giấy phép; nhóm áp dụng.
- **Luồng chính:** 1. Chọn mục tiêu.<br>2. Nhập mốc.<br>3. Hệ thống kiểm tra.<br>4. Hiển thị trục thời gian và nhãn.<br>5. Lưu kịch bản.
- **Luồng thay thế:** A1: Thiếu nhóm áp dụng → Chưa rõ.
- **Ngoại lệ:** E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.<br>E2: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- **Kết quả (Post-condition):** Kế hoạch lưu. | **Đầu ra:** Kịch bản.
- **Trạng thái dữ liệu:** Vững / Có điều kiện / Bị loại / Không khả thi / Chưa xác định
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-RCN-01, BR-RCN-02, BR-RCN-03, BR-RCN-04, BR-RCN-05, BR-RCN-06, BR-RCN-07, BR-RCN-08 | Quyết định: DEC-18, DEC-39
- **Màn hình mockup:** H23 – Hoa tiêu quyền lợi (RCN)
- **Căn cứ/ghi chú:** [Đã chốt theo ý tưởng] Báo cáo §10.4, §16.6; Hình 23.<br>[ĐÃ CHỐT DEC-18] Màn nhập liệu chưa có.

#### FR-RCN-02 – Xem lịch thử, phản ví dụ và việc cần làm

- **UC:** UC-RCN-02 | **Nhóm:** Kiểm tra kế hoạch chuyển tiếp | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Giúp chuẩn bị theo mốc.
- **Mô tả:** Hiển thị lịch ứng viên, nhánh không đạt, phản ví dụ, 'Bạn có thể làm gì' (chọn ngày, hỏi chuyên viên, theo dõi hạn, chuẩn bị giấy tờ).
- **Actor chính:** Người lao động
- **Role thực hiện:** R01 – User: Người lao động (Theo dõi)
- **Actor/Role phối hợp:** RCN
- **Điều kiện tiên quyết:** Có kết quả.
- **Đầu vào:** Kịch bản đã lập; ngày cần nhắc.
- **Luồng chính:** 1. Mở kết quả.<br>2. Xem trạng thái theo ngày.<br>3. Xem phản ví dụ.<br>4. Đặt nhắc hạn.<br>5. Gửi chuyên viên.
- **Luồng thay thế:** A1: Chưa có kết quả → hướng dẫn lập kế hoạch (UC-RCN-01).<br>A2: User đặt nhắc hạn → tạo thông báo cục bộ.
- **Ngoại lệ:** E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- **Kết quả (Post-condition):** Nhắc hạn. | **Đầu ra:** Danh sách việc.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Gửi/Chia sẻ.
- **Business Rules liên quan:** BR-RCN-08, BR-RCN-09
- **Màn hình mockup:** H23 – Hoa tiêu quyền lợi (RCN)
- **Căn cứ/ghi chú:** [Đã chốt theo ý tưởng] Hình 23.

### KNW – Knowledge Admin & Law Pack Studio

#### FR-KNW-01 – Quản lý nguồn luật và dữ liệu Global

- **UC:** UC-KNW-01 | **Nhóm:** Vòng đời tri thức pháp lý | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Cung cấp danh mục nền cho Law Pack.
- **Mô tả:** Quản lý nguồn luật, quốc gia, khu vực, thẩm quyền, hành lang di cư, ngôn ngữ, tiền tệ, phạm vi hỗ trợ, ma trận độ phủ OCR.
- **Actor chính:** Knowledge Editor
- **Role thực hiện:** R03 – Admin: Knowledge Editor (Xử lý); Knowledge Reviewer (Theo dõi)
- **Actor/Role phối hợp:** Admin
- **Điều kiện tiên quyết:** Editor có quyền tri thức; danh mục thẩm quyền đã khai báo.
- **Đầu vào:** Thông tin nguồn: tên, loại, thẩm quyền, URL/tệp, phạm vi.
- **Luồng chính:** 1. Chọn danh mục nguồn.<br>2. Thêm hoặc sửa nguồn.<br>3. Gán thẩm quyền và phạm vi.<br>4. Lưu nháp.<br>5. Ghi audit; Reviewer thấy khi duyệt bản kế tiếp.
- **Luồng thay thế:** A1: Nguồn trùng → từ chối và gợi ý bản có sẵn.<br>A2: Nguồn mất hiệu lực → đánh dấu ngừng dùng.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Danh mục cập nhật. | **Đầu ra:** Danh mục.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-KNW-01, BR-KNW-02, BR-KNW-03 | Quyết định: DEC-18
- **Màn hình mockup:** HX23 – Nguồn luật, quốc gia và hành lang di cư (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1 (Global), §11.<br>[ĐÃ CHỐT DEC-18] Không có mockup; chỉ menu.

#### FR-KNW-02 – Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian)

- **UC:** UC-KNW-02 | **Nhóm:** Vòng đời tri thức pháp lý | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Biến luật thành quy tắc có phiên bản.
- **Mô tả:** Soạn quy tắc bằng Rule DSL (ví dụ KHAU_TRU_01), đặt ngày hiệu lực và ngày ghi nhận; tạo phiên bản (ví dụ 2026.12-rc1); xem thứ tự ưu tiên.
- **Actor chính:** Knowledge Editor
- **Role thực hiện:** R03 – Admin: Knowledge Editor (Xử lý)
- **Actor/Role phối hợp:** Rule Builder
- **Điều kiện tiên quyết:** Có nguồn luật.
- **Đầu vào:** Quy tắc.
- **Luồng chính:** 1. Tạo phiên bản Law Pack mới.<br>2. Soạn quy tắc theo Rule DSL gắn nguồn luật.<br>3. Đặt hiệu lực (thời điểm có hiệu lực, thời điểm ghi nhận).<br>4. Hệ thống kiểm tra cú pháp và xung đột.<br>5. Lưu nháp.
- **Luồng thay thế:** A1: Quy tắc vượt DSL → quy trình thay đổi DSL.
- **Ngoại lệ:** E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Bản nháp. | **Đầu ra:** Phiên bản.
- **Trạng thái dữ liệu:** Soạn
- **Quyền truy cập:** R03: Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem, Tạo, Sửa.
- **Business Rules liên quan:** BR-KNW-04, BR-KNW-05, BR-KNW-07, BR-KNW-08, BR-KNW-09, BR-KNW-11
- **Màn hình mockup:** H14 – Knowledge Admin – Quản trị tri thức
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 14.

#### FR-KNW-03 – Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt

- **UC:** UC-KNW-03 | **Nhóm:** Vòng đời tri thức pháp lý | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Bảo đảm quy tắc đúng.
- **Mô tả:** Kiểm tra cú pháp, ví dụ, hồi quy; kết quả 'Kiểm tra: đạt'.
- **Actor chính:** Knowledge Editor
- **Role thực hiện:** R03 – Admin: Knowledge Editor (Kiểm tra); AI Studio (Phối hợp)
- **Actor/Role phối hợp:** Impact Lab
- **Điều kiện tiên quyết:** Có bản nháp.
- **Đầu vào:** Bản nháp.
- **Luồng chính:** 1. Chạy kiểm tra cú pháp và xung đột.<br>2. Chạy bộ test hồi quy.<br>3. Xem kết quả; sửa lỗi.<br>4. Chạy So sánh tác động (UC-IMP-01).<br>5. Gửi duyệt khi đạt.
- **Luồng thay thế:** A1: Không đạt → sửa.
- **Ngoại lệ:** E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Sẵn sàng duyệt. | **Đầu ra:** Kết quả kiểm tra.
- **Trạng thái dữ liệu:** Đạt
- **Quyền truy cập:** R03: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-KNW-06, BR-KNW-09
- **Màn hình mockup:** H14 – Knowledge Admin – Quản trị tri thức
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 14.

#### FR-KNW-04 – Rà soát và phê duyệt/trả lại (hai người duyệt)

- **UC:** UC-KNW-04 | **Nhóm:** Vòng đời tri thức pháp lý | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Kiểm soát chất lượng.
- **Mô tả:** Hai reviewer độc lập xem thay đổi, tác động, duyệt hoặc trả lại với lý do; không tự duyệt.
- **Actor chính:** Knowledge Reviewer
- **Role thực hiện:** R03 – Admin: Knowledge Editor (Phối hợp); Knowledge Reviewer (Phê duyệt); Knowledge Publisher (Theo dõi)
- **Actor/Role phối hợp:** Impact Lab
- **Điều kiện tiên quyết:** Đã gửi duyệt.
- **Đầu vào:** Bản gửi duyệt; kết quả test; báo cáo tác động.
- **Luồng chính:** 1. Reviewer mở bản chờ duyệt.<br>2. Xem thay đổi so với bản trước.<br>3. Xem báo cáo tác động (UC-IMP-01).<br>4. Duyệt hoặc Trả lại kèm lý do.<br>5. Đủ số người duyệt → chuyển Publisher.
- **Luồng thay thế:** A1: Trả lại → Editor sửa.
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).<br>E2: Reviewer trùng Editor → chặn.
- **Kết quả (Post-condition):** Đủ hai duyệt. | **Đầu ra:** Quyết định.
- **Trạng thái dữ liệu:** Chờ duyệt → Đã duyệt
- **Quyền truy cập:** R03: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem, Phê duyệt.<br>[Knowledge Publisher] Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-KNW-10, BR-KNW-12, BR-KNW-13
- **Màn hình mockup:** H14 – Knowledge Admin – Quản trị tri thức<br>H22 – Tác động pháp lý (Admin)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 14.

#### FR-KNW-05 – Ký và phát hành Law Pack

- **UC:** UC-KNW-05 | **Nhóm:** Vòng đời tri thức pháp lý | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Phân phối tri thức an toàn.
- **Mô tả:** Publisher ký bằng chữ ký ngưỡng, kiểm hạn metadata, phát hành; có thể thu hồi/lùi phiên bản.
- **Actor chính:** Knowledge Publisher
- **Role thực hiện:** R03 – Admin: Knowledge Publisher (Phê duyệt)
- **Actor/Role phối hợp:** Registry
- **Điều kiện tiên quyết:** Đủ duyệt.
- **Đầu vào:** Bản đã duyệt; khóa ký; hạn metadata.
- **Luồng chính:** 1. Publisher chọn bản đã duyệt.<br>2. Xác thực nhiều lớp và ký bằng khóa.<br>3. Phát hành lên Registry (Z3).<br>4. Thiết bị tải về theo UC-LEG-02.<br>5. Theo dõi tỷ lệ cài và ghi audit.
- **Luồng thay thế:** A1: Thu hồi bản đã phát hành → phát hành bản thay thế.
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).<br>E2: Metadata hết hạn → chặn.
- **Kết quả (Post-condition):** Phiên bản mới. | **Đầu ra:** Law Pack.
- **Trạng thái dữ liệu:** Đã duyệt → Đang áp dụng
- **Quyền truy cập:** R03: Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. Quyền trong UC: Xem, Tạo, Phê duyệt.
- **Business Rules liên quan:** BR-KNW-10, BR-KNW-14, BR-AUD-07 | Quyết định: DEC-18
- **Màn hình mockup:** H14 – Knowledge Admin – Quản trị tri thức
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 14.<br>[ĐÃ CHỐT DEC-18] Thu hồi chưa có mockup.

### IMP – Legal Impact Lab

#### FR-IMP-01 – So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp

- **UC:** UC-IMP-01 | **Nhóm:** Phân tích tác động | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Biết tác động của thay đổi quy tắc.
- **Mô tả:** Chạy lại 12 hồ sơ mẫu tổng hợp; hiển thị quy tắc thay đổi, chuyển nhãn, phân bố nhãn trước/sau; không truy cập đồ thị cá nhân.
- **Actor chính:** Knowledge Editor
- **Role thực hiện:** R03 – Admin: Knowledge Editor (Xử lý); Knowledge Reviewer (Kiểm tra); AI Studio (Phối hợp)
- **Actor/Role phối hợp:** Law Pack Engine
- **Điều kiện tiên quyết:** Có hai phiên bản.
- **Đầu vào:** Phiên bản.
- **Luồng chính:** 1. Chọn hai phiên bản cần so sánh.<br>2. Chạy lại bộ hồ sơ mẫu tổng hợp.<br>3. Xem danh sách kết quả thay đổi.<br>4. Xem phân bố tác động theo nhóm.<br>5. Gửi báo cáo cho Reviewer.
- **Luồng thay thế:** A1: Không có thay đổi → báo "không tác động".
- **Ngoại lệ:** E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Kết quả. | **Đầu ra:** Báo cáo tác động.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem, Xuất.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-IMP-01, BR-IMP-02, BR-IMP-03, BR-IMP-04
- **Màn hình mockup:** H22 – Tác động pháp lý (Admin)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 22.

#### FR-IMP-02 – Xem phản ví dụ và quyết định phát hành

- **UC:** UC-IMP-02 | **Nhóm:** Phân tích tác động | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Ra quyết định dựa trên tác động.
- **Mô tả:** Xem phản ví dụ (hồ sơ M-07), gửi duyệt hoặc giữ bản hiện tại; cần người duyệt đã xem tác động.
- **Actor chính:** Knowledge Editor/Reviewer
- **Role thực hiện:** R03 – Admin: Knowledge Editor (Xử lý); Knowledge Reviewer (Phê duyệt)
- **Actor/Role phối hợp:** Impact Lab
- **Điều kiện tiên quyết:** Có kết quả.
- **Đầu vào:** Kết quả.
- **Luồng chính:** 1. Xem phản ví dụ sinh ra.<br>2. Đánh giá mức chấp nhận.<br>3. Quyết định phát hành hoặc giữ bản cũ.<br>4. Gửi quyết định.<br>5. Ghi nhận và thông báo.
- **Luồng thay thế:** A1: Giữ bản cũ.
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Quyết định. | **Đầu ra:** Quyết định phát hành.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem, Phê duyệt.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem, Phê duyệt.
- **Business Rules liên quan:** BR-IMP-05, BR-IMP-06
- **Màn hình mockup:** H22 – Tác động pháp lý (Admin)
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 22.

### AIS – Intelligence Studio – Giám sát AI

#### FR-AIS-01 – Giám sát chất lượng AI và GuardProof

- **UC:** UC-AIS-01 | **Nhóm:** Giám sát & mô hình AI | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Theo dõi chất lượng bằng số liệu tổng hợp.
- **Mô tả:** Hiển thị tỷ lệ từ chối khi thiếu nguồn, bộ kiểm độc lập, mô hình đang dùng, xu hướng đánh giá, cảnh báo; không có dữ liệu cá nhân.
- **Actor chính:** AI Studio Admin
- **Role thực hiện:** R03 – Admin: AI Studio (Theo dõi)
- **Actor/Role phối hợp:** GuardProof
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** —
- **Luồng chính:** 1. Mở Giám sát AI.<br>2. Xem chỉ số chất lượng và tỷ lệ GuardProof từ chối.<br>3. Xem cảnh báo suy giảm.<br>4. Điều tra trace trên dữ liệu tổng hợp.<br>5. Ghi chú và gửi đề xuất.
- **Luồng thay thế:** A1: Cảnh báo nghiêm trọng → tạm ngừng mô hình (UC-AIS-02).
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Báo cáo. | **Đầu ra:** Dashboard.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem, Xuất.
- **Business Rules liên quan:** BR-AIS-05, BR-AIS-06
- **Màn hình mockup:** H15 – Giám sát AI
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 15.

#### FR-AIS-02 – Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ

- **UC:** UC-AIS-02 | **Nhóm:** Giám sát & mô hình AI | **Mức độ:** Đã có | **Nguồn:** Nguồn (có căn cứ tài liệu)
- **Mục tiêu:** Kiểm soát việc dùng LLM.
- **Mô tả:** Đăng ký, gỡ, đánh giá mô hình; quy định LLM chỉ được diễn đạt/trích xuất; không quyết định nhãn pháp lý; ghim phiên bản, kiểm mã băm.
- **Actor chính:** AI Studio Admin
- **Role thực hiện:** R03 – Admin: AI Studio (Quản trị)
- **Actor/Role phối hợp:** Intelligence Studio
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** Mô hình.
- **Luồng chính:** 1. Chọn mô hình.<br>2. Đăng ký.<br>3. Đánh giá.<br>4. Đưa vào dùng.<br>5. Ghi audit.
- **Luồng thay thế:** A1: Gỡ mô hình khỏi danh mục.<br>A2: Quay lại mô hình trước khi đánh giá không đạt.
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Mô hình cập nhật. | **Đầu ra:** Danh mục mô hình.
- **Trạng thái dữ liệu:** Chờ đánh giá → Đang dùng
- **Quyền truy cập:** R03: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.
- **Business Rules liên quan:** BR-AIS-01, BR-AIS-02, BR-AIS-03, BR-AIS-04
- **Màn hình mockup:** H15 – Giám sát AI
- **Căn cứ/ghi chú:** [Có căn cứ tài liệu] Hình 15.

#### FR-AIS-03 – Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp

- **UC:** UC-AIS-03 | **Nhóm:** Giám sát & mô hình AI | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Kiểm thử an toàn.
- **Mô tả:** Chạy bộ fixture, xem GuardProof trace, rule trace, mô phỏng Radar; mọi màn hiển thị SYNTHETIC DATA.
- **Actor chính:** AI Studio Admin
- **Role thực hiện:** R03 – Admin: AI Studio (Xử lý)
- **Actor/Role phối hợp:** Intelligence Studio
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** Fixture.
- **Luồng chính:** 1. Chọn bộ test và mô hình.<br>2. Chạy benchmark trên fixture tổng hợp.<br>3. Xem trace từng ca.<br>4. So sánh với lần trước.<br>5. Lưu báo cáo.
- **Luồng thay thế:** A1: —
- **Ngoại lệ:** E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Kết quả. | **Đầu ra:** Báo cáo benchmark.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem, Tạo, Xuất.
- **Business Rules liên quan:** BR-AIS-05, BR-AIS-06 | Quyết định: DEC-18
- **Màn hình mockup:** H15 – Giám sát AI
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1.<br>[ĐÃ CHỐT DEC-18] Không có mockup.

### ADM – Quản trị hệ thống & Tổ chức

#### FR-ADM-01 – Xem dashboard hệ thống và giám sát vận hành

- **UC:** UC-ADM-01 | **Nhóm:** Vận hành hệ thống | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Nắm tình trạng hệ thống.
- **Mô tả:** Dashboard hệ thống, vùng dữ liệu, hàng đợi, cảnh báo sự cố; xử lý sự cố vận hành.
- **Actor chính:** Admin Hệ thống
- **Role thực hiện:** R03 – Admin: Admin hệ thống (Theo dõi); Security & Audit (Theo dõi); AI Studio (Theo dõi)
- **Actor/Role phối hợp:** Monitoring
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** —
- **Luồng chính:** 1. Mở dashboard vận hành.<br>2. Xem chỉ số sức khỏe dịch vụ, hàng đợi, lỗi.<br>3. Xem các cảnh báo đang mở.<br>4. Chọn sự cố để xem chi tiết (UC-ADM-06).<br>5. Ghi chú và đóng cảnh báo đã xử lý.
- **Luồng thay thế:** A1: —
- **Ngoại lệ:** E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- **Kết quả (Post-condition):** Sự cố xử lý. | **Đầu ra:** Dashboard vận hành (không chứa nội dung hồ sơ cá nhân).
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Sửa.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-ADM-02, BR-AUD-08, BR-AUD-09 | Quyết định: DEC-18
- **Màn hình mockup:** H15 – Giám sát AI
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1.<br>[ĐÃ CHỐT DEC-18] Không có mockup Tổng quan quản trị.

#### FR-ADM-02 – Quản lý tài khoản người dùng và tổ chức

- **UC:** UC-ADM-02 | **Nhóm:** Quản trị tài khoản & tổ chức | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Duy trì danh mục.
- **Mô tả:** Tạo/khóa/mở khóa tài khoản và tổ chức, quản lý membership; không đọc nội dung hồ sơ.
- **Actor chính:** Admin Hệ thống
- **Role thực hiện:** R02 – Support Specialist: Case Manager (Phối hợp); R03 – Admin: Admin hệ thống (Quản trị)
- **Actor/Role phối hợp:** Z2; R03 (Quản trị)
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** Tài khoản.
- **Luồng chính:** 1. Chọn tài khoản hoặc tổ chức.<br>2. Thêm mới hoặc sửa thông tin.<br>3. Gán membership và trạng thái.<br>4. Xác thực nhiều lớp cho thao tác nhạy cảm.<br>5. Lưu; ghi audit.
- **Luồng thay thế:** A1: —
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Danh mục cập nhật. | **Đầu ra:** Tài khoản.
- **Trạng thái dữ liệu:** Hoạt động/Khóa
- **Quyền truy cập:** R02: Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.; R03: Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.
- **Business Rules liên quan:** BR-ADM-01, BR-ADM-02, BR-ADM-03, BR-ADM-04 | Quyết định: DEC-18
- **Màn hình mockup:** HX21 – Người dùng, tổ chức và xác minh chuyên viên (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1.<br>[ĐÃ CHỐT DEC-18] Không có mockup.

#### FR-ADM-03 – Đăng ký tổ chức và xác minh chuyên viên

- **UC:** UC-ADM-03 | **Nhóm:** Quản trị tài khoản & tổ chức | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Đảm bảo chỉ người đủ điều kiện có quyền.
- **Mô tả:** Tổ chức nộp hồ sơ; Admin xác minh tổ chức và từng chuyên viên (kể cả tư cách hành nghề), phê duyệt hoặc từ chối.
- **Actor chính:** Admin Hệ thống
- **Role thực hiện:** R02 – Support Specialist: Chuyên viên (Khởi tạo); Case Manager (Khởi tạo); Legal Expert (Khởi tạo); R03 – Admin: Admin hệ thống (Phê duyệt)
- **Actor/Role phối hợp:** —; R03 (Phê duyệt)
- **Điều kiện tiên quyết:** Hồ sơ.
- **Đầu vào:** Hồ sơ tổ chức; giấy tờ chuyên viên; tư cách hành nghề.
- **Luồng chính:** 1. Tổ chức hoặc chuyên viên nộp hồ sơ.<br>2. Admin kiểm tra giấy tờ.<br>3. Admin phê duyệt hoặc từ chối kèm lý do.<br>4. Gán role (Specialist/Manager/Legal Expert).<br>5. Thông báo kết quả; tạo nhật ký.
- **Luồng thay thế:** A1: Từ chối → nộp lại.<br>A2: Bổ sung hồ sơ → quay lại bước kiểm tra.
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Tài khoản kích hoạt. | **Đầu ra:** Kết quả xác minh.
- **Trạng thái dữ liệu:** Chờ xác minh → Đã xác minh
- **Quyền truy cập:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Tạo.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Tạo.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem, Tạo.; R03: Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Phê duyệt.
- **Business Rules liên quan:** BR-ADM-03, BR-ADM-05, BR-ADM-06, BR-ADM-07 | Quyết định: DEC-18
- **Màn hình mockup:** HX14 – Đăng nhập, xác minh tư cách chuyên viên, hồ sơ tổ chức (bổ sung)<br>HX21 – Người dùng, tổ chức và xác minh chuyên viên (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §3.1.<br>[ĐÃ CHỐT DEC-18] Không có mockup.

#### FR-ADM-04 – Phân quyền role và permission

- **UC:** UC-ADM-04 | **Nhóm:** Quản trị tài khoản & tổ chức | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Kiểm soát quyền.
- **Mô tả:** Quản lý role, permission, membership; tách vai Editor/Reviewer/Publisher; chặn tự duyệt.
- **Actor chính:** Admin Hệ thống
- **Role thực hiện:** R03 – Admin: Admin hệ thống (Quản trị); Security & Audit (Phê duyệt)
- **Actor/Role phối hợp:** —
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** Role.
- **Luồng chính:** 1. Chọn tài khoản.<br>2. Chọn role/permission cần gán hoặc gỡ.<br>3. Hệ thống kiểm tra tách vai (người soạn ≠ người duyệt; Admin không đọc hồ sơ cá nhân).<br>4. Security & Audit Admin phê duyệt thay đổi phân quyền nhạy cảm (đã chốt, xem DEC-32).<br>5. Lưu; ghi audit.
- **Luồng thay thế:** A1: —
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Role cập nhật. | **Đầu ra:** Phân quyền.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem.
- **Business Rules liên quan:** BR-ADM-01, BR-ADM-07 | Quyết định: DEC-18, DEC-32
- **Màn hình mockup:** HX22 – Màn hình Vai trò: phân quyền và tách đặc quyền soạn/duyệt/phát hành (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Bảng 26.<br>[ĐÃ CHỐT DEC-18] Không có mockup.

#### FR-ADM-05 – Cấu hình chức năng, gói dịch vụ và thông báo hệ thống

- **UC:** UC-ADM-05 | **Nhóm:** Cấu hình sản phẩm | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Điều chỉnh sản phẩm.
- **Mô tả:** Bật/tắt chức năng, quản lý gói dịch vụ/thuê bao tổ chức, soạn thông báo hệ thống.
- **Actor chính:** Admin Hệ thống
- **Role thực hiện:** R03 – Admin: Admin hệ thống (Quản trị)
- **Actor/Role phối hợp:** —
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** Cấu hình.
- **Luồng chính:** 1. Chọn nhóm cấu hình (chức năng, gói dịch vụ, thông báo hệ thống).<br>2. Sửa giá trị.<br>3. Xem trước ảnh hưởng.<br>4. Xác thực và lưu.<br>5. Ghi audit; áp dụng theo thời gian đặt.
- **Luồng thay thế:** A1: Hoàn tác về cấu hình trước.
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Cấu hình áp dụng. | **Đầu ra:** Cấu hình.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.
- **Business Rules liên quan:** BR-ADM-08, BR-ADM-09, BR-ADM-10 | Quyết định: DEC-43
- **Màn hình mockup:** HX26 – Cấu hình tính năng, gói dịch vụ, mẫu thông báo (bổ sung)
- **Căn cứ/ghi chú:** [Đã chốt theo ý tưởng] Báo cáo §16.1 (Vận hành sản phẩm).<br>[ĐÃ CHỐT DEC-43] Chưa có mô tả thuê bao.

#### FR-ADM-06 – Theo dõi hàng đợi và xử lý sự cố vận hành

- **UC:** UC-ADM-06 | **Nhóm:** Vận hành hệ thống | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Duy trì dịch vụ.
- **Mô tả:** Theo dõi hàng đợi, cảnh báo, sự cố trên mobile/web.
- **Actor chính:** Admin Hệ thống
- **Role thực hiện:** R03 – Admin: Admin hệ thống (Xử lý); Security & Audit (Xử lý)
- **Actor/Role phối hợp:** —
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** Sự cố.
- **Luồng chính:** 1. Nhận cảnh báo hàng đợi/sự cố.<br>2. Xem chi tiết và mức độ.<br>3. Xử lý (thử lại, tạm dừng, chuyển hàng đợi).<br>4. Xác nhận hệ thống ổn định, đóng sự cố.<br>5. Lập báo cáo sự cố.
- **Luồng thay thế:** A1: Sự cố liên quan bảo mật → chuyển UC-AUD-04.
- **Ngoại lệ:** E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Sự cố đóng. | **Đầu ra:** Báo cáo sự cố.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Sửa.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Sửa.
- **Business Rules liên quan:** BR-AUD-08, BR-AUD-09
- **Màn hình mockup:** HX27 – Hàng đợi vận hành và xử lý sự cố (bổ sung)
- **Căn cứ/ghi chú:** [Đã chốt theo ý tưởng] Báo cáo §16.1.

#### FR-ADM-07 – Quản lý danh bạ kênh hỗ trợ và tổ chức đã xác minh

- **UC:** UC-ADM-07 | **Nhóm:** Quản trị tài khoản & tổ chức | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Cung cấp kênh an toàn cho Rights Agent.
- **Mô tả:** Quản lý danh bạ kênh hỗ trợ đã xác minh.
- **Actor chính:** Admin Hệ thống
- **Role thực hiện:** R03 – Admin: Admin hệ thống (Quản trị)
- **Actor/Role phối hợp:** —
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** Kênh.
- **Luồng chính:** 1. Thêm kênh hỗ trợ/tổ chức vào danh bạ.<br>2. Xác minh thông tin và vùng phục vụ.<br>3. Công bố cho người dùng.<br>4. Định kỳ rà soát, cập nhật.<br>5. Ghi audit.
- **Luồng thay thế:** A1: Kênh không còn hoạt động → ngừng công bố.
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Danh bạ. | **Đầu ra:** Danh bạ.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.
- **Business Rules liên quan:** BR-ADM-03, BR-ADM-11 | Quyết định: DEC-44
- **Màn hình mockup:** HX07 – Tìm kênh hỗ trợ / tổ chức đã xác minh theo quốc gia (bổ sung)<br>HX29 – Danh bạ tổ chức và kênh hỗ trợ đã xác minh (bổ sung)
- **Căn cứ/ghi chú:** [Đã chốt theo ý tưởng] Báo cáo §5.6.<br>[ĐÃ CHỐT DEC-44] UC suy luận.

### AUD – Bảo mật, Kiểm toán & Khóa

#### FR-AUD-01 – Xem và điều tra nhật ký kiểm toán

- **UC:** UC-AUD-01 | **Nhóm:** Kiểm toán & khóa | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Phát hiện truy cập bất thường.
- **Mô tả:** Đọc nhật ký không chỉnh sửa được, lọc, cảnh báo bất thường, rà soát định kỳ.
- **Actor chính:** Security & Audit Admin
- **Role thực hiện:** R03 – Admin: Admin hệ thống (Theo dõi); Security & Audit (Kiểm tra)
- **Actor/Role phối hợp:** —
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** Bộ lọc.
- **Luồng chính:** 1. Mở nhật ký kiểm toán.<br>2. Lọc theo người dùng, sự kiện, thời gian.<br>3. Xem chi tiết (không lộ nội dung hồ sơ cá nhân).<br>4. Đánh dấu sự kiện cần điều tra.<br>5. Xuất báo cáo kiểm toán.
- **Luồng thay thế:** A1: Phát hiện bất thường → mở sự cố bảo mật (UC-AUD-04).
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Báo cáo. | **Đầu ra:** Nhật ký.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Xuất.
- **Business Rules liên quan:** BR-AUD-01, BR-AUD-02, BR-AUD-03 | Quyết định: DEC-18
- **Màn hình mockup:** Chưa có mockup
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Bảng 26.<br>[ĐÃ CHỐT DEC-18] Không có mockup.

#### FR-AUD-02 – Quản lý chính sách đồng ý và bảo mật

- **UC:** UC-AUD-02 | **Nhóm:** Kiểm toán & khóa | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Duy trì chính sách.
- **Mô tả:** Quản lý consent policy, thời hạn lưu, phiên truy cập.
- **Actor chính:** Security & Audit Admin
- **Role thực hiện:** R03 – Admin: Security & Audit (Quản trị)
- **Actor/Role phối hợp:** —
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** Chính sách.
- **Luồng chính:** 1. Chọn chính sách đồng ý/bảo mật.<br>2. Sửa nội dung, thời hạn mặc định.<br>3. Trình phê duyệt theo quy định.<br>4. Áp dụng và thông báo.<br>5. Ghi audit.
- **Luồng thay thế:** A1: Hoàn tác về phiên bản trước.
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Chính sách mới. | **Đầu ra:** Chính sách.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Phê duyệt.
- **Business Rules liên quan:** BR-AUD-04, BR-AUD-05 | Quyết định: DEC-18
- **Màn hình mockup:** HX25 – Chính sách đồng ý và bảo mật (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §16.1.<br>[ĐÃ CHỐT DEC-18] Không có mockup.

#### FR-AUD-03 – Quản lý khóa ký và hạn metadata

- **UC:** UC-AUD-03 | **Nhóm:** Kiểm toán & khóa | **Mức độ:** Thiếu | **Nguồn:** BA phân tích (suy luận hợp lý)
- **Mục tiêu:** Bảo vệ chuỗi cung ứng gói luật.
- **Mô tả:** Quản lý khóa TUF, chữ ký ngưỡng, xoay khóa, cảnh báo hạn.
- **Actor chính:** Security & Audit Admin
- **Role thực hiện:** R03 – Admin: Knowledge Publisher (Phối hợp); Security & Audit (Quản trị)
- **Actor/Role phối hợp:** —
- **Điều kiện tiên quyết:** Quyền.
- **Đầu vào:** Khóa.
- **Luồng chính:** 1. Xem danh sách khóa ký và hạn metadata.<br>2. Nhận cảnh báo sắp hết hạn.<br>3. Thực hiện xoay khóa/gia hạn metadata.<br>4. Xác nhận bản mới được Registry công bố.<br>5. Ghi audit.
- **Luồng thay thế:** A1: Khóa nghi bị lộ → thu hồi khẩn cấp (UC-AUD-04).
- **Ngoại lệ:** E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- **Kết quả (Post-condition):** Khóa mới. | **Đầu ra:** Khóa.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: [Knowledge Publisher] Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. Quyền trong UC: Xem.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa.
- **Business Rules liên quan:** BR-AUD-06, BR-AUD-07 | Quyết định: DEC-18
- **Màn hình mockup:** H14 – Knowledge Admin – Quản trị tri thức<br>HX30 – Màn hình Khóa và chữ ký: xoay khóa, hạn metadata (bổ sung)
- **Căn cứ/ghi chú:** [Suy luận hợp lý] Báo cáo §14.2; Hình 14.<br>[ĐÃ CHỐT DEC-18] Không có màn hình.

#### FR-AUD-04 – Xử lý sự cố bảo mật

- **UC:** UC-AUD-04 | **Nhóm:** Kiểm toán & khóa | **Mức độ:** Đề xuất | **Nguồn:** BA đề xuất (đã chốt theo ý tưởng)
- **Mục tiêu:** Ứng phó sự cố.
- **Mô tả:** Tiếp nhận, phân loại, xử lý, thông báo sự cố bảo mật.
- **Actor chính:** Security & Audit Admin
- **Role thực hiện:** R03 – Admin: Security & Audit (Xử lý)
- **Actor/Role phối hợp:** —
- **Điều kiện tiên quyết:** Có sự cố.
- **Đầu vào:** Sự cố.
- **Luồng chính:** 1. Nhận báo cáo/cảnh báo sự cố bảo mật.<br>2. Phân loại mức độ.<br>3. Khoanh vùng và xử lý.<br>4. Thông báo bên liên quan theo quy định.<br>5. Đóng sự cố và lập báo cáo.
- **Luồng thay thế:** A1: Sự cố ảnh hưởng dữ liệu người dùng → thông báo người dùng (đã chốt, xem DEC-33).
- **Ngoại lệ:** E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- **Kết quả (Post-condition):** Sự cố đóng. | **Đầu ra:** Báo cáo.
- **Trạng thái dữ liệu:** —
- **Quyền truy cập:** R03: Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa.
- **Business Rules liên quan:** BR-AUD-08, BR-AUD-09 | Quyết định: DEC-33, DEC-44
- **Màn hình mockup:** HX28 – Sự cố bảo mật: tiếp nhận, điều tra, đóng (bổ sung)
- **Căn cứ/ghi chú:** [Đã chốt theo ý tưởng] Báo cáo §14.1.<br>[ĐÃ CHỐT DEC-44] UC suy luận.

## 8. Use Case Overview

| UC | FR | Phân hệ | Tên UC | Mục tiêu nghiệp vụ | Actor chính | Role | Mockup | Mức độ | Phân loại căn cứ |
|---|---|---|---|---|---|---|---|---|---|
| UC-AUT-01 | FR-AUT-01 | AUT | Onboarding & thiết lập hồ sơ ban đầu | Khởi tạo hồ sơ người lao động và chọn chế độ dùng (chỉ cục bộ hoặc có tài khoản để chia sẻ). | Người lao động | R01 (Khởi tạo) | HX01 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-AUT-02 | FR-AUT-02 | AUT | Đăng ký, đăng nhập & quản lý phiên theo role | Xác thực người dùng với mức bảo đảm tăng theo role và duy trì phiên an toàn. | User / Specialist / Admin | R01 (Khởi tạo), R02 (Khởi tạo), R03 (Khởi tạo) | HX01 (bổ sung), HX14 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-AUT-03 | FR-AUT-03 | AUT | Quản lý bối cảnh việc làm (EmploymentContext) theo thời gian | Giữ lịch sử bối cảnh việc làm để chọn đúng quy tắc pháp lý theo thời điểm và phục vụ RCN. | Người lao động | R01 (Khởi tạo) | HX02 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-AUT-04 | FR-AUT-04 | AUT | Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo) | Cho mọi role thiết lập ngôn ngữ giao diện, ngôn ngữ nơi làm việc, múi giờ và kênh thông báo để kết quả, bản nháp song ngữ và kỳ lương hiển thị đúng ngữ cảnh. | Mọi role | R01 (Sửa), R02 (Sửa), R03 (Sửa) | HX13 (bổ sung) | Đề xuất | Đã chốt theo ý tưởng |
| UC-AUT-05 | FR-AUT-05 | AUT | Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái | Cho chuyên viên đề nghị cấp quyền Support Specialist và theo dõi kết quả xác minh, vì quyền chuyên viên không được tự đăng ký. | Chuyên viên | R02 (Khởi tạo), R03 (Phê duyệt (xử lý ở UC-ADM-03)) | HX14 (bổ sung) | Đề xuất | Đã chốt theo ý tưởng |
| UC-DSH-01 | FR-DSH-01 | DSH | Xem tổng quan hành trình & việc cần làm | Cho user thấy trạng thái quyền lợi hiện tại và việc cần làm tiếp theo trong một màn hình. | Người lao động | R01 (Theo dõi) | H01 | Đã có | Có căn cứ tài liệu |
| UC-DSH-02 | FR-DSH-02 | DSH | Nhận & xử lý thông báo, cảnh báo có lý do | Báo cho các role về sự kiện cần chú ý mà không lộ dữ liệu nhạy cảm. | Mọi role | R01 (Theo dõi), R02 (Theo dõi), R03 (Theo dõi) | HX03 (bổ sung), HX20 (bổ sung), HX31 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-DSH-03 | FR-DSH-03 | DSH | Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu | Cho người dùng biết hệ thống đang ngoại tuyến hay trực tuyến, dữ liệu đã đồng bộ chưa, và vì sao một kết quả đang ở trạng thái Chưa đủ dữ liệu, Stale hoặc Hết hạn quyền. | Mọi role | R01 (Theo dõi), R02 (Theo dõi), R03 (Theo dõi) | HX31 (bổ sung) | Đề xuất | Đã chốt theo ý tưởng |
| UC-CON-01 | FR-CON-01 | CON | Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị | Biến hợp đồng ngoại ngữ thành dữ liệu điều khoản có nguồn mà vẫn giữ bản gốc. | Người lao động | R01 (Khởi tạo) | H02 | Đã có | Có căn cứ tài liệu |
| UC-CON-02 | FR-CON-02 | CON | Xác nhận/sửa trường điều khoản và đối chiếu bản gốc | Bảo đảm mọi trường tiền/thời gian/điều kiện đều được user xác nhận trước khi đi vào phép tính. | Người lao động | R01 (Xử lý) | H02 | Đã có | Có căn cứ tài liệu |
| UC-CON-03 | FR-CON-03 | CON | So sánh phiên bản hợp đồng/phụ lục theo điều khoản | Phát hiện nội dung thêm/bỏ/đổi giữa các bản cam kết và tác động tới quyền lợi. | Người lao động | R01 (Xử lý) | HX04 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-CON-04 | FR-CON-04 | CON | So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng) | Giúp user hiểu điều kiện và điểm cần làm rõ trước khi ký. | Người lao động | R01 (Khởi tạo) | HX04 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-LOG-01 | FR-LOG-01 | LOG | Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến) | Lưu sự kiện lao động có nguồn và mức xác nhận để làm đầu vào đối chiếu lương. | Người lao động | R01 (Khởi tạo) | H08 | Đã có | Có căn cứ tài liệu |
| UC-LOG-02 | FR-LOG-02 | LOG | Đính kèm bằng chứng cho sự kiện giờ làm | Gắn ảnh bảng chấm công/tin nhắn quản lý làm căn cứ cho giờ làm. | Người lao động | R01 (Khởi tạo) | H08, H04 | Đã có | Có căn cứ tài liệu |
| UC-LOG-03 | FR-LOG-03 | LOG | Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo | Cho user thấy phân bố giờ làm và chênh với phiếu lương. | Người lao động | R01 (Theo dõi) | H08, H01 | Đã có | Có căn cứ tài liệu |
| UC-LOG-04 | FR-LOG-04 | LOG | Hiệu chỉnh sự kiện sau khi khóa kỳ | Sửa dữ liệu giờ làm mà không viết lại lịch sử. | Người lao động | R01 (Xử lý) | HX05 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-PAY-01 | FR-PAY-01 | PAY | Nhập phiếu lương và trích xuất thành phần | Đưa phiếu lương vào hệ thống dưới dạng các thành phần có thể đối chiếu. | Người lao động | R01 (Khởi tạo) | H03 | Đã có | Có căn cứ tài liệu |
| UC-PAY-02 | FR-PAY-02 | PAY | Đối chiếu bốn nguồn theo kỳ lương | Phát hiện chênh lệch có căn cứ giữa hợp đồng, giờ làm, phiếu lương, tiền thực nhận. | Người lao động | R01 (Xử lý) | H03, H01 | Đã có | Có căn cứ tài liệu |
| UC-PAY-03 | FR-PAY-03 | PAY | Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu | Chuyển chênh lệch thành hành động an toàn, không kết luận vi phạm. | Người lao động | R01 (Khởi tạo) | H03 | Đã có | Có căn cứ tài liệu |
| UC-PAY-04 | FR-PAY-04 | PAY | Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi | Bảo đảm kết quả tái lập được và lịch sử không bị viết lại. | Hệ thống / User | R01 (Xử lý) | Chưa có | Thiếu | Suy luận hợp lý |
| UC-GRD-01 | FR-GRD-01 | GRD | Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?') | Cho phép user và chuyên viên kiểm tra lại mọi nhận định. | Người lao động / Chuyên viên | R01 (Theo dõi), R02 (Kiểm tra), R03 (Kiểm tra) | H03, H07, H21 | Thiếu | Suy luận hợp lý |
| UC-EVI-01 | FR-EVI-01 | EVI | Thêm chứng cứ vào kho và ghi vào chuỗi mã băm | Lưu tài liệu/sự kiện có nguồn gốc kiểm chứng được. | Người lao động | R01 (Khởi tạo) | H04 | Đã có | Có căn cứ tài liệu |
| UC-EVI-02 | FR-EVI-02 | EVI | Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi | Chứng minh dữ liệu không bị thay đổi sau khi lập mốc. | Người lao động | R01 (Kiểm tra) | H04 | Đã có | Có căn cứ tài liệu |
| UC-EVI-03 | FR-EVI-03 | EVI | Lập và xuất Case Pack (gói chứng cứ có chọn lọc) | Chuẩn bị hồ sơ song ngữ có căn cứ để chia sẻ hoặc xuất, tiết lộ chọn lọc. | Người lao động | R01 (Khởi tạo) | H04 | Thiếu | Suy luận hợp lý |
| UC-EVI-04 | FR-EVI-04 | EVI | Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ) | Sửa sai sót mà vẫn giữ lịch sử nguyên vẹn. | Người lao động | R01 (Xử lý) | HX11 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-SHR-01 | FR-SHR-01 | SHR | Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE) | Gửi nội dung riêng ra khỏi thiết bị chỉ khi user đồng ý, người nhận được xác minh. | Người lao động | R01 (Khởi tạo), R02 (Theo dõi) | H07, H18, H04 | Thiếu | Suy luận hợp lý |
| UC-SHR-02 | FR-SHR-02 | SHR | Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra | Cho user kiểm soát quyền đã cấp. | Người lao động | R01 (Quản trị), R02 (Theo dõi) | H18 | Đã có | Có căn cứ tài liệu |
| UC-LEG-01 | FR-LEG-01 | LEG | Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm | Cho user biết quyền/nghĩa vụ nào có thể áp dụng cho mình, với điều kiện, ngoại lệ và nguồn. | Người lao động | R01 (Khởi tạo), R02 (Kiểm tra) | H06 | Đã có | Có căn cứ tài liệu |
| UC-LEG-02 | FR-LEG-02 | LEG | Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ | Bảo đảm user dùng gói tri thức đã ký, đúng phiên bản. | Hệ thống / User | R01 (Theo dõi) | H06 | Thiếu | Suy luận hợp lý |
| UC-LEG-03 | FR-LEG-03 | LEG | Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi | Cho user biết quyền/nghĩa vụ nào bị ảnh hưởng mà không viết lại lịch sử. | Người lao động | R01 (Theo dõi) | HX09 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-AGT-01 | FR-AGT-01 | AGT | Hỏi đáp có kiểm chứng với Rights Agent | Hỗ trợ user hiểu hợp đồng, lương, quyền bằng câu trả lời có nguồn và biết lúc nào phải dừng. | Người lao động | R01 (Khởi tạo) | H07, HX07 (bổ sung) | Đã có | Có căn cứ tài liệu |
| UC-AGT-02 | FR-AGT-02 | AGT | Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động | Giúp user chuẩn bị yêu cầu giải trình, thư liên hệ mà vẫn kiểm soát. | Người lao động | R01 (Khởi tạo) | H07, H03 | Đã có | Có căn cứ tài liệu |
| UC-AGT-03 | FR-AGT-03 | AGT | Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn | Ưu tiên an toàn của user, không thúc đẩy đối đầu. | Người lao động | R01 (Khởi tạo) | HX08 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-SUP-01 | FR-SUP-01 | SUP | Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ | Chuyển hồ sơ cần hỗ trợ tới tổ chức có kiểm soát. | Người lao động | R01 (Khởi tạo), R02 (Theo dõi) | H07, HX06 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-SUP-02 | FR-SUP-02 | SUP | Theo dõi ca và trả lời yêu cầu bổ sung/giải thích | Giúp user theo dõi tiến độ và phản hồi chuyên viên. | Người lao động | R01 (Xử lý), R02 (Phối hợp) | H17, HX06 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-SUP-03 | FR-SUP-03 | SUP | Tiếp nhận ca và phân loại hàng đợi | Chuyên viên nhận ca đúng phạm vi. | Chuyên viên | R02 (Tiếp nhận/Giám sát) | H13, H17 | Đã có | Có căn cứ tài liệu |
| UC-SUP-04 | FR-SUP-04 | SUP | Phân công, đặt ưu tiên và chuyển ca | Phân bổ ca hợp lý. | Quản lý ca | R02 (Phối hợp/Xử lý) | HX15 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-SUP-05 | FR-SUP-05 | SUP | Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm | Cho chuyên viên đọc đúng phạm vi và xác minh tính toàn vẹn. | Chuyên viên | R02 (Xử lý) | H13 | Đã có | Có căn cứ tài liệu |
| UC-SUP-06 | FR-SUP-06 | SUP | Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant | Giúp chuyên viên xác định nội dung cần làm rõ. | Chuyên viên | R02 (Xử lý) | H13, H21 | Đã có | Có căn cứ tài liệu |
| UC-SUP-07 | FR-SUP-07 | SUP | Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng | Giao tiếp an toàn, dễ hiểu. | Chuyên viên | R02 (Xử lý/Giám sát) | H17 | Đã có | Có căn cứ tài liệu |
| UC-SUP-08 | FR-SUP-08 | SUP | Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói | Chuẩn hóa căn cứ có thể tái kiểm. | Chuyên viên | R02 (Kiểm tra) | H21 | Đã có | Có căn cứ tài liệu |
| UC-SUP-09 | FR-SUP-09 | SUP | Rà soát lịch chuyển tiếp và phản ví dụ | Giúp chuyên viên kiểm tra các kịch bản RCN. | Chuyên viên | R02 (Kiểm tra) | H24 | Đã có | Có căn cứ tài liệu |
| UC-SUP-10 | FR-SUP-10 | SUP | Tra cứu luật theo phạm vi và Kho phản ví dụ | Hỗ trợ nghiên cứu pháp lý trong phạm vi chuyên môn. | Chuyên viên | R02 (Xử lý) | H13 | Thiếu | Suy luận hợp lý |
| UC-SUP-11 | FR-SUP-11 | SUP | Chuyển ca cho chuyên gia pháp lý và nhận ý kiến | Nhiệm vụ cần tư cách hành nghề được xử lý đúng người. | Chuyên viên / Chuyên gia | R02 (Khởi tạo/Giám sát/Xử lý) | HX16 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-SUP-12 | FR-SUP-12 | SUP | Đóng/mở lại ca và báo cáo ca | Kết thúc ca có kiểm soát. | Chuyên viên / Quản lý | R02 (Xử lý/Phê duyệt) | H21, HX18 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-SUP-13 | FR-SUP-13 | SUP | Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức | Giám sát hiệu quả mà không lộ cá nhân. | Quản lý | R02 (Quản trị) | H13, HX19 (bổ sung) | Đề xuất | Đã chốt theo ý tưởng |
| UC-SUP-14 | FR-SUP-14 | SUP | Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ | Cho người lao động biết nên liên hệ ai, bằng ngôn ngữ nào và vào giờ nào trước hoặc song song với việc gửi yêu cầu hỗ trợ. | Người lao động | R01 (Theo dõi), R02 (Theo dõi) | HX07 (bổ sung) | Đề xuất | Đã chốt theo ý tưởng |
| UC-TWN-01 | FR-TWN-01 | TWN | Mô phỏng kịch bản thu nhập – chi phí | Cho user hiểu tài chính tương lai dưới các giả định. | Người lao động | R01 (Khởi tạo) | H05 | Đã có | Có căn cứ tài liệu |
| UC-TWN-02 | FR-TWN-02 | TWN | So sánh lời đề nghị việc làm nhiều quốc gia | Hỗ trợ lựa chọn việc làm. | Người lao động | R01 (Khởi tạo) | HX10 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-CST-01 | FR-CST-01 | CST | Ghi nhận và phân loại chi phí di cư | Theo dõi tổng chi phí thực tế và chứng từ. | Người lao động | R01 (Khởi tạo) | H09 | Đã có | Có căn cứ tài liệu |
| UC-CST-02 | FR-CST-02 | CST | Đối chiếu khoản phí với hợp đồng và quy tắc hành lang | Phát hiện khoản cần làm rõ. | Người lao động | R01 (Xử lý) | H09 | Đã có | Có căn cứ tài liệu |
| UC-DBT-01 | FR-DBT-01 | DBT | Quản lý sổ khoản vay và lịch trả nợ | Theo dõi dư nợ và kỳ trả. | Người lao động | R01 (Khởi tạo) | H10 | Đã có | Có căn cứ tài liệu |
| UC-DBT-02 | FR-DBT-02 | DBT | Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu | Phân bổ tiền gửi về theo mục tiêu. | Người lao động | R01 (Khởi tạo) | H10 | Đã có | Có căn cứ tài liệu |
| UC-DBT-03 | FR-DBT-03 | DBT | Kiểm tra chịu áp lực kế hoạch trả nợ | Biết kế hoạch còn khả thi khi thu nhập giảm. | Người lao động | R01 (Xử lý) | H10, H05 | Thiếu | Suy luận hợp lý |
| UC-DBT-04 | FR-DBT-04 | DBT | Mời người thân và cấp quyền xem theo từng mục | Chia sẻ tài chính có giới hạn. | Người lao động | R01 (Khởi tạo/Phối hợp) | H16 | Đã có | Có căn cứ tài liệu |
| UC-DBT-05 | FR-DBT-05 | DBT | Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập | Kiểm soát quyền người thân. | Người lao động | R01 (Quản trị/Phối hợp) | H16 | Đã có | Có căn cứ tài liệu |
| UC-DBT-06 | FR-DBT-06 | DBT | Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ | Cho người thân xem đúng phạm vi. | Người thân | R01 (Xử lý) | HX12 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-RAD-01 | FR-RAD-01 | RAD | Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý) | Cho user toàn quyền quyết định có đóng góp tín hiệu lương tập thể hay không. | Người lao động | R01 (Khởi tạo) | H11 | Đã có | Có căn cứ tài liệu |
| UC-RAD-02 | FR-RAD-02 | RAD | Gửi báo cáo ẩn danh qua Cổng gửi ra | Chuyển kết quả cá nhân thành báo cáo đã nhiễu một cách an toàn. | Hệ thống (thay mặt User) | R01 (Theo dõi) | H11, H18 | Đã có | Có căn cứ tài liệu |
| UC-RAD-03 | FR-RAD-03 | RAD | Xem tín hiệu tập thể đã qua chính sách công bố | Cung cấp tham chiếu thống kê mà không truy ngược cá nhân. | User / Chuyên viên | R01 (Theo dõi), R02 (Theo dõi) | H12, HX17 (bổ sung) | Đã có | Có căn cứ tài liệu |
| UC-RAD-04 | FR-RAD-04 | RAD | Quản trị chính sách Wage Radar | Đặt giới hạn công bố an toàn. | Security & Audit Admin | R03 (Theo dõi/Quản trị) | HX24 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-RAD-05 | FR-RAD-05 | RAD | Tổng hợp và công bố tín hiệu theo ngưỡng | Chỉ công bố ô đủ điều kiện. | Hệ thống | R03 (Theo dõi) | H12 | Thiếu | Suy luận hợp lý |
| UC-SEC-01 | FR-SEC-01 | SEC | Thiết lập khóa ứng dụng, khóa truy cập và thiết bị | Bảo vệ dữ liệu cục bộ. | Người lao động | R01 (Khởi tạo) | H18, HX13 (bổ sung) | Đã có | Có căn cứ tài liệu |
| UC-SEC-02 | FR-SEC-02 | SEC | Tạo, lưu và kiểm tra cụm khôi phục | Cho phép khôi phục dữ liệu mã hóa mà không có ký quỹ khóa. | Người lao động | R01 (Khởi tạo) | H18 | Đã có | Có căn cứ tài liệu |
| UC-SEC-03 | FR-SEC-03 | SEC | Quản lý quyền riêng tư và đồng ý | Điều chỉnh các đồng ý. | Người lao động | R01 (Quản trị) | H18, HX13 (bổ sung) | Đã có | Có căn cứ tài liệu |
| UC-SEC-04 | FR-SEC-04 | SEC | Xuất toàn bộ dữ liệu và xóa dữ liệu | Quyền kiểm soát dữ liệu. | Người lao động | R01 (Quản trị) | H18 | Đã có | Có căn cứ tài liệu |
| UC-ERR-01 | FR-ERR-01 | ERR | Dựng lại quyền lợi (Rights Reconstruction) | Tách chênh lệch quan sát khỏi khoảng quyền lợi và nêu rõ giả thuyết. | Người lao động | R01 (Xử lý), R02 (Kiểm tra) | H19 | Đề xuất | Đã chốt theo ý tưởng |
| UC-ERR-02 | FR-ERR-02 | ERR | Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau | Giảm bất định bằng ít việc nhất. | Người lao động | R01 (Xử lý) | H20 | Đề xuất | Đã chốt theo ý tưởng |
| UC-RCN-01 | FR-RCN-01 | RCN | Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator) | Kiểm tra kế hoạch có thỏa mọi ràng buộc thời hạn/tư cách/hợp đồng. | Người lao động | R01 (Khởi tạo), R02 (Kiểm tra) | H23 | Đề xuất | Đã chốt theo ý tưởng |
| UC-RCN-02 | FR-RCN-02 | RCN | Xem lịch thử, phản ví dụ và việc cần làm | Giúp chuẩn bị theo mốc. | Người lao động | R01 (Theo dõi) | H23 | Đề xuất | Đã chốt theo ý tưởng |
| UC-KNW-01 | FR-KNW-01 | KNW | Quản lý nguồn luật và dữ liệu Global | Cung cấp danh mục nền cho Law Pack. | Knowledge Editor | R03 (Xử lý/Theo dõi) | HX23 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-KNW-02 | FR-KNW-02 | KNW | Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian) | Biến luật thành quy tắc có phiên bản. | Knowledge Editor | R03 (Xử lý) | H14 | Đã có | Có căn cứ tài liệu |
| UC-KNW-03 | FR-KNW-03 | KNW | Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt | Bảo đảm quy tắc đúng. | Knowledge Editor | R03 (Kiểm tra/Phối hợp) | H14 | Đã có | Có căn cứ tài liệu |
| UC-KNW-04 | FR-KNW-04 | KNW | Rà soát và phê duyệt/trả lại (hai người duyệt) | Kiểm soát chất lượng. | Knowledge Reviewer | R03 (Phối hợp/Phê duyệt/Theo dõi) | H14, H22 | Đã có | Có căn cứ tài liệu |
| UC-KNW-05 | FR-KNW-05 | KNW | Ký và phát hành Law Pack | Phân phối tri thức an toàn. | Knowledge Publisher | R03 (Phê duyệt) | H14 | Đã có | Có căn cứ tài liệu |
| UC-IMP-01 | FR-IMP-01 | IMP | So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp | Biết tác động của thay đổi quy tắc. | Knowledge Editor | R03 (Xử lý/Kiểm tra/Phối hợp) | H22 | Đã có | Có căn cứ tài liệu |
| UC-IMP-02 | FR-IMP-02 | IMP | Xem phản ví dụ và quyết định phát hành | Ra quyết định dựa trên tác động. | Knowledge Editor/Reviewer | R03 (Xử lý/Phê duyệt) | H22 | Đã có | Có căn cứ tài liệu |
| UC-AIS-01 | FR-AIS-01 | AIS | Giám sát chất lượng AI và GuardProof | Theo dõi chất lượng bằng số liệu tổng hợp. | AI Studio Admin | R03 (Theo dõi) | H15 | Đã có | Có căn cứ tài liệu |
| UC-AIS-02 | FR-AIS-02 | AIS | Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ | Kiểm soát việc dùng LLM. | AI Studio Admin | R03 (Quản trị) | H15 | Đã có | Có căn cứ tài liệu |
| UC-AIS-03 | FR-AIS-03 | AIS | Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp | Kiểm thử an toàn. | AI Studio Admin | R03 (Xử lý) | H15 | Thiếu | Suy luận hợp lý |
| UC-ADM-01 | FR-ADM-01 | ADM | Xem dashboard hệ thống và giám sát vận hành | Nắm tình trạng hệ thống. | Admin Hệ thống | R03 (Theo dõi) | H15 | Thiếu | Suy luận hợp lý |
| UC-ADM-02 | FR-ADM-02 | ADM | Quản lý tài khoản người dùng và tổ chức | Duy trì danh mục. | Admin Hệ thống | R02 (Phối hợp), R03 (Quản trị) | HX21 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-ADM-03 | FR-ADM-03 | ADM | Đăng ký tổ chức và xác minh chuyên viên | Đảm bảo chỉ người đủ điều kiện có quyền. | Admin Hệ thống | R02 (Khởi tạo), R03 (Phê duyệt) | HX14 (bổ sung), HX21 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-ADM-04 | FR-ADM-04 | ADM | Phân quyền role và permission | Kiểm soát quyền. | Admin Hệ thống | R03 (Quản trị/Phê duyệt) | HX22 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-ADM-05 | FR-ADM-05 | ADM | Cấu hình chức năng, gói dịch vụ và thông báo hệ thống | Điều chỉnh sản phẩm. | Admin Hệ thống | R03 (Quản trị) | HX26 (bổ sung) | Đề xuất | Đã chốt theo ý tưởng |
| UC-ADM-06 | FR-ADM-06 | ADM | Theo dõi hàng đợi và xử lý sự cố vận hành | Duy trì dịch vụ. | Admin Hệ thống | R03 (Xử lý) | HX27 (bổ sung) | Đề xuất | Đã chốt theo ý tưởng |
| UC-ADM-07 | FR-ADM-07 | ADM | Quản lý danh bạ kênh hỗ trợ và tổ chức đã xác minh | Cung cấp kênh an toàn cho Rights Agent. | Admin Hệ thống | R03 (Quản trị) | HX07 (bổ sung), HX29 (bổ sung) | Đề xuất | Đã chốt theo ý tưởng |
| UC-AUD-01 | FR-AUD-01 | AUD | Xem và điều tra nhật ký kiểm toán | Phát hiện truy cập bất thường. | Security & Audit Admin | R03 (Theo dõi/Kiểm tra) | Chưa có | Thiếu | Suy luận hợp lý |
| UC-AUD-02 | FR-AUD-02 | AUD | Quản lý chính sách đồng ý và bảo mật | Duy trì chính sách. | Security & Audit Admin | R03 (Quản trị) | HX25 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-AUD-03 | FR-AUD-03 | AUD | Quản lý khóa ký và hạn metadata | Bảo vệ chuỗi cung ứng gói luật. | Security & Audit Admin | R03 (Phối hợp/Quản trị) | H14, HX30 (bổ sung) | Thiếu | Suy luận hợp lý |
| UC-AUD-04 | FR-AUD-04 | AUD | Xử lý sự cố bảo mật | Ứng phó sự cố. | Security & Audit Admin | R03 (Xử lý) | HX28 (bổ sung) | Đề xuất | Đã chốt theo ý tưởng |

## 9. Business Rules (BR)

**9.1 Luật xác thực/ràng buộc theo trường dữ liệu** (từ `04_Danh_muc_Data`, cột "Quy tắc kiểm tra"). Loại nguồn lấy từ cột "Nguồn căn cứ" của từ điển dữ liệu.

| Mã BR | Phân hệ | Trường | Tên trường | Quy tắc | Độ nhạy cảm | Nguồn căn cứ | UC áp dụng |
|---|---|---|---|---|---|---|---|
| BR-AUT-01 | AUT | F-AUT-001 | Tên hiển thị | 1–100 ký tự; không bắt buộc là tên thật. | TB | Mockup | UC-AUT-01, UC-AUT-02, UC-AUT-04 |
| BR-AUT-02 | AUT | F-AUT-002 | Ngôn ngữ giao diện | Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack). | Thấp | Báo cáo | UC-AUT-01, UC-AUT-04 |
| BR-AUT-03 | AUT | F-AUT-003 | Quốc gia xuất phát | Thuộc danh mục quốc gia (Global master data). User được phép bỏ qua. | TB | Báo cáo | UC-AUT-01, UC-SUP-14 |
| BR-AUT-04 | AUT | F-AUT-004 | Quốc gia nơi làm việc | Thuộc danh mục quốc gia; quyết định Law Pack áp dụng. | TB | Báo cáo | UC-AUT-01, UC-AUT-03, UC-SUP-14 |
| BR-AUT-05 | AUT | F-AUT-005 | Vùng/tỉnh/bang nơi làm việc | Thuộc danh mục vùng của quốc gia đã chọn. | TB | Báo cáo | UC-AUT-01, UC-AUT-03 |
| BR-AUT-06 | AUT | F-AUT-006 | Ngành/nhóm việc làm | Thuộc danh mục ngành (Industry Pack). | TB | Báo cáo | UC-AUT-01, UC-AUT-03 |
| BR-AUT-07 | AUT | F-AUT-007 | Tình trạng lưu trú/giấy phép lao động | Thuộc danh mục tư cách của quốc gia; không bắt buộc, user có quyền bỏ qua. | Cao | Báo cáo | UC-AUT-01, UC-AUT-03 |
| BR-AUT-08 | AUT | F-AUT-008 | Hạn hiệu lực giấy phép | Định dạng ngày ISO; không nhỏ hơn ngày bắt đầu hiệu lực (nếu có). | Cao | Đề xuất | UC-AUT-03 |
| BR-AUT-09 | AUT | F-AUT-009 | Đơn vị tiền quê nhà | Mã ISO 4217. | Thấp | Mockup | UC-AUT-01 |
| BR-AUT-10 | AUT | F-AUT-010 | Đơn vị tiền nơi làm việc | Mã ISO 4217. | Thấp | Mockup | UC-AUT-01 |
| BR-AUT-11 | AUT | F-AUT-011 | Ngày hiệu lực bối cảnh | Không được trùng khoảng với bản ghi bối cảnh khác của cùng người; lưu lịch sử, không ghi đè. | TB | Báo cáo | UC-AUT-03 |
| BR-AUT-12 | AUT | F-AUT-012 | Giai đoạn hành trình | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. | Thấp | Mockup | UC-AUT-01, UC-AUT-03, UC-DSH-01 |
| BR-AUT-13 | AUT | F-AUT-013 | Phương thức xác thực | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). | Cao | Báo cáo | UC-AUT-02, UC-SEC-01 |
| BR-AUT-14 | AUT | F-AUT-014 | Mã tổ chức của tài khoản | Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh. | TB | Đề xuất | UC-AUT-02 |
| BR-DSH-01 | DSH | F-DSH-001 | Loại thông báo | Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống. | Thấp | Đề xuất | UC-DSH-02 |
| BR-DSH-02 | DSH | F-DSH-002 | Lý do hiển thị | Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội. | TB | Báo cáo | UC-DSH-02 |
| BR-DSH-03 | DSH | F-DSH-003 | Trạng thái thông báo | Mới / Đã đọc / Đã xử lý / Đã bỏ qua. | Thấp | Đề xuất | UC-DSH-02 |
| BR-DSH-04 | DSH | F-DSH-004 | Tên việc cần làm | Tối đa 200 ký tự; sinh từ kết quả kiểm tra hoặc do user thêm. | TB | Mockup | UC-DSH-01 |
| BR-DSH-05 | DSH | F-DSH-005 | Hạn việc | Không nhỏ hơn ngày tạo. | Thấp | Đề xuất | UC-DSH-01 |
| BR-DSH-06 | DSH | F-DSH-006 | Tiến độ hồ sơ | Dạng x/y mục; chỉ đọc, hệ thống tính. | Thấp | Mockup | UC-DSH-01 |
| BR-CON-01 | CON | F-CON-001 | Mã hợp đồng | Hệ thống sinh, duy nhất, bất biến. | Thấp | Đề xuất | UC-CON-01 |
| BR-CON-02 | CON | F-CON-002 | Tệp hợp đồng (ảnh/PDF) | PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên. | Cao | Báo cáo | UC-CON-01, UC-CON-04 |
| BR-CON-03 | CON | F-CON-003 | Số phiên bản hợp đồng/phụ lục | Tăng dần theo từng hợp đồng; không ghi đè bản cũ. | TB | Báo cáo | UC-CON-01, UC-CON-03 |
| BR-CON-04 | CON | F-CON-004 | Bên ký (bên sử dụng lao động) | Trích xuất có nguồn; user xác nhận. | Cao | Báo cáo | UC-CON-01 |
| BR-CON-05 | CON | F-CON-005 | Thời hạn hợp đồng | Có đơn vị (tháng/năm) hoặc ngày bắt đầu–kết thúc; user xác nhận. | TB | Báo cáo | UC-CON-01 |
| BR-CON-06 | CON | F-CON-006 | Đơn vị lương và mức lương | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. | Cao | Báo cáo | UC-CON-01, UC-CON-02, UC-CON-04, UC-TWN-02 |
| BR-CON-07 | CON | F-CON-007 | Điều khoản tăng ca (giờ tối đa, hệ số) | Trích xuất có nguồn; hệ số là số thập phân > 0. | TB | Báo cáo | UC-CON-01, UC-CON-02 |
| BR-CON-08 | CON | F-CON-008 | Kỳ chốt công & ngày trả lương | Chốt ngày (1–31) và ngày trả; kỳ lương dùng khoảng nửa mở. | TB | Báo cáo | UC-CON-01 |
| BR-CON-09 | CON | F-CON-009 | Điều khoản khấu trừ | Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền. | TB | Báo cáo | UC-CON-01, UC-CON-02 |
| BR-CON-10 | CON | F-CON-010 | Điều khoản nghỉ phép | Số ngày/năm. | Thấp | Báo cáo | UC-CON-01 |
| BR-CON-11 | CON | F-CON-011 | Điều khoản chấm dứt/thông báo trước | Số ngày báo trước. | TB | Báo cáo | UC-CON-01 |
| BR-CON-12 | CON | F-CON-012 | Điều khoản phí/giữ giấy tờ | Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát. | Cao | Báo cáo | UC-CON-01, UC-CON-04 |
| BR-CON-13 | CON | F-CON-013 | Nguồn điều khoản (trang, dòng) | Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. | Thấp | Mockup | UC-CON-01, UC-CON-02, UC-CON-03 |
| BR-CON-14 | CON | F-CON-014 | Trạng thái xác nhận điều khoản | Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính. | Thấp | Mockup | UC-CON-01, UC-CON-02 |
| BR-CON-15 | CON | F-CON-015 | Loại thay đổi giữa hai phiên bản | Thêm / Bỏ / Thay đổi / Chưa ghép được. | Thấp | Báo cáo | UC-CON-03 |
| BR-CON-16 | CON | F-CON-016 | Bản dịch song ngữ | Chỉ hỗ trợ; luôn hiển thị đoạn gốc; bản dịch chưa được chuyên gia xác nhận phải gắn nhãn. | TB | Báo cáo | UC-CON-02 |
| BR-LOG-01 | LOG | F-LOG-001 | Mã sự kiện làm việc | Hệ thống sinh; duy nhất. | Thấp | Đề xuất | UC-LOG-01 |
| BR-LOG-02 | LOG | F-LOG-002 | Loại sự kiện | Ca làm / Giờ nghỉ / Làm thêm / Nghỉ phép / Sự kiện khác. | Thấp | Báo cáo | UC-LOG-01 |
| BR-LOG-03 | LOG | F-LOG-003 | Thời điểm bắt đầu | ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm. | TB | Mockup | UC-LOG-01, UC-LOG-04 |
| BR-LOG-04 | LOG | F-LOG-004 | Thời điểm kết thúc | Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý. | TB | Mockup | UC-LOG-01, UC-LOG-04 |
| BR-LOG-05 | LOG | F-LOG-005 | Múi giờ IANA | Giá trị IANA hợp lệ (vd Asia/Tokyo). | Thấp | Báo cáo | UC-LOG-01 |
| BR-LOG-06 | LOG | F-LOG-006 | Thời lượng (giờ) | Hệ thống tính; chỉ đọc. | Thấp | Mockup | UC-LOG-01, UC-LOG-03 |
| BR-LOG-07 | LOG | F-LOG-007 | Mức nguồn | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. | TB | Báo cáo | UC-LOG-01, UC-LOG-02, UC-LOG-03 |
| BR-LOG-08 | LOG | F-LOG-008 | Bằng chứng đính kèm (ảnh bảng chấm công/tin nhắn) | Ảnh/văn bản; liên kết tới Evidence Vault. | Cao | Mockup | UC-LOG-02 |
| BR-LOG-09 | LOG | F-LOG-009 | Ghi chú sự kiện | Tối đa 500 ký tự. | TB | Đề xuất | UC-LOG-01 |
| BR-LOG-10 | LOG | F-LOG-010 | Ngày bắt đầu kỳ lương | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. | Thấp | Mockup | UC-DSH-01, UC-LOG-03, UC-PAY-02 |
| BR-LOG-11 | LOG | F-LOG-011 | Ngày kết thúc kỳ lương | Lớn hơn ngày bắt đầu. | Thấp | Mockup | UC-DSH-01, UC-LOG-03, UC-PAY-02 |
| BR-LOG-12 | LOG | F-LOG-012 | Trạng thái khóa kỳ | Mở / Đã khóa (snapshot) / Cần tính lại. | Thấp | Báo cáo | UC-LOG-04, UC-PAY-04 |
| BR-LOG-13 | LOG | F-LOG-013 | Lý do hiệu chỉnh | Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ. | TB | Báo cáo | UC-LOG-04, UC-EVI-04 |
| BR-PAY-01 | PAY | F-PAY-001 | Ảnh/PDF phiếu lương | JPG/PNG/PDF; xử lý trên máy. | Cao | Mockup | UC-PAY-01 |
| BR-PAY-02 | PAY | F-PAY-002 | Kỳ lương của phiếu | Khoảng nửa mở, ví dụ 21/10 → 20/11. | Thấp | Mockup | UC-PAY-01 |
| BR-PAY-03 | PAY | F-PAY-003 | Lương cơ bản | Số thập phân chính xác ≥ 0; có đơn vị tiền. | Cao | Mockup | UC-PAY-01 |
| BR-PAY-04 | PAY | F-PAY-004 | Tiền làm thêm | ≥ 0. | Cao | Mockup | UC-PAY-01 |
| BR-PAY-05 | PAY | F-PAY-005 | Phụ cấp | ≥ 0. | Cao | Báo cáo | UC-PAY-01 |
| BR-PAY-06 | PAY | F-PAY-006 | Thưởng | ≥ 0. | Cao | Báo cáo | UC-PAY-01 |
| BR-PAY-07 | PAY | F-PAY-007 | Thuế và bảo hiểm | ≥ 0. | Cao | Báo cáo | UC-PAY-01 |
| BR-PAY-08 | PAY | F-PAY-008 | Khoản khấu trừ | ≥ 0; ghi rõ loại khấu trừ. | Cao | Mockup | UC-PAY-01 |
| BR-PAY-09 | PAY | F-PAY-009 | Tổng lương gộp | Kiểm khép kín số học: gộp − khấu trừ = thực nhận ghi trên phiếu. | Cao | Mockup | UC-PAY-01 |
| BR-PAY-10 | PAY | F-PAY-010 | Thực nhận ghi trên phiếu | Số thập phân chính xác. | Cao | Mockup | UC-PAY-01 |
| BR-PAY-11 | PAY | F-PAY-011 | Số tiền thực nhận (đã nhận) | Hỗ trợ nhiều khoản thanh toán trong một kỳ; khoản chưa nhận không được coi là 0. | Cao | Mockup | UC-PAY-01 |
| BR-PAY-12 | PAY | F-PAY-012 | Ngày thanh toán | Ngày hợp lệ. | TB | Báo cáo | UC-PAY-01 |
| BR-PAY-13 | PAY | F-PAY-013 | Trạng thái hạng mục đối chiếu | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. | Thấp | Mockup | UC-DSH-01, UC-PAY-02, UC-PAY-03, UC-SUP-06 |
| BR-PAY-14 | PAY | F-PAY-014 | Chênh lệch quan sát | Hệ thống tính từ hai nguồn trên cùng cơ sở; không tự kết luận vi phạm. | Cao | Mockup | UC-PAY-02 |
| BR-PAY-15 | PAY | F-PAY-015 | Giả thuyết nguyên nhân | Chọn từ danh mục giả thuyết đã kiểm duyệt (kỳ chốt, ca qua ngày, hoàn ứng, nhiều đợt, lỗi nhận dạng...). | TB | Báo cáo | UC-PAY-02 |
| BR-PAY-16 | PAY | F-PAY-016 | Mã băm lần chạy đối chiếu | Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. | Thấp | Báo cáo | UC-PAY-02, UC-PAY-04 |
| BR-PAY-17 | PAY | F-PAY-017 | Nội dung câu hỏi nháp | Sinh từ mẫu đã duyệt, không buộc tội; user xem và sửa trước khi gửi. | TB | Mockup | UC-PAY-03, UC-AGT-02 |
| BR-GRD-01 | GRD | F-GRD-001 | Mã nhận định | Duy nhất. | Thấp | Báo cáo | UC-GRD-01 |
| BR-GRD-02 | GRD | F-GRD-002 | Trạng thái nhận định | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. | Thấp | Mockup | UC-PAY-04, UC-GRD-01, UC-LEG-03, UC-AGT-01, UC-SUP-06, UC-SUP-08 |
| BR-GRD-03 | GRD | F-GRD-003 | Tham chiếu chứng cứ | Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ. | Thấp | Báo cáo | UC-GRD-01 |
| BR-GRD-04 | GRD | F-GRD-004 | Quy tắc và phiên bản được dẫn | Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi. | Thấp | Báo cáo | UC-GRD-01 |
| BR-GRD-05 | GRD | F-GRD-005 | Mã băm dấu vết phép tính | Chạy lại từ snapshot phải ra cùng mã băm. | Thấp | Báo cáo | UC-GRD-01 |
| BR-GRD-06 | GRD | F-GRD-006 | Dữ liệu thiếu và giới hạn | Bắt buộc nêu trong câu hiển thị. | Thấp | Báo cáo | UC-GRD-01 |
| BR-EVI-01 | EVI | F-EVI-001 | Mã mục chứng cứ | Duy nhất. | Thấp | Đề xuất | UC-EVI-01 |
| BR-EVI-02 | EVI | F-EVI-002 | Loại chứng cứ | Hợp đồng / Phiếu lương / Bảng chấm công / Tin nhắn / Biên lai / Khác. | Thấp | Mockup | UC-EVI-01 |
| BR-EVI-03 | EVI | F-EVI-003 | Tệp chứng cứ | Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. | Cao | Báo cáo | UC-LOG-02, UC-EVI-01, UC-EVI-04 |
| BR-EVI-04 | EVI | F-EVI-004 | Ngày của chứng cứ | Ngày hợp lệ. | TB | Mockup | UC-EVI-01 |
| BR-EVI-05 | EVI | F-EVI-005 | Mã băm nội dung | Hệ thống sinh sau khi chuẩn hóa nội dung. | Thấp | Mockup | UC-LOG-02, UC-EVI-01, UC-EVI-02 |
| BR-EVI-06 | EVI | F-EVI-006 | Vị trí trong chuỗi | Tăng dần; sửa một mục làm đứt chuỗi. | Thấp | Mockup | UC-DSH-01, UC-EVI-01, UC-EVI-02 |
| BR-EVI-07 | EVI | F-EVI-007 | Chữ ký điểm kiểm | Ký bằng khóa ký thiết bị. | Thấp | Báo cáo | UC-EVI-01, UC-EVI-02, UC-SUP-08 |
| BR-EVI-08 | EVI | F-EVI-008 | Dấu thời gian ngoài (tùy chọn) | Mặc định tắt; khi bật chỉ gửi mã băm. | Thấp | Mockup | UC-EVI-02 |
| BR-EVI-09 | EVI | F-EVI-009 | Mục được đính chính | Bắt buộc với bản đính chính; bản đính chính là bản ghi mới. | Thấp | Báo cáo | UC-EVI-04 |
| BR-EVI-10 | EVI | F-EVI-010 | Mã Case Pack | Duy nhất. | Thấp | Đề xuất | UC-EVI-03 |
| BR-EVI-11 | EVI | F-EVI-011 | Mục được chọn vào gói | Chỉ gồm mục user bật; phần còn lại giữ kín bằng cam kết theo trường. | Cao | Mockup | UC-EVI-03 |
| BR-EVI-12 | EVI | F-EVI-012 | Cam kết mã băm theo trường | Bản che chỉ tiết lộ trường được chọn. | Thấp | Mockup | UC-EVI-03, UC-SUP-05 |
| BR-EVI-13 | EVI | F-EVI-013 | Ngôn ngữ Case Pack | Ngôn ngữ user + ngôn ngữ nơi làm việc; bản dịch chưa xác nhận phải gắn nhãn. | Thấp | Báo cáo | UC-EVI-03 |
| BR-SHR-01 | SHR | F-SHR-001 | Mã grant | Duy nhất. | Thấp | Đề xuất | UC-SHR-01, UC-SUP-01 |
| BR-SHR-02 | SHR | F-SHR-002 | Người nhận (chuyên viên/tổ chức/người thân) | Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh. | TB | Báo cáo | UC-SHR-01 |
| BR-SHR-03 | SHR | F-SHR-003 | Mục đích chia sẻ | Bắt buộc; hiển thị cho người nhận. | TB | Báo cáo | UC-SHR-01 |
| BR-SHR-04 | SHR | F-SHR-004 | Hạn truy cập | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. | Thấp | Mockup | UC-SHR-01, UC-SHR-02, UC-DBT-06 |
| BR-SHR-05 | SHR | F-SHR-005 | Phạm vi chia sẻ (danh sách trường) | Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. | Cao | Báo cáo | UC-SHR-01, UC-SUP-05 |
| BR-SHR-06 | SHR | F-SHR-006 | Trạng thái grant | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. | Thấp | Mockup | UC-SHR-01, UC-SHR-02, UC-DBT-04, UC-DBT-05 |
| BR-SHR-07 | SHR | F-SHR-007 | Mã so khớp khóa người nhận | Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ. | Thấp | Báo cáo | UC-SHR-01 |
| BR-SHR-08 | SHR | F-SHR-008 | Kết quả gửi | Đã gửi / Đã thu hồi / Bạn đã hủy. | Thấp | Mockup | UC-SHR-02, UC-RAD-02 |
| BR-LEG-01 | LEG | F-LEG-001 | Câu hỏi tra cứu | Văn bản tự do; không gửi ra ngoài thiết bị. | TB | Mockup | UC-LEG-01, UC-SUP-10 |
| BR-LEG-02 | LEG | F-LEG-002 | Thời điểm phát sinh sự kiện | Dùng để chọn phiên bản quy tắc theo hai trục thời gian. | TB | Báo cáo | UC-LEG-01 |
| BR-LEG-03 | LEG | F-LEG-003 | Nhãn pháp lý | Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ. | Thấp | Mockup | UC-LEG-01 |
| BR-LEG-04 | LEG | F-LEG-004 | Nguyên văn và nguồn chính thức | Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực. | Thấp | Báo cáo | UC-LEG-01, UC-SUP-10 |
| BR-LEG-05 | LEG | F-LEG-005 | Phiên bản Law Pack đã cài | Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. | Thấp | Mockup | UC-LEG-01, UC-LEG-02, UC-LEG-03 |
| BR-LEG-06 | LEG | F-LEG-006 | Trạng thái phạm vi gói | Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu. | Thấp | Báo cáo | UC-LEG-01, UC-LEG-02 |
| BR-AGT-01 | AGT | F-AGT-001 | Tin nhắn người dùng | Chỉ truy cập dữ liệu đã cấp quyền; chống chèn lệnh từ tài liệu. | TB | Mockup | UC-AGT-01 |
| BR-AGT-02 | AGT | F-AGT-002 | Chế độ trả lời | Bật: mô hình chỉ diễn đạt kết quả có cấu trúc; Từ chối khi thiếu nguồn; Chỉ dùng dữ liệu trên máy. | Thấp | Mockup | UC-AGT-01 |
| BR-AGT-03 | AGT | F-AGT-003 | Mệnh đề đã kiểm | Mỗi mệnh đề có trạng thái Đã kiểm hoặc Từ chối kết luận và liên kết căn cứ. | Thấp | Mockup | UC-AGT-01 |
| BR-AGT-04 | AGT | F-AGT-004 | Xác nhận hành động (gửi/chia sẻ/xóa) | Mỗi hành động cần thao tác xác nhận riêng. | Thấp | Báo cáo | UC-PAY-03, UC-AGT-02 |
| BR-AGT-05 | AGT | F-AGT-005 | Dấu hiệu ép buộc/đe dọa/trả đũa | Hệ thống đề xuất; user xác nhận; không tự gửi cảnh báo. | Cao | Báo cáo | UC-AGT-03 |
| BR-SUP-01 | SUP | F-SUP-001 | Mã ca | Dạng #nnnn, duy nhất. | Thấp | Mockup | UC-SUP-01, UC-SUP-03 |
| BR-SUP-02 | SUP | F-SUP-002 | Trạng thái ca | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. | Thấp | Mockup | UC-SUP-01, UC-SUP-02, UC-SUP-03, UC-SUP-04, UC-SUP-06, UC-SUP-07, UC-SUP-11, UC-SUP-12, UC-SUP-13 |
| BR-SUP-03 | SUP | F-SUP-003 | Mức ưu tiên | Cao / Trung bình / Thấp (đã chốt, xem DEC-38). | Thấp | Đề xuất | UC-SUP-04 |
| BR-SUP-04 | SUP | F-SUP-004 | Chuyên viên phụ trách | Thuộc cùng tổ chức, đã xác minh. | TB | Báo cáo | UC-SUP-03, UC-SUP-04 |
| BR-SUP-05 | SUP | F-SUP-005 | Quyền đọc đến | Bằng hạn grant; hết hạn thì chỉ còn metadata. | Thấp | Mockup | UC-SUP-03, UC-SUP-05 |
| BR-SUP-06 | SUP | F-SUP-006 | Nội dung phản hồi/yêu cầu bổ sung | Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ dễ hiểu. | TB | Mockup | UC-SUP-02, UC-SUP-07 |
| BR-SUP-07 | SUP | F-SUP-007 | Mẫu phản hồi | Chọn từ thư viện mẫu đã duyệt. | Thấp | Mockup | UC-SUP-07, UC-SUP-13 |
| BR-SUP-08 | SUP | F-SUP-008 | Chuyên gia nhận ca | Bắt buộc khi chuyển chuyên gia; có tư cách hành nghề đã xác minh. | TB | Báo cáo | UC-SUP-11 |
| BR-SUP-09 | SUP | F-SUP-009 | Lý do đóng ca | Bắt buộc khi đóng. | Thấp | Đề xuất | UC-SUP-08, UC-SUP-12 |
| BR-TWN-01 | TWN | F-TWN-001 | Loại kịch bản | Cơ sở / −10% / Mất làm thêm / Tùy chỉnh / Thuận lợi / Bất lợi. | Thấp | Mockup | UC-TWN-01 |
| BR-TWN-02 | TWN | F-TWN-002 | Thu nhập gộp kỳ | Lấy từ hợp đồng/kỳ đã đối chiếu hoặc user nhập; số thập phân chính xác. | Cao | Mockup | UC-TWN-01, UC-TWN-02 |
| BR-TWN-03 | TWN | F-TWN-003 | Chi phí cố định | ≥ 0. | Cao | Mockup | UC-TWN-01 |
| BR-TWN-04 | TWN | F-TWN-004 | Giờ làm thêm mỗi kỳ | ≥ 0. | Cao | Mockup | UC-TWN-01 |
| BR-TWN-05 | TWN | F-TWN-005 | Tỷ giá quy đổi | > 0; kèm ngày tỷ giá; hiện ví dụ 1 JPY = 170 VND do user/giả định. | Thấp | Mockup | UC-TWN-01 |
| BR-TWN-06 | TWN | F-TWN-006 | Ngày tỷ giá | Bắt buộc để hiển thị kết quả quy đổi. | Thấp | Báo cáo | UC-TWN-01 |
| BR-TWN-07 | TWN | F-TWN-007 | Lãi vay giả định | ≥ 0; nếu thiếu kết quả gắn nhãn ước tính không lãi. | TB | Báo cáo | UC-TWN-01 |
| BR-TWN-08 | TWN | F-TWN-008 | Tiền gửi về mỗi kỳ | ≥ 0. | Cao | Mockup | UC-TWN-01, UC-DBT-02 |
| BR-TWN-09 | TWN | F-TWN-009 | Tiền dư dự kiến | Hệ thống tính; chỉ đọc. | Cao | Mockup | UC-TWN-01, UC-DBT-03 |
| BR-TWN-10 | TWN | F-TWN-010 | Quốc gia của lời đề nghị việc làm | Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết. | TB | Báo cáo | UC-CON-04, UC-TWN-02 |
| BR-CST-01 | CST | F-CST-001 | Tên khoản chi | 1–200 ký tự. | TB | Mockup | UC-CST-01 |
| BR-CST-02 | CST | F-CST-002 | Nhóm chi phí | Phí đào tạo / Vé máy bay / Khám sức khỏe / Hồ sơ visa / Phí dịch vụ trung gian / Nhà ở sinh hoạt / Khác. | Thấp | Mockup | UC-CST-01 |
| BR-CST-03 | CST | F-CST-003 | Số tiền | > 0; số thập phân chính xác. | Cao | Mockup | UC-CST-01 |
| BR-CST-04 | CST | F-CST-004 | Đơn vị tiền | ISO 4217; không cộng hai loại tiền khi chưa có tỷ giá. | Thấp | Mockup | UC-CST-01 |
| BR-CST-05 | CST | F-CST-005 | Trạng thái khoản chi | Dự kiến / Đã trả / Hoàn lại. | Thấp | Báo cáo | UC-CST-01 |
| BR-CST-06 | CST | F-CST-006 | Người chịu phí | Người lao động / Bên sử dụng lao động / Trung gian / Chưa rõ. | TB | Báo cáo | UC-CST-01 |
| BR-CST-07 | CST | F-CST-007 | Biên lai/chứng từ | Ảnh/PDF; liên kết Evidence Vault. | Cao | Mockup | UC-CST-01, UC-CST-02 |
| BR-CST-08 | CST | F-CST-008 | Trạng thái đối chiếu quy tắc phí | Phù hợp / Cần rà soát / Chưa đủ dữ liệu pháp lý. | Thấp | Báo cáo | UC-CST-02 |
| BR-DBT-01 | DBT | F-DBT-001 | Dư nợ gốc | > 0. | Cao | Mockup | UC-DBT-01 |
| BR-DBT-02 | DBT | F-DBT-002 | Lãi suất | ≥ 0; nếu thiếu, ghi chú tính không lãi. | Cao | Báo cáo | UC-DBT-01 |
| BR-DBT-03 | DBT | F-DBT-003 | Số tiền mỗi kỳ trả | > 0. | Cao | Mockup | UC-DBT-01 |
| BR-DBT-04 | DBT | F-DBT-004 | Số kỳ còn lại | ≥ 1; lịch trả nợ được kiểm thử độc lập. | Cao | Mockup | UC-DBT-01 |
| BR-DBT-05 | DBT | F-DBT-005 | Bên cho vay/người thân | Tối đa 100 ký tự. | Cao | Mockup | UC-DBT-01 |
| BR-DBT-06 | DBT | F-DBT-006 | Mục tiêu gửi về/tích lũy | Ví dụ Tiền học cho con; Quỹ khẩn cấp. | Cao | Mockup | UC-DBT-02 |
| BR-DBT-07 | DBT | F-DBT-007 | Số tiền mục tiêu | > 0. | Cao | Mockup | UC-DBT-02 |
| BR-DBT-08 | DBT | F-DBT-008 | Số đã tích lũy | ≥ 0 và ≤ mục tiêu. | Cao | Mockup | UC-DBT-02 |
| BR-DBT-09 | DBT | F-DBT-009 | Người nhận tiền gửi về | Tối đa 100 ký tự; đối tượng người nhận tiền khác với người được cấp quyền xem (đã chốt, xem DEC-22). | Cao | Mockup | UC-DBT-02 |
| BR-DBT-10 | DBT | F-DBT-010 | Liên hệ mời người thân | Email/số điện thoại hoặc mã mời; có phương án không phụ thuộc email. | TB | Báo cáo | UC-DBT-04 |
| BR-DBT-11 | DBT | F-DBT-011 | Mục tài chính chia sẻ cho người thân | Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương, Nhật ký giờ làm. | Cao | Mockup | UC-DBT-04, UC-DBT-06 |
| BR-DBT-12 | DBT | F-DBT-012 | Thời hạn chia sẻ cho người thân | Mặc định 14 ngày; có thể gia hạn. | Thấp | Mockup | UC-DBT-04, UC-DBT-05 |
| BR-DBT-13 | DBT | F-DBT-013 | Khoảng thu nhập kiểm tra áp lực | Min ≤ Max; không gán xác suất. | Cao | Đề xuất | UC-DBT-03 |
| BR-RAD-01 | RAD | F-RAD-001 | Đồng ý tham gia Wage Radar | Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào. | Cao | Mockup | UC-RAD-01, UC-RAD-02 |
| BR-RAD-02 | RAD | F-RAD-002 | Chia sẻ mức lương theo giờ (nhiễu) | Làm nhiễu trên máy trước khi gửi. | Cao | Mockup | UC-RAD-01 |
| BR-RAD-03 | RAD | F-RAD-003 | Chia sẻ ngành và vùng | Chỉ mã vùng và ngành, không tên công ty. | Cao | Mockup | UC-RAD-01 |
| BR-RAD-04 | RAD | F-RAD-004 | Chia sẻ số giờ làm thêm | Mặc định tắt. | Cao | Mockup | UC-RAD-01 |
| BR-RAD-05 | RAD | F-RAD-005 | Chia sẻ loại hợp đồng | Chỉ nhóm hợp đồng. | Cao | Mockup | UC-RAD-01 |
| BR-RAD-06 | RAD | F-RAD-006 | Chia sẻ mức thưởng | Mặc định tắt. | Cao | Mockup | UC-RAD-01 |
| BR-RAD-07 | RAD | F-RAD-007 | Chia sẻ thời gian làm việc | Chỉ khoảng. | Cao | Mockup | UC-RAD-01 |
| BR-RAD-08 | RAD | F-RAD-008 | Chế độ Radar | A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). | Thấp | Mockup | UC-RAD-01, UC-RAD-02, UC-RAD-04 |
| BR-RAD-09 | RAD | F-RAD-009 | Ngưỡng nhóm tối thiểu k | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. | Thấp | Mockup | UC-RAD-01, UC-RAD-03, UC-RAD-04, UC-RAD-05 |
| BR-RAD-10 | RAD | F-RAD-010 | Ngân sách riêng tư ε | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). | Thấp | Mockup | UC-RAD-01, UC-RAD-02, UC-RAD-04, UC-RAD-05 |
| BR-RAD-11 | RAD | F-RAD-011 | Trạng thái ô tổng hợp | Hiển thị / Ẩn – dưới ngưỡng. | Thấp | Mockup | UC-RAD-03, UC-RAD-05 |
| BR-RAD-12 | RAD | F-RAD-012 | Thời hạn lưu báo cáo | Ngày; theo chính sách Radar. | Thấp | Báo cáo | UC-RAD-02, UC-RAD-04 |
| BR-SEC-01 | SEC | F-SEC-001 | Khóa ứng dụng | Sinh trắc/PIN/passkey; bật mặc định khi có dữ liệu nhạy cảm. | Cao | Báo cáo | UC-SEC-01 |
| BR-SEC-02 | SEC | F-SEC-002 | Cụm khôi phục | Hiển thị một lần; user tự lưu; mất cả thiết bị và cụm thì không khôi phục được (AD-6). | Cao | Báo cáo | UC-SEC-02 |
| BR-SEC-03 | SEC | F-SEC-003 | Thiết bị tin cậy | Danh sách thiết bị; có thể thêm thiết bị dự phòng. | TB | Mockup | UC-SEC-01, UC-SEC-02 |
| BR-SEC-04 | SEC | F-SEC-004 | Cài đặt Radar | Đồng bộ với đồng ý Radar. | Cao | Mockup | UC-SEC-03 |
| BR-SEC-05 | SEC | F-SEC-005 | Cho phép chia sẻ cho chuyên viên | Bật/tắt chung; mỗi lần chia sẻ vẫn cần xác nhận. | Cao | Mockup | UC-SEC-03 |
| BR-SEC-06 | SEC | F-SEC-006 | Gửi báo cáo ẩn danh để cải thiện | Mặc định tắt; nội dung dữ liệu chưa được mô tả trong báo cáo (đã chốt, xem DEC-25). | Cao | Mockup | UC-SEC-03 |
| BR-SEC-07 | SEC | F-SEC-007 | Phạm vi xuất dữ liệu | Toàn bộ / Theo module. | Cao | Mockup | UC-SEC-04 |
| BR-SEC-08 | SEC | F-SEC-008 | Xác nhận xóa dữ liệu | Xóa cục bộ ngay; bản ở Z2 xóa theo chính sách lưu. | Cao | Mockup | UC-SEC-04 |
| BR-ERR-01 | ERR | F-ERR-001 | Đơn vị quyền lợi mô phỏng (CU) | Chỉ là đơn vị mô phỏng trong minh họa; không quy đổi tiền khi chưa xác định. | Thấp | Mockup | UC-ERR-01 |
| BR-ERR-02 | ERR | F-ERR-002 | Cận dưới khoảng quyền lợi | Theo giả thuyết và miền đã mô hình hóa; không phải khoảng tin cậy xác suất. | Cao | Báo cáo | UC-ERR-01 |
| BR-ERR-03 | ERR | F-ERR-003 | Cận trên khoảng quyền lợi | ≥ cận dưới. | Cao | Báo cáo | UC-ERR-01 |
| BR-ERR-04 | ERR | F-ERR-004 | Mã giả thuyết | Chọn từ danh mục giả thuyết đã kiểm duyệt. | Thấp | Báo cáo | UC-ERR-01 |
| BR-ERR-05 | ERR | F-ERR-005 | Trạng thái giả thuyết | Khả thi / Bị loại / Chưa đủ dữ liệu. | Thấp | Báo cáo | UC-ERR-01 |
| BR-ERR-06 | ERR | F-ERR-006 | Câu hỏi/bằng chứng đề xuất | Phải có lý do, dữ liệu cần bổ sung, kịch bản có thể loại trừ và lựa chọn bỏ qua. | Thấp | Mockup | UC-ERR-02 |
| BR-ERR-07 | ERR | F-ERR-007 | Mức hữu ích | Cao / Vừa / Thấp (xếp hạng theo mức thu hẹp khoảng, không dùng điểm tổng). | Thấp | Mockup | UC-ERR-02 |
| BR-ERR-08 | ERR | F-ERR-008 | Mức nỗ lực | Thấp / Vừa / Cao. | Thấp | Mockup | UC-ERR-02 |
| BR-ERR-09 | ERR | F-ERR-009 | Quyết định của người dùng | Làm / Bỏ qua. | Thấp | Báo cáo | UC-ERR-02 |
| BR-RCN-01 | RCN | F-RCN-001 | Mục tiêu chuyển tiếp | Chuyển việc / Kết thúc hợp đồng / Gia hạn / Trở về. | TB | Báo cáo | UC-RCN-01 |
| BR-RCN-02 | RCN | F-RCN-002 | Chân trời tính (ngày) | > 0; hữu hạn. | Thấp | Mockup | UC-RCN-01 |
| BR-RCN-03 | RCN | F-RCN-003 | Ngày thông báo (mốc 0) | Mốc tham chiếu của các khoảng thời hạn. | TB | Mockup | UC-RCN-01 |
| BR-RCN-04 | RCN | F-RCN-004 | Ngày mục tiêu | Trong chân trời; ví dụ 20. | TB | Mockup | UC-RCN-01 |
| BR-RCN-05 | RCN | F-RCN-005 | Hạn cuối | Trong chân trời; ví dụ 30. | TB | Mockup | UC-RCN-01 |
| BR-RCN-06 | RCN | F-RCN-006 | Ngày giấy phép có thể làm | Danh sách ngày (ví dụ 12, 18, 24); chưa rõ nguồn (đã chốt, xem DEC-39). | TB | Mockup | UC-RCN-01 |
| BR-RCN-07 | RCN | F-RCN-007 | Nhóm áp dụng (A/B) | Nếu chưa biết nhóm trả 'Chưa rõ'; không giả định. | TB | Mockup | UC-RCN-01 |
| BR-RCN-08 | RCN | F-RCN-008 | Trạng thái kết quả | Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. | Thấp | Báo cáo | UC-SUP-09, UC-RCN-01, UC-RCN-02 |
| BR-RCN-09 | RCN | F-RCN-009 | Phản ví dụ | Nêu ràng buộc xung đột; không kết luận pháp lý. | TB | Mockup | UC-SUP-09, UC-RCN-02 |
| BR-KNW-01 | KNW | F-KNW-001 | Mã nguồn luật | Duy nhất; có đường dẫn nguồn chính thức. | Thấp | Báo cáo | UC-KNW-01 |
| BR-KNW-02 | KNW | F-KNW-002 | Mã thẩm quyền (quốc gia/vùng/hành lang) | Thuộc danh mục Global. | Thấp | Báo cáo | UC-KNW-01 |
| BR-KNW-03 | KNW | F-KNW-003 | Loại gói | Country / Regional / Migration Corridor / Industry / International Standards / Language. | Thấp | Báo cáo | UC-KNW-01 |
| BR-KNW-04 | KNW | F-KNW-004 | Mã quy tắc | Dạng KHAU_TRU_01; duy nhất trong gói. | Thấp | Mockup | UC-KNW-02 |
| BR-KNW-05 | KNW | F-KNW-005 | Nội dung quy tắc (Rule DSL) | Chỉ dùng toán tử chung của DSL; không nhúng mã tùy ý. | Thấp | Mockup | UC-KNW-02 |
| BR-KNW-06 | KNW | F-KNW-006 | Trạng thái quy tắc | Đã duyệt / Chờ duyệt / Chưa có quy tắc / Mới / Sửa. | Thấp | Mockup | UC-KNW-03 |
| BR-KNW-07 | KNW | F-KNW-007 | Ngày hiệu lực quy tắc | Trục thời gian hiệu lực. | Thấp | Mockup | UC-KNW-02 |
| BR-KNW-08 | KNW | F-KNW-008 | Ngày ghi nhận vào hệ thống | Trục thời gian ghi nhận; hai chiều thời gian. | Thấp | Mockup | UC-KNW-02 |
| BR-KNW-09 | KNW | F-KNW-009 | Phiên bản Law Pack | Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản. | Thấp | Mockup | UC-KNW-02, UC-KNW-03 |
| BR-KNW-10 | KNW | F-KNW-010 | Trạng thái phiên bản | Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. | Thấp | Mockup | UC-KNW-04, UC-KNW-05 |
| BR-KNW-11 | KNW | F-KNW-011 | Thứ tự ưu tiên áp dụng | Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ. | Thấp | Mockup | UC-LEG-01, UC-KNW-02 |
| BR-KNW-12 | KNW | F-KNW-012 | Quyết định rà soát | Duyệt / Trả lại; reviewer khác editor. | Thấp | Mockup | UC-KNW-04 |
| BR-KNW-13 | KNW | F-KNW-013 | Lý do trả lại | Bắt buộc khi trả lại. | Thấp | Đề xuất | UC-KNW-04 |
| BR-KNW-14 | KNW | F-KNW-014 | Chữ ký phát hành | Chữ ký ngưỡng; kiểm hạn metadata. | Thấp | Mockup | UC-LEG-02, UC-KNW-05 |
| BR-IMP-01 | IMP | F-IMP-001 | Phiên bản so sánh (từ) | Tồn tại trong lịch sử Law Pack. | Thấp | Mockup | UC-IMP-01 |
| BR-IMP-02 | IMP | F-IMP-002 | Phiên bản so sánh (đến) | Khác phiên bản từ. | Thấp | Mockup | UC-IMP-01 |
| BR-IMP-03 | IMP | F-IMP-003 | Bộ hồ sơ mẫu tổng hợp | Chỉ dữ liệu tổng hợp (SYNTHETIC DATA). | Thấp | Mockup | UC-IMP-01 |
| BR-IMP-04 | IMP | F-IMP-004 | Chuyển nhãn trước → sau | Ví dụ Phù hợp → Cần hỏi lại. | Thấp | Mockup | UC-IMP-01 |
| BR-IMP-05 | IMP | F-IMP-005 | Phản ví dụ được tạo | Hồ sơ mẫu có nhãn đổi; cần chuyên viên rà soát. | Thấp | Mockup | UC-IMP-02 |
| BR-IMP-06 | IMP | F-IMP-006 | Quyết định phát hành | Gửi duyệt / Giữ bản hiện tại. | Thấp | Mockup | UC-IMP-02 |
| BR-AIS-01 | AIS | F-AIS-001 | Mã mô hình | Duy nhất; ghim phiên bản; kiểm mã băm. | Thấp | Mockup | UC-AIS-02 |
| BR-AIS-02 | AIS | F-AIS-002 | Nhiệm vụ mô hình | Trích xuất điều khoản / Diễn đạt / Trả lời... | Thấp | Mockup | UC-AIS-02 |
| BR-AIS-03 | AIS | F-AIS-003 | Trạng thái mô hình | Đang dùng / Chờ đánh giá / Đã gỡ. | Thấp | Mockup | UC-AIS-02 |
| BR-AIS-04 | AIS | F-AIS-004 | Quyền vai trò mô hình ngôn ngữ | Cho phép / Không (Diễn đạt lại, Trích xuất = Cho phép; Quyết định nhãn pháp lý, Tự bổ sung dữ kiện thiếu = Không). | Thấp | Mockup | UC-AIS-02 |
| BR-AIS-05 | AIS | F-AIS-005 | Chỉ số đánh giá | Tổng hợp; không chứa dữ liệu cá nhân. | Thấp | Mockup | UC-AIS-01, UC-AIS-03 |
| BR-AIS-06 | AIS | F-AIS-006 | Cờ dữ liệu tổng hợp | Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng. | Thấp | Báo cáo | UC-AIS-01, UC-AIS-03 |
| BR-ADM-01 | ADM | F-ADM-001 | Mã tài khoản | Duy nhất. | TB | Đề xuất | UC-ADM-02, UC-ADM-04 |
| BR-ADM-02 | ADM | F-ADM-002 | Trạng thái tài khoản | Hoạt động / Khóa / Chờ xác minh. | Thấp | Đề xuất | UC-ADM-01, UC-ADM-02 |
| BR-ADM-03 | ADM | F-ADM-003 | Tên tổ chức | Duy nhất trong danh mục tổ chức. | TB | Báo cáo | UC-SUP-13, UC-ADM-02, UC-ADM-03, UC-ADM-07, UC-AUT-05 |
| BR-ADM-04 | ADM | F-ADM-004 | Loại tổ chức | NGO / Công đoàn độc lập / Trung tâm hỗ trợ pháp lý / Khác. | Thấp | Báo cáo | UC-ADM-02 |
| BR-ADM-05 | ADM | F-ADM-005 | Trạng thái xác minh | Chờ xác minh / Đã xác minh / Từ chối / Thu hồi. | Thấp | Báo cáo | UC-ADM-03 |
| BR-ADM-06 | ADM | F-ADM-006 | Tư cách hành nghề/chứng nhận chuyên viên | Bắt buộc với Legal Expert; file PDF/ảnh. | TB | Báo cáo | UC-SUP-11, UC-ADM-03, UC-AUT-05 |
| BR-ADM-07 | ADM | F-ADM-007 | Role được gán | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. | TB | Báo cáo | UC-ADM-03, UC-ADM-04 |
| BR-ADM-08 | ADM | F-ADM-008 | Cấu hình chức năng | Khóa cấu hình + giá trị; thay đổi có audit. | Thấp | Mockup | UC-ADM-05 |
| BR-ADM-09 | ADM | F-ADM-009 | Gói dịch vụ/thuê bao | Gói theo số chuyên viên/dung lượng (chưa có giá chính thức). | Thấp | Báo cáo | UC-ADM-05 |
| BR-ADM-10 | ADM | F-ADM-010 | Nội dung thông báo hệ thống | Không chứa dữ liệu cá nhân. | Thấp | Mockup | UC-ADM-05 |
| BR-ADM-11 | ADM | F-ADM-011 | Kênh hỗ trợ đã xác minh (danh bạ) | Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. | Thấp | Đề xuất | UC-AGT-03, UC-ADM-07, UC-SUP-14 |
| BR-AUD-01 | AUD | F-AUD-001 | Sự kiện kiểm toán | Ghi mọi truy cập đặc quyền; không sửa/xóa. | TB | Báo cáo | UC-AUD-01 |
| BR-AUD-02 | AUD | F-AUD-002 | Người thực hiện | Mã tài khoản. | TB | Báo cáo | UC-AUD-01 |
| BR-AUD-03 | AUD | F-AUD-003 | Thời điểm | UTC ISO 8601. | Thấp | Báo cáo | UC-AUD-01 |
| BR-AUD-04 | AUD | F-AUD-004 | Chính sách đồng ý | Có phiên bản; thay đổi có audit. | Thấp | Mockup | UC-AUD-02 |
| BR-AUD-05 | AUD | F-AUD-005 | Thời hạn lưu metadata | > 0; theo chính sách. | Thấp | Báo cáo | UC-AUD-02 |
| BR-AUD-06 | AUD | F-AUD-006 | Mã khóa ký | Khóa gốc TUF offline, chữ ký ngưỡng. | Cao | Báo cáo | UC-AUD-03 |
| BR-AUD-07 | AUD | F-AUD-007 | Hạn khóa/metadata | Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). | Thấp | Mockup | UC-KNW-05, UC-AUD-03 |
| BR-AUD-08 | AUD | F-AUD-008 | Mã sự cố | Duy nhất. | TB | Đề xuất | UC-ADM-01, UC-ADM-06, UC-AUD-04 |
| BR-AUD-09 | AUD | F-AUD-009 | Mức độ sự cố | Cao/Trung bình/Thấp. | Thấp | Đề xuất | UC-ADM-01, UC-ADM-06, UC-AUD-04 |
| BR-AUT-15 | AUT | F-AUT-015 | Ngôn ngữ nơi làm việc | Mã BCP-47 thuộc Language Pack; dùng soạn bản nháp song ngữ; user được bỏ qua. | Thấp | Đề xuất | UC-AUT-04 |
| BR-AUT-16 | AUT | F-AUT-016 | Múi giờ | Thuộc danh mục múi giờ IANA; ảnh hưởng ca qua nửa đêm và kỳ lương; mặc định theo thiết bị. | Thấp | Đề xuất | UC-AUT-04 |
| BR-AUT-17 | AUT | F-AUT-017 | Kênh nhận thông báo | Trong ứng dụng / Đẩy / Email; Email chỉ khả dụng khi có tài khoản; mặc định Trong ứng dụng; nội dung thông báo luôn trung tính. | TB | Đề xuất | UC-AUT-04 |
| BR-AUT-18 | AUT | F-AUT-018 | Trạng thái xác minh tư cách chuyên viên | Chưa nộp / Chờ xác minh / Cần bổ sung / Đã xác minh / Từ chối / Hết hạn; chỉ Admin được chuyển sang Đã xác minh hoặc Từ chối. | TB | Đề xuất | UC-AUT-05 |
| BR-AUT-19 | AUT | F-AUT-019 | Ghi chú xác minh | Bắt buộc khi trạng thái là Cần bổ sung hoặc Từ chối; tối đa 500 ký tự; không chứa dữ liệu hồ sơ ca. | TB | Đề xuất | UC-AUT-05 |
| BR-AUT-20 | AUT | F-AUT-020 | Tổ chức đề nghị liên kết | Phải trỏ tới tổ chức đã đăng ký (F-ADM-003) hoặc kèm yêu cầu đăng ký tổ chức mới. | TB | Đề xuất | UC-AUT-05 |
| BR-DSH-07 | DSH | F-DSH-007 | Trạng thái kết nối | Trực tuyến / Ngoại tuyến / Hạn chế; do Local Core xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến. | Thấp | Đề xuất | UC-DSH-03 |
| BR-DSH-08 | DSH | F-DSH-008 | Thời điểm đồng bộ gần nhất | ISO 8601 UTC; để trống nếu chưa từng đồng bộ. | Thấp | Đề xuất | UC-DSH-03 |
| BR-DSH-09 | DSH | F-DSH-009 | Số thao tác chờ đồng bộ | Số nguyên ≥ 0. | Thấp | Đề xuất | UC-DSH-03 |
| BR-DSH-10 | DSH | F-DSH-010 | Nhãn trạng thái dữ liệu | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0 (logic ba giá trị). | Thấp | Đề xuất | UC-DSH-03 |
| BR-SUP-10 | SUP | F-SUP-010 | Quốc gia cần hỗ trợ | Thuộc danh mục quốc gia; mặc định lấy từ EmploymentContext, user được đổi. | TB | Đề xuất | UC-SUP-14 |
| BR-SUP-11 | SUP | F-SUP-011 | Ngôn ngữ cần hỗ trợ | Mã BCP-47 thuộc Language Pack. | Thấp | Đề xuất | UC-SUP-14 |
| BR-SUP-12 | SUP | F-SUP-012 | Loại hỗ trợ | Danh mục do Admin quản lý (ví dụ tư vấn pháp lý, hỗ trợ khẩn, tiền lương, chỗ ở). | Thấp | Đề xuất | UC-SUP-14 |
| BR-SUP-13 | SUP | F-SUP-013 | Thời gian hoạt động của kênh | Hiển thị theo múi giờ của user; do Admin nhập ở danh bạ. | Thấp | Đề xuất | UC-SUP-14 |

**9.2 Luật nghiệp vụ chung đã chốt** (từ `09_Quyet_dinh_BA`). "Chốt theo báo cáo" = có căn cứ trực tiếp; "Mặc định BA (cấu hình được)" = giá trị mặc định BA đặt, **CẦN XÁC NHẬN** khi nghiệm thu.

| Mã | Chủ đề | Quy tắc | Căn cứ | Tính chất | Giai đoạn | UC liên quan |
|---|---|---|---|---|---|---|
| BR-DEC-01 | Onboarding: bước và trường bắt buộc | Onboarding tối thiểu: chọn ngôn ngữ → tạo khóa/hồ sơ cục bộ → (tùy chọn) bối cảnh việc làm. Không trường nào bắt buộc ngoài ngôn ngữ; mọi trường bối cảnh được phép bỏ qua và hệ thống ghi nhận là "chưa biết". | §5.5 Legal Compass (quyền bỏ qua trường không cần thiết); nguyên tắc worker-owned, privacy-by-design; logic ba giá trị (rỗng ≠ 0) | Chốt theo báo cáo | MVP | UC-AUT-01 |
| BR-DEC-02 | Khôi phục tài khoản không phụ thuộc email | Dùng mã khôi phục do người dùng giữ, hiển thị một lần; nếu dùng mật khẩu thì dẫn xuất Argon2id. Mất cả thiết bị và mã khôi phục thì mất dữ liệu cục bộ, và phải giải thích rõ trước khi hoàn tất thiết lập. Email/SĐT chỉ là kênh tùy chọn. | §14.3 (mã khôi phục, Argon2id, giải thích rủi ro mất dữ liệu); §16 màn hình bảo mật có chủ đích | Chốt theo báo cáo | MVP | UC-AUT-02 |
| BR-DEC-03 | Quy tắc chồng khoảng EmploymentContext | Không cho hai bối cảnh cùng thẩm quyền chồng thời gian; nếu chồng thì chặn lưu và yêu cầu chỉnh ngày. Khác thẩm quyền được phép chồng (làm hai nơi) nhưng gắn nhãn "cần làm rõ". Đổi bối cảnh làm kết quả phụ thuộc chuyển Stale. | §9.4, §13.2 (bối cảnh có thời điểm; quy tắc chọn theo thời điểm hiệu lực); logic ba giá trị | Mặc định BA (cấu hình được) | MVP | UC-AUT-03 |
| BR-DEC-04 | Ngôn ngữ hỗ trợ và đồng bộ cài đặt | Danh sách ngôn ngữ lấy từ Language Pack manifest, không cố định trong BRD; ngôn ngữ chưa có gói dùng ngôn ngữ dự phòng kèm nhãn bản dịch chưa xác nhận. Cài đặt lưu cục bộ; chỉ trường không nhạy cảm đồng bộ khi có tài khoản. | §5.6 (bản nháp theo ngôn ngữ người dùng và nơi làm việc, bản dịch chưa xác nhận được đánh dấu); nguyên tắc global-first; §16.13 hỗ trợ RTL | Chốt theo báo cáo | MVP | UC-AUT-04 |
| BR-DEC-05 | Chứng nhận và hiệu lực xác minh chuyên viên | Danh mục chứng nhận chấp nhận do Admin cấu hình theo thẩm quyền/tổ chức (không cố định theo quốc gia). Chuyên viên chỉ đề nghị; Admin quyết định nhóm quyền. Hiệu lực mặc định 12 tháng rồi tái xác minh; hết hạn thì ca đang mở chuyển chỉ đọc. | Bảng 4 và Bảng 25 (quyền chuyên viên phải được xác minh và phê duyệt, không tự đăng ký); §16.1 | Mặc định BA (cấu hình được) | MVP | UC-AUT-05 |
| BR-DEC-06 | Quy tắc sinh "Việc nên làm" | Sinh bằng quy tắc xác định từ trạng thái dữ liệu (thiếu bằng chứng, kỳ chưa đối chiếu, grant sắp hết hạn, điều khoản chưa xác nhận), xếp theo mức hữu ích đối với khoảng bất định của ERR; user làm hoặc bỏ qua; không tự thu thập dữ liệu. | §5.4 ERR / chọn chứng cứ chủ động (hạng mục đã biết/chưa biết, câu hỏi xác minh tiếp theo); nguyên tắc human-in-control | Chốt theo báo cáo | MVP | UC-DSH-01 |
| BR-DEC-07 | Thông báo: loại, kênh, ngôn ngữ | Danh mục loại thông báo cố định (nhắc kỳ lương, grant sắp hết hạn, ca có phản hồi, cập nhật Law Pack, kết quả xác minh). Nội dung trung tính, không chứa dữ liệu nhạy cảm, theo ngôn ngữ người dùng. Thêm Trung tâm thông báo (HX). | Nguyên tắc privacy-by-design; §16.1 (thông báo trong Support Workspace); Bảng 4 | Mặc định BA (cấu hình được) | MVP | UC-DSH-02 |
| BR-DEC-08 | Chính sách thử lại đồng bộ và ngoại tuyến lâu | Thử lại theo lùi mũ, giữ nguyên hàng chờ, không mất dữ liệu cục bộ. Ngoại tuyến lâu: hiển thị thời điểm đồng bộ cuối và số thao tác chờ; chức năng cục bộ vẫn chạy; thao tác cần máy chủ báo rõ "ngoại tuyến", không giả kết quả. | §2.3 và nguyên tắc offline-capable; §14.1 | Chốt theo báo cáo | MVP | UC-DSH-03 |
| BR-DEC-09 | Độ phủ OCR theo ngôn ngữ/chữ viết | Quản lý bằng ma trận độ phủ OCR trong Country/Language Pack. Ngôn ngữ hoặc chữ viết chưa phủ thì cho nhập tay, hiển thị rõ giới hạn và không suy đoán nội dung. | §5.1 (hai bộ nhận dạng độc lập), Chương 8 (độ phủ dữ liệu), thực thể Global: ma trận độ phủ OCR | Chốt theo báo cáo | MVP | UC-CON-01 |
| BR-DEC-10 | So sánh phiên bản quy tắc | Có màn hình so sánh hai phiên bản Law Pack (khác biệt, hiệu lực, điều khoản chuyển tiếp) và tác động lên quyền liên quan, đưa vào HX. | §5.5 Legal Transition & Impact Intelligence (so sánh phiên bản quy tắc, phân tích tác động) | Chốt theo báo cáo | Giai đoạn 2 (nâng cấp) | UC-CON-03 |
| BR-DEC-11 | Bên độc lập xác nhận bằng chứng | Bên xác nhận là chuyên viên hoặc tổ chức đã xác minh, không phải bên sử dụng lao động và không phải chính người nộp. Xác nhận ký bằng khóa, ghi vào chuỗi Evidence Log kèm mức xác nhận (chưa/tự xác nhận/độc lập xác nhận). | §5.2 (mức xác nhận không đồng đều); §14.3 (chữ ký, chuỗi băm) | Mặc định BA (cấu hình được) | MVP | UC-LOG-01 |
| BR-DEC-12 | Thiết lập kỳ lương theo hợp đồng | Thêm bước thiết lập kỳ lương (chu kỳ, ngày chốt, đơn vị tiền tệ, múi giờ) ngay sau khi xác nhận điều khoản hợp đồng; hỗ trợ kỳ nửa mở và ca qua nửa đêm. | §5.2 PayGuard, §5.7 (căn chỉnh kỳ) | Chốt theo báo cáo | MVP | UC-PAY-01 |
| BR-DEC-13 | Lớp đối chiếu pháp luật trong kiểm tra lương | Hiển thị riêng lớp "Đối chiếu quy tắc" với nhãn "Phù hợp quy tắc mẫu", không phải kết luận hợp pháp. MG-Reconcile 8 bước là chuẩn nghiệp vụ; mockup được hiểu là rút gọn hiển thị. | §5.2, §5.5 (không thay phán quyết pháp lý); Chương 11 | Chốt theo báo cáo | MVP | UC-CST-02; UC-LEG-01; UC-PAY-02 |
| BR-DEC-14 | Màn hình trace chi tiết | Thêm màn hình xem lại cách tính (replay): từng bước, nguồn trích dẫn, phiên bản quy tắc, dữ liệu đầu vào; ngoại tuyến vẫn chạy được. | Nguyên tắc evidence-first; Replayable assessments; GuardProof | Chốt theo báo cáo | MVP | UC-GRD-01 |
| BR-DEC-15 | Xem trước bản che, chọn người nhận, hạn chia sẻ | Mọi lần gửi ra ngoài qua Cổng gửi ra phải xem trước bản đã che, mục đích, người nhận, thời hạn và quyền thu hồi. Hạn mặc định 14 ngày, gia hạn chỉ khi user đồng ý. Mã so khớp khóa người nhận bắt buộc khi rủi ro cao. | §5.9, §14.3 (HPKE, mã so khớp), §16.13 (xem trước dữ liệu, mục đích, người nhận, thời hạn, quyền thu hồi) | Chốt theo báo cáo | MVP | UC-DBT-06; UC-EVI-03; UC-SHR-01; UC-SHR-02 |
| BR-DEC-17 | Màn hình trạng thái gói luật | Thêm màn hình trạng thái Law Pack trên thiết bị (phiên bản, hiệu lực, độ phủ, ngày cập nhật) và trạng thái đủ/thiếu gói theo thẩm quyền. | Chương 8 (phạm vi dữ liệu theo manifest); §5.5 | Chốt theo báo cáo | MVP | UC-LEG-02 |
| BR-DEC-18 | Các màn hình còn thiếu mockup | Mọi UC chưa có mockup đã được gắn màn hình bổ sung HX01–HX31 (xem 05_Lien_ket_Mockup và 08_Ra_soat_Menu). Ưu tiên thiết kế: Cao trước. Phạm vi nghiệp vụ đã chốt; chi tiết bố cục chờ thiết kế UI/UX. | §16.1 danh mục màn hình theo role; Bảng 4 | Chốt theo báo cáo | MVP | UC-ADM-01; UC-ADM-02; UC-ADM-03; UC-ADM-04; UC-AGT-03; UC-AIS-03; UC-AUD-01; UC-AUD-02; UC-AUD-03; UC-CON-04; UC-DBT-03; UC-DBT-06; UC-EVI-04; UC-KNW-01; UC-KNW-05; UC-LEG-03; UC-LOG-04; UC-PAY-04; UC-RAD-03; UC-RAD-04; UC-RCN-01; UC-SUP-01; UC-SUP-02; UC-SUP-04; UC-SUP-10; UC-SUP-11; UC-SUP-13; UC-TWN-02 |
| BR-DEC-19 | Phạm vi địa lý và ẩn kênh khi rủi ro an toàn | Không cố định quốc gia: phạm vi theo manifest Support Directory của từng thẩm quyền, mở rộng bằng Country/Corridor Pack. Khi có dấu hiệu ép buộc/đe dọa, hiển thị hướng dẫn an toàn và kênh khẩn trước; chỉ hiển thị kênh đã xác minh. | Nguyên tắc global-first; Chương 7 (thứ tự ưu tiên thị trường theo khả năng tiếp cận nguồn luật, kênh hỗ trợ, ngôn ngữ); §5.6 | Chốt theo báo cáo | MVP | UC-SUP-14 |
| BR-DEC-20 | Nguồn tỷ giá | Nguồn tỷ giá là tham số cấu hình theo Country Pack; user có thể nhập tay. Mỗi tỷ giá lưu nguồn và ngày tham chiếu; không có tỷ giá thì kết quả "chưa đủ dữ liệu", không dùng giá trị mặc định. | §5.3 Salary Twin (tỷ giá là biến kịch bản); logic ba giá trị | Mặc định BA (cấu hình được) | MVP | UC-TWN-01 |
| BR-DEC-22 | Người nhận tiền ≠ người được cấp quyền xem | Hai trường tách biệt: người nhận tiền (đối tượng trong sổ nợ/gia đình, nhập tự do ≤ 100 ký tự) và người được cấp quyền xem (tài khoản được mời). Quan hệ giữa hai bên không được suy ra. | §5.4 Debt & Family (tiền gửi gia đình, người thân xem theo từng mục) | Chốt theo báo cáo | MVP | UC-DBT-02 |
| BR-DEC-23 | Taxonomy ngành/vùng và ngưỡng k, ε | Taxonomy do Admin quản lý theo phiên bản và công bố qua Law/Radar Pack; ngưỡng k và ε là tham số chính sách có phiên bản, mô phỏng trước và duyệt hai người. Báo cáo không đặt ε an toàn phổ quát nên BRD không cố định giá trị. | §5.8 Wage Radar (nhóm đủ rộng, giới hạn truy vấn); NIST SP 800-226 (§13.4: ε không có giá trị an toàn phổ quát) | Chốt theo báo cáo | MVP | UC-RAD-01 |
| BR-DEC-25 | "Báo cáo ẩn danh để cải thiện" | Tùy chọn tách khỏi Wage Radar, mặc định tắt, chỉ gửi mẫu lỗi đã che (loại lỗi, phiên bản, ngôn ngữ), không chứa dữ liệu hồ sơ; mỗi lần bật có giải thích và xem trước. | Nguyên tắc privacy-by-design; Cổng gửi ra là lối ra duy nhất của dữ liệu riêng (§14) | Mặc định BA (cấu hình được) | MVP | UC-SEC-03 |
| BR-DEC-26 | Xóa dữ liệu so với chuỗi chứng cứ bất biến | Xóa nội dung và khóa giải mã, giữ mã băm không đảo ngược để chuỗi không vỡ; thông báo rõ cho user và không thể khôi phục nội dung sau khi xóa. | §14.1 (dữ liệu gốc bất biến, đính chính tạo sự kiện mới); quyền xóa dữ liệu theo nguyên tắc worker-owned | Chốt theo báo cáo | MVP | UC-EVI-04; UC-SEC-04 |
| BR-DEC-27 | Năng lực nâng cấp chưa kiểm chứng | Giữ trong BRD với nhãn "nâng cấp – chưa kiểm chứng"; MVP không phụ thuộc; kết quả luôn hiển thị giới hạn kiểm chứng. | Mục 3 (hiện trạng và phạm vi: thiết kế nâng cấp chưa đồng nghĩa mọi thứ đã kiểm chứng) | Chốt theo báo cáo | Giai đoạn 2 (nâng cấp) | UC-ERR-01 |
| BR-DEC-28 | Tự chụp ảnh hoặc đọc tin nhắn (Hình 20) | Chỉ thu thập khi user chủ động cho từng lần (chụp, chọn tệp, dán); không tự động chụp hay đọc nền. Quyền hệ điều hành xin riêng, giải thích mục đích và có thể thu hồi. | Nguyên tắc worker-owned, privacy-by-design, human-in-control; §5.4 (không tự thu thập) | Chốt theo báo cáo | MVP | UC-ERR-02 |
| BR-DEC-30 | Rút đồng ý Wage Radar | Rút đồng ý thì dừng gửi ngay. Dữ liệu đã đóng góp đã là tín hiệu tổng hợp, không truy ngược theo thiết kế ẩn danh; điều này phải nêu rõ khi user bật đồng ý. | §5.8, §13.4 (đáp ứng ngẫu nhiên, nhóm đủ rộng, kênh không gắn tài khoản) | Chốt theo báo cáo | MVP | UC-SEC-03 |
| BR-DEC-31 | Nhắc khi user không trả lời ca | Ca giữ "Chờ người dùng", không tự đóng. Nhắc tối đa 3 lần theo chu kỳ cấu hình (mặc định ngày 3, 7, 14) qua thông báo trung tính; grant hết hạn thì ca chỉ còn siêu dữ liệu. | §5.9 (grant có hạn, thu hồi); nguyên tắc human-in-control | Mặc định BA (cấu hình được) | MVP | UC-SUP-02 |
| BR-DEC-32 | Người duyệt chính sách Radar và phân quyền | Security & Audit Admin duyệt; người soạn khác người duyệt; chính sách nhạy cảm cần hai người duyệt; Admin hệ thống không đọc hồ sơ cá nhân. | §5.9, §13.5 tách vai soạn/duyệt/xuất bản; Bảng 4 | Chốt theo báo cáo | MVP | UC-ADM-04; UC-RAD-04 |
| BR-DEC-33 | Quy trình khi sự cố ảnh hưởng dữ liệu | Security & Audit Admin chủ trì: ngăn chặn, đánh giá phạm vi, thông báo người dùng bằng ngôn ngữ của họ trong thời hạn theo thẩm quyền áp dụng, ghi nhật ký không chỉnh sửa được, báo cáo sau sự cố. Thêm menu Sự cố (HX). | §13 mô hình mối đe dọa; Bảng 4 (Security & Audit) | Mặc định BA (cấu hình được) | MVP | UC-AUD-04 |
| BR-DEC-34 | Quản lý ca duyệt trước khi gửi phản hồi | Cấu hình theo tổ chức; mặc định bật cho ca nhạy cảm (có cờ ép buộc, tranh chấp, chuyển chuyên gia pháp lý). | §3.1 vai trò quản lý ca; human-in-control | Mặc định BA (cấu hình được) | MVP | UC-SUP-07 |
| BR-DEC-35 | Tách nhóm quyền Case Manager và Legal Expert | Giữ tách thành nhóm quyền (không phải role) trong Support Specialist, vì báo cáo mô tả quản lý ca và chuyên gia pháp lý là nhóm năng lực với quyền khác nhau. | §3.1, §16.1, Bảng 4 | Chốt theo báo cáo | MVP | — |
| BR-DEC-36 | Phạm vi MVP của màn hình nâng cấp H19–H24 | Giữ trong BRD là phạm vi Giai đoạn 2 (nâng cấp), không chặn MVP; MVP chạy được với các màn H01–H18. | Mục 3 và §16.5–16.6 | Chốt theo báo cáo | Giai đoạn 2 (nâng cấp) | — |
| BR-DEC-38 | Quy tắc ưu tiên ca | Cao nếu có cờ ép buộc/đe dọa, grant hết hạn trong 3 ngày hoặc tranh chấp lương đã quá hạn; Trung bình nếu đang chờ bổ sung; còn lại Thấp. Quản lý ca được ghi đè kèm lý do. | §5.9, Bảng 4 (quản lý ca); nguyên tắc human-in-control | Mặc định BA (cấu hình được) | MVP | UC-SUP-04 |
| BR-DEC-39 | Ngày nhắc trong tháng (ví dụ 12, 18, 24) | Danh sách ngày nhắc do user chọn, mặc định theo ngày chốt kỳ lương trong hợp đồng; không cố định giá trị trong hệ thống. | §5.2 PayGuard (kỳ lương theo hợp đồng) | Mặc định BA (cấu hình được) | MVP | UC-RCN-01 |
| BR-DEC-40 | Phạm vi toàn cầu (nguyên tắc chung) | BRD không gắn quốc gia, quốc tịch hay hành lang di cư nào. Mọi dữ liệu địa phương (luật, mẫu chứng từ, tham số lương/thuế, danh bạ, OCR, tiền tệ, ngôn ngữ) nằm trong Country/Corridor/Law/Language Pack có manifest, kiểm thử riêng. Chưa có gói được duyệt thì hệ thống nói rõ giới hạn và chuyển chuyên gia, không thay bằng luật nước khác. | Nguyên tắc global-first; §5.5; Chương 7 và 8 | Chốt theo báo cáo | MVP | Toàn bộ BRD |
| BR-DEC-41 | Chính sách lưu sau khi đóng ca | Ca đóng giữ ở chế độ chỉ đọc siêu dữ liệu; nội dung gói giải mã hết hạn theo grant, không giữ thêm. Báo cáo ca chỉ chứa số liệu tổng hợp đã che. User có thể mở lại ca bằng grant mới. | §5.9 (grant có hạn, thu hồi); nguyên tắc data minimization, worker-owned | Mặc định BA (cấu hình được) | MVP | UC-SUP-12 |
| BR-DEC-42 | Vận hành Wage Radar chế độ A | Chế độ A: thiết bị áp đáp ứng ngẫu nhiên rồi gửi qua kênh không gắn tài khoản; máy chủ chỉ cộng dồn theo ô (ngành, vùng, kỳ) khi đủ ngưỡng k, loại bản trùng/không hợp lệ, không lưu định danh. Admin chỉ xem tổng hợp, không xem bản ghi từng người. | §5.8, §12.3, §13.4 | Chốt theo báo cáo | MVP | UC-RAD-05 |
| BR-DEC-43 | Gói dịch vụ/thuê bao | Gói dịch vụ là cờ năng lực theo tổ chức (Support Workspace theo thuê bao; User dùng miễn phí cốt lõi). BRD chỉ quản lý bật/tắt chức năng và hạn mức theo gói, không đặc tả giá. | §7 (mô hình kinh doanh: Support Workspace là gói dịch vụ cho tổ chức); §16.1 Vận hành sản phẩm | Mặc định BA (cấu hình được) | Giai đoạn 2 (nâng cấp) | UC-ADM-05 |
| BR-DEC-44 | UC suy luận từ báo cáo | UC suy luận được giữ vì cần để nghiệp vụ liền mạch (quản lý danh bạ, xử lý sự cố, quản trị gói) và đều bám một mục báo cáo đã trích ở cột căn cứ. Phạm vi trường dữ liệu là mức tối thiểu có thể mở rộng. | Bảng 4 và §16.1 (chức năng theo role); nguyên tắc BA suy luận chỉ khi có điểm tựa trong báo cáo | Mặc định BA (cấu hình được) | MVP | UC-ADM-07; UC-AUD-04 |

**9.3 Luật nền tảng bất biến:** (1) thiếu dữ liệu ≠ 0, hiển thị "Chưa đủ dữ liệu"; (2) không gửi dữ liệu riêng ra ngoài thiết bị nếu không qua Cổng đồng ý với xác nhận riêng, phạm vi và hạn; (3) mọi kết quả truy được về căn cứ và phiên bản quy tắc; (4) dữ liệu gốc bất biến, đính chính tạo sự kiện mới; (5) hệ thống không đưa kết luận hợp pháp thay chuyên gia.

## 10. Business Process và Workflow

### FL-01 – Vòng đời kiểm tra lương và hỗ trợ

Chuỗi Role: R01 → R02 → R01

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R01 | UC-AUT-01; UC-CON-01; UC-LOG-01; UC-PAY-01 | Có hợp đồng, giờ làm, phiếu lương | Dữ liệu cục bộ đã xác nhận | [UC-AUT-01] E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật n… |
| 2 | Xử lý | R01 | UC-PAY-02; UC-GRD-01 | Dữ liệu đủ | Kết quả đối chiếu + trace | Thiếu dữ liệu → Chưa đủ dữ liệu |
| 3 | Kiểm tra | R01 | UC-EVI-03; UC-SHR-01 | Có hạng mục lệch | Case Pack + grant | User hủy → dừng |
| 4 | Tiếp nhận | R02 (Chuyên viên/Case Manager) | UC-SUP-01; UC-SUP-03; UC-SUP-04 | Grant hợp lệ | Ca Đang xem | [UC-SUP-01] E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| 5 | Xử lý | R02 | UC-SUP-05; UC-SUP-06 | Đã mở ca | Nhận xét | Cần tư cách → UC-SUP-11 |
| 6 | Kiểm tra | R02 (Chuyên viên/Legal Expert) | UC-SUP-08; UC-SUP-11 | Đã rà soát | Hồ sơ kiểm chứng; ý kiến | [UC-SUP-08] E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| 7 | Phê duyệt | R02 (Case Manager) | UC-SUP-12 | Ca đủ điều kiện đóng | Ca Đã xong | [UC-SUP-12] E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| 8 | Cập nhật trạng thái & thông báo | R02→R01 | UC-SUP-07; UC-SUP-02; UC-DSH-02 | Phản hồi qua checklist | Ca Chờ người dùng/Đã phản hồi | [UC-SUP-07] E1: Checklist chưa đạt → chặn gửi, nêu mục chưa đạt. |
| 9 | Tra cứu/báo cáo | R02 (Case Manager) | UC-SUP-13 | Ca đóng | Báo cáo tổng hợp | [UC-SUP-13] E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |

### FL-02 – Chia sẻ có kiểm soát và thu hồi

Chuỗi Role: R01 → R02

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R01 | UC-EVI-03; UC-SHR-01 | Có Case Pack | Grant | [UC-EVI-03] E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| 2 | Tiếp nhận | R02 | UC-SUP-05 | Grant còn hạn | Đọc gói | Hết hạn → chỉ metadata |
| 3 | Cập nhật trạng thái | R01 | UC-SHR-02 | Có grant | Gia hạn/Thu hồi | [UC-SHR-02] E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| 4 | Tra cứu | R01 | UC-SHR-02 | — | Nhật ký Z1 | [UC-SHR-02] E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |

### FL-03 – Vòng đời Law Pack

Chuỗi Role: R03 → R01

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R03 (Knowledge Editor) | UC-KNW-01; UC-KNW-02 | Có nguồn luật | Bản nháp | [UC-KNW-01] E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| 2 | Kiểm tra | R03 (Knowledge Editor/AI Studio) | UC-KNW-03; UC-IMP-01 | Bản nháp | Kết quả kiểm tra, tác động | [UC-KNW-03] E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| 3 | Phê duyệt | R03 (Knowledge Reviewer) | UC-IMP-02; UC-KNW-04 | Đã xem tác động | 2 duyệt | Trả lại → R03 (Knowledge Editor) sửa |
| 4 | Phê duyệt/Phát hành | R03 (Knowledge Publisher) | UC-KNW-05; UC-AUD-03 | Đủ duyệt | Law Pack đã ký | Metadata hết hạn → chặn |
| 5 | Cập nhật trạng thái | R01 | UC-LEG-02 | Có mạng | Gói cài cục bộ | Chữ ký sai → giữ gói cũ |
| 6 | Thông báo | R01 | UC-LEG-03; UC-DSH-02 | Gói mới | Danh sách tác động | [UC-LEG-03] E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật n… |

### FL-04 – Wage Radar

Chuỗi Role: R01 → Hệ thống → R01/R02

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R01 | UC-RAD-01 | Có kết quả hợp lệ | Đồng ý | Thu hồi → dừng |
| 2 | Xử lý | Hệ thống | UC-RAD-02 | Đồng ý còn hạn | Báo cáo nhiễu | Cạn ε → dừng |
| 3 | Kiểm tra/Phê duyệt chính sách | R03 (Security & Audit) | UC-RAD-04 | — | Tham số | [UC-RAD-04] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |
| 4 | Cập nhật | Hệ thống | UC-RAD-05 | Đủ báo cáo | Ô công bố | n<k ẩn |
| 5 | Tra cứu | R01/R02 | UC-RAD-03 | — | Tín hiệu | [UC-RAD-03] E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |

### FL-05 – Chia sẻ gia đình

Chuỗi Role: R01

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R01 | UC-DBT-04 | Có dữ liệu | Lời mời + grant | [UC-DBT-04] E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| 2 | Tiếp nhận | R01 (Người thân) | UC-DBT-06 | Có lời mời | Xem chỉ đọc | Hết hạn → đóng |
| 3 | Cập nhật | R01 | UC-DBT-05 | — | Gia hạn/Thu hồi | [UC-DBT-05] E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |

### FL-06 – Xác minh chuyên viên và tổ chức

Chuỗi Role: R02 → R03

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R02 (Chuyên viên/Legal Expert) | UC-ADM-03 | Hồ sơ nộp | Yêu cầu xác minh | [UC-ADM-03] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |
| 2 | Phê duyệt | R03 (Admin hệ thống) | UC-ADM-03; UC-ADM-04 | Hồ sơ hợp lệ | Role gán | Từ chối → thông báo |
| 3 | Xử lý | R02 | UC-AUT-02 | Tài khoản cấp | MFA | [UC-AUT-02] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |
| 4 | Tra cứu | R03 (Security & Audit) | UC-AUD-01 | — | Nhật ký | [UC-AUD-01] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |

### FL-07 – Kiểm tra kế hoạch chuyển tiếp (RCN)

Chuỗi Role: R01 → R02 → R01

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R01 | UC-AUT-03; UC-RCN-01 | Có bối cảnh | Kịch bản | [UC-AUT-03] E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật n… |
| 2 | Xử lý | R01 | UC-RCN-02 | Kết quả | Nhắc hạn | Chưa rõ nhóm → hỏi |
| 3 | Kiểm tra | R02 | UC-SUP-09 | Grant | Giải thích | [UC-SUP-09] E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| 4 | Thông báo | R02→R01 | UC-SUP-07; UC-DSH-02 | — | Phản hồi | [UC-SUP-07] E1: Checklist chưa đạt → chặn gửi, nêu mục chưa đạt. |

### FL-08 – Vòng lặp Active Evidence

Chuỗi Role: R01

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Xử lý | R01 | UC-ERR-01 | Kết quả đối chiếu | Khoảng quyền lợi | [UC-ERR-01] E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| 2 | Xử lý | R01 | UC-ERR-02; UC-LOG-02 | Có đề xuất | Bằng chứng mới | Bỏ qua → giữ |
| 3 | Cập nhật | R01 | UC-PAY-04 | Dữ liệu đổi | Tính lại | [UC-PAY-04] E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |

### FL-09 – Giám sát AI và mô hình

Chuỗi Role: R03

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Xử lý | R03 (AI Studio) | UC-AIS-02; UC-AIS-03 | Mô hình mới | Kết quả đánh giá | [UC-AIS-02] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |
| 2 | Theo dõi | R03 (AI Studio) | UC-AIS-01 | — | Cảnh báo | [UC-AIS-01] E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| 3 | Kiểm tra | R03 (Security & Audit) | UC-AUD-01 | — | Nhật ký | [UC-AUD-01] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |

### FL-10 – Hợp đồng, giờ làm và đối chiếu lương theo kỳ (bổ sung, đề xuất BA)

Chuỗi Role: R01

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R01 | UC-CON-04; UC-CON-03 | Có dự thảo hợp đồng/lời đề nghị. | Báo cáo so sánh trước ký. | [UC-CON-04] E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật n… |
| 2 | Xử lý | R01 | UC-CON-02 | Hợp đồng đã trích (UC-CON-01). | Điều khoản đã xác nhận. | [UC-CON-02] E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| 3 | Xử lý | R01 | UC-LOG-03; UC-LOG-04 | Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm. | Lịch giờ làm; tổng hợp ngày/tuần/kỳ; cảnh báo chênh so với phiếu lương. | [UC-LOG-03] E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| 4 | Kiểm tra | R01 | UC-PAY-03 | Có hạng mục 'Lệch cần làm rõ'. | Bản nháp câu hỏi giải trình (song ngữ) và danh sách bước tiếp theo. | [UC-PAY-03] E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| 5 | Cập nhật trạng thái | R01 | UC-EVI-01; UC-EVI-02; UC-EVI-04 | Đã có hồ sơ. | Mục chứng cứ; điểm kiểm mới. | [UC-EVI-01] E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| 6 | Tra cứu | R01 | UC-DSH-01 | Đã có hồ sơ; dữ liệu càng đầy đủ kết quả càng đầy đủ. | Bảng tổng quan, danh sách việc cần làm. | [UC-DSH-01] E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |

### FL-11 – Tài chính cá nhân: chi phí, nợ và mô phỏng (bổ sung, đề xuất BA)

Chuỗi Role: R01

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R01 | UC-CST-01 | Có hồ sơ và ngữ cảnh việc làm. | Sổ chi phí cập nhật. | [UC-CST-01] E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| 2 | Kiểm tra | R01 | UC-CST-02 | Có khoản chi và Law Pack/hợp đồng liên quan. | Kết quả đối chiếu phí và danh sách cần bổ sung. | [UC-CST-02] E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật n… |
| 3 | Xử lý | R01 | UC-DBT-01; UC-DBT-02 | Có hồ sơ. | Lịch trả nợ. | [UC-DBT-01] E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| 4 | Xử lý | R01 | UC-TWN-01; UC-TWN-02 | Có dữ liệu thu nhập và chi phí tối thiểu. | Kết quả mô phỏng và giả định kèm theo. | [UC-TWN-01] E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| 5 | Kiểm tra | R01 | UC-DBT-03 | Có khoản vay. | Kết quả chịu áp lực. | [UC-DBT-03] E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |

### FL-12 – Tra cứu luật và hỏi đáp có kiểm chứng (bổ sung, đề xuất BA)

Chuỗi Role: R01 → R02

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R01 | UC-LEG-01 | Đã có bối cảnh; Law Pack của phạm vi (nếu có). | Danh sách kết quả theo quy tắc. | [UC-LEG-01] E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật n… |
| 2 | Xử lý | R01 | UC-AGT-01; UC-AGT-02 | Có dữ liệu liên quan. | Câu trả lời + mệnh đề đã kiểm. | [UC-AGT-01] E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật n… |
| 3 | Kiểm tra | R01 | UC-AGT-03 | Cuộc hội thoại chứa dấu hiệu ép buộc, đe dọa hoặc trả đũa; đã có danh bạ kênh hỗ trợ đã xác minh (UC-ADM-07). | Thông điệp an toàn; danh sách kênh hỗ trợ đã xác minh theo vùng. | [UC-AGT-03] E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| 4 | Tra cứu | R02 | UC-SUP-10 | Đã đăng nhập; tổ chức được cấp quyền tra cứu. | Kết quả tra cứu kèm phiên bản; ghi chú ca. | [UC-SUP-10] E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật n… |

### FL-13 – Bảo mật, quyền riêng tư và vòng đời dữ liệu (bổ sung, đề xuất BA)

Chuỗi Role: R01 → R03

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R01 | UC-SEC-01 | Đã hoàn tất onboarding; thiết bị hỗ trợ phương thức khóa. | Cài đặt khóa và danh sách thiết bị. | [UC-SEC-01] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |
| 2 | Kiểm tra | R01 | UC-SEC-02 | Đã thiết lập khóa. | Trạng thái khôi phục (Chưa lưu/Đã ghi/Đã kiểm tra). | [UC-SEC-02] E1: Mất cả thiết bị và cụm khôi phục → không thể khôi phục dữ liệu (theo thiết kế riêng tư). |
| 3 | Phê duyệt | R01 | UC-SEC-03 | Đã có hồ sơ. | Cài đặt đồng ý và lịch sử. | [UC-SEC-03] E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| 4 | Cập nhật trạng thái | R01 | UC-SEC-04 | Xác thực lại. | Tệp xuất hoặc xác nhận đã xóa. | [UC-SEC-04] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |
| 5 | Tra cứu | R03 (Security & Audit) | UC-AUD-02 | Quyền. | Chính sách. | [UC-AUD-02] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |

### FL-14 – Vận hành hệ thống và xử lý sự cố (bổ sung, đề xuất BA)

Chuỗi Role: R03

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R03 (Admin hệ thống) | UC-ADM-02; UC-ADM-05 | Quyền. | Tài khoản. | [UC-ADM-02] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |
| 2 | Xử lý | R03 (Admin hệ thống) | UC-ADM-07 | Quyền. | Danh bạ. | [UC-ADM-07] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |
| 3 | Theo dõi | R03 (Admin hệ thống) | UC-ADM-01; UC-ADM-06 | Quyền. | Dashboard vận hành (không chứa nội dung hồ sơ cá nhân). | [UC-ADM-01] E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| 4 | Xử lý | R03 (Security & Audit) | UC-AUD-04 | Có sự cố. | Báo cáo. | [UC-AUD-04] E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. |

### FL-15 – Thiết lập tài khoản, xác minh chuyên viên và kênh hỗ trợ (bổ sung, đề xuất BA)

Chuỗi Role: R02 → R03 → R01

| Bước | Giai đoạn | Role | UC | Điều kiện | Output/Trạng thái | Nhánh ngoại lệ |
|---|---|---|---|---|---|---|
| 1 | Khởi tạo | R02 | UC-AUT-05 | Đã đăng ký tài khoản (UC-AUT-02). | Trạng thái xác minh tư cách chuyên viên. | [UC-AUT-05] E1: Tổ chức chưa được xác minh → hồ sơ chờ xử lý tổ chức trước. |
| 2 | Phê duyệt | R03 | UC-ADM-03 | Hồ sơ. | Kết quả xác minh. | [UC-ADM-03] E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). |
| 3 | Xử lý | R01 | UC-AUT-04 | Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02). | Hồ sơ cài đặt tài khoản đã cập nhật. | [UC-AUT-04] E1: Kênh Email chọn khi chưa có tài khoản → chặn và giải thích. |
| 4 | Theo dõi | R01 | UC-DSH-03 | Ứng dụng đang chạy. | Dải trạng thái và chi tiết hàng chờ. | [UC-DSH-03] E1: Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ. |
| 5 | Tra cứu | R01 | UC-SUP-14 | Có bối cảnh việc làm hoặc user tự chọn quốc gia. | Danh sách kênh/tổ chức hỗ trợ đã xác minh. | [UC-SUP-14] E1: Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ → hiển thị Chưa có dữ liệu, không gợi ý kênh chưa xác minh. |

**Phụ thuộc giữa các UC:** xem mục 10 (luồng nghiệp vụ) và cột "UC liên quan" ở mục 8.

## 11. CRUD Matrix theo từng module

Cách lập: thực thể lấy từ cột "Thực thể" của từ điển dữ liệu; thao tác suy ra từ các UC dùng trường của thực thể đó và cột "Quyền trong UC". `—` = chưa có UC hỗ trợ. Không mặc định mọi thực thể phải đủ CRUD: thực thể bất biến (chuỗi chứng cứ, nhật ký, kết quả đối chiếu) không có Sửa/Xóa trực tiếp theo thiết kế (báo cáo §14.1).

### AUT – Tài khoản, Onboarding & Bối cảnh việc làm

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| WorkerProfile / EmploymentContext | UC-AUT-01, UC-AUT-02, UC-AUT-03, UC-AUT-04, UC-DSH-01, UC-SEC-01, UC-SUP-14 | UC-AUT-01, UC-AUT-02, UC-AUT-03, UC-AUT-04, UC-DSH-01, UC-SEC-01, UC-SUP-14 | UC-AUT-01, UC-AUT-02, UC-AUT-03, UC-SEC-01 | UC-AUT-01, UC-AUT-03, UC-AUT-04, UC-SEC-01 | UC-SEC-01 | UC-SUP-14 | UC-DSH-01 | — | UC-DSH-01 | Không phát hiện | Đủ vòng đời cơ bản. |
| SpecialistProfile | UC-AUT-05 | UC-AUT-05 | UC-AUT-05 | UC-AUT-05 | — | — | — | UC-AUT-05 | — | Hủy/thu hồi/lưu trữ (CẦN XÁC NHẬN) | Cần rà soát các thao tác còn thiếu ở cột bên trái. |

### DSH – Tổng quan, Thông báo & Hành trình

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Notification / TodoItem | UC-DSH-01, UC-DSH-02 | UC-DSH-01, UC-DSH-02 | — | UC-DSH-02 | — | — | UC-DSH-01 | — | UC-DSH-01 | Không phát hiện | Đủ vòng đời cơ bản. |
| SyncState | UC-DSH-03 | UC-DSH-03 | — | — | — | — | — | — | — | Không phát hiện | Bất biến theo thiết kế: Sửa/Xóa trực tiếp không áp dụng; đính chính bằng bản ghi mới. |

### CON – Contract DNA

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Contract / ContractVersion / ContractClause | UC-CON-01, UC-CON-02, UC-CON-03, UC-CON-04, UC-TWN-02 | UC-CON-01, UC-CON-02, UC-CON-03, UC-CON-04, UC-TWN-02 | UC-CON-01, UC-CON-03, UC-CON-04, UC-TWN-02 | UC-CON-02 | — | — | UC-CON-04, UC-TWN-02 | — | UC-CON-03 | Hủy/thu hồi/lưu trữ (CẦN XÁC NHẬN); Tìm kiếm/lọc (CẦN XÁC NHẬN) | Cần rà soát các thao tác còn thiếu ở cột bên trái. |

### LOG – Work Log

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| WorkEvent / WorkPeriodSnapshot | UC-DSH-01, UC-EVI-04, UC-LOG-01, UC-LOG-02, UC-LOG-03, UC-LOG-04, UC-PAY-02, UC-PAY-04 | UC-DSH-01, UC-EVI-04, UC-LOG-01, UC-LOG-02, UC-LOG-03, UC-LOG-04, UC-PAY-02, UC-PAY-04 | UC-EVI-04, UC-LOG-01, UC-LOG-02, UC-LOG-04, UC-PAY-04 | UC-LOG-01 | UC-LOG-01 | UC-LOG-03 | UC-DSH-01, UC-LOG-03, UC-PAY-02 | — | UC-DSH-01 | Không phát hiện | Đủ vòng đời cơ bản. |

### PAY – PayGuard AI

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Payslip / PaymentReceived / ReconcileRun / Finding | UC-AGT-02, UC-DSH-01, UC-PAY-01, UC-PAY-02, UC-PAY-03, UC-PAY-04, UC-SUP-06 | UC-AGT-02, UC-DSH-01, UC-PAY-01, UC-PAY-02, UC-PAY-03, UC-PAY-04, UC-SUP-06 | UC-AGT-02, UC-PAY-01, UC-PAY-03, UC-PAY-04 | UC-PAY-01 | — | — | UC-DSH-01, UC-PAY-02 | UC-AGT-02, UC-PAY-03 | UC-DSH-01 | Tìm kiếm/lọc (CẦN XÁC NHẬN) | Bất biến theo thiết kế: Sửa/Xóa trực tiếp không áp dụng; đính chính bằng bản ghi mới. |

### GRD – GuardProof – Kiểm chứng nhận định

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Assertion / TraceBundle | UC-AGT-01, UC-GRD-01, UC-LEG-03, UC-PAY-04, UC-SUP-06, UC-SUP-08 | UC-AGT-01, UC-GRD-01, UC-LEG-03, UC-PAY-04, UC-SUP-06, UC-SUP-08 | UC-AGT-01, UC-PAY-04 | — | — | — | UC-SUP-08 | — | UC-GRD-01, UC-LEG-03 | Tìm kiếm/lọc (CẦN XÁC NHẬN) | Bất biến theo thiết kế: Sửa/Xóa trực tiếp không áp dụng; đính chính bằng bản ghi mới. |

### EVI – Evidence Vault & Case Pack

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| EvidenceItem / EvidenceLogCheckpoint / CasePack | UC-DSH-01, UC-EVI-01, UC-EVI-02, UC-EVI-03, UC-EVI-04, UC-LOG-02, UC-SUP-05, UC-SUP-08 | UC-DSH-01, UC-EVI-01, UC-EVI-02, UC-EVI-03, UC-EVI-04, UC-LOG-02, UC-SUP-05, UC-SUP-08 | UC-EVI-01, UC-EVI-03, UC-EVI-04, UC-LOG-02 | — | — | UC-EVI-02, UC-EVI-03, UC-SUP-05 | UC-DSH-01, UC-EVI-02, UC-EVI-03, UC-SUP-08 | — | UC-DSH-01, UC-EVI-03 | Không phát hiện | Bất biến theo thiết kế: Sửa/Xóa trực tiếp không áp dụng; đính chính bằng bản ghi mới. |

### SHR – Chia sẻ & Đồng ý (Consent)

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Grant / ShareLogEntry | UC-DBT-04, UC-DBT-05, UC-DBT-06, UC-RAD-02, UC-SHR-01, UC-SHR-02, UC-SUP-01, UC-SUP-05 | UC-DBT-04, UC-DBT-05, UC-DBT-06, UC-RAD-02, UC-SHR-01, UC-SHR-02, UC-SUP-01, UC-SUP-05 | UC-DBT-04, UC-SHR-01, UC-SUP-01 | UC-DBT-05, UC-SHR-02 | UC-DBT-05, UC-SHR-02 | UC-RAD-02, UC-SUP-05 | — | UC-DBT-04, UC-SHR-01, UC-SUP-01 | UC-DBT-04, UC-DBT-05, UC-RAD-02, UC-SHR-02 | Không phát hiện | Bất biến theo thiết kế: Sửa/Xóa trực tiếp không áp dụng; đính chính bằng bản ghi mới. |

### LEG – Legal Compass

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| LegalQuery / LawPackLocal | UC-LEG-01, UC-LEG-02, UC-LEG-03, UC-SUP-10 | UC-LEG-01, UC-LEG-02, UC-LEG-03, UC-SUP-10 | UC-LEG-01 | — | — | UC-LEG-01, UC-SUP-10 | UC-LEG-01 | — | UC-LEG-02, UC-LEG-03 | Sửa (CẦN XÁC NHẬN: có chủ đích không?); Hủy/thu hồi/lưu trữ (CẦN XÁC NHẬN) | Cần rà soát các thao tác còn thiếu ở cột bên trái. |

### AGT – Rights Agent

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AgentSession / Draft | UC-AGT-01, UC-AGT-02, UC-AGT-03, UC-PAY-03 | UC-AGT-01, UC-AGT-02, UC-AGT-03, UC-PAY-03 | UC-AGT-01, UC-AGT-02, UC-PAY-03 | — | — | — | — | UC-AGT-02, UC-PAY-03 | — | Sửa (CẦN XÁC NHẬN: có chủ đích không?); Hủy/thu hồi/lưu trữ (CẦN XÁC NHẬN); Tìm kiếm/lọc (CẦN XÁC NHẬN) | Cần rà soát các thao tác còn thiếu ở cột bên trái. |

### SUP – Support Center & Support Workspace

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| SupportCase / CaseMessage | UC-SUP-01, UC-SUP-02, UC-SUP-03, UC-SUP-04, UC-SUP-05, UC-SUP-06, UC-SUP-07, UC-SUP-08, UC-SUP-11, UC-SUP-12, UC-SUP-13 | UC-SUP-01, UC-SUP-02, UC-SUP-03, UC-SUP-04, UC-SUP-05, UC-SUP-06, UC-SUP-07, UC-SUP-08, UC-SUP-11, UC-SUP-12, UC-SUP-13 | UC-SUP-01, UC-SUP-02, UC-SUP-07, UC-SUP-11, UC-SUP-13 | UC-SUP-02, UC-SUP-03, UC-SUP-04, UC-SUP-11, UC-SUP-12, UC-SUP-13 | UC-SUP-13 | UC-SUP-03, UC-SUP-05 | UC-SUP-08, UC-SUP-12, UC-SUP-13 | UC-SUP-01, UC-SUP-04, UC-SUP-07, UC-SUP-12 | UC-SUP-02, UC-SUP-04, UC-SUP-07 | Không phát hiện | Đủ vòng đời cơ bản. |
| SupportDirectoryQuery | UC-SUP-14 | UC-SUP-14 | — | — | — | UC-SUP-14 | — | — | — | Không phát hiện | Đủ vòng đời cơ bản. |
| SupportChannel | UC-SUP-14 | UC-SUP-14 | — | — | — | UC-SUP-14 | — | — | — | Không phát hiện | Đủ vòng đời cơ bản. |

### TWN – Salary Twin

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Scenario | UC-CON-04, UC-DBT-02, UC-DBT-03, UC-TWN-01, UC-TWN-02 | UC-CON-04, UC-DBT-02, UC-DBT-03, UC-TWN-01, UC-TWN-02 | UC-CON-04, UC-DBT-02, UC-DBT-03, UC-TWN-01, UC-TWN-02 | UC-DBT-02, UC-TWN-01 | UC-DBT-02 | — | UC-CON-04, UC-DBT-03, UC-TWN-01, UC-TWN-02 | — | — | Tìm kiếm/lọc (CẦN XÁC NHẬN) | Cần rà soát các thao tác còn thiếu ở cột bên trái. |

### CST – Cost Ledger

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| CostItem | UC-CST-01, UC-CST-02 | UC-CST-01, UC-CST-02 | UC-CST-01 | UC-CST-01 | UC-CST-01 | — | UC-CST-01, UC-CST-02 | — | — | Không phát hiện | Đủ vòng đời cơ bản. |

### DBT – Debt & Family

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Loan / FundGoal / FamilyGrant | UC-DBT-01, UC-DBT-02, UC-DBT-03, UC-DBT-04, UC-DBT-05, UC-DBT-06 | UC-DBT-01, UC-DBT-02, UC-DBT-03, UC-DBT-04, UC-DBT-05, UC-DBT-06 | UC-DBT-01, UC-DBT-02, UC-DBT-03, UC-DBT-04 | UC-DBT-01, UC-DBT-02, UC-DBT-05 | UC-DBT-01, UC-DBT-02, UC-DBT-05 | — | UC-DBT-01, UC-DBT-03 | UC-DBT-04 | UC-DBT-04, UC-DBT-05 | Tìm kiếm/lọc (CẦN XÁC NHẬN) | Cần rà soát các thao tác còn thiếu ở cột bên trái. |

### RAD – Wage Radar

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| RadarConsent / RadarReport / RadarAggregate | UC-RAD-01, UC-RAD-02, UC-RAD-03, UC-RAD-04, UC-RAD-05 | UC-RAD-01, UC-RAD-02, UC-RAD-03, UC-RAD-04, UC-RAD-05 | UC-RAD-01, UC-RAD-04 | UC-RAD-01, UC-RAD-04 | UC-RAD-01 | UC-RAD-02 | — | UC-RAD-04 | UC-RAD-01, UC-RAD-02 | Không phát hiện | Bất biến theo thiết kế: Sửa/Xóa trực tiếp không áp dụng; đính chính bằng bản ghi mới. |

### SEC – Bảo mật & Quyền riêng tư (User)

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AppLock / RecoveryKit / PrivacySetting | UC-SEC-01, UC-SEC-02, UC-SEC-03 | UC-SEC-01, UC-SEC-02, UC-SEC-03 | UC-SEC-01, UC-SEC-02 | UC-SEC-01, UC-SEC-03 | UC-SEC-01, UC-SEC-04 | — | UC-SEC-04 | — | — | Tìm kiếm/lọc (CẦN XÁC NHẬN) | Cần rà soát các thao tác còn thiếu ở cột bên trái. |

### ERR – Employment Rights Reconstruction (nâng cấp)

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ConstraintModel / Hypothesis / EvidenceQuestion | UC-ERR-01, UC-ERR-02 | UC-ERR-01, UC-ERR-02 | UC-ERR-02 | UC-ERR-02 | — | — | UC-ERR-01 | — | UC-ERR-02 | Không phát hiện | Bất biến theo thiết kế: Sửa/Xóa trực tiếp không áp dụng; đính chính bằng bản ghi mới. |

### RCN – Rights Continuity Navigator (nâng cấp)

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| TransitionPlan / Scenario | UC-RCN-01, UC-RCN-02, UC-SUP-09 | UC-RCN-01, UC-RCN-02, UC-SUP-09 | UC-RCN-01, UC-SUP-09 | — | — | UC-RCN-01 | UC-RCN-01 | UC-RCN-02, UC-SUP-09 | — | Sửa (CẦN XÁC NHẬN: có chủ đích không?); Hủy/thu hồi/lưu trữ (CẦN XÁC NHẬN) | Cần rà soát các thao tác còn thiếu ở cột bên trái. |

### KNW – Knowledge Admin & Law Pack Studio

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| LegalSource / Rule / LawPack / LawPackVersion | UC-KNW-01, UC-KNW-02, UC-KNW-03, UC-KNW-04, UC-KNW-05, UC-LEG-01, UC-LEG-02 | UC-KNW-01, UC-KNW-02, UC-KNW-03, UC-KNW-04, UC-KNW-05, UC-LEG-01, UC-LEG-02 | UC-KNW-01, UC-KNW-02, UC-KNW-05, UC-LEG-01 | UC-KNW-01, UC-KNW-02 | UC-KNW-01 | UC-LEG-01 | UC-LEG-01 | UC-KNW-04, UC-KNW-05 | UC-KNW-02, UC-KNW-05, UC-LEG-02 | Không phát hiện | Đủ vòng đời cơ bản. |

### IMP – Legal Impact Lab

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ImpactRun | UC-IMP-01, UC-IMP-02 | UC-IMP-01, UC-IMP-02 | — | — | — | — | UC-IMP-01 | UC-IMP-02 | UC-IMP-01 | Không phát hiện | Đủ vòng đời cơ bản. |

### AIS – Intelligence Studio – Giám sát AI

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ModelRegistry / EvalRun | UC-AIS-01, UC-AIS-02, UC-AIS-03 | UC-AIS-01, UC-AIS-02, UC-AIS-03 | UC-AIS-02, UC-AIS-03 | UC-AIS-02 | UC-AIS-02 | — | UC-AIS-01, UC-AIS-03 | — | UC-AIS-02, UC-AIS-03 | Tìm kiếm/lọc (CẦN XÁC NHẬN) | Cần rà soát các thao tác còn thiếu ở cột bên trái. |

### ADM – Quản trị hệ thống & Tổ chức

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Account / Organization / Membership / Permission | UC-ADM-01, UC-ADM-02, UC-ADM-03, UC-ADM-04, UC-ADM-05, UC-ADM-07, UC-AGT-03, UC-AUT-05, UC-SUP-11, UC-SUP-13, UC-SUP-14 | UC-ADM-01, UC-ADM-02, UC-ADM-03, UC-ADM-04, UC-ADM-05, UC-ADM-07, UC-AGT-03, UC-AUT-05, UC-SUP-11, UC-SUP-13, UC-SUP-14 | UC-ADM-02, UC-ADM-03, UC-ADM-04, UC-ADM-05, UC-ADM-07, UC-AUT-05, UC-SUP-11, UC-SUP-13 | UC-ADM-01, UC-ADM-02, UC-ADM-03, UC-ADM-04, UC-ADM-05, UC-ADM-07, UC-AUT-05, UC-SUP-11, UC-SUP-13 | UC-ADM-02, UC-ADM-04, UC-ADM-05, UC-ADM-07, UC-SUP-13 | UC-ADM-01, UC-SUP-14 | UC-SUP-13 | UC-ADM-03, UC-AUT-05 | — | Không phát hiện | Đủ vòng đời cơ bản. |

### AUD – Bảo mật, Kiểm toán & Khóa

| Đối tượng dữ liệu | Xem danh sách | Xem chi tiết | Thêm | Sửa | Xóa/Hủy | Tìm kiếm/Lọc | Import/Export | Duyệt & xử lý | Lịch sử | Chức năng còn thiếu | Nhận xét BA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| AuditLog / ConsentPolicy / SigningKey | UC-ADM-01, UC-ADM-06, UC-AUD-01, UC-AUD-02, UC-AUD-03, UC-AUD-04, UC-KNW-05 | UC-ADM-01, UC-ADM-06, UC-AUD-01, UC-AUD-02, UC-AUD-03, UC-AUD-04, UC-KNW-05 | UC-AUD-02, UC-AUD-03, UC-AUD-04, UC-KNW-05 | UC-ADM-01, UC-ADM-06, UC-AUD-02, UC-AUD-03, UC-AUD-04 | — | UC-ADM-01, UC-ADM-06, UC-AUD-01 | UC-AUD-01 | UC-AUD-02, UC-KNW-05 | UC-AUD-01, UC-KNW-05 | Không phát hiện | Bất biến theo thiết kế: Sửa/Xóa trực tiếp không áp dụng; đính chính bằng bản ghi mới. |

## 12. Data Requirements

**Vùng tin cậy:** Z0 thiết bị (cục bộ); Z1 Cổng đồng ý; Z2 máy chủ khu vực (bản mã, grant, tổ chức); Z3 registry công khai (gói luật ký số, không dữ liệu cá nhân).

| Mã trường | Phân hệ | Tên trường | Field | Kiểu | Bắt buộc | Quy tắc | Độ nhạy cảm | Nguồn căn cứ | Thực thể | Nơi lưu/vùng | UC sử dụng | Dòng Excel (04) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| F-AUT-001 | AUT | Tên hiển thị | display_name | Text | Có | 1–100 ký tự; không bắt buộc là tên thật. | TB | Mockup | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-01, UC-AUT-02, UC-AUT-04 | 2 |
| F-AUT-002 | AUT | Ngôn ngữ giao diện | ui_language | Dropdown | Có | Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack). | Thấp | Báo cáo | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-01, UC-AUT-04 | 3 |
| F-AUT-003 | AUT | Quốc gia xuất phát | origin_country | Dropdown | Không | Thuộc danh mục quốc gia (Global master data). User được phép bỏ qua. | TB | Báo cáo | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-01, UC-SUP-14 | 4 |
| F-AUT-004 | AUT | Quốc gia nơi làm việc | work_country | Dropdown | Có | Thuộc danh mục quốc gia; quyết định Law Pack áp dụng. | TB | Báo cáo | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-01, UC-AUT-03, UC-SUP-14 | 5 |
| F-AUT-005 | AUT | Vùng/tỉnh/bang nơi làm việc | work_region | Dropdown | Không | Thuộc danh mục vùng của quốc gia đã chọn. | TB | Báo cáo | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-01, UC-AUT-03 | 6 |
| F-AUT-006 | AUT | Ngành/nhóm việc làm | industry | Dropdown | Không | Thuộc danh mục ngành (Industry Pack). | TB | Báo cáo | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-01, UC-AUT-03 | 7 |
| F-AUT-007 | AUT | Tình trạng lưu trú/giấy phép lao động | residence_status | Dropdown | Không | Thuộc danh mục tư cách của quốc gia; không bắt buộc, user có quyền bỏ qua. | Cao | Báo cáo | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-01, UC-AUT-03 | 8 |
| F-AUT-008 | AUT | Hạn hiệu lực giấy phép | residence_valid_to | Date | Không | Định dạng ngày ISO; không nhỏ hơn ngày bắt đầu hiệu lực (nếu có). | Cao | Đề xuất | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-03 | 9 |
| F-AUT-009 | AUT | Đơn vị tiền quê nhà | currency_home | Dropdown | Không | Mã ISO 4217. | Thấp | Mockup | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-01 | 10 |
| F-AUT-010 | AUT | Đơn vị tiền nơi làm việc | currency_work | Dropdown | Có | Mã ISO 4217. | Thấp | Mockup | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-01 | 11 |
| F-AUT-011 | AUT | Ngày hiệu lực bối cảnh | context_effective_from | Date | Có | Không được trùng khoảng với bản ghi bối cảnh khác của cùng người; lưu lịch sử, không ghi đè. | TB | Báo cáo | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-03 | 12 |
| F-AUT-012 | AUT | Giai đoạn hành trình | journey_stage | Dropdown | Có | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. | Thấp | Mockup | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-01, UC-AUT-03, UC-DSH-01 | 13 |
| F-AUT-013 | AUT | Phương thức xác thực | auth_method | Dropdown | Có | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). | Cao | Báo cáo | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-02, UC-SEC-01 | 14 |
| F-AUT-014 | AUT | Mã tổ chức của tài khoản | org_id | UUID | Không | Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh. | TB | Đề xuất | WorkerProfile / EmploymentContext | Z0 cục bộ; không tự đồng bộ lên đám mây | UC-AUT-02 | 15 |
| F-DSH-001 | DSH | Loại thông báo | notif_type | Dropdown | Có | Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống. | Thấp | Đề xuất | Notification / TodoItem | Z0 (cục bộ); thông báo đẩy dùng nội dung trung tính | UC-DSH-02 | 16 |
| F-DSH-002 | DSH | Lý do hiển thị | notif_reason | Text | Có | Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội. | TB | Báo cáo | Notification / TodoItem | Z0 (cục bộ); thông báo đẩy dùng nội dung trung tính | UC-DSH-02 | 17 |
| F-DSH-003 | DSH | Trạng thái thông báo | notif_status | Dropdown | Có | Mới / Đã đọc / Đã xử lý / Đã bỏ qua. | Thấp | Đề xuất | Notification / TodoItem | Z0 (cục bộ); thông báo đẩy dùng nội dung trung tính | UC-DSH-02 | 18 |
| F-DSH-004 | DSH | Tên việc cần làm | todo_title | Text | Có | Tối đa 200 ký tự; sinh từ kết quả kiểm tra hoặc do user thêm. | TB | Mockup | Notification / TodoItem | Z0 (cục bộ); thông báo đẩy dùng nội dung trung tính | UC-DSH-01 | 19 |
| F-DSH-005 | DSH | Hạn việc | todo_due | Date | Không | Không nhỏ hơn ngày tạo. | Thấp | Đề xuất | Notification / TodoItem | Z0 (cục bộ); thông báo đẩy dùng nội dung trung tính | UC-DSH-01 | 20 |
| F-DSH-006 | DSH | Tiến độ hồ sơ | profile_progress | Text | Không | Dạng x/y mục; chỉ đọc, hệ thống tính. | Thấp | Mockup | Notification / TodoItem | Z0 (cục bộ); thông báo đẩy dùng nội dung trung tính | UC-DSH-01 | 21 |
| F-CON-001 | CON | Mã hợp đồng | contract_id | UUID | Có | Hệ thống sinh, duy nhất, bất biến. | Thấp | Đề xuất | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01 | 22 |
| F-CON-002 | CON | Tệp hợp đồng (ảnh/PDF) | contract_file | File | Có | PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên. | Cao | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01, UC-CON-04 | 23 |
| F-CON-003 | CON | Số phiên bản hợp đồng/phụ lục | contract_version_no | Integer | Có | Tăng dần theo từng hợp đồng; không ghi đè bản cũ. | TB | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01, UC-CON-03 | 24 |
| F-CON-004 | CON | Bên ký (bên sử dụng lao động) | contract_party | Text | Có | Trích xuất có nguồn; user xác nhận. | Cao | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01 | 25 |
| F-CON-005 | CON | Thời hạn hợp đồng | contract_term | Text | Có | Có đơn vị (tháng/năm) hoặc ngày bắt đầu–kết thúc; user xác nhận. | TB | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01 | 26 |
| F-CON-006 | CON | Đơn vị lương và mức lương | contract_wage_unit | Decimal | Có | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. | Cao | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01, UC-CON-02, UC-CON-04, UC-TWN-02 | 27 |
| F-CON-007 | CON | Điều khoản tăng ca (giờ tối đa, hệ số) | contract_overtime_rule | Text | Không | Trích xuất có nguồn; hệ số là số thập phân > 0. | TB | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01, UC-CON-02 | 28 |
| F-CON-008 | CON | Kỳ chốt công & ngày trả lương | contract_pay_cycle | Text | Có | Chốt ngày (1–31) và ngày trả; kỳ lương dùng khoảng nửa mở. | TB | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01 | 29 |
| F-CON-009 | CON | Điều khoản khấu trừ | contract_deduction | Text | Không | Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền. | TB | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01, UC-CON-02 | 30 |
| F-CON-010 | CON | Điều khoản nghỉ phép | contract_leave | Text | Không | Số ngày/năm. | Thấp | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01 | 31 |
| F-CON-011 | CON | Điều khoản chấm dứt/thông báo trước | contract_termination | Text | Không | Số ngày báo trước. | TB | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01 | 32 |
| F-CON-012 | CON | Điều khoản phí/giữ giấy tờ | contract_fee_clause | Text | Không | Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát. | Cao | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01, UC-CON-04 | 33 |
| F-CON-013 | CON | Nguồn điều khoản (trang, dòng) | clause_source_ref | Text | Có | Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. | Thấp | Mockup | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01, UC-CON-02, UC-CON-03 | 34 |
| F-CON-014 | CON | Trạng thái xác nhận điều khoản | clause_confirm_status | Dropdown | Có | Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính. | Thấp | Mockup | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-01, UC-CON-02 | 35 |
| F-CON-015 | CON | Loại thay đổi giữa hai phiên bản | clause_diff_type | Dropdown | Có | Thêm / Bỏ / Thay đổi / Chưa ghép được. | Thấp | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-03 | 36 |
| F-CON-016 | CON | Bản dịch song ngữ | contract_translation | Text | Không | Chỉ hỗ trợ; luôn hiển thị đoạn gốc; bản dịch chưa được chuyên gia xác nhận phải gắn nhãn. | TB | Báo cáo | Contract / ContractVersion / ContractClause | Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng | UC-CON-02 | 37 |
| F-LOG-001 | LOG | Mã sự kiện làm việc | event_id | UUID | Có | Hệ thống sinh; duy nhất. | Thấp | Đề xuất | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-01 | 38 |
| F-LOG-002 | LOG | Loại sự kiện | event_type | Dropdown | Có | Ca làm / Giờ nghỉ / Làm thêm / Nghỉ phép / Sự kiện khác. | Thấp | Báo cáo | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-01 | 39 |
| F-LOG-003 | LOG | Thời điểm bắt đầu | event_start | DateTime | Có | ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm. | TB | Mockup | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-01, UC-LOG-04 | 40 |
| F-LOG-004 | LOG | Thời điểm kết thúc | event_end | DateTime | Có | Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý. | TB | Mockup | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-01, UC-LOG-04 | 41 |
| F-LOG-005 | LOG | Múi giờ IANA | event_timezone | Text | Có | Giá trị IANA hợp lệ (vd Asia/Tokyo). | Thấp | Báo cáo | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-01 | 42 |
| F-LOG-006 | LOG | Thời lượng (giờ) | event_duration | Decimal | Không | Hệ thống tính; chỉ đọc. | Thấp | Mockup | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-01, UC-LOG-03 | 43 |
| F-LOG-007 | LOG | Mức nguồn | event_source_level | Dropdown | Có | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. | TB | Báo cáo | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-01, UC-LOG-02, UC-LOG-03 | 44 |
| F-LOG-008 | LOG | Bằng chứng đính kèm (ảnh bảng chấm công/tin nhắn) | event_attachment | File | Không | Ảnh/văn bản; liên kết tới Evidence Vault. | Cao | Mockup | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-02 | 45 |
| F-LOG-009 | LOG | Ghi chú sự kiện | event_note | Text | Không | Tối đa 500 ký tự. | TB | Đề xuất | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-01 | 46 |
| F-LOG-010 | LOG | Ngày bắt đầu kỳ lương | period_start | Date | Có | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. | Thấp | Mockup | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-DSH-01, UC-LOG-03, UC-PAY-02 | 47 |
| F-LOG-011 | LOG | Ngày kết thúc kỳ lương | period_end | Date | Có | Lớn hơn ngày bắt đầu. | Thấp | Mockup | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-DSH-01, UC-LOG-03, UC-PAY-02 | 48 |
| F-LOG-012 | LOG | Trạng thái khóa kỳ | period_lock_status | Dropdown | Có | Mở / Đã khóa (snapshot) / Cần tính lại. | Thấp | Báo cáo | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-04, UC-PAY-04 | 49 |
| F-LOG-013 | LOG | Lý do hiệu chỉnh | correction_reason | Text | Có | Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ. | TB | Báo cáo | WorkEvent / WorkPeriodSnapshot | Z0 cục bộ; ghi ngoại tuyến | UC-LOG-04, UC-EVI-04 | 50 |
| F-PAY-001 | PAY | Ảnh/PDF phiếu lương | payslip_file | File | Có | JPG/PNG/PDF; xử lý trên máy. | Cao | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 51 |
| F-PAY-002 | PAY | Kỳ lương của phiếu | payslip_period | Text | Có | Khoảng nửa mở, ví dụ 21/10 → 20/11. | Thấp | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 52 |
| F-PAY-003 | PAY | Lương cơ bản | payslip_base_pay | Decimal | Có | Số thập phân chính xác ≥ 0; có đơn vị tiền. | Cao | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 53 |
| F-PAY-004 | PAY | Tiền làm thêm | payslip_overtime_pay | Decimal | Không | ≥ 0. | Cao | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 54 |
| F-PAY-005 | PAY | Phụ cấp | payslip_allowance | Decimal | Không | ≥ 0. | Cao | Báo cáo | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 55 |
| F-PAY-006 | PAY | Thưởng | payslip_bonus | Decimal | Không | ≥ 0. | Cao | Báo cáo | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 56 |
| F-PAY-007 | PAY | Thuế và bảo hiểm | payslip_tax_insurance | Decimal | Không | ≥ 0. | Cao | Báo cáo | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 57 |
| F-PAY-008 | PAY | Khoản khấu trừ | payslip_deduction | Decimal | Không | ≥ 0; ghi rõ loại khấu trừ. | Cao | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 58 |
| F-PAY-009 | PAY | Tổng lương gộp | payslip_gross | Decimal | Có | Kiểm khép kín số học: gộp − khấu trừ = thực nhận ghi trên phiếu. | Cao | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 59 |
| F-PAY-010 | PAY | Thực nhận ghi trên phiếu | payslip_net_stated | Decimal | Có | Số thập phân chính xác. | Cao | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 60 |
| F-PAY-011 | PAY | Số tiền thực nhận (đã nhận) | payment_received_amount | Decimal | Không | Hỗ trợ nhiều khoản thanh toán trong một kỳ; khoản chưa nhận không được coi là 0. | Cao | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 61 |
| F-PAY-012 | PAY | Ngày thanh toán | payment_date | Date | Có | Ngày hợp lệ. | TB | Báo cáo | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-01 | 62 |
| F-PAY-013 | PAY | Trạng thái hạng mục đối chiếu | reconcile_item_status | Dropdown | Có | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. | Thấp | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-DSH-01, UC-PAY-02, UC-PAY-03, UC-SUP-06 | 63 |
| F-PAY-014 | PAY | Chênh lệch quan sát | reconcile_diff | Decimal | Không | Hệ thống tính từ hai nguồn trên cùng cơ sở; không tự kết luận vi phạm. | Cao | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-02 | 64 |
| F-PAY-015 | PAY | Giả thuyết nguyên nhân | reconcile_hypothesis | Text | Không | Chọn từ danh mục giả thuyết đã kiểm duyệt (kỳ chốt, ca qua ngày, hoàn ứng, nhiều đợt, lỗi nhận dạng...). | TB | Báo cáo | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-02 | 65 |
| F-PAY-016 | PAY | Mã băm lần chạy đối chiếu | reconcile_run_hash | Hash | Có | Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. | Thấp | Báo cáo | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-02, UC-PAY-04 | 66 |
| F-PAY-017 | PAY | Nội dung câu hỏi nháp | draft_question | Text | Không | Sinh từ mẫu đã duyệt, không buộc tội; user xem và sửa trước khi gửi. | TB | Mockup | Payslip / PaymentReceived / ReconcileRun / Finding | Z0 cục bộ | UC-PAY-03, UC-AGT-02 | 67 |
| F-GRD-001 | GRD | Mã nhận định | assertion_id | UUID | Có | Duy nhất. | Thấp | Báo cáo | Assertion / TraceBundle | Z0 cục bộ | UC-GRD-01 | 68 |
| F-GRD-002 | GRD | Trạng thái nhận định | assertion_status | Dropdown | Có | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. | Thấp | Mockup | Assertion / TraceBundle | Z0 cục bộ | UC-PAY-04, UC-GRD-01, UC-LEG-03, UC-AGT-01, UC-SUP-06, UC-SUP-08 | 69 |
| F-GRD-003 | GRD | Tham chiếu chứng cứ | assertion_evidence_refs | Text | Có | Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ. | Thấp | Báo cáo | Assertion / TraceBundle | Z0 cục bộ | UC-GRD-01 | 70 |
| F-GRD-004 | GRD | Quy tắc và phiên bản được dẫn | assertion_rule_ref | Text | Không | Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi. | Thấp | Báo cáo | Assertion / TraceBundle | Z0 cục bộ | UC-GRD-01 | 71 |
| F-GRD-005 | GRD | Mã băm dấu vết phép tính | assertion_trace_hash | Hash | Có | Chạy lại từ snapshot phải ra cùng mã băm. | Thấp | Báo cáo | Assertion / TraceBundle | Z0 cục bộ | UC-GRD-01 | 72 |
| F-GRD-006 | GRD | Dữ liệu thiếu và giới hạn | assertion_missing_data | Text | Có | Bắt buộc nêu trong câu hiển thị. | Thấp | Báo cáo | Assertion / TraceBundle | Z0 cục bộ | UC-GRD-01 | 73 |
| F-EVI-001 | EVI | Mã mục chứng cứ | evidence_id | UUID | Có | Duy nhất. | Thấp | Đề xuất | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-EVI-01 | 74 |
| F-EVI-002 | EVI | Loại chứng cứ | evidence_type | Dropdown | Có | Hợp đồng / Phiếu lương / Bảng chấm công / Tin nhắn / Biên lai / Khác. | Thấp | Mockup | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-EVI-01 | 75 |
| F-EVI-003 | EVI | Tệp chứng cứ | evidence_file | File | Có | Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. | Cao | Báo cáo | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-LOG-02, UC-EVI-01, UC-EVI-04 | 76 |
| F-EVI-004 | EVI | Ngày của chứng cứ | evidence_date | Date | Có | Ngày hợp lệ. | TB | Mockup | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-EVI-01 | 77 |
| F-EVI-005 | EVI | Mã băm nội dung | evidence_hash | Hash | Có | Hệ thống sinh sau khi chuẩn hóa nội dung. | Thấp | Mockup | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-LOG-02, UC-EVI-01, UC-EVI-02 | 78 |
| F-EVI-006 | EVI | Vị trí trong chuỗi | evidence_chain_index | Integer | Có | Tăng dần; sửa một mục làm đứt chuỗi. | Thấp | Mockup | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-DSH-01, UC-EVI-01, UC-EVI-02 | 79 |
| F-EVI-007 | EVI | Chữ ký điểm kiểm | evidence_checkpoint_sig | Hash | Có | Ký bằng khóa ký thiết bị. | Thấp | Báo cáo | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-EVI-01, UC-EVI-02, UC-SUP-08 | 80 |
| F-EVI-008 | EVI | Dấu thời gian ngoài (tùy chọn) | evidence_timestamp_ext | Boolean | Không | Mặc định tắt; khi bật chỉ gửi mã băm. | Thấp | Mockup | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-EVI-02 | 81 |
| F-EVI-009 | EVI | Mục được đính chính | evidence_correction_of | UUID | Không | Bắt buộc với bản đính chính; bản đính chính là bản ghi mới. | Thấp | Báo cáo | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-EVI-04 | 82 |
| F-EVI-010 | EVI | Mã Case Pack | casepack_id | UUID | Có | Duy nhất. | Thấp | Đề xuất | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-EVI-03 | 83 |
| F-EVI-011 | EVI | Mục được chọn vào gói | casepack_selected_items | Text | Có | Chỉ gồm mục user bật; phần còn lại giữ kín bằng cam kết theo trường. | Cao | Mockup | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-EVI-03 | 84 |
| F-EVI-012 | EVI | Cam kết mã băm theo trường | casepack_field_commit | Hash | Có | Bản che chỉ tiết lộ trường được chọn. | Thấp | Mockup | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-EVI-03, UC-SUP-05 | 85 |
| F-EVI-013 | EVI | Ngôn ngữ Case Pack | casepack_language | Dropdown | Có | Ngôn ngữ user + ngôn ngữ nơi làm việc; bản dịch chưa xác nhận phải gắn nhãn. | Thấp | Báo cáo | EvidenceItem / EvidenceLogCheckpoint / CasePack | Z0 cục bộ và vault; bản xuất tách khỏi bản gốc | UC-EVI-03 | 86 |
| F-SHR-001 | SHR | Mã grant | grant_id | UUID | Có | Duy nhất. | Thấp | Đề xuất | Grant / ShareLogEntry | Z2 (bản mã, grant); nhật ký Z1 cục bộ | UC-SHR-01, UC-SUP-01 | 87 |
| F-SHR-002 | SHR | Người nhận (chuyên viên/tổ chức/người thân) | grant_recipient | Text | Có | Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh. | TB | Báo cáo | Grant / ShareLogEntry | Z2 (bản mã, grant); nhật ký Z1 cục bộ | UC-SHR-01 | 88 |
| F-SHR-003 | SHR | Mục đích chia sẻ | grant_purpose | Text | Có | Bắt buộc; hiển thị cho người nhận. | TB | Báo cáo | Grant / ShareLogEntry | Z2 (bản mã, grant); nhật ký Z1 cục bộ | UC-SHR-01 | 89 |
| F-SHR-004 | SHR | Hạn truy cập | grant_expiry | Date | Có | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. | Thấp | Mockup | Grant / ShareLogEntry | Z2 (bản mã, grant); nhật ký Z1 cục bộ | UC-SHR-01, UC-SHR-02, UC-DBT-06 | 90 |
| F-SHR-005 | SHR | Phạm vi chia sẻ (danh sách trường) | grant_scope | Text | Có | Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. | Cao | Báo cáo | Grant / ShareLogEntry | Z2 (bản mã, grant); nhật ký Z1 cục bộ | UC-SHR-01, UC-SUP-05 | 91 |
| F-SHR-006 | SHR | Trạng thái grant | grant_status | Dropdown | Có | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. | Thấp | Mockup | Grant / ShareLogEntry | Z2 (bản mã, grant); nhật ký Z1 cục bộ | UC-SHR-01, UC-SHR-02, UC-DBT-04, UC-DBT-05 | 92 |
| F-SHR-007 | SHR | Mã so khớp khóa người nhận | grant_key_fingerprint | Text | Có | Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ. | Thấp | Báo cáo | Grant / ShareLogEntry | Z2 (bản mã, grant); nhật ký Z1 cục bộ | UC-SHR-01 | 93 |
| F-SHR-008 | SHR | Kết quả gửi | sharelog_result | Dropdown | Có | Đã gửi / Đã thu hồi / Bạn đã hủy. | Thấp | Mockup | Grant / ShareLogEntry | Z2 (bản mã, grant); nhật ký Z1 cục bộ | UC-SHR-02, UC-RAD-02 | 94 |
| F-LEG-001 | LEG | Câu hỏi tra cứu | legal_question | Text | Có | Văn bản tự do; không gửi ra ngoài thiết bị. | TB | Mockup | LegalQuery / LawPackLocal | Z0 (tra cứu cục bộ); Law Pack lưu đệm từ Z3 | UC-LEG-01, UC-SUP-10 | 95 |
| F-LEG-002 | LEG | Thời điểm phát sinh sự kiện | legal_event_date | Date | Không | Dùng để chọn phiên bản quy tắc theo hai trục thời gian. | TB | Báo cáo | LegalQuery / LawPackLocal | Z0 (tra cứu cục bộ); Law Pack lưu đệm từ Z3 | UC-LEG-01 | 96 |
| F-LEG-003 | LEG | Nhãn pháp lý | legal_result_label | Dropdown | Có | Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ. | Thấp | Mockup | LegalQuery / LawPackLocal | Z0 (tra cứu cục bộ); Law Pack lưu đệm từ Z3 | UC-LEG-01 | 97 |
| F-LEG-004 | LEG | Nguyên văn và nguồn chính thức | legal_source_text | Text | Có | Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực. | Thấp | Báo cáo | LegalQuery / LawPackLocal | Z0 (tra cứu cục bộ); Law Pack lưu đệm từ Z3 | UC-LEG-01, UC-SUP-10 | 98 |
| F-LEG-005 | LEG | Phiên bản Law Pack đã cài | lawpack_installed_version | Text | Có | Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. | Thấp | Mockup | LegalQuery / LawPackLocal | Z0 (tra cứu cục bộ); Law Pack lưu đệm từ Z3 | UC-LEG-01, UC-LEG-02, UC-LEG-03 | 99 |
| F-LEG-006 | LEG | Trạng thái phạm vi gói | lawpack_coverage_status | Dropdown | Có | Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu. | Thấp | Báo cáo | LegalQuery / LawPackLocal | Z0 (tra cứu cục bộ); Law Pack lưu đệm từ Z3 | UC-LEG-01, UC-LEG-02 | 100 |
| F-AGT-001 | AGT | Tin nhắn người dùng | agent_message | Text | Có | Chỉ truy cập dữ liệu đã cấp quyền; chống chèn lệnh từ tài liệu. | TB | Mockup | AgentSession / Draft | Z0 cục bộ | UC-AGT-01 | 101 |
| F-AGT-002 | AGT | Chế độ trả lời | agent_answer_mode | Dropdown | Có | Bật: mô hình chỉ diễn đạt kết quả có cấu trúc; Từ chối khi thiếu nguồn; Chỉ dùng dữ liệu trên máy. | Thấp | Mockup | AgentSession / Draft | Z0 cục bộ | UC-AGT-01 | 102 |
| F-AGT-003 | AGT | Mệnh đề đã kiểm | agent_proposition | Text | Có | Mỗi mệnh đề có trạng thái Đã kiểm hoặc Từ chối kết luận và liên kết căn cứ. | Thấp | Mockup | AgentSession / Draft | Z0 cục bộ | UC-AGT-01 | 103 |
| F-AGT-004 | AGT | Xác nhận hành động (gửi/chia sẻ/xóa) | agent_action_confirm | Boolean | Có | Mỗi hành động cần thao tác xác nhận riêng. | Thấp | Báo cáo | AgentSession / Draft | Z0 cục bộ | UC-PAY-03, UC-AGT-02 | 104 |
| F-AGT-005 | AGT | Dấu hiệu ép buộc/đe dọa/trả đũa | agent_distress_flag | Boolean | Không | Hệ thống đề xuất; user xác nhận; không tự gửi cảnh báo. | Cao | Báo cáo | AgentSession / Draft | Z0 cục bộ | UC-AGT-03 | 105 |
| F-SUP-001 | SUP | Mã ca | case_id | Text | Có | Dạng #nnnn, duy nhất. | Thấp | Mockup | SupportCase / CaseMessage | Z2 (metadata, bản mã); nội dung chỉ đọc qua grant | UC-SUP-01, UC-SUP-03 | 106 |
| F-SUP-002 | SUP | Trạng thái ca | case_status | Dropdown | Có | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. | Thấp | Mockup | SupportCase / CaseMessage | Z2 (metadata, bản mã); nội dung chỉ đọc qua grant | UC-SUP-01, UC-SUP-02, UC-SUP-03, UC-SUP-04, UC-SUP-06, UC-SUP-07, UC-SUP-11, UC-SUP-12, UC-SUP-13 | 107 |
| F-SUP-003 | SUP | Mức ưu tiên | case_priority | Dropdown | Không | Cao / Trung bình / Thấp (đã chốt, xem DEC-38). | Thấp | Đề xuất | SupportCase / CaseMessage | Z2 (metadata, bản mã); nội dung chỉ đọc qua grant | UC-SUP-04 | 108 |
| F-SUP-004 | SUP | Chuyên viên phụ trách | case_assignee | Text | Có | Thuộc cùng tổ chức, đã xác minh. | TB | Báo cáo | SupportCase / CaseMessage | Z2 (metadata, bản mã); nội dung chỉ đọc qua grant | UC-SUP-03, UC-SUP-04 | 109 |
| F-SUP-005 | SUP | Quyền đọc đến | case_read_until | Date | Có | Bằng hạn grant; hết hạn thì chỉ còn metadata. | Thấp | Mockup | SupportCase / CaseMessage | Z2 (metadata, bản mã); nội dung chỉ đọc qua grant | UC-SUP-03, UC-SUP-05 | 110 |
| F-SUP-006 | SUP | Nội dung phản hồi/yêu cầu bổ sung | case_message_body | Text | Có | Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ dễ hiểu. | TB | Mockup | SupportCase / CaseMessage | Z2 (metadata, bản mã); nội dung chỉ đọc qua grant | UC-SUP-02, UC-SUP-07 | 111 |
| F-SUP-007 | SUP | Mẫu phản hồi | case_template_id | Dropdown | Không | Chọn từ thư viện mẫu đã duyệt. | Thấp | Mockup | SupportCase / CaseMessage | Z2 (metadata, bản mã); nội dung chỉ đọc qua grant | UC-SUP-07, UC-SUP-13 | 112 |
| F-SUP-008 | SUP | Chuyên gia nhận ca | case_expert_id | Text | Không | Bắt buộc khi chuyển chuyên gia; có tư cách hành nghề đã xác minh. | TB | Báo cáo | SupportCase / CaseMessage | Z2 (metadata, bản mã); nội dung chỉ đọc qua grant | UC-SUP-11 | 113 |
| F-SUP-009 | SUP | Lý do đóng ca | case_close_reason | Text | Có | Bắt buộc khi đóng. | Thấp | Đề xuất | SupportCase / CaseMessage | Z2 (metadata, bản mã); nội dung chỉ đọc qua grant | UC-SUP-08, UC-SUP-12 | 114 |
| F-TWN-001 | TWN | Loại kịch bản | scenario_type | Dropdown | Có | Cơ sở / −10% / Mất làm thêm / Tùy chỉnh / Thuận lợi / Bất lợi. | Thấp | Mockup | Scenario | Z0 cục bộ | UC-TWN-01 | 115 |
| F-TWN-002 | TWN | Thu nhập gộp kỳ | scenario_income_gross | Decimal | Có | Lấy từ hợp đồng/kỳ đã đối chiếu hoặc user nhập; số thập phân chính xác. | Cao | Mockup | Scenario | Z0 cục bộ | UC-TWN-01, UC-TWN-02 | 116 |
| F-TWN-003 | TWN | Chi phí cố định | scenario_fixed_cost | Decimal | Có | ≥ 0. | Cao | Mockup | Scenario | Z0 cục bộ | UC-TWN-01 | 117 |
| F-TWN-004 | TWN | Giờ làm thêm mỗi kỳ | scenario_overtime_hours | Decimal | Không | ≥ 0. | Cao | Mockup | Scenario | Z0 cục bộ | UC-TWN-01 | 118 |
| F-TWN-005 | TWN | Tỷ giá quy đổi | scenario_fx_rate | Decimal | Có | > 0; kèm ngày tỷ giá; hiện ví dụ 1 JPY = 170 VND do user/giả định. | Thấp | Mockup | Scenario | Z0 cục bộ | UC-TWN-01 | 119 |
| F-TWN-006 | TWN | Ngày tỷ giá | scenario_fx_date | Date | Có | Bắt buộc để hiển thị kết quả quy đổi. | Thấp | Báo cáo | Scenario | Z0 cục bộ | UC-TWN-01 | 120 |
| F-TWN-007 | TWN | Lãi vay giả định | scenario_interest | Decimal | Không | ≥ 0; nếu thiếu kết quả gắn nhãn ước tính không lãi. | TB | Báo cáo | Scenario | Z0 cục bộ | UC-TWN-01 | 121 |
| F-TWN-008 | TWN | Tiền gửi về mỗi kỳ | scenario_remit | Decimal | Không | ≥ 0. | Cao | Mockup | Scenario | Z0 cục bộ | UC-TWN-01, UC-DBT-02 | 122 |
| F-TWN-009 | TWN | Tiền dư dự kiến | scenario_surplus | Decimal | Không | Hệ thống tính; chỉ đọc. | Cao | Mockup | Scenario | Z0 cục bộ | UC-TWN-01, UC-DBT-03 | 123 |
| F-TWN-010 | TWN | Quốc gia của lời đề nghị việc làm | offer_country | Dropdown | Không | Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết. | TB | Báo cáo | Scenario | Z0 cục bộ | UC-CON-04, UC-TWN-02 | 124 |
| F-CST-001 | CST | Tên khoản chi | cost_item_name | Text | Có | 1–200 ký tự. | TB | Mockup | CostItem | Z0 cục bộ | UC-CST-01 | 125 |
| F-CST-002 | CST | Nhóm chi phí | cost_category | Dropdown | Có | Phí đào tạo / Vé máy bay / Khám sức khỏe / Hồ sơ visa / Phí dịch vụ trung gian / Nhà ở sinh hoạt / Khác. | Thấp | Mockup | CostItem | Z0 cục bộ | UC-CST-01 | 126 |
| F-CST-003 | CST | Số tiền | cost_amount | Decimal | Có | > 0; số thập phân chính xác. | Cao | Mockup | CostItem | Z0 cục bộ | UC-CST-01 | 127 |
| F-CST-004 | CST | Đơn vị tiền | cost_currency | Dropdown | Có | ISO 4217; không cộng hai loại tiền khi chưa có tỷ giá. | Thấp | Mockup | CostItem | Z0 cục bộ | UC-CST-01 | 128 |
| F-CST-005 | CST | Trạng thái khoản chi | cost_status | Dropdown | Có | Dự kiến / Đã trả / Hoàn lại. | Thấp | Báo cáo | CostItem | Z0 cục bộ | UC-CST-01 | 129 |
| F-CST-006 | CST | Người chịu phí | cost_payer | Dropdown | Có | Người lao động / Bên sử dụng lao động / Trung gian / Chưa rõ. | TB | Báo cáo | CostItem | Z0 cục bộ | UC-CST-01 | 130 |
| F-CST-007 | CST | Biên lai/chứng từ | cost_receipt | File | Không | Ảnh/PDF; liên kết Evidence Vault. | Cao | Mockup | CostItem | Z0 cục bộ | UC-CST-01, UC-CST-02 | 131 |
| F-CST-008 | CST | Trạng thái đối chiếu quy tắc phí | cost_rule_status | Dropdown | Có | Phù hợp / Cần rà soát / Chưa đủ dữ liệu pháp lý. | Thấp | Báo cáo | CostItem | Z0 cục bộ | UC-CST-02 | 132 |
| F-DBT-001 | DBT | Dư nợ gốc | loan_principal | Decimal | Có | > 0. | Cao | Mockup | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-01 | 133 |
| F-DBT-002 | DBT | Lãi suất | loan_interest_rate | Decimal | Không | ≥ 0; nếu thiếu, ghi chú tính không lãi. | Cao | Báo cáo | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-01 | 134 |
| F-DBT-003 | DBT | Số tiền mỗi kỳ trả | loan_installment | Decimal | Có | > 0. | Cao | Mockup | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-01 | 135 |
| F-DBT-004 | DBT | Số kỳ còn lại | loan_periods | Integer | Có | ≥ 1; lịch trả nợ được kiểm thử độc lập. | Cao | Mockup | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-01 | 136 |
| F-DBT-005 | DBT | Bên cho vay/người thân | loan_lender | Text | Không | Tối đa 100 ký tự. | Cao | Mockup | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-01 | 137 |
| F-DBT-006 | DBT | Mục tiêu gửi về/tích lũy | remit_goal_name | Text | Có | Ví dụ Tiền học cho con; Quỹ khẩn cấp. | Cao | Mockup | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-02 | 138 |
| F-DBT-007 | DBT | Số tiền mục tiêu | remit_goal_target | Decimal | Có | > 0. | Cao | Mockup | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-02 | 139 |
| F-DBT-008 | DBT | Số đã tích lũy | remit_goal_saved | Decimal | Không | ≥ 0 và ≤ mục tiêu. | Cao | Mockup | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-02 | 140 |
| F-DBT-009 | DBT | Người nhận tiền gửi về | remit_recipient | Text | Không | Tối đa 100 ký tự; đối tượng người nhận tiền khác với người được cấp quyền xem (đã chốt, xem DEC-22). | Cao | Mockup | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-02 | 141 |
| F-DBT-010 | DBT | Liên hệ mời người thân | family_invite_contact | Text | Có | Email/số điện thoại hoặc mã mời; có phương án không phụ thuộc email. | TB | Báo cáo | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-04 | 142 |
| F-DBT-011 | DBT | Mục tài chính chia sẻ cho người thân | family_share_items | Dropdown | Có | Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương, Nhật ký giờ làm. | Cao | Mockup | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-04, UC-DBT-06 | 143 |
| F-DBT-012 | DBT | Thời hạn chia sẻ cho người thân | family_share_expiry | Date | Có | Mặc định 14 ngày; có thể gia hạn. | Thấp | Mockup | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-04, UC-DBT-05 | 144 |
| F-DBT-013 | DBT | Khoảng thu nhập kiểm tra áp lực | stress_income_range | Decimal | Không | Min ≤ Max; không gán xác suất. | Cao | Đề xuất | Loan / FundGoal / FamilyGrant | Z0 cục bộ; grant gia đình qua cổng đồng ý | UC-DBT-03 | 145 |
| F-RAD-001 | RAD | Đồng ý tham gia Wage Radar | radar_opt_in | Boolean | Có | Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào. | Cao | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-01, UC-RAD-02 | 146 |
| F-RAD-002 | RAD | Chia sẻ mức lương theo giờ (nhiễu) | radar_share_hourly | Boolean | Không | Làm nhiễu trên máy trước khi gửi. | Cao | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-01 | 147 |
| F-RAD-003 | RAD | Chia sẻ ngành và vùng | radar_share_region_industry | Boolean | Không | Chỉ mã vùng và ngành, không tên công ty. | Cao | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-01 | 148 |
| F-RAD-004 | RAD | Chia sẻ số giờ làm thêm | radar_share_overtime | Boolean | Không | Mặc định tắt. | Cao | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-01 | 149 |
| F-RAD-005 | RAD | Chia sẻ loại hợp đồng | radar_share_contract_type | Boolean | Không | Chỉ nhóm hợp đồng. | Cao | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-01 | 150 |
| F-RAD-006 | RAD | Chia sẻ mức thưởng | radar_share_bonus | Boolean | Không | Mặc định tắt. | Cao | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-01 | 151 |
| F-RAD-007 | RAD | Chia sẻ thời gian làm việc | radar_share_worktime | Boolean | Không | Chỉ khoảng. | Cao | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-01 | 152 |
| F-RAD-008 | RAD | Chế độ Radar | radar_mode | Dropdown | Có | A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). | Thấp | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-01, UC-RAD-02, UC-RAD-04 | 153 |
| F-RAD-009 | RAD | Ngưỡng nhóm tối thiểu k | radar_k_threshold | Integer | Có | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. | Thấp | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-01, UC-RAD-03, UC-RAD-04, UC-RAD-05 | 154 |
| F-RAD-010 | RAD | Ngân sách riêng tư ε | radar_epsilon_budget | Decimal | Có | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). | Thấp | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-01, UC-RAD-02, UC-RAD-04, UC-RAD-05 | 155 |
| F-RAD-011 | RAD | Trạng thái ô tổng hợp | radar_cell_status | Dropdown | Có | Hiển thị / Ẩn – dưới ngưỡng. | Thấp | Mockup | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-03, UC-RAD-05 | 156 |
| F-RAD-012 | RAD | Thời hạn lưu báo cáo | radar_retention | Integer | Có | Ngày; theo chính sách Radar. | Thấp | Báo cáo | RadarConsent / RadarReport / RadarAggregate | Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ | UC-RAD-02, UC-RAD-04 | 157 |
| F-SEC-001 | SEC | Khóa ứng dụng | app_lock_method | Dropdown | Có | Sinh trắc/PIN/passkey; bật mặc định khi có dữ liệu nhạy cảm. | Cao | Báo cáo | AppLock / RecoveryKit / PrivacySetting | Z0 thiết bị; không ký quỹ khóa ở máy chủ | UC-SEC-01 | 158 |
| F-SEC-002 | SEC | Cụm khôi phục | recovery_phrase | Text | Có | Hiển thị một lần; user tự lưu; mất cả thiết bị và cụm thì không khôi phục được (AD-6). | Cao | Báo cáo | AppLock / RecoveryKit / PrivacySetting | Z0 thiết bị; không ký quỹ khóa ở máy chủ | UC-SEC-02 | 159 |
| F-SEC-003 | SEC | Thiết bị tin cậy | device_registered | Text | Không | Danh sách thiết bị; có thể thêm thiết bị dự phòng. | TB | Mockup | AppLock / RecoveryKit / PrivacySetting | Z0 thiết bị; không ký quỹ khóa ở máy chủ | UC-SEC-01, UC-SEC-02 | 160 |
| F-SEC-004 | SEC | Cài đặt Radar | privacy_radar | Boolean | Có | Đồng bộ với đồng ý Radar. | Cao | Mockup | AppLock / RecoveryKit / PrivacySetting | Z0 thiết bị; không ký quỹ khóa ở máy chủ | UC-SEC-03 | 161 |
| F-SEC-005 | SEC | Cho phép chia sẻ cho chuyên viên | privacy_share_specialist | Boolean | Có | Bật/tắt chung; mỗi lần chia sẻ vẫn cần xác nhận. | Cao | Mockup | AppLock / RecoveryKit / PrivacySetting | Z0 thiết bị; không ký quỹ khóa ở máy chủ | UC-SEC-03 | 162 |
| F-SEC-006 | SEC | Gửi báo cáo ẩn danh để cải thiện | privacy_anonymous_improve | Boolean | Có | Mặc định tắt; nội dung dữ liệu chưa được mô tả trong báo cáo (đã chốt, xem DEC-25). | Cao | Mockup | AppLock / RecoveryKit / PrivacySetting | Z0 thiết bị; không ký quỹ khóa ở máy chủ | UC-SEC-03 | 163 |
| F-SEC-007 | SEC | Phạm vi xuất dữ liệu | export_scope | Dropdown | Có | Toàn bộ / Theo module. | Cao | Mockup | AppLock / RecoveryKit / PrivacySetting | Z0 thiết bị; không ký quỹ khóa ở máy chủ | UC-SEC-04 | 164 |
| F-SEC-008 | SEC | Xác nhận xóa dữ liệu | delete_confirm | Boolean | Có | Xóa cục bộ ngay; bản ở Z2 xóa theo chính sách lưu. | Cao | Mockup | AppLock / RecoveryKit / PrivacySetting | Z0 thiết bị; không ký quỹ khóa ở máy chủ | UC-SEC-04 | 165 |
| F-ERR-001 | ERR | Đơn vị quyền lợi mô phỏng (CU) | rights_unit | Decimal | Không | Chỉ là đơn vị mô phỏng trong minh họa; không quy đổi tiền khi chưa xác định. | Thấp | Mockup | ConstraintModel / Hypothesis / EvidenceQuestion | Z0 cục bộ | UC-ERR-01 | 166 |
| F-ERR-002 | ERR | Cận dưới khoảng quyền lợi | rights_range_min | Decimal | Không | Theo giả thuyết và miền đã mô hình hóa; không phải khoảng tin cậy xác suất. | Cao | Báo cáo | ConstraintModel / Hypothesis / EvidenceQuestion | Z0 cục bộ | UC-ERR-01 | 167 |
| F-ERR-003 | ERR | Cận trên khoảng quyền lợi | rights_range_max | Decimal | Không | ≥ cận dưới. | Cao | Báo cáo | ConstraintModel / Hypothesis / EvidenceQuestion | Z0 cục bộ | UC-ERR-01 | 168 |
| F-ERR-004 | ERR | Mã giả thuyết | hypothesis_id | Text | Có | Chọn từ danh mục giả thuyết đã kiểm duyệt. | Thấp | Báo cáo | ConstraintModel / Hypothesis / EvidenceQuestion | Z0 cục bộ | UC-ERR-01 | 169 |
| F-ERR-005 | ERR | Trạng thái giả thuyết | hypothesis_status | Dropdown | Có | Khả thi / Bị loại / Chưa đủ dữ liệu. | Thấp | Báo cáo | ConstraintModel / Hypothesis / EvidenceQuestion | Z0 cục bộ | UC-ERR-01 | 170 |
| F-ERR-006 | ERR | Câu hỏi/bằng chứng đề xuất | evidence_q_text | Text | Có | Phải có lý do, dữ liệu cần bổ sung, kịch bản có thể loại trừ và lựa chọn bỏ qua. | Thấp | Mockup | ConstraintModel / Hypothesis / EvidenceQuestion | Z0 cục bộ | UC-ERR-02 | 171 |
| F-ERR-007 | ERR | Mức hữu ích | evidence_q_utility | Dropdown | Có | Cao / Vừa / Thấp (xếp hạng theo mức thu hẹp khoảng, không dùng điểm tổng). | Thấp | Mockup | ConstraintModel / Hypothesis / EvidenceQuestion | Z0 cục bộ | UC-ERR-02 | 172 |
| F-ERR-008 | ERR | Mức nỗ lực | evidence_q_effort | Dropdown | Có | Thấp / Vừa / Cao. | Thấp | Mockup | ConstraintModel / Hypothesis / EvidenceQuestion | Z0 cục bộ | UC-ERR-02 | 173 |
| F-ERR-009 | ERR | Quyết định của người dùng | evidence_q_decision | Dropdown | Có | Làm / Bỏ qua. | Thấp | Báo cáo | ConstraintModel / Hypothesis / EvidenceQuestion | Z0 cục bộ | UC-ERR-02 | 174 |
| F-RCN-001 | RCN | Mục tiêu chuyển tiếp | rcn_goal | Dropdown | Có | Chuyển việc / Kết thúc hợp đồng / Gia hạn / Trở về. | TB | Báo cáo | TransitionPlan / Scenario | Z0 cục bộ | UC-RCN-01 | 175 |
| F-RCN-002 | RCN | Chân trời tính (ngày) | rcn_horizon_days | Integer | Có | > 0; hữu hạn. | Thấp | Mockup | TransitionPlan / Scenario | Z0 cục bộ | UC-RCN-01 | 176 |
| F-RCN-003 | RCN | Ngày thông báo (mốc 0) | rcn_notice_day | Date | Có | Mốc tham chiếu của các khoảng thời hạn. | TB | Mockup | TransitionPlan / Scenario | Z0 cục bộ | UC-RCN-01 | 177 |
| F-RCN-004 | RCN | Ngày mục tiêu | rcn_target_day | Integer | Không | Trong chân trời; ví dụ 20. | TB | Mockup | TransitionPlan / Scenario | Z0 cục bộ | UC-RCN-01 | 178 |
| F-RCN-005 | RCN | Hạn cuối | rcn_deadline_day | Integer | Không | Trong chân trời; ví dụ 30. | TB | Mockup | TransitionPlan / Scenario | Z0 cục bộ | UC-RCN-01 | 179 |
| F-RCN-006 | RCN | Ngày giấy phép có thể làm | rcn_permit_days | Text | Không | Danh sách ngày (ví dụ 12, 18, 24); chưa rõ nguồn (đã chốt, xem DEC-39). | TB | Mockup | TransitionPlan / Scenario | Z0 cục bộ | UC-RCN-01 | 180 |
| F-RCN-007 | RCN | Nhóm áp dụng (A/B) | rcn_group | Dropdown | Không | Nếu chưa biết nhóm trả 'Chưa rõ'; không giả định. | TB | Mockup | TransitionPlan / Scenario | Z0 cục bộ | UC-RCN-01 | 181 |
| F-RCN-008 | RCN | Trạng thái kết quả | rcn_result_state | Dropdown | Có | Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. | Thấp | Báo cáo | TransitionPlan / Scenario | Z0 cục bộ | UC-SUP-09, UC-RCN-01, UC-RCN-02 | 182 |
| F-RCN-009 | RCN | Phản ví dụ | rcn_counterexample | Text | Không | Nêu ràng buộc xung đột; không kết luận pháp lý. | TB | Mockup | TransitionPlan / Scenario | Z0 cục bộ | UC-SUP-09, UC-RCN-02 | 183 |
| F-KNW-001 | KNW | Mã nguồn luật | source_id | Text | Có | Duy nhất; có đường dẫn nguồn chính thức. | Thấp | Báo cáo | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-01 | 184 |
| F-KNW-002 | KNW | Mã thẩm quyền (quốc gia/vùng/hành lang) | jurisdiction_code | Text | Có | Thuộc danh mục Global. | Thấp | Báo cáo | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-01 | 185 |
| F-KNW-003 | KNW | Loại gói | pack_type | Dropdown | Có | Country / Regional / Migration Corridor / Industry / International Standards / Language. | Thấp | Báo cáo | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-01 | 186 |
| F-KNW-004 | KNW | Mã quy tắc | rule_id | Text | Có | Dạng KHAU_TRU_01; duy nhất trong gói. | Thấp | Mockup | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-02 | 187 |
| F-KNW-005 | KNW | Nội dung quy tắc (Rule DSL) | rule_dsl | Text | Có | Chỉ dùng toán tử chung của DSL; không nhúng mã tùy ý. | Thấp | Mockup | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-02 | 188 |
| F-KNW-006 | KNW | Trạng thái quy tắc | rule_status | Dropdown | Có | Đã duyệt / Chờ duyệt / Chưa có quy tắc / Mới / Sửa. | Thấp | Mockup | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-03 | 189 |
| F-KNW-007 | KNW | Ngày hiệu lực quy tắc | rule_effective_from | Date | Có | Trục thời gian hiệu lực. | Thấp | Mockup | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-02 | 190 |
| F-KNW-008 | KNW | Ngày ghi nhận vào hệ thống | rule_recorded_at | Date | Có | Trục thời gian ghi nhận; hai chiều thời gian. | Thấp | Mockup | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-02 | 191 |
| F-KNW-009 | KNW | Phiên bản Law Pack | pack_version | Text | Có | Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản. | Thấp | Mockup | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-02, UC-KNW-03 | 192 |
| F-KNW-010 | KNW | Trạng thái phiên bản | pack_status | Dropdown | Có | Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. | Thấp | Mockup | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-04, UC-KNW-05 | 193 |
| F-KNW-011 | KNW | Thứ tự ưu tiên áp dụng | pack_priority_order | Text | Có | Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ. | Thấp | Mockup | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-LEG-01, UC-KNW-02 | 194 |
| F-KNW-012 | KNW | Quyết định rà soát | review_decision | Dropdown | Có | Duyệt / Trả lại; reviewer khác editor. | Thấp | Mockup | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-04 | 195 |
| F-KNW-013 | KNW | Lý do trả lại | review_comment | Text | Có | Bắt buộc khi trả lại. | Thấp | Đề xuất | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-KNW-04 | 196 |
| F-KNW-014 | KNW | Chữ ký phát hành | pack_signature | Hash | Có | Chữ ký ngưỡng; kiểm hạn metadata. | Thấp | Mockup | LegalSource / Rule / LawPack / LawPackVersion | Z3 registry công khai; soạn ở vùng tri thức | UC-LEG-02, UC-KNW-05 | 197 |
| F-IMP-001 | IMP | Phiên bản so sánh (từ) | impact_from_version | Text | Có | Tồn tại trong lịch sử Law Pack. | Thấp | Mockup | ImpactRun | Z3/vùng thử nghiệm; dữ liệu tổng hợp | UC-IMP-01 | 198 |
| F-IMP-002 | IMP | Phiên bản so sánh (đến) | impact_to_version | Text | Có | Khác phiên bản từ. | Thấp | Mockup | ImpactRun | Z3/vùng thử nghiệm; dữ liệu tổng hợp | UC-IMP-01 | 199 |
| F-IMP-003 | IMP | Bộ hồ sơ mẫu tổng hợp | impact_fixture_set | Text | Có | Chỉ dữ liệu tổng hợp (SYNTHETIC DATA). | Thấp | Mockup | ImpactRun | Z3/vùng thử nghiệm; dữ liệu tổng hợp | UC-IMP-01 | 200 |
| F-IMP-004 | IMP | Chuyển nhãn trước → sau | impact_label_change | Text | Có | Ví dụ Phù hợp → Cần hỏi lại. | Thấp | Mockup | ImpactRun | Z3/vùng thử nghiệm; dữ liệu tổng hợp | UC-IMP-01 | 201 |
| F-IMP-005 | IMP | Phản ví dụ được tạo | impact_counterexample | Text | Không | Hồ sơ mẫu có nhãn đổi; cần chuyên viên rà soát. | Thấp | Mockup | ImpactRun | Z3/vùng thử nghiệm; dữ liệu tổng hợp | UC-IMP-02 | 202 |
| F-IMP-006 | IMP | Quyết định phát hành | impact_release_decision | Dropdown | Có | Gửi duyệt / Giữ bản hiện tại. | Thấp | Mockup | ImpactRun | Z3/vùng thử nghiệm; dữ liệu tổng hợp | UC-IMP-02 | 203 |
| F-AIS-001 | AIS | Mã mô hình | model_id | Text | Có | Duy nhất; ghim phiên bản; kiểm mã băm. | Thấp | Mockup | ModelRegistry / EvalRun | Vùng AI Studio; dữ liệu tổng hợp | UC-AIS-02 | 204 |
| F-AIS-002 | AIS | Nhiệm vụ mô hình | model_task | Dropdown | Có | Trích xuất điều khoản / Diễn đạt / Trả lời... | Thấp | Mockup | ModelRegistry / EvalRun | Vùng AI Studio; dữ liệu tổng hợp | UC-AIS-02 | 205 |
| F-AIS-003 | AIS | Trạng thái mô hình | model_status | Dropdown | Có | Đang dùng / Chờ đánh giá / Đã gỡ. | Thấp | Mockup | ModelRegistry / EvalRun | Vùng AI Studio; dữ liệu tổng hợp | UC-AIS-02 | 206 |
| F-AIS-004 | AIS | Quyền vai trò mô hình ngôn ngữ | llm_role_permission | Dropdown | Có | Cho phép / Không (Diễn đạt lại, Trích xuất = Cho phép; Quyết định nhãn pháp lý, Tự bổ sung dữ kiện thiếu = Không). | Thấp | Mockup | ModelRegistry / EvalRun | Vùng AI Studio; dữ liệu tổng hợp | UC-AIS-02 | 207 |
| F-AIS-005 | AIS | Chỉ số đánh giá | eval_metric | Text | Có | Tổng hợp; không chứa dữ liệu cá nhân. | Thấp | Mockup | ModelRegistry / EvalRun | Vùng AI Studio; dữ liệu tổng hợp | UC-AIS-01, UC-AIS-03 | 208 |
| F-AIS-006 | AIS | Cờ dữ liệu tổng hợp | eval_synthetic_flag | Boolean | Có | Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng. | Thấp | Báo cáo | ModelRegistry / EvalRun | Vùng AI Studio; dữ liệu tổng hợp | UC-AIS-01, UC-AIS-03 | 209 |
| F-ADM-001 | ADM | Mã tài khoản | account_id | UUID | Có | Duy nhất. | TB | Đề xuất | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-ADM-02, UC-ADM-04 | 210 |
| F-ADM-002 | ADM | Trạng thái tài khoản | account_status | Dropdown | Có | Hoạt động / Khóa / Chờ xác minh. | Thấp | Đề xuất | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-ADM-01, UC-ADM-02 | 211 |
| F-ADM-003 | ADM | Tên tổ chức | org_name | Text | Có | Duy nhất trong danh mục tổ chức. | TB | Báo cáo | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-SUP-13, UC-ADM-02, UC-ADM-03, UC-ADM-07, UC-AUT-05 | 212 |
| F-ADM-004 | ADM | Loại tổ chức | org_type | Dropdown | Có | NGO / Công đoàn độc lập / Trung tâm hỗ trợ pháp lý / Khác. | Thấp | Báo cáo | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-ADM-02 | 213 |
| F-ADM-005 | ADM | Trạng thái xác minh | org_verification_status | Dropdown | Có | Chờ xác minh / Đã xác minh / Từ chối / Thu hồi. | Thấp | Báo cáo | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-ADM-03 | 214 |
| F-ADM-006 | ADM | Tư cách hành nghề/chứng nhận chuyên viên | specialist_credential | File | Không | Bắt buộc với Legal Expert; file PDF/ảnh. | TB | Báo cáo | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-SUP-11, UC-ADM-03, UC-AUT-05 | 215 |
| F-ADM-007 | ADM | Role được gán | role_assignment | Dropdown | Có | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. | TB | Báo cáo | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-ADM-03, UC-ADM-04 | 216 |
| F-ADM-008 | ADM | Cấu hình chức năng | feature_flag | Text | Có | Khóa cấu hình + giá trị; thay đổi có audit. | Thấp | Mockup | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-ADM-05 | 217 |
| F-ADM-009 | ADM | Gói dịch vụ/thuê bao | service_plan | Dropdown | Không | Gói theo số chuyên viên/dung lượng (chưa có giá chính thức). | Thấp | Báo cáo | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-ADM-05 | 218 |
| F-ADM-010 | ADM | Nội dung thông báo hệ thống | announcement_text | Text | Không | Không chứa dữ liệu cá nhân. | Thấp | Mockup | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-ADM-05 | 219 |
| F-ADM-011 | ADM | Kênh hỗ trợ đã xác minh (danh bạ) | directory_channel | Text | Không | Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. | Thấp | Đề xuất | Account / Organization / Membership / Permission | Z2 máy chủ vùng | UC-AGT-03, UC-ADM-07, UC-SUP-14 | 220 |
| F-AUD-001 | AUD | Sự kiện kiểm toán | audit_event | Text | Có | Ghi mọi truy cập đặc quyền; không sửa/xóa. | TB | Báo cáo | AuditLog / ConsentPolicy / SigningKey | Z2 nhật ký không chỉnh sửa được | UC-AUD-01 | 221 |
| F-AUD-002 | AUD | Người thực hiện | audit_actor | Text | Có | Mã tài khoản. | TB | Báo cáo | AuditLog / ConsentPolicy / SigningKey | Z2 nhật ký không chỉnh sửa được | UC-AUD-01 | 222 |
| F-AUD-003 | AUD | Thời điểm | audit_timestamp | DateTime | Có | UTC ISO 8601. | Thấp | Báo cáo | AuditLog / ConsentPolicy / SigningKey | Z2 nhật ký không chỉnh sửa được | UC-AUD-01 | 223 |
| F-AUD-004 | AUD | Chính sách đồng ý | consent_policy_text | Text | Có | Có phiên bản; thay đổi có audit. | Thấp | Mockup | AuditLog / ConsentPolicy / SigningKey | Z2 nhật ký không chỉnh sửa được | UC-AUD-02 | 224 |
| F-AUD-005 | AUD | Thời hạn lưu metadata | retention_days | Integer | Có | > 0; theo chính sách. | Thấp | Báo cáo | AuditLog / ConsentPolicy / SigningKey | Z2 nhật ký không chỉnh sửa được | UC-AUD-02 | 225 |
| F-AUD-006 | AUD | Mã khóa ký | key_id | Text | Có | Khóa gốc TUF offline, chữ ký ngưỡng. | Cao | Báo cáo | AuditLog / ConsentPolicy / SigningKey | Z2 nhật ký không chỉnh sửa được | UC-AUD-03 | 226 |
| F-AUD-007 | AUD | Hạn khóa/metadata | key_expiry | Date | Có | Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). | Thấp | Mockup | AuditLog / ConsentPolicy / SigningKey | Z2 nhật ký không chỉnh sửa được | UC-KNW-05, UC-AUD-03 | 227 |
| F-AUD-008 | AUD | Mã sự cố | incident_id | Text | Có | Duy nhất. | TB | Đề xuất | AuditLog / ConsentPolicy / SigningKey | Z2 nhật ký không chỉnh sửa được | UC-ADM-01, UC-ADM-06, UC-AUD-04 | 228 |
| F-AUD-009 | AUD | Mức độ sự cố | incident_severity | Dropdown | Có | Cao/Trung bình/Thấp. | Thấp | Đề xuất | AuditLog / ConsentPolicy / SigningKey | Z2 nhật ký không chỉnh sửa được | UC-ADM-01, UC-ADM-06, UC-AUD-04 | 229 |
| F-AUT-015 | AUT | Ngôn ngữ nơi làm việc | workplace_language | Dropdown | Không | Mã BCP-47 thuộc Language Pack; dùng soạn bản nháp song ngữ; user được bỏ qua. | Thấp | Đề xuất | WorkerProfile / EmploymentContext | Z0 cục bộ | UC-AUT-04 | 230 |
| F-AUT-016 | AUT | Múi giờ | timezone | Dropdown | Có | Thuộc danh mục múi giờ IANA; ảnh hưởng ca qua nửa đêm và kỳ lương; mặc định theo thiết bị. | Thấp | Đề xuất | WorkerProfile / EmploymentContext | Z0 cục bộ | UC-AUT-04 | 231 |
| F-AUT-017 | AUT | Kênh nhận thông báo | notification_channel | Dropdown | Không | Trong ứng dụng / Đẩy / Email; Email chỉ khả dụng khi có tài khoản; mặc định Trong ứng dụng; nội dung thông báo luôn trung tính. | TB | Đề xuất | WorkerProfile / EmploymentContext | Z0 cục bộ | UC-AUT-04 | 232 |
| F-AUT-018 | AUT | Trạng thái xác minh tư cách chuyên viên | specialist_verification_state | Dropdown | Có | Chưa nộp / Chờ xác minh / Cần bổ sung / Đã xác minh / Từ chối / Hết hạn; chỉ Admin được chuyển sang Đã xác minh hoặc Từ chối. | TB | Đề xuất | SpecialistProfile | Z2 máy chủ khu vực | UC-AUT-05 | 233 |
| F-AUT-019 | AUT | Ghi chú xác minh | verification_note | Text | Không | Bắt buộc khi trạng thái là Cần bổ sung hoặc Từ chối; tối đa 500 ký tự; không chứa dữ liệu hồ sơ ca. | TB | Đề xuất | SpecialistProfile | Z2 máy chủ khu vực | UC-AUT-05 | 234 |
| F-AUT-020 | AUT | Tổ chức đề nghị liên kết | applicant_org_id | UUID | Có | Phải trỏ tới tổ chức đã đăng ký (F-ADM-003) hoặc kèm yêu cầu đăng ký tổ chức mới. | TB | Đề xuất | SpecialistProfile | Z2 máy chủ khu vực | UC-AUT-05 | 235 |
| F-DSH-007 | DSH | Trạng thái kết nối | connectivity_state | Dropdown | Có | Trực tuyến / Ngoại tuyến / Hạn chế; do Local Core xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến. | Thấp | Đề xuất | SyncState | Z0 cục bộ | UC-DSH-03 | 236 |
| F-DSH-008 | DSH | Thời điểm đồng bộ gần nhất | last_sync_at | DateTime | Không | ISO 8601 UTC; để trống nếu chưa từng đồng bộ. | Thấp | Đề xuất | SyncState | Z0 cục bộ | UC-DSH-03 | 237 |
| F-DSH-009 | DSH | Số thao tác chờ đồng bộ | pending_sync_count | Number | Có | Số nguyên ≥ 0. | Thấp | Đề xuất | SyncState | Z0 cục bộ | UC-DSH-03 | 238 |
| F-DSH-010 | DSH | Nhãn trạng thái dữ liệu | data_state_badge | Dropdown | Có | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0 (logic ba giá trị). | Thấp | Đề xuất | SyncState | Z0 cục bộ | UC-DSH-03 | 239 |
| F-SUP-010 | SUP | Quốc gia cần hỗ trợ | support_country | Dropdown | Có | Thuộc danh mục quốc gia; mặc định lấy từ EmploymentContext, user được đổi. | TB | Đề xuất | SupportDirectoryQuery | Z0 cục bộ | UC-SUP-14 | 240 |
| F-SUP-011 | SUP | Ngôn ngữ cần hỗ trợ | support_language | Dropdown | Không | Mã BCP-47 thuộc Language Pack. | Thấp | Đề xuất | SupportDirectoryQuery | Z0 cục bộ | UC-SUP-14 | 241 |
| F-SUP-012 | SUP | Loại hỗ trợ | support_type | Dropdown | Không | Danh mục do Admin quản lý (ví dụ tư vấn pháp lý, hỗ trợ khẩn, tiền lương, chỗ ở). | Thấp | Đề xuất | SupportDirectoryQuery | Z0 cục bộ | UC-SUP-14 | 242 |
| F-SUP-013 | SUP | Thời gian hoạt động của kênh | channel_hours | Text | Không | Hiển thị theo múi giờ của user; do Admin nhập ở danh bạ. | Thấp | Đề xuất | SupportChannel | Z3 công khai | UC-SUP-14 | 243 |

## 13. Integration Requirements

Tích hợp được suy ra từ cột "Actor/Role phối hợp" và các thành phần nêu trong báo cáo. **Không suy diễn nhà cung cấp hay công nghệ ngoài báo cáo; chi tiết giao thức/SLA: CẦN XÁC NHẬN.**

| Hệ thống/thành phần phối hợp | Số UC | UC (tối đa 8) |
|---|---|---|
| Local Core | 15 | UC-AUT-01, UC-AUT-03, UC-AUT-04, UC-CON-02, UC-DBT-01, UC-DSH-01, UC-DSH-03, UC-EVI-01 |
| Law Pack Engine | 8 | UC-CON-04, UC-CST-02, UC-IMP-01, UC-LEG-01, UC-LEG-03, UC-RCN-01, UC-SUP-10, UC-TWN-02 |
| Cổng đồng ý | 5 | UC-DBT-04, UC-DBT-06, UC-EVI-03, UC-SEC-03, UC-SUP-05 |
| GuardProof | 4 | UC-AIS-01, UC-GRD-01, UC-SUP-06, UC-SUP-08 |
| Máy chủ Z2 | 4 | UC-DBT-05, UC-SEC-04, UC-SHR-02, UC-SUP-01 |
| Dịch vụ thông báo | 3 | UC-AUT-04, UC-DSH-02, UC-DSH-03 |
| Rights Agent | 3 | UC-AGT-02, UC-ERR-02, UC-PAY-03 |
| Impact Lab | 3 | UC-IMP-02, UC-KNW-03, UC-KNW-04 |
| Keycloak/OIDC (PKCE), WebAuthn | 2 | UC-AUT-02, UC-AUT-05 |
| Evidence Vault | 2 | UC-CST-01, UC-LOG-02 |
| Evidence Log | 2 | UC-EVI-02, UC-EVI-04 |
| Chuyên viên | 2 | UC-SUP-02, UC-SUP-04 |
| Salary Twin | 2 | UC-DBT-02, UC-DBT-03 |
| Bộ tổng hợp | 2 | UC-RAD-03, UC-RAD-04 |
| RCN | 2 | UC-RCN-02, UC-SUP-09 |
| Người dùng | 2 | UC-SUP-07, UC-SUP-12 |
| Z2 | 2 | UC-ADM-02, UC-RAD-05 |
| Intelligence Studio | 2 | UC-AIS-02, UC-AIS-03 |
| OCR/LLM cục bộ | 1 | UC-CON-01 |
| Local Core, Law Pack Engine | 1 | UC-CON-03 |
| OCR cục bộ | 1 | UC-PAY-01 |
| Local Core, GuardProof, Law Pack Engine | 1 | UC-PAY-02 |
| Máy chủ Z2, Cổng đồng ý | 1 | UC-SHR-01 |
| Registry Law Pack | 1 | UC-LEG-02 |
| GuardProof, Law Pack Engine | 1 | UC-AGT-01 |
| Danh bạ kênh hỗ trợ | 1 | UC-AGT-03 |
| Registry danh bạ | 1 | UC-SUP-14 |
| quản trị tại UC-ADM-07 | 1 | UC-SUP-14 |
| Cổng đồng ý Z1 | 1 | UC-RAD-01 |
| Cổng Z1, Máy chủ Z2 | 1 | UC-RAD-02 |
| MG-Reconcile, GuardProof | 1 | UC-ERR-01 |
| Hàng đợi | 1 | UC-SUP-03 |
| Quản lý ca | 1 | UC-SUP-11 |
| Admin tổ chức | 1 | UC-SUP-13 |
| Admin | 1 | UC-KNW-01 |
| Rule Builder | 1 | UC-KNW-02 |
| Registry | 1 | UC-KNW-05 |
| Monitoring | 1 | UC-ADM-01 |

Yêu cầu tích hợp đã nêu trong báo cáo: xác thực OIDC/PKCE và WebAuthn; kênh truyền TLS 1.3; chia sẻ mã hóa đầu cuối (HPKE RFC 9180, P-256, AES-256-GCM); phân phối gói luật theo khung TUF với chữ ký ngưỡng; nhận dạng tài liệu trên thiết bị (hai bộ nhận dạng độc lập). **Nhà cung cấp danh bạ, nguồn tỷ giá, dịch vụ thông báo cụ thể: CẦN XÁC NHẬN (DEC-20 chỉ chốt nguyên tắc cấu hình).**

## 14. Non-functional Requirements (NFR)

| Mã | Nhóm | Yêu cầu | Căn cứ | Trạng thái |
|---|---|---|---|---|
| NFR-01 | Riêng tư | Dữ liệu người lao động ở lại thiết bị theo mặc định; gửi ra ngoài chỉ qua Cổng đồng ý với xem trước, mục đích, người nhận, hạn, quyền thu hồi | Báo cáo §2.3, §14, §16.13 | NGUỒN |
| NFR-02 | Bảo mật | Mã hóa đầu cuối cho Case Pack; HPKE RFC 9180 (P-256), AES-256-GCM, TLS 1.3; mã khôi phục do user giữ, Argon2id | Báo cáo §14.3 | NGUỒN |
| NFR-03 | Phân quyền | Tách vai soạn/duyệt/xuất bản; Admin không đọc nội dung hồ sơ cá nhân; truy cập đặc quyền ghi nhật ký không chỉnh sửa được | Báo cáo §14.2, §14.4, Bảng 26 | NGUỒN |
| NFR-04 | Toàn vẹn | Dữ liệu gốc bất biến theo phiên bản, đính chính tạo sự kiện mới; chuỗi mã băm | Báo cáo §14.1 | NGUỒN |
| NFR-05 | Phân phối luật | Gói luật ký số theo khung TUF, tách khóa, chữ ký ngưỡng, hạn metadata, chống quay lui | Báo cáo §13, Bảng 26 | NGUỒN |
| NFR-06 | Tính sẵn sàng ngoại tuyến | Chức năng cục bộ hoạt động khi mất mạng; thao tác cần máy chủ xếp hàng chờ, không giả kết quả | Báo cáo §2.3; DEC-08 | NGUỒN |
| NFR-07 | Riêng tư tập thể | Wage Radar: nhóm đủ rộng, giới hạn truy vấn, đáp ứng ngẫu nhiên; không đặt ε phổ quát | Báo cáo §12, §13.4; DEC-23 | NGUỒN |
| NFR-08 | Tiếp cận | Hỗ trợ RTL, phóng chữ, trình đọc màn hình; trạng thái có chữ và biểu tượng, không chỉ màu | Báo cáo §16.13 | NGUỒN |
| NFR-09 | Đa ngôn ngữ | Ngôn ngữ theo Language Pack; đoạn gốc luôn xem được; bản dịch chưa xác nhận được đánh dấu | Báo cáo §5.6; DEC-04 | NGUỒN |
| NFR-10 | Tái lập | Kết quả truy được về nguồn và phiên bản quy tắc; có thể chạy lại (replay) | Báo cáo §5.5, §10.3; DEC-14 | NGUỒN |
| NFR-11 | Hiệu năng | Thời gian phản hồi, dung lượng, số người dùng đồng thời | Không có trong báo cáo | CẦN XÁC NHẬN |
| NFR-12 | Sẵn sàng máy chủ | Mức sẵn sàng, cửa sổ bảo trì | Không có trong báo cáo | CẦN XÁC NHẬN |
| NFR-13 | Sao lưu/khôi phục | Sao lưu mã hóa là tùy chọn giai đoạn sau; RPO/RTO chưa nêu | Báo cáo §14.3 (nêu hướng); số liệu không có | CẦN XÁC NHẬN |
| NFR-14 | Tương thích | Thiết bị/trình duyệt/hệ điều hành tối thiểu | Không có trong báo cáo | CẦN XÁC NHẬN |
| NFR-15 | Tuân thủ | Quy định bảo vệ dữ liệu theo từng phạm vi triển khai, thời hạn thông báo sự cố theo thẩm quyền | Báo cáo Chương 7, DEC-33 | CẦN XÁC NHẬN (theo từng gói địa phương) |

## 15. GAP Analysis và chức năng đề xuất bổ sung

Mức ưu tiên quy đổi: Cao→High (Critical nếu liên quan an toàn/riêng tư/mất dữ liệu), Trung bình→Medium, Thấp→Low. Trạng thái: **Đã xác nhận** = thiếu sót là mâu thuẫn/khoảng trống có thật trong tài liệu nguồn; **Đề xuất** = BA đề xuất bổ sung (đã chốt hướng, chờ chủ đầu tư nghiệm thu).

| Mã GAP | Module | Loại | UC liên quan | Vấn đề/thiếu sót | Căn cứ/lý do | Tác động | Chức năng đề xuất | Ưu tiên | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|
| GAP-001 | AUT | Giao diện thiếu | UC-AUT-01; UC-AUT-02 | Không có mockup onboarding, đăng ký/đăng nhập, khôi phục tài khoản. | Báo cáo §16.1 liệt kê Onboarding; 24 hình không có | Không thiết kế được điểm vào hệ thống | Bổ sung màn hình và luồng khôi phục không phụ thuộc email | High | Đã xác nhận |
| GAP-002 | AUT | Giao diện thiếu | UC-AUT-03 | Không có màn hình quản lý EmploymentContext (đổi việc, đổi giấy phép). | Báo cáo §9.4, §13.2 | Không đảm bảo chọn đúng quy tắc theo thời điểm | Thiết kế màn hình lịch sử bối cảnh | High | Đã xác nhận |
| GAP-003 | DSH | Mâu thuẫn tài liệu | — | Bảng đối chiếu mockup có 28 hình (UI-01…UI-28) nhưng danh mục hình chỉ có 24; UI-17, UI-18, UI-20, UI-21 không có hình; Hình 17 = UI-19, Hình 18 = UI-22. | Báo cáo §16 so với danh mục Hình | Truy vết màn hình bị sai | Thống nhất đánh số và bổ sung 4 hình còn thiếu | Medium | Đã xác nhận |
| GAP-004 | ADM | Giao diện thiếu | UC-ADM-01…07 | Không có mockup nào của Admin tổng quan, tài khoản/tổ chức, xác minh chuyên viên, vai trò, cài đặt (chỉ thấy menu). | Hình 14, 15 menu Quản trị | Role Admin chưa thể thiết kế | Bổ sung mockup Admin Operations | High | Đã xác nhận |
| GAP-005 | AUD | Giao diện thiếu | UC-AUD-01…04 | Nhật ký kiểm toán, Khóa và chữ ký, Vùng dữ liệu chỉ có tên menu, chưa có màn hình. | Hình 14, 15 | Không kiểm soát được bảo mật | Bổ sung mockup | High | Đã xác nhận |
| GAP-006 | KNW | Giao diện thiếu | UC-KNW-01 | Không có màn quản lý nguồn luật/danh mục Global, Rule Builder chỉ là khung văn bản. | Báo cáo §11 | — | Thiết kế Law Pack Studio | Medium | Đã xác nhận |
| GAP-007 | KNW | Giao diện thiếu | UC-KNW-05 | Thu hồi/lùi phiên bản Law Pack đã phát hành chưa có luồng. | Báo cáo §14.2 | Rủi ro khi gói sai | Bổ sung quy trình thu hồi | High | Đã xác nhận |
| GAP-008 | SUP | Giao diện thiếu | UC-SUP-01; UC-SUP-02 | Support Center phía User không có mockup (tạo yêu cầu, theo dõi ca, trả lời). | Báo cáo §16.1 | Luồng End-to-End đứt phía User | Bổ sung mockup | High | Đã xác nhận |
| GAP-009 | SUP | Giao diện thiếu | UC-SUP-04; UC-SUP-10; UC-SUP-11; UC-SUP-13 | Phân công, chuyển chuyên gia, Tra cứu luật, Kho phản ví dụ, Báo cáo ca, Mẫu phản hồi chỉ có menu. | Hình 13 | — | Bổ sung mockup | Medium | Đã xác nhận |
| GAP-010 | DBT | Giao diện thiếu | UC-DBT-06 | Phía Người thân (nhận lời mời, xem) chưa có mockup. | Hình 16 chỉ phía User | nhóm quyền Người thân (R01-B, thuộc Role R01) thiếu giao diện | Thiết kế màn hình người nhận | Medium | Đã xác nhận |
| GAP-011 | EVI | Giao diện thiếu | UC-EVI-03; UC-SHR-01 | Không có màn hình xem trước bản che, chọn người nhận, mã so khớp khóa. | Báo cáo §9.4 | — | Thiết kế Consent Gateway UI | High | Đã xác nhận |
| GAP-012 | CON | Giao diện thiếu | UC-CON-03; UC-CON-04 | So sánh phiên bản và so sánh trước khi ký chưa có mockup. | Báo cáo §5.1 | — | Bổ sung | Low | Đã xác nhận |
| GAP-013 | LEG | Giao diện thiếu | UC-LEG-03 | Thông báo/tác động thay đổi luật phía User chưa có mockup. | Báo cáo §5.5 | — | Bổ sung | Medium | Đã xác nhận |
| GAP-014 | AGT | Giao diện thiếu | UC-AGT-03 | Nhận diện ép buộc/đe dọa chưa có mockup và danh bạ kênh hỗ trợ chưa có UC quản trị. | Báo cáo §5.6 | Rủi ro an toàn | Chấp nhận UC-ADM-07 (Đề xuất) | Critical | Đã xác nhận |
| GAP-015 | DSH | Giao diện thiếu | UC-DSH-02 | Không có trung tâm thông báo; chưa định nghĩa loại, kênh, ngôn ngữ. | Chỉ có biểu tượng chuông | — | Định nghĩa danh mục thông báo | Medium | Đã xác nhận |
| GAP-016 | DSH | Giao diện chưa có nghiệp vụ | UC-DSH-01 | Ô 'Tìm trong hồ sơ' xuất hiện trên mọi màn hình nhưng chưa có mô tả nghiệp vụ (phạm vi, chỉ cục bộ?). | Mockup | — | Mô tả UC tìm kiếm toàn cục | Low | Đã xác nhận |
| GAP-017 | SEC | Giao diện chưa có nghiệp vụ | UC-SEC-03 | 'Gửi báo cáo ẩn danh để cải thiện' (Hình 18) khác Wage Radar; chưa được mô tả trong báo cáo. | Hình 18 | Rủi ro quyền riêng tư | Xác nhận mục đích và dữ liệu | Critical | Đã xác nhận |
| GAP-018 | ERR | Giao diện chưa có nghiệp vụ | UC-ERR-02 | Toggle 'Tự chụp ảnh hoặc đọc tin nhắn' (Hình 20) mâu thuẫn tinh thần không thu thập tự động. | Hình 20; Báo cáo §14 | Rủi ro riêng tư | Xác nhận có làm hay bỏ | Critical | Đã xác nhận |
| GAP-019 | LOG | Luồng chưa hoàn chỉnh | UC-LOG-01 | 'Được bên độc lập xác nhận' – ai xác nhận và bằng cách nào chưa nêu. | Báo cáo §5.7 | Mức nguồn không rõ | Xác nhận | Medium | Đã xác nhận |
| GAP-020 | LOG | Luồng chưa hoàn chỉnh | UC-LOG-04 | Không có màn hình hiệu chỉnh sau khóa kỳ. | Báo cáo §5.7 | — | Bổ sung | Medium | Đã xác nhận |
| GAP-021 | PAY | Luồng chưa hoàn chỉnh | UC-PAY-02 | Mockup hiển thị chuỗi bước khác với 8 bước MG-Reconcile trong báo cáo; lớp so với pháp luật chưa hiển thị. | Hình 03 vs §10.2 | Hiểu sai luồng | Thống nhất | Medium | Đã xác nhận |
| GAP-022 | PAY | Luồng chưa hoàn chỉnh | UC-PAY-01 | Chưa có màn hình thiết lập kỳ lương/ngày chốt công theo hợp đồng. | Báo cáo §5.2 | — | Bổ sung | Medium | Đã xác nhận |
| GAP-023 | EVI | Luồng chưa hoàn chỉnh | UC-EVI-04; UC-SEC-04 | Xóa dữ liệu của user xung đột với chuỗi mã băm bất biến; chưa nêu cách xử lý. | Báo cáo §5.3, Hình 18 | Xung đột nghiệp vụ | Xác nhận chính sách | Critical | Đã xác nhận |
| GAP-024 | SUP | Luồng chưa hoàn chỉnh | UC-SUP-04 | Quy tắc ưu tiên ca, SLA, trạng thái hợp lệ chưa nêu. | Hình 13, 17 | — | Xác nhận | Medium | Đã xác nhận |
| GAP-025 | SUP | Luồng chưa hoàn chỉnh | UC-SUP-12 | Chính sách lưu và mở lại ca sau khi grant hết hạn chưa rõ. | — | — | Xác nhận | Medium | Đã xác nhận |
| GAP-026 | DBT | Luồng chưa hoàn chỉnh | UC-DBT-04 | Cách người thân chưa có app/khóa nhận grant E2EE; 'Người nhận tiền' (H10) và 'Người được cấp quyền' (H16) là hai khái niệm có liên kết hay không. | Hình 10, 16 | Trùng/thiếu thực thể | Xác nhận | Medium | Đã xác nhận |
| GAP-027 | RAD | Luồng chưa hoàn chỉnh | UC-RAD-01 | Rút đồng ý chỉ dừng từ kỳ kế tiếp; dữ liệu đã tổng hợp không rút từng cá nhân – chưa nêu thông điệp. | Báo cáo §12 | — | Bổ sung nội dung giải thích | Medium | Đã xác nhận |
| GAP-028 | RAD | Luồng chưa hoàn chỉnh | UC-RAD-04 | Chính sách Radar và màn hình chuyên viên xem Radar không có mockup. | Báo cáo §16.1 | — | Bổ sung | Low | Đã xác nhận |
| GAP-029 | RCN | Luồng chưa hoàn chỉnh | UC-RCN-01 | Chưa có màn nhập liệu RCN; nguồn 'ngày giấy phép có thể làm' và 'nhóm A/B' chưa rõ. | Hình 23, 24 | Không xác định được input | Xác nhận mô hình dữ liệu | High | Đã xác nhận |
| GAP-030 | DSH | Đầu vào/đầu ra chưa rõ | UC-DSH-01 | Quy tắc sinh 'Việc nên làm' chưa mô tả. | Hình 01 | — | Định nghĩa | Medium | Đã xác nhận |
| GAP-031 | TWN | Đầu vào/đầu ra chưa rõ | UC-TWN-01 | Nguồn tỷ giá (user nhập/nguồn ngoài) và ngày tỷ giá chưa rõ. | Hình 05 | Kết quả quy đổi không kiểm chứng | Xác nhận | Medium | Đã xác nhận |
| GAP-032 | CST | Đầu vào/đầu ra chưa rõ | UC-CST-02 | Hình 09 ghi 'không kết luận hợp pháp' trong khi báo cáo mô tả đối chiếu với quy tắc hành lang. | Hình 09 vs §5.8 | Mâu thuẫn | Xác nhận phạm vi | Medium | Đã xác nhận |
| GAP-033 | SHR | Đầu vào/đầu ra chưa rõ | UC-SHR-01; UC-DBT-04 | Thời hạn grant mặc định không đồng nhất (14 ngày ở H07/H16; 'còn 7 ngày' ở H13). | Hình 07, 13, 16 | — | Thống nhất | Low | Đã xác nhận |
| GAP-034 | EVI | Đầu vào/đầu ra chưa rõ | UC-EVI-03 | Bản dịch Case Pack song ngữ do ai dịch (LLM cục bộ hay chuyên gia). | Báo cáo §5.3 | — | Xác nhận | Medium | Đã xác nhận |
| GAP-035 | SEC | Đầu vào/đầu ra chưa rõ | UC-SEC-04 | Chính sách lưu dữ liệu tại Z2 (số ngày) chưa nêu. | Hình 18 | — | Xác nhận | Medium | Đã xác nhận |
| GAP-036 | AUT | Mâu thuẫn tài liệu | UC-AUT-01 | Bảng đối chiếu: 'Giao diện chỉ dùng tiếng Việt' trong khi nguyên tắc thiết kế yêu cầu đa ngôn ngữ/RTL. | Báo cáo §16 so với §11 | Phạm vi i18n | Xác nhận MVP | Medium | Đã xác nhận |
| GAP-037 | ADM | Mâu thuẫn tài liệu | — | Báo cáo nêu ba role chính nhưng thực tế có nhiều vai trò con (Manager, Expert, Editor/Reviewer/Publisher, Security, AI Studio). Mô hình RBAC chính thức chưa được xác nhận. | Báo cáo §3.1 vs §16.1 | Sheet theo role có thể thay đổi | Xác nhận danh sách role | High | Đã xác nhận |
| GAP-038 | KNW | Mâu thuẫn tài liệu | UC-KNW-04 | Báo cáo nêu thao tác phát hành ưu tiên trên Web nhưng Hình 14 cho phép Duyệt trên mobile. | Báo cáo §16 vs Hình 14 | — | Xác nhận | Low | Đã xác nhận |
| GAP-039 | ADM | Thiếu role/nghiệp vụ | UC-ADM-05 | Gói dịch vụ/thuê bao tổ chức, thanh toán chưa có mô tả. | Báo cáo §7 | Chưa tính phí | Xác nhận có trong MVP | Medium | Đề xuất |
| GAP-040 | SUP | Thiếu role/nghiệp vụ | — | Báo cáo tổng hợp cho nhà tài trợ và thống kê đào tạo cho đơn vị phái cử: không có role/UC. | Báo cáo §7.7, Bảng 8 | Thiếu đầu ra cho bên liên quan | Xác nhận có làm không | Low | Đề xuất |
| GAP-041 | AIS | Thiếu role/nghiệp vụ | UC-AIS-03 | Benchmark, mô phỏng Radar, trace chưa có mockup. | Báo cáo §16.1 | — | Bổ sung | Low | Đề xuất |
| GAP-042 | DSH | Thiếu role/nghiệp vụ | — | Mockup nâng cấp (H19–H24) chưa có ở bảng đối chiếu hiện hữu nhưng có trong §16.5–16.6; Đã chốt (xem DEC-18) phạm vi MVP. | Hình 19–24 | Phạm vi | Xác nhận | Medium | Đề xuất |
| GAP-043 | TỔNG | Luồng chưa hoàn chỉnh | 33 UC (DSH-01, CON-02/03/04, LOG-03/04, PAY-03, EVI-01/02/04, LEG-01, AGT-01/02/03, SUP-10, TWN, CST, DBT-01/02/03, SEC, ADM-01/02/05/06/07, AUD-02/04) | Trước rà soát, 33/87 UC không xuất hiện trong luồng nghiệp vụ nào ở 06_Luong_nghiep_vu, nên chưa truy vết được UC ↔ luồng xuyên Role. | Rà soát đối chiếu 03_Danh_muc_UC với 06_Luong_nghiep_vu | Không kiểm soát được tính đầy đủ end-to-end | Đã bổ sung FL-10…FL-14 (suy luận từ UC hiện có, không thêm UC mới); PO/BA xác nhận trình tự bước | Medium | Đề xuất |
| GAP-044 | TỔNG | Luồng chưa hoàn chỉnh | FL-01…FL-09 | 27/41 bước luồng ban đầu chưa có nhánh ngoại lệ (để trống hoặc “—”). | Rà soát cột Nhánh ngoại lệ, 06_Luong_nghiep_vu | Thiếu nhánh xử lý quan trọng khi phát triển SRS | Đã điền từ luồng ngoại lệ E1 của UC đầu tiên trong bước (ghi mã UC nguồn); BA cần bổ sung nhánh ngoại lệ riêng của luồng nếu khác UC | Medium | Đề xuất |
| GAP-045 | TỔNG | Giao diện thiếu | Xem 08_Ra_soat_Menu (MNX-01…MNX-31) | Rà soát menu mockup (29 màn hình): 31 menu/màn hình cần bổ sung, trong đó 14 mức Cao (điểm vào hệ thống, thông báo, yêu cầu hỗ trợ phía User, phân công ca, ý kiến pháp lý, xác minh chuyên viên, nguồn luật, chính sách Radar…). | Đối chiếu 03_Danh_muc_UC với menu 3 role trong artifact mockup | Nhiều UC không có điểm vào trên giao diện | Bổ sung màn hình theo 08_Ra_soat_Menu phần B; xác nhận từng mục | High | Đề xuất |
| GAP-046 | R03 | Giao diện chưa có nghiệp vụ | UC-ADM-04; UC-AUD-03; UC-ADM-05 | Menu Vai trò, Khóa và chữ ký, Cài đặt (Admin) có trên thanh menu nhưng không có màn hình tương ứng. | UI-14/UI-20/UI-21 (menu) | Admin không có nơi thực hiện phân quyền, quản lý khóa, cấu hình | Thiết kế 3 màn hình, nối vào UC-ADM-04, UC-AUD-03, UC-ADM-05 | High | Đề xuất |
| GAP-047 | TỔNG | Mâu thuẫn tài liệu | H25–H28 | Artifact mockup có 29 board (UI-00…UI-28) còn báo cáo chỉ in 24 hình; UI-17, UI-18, UI-20, UI-21 có trong mockup nhưng không có hình đánh số trong báo cáo. | Artifact mockup so với báo cáo (mục 16.1, danh mục hình) | Mapping màn hình không khớp giữa hai tài liệu | Đã thêm H25–H28 vào 05_Lien_ket_Mockup; PO xác nhận bộ màn hình chính thức | Low | Đề xuất |
| GAP-048 | TỔNG | Thiếu role/nghiệp vụ | UC-AUT-04; UC-AUT-05; UC-DSH-03; UC-SUP-14 | Rà soát đầy đủ tính năng phát hiện 4 nghiệp vụ chưa có UC: cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo), nộp hồ sơ xác minh tư cách chuyên viên, trạng thái ngoại tuyến/đồng bộ, tìm kênh hỗ trợ phía User. | Đối chiếu báo cáo §2.3, §5.5–5.7, Bảng 4 với menu mockup | Thiếu điểm vào nghiệp vụ trên giao diện | Đã bổ sung 4 UC; phạm vi chốt tại DEC-01, 04, 05, 07, 08, 19 | High | Đề xuất |
| GAP-049 | TỔNG | Giao diện thiếu | HX01–HX31 | 31 màn hình/tab đề xuất (HX) chưa có thiết kế; đã gắn vào UC và 05_Lien_ket_Mockup, đã chốt đưa vào BRD, chờ thiết kế UI/UX. | 08_Ra_soat_Menu phần B | Thiết kế UI/UX chưa đủ toàn bộ chức năng | Thiết kế UI/UX các màn hình HX theo thứ tự ưu tiên (Cao trước) | High | Đề xuất |

**Tổng hợp theo ưu tiên:** High: 13, Medium: 24, Low: 8, Critical: 4.

## 16. Open Issues – Các vấn đề cần xác nhận

| Mã | Quyết định liên quan | Vấn đề | Nội dung cần xác nhận | Người xác nhận |
|---|---|---|---|---|
| OI-01 | DEC-03 | Quy tắc chồng khoảng EmploymentContext | Giá trị/quy tắc mặc định do BA đặt: Không cho hai bối cảnh cùng thẩm quyền chồng thời gian; nếu chồng thì chặn lưu và yêu cầu chỉnh ngày. Khác thẩm quyền được phép chồng (làm hai nơi) nhưng gắn nhãn "cần làm rõ". Đổi bối cảnh làm kết quả phụ thuộc chuyển Stale. | Chủ đầu tư/PO |
| OI-02 | DEC-05 | Chứng nhận và hiệu lực xác minh chuyên viên | Giá trị/quy tắc mặc định do BA đặt: Danh mục chứng nhận chấp nhận do Admin cấu hình theo thẩm quyền/tổ chức (không cố định theo quốc gia). Chuyên viên chỉ đề nghị; Admin quyết định nhóm quyền. Hiệu lực mặc định 12 tháng rồi tái xác minh; hết hạn thì ca đang mở chuyển chỉ đọc. | Chủ đầu tư/PO |
| OI-03 | DEC-07 | Thông báo: loại, kênh, ngôn ngữ | Giá trị/quy tắc mặc định do BA đặt: Danh mục loại thông báo cố định (nhắc kỳ lương, grant sắp hết hạn, ca có phản hồi, cập nhật Law Pack, kết quả xác minh). Nội dung trung tính, không chứa dữ liệu nhạy cảm, theo ngôn ngữ người dùng. Thêm Trung tâm thông báo (HX). | Chủ đầu tư/PO |
| OI-04 | DEC-11 | Bên độc lập xác nhận bằng chứng | Giá trị/quy tắc mặc định do BA đặt: Bên xác nhận là chuyên viên hoặc tổ chức đã xác minh, không phải bên sử dụng lao động và không phải chính người nộp. Xác nhận ký bằng khóa, ghi vào chuỗi Evidence Log kèm mức xác nhận (chưa/tự xác nhận/độc lập xác nhận). | Chủ đầu tư/PO |
| OI-05 | DEC-20 | Nguồn tỷ giá | Giá trị/quy tắc mặc định do BA đặt: Nguồn tỷ giá là tham số cấu hình theo Country Pack; user có thể nhập tay. Mỗi tỷ giá lưu nguồn và ngày tham chiếu; không có tỷ giá thì kết quả "chưa đủ dữ liệu", không dùng giá trị mặc định. | Chủ đầu tư/PO |
| OI-06 | DEC-25 | "Báo cáo ẩn danh để cải thiện" | Giá trị/quy tắc mặc định do BA đặt: Tùy chọn tách khỏi Wage Radar, mặc định tắt, chỉ gửi mẫu lỗi đã che (loại lỗi, phiên bản, ngôn ngữ), không chứa dữ liệu hồ sơ; mỗi lần bật có giải thích và xem trước. | Chủ đầu tư/PO |
| OI-07 | DEC-31 | Nhắc khi user không trả lời ca | Giá trị/quy tắc mặc định do BA đặt: Ca giữ "Chờ người dùng", không tự đóng. Nhắc tối đa 3 lần theo chu kỳ cấu hình (mặc định ngày 3, 7, 14) qua thông báo trung tính; grant hết hạn thì ca chỉ còn siêu dữ liệu. | Chủ đầu tư/PO |
| OI-08 | DEC-33 | Quy trình khi sự cố ảnh hưởng dữ liệu | Giá trị/quy tắc mặc định do BA đặt: Security & Audit Admin chủ trì: ngăn chặn, đánh giá phạm vi, thông báo người dùng bằng ngôn ngữ của họ trong thời hạn theo thẩm quyền áp dụng, ghi nhật ký không chỉnh sửa được, báo cáo sau sự cố. Thêm menu Sự cố (HX). | Chủ đầu tư/PO |
| OI-09 | DEC-34 | Quản lý ca duyệt trước khi gửi phản hồi | Giá trị/quy tắc mặc định do BA đặt: Cấu hình theo tổ chức; mặc định bật cho ca nhạy cảm (có cờ ép buộc, tranh chấp, chuyển chuyên gia pháp lý). | Chủ đầu tư/PO |
| OI-10 | DEC-38 | Quy tắc ưu tiên ca | Giá trị/quy tắc mặc định do BA đặt: Cao nếu có cờ ép buộc/đe dọa, grant hết hạn trong 3 ngày hoặc tranh chấp lương đã quá hạn; Trung bình nếu đang chờ bổ sung; còn lại Thấp. Quản lý ca được ghi đè kèm lý do. | Chủ đầu tư/PO |
| OI-11 | DEC-39 | Ngày nhắc trong tháng (ví dụ 12, 18, 24) | Giá trị/quy tắc mặc định do BA đặt: Danh sách ngày nhắc do user chọn, mặc định theo ngày chốt kỳ lương trong hợp đồng; không cố định giá trị trong hệ thống. | Chủ đầu tư/PO |
| OI-12 | DEC-41 | Chính sách lưu sau khi đóng ca | Giá trị/quy tắc mặc định do BA đặt: Ca đóng giữ ở chế độ chỉ đọc siêu dữ liệu; nội dung gói giải mã hết hạn theo grant, không giữ thêm. Báo cáo ca chỉ chứa số liệu tổng hợp đã che. User có thể mở lại ca bằng grant mới. | Chủ đầu tư/PO |
| OI-13 | DEC-43 | Gói dịch vụ/thuê bao | Giá trị/quy tắc mặc định do BA đặt: Gói dịch vụ là cờ năng lực theo tổ chức (Support Workspace theo thuê bao; User dùng miễn phí cốt lõi). BRD chỉ quản lý bật/tắt chức năng và hạn mức theo gói, không đặc tả giá. | Chủ đầu tư/PO |
| OI-14 | DEC-44 | UC suy luận từ báo cáo | Giá trị/quy tắc mặc định do BA đặt: UC suy luận được giữ vì cần để nghiệp vụ liền mạch (quản lý danh bạ, xử lý sự cố, quản trị gói) và đều bám một mục báo cáo đã trích ở cột căn cứ. Phạm vi trường dữ liệu là mức tối thiểu có thể mở rộng. | Chủ đầu tư/PO |
| OI-15 | — | Số màn hình mockup (29 bảng) khác 24 hình trong báo cáo (GAP-047) | Thống nhất danh mục hình | Chủ đầu tư/PO |
| OI-16 | — | Độ phủ OCR theo ngôn ngữ/chữ viết cho từng gói | Lập ma trận độ phủ | Chủ đầu tư/PO |
| OI-17 | — | NFR-11…NFR-15 chưa có số liệu | Cung cấp ngưỡng hiệu năng, sẵn sàng, sao lưu, tương thích, tuân thủ | Chủ đầu tư/PO |
| OI-18 | — | Danh sách Country/Corridor Pack triển khai ban đầu và thứ tự ưu tiên | Chọn phạm vi triển khai | Chủ đầu tư/PO |
| OI-19 | — | Mô hình thuê bao Support Workspace (hạn mức, gói) | Xác nhận gói dịch vụ | Chủ đầu tư/PO |
| OI-20 | — | 31 màn hình HX chưa có thiết kế | Thiết kế UI/UX và duyệt | Chủ đầu tư/PO |

## 17. Requirements Traceability Matrix

Bảng truy vết UC → FR → BR → màn hình → luồng → quyết định. Hai cột "Dòng Excel" là số dòng trong bảng nguồn, dùng khi đối chiếu dữ liệu.

| UC | FR | Dòng Excel (Role sheet) | Dòng Excel (03) | BR | Mockup | Luồng | Quyết định | Phân loại căn cứ |
|---|---|---|---|---|---|---|---|---|
| UC-AUT-01 | FR-AUT-01 | R01!2 | 03!2 | BR-AUT-01, BR-AUT-02, BR-AUT-03, BR-AUT-04, BR-AUT-05, BR-AUT-06, BR-AUT-07, BR-AUT-09, BR-AUT-10, BR-AUT-12 | HX01 (bổ sung) | FL-01 | DEC-01 | Suy luận hợp lý |
| UC-AUT-02 | FR-AUT-02 | R01!3; R02!2; R03!2 | 03!3 | BR-AUT-01, BR-AUT-13, BR-AUT-14 | HX01 (bổ sung), HX14 (bổ sung) | FL-06 | DEC-02 | Suy luận hợp lý |
| UC-AUT-03 | FR-AUT-03 | R01!4 | 03!4 | BR-AUT-04, BR-AUT-05, BR-AUT-06, BR-AUT-07, BR-AUT-08, BR-AUT-11, BR-AUT-12 | HX02 (bổ sung) | FL-07 | DEC-03 | Suy luận hợp lý |
| UC-AUT-04 | FR-AUT-04 | R01!5; R02!3; R03!3 | 03!5 | BR-AUT-01, BR-AUT-02, BR-AUT-15, BR-AUT-16, BR-AUT-17 | HX13 (bổ sung) | FL-15 | DEC-04 | Đã chốt theo ý tưởng |
| UC-AUT-05 | FR-AUT-05 | R02!4; R03!4 | 03!6 | BR-ADM-03, BR-ADM-06, BR-AUT-18, BR-AUT-19, BR-AUT-20 | HX14 (bổ sung) | FL-15 | DEC-05 | Đã chốt theo ý tưởng |
| UC-DSH-01 | FR-DSH-01 | R01!6 | 03!7 | BR-AUT-12, BR-DSH-04, BR-DSH-05, BR-DSH-06, BR-LOG-10, BR-LOG-11, BR-PAY-13, BR-EVI-06 | H01 | FL-10 | DEC-06 | Có căn cứ tài liệu |
| UC-DSH-02 | FR-DSH-02 | R01!7; R02!5; R03!5 | 03!8 | BR-DSH-01, BR-DSH-02, BR-DSH-03 | HX03 (bổ sung), HX20 (bổ sung), HX31 (bổ sung) | FL-01, FL-03, FL-07 | DEC-07 | Suy luận hợp lý |
| UC-DSH-03 | FR-DSH-03 | R01!8; R02!6; R03!6 | 03!9 | BR-DSH-07, BR-DSH-08, BR-DSH-09, BR-DSH-10 | HX31 (bổ sung) | FL-15 | DEC-08 | Đã chốt theo ý tưởng |
| UC-CON-01 | FR-CON-01 | R01!9 | 03!10 | BR-CON-01, BR-CON-02, BR-CON-03, BR-CON-04, BR-CON-05, BR-CON-06, BR-CON-07, BR-CON-08, BR-CON-09, BR-CON-10, BR-CON-11, BR-CON-12, BR-CON-13, BR-CON-14 | H02 | FL-01 | DEC-09 | Có căn cứ tài liệu |
| UC-CON-02 | FR-CON-02 | R01!10 | 03!11 | BR-CON-06, BR-CON-07, BR-CON-09, BR-CON-13, BR-CON-14, BR-CON-16 | H02 | FL-10 | — | Có căn cứ tài liệu |
| UC-CON-03 | FR-CON-03 | R01!11 | 03!12 | BR-CON-03, BR-CON-13, BR-CON-15 | HX04 (bổ sung) | FL-10 | DEC-10 | Suy luận hợp lý |
| UC-CON-04 | FR-CON-04 | R01!12 | 03!13 | BR-CON-02, BR-CON-06, BR-CON-12, BR-TWN-10 | HX04 (bổ sung) | FL-10 | DEC-18 | Suy luận hợp lý |
| UC-LOG-01 | FR-LOG-01 | R01!13 | 03!14 | BR-LOG-01, BR-LOG-02, BR-LOG-03, BR-LOG-04, BR-LOG-05, BR-LOG-06, BR-LOG-07, BR-LOG-09 | H08 | FL-01 | DEC-11 | Có căn cứ tài liệu |
| UC-LOG-02 | FR-LOG-02 | R01!14 | 03!15 | BR-LOG-07, BR-LOG-08, BR-EVI-03, BR-EVI-05 | H08, H04 | FL-08 | — | Có căn cứ tài liệu |
| UC-LOG-03 | FR-LOG-03 | R01!15 | 03!16 | BR-LOG-06, BR-LOG-07, BR-LOG-10, BR-LOG-11 | H08, H01 | FL-10 | — | Có căn cứ tài liệu |
| UC-LOG-04 | FR-LOG-04 | R01!16 | 03!17 | BR-LOG-03, BR-LOG-04, BR-LOG-12, BR-LOG-13 | HX05 (bổ sung) | FL-10 | DEC-18 | Suy luận hợp lý |
| UC-PAY-01 | FR-PAY-01 | R01!17 | 03!18 | BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-04, BR-PAY-05, BR-PAY-06, BR-PAY-07, BR-PAY-08, BR-PAY-09, BR-PAY-10, BR-PAY-11, BR-PAY-12 | H03 | FL-01 | DEC-12 | Có căn cứ tài liệu |
| UC-PAY-02 | FR-PAY-02 | R01!18 | 03!19 | BR-LOG-10, BR-LOG-11, BR-PAY-13, BR-PAY-14, BR-PAY-15, BR-PAY-16 | H03, H01 | FL-01 | DEC-13 | Có căn cứ tài liệu |
| UC-PAY-03 | FR-PAY-03 | R01!19 | 03!20 | BR-PAY-13, BR-PAY-17, BR-AGT-04 | H03 | FL-10 | — | Có căn cứ tài liệu |
| UC-PAY-04 | FR-PAY-04 | R01!20 | 03!21 | BR-LOG-12, BR-PAY-16, BR-GRD-02 | Chưa có | FL-08 | DEC-18 | Suy luận hợp lý |
| UC-GRD-01 | FR-GRD-01 | R01!21; R02!7; R03!7 | 03!22 | BR-GRD-01, BR-GRD-02, BR-GRD-03, BR-GRD-04, BR-GRD-05, BR-GRD-06 | H03, H07, H21 | FL-01 | DEC-14 | Suy luận hợp lý |
| UC-EVI-01 | FR-EVI-01 | R01!22 | 03!23 | BR-EVI-01, BR-EVI-02, BR-EVI-03, BR-EVI-04, BR-EVI-05, BR-EVI-06, BR-EVI-07 | H04 | FL-10 | — | Có căn cứ tài liệu |
| UC-EVI-02 | FR-EVI-02 | R01!23 | 03!24 | BR-EVI-05, BR-EVI-06, BR-EVI-07, BR-EVI-08 | H04 | FL-10 | — | Có căn cứ tài liệu |
| UC-EVI-03 | FR-EVI-03 | R01!24 | 03!25 | BR-EVI-10, BR-EVI-11, BR-EVI-12, BR-EVI-13 | H04 | FL-01, FL-02 | DEC-15 | Suy luận hợp lý |
| UC-EVI-04 | FR-EVI-04 | R01!25 | 03!26 | BR-LOG-13, BR-EVI-03, BR-EVI-09 | HX11 (bổ sung) | FL-10 | DEC-18, DEC-26 | Suy luận hợp lý |
| UC-SHR-01 | FR-SHR-01 | R01!26; R02!8 | 03!27 | BR-SHR-01, BR-SHR-02, BR-SHR-03, BR-SHR-04, BR-SHR-05, BR-SHR-06, BR-SHR-07 | H07, H18, H04 | FL-01, FL-02 | DEC-15 | Suy luận hợp lý |
| UC-SHR-02 | FR-SHR-02 | R01!27; R02!9 | 03!28 | BR-SHR-04, BR-SHR-06, BR-SHR-08 | H18 | FL-02 | DEC-15 | Có căn cứ tài liệu |
| UC-LEG-01 | FR-LEG-01 | R01!28; R02!10 | 03!29 | BR-LEG-01, BR-LEG-02, BR-LEG-03, BR-LEG-04, BR-LEG-05, BR-LEG-06, BR-KNW-11 | H06 | FL-12 | DEC-13 | Có căn cứ tài liệu |
| UC-LEG-02 | FR-LEG-02 | R01!29 | 03!30 | BR-LEG-05, BR-LEG-06, BR-KNW-14 | H06 | FL-03 | DEC-17 | Suy luận hợp lý |
| UC-LEG-03 | FR-LEG-03 | R01!30 | 03!31 | BR-GRD-02, BR-LEG-05 | HX09 (bổ sung) | FL-03 | DEC-18 | Suy luận hợp lý |
| UC-AGT-01 | FR-AGT-01 | R01!31 | 03!32 | BR-GRD-02, BR-AGT-01, BR-AGT-02, BR-AGT-03 | H07, HX07 (bổ sung) | FL-12 | — | Có căn cứ tài liệu |
| UC-AGT-02 | FR-AGT-02 | R01!32 | 03!33 | BR-PAY-17, BR-AGT-04 | H07, H03 | FL-12 | — | Có căn cứ tài liệu |
| UC-AGT-03 | FR-AGT-03 | R01!33 | 03!34 | BR-AGT-05, BR-ADM-11 | HX08 (bổ sung) | FL-12 | DEC-18 | Suy luận hợp lý |
| UC-SUP-01 | FR-SUP-01 | R01!34; R02!11 | 03!35 | BR-SHR-01, BR-SUP-01, BR-SUP-02 | H07, HX06 (bổ sung) | FL-01 | DEC-18 | Suy luận hợp lý |
| UC-SUP-02 | FR-SUP-02 | R01!35; R02!12 | 03!36 | BR-SUP-02, BR-SUP-06 | H17, HX06 (bổ sung) | FL-01 | DEC-18, DEC-31 | Suy luận hợp lý |
| UC-SUP-03 | FR-SUP-03 | R02!13 | 03!37 | BR-SUP-01, BR-SUP-02, BR-SUP-04, BR-SUP-05 | H13, H17 | FL-01 | — | Có căn cứ tài liệu |
| UC-SUP-04 | FR-SUP-04 | R02!14 | 03!38 | BR-SUP-02, BR-SUP-03, BR-SUP-04 | HX15 (bổ sung) | FL-01 | DEC-18, DEC-38 | Suy luận hợp lý |
| UC-SUP-05 | FR-SUP-05 | R02!15 | 03!39 | BR-EVI-12, BR-SHR-05, BR-SUP-05 | H13 | FL-01, FL-02 | — | Có căn cứ tài liệu |
| UC-SUP-06 | FR-SUP-06 | R02!16 | 03!40 | BR-PAY-13, BR-GRD-02, BR-SUP-02 | H13, H21 | FL-01 | — | Có căn cứ tài liệu |
| UC-SUP-07 | FR-SUP-07 | R02!17 | 03!41 | BR-SUP-02, BR-SUP-06, BR-SUP-07 | H17 | FL-01, FL-07 | DEC-34 | Có căn cứ tài liệu |
| UC-SUP-08 | FR-SUP-08 | R02!18 | 03!42 | BR-GRD-02, BR-EVI-07, BR-SUP-09 | H21 | FL-01 | — | Có căn cứ tài liệu |
| UC-SUP-09 | FR-SUP-09 | R02!19 | 03!43 | BR-RCN-08, BR-RCN-09 | H24 | FL-07 | — | Có căn cứ tài liệu |
| UC-SUP-10 | FR-SUP-10 | R02!20 | 03!44 | BR-LEG-01, BR-LEG-04 | H13 | FL-12 | DEC-18 | Suy luận hợp lý |
| UC-SUP-11 | FR-SUP-11 | R02!21 | 03!45 | BR-SUP-02, BR-SUP-08, BR-ADM-06 | HX16 (bổ sung) | FL-01 | DEC-18 | Suy luận hợp lý |
| UC-SUP-12 | FR-SUP-12 | R02!22 | 03!46 | BR-SUP-02, BR-SUP-09 | H21, HX18 (bổ sung) | FL-01 | DEC-41 | Suy luận hợp lý |
| UC-SUP-13 | FR-SUP-13 | R02!23 | 03!47 | BR-SUP-02, BR-SUP-07, BR-ADM-03 | H13, HX19 (bổ sung) | FL-01 | DEC-18 | Đã chốt theo ý tưởng |
| UC-SUP-14 | FR-SUP-14 | R01!36; R02!24 | 03!48 | BR-AUT-03, BR-AUT-04, BR-ADM-11, BR-SUP-10, BR-SUP-11, BR-SUP-12, BR-SUP-13 | HX07 (bổ sung) | FL-15 | DEC-19 | Đã chốt theo ý tưởng |
| UC-TWN-01 | FR-TWN-01 | R01!37 | 03!49 | BR-TWN-01, BR-TWN-02, BR-TWN-03, BR-TWN-04, BR-TWN-05, BR-TWN-06, BR-TWN-07, BR-TWN-08, BR-TWN-09 | H05 | FL-11 | DEC-20 | Có căn cứ tài liệu |
| UC-TWN-02 | FR-TWN-02 | R01!38 | 03!50 | BR-CON-06, BR-TWN-02, BR-TWN-10 | HX10 (bổ sung) | FL-11 | DEC-18 | Suy luận hợp lý |
| UC-CST-01 | FR-CST-01 | R01!39 | 03!51 | BR-CST-01, BR-CST-02, BR-CST-03, BR-CST-04, BR-CST-05, BR-CST-06, BR-CST-07 | H09 | FL-11 | — | Có căn cứ tài liệu |
| UC-CST-02 | FR-CST-02 | R01!40 | 03!52 | BR-CST-07, BR-CST-08 | H09 | FL-11 | DEC-13 | Có căn cứ tài liệu |
| UC-DBT-01 | FR-DBT-01 | R01!41 | 03!53 | BR-DBT-01, BR-DBT-02, BR-DBT-03, BR-DBT-04, BR-DBT-05 | H10 | FL-11 | — | Có căn cứ tài liệu |
| UC-DBT-02 | FR-DBT-02 | R01!42 | 03!54 | BR-TWN-08, BR-DBT-06, BR-DBT-07, BR-DBT-08, BR-DBT-09 | H10 | FL-11 | DEC-22 | Có căn cứ tài liệu |
| UC-DBT-03 | FR-DBT-03 | R01!43 | 03!55 | BR-TWN-09, BR-DBT-13 | H10, H05 | FL-11 | DEC-18 | Suy luận hợp lý |
| UC-DBT-04 | FR-DBT-04 | R01!44 | 03!56 | BR-SHR-06, BR-DBT-10, BR-DBT-11, BR-DBT-12 | H16 | FL-05 | — | Có căn cứ tài liệu |
| UC-DBT-05 | FR-DBT-05 | R01!45 | 03!57 | BR-SHR-06, BR-DBT-12 | H16 | FL-05 | — | Có căn cứ tài liệu |
| UC-DBT-06 | FR-DBT-06 | R01!46 | 03!58 | BR-SHR-04, BR-DBT-11 | HX12 (bổ sung) | FL-05 | DEC-15, DEC-18 | Suy luận hợp lý |
| UC-RAD-01 | FR-RAD-01 | R01!47 | 03!59 | BR-RAD-01, BR-RAD-02, BR-RAD-03, BR-RAD-04, BR-RAD-05, BR-RAD-06, BR-RAD-07, BR-RAD-08, BR-RAD-09, BR-RAD-10 | H11 | FL-04 | DEC-23 | Có căn cứ tài liệu |
| UC-RAD-02 | FR-RAD-02 | R01!48 | 03!60 | BR-SHR-08, BR-RAD-01, BR-RAD-08, BR-RAD-10, BR-RAD-12 | H11, H18 | FL-04 | — | Có căn cứ tài liệu |
| UC-RAD-03 | FR-RAD-03 | R01!49; R02!25 | 03!61 | BR-RAD-09, BR-RAD-11 | H12, HX17 (bổ sung) | FL-04 | DEC-18 | Có căn cứ tài liệu |
| UC-RAD-04 | FR-RAD-04 | R03!8 | 03!62 | BR-RAD-08, BR-RAD-09, BR-RAD-10, BR-RAD-12 | HX24 (bổ sung) | FL-04 | DEC-18, DEC-32 | Suy luận hợp lý |
| UC-RAD-05 | FR-RAD-05 | R03!9 | 03!63 | BR-RAD-09, BR-RAD-10, BR-RAD-11 | H12 | FL-04 | DEC-42 | Suy luận hợp lý |
| UC-SEC-01 | FR-SEC-01 | R01!50 | 03!64 | BR-AUT-13, BR-SEC-01, BR-SEC-03 | H18, HX13 (bổ sung) | FL-13 | — | Có căn cứ tài liệu |
| UC-SEC-02 | FR-SEC-02 | R01!51 | 03!65 | BR-SEC-02, BR-SEC-03 | H18 | FL-13 | — | Có căn cứ tài liệu |
| UC-SEC-03 | FR-SEC-03 | R01!52 | 03!66 | BR-SEC-04, BR-SEC-05, BR-SEC-06 | H18, HX13 (bổ sung) | FL-13 | DEC-25, DEC-30 | Có căn cứ tài liệu |
| UC-SEC-04 | FR-SEC-04 | R01!53 | 03!67 | BR-SEC-07, BR-SEC-08 | H18 | FL-13 | DEC-26 | Có căn cứ tài liệu |
| UC-ERR-01 | FR-ERR-01 | R01!54; R02!26 | 03!68 | BR-ERR-01, BR-ERR-02, BR-ERR-03, BR-ERR-04, BR-ERR-05 | H19 | FL-08 | DEC-27 | Đã chốt theo ý tưởng |
| UC-ERR-02 | FR-ERR-02 | R01!55 | 03!69 | BR-ERR-06, BR-ERR-07, BR-ERR-08, BR-ERR-09 | H20 | FL-08 | DEC-28 | Đã chốt theo ý tưởng |
| UC-RCN-01 | FR-RCN-01 | R01!56; R02!27 | 03!70 | BR-RCN-01, BR-RCN-02, BR-RCN-03, BR-RCN-04, BR-RCN-05, BR-RCN-06, BR-RCN-07, BR-RCN-08 | H23 | FL-07 | DEC-18, DEC-39 | Đã chốt theo ý tưởng |
| UC-RCN-02 | FR-RCN-02 | R01!57 | 03!71 | BR-RCN-08, BR-RCN-09 | H23 | FL-07 | — | Đã chốt theo ý tưởng |
| UC-KNW-01 | FR-KNW-01 | R03!10 | 03!72 | BR-KNW-01, BR-KNW-02, BR-KNW-03 | HX23 (bổ sung) | FL-03 | DEC-18 | Suy luận hợp lý |
| UC-KNW-02 | FR-KNW-02 | R03!11 | 03!73 | BR-KNW-04, BR-KNW-05, BR-KNW-07, BR-KNW-08, BR-KNW-09, BR-KNW-11 | H14 | FL-03 | — | Có căn cứ tài liệu |
| UC-KNW-03 | FR-KNW-03 | R03!12 | 03!74 | BR-KNW-06, BR-KNW-09 | H14 | FL-03 | — | Có căn cứ tài liệu |
| UC-KNW-04 | FR-KNW-04 | R03!13 | 03!75 | BR-KNW-10, BR-KNW-12, BR-KNW-13 | H14, H22 | FL-03 | — | Có căn cứ tài liệu |
| UC-KNW-05 | FR-KNW-05 | R03!14 | 03!76 | BR-KNW-10, BR-KNW-14, BR-AUD-07 | H14 | FL-03 | DEC-18 | Có căn cứ tài liệu |
| UC-IMP-01 | FR-IMP-01 | R03!15 | 03!77 | BR-IMP-01, BR-IMP-02, BR-IMP-03, BR-IMP-04 | H22 | FL-03 | — | Có căn cứ tài liệu |
| UC-IMP-02 | FR-IMP-02 | R03!16 | 03!78 | BR-IMP-05, BR-IMP-06 | H22 | FL-03 | — | Có căn cứ tài liệu |
| UC-AIS-01 | FR-AIS-01 | R03!17 | 03!79 | BR-AIS-05, BR-AIS-06 | H15 | FL-09 | — | Có căn cứ tài liệu |
| UC-AIS-02 | FR-AIS-02 | R03!18 | 03!80 | BR-AIS-01, BR-AIS-02, BR-AIS-03, BR-AIS-04 | H15 | FL-09 | — | Có căn cứ tài liệu |
| UC-AIS-03 | FR-AIS-03 | R03!19 | 03!81 | BR-AIS-05, BR-AIS-06 | H15 | FL-09 | DEC-18 | Suy luận hợp lý |
| UC-ADM-01 | FR-ADM-01 | R03!20 | 03!82 | BR-ADM-02, BR-AUD-08, BR-AUD-09 | H15 | FL-14 | DEC-18 | Suy luận hợp lý |
| UC-ADM-02 | FR-ADM-02 | R02!28; R03!21 | 03!83 | BR-ADM-01, BR-ADM-02, BR-ADM-03, BR-ADM-04 | HX21 (bổ sung) | FL-14 | DEC-18 | Suy luận hợp lý |
| UC-ADM-03 | FR-ADM-03 | R02!29; R03!22 | 03!84 | BR-ADM-03, BR-ADM-05, BR-ADM-06, BR-ADM-07 | HX14 (bổ sung), HX21 (bổ sung) | FL-06, FL-15 | DEC-18 | Suy luận hợp lý |
| UC-ADM-04 | FR-ADM-04 | R03!23 | 03!85 | BR-ADM-01, BR-ADM-07 | HX22 (bổ sung) | FL-06 | DEC-18, DEC-32 | Suy luận hợp lý |
| UC-ADM-05 | FR-ADM-05 | R03!24 | 03!86 | BR-ADM-08, BR-ADM-09, BR-ADM-10 | HX26 (bổ sung) | FL-14 | DEC-43 | Đã chốt theo ý tưởng |
| UC-ADM-06 | FR-ADM-06 | R03!25 | 03!87 | BR-AUD-08, BR-AUD-09 | HX27 (bổ sung) | FL-14 | — | Đã chốt theo ý tưởng |
| UC-ADM-07 | FR-ADM-07 | R03!26 | 03!88 | BR-ADM-03, BR-ADM-11 | HX07 (bổ sung), HX29 (bổ sung) | FL-14 | DEC-44 | Đã chốt theo ý tưởng |
| UC-AUD-01 | FR-AUD-01 | R03!27 | 03!89 | BR-AUD-01, BR-AUD-02, BR-AUD-03 | Chưa có | FL-06, FL-09 | DEC-18 | Suy luận hợp lý |
| UC-AUD-02 | FR-AUD-02 | R03!28 | 03!90 | BR-AUD-04, BR-AUD-05 | HX25 (bổ sung) | FL-13 | DEC-18 | Suy luận hợp lý |
| UC-AUD-03 | FR-AUD-03 | R03!29 | 03!91 | BR-AUD-06, BR-AUD-07 | H14, HX30 (bổ sung) | FL-03 | DEC-18 | Suy luận hợp lý |
| UC-AUD-04 | FR-AUD-04 | R03!30 | 03!92 | BR-AUD-08, BR-AUD-09 | HX28 (bổ sung) | FL-14 | DEC-33, DEC-44 | Đã chốt theo ý tưởng |

**Truy vết GAP → UC/FR:** cột "UC liên quan" ở mục 15; **Truy vết màn hình:** cột "Mockup" ở mục 17 và `MO_TA_GIAO_DIEN.md` mục 15.

## 18. Tóm tắt phạm vi bàn giao

**Phân kỳ:** MVP gồm H01–H18; năng lực nâng cấp (ERR, RCN, Legal Impact Lab, Giám sát AI) thuộc giai đoạn 2 (DEC-36, DEC-27).

| Phân hệ | Tên | Số UC |
|---|---|---|
| AUT | Tài khoản, Onboarding & Bối cảnh việc làm | 5 |
| DSH | Tổng quan, Thông báo & Hành trình | 3 |
| CON | Contract DNA | 4 |
| LOG | Work Log | 4 |
| PAY | PayGuard AI | 4 |
| GRD | GuardProof – Kiểm chứng nhận định | 1 |
| EVI | Evidence Vault & Case Pack | 4 |
| SHR | Chia sẻ & Đồng ý (Consent) | 2 |
| LEG | Legal Compass | 3 |
| AGT | Rights Agent | 3 |
| SUP | Support Center & Support Workspace | 14 |
| TWN | Salary Twin | 2 |
| CST | Cost Ledger | 2 |
| DBT | Debt & Family | 6 |
| RAD | Wage Radar | 5 |
| SEC | Bảo mật & Quyền riêng tư (User) | 4 |
| ERR | Employment Rights Reconstruction (nâng cấp) | 2 |
| RCN | Rights Continuity Navigator (nâng cấp) | 2 |
| KNW | Knowledge Admin & Law Pack Studio | 5 |
| IMP | Legal Impact Lab | 2 |
| AIS | Intelligence Studio – Giám sát AI | 3 |
| ADM | Quản trị hệ thống & Tổ chức | 7 |
| AUD | Bảo mật, Kiểm toán & Khóa | 4 |

**Tổng:** 91 UC.

**Bộ tài liệu bàn giao:** `BRD.md` (yêu cầu nghiệp vụ), `SRS.md` (đặc tả hệ thống), `MO_TA_GIAO_DIEN.md` (đặc tả giao diện), file thiết kế và bản mẫu tương tác.

## 19. Yêu cầu giao diện và trải nghiệm người dùng (UI/UX)

Mục này ghi lại yêu cầu nghiệp vụ về giao diện, đã được thể hiện trong bộ thiết kế và bản mẫu tương tác. Mô tả chi tiết từng màn nằm trong `MO_TA_GIAO_DIEN.md`. Mã `UIR-xx` do BA đặt để truy vết; nhãn `[BA-ĐX]` nghĩa là đề xuất cần chủ sở hữu xác nhận.

### 19.1 Mục tiêu giao diện

- Người lao động hiểu được giá trị của ứng dụng ngay ở trang chủ và bắt đầu dùng mà không cần tài khoản (khớp nguyên tắc dữ liệu ở lại trên máy).
- Mỗi vai trò chỉ thấy chức năng của mình; Admin không thấy nội dung hồ sơ cá nhân.
- Mọi luồng nghiệp vụ trong 91 UC có thể trình diễn bằng bản mẫu bấm được trước khi lập trình.

### 19.2 Yêu cầu giao diện (UIR)

| Mã | Yêu cầu | Căn cứ | Nhãn | UC liên quan |
|---|---|---|---|---|
| UIR-01 | Có trang chủ công khai gồm: giới thiệu, tính năng, cách hoạt động, phạm vi luật theo quốc gia, cam kết riêng tư, câu hỏi thường gặp, tải ứng dụng, chân trang đầy đủ (sản phẩm, tài nguyên, về chúng tôi, pháp lý, hỗ trợ khẩn cấp, miễn trừ) | Mục đích hệ thống; DEC về dữ liệu cục bộ | BA-ĐX | UC-AUT-01, UC-AUT-02 |
| UIR-02 | Trang chủ có nút vào Đăng ký và Đăng nhập; không bắt buộc tài khoản để bắt đầu (chế độ chỉ trên máy) | UC-AUT-01 | NGUỒN | UC-AUT-01 |
| UIR-03 | Đăng ký chia bước: tài khoản, mã xác minh, nơi làm việc, cách dùng; bước nơi làm việc cho phép bỏ qua | UC-AUT-01, UC-AUT-02 | NGUỒN | UC-AUT-01, UC-AUT-02 |
| UIR-04 | Đăng nhập hỗ trợ email hoặc số điện thoại, mật khẩu, ghi nhớ thiết bị, Passkey, quên mật khẩu, khôi phục bằng cụm 12 từ | UC-AUT-02, UC-AUT-04/05 | NGUỒN / BA-ĐX | UC-AUT-02, UC-AUT-04, UC-AUT-05 |
| UIR-05 | Khi lỗi nhập, hiển thị thông báo nêu rõ cần sửa gì và giữ nguyên dữ liệu đã nhập | Nguyên tắc dùng được | BA-ĐX | Toàn bộ UC có form |
| UIR-06 | App di động có luồng mở lần đầu: giới thiệu, ngôn ngữ, tài khoản, PIN, sinh trắc học, xin quyền từng mục có giải thích | UC-AUT-01, UC-SEC-01 | NGUỒN | UC-AUT-01, UC-SEC-01 |
| UIR-07 | Hỗ trợ 8 ngôn ngữ giao diện; bố cục không vỡ với chữ dài | Phạm vi toàn cầu | NGUỒN | UC-AUT-01 |
| UIR-08 | Mỗi vai trò có menu riêng theo nhóm chức năng; menu thu gọn/mở rộng được; số lượng thông báo hiện trên chuông | Ma trận Role × UC | NGUỒN | Toàn bộ |
| UIR-09 | Không hiển thị mã màn hình, tên vai trò kỹ thuật hoặc nhãn "bản dùng thử" trên giao diện người dùng cuối | Yêu cầu của chủ dự án | NGUỒN | — |
| UIR-10 | Giao diện đáp ứng ít nhất hai khung: web (≥1180 px, có tablet 760–1180 px) và app (390 px) với cùng nội dung | Yêu cầu của chủ dự án | NGUỒN | — |
| UIR-11 | Màn tổng quan của mỗi vai trò có chỉ số và biểu đồ phù hợp (ví dụ lương lệch theo tháng cho người lao động) | UC-DSH-xx | NGUỒN | UC-DSH-01…03 |
| UIR-12 | Thao tác nguy hiểm (thu hồi quyền, xóa, xuất bản) có hộp thoại xác nhận nêu hậu quả | Phân quyền, đồng ý | BA-ĐX | UC-SHR, UC-ADM |
| UIR-13 | Mỗi UC được tách màn theo từng bước, từng luồng thay thế, từng ngoại lệ và màn hoàn tất; không gộp | Yêu cầu của chủ dự án | NGUỒN | 91 UC |
| UIR-14 | Có trạng thái trống, đang tải, lỗi, thiếu dữ liệu ("Chưa đủ dữ liệu") ở mọi danh sách và biểu đồ | Quy tắc không suy diễn khi thiếu luật | BA-ĐX | Toàn bộ |
| UIR-15 | Trợ năng: tương phản chữ, vùng chạm 44 px, dùng được bằng bàn phím, nhãn cho nút biểu tượng, giảm chuyển động | Người dùng đa dạng | BA-ĐX | Toàn bộ |
| UIR-16 | Bản mẫu tương tác cho phép trình diễn toàn luồng từng vai trò: trang chủ → đăng nhập → ứng dụng → đăng xuất | Yêu cầu trình diễn | NGUỒN | — |
| UIR-17 | Trạng thái phạm vi luật theo quốc gia trên trang chủ (Đã duyệt / Thiếu duyệt / Chưa có dữ liệu) phải lấy từ trạng thái gói tri thức thật khi vận hành | UC-KNW-xx | CẦN XÁC NHẬN | UC-KNW |
| UIR-18 | Nội dung pháp lý (điều khoản, quyền riêng tư, cookie, miễn trừ), liên kết cửa hàng ứng dụng, số khẩn cấp theo nước do chủ dự án cung cấp | Pháp lý | CẦN XÁC NHẬN | — |

### 19.3 Quy tắc nghiệp vụ về giao diện

- **BRL-UI-01:** Không dùng lời chứng thực người dùng thật trên trang chủ khi chưa có đồng ý bằng văn bản; ví dụ minh họa phải ghi rõ là minh họa.
- **BRL-UI-02:** Không hiện số 0 thay cho dữ liệu chưa có; hiện "Chưa đủ dữ liệu".
- **BRL-UI-03:** Quyền hệ điều hành (thông báo, camera, tệp) chỉ xin khi cần và có giải thích; từ chối không chặn dùng ứng dụng.
- **BRL-UI-04:** Giao diện không hiển thị nội dung hồ sơ cá nhân cho vai trò Quản trị hệ thống.
- **BRL-UI-05:** Tên một hành động giữ nhất quán qua nút, hộp thoại và thông báo kết quả.

### 19.4 Danh mục màn hình

| Nhóm | Số lượng | Ghi chú |
|---|---|---|
| Màn chính theo vai trò (web + app) | 68 | Người lao động, Chuyên viên hỗ trợ, Quản trị hệ thống |
| Hộp thoại (popup) | theo `MO_TA_GIAO_DIEN.md` mục 10 | Xác nhận, biểu mẫu nhanh, xem trước |
| Trang chủ và xác thực web | 12 màn | Trang chủ, đăng nhập, đăng ký 4 bước, hoàn tất, quên mật khẩu 3 bước, khôi phục, Passkey |
| Xác thực và onboarding app | 22 màn | Khởi động, giới thiệu, ngôn ngữ, đăng nhập, đăng ký, PIN, sinh trắc học, quyền, khóa |
| Màn theo use case | 1.043 màn | Bước, thay thế, ngoại lệ, hoàn tất của 91 UC |

### 19.5 Truy vết UIR ↔ UC ↔ màn

Truy vết từng UC với màn thiết kế và số màn theo bước: `MO_TA_GIAO_DIEN.md` mục 15. Truy vết yêu cầu giao diện với tiêu chí nghiệm thu: SRS mục 22.

### 19.6 Điểm mở liên quan giao diện

| Mã | Câu hỏi | Tác động |
|---|---|---|
| OI-UI-01 | Bản vẽ gốc 28 màn UI-xx không đọc được; thiết kế lại có cần đối chiếu với nguồn gốc không? | Lệch ý đồ ban đầu |
| OI-UI-02 | Danh sách ngôn ngữ ưu tiên giai đoạn đầu có đúng 8 ngôn ngữ như thiết kế? | Chi phí dịch, kiểm thử |
| OI-UI-03 | Trang đích cho chân trang, hỗ trợ khẩn cấp theo từng nước | Nội dung pháp lý |
| OI-UI-04 | Có cần trang chủ đa ngôn ngữ ở web hay chỉ trong ứng dụng? | Phạm vi SEO |
