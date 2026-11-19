# SRS – SOFTWARE REQUIREMENTS SPECIFICATION – MigrantGuard AI

> Đặc tả yêu cầu phần mềm (SRS) của hệ thống MigrantGuard AI, dựa trên `BRD.md`. Đi kèm `MO_TA_GIAO_DIEN.md`. Cấu trúc theo IEEE 29148.

**Quy ước:** mã FR, BR, UC, GAP kế thừa nguyên từ BRD (FR-xxx-nn ↔ UC-xxx-nn). `[BRD]` = nội dung lấy từ BRD; `[ĐX]` = đề xuất của nhóm phân tích, chưa được phê duyệt; **CẦN XÁC NHẬN** = chưa có căn cứ, SRS không tự đặt giá trị. Dấu `—` trong bảng = chưa xác định (cũng thuộc CẦN XÁC NHẬN). SRS **không** đặt tên endpoint, HTTP method, schema request, kiểu cơ sở dữ liệu hay công nghệ lưu trữ nếu BRD chưa xác định.

## Mục lục

1. Giới thiệu tài liệu
2. Mục đích và phạm vi hệ thống
3. Tài liệu tham chiếu
4. Thuật ngữ và định nghĩa
5. Tổng quan hệ thống
6. Actor và vai trò hệ thống
7. Kiến trúc chức năng và phân rã module
8. Đặc tả Functional Requirements
9. Đặc tả Use Case chi tiết
10. Đặc tả giao diện và hành vi hệ thống
11. Đặc tả CRUD
12. Business Rules và Validation Rules
13. Workflow và State Transition
14. Data Dictionary và Data Requirements
15. Integration và API Requirements
16. Non-functional Requirements
17. Exception Handling và System Messages
18. Security và Audit Logging
19. Traceability Matrix (BRD → SRS)
20. Open Issues và Assumptions
21. Tiêu chí nghiệm thu và kiểm thử
22. Đặc tả giao diện trang chủ, xác thực và bản mẫu tương tác

## 1. Giới thiệu tài liệu

SRS đặc tả hành vi hệ thống để Developer, Tester, UI/UX, Architect và chủ đầu tư dùng chung. Mỗi FR có Use Case, trường dữ liệu, luật kiểm tra, thông báo và tiêu chí nghiệm thu tương ứng.

**Cách đọc:** mục 5–9 mô tả hệ thống và từng chức năng; mục 10–15 cho giao diện, dữ liệu, tích hợp; mục 16–18 cho phi chức năng, lỗi và bảo mật; mục 19–22 cho truy vết, điểm mở, nghiệm thu và giao diện. Nội dung BRD chưa quy định (độ dài trường, khóa, mã lỗi, ngưỡng, API) được đánh dấu `—` hoặc CẦN XÁC NHẬN và tổng hợp ở mục 20.

## 2. Mục đích và phạm vi hệ thống

**Mục đích:** MigrantGuard AI là nền tảng trí tuệ pháp lý và tái dựng quyền lợi xuyên biên giới do người lao động kiểm soát dữ liệu; kết quả truy được về căn cứ, không thay phán quyết pháp lý của chuyên gia. `[BRD §2]`

**Trong phạm vi:** 23 module (PH01–PH23), 91 UC, 3 Role hệ thống (User, Support Specialist, Admin), Web và App. **Ngoài phạm vi / chưa rõ:** thanh toán/billing, báo cáo cho nhà tài trợ, đào tạo người dùng, nghiệp vụ của bên phái cử/bên sử dụng lao động. `[BRD §3]`

**Phạm vi toàn cầu (DEC-40):** không cố định quốc gia; dữ liệu địa phương nằm trong Country/Corridor/Law/Language Pack có manifest. **Giai đoạn:** MVP = H01–H18; H19–H24 (nâng cấp) thuộc giai đoạn 2 (DEC-36).

## 3. Tài liệu tham chiếu

| Mã | Tài liệu | Vai trò |
|---|---|---|
| REF-01 | BRD.md | Phạm vi và nhu cầu nghiệp vụ |
| REF-02 | MO_TA_GIAO_DIEN.md | Đặc tả giao diện, màn hình, luồng tương tác |
| REF-03 | File thiết kế và bản mẫu tương tác "MigrantGuard AI" | Thiết kế giao diện web và app |
| REF-04 | IEEE 29148 | Khung cấu trúc SRS |

## 4. Thuật ngữ và định nghĩa

| Thuật ngữ | Định nghĩa (theo BRD/báo cáo) |
|---|---|
| Z0 / Z1 / Z2 / Z3 | Vùng tin cậy: thiết bị; Cổng đồng ý; máy chủ khu vực; registry công khai |
| Case Pack | Gói hồ sơ ca mã hóa đầu cuối theo người nhận |
| Law Pack | Gói luật có phiên bản, hiệu lực, phạm vi áp dụng, ký số |
| Grant | Quyền chia sẻ có phạm vi và hạn, thu hồi được |
| Evidence Log | Chuỗi bằng chứng bất biến, liên kết mã băm |
| GuardProof | Cơ chế kiểm chứng nhận định, truy về căn cứ và phép tính |
| ERR | Employment Rights Reconstruction – dựng lại quyền lợi dưới bất định |
| RCN | Rights Continuity Navigator – kiểm tra kế hoạch chuyển tiếp |
| Wage Radar | Tín hiệu tiền lương tập thể bảo vệ riêng tư (k-ẩn danh, nhiễu) |
| Logic ba giá trị | Thiếu dữ liệu ≠ 0; hiển thị "Chưa đủ dữ liệu" |
| Country/Corridor/Law/Language Pack | Gói dữ liệu địa phương có manifest, kiểm thử riêng |
| EmploymentContext | Bối cảnh việc làm có khoảng thời gian hiệu lực |
| HX | Mã màn hình bổ sung ngoài danh mục ban đầu; đã có thiết kế trong file thiết kế |

## 5. Tổng quan hệ thống

Hệ thống gồm ứng dụng Web/App (Local Core xử lý OCR, Law Pack Engine, MG-Reconcile, GuardProof, Evidence Log trên thiết bị), Cổng đồng ý (Z1), Support Workspace/Knowledge Admin/Intelligence Studio ở máy chủ khu vực (Z2) và Registry gói luật công khai (Z3). Nguyên tắc: worker-owned, evidence-first, global-first, offline-capable, privacy-by-design, human-in-control. `[BRD §3, §14]`

```mermaid
flowchart LR
  U[User Z0: Local Core] -->|xác nhận riêng, grant có hạn| G[Cổng đồng ý Z1]
  G --> S[Máy chủ khu vực Z2: Support Workspace, Knowledge Admin, Studio]
  R[Registry gói luật Z3] -->|gói luật ký số| U
  S -->|phê duyệt, phát hành| R
```

## 6. Actor và vai trò hệ thống

| Role | Tên | Số UC | Phạm vi dữ liệu |
|---|---|---|---|
| R01 | User – Người lao động (gồm Người thân được cấp quyền) | 56 | Chỉ dữ liệu của chính mình (Z0); hồ sơ gửi ra ngoài chỉ theo grant có phạm vi và hạn. Người thân: chỉ các mục được cấp, có thể gia hạn/thu hồi; không xem hợp đồng, nhật ký, vấn đề pháp lý, hồ sơ tranh chấp mặc định. |
| R02 | Support Specialist – Chuyên viên hỗ trợ | 28 | Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. |
| R03 | Admin – Quản trị hệ thống, tri thức, AI và bảo mật | 29 | Dữ liệu tri thức (Z3), cấu hình, nhật ký; không truy cập nội dung hồ sơ cá nhân; mã hóa đầu cuối là kiểm soát mục tiêu. |

**Nhóm quyền (không phải Role):**

| Mã | Nhóm | Mô tả |
|---|---|---|
| R01-A | User – Người lao động | Người lao động di cư (và người chuẩn bị di cư/đổi việc/trở về) sở hữu và kiểm soát dữ liệu của mình trên thiết bị. |
| R01-B | Người thân được cấp quyền (Family Grantee) | Người thân của người lao động, dùng tài khoản User kèm grant theo từng mục tài chính. Không phải role/ứng dụng riêng. |
| R02-A | Support Specialist – Chuyên viên hỗ trợ | Chuyên viên NGO, công đoàn độc lập, nhân viên hỗ trợ của tổ chức đã được xác minh. |
| R02-B | Case/Team Manager – Quản lý ca & nhóm tổ chức | Quản lý ca/nhóm thuộc tổ chức hỗ trợ, được ủy quyền phân công và xem báo cáo tổ chức. |
| R02-C | Legal Expert – Chuyên gia pháp lý đủ tư cách | Chuyên gia có tư cách hành nghề, nhận các nhiệm vụ pháp lý được chuyển từ chuyên viên. |
| R03-A | Admin Hệ thống & Tổ chức | Quản trị tài khoản, tổ chức, cấu hình, giám sát vận hành. |
| R03-B | Knowledge Editor – Soạn thảo tri thức | Người soạn nguồn luật, quy tắc, Law Pack. |
| R03-C | Knowledge Reviewer – Rà soát tri thức | Người duyệt quy tắc/Law Pack (hai người duyệt độc lập). |
| R03-D | Knowledge Publisher – Phát hành tri thức | Người ký và phát hành Law Pack sau khi đủ duyệt. |
| R03-E | Security & Audit Admin – Bảo mật và kiểm toán | Quản trị chính sách bảo mật/riêng tư, nhật ký kiểm toán, khóa và chữ ký. |
| R03-F | AI Studio Admin – Intelligence Studio | Quản trị mô hình, pipeline, benchmark, mô phỏng Radar. |

Phân quyền chi tiết: từng FR có dòng "Quyền truy cập" ở mục 8.

## 7. Kiến trúc chức năng và phân rã module

| Module | Tên | Số FR | FR |
|---|---|---|---|
| AUT | Tài khoản, Onboarding & Bối cảnh việc làm | 5 | FR-AUT-01, FR-AUT-02, FR-AUT-03, FR-AUT-04, FR-AUT-05 |
| DSH | Tổng quan, Thông báo & Hành trình | 3 | FR-DSH-01, FR-DSH-02, FR-DSH-03 |
| CON | Contract DNA | 4 | FR-CON-01, FR-CON-02, FR-CON-03, FR-CON-04 |
| LOG | Work Log | 4 | FR-LOG-01, FR-LOG-02, FR-LOG-03, FR-LOG-04 |
| PAY | PayGuard AI | 4 | FR-PAY-01, FR-PAY-02, FR-PAY-03, FR-PAY-04 |
| GRD | GuardProof – Kiểm chứng nhận định | 1 | FR-GRD-01 |
| EVI | Evidence Vault & Case Pack | 4 | FR-EVI-01, FR-EVI-02, FR-EVI-03, FR-EVI-04 |
| SHR | Chia sẻ & Đồng ý (Consent) | 2 | FR-SHR-01, FR-SHR-02 |
| LEG | Legal Compass | 3 | FR-LEG-01, FR-LEG-02, FR-LEG-03 |
| AGT | Rights Agent | 3 | FR-AGT-01, FR-AGT-02, FR-AGT-03 |
| SUP | Support Center & Support Workspace | 14 | FR-SUP-01, FR-SUP-02, FR-SUP-03, FR-SUP-04, FR-SUP-05, FR-SUP-06, FR-SUP-07, FR-SUP-08, FR-SUP-09, FR-SUP-10, FR-SUP-11, FR-SUP-12, FR-SUP-13, FR-SUP-14 |
| TWN | Salary Twin | 2 | FR-TWN-01, FR-TWN-02 |
| CST | Cost Ledger | 2 | FR-CST-01, FR-CST-02 |
| DBT | Debt & Family | 6 | FR-DBT-01, FR-DBT-02, FR-DBT-03, FR-DBT-04, FR-DBT-05, FR-DBT-06 |
| RAD | Wage Radar | 5 | FR-RAD-01, FR-RAD-02, FR-RAD-03, FR-RAD-04, FR-RAD-05 |
| SEC | Bảo mật & Quyền riêng tư (User) | 4 | FR-SEC-01, FR-SEC-02, FR-SEC-03, FR-SEC-04 |
| ERR | Employment Rights Reconstruction (nâng cấp) | 2 | FR-ERR-01, FR-ERR-02 |
| RCN | Rights Continuity Navigator (nâng cấp) | 2 | FR-RCN-01, FR-RCN-02 |
| KNW | Knowledge Admin & Law Pack Studio | 5 | FR-KNW-01, FR-KNW-02, FR-KNW-03, FR-KNW-04, FR-KNW-05 |
| IMP | Legal Impact Lab | 2 | FR-IMP-01, FR-IMP-02 |
| AIS | Intelligence Studio – Giám sát AI | 3 | FR-AIS-01, FR-AIS-02, FR-AIS-03 |
| ADM | Quản trị hệ thống & Tổ chức | 7 | FR-ADM-01, FR-ADM-02, FR-ADM-03, FR-ADM-04, FR-ADM-05, FR-ADM-06, FR-ADM-07 |
| AUD | Bảo mật, Kiểm toán & Khóa | 4 | FR-AUD-01, FR-AUD-02, FR-AUD-03, FR-AUD-04 |

**Phụ thuộc giữa module:** xem "UC phụ thuộc/liên quan" ở mục 9.

## 8. Đặc tả Functional Requirements

Cấu trúc mỗi FR theo 16 mục của yêu cầu SRS. Nội dung từng bước chi tiết ở mục 9 (cùng mã).

### AUT – Tài khoản, Onboarding & Bối cảnh việc làm

#### FR-AUT-01 – Onboarding & thiết lập hồ sơ ban đầu

1. **Mã/tên:** FR-AUT-01 ↔ UC-AUT-01 – Onboarding & thiết lập hồ sơ ban đầu | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Khởi tạo hồ sơ người lao động và chọn chế độ dùng (chỉ cục bộ hoặc có tài khoản để chia sẻ).  
   **Mô tả:** Lần đầu mở ứng dụng, user chọn ngôn ngữ, nơi làm việc, tiền tệ và giai đoạn hành trình; có thể bỏ qua các trường không cần thiết. Hệ thống tạo CSDL cục bộ mã hóa và gợi ý thiết lập khóa ứng dụng. Chế độ chỉ cục bộ không cần tài khoản.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Cài đặt ứng dụng/truy cập web; chưa có hồ sơ.
5. **Trigger:** Mở ứng dụng, chọn ngôn ngữ giao diện. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Ngôn ngữ, quốc gia nơi làm việc, tiền tệ, giai đoạn hành trình, (tùy chọn) quốc gia xuất phát, ngành, tình trạng lưu trú.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AUT-001 | Tên hiển thị | Text | Có | 1–100 | — | 1–100 ký tự; không bắt buộc là tên thật. |
| F-AUT-002 | Ngôn ngữ giao diện | Dropdown | Có | — | — | Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack). |
| F-AUT-003 | Quốc gia xuất phát | Dropdown | Không | — | — | Thuộc danh mục quốc gia (Global master data). User được phép bỏ qua. |
| F-AUT-004 | Quốc gia nơi làm việc | Dropdown | Có | — | — | Thuộc danh mục quốc gia; quyết định Law Pack áp dụng. |
| F-AUT-005 | Vùng/tỉnh/bang nơi làm việc | Dropdown | Không | — | — | Thuộc danh mục vùng của quốc gia đã chọn. |
| F-AUT-006 | Ngành/nhóm việc làm | Dropdown | Không | — | — | Thuộc danh mục ngành (Industry Pack). |
| F-AUT-007 | Tình trạng lưu trú/giấy phép lao động | Dropdown | Không | — | — | Thuộc danh mục tư cách của quốc gia; không bắt buộc, user có quyền bỏ qua. |
| F-AUT-009 | Đơn vị tiền quê nhà | Dropdown | Không | — | — | Mã ISO 4217. |
| F-AUT-010 | Đơn vị tiền nơi làm việc | Dropdown | Có | — | — | Mã ISO 4217. |
| F-AUT-012 | Giai đoạn hành trình | Dropdown | Có | — | — | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AUT-01 tại mục 9.
10. **Business Rules:** BR-AUT-01, BR-AUT-02, BR-AUT-03, BR-AUT-04, BR-AUT-05, BR-AUT-06, BR-AUT-07, BR-AUT-09, BR-AUT-10, BR-AUT-12 | Quyết định: DEC-01
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Hồ sơ người lao động; EmploymentContext #1.
13. **Trạng thái dữ liệu:** trước: Chưa có; sau: Đã tạo (chuỗi: Chưa có → Đã tạo)
14. **Hậu điều kiện:** Hồ sơ cục bộ và bối cảnh việc làm đầu tiên được tạo, dữ liệu nằm trên thiết bị.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Hồ sơ cục bộ và bối cảnh việc làm đầu tiên được tạo, dữ liệu nằm trên thiết bị."; Thất bại – MSG-AUT-01-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.; MSG-AUT-01-E2: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX01 – Onboarding, đăng ký/đăng nhập, khôi phục tài khoản (bổ sung)

#### FR-AUT-02 – Đăng ký, đăng nhập & quản lý phiên theo role

1. **Mã/tên:** FR-AUT-02 ↔ UC-AUT-02 – Đăng ký, đăng nhập & quản lý phiên theo role | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Xác thực người dùng với mức bảo đảm tăng theo role và duy trì phiên an toàn.  
   **Mô tả:** User chỉ dùng cục bộ không cần tài khoản; User chia sẻ/hỗ trợ dùng tài khoản định danh tối thiểu (ưu tiên passkey, khôi phục không phụ thuộc email). Specialist và Admin bắt buộc MFA chống phishing (AAL2+), phiên ngắn, xác thực lại cho thao tác nhạy cảm; Admin dùng kênh quản trị tách riêng. Chuyên viên/quản trị không tự đăng ký quyền, phải qua UC-ADM-03.
3. **Actor/đối tượng sử dụng:** User / Specialist / Admin | Role: R01 – User: Người lao động (Khởi tạo); Người thân (Khởi tạo); R02 – Support Specialist: Chuyên viên (Khởi tạo); Case Manager (Khởi tạo); Legal Expert (Khởi tạo); R03 – Admin: Admin hệ thống (Khởi tạo); Knowledge Editor (Khởi tạo); Knowledge Reviewer (Khởi tạo); Knowledge Publisher (Khởi tạo); Security & Audit (Khởi tạo); AI Studio (Khởi tạo)
4. **Tiền điều kiện:** Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03).
5. **Trigger:** User chọn đăng ký/đăng nhập; chọn passkey hoặc khóa bảo mật. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Định danh tối thiểu, passkey/khóa bảo mật, mã mời (người thân).
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AUT-013 | Phương thức xác thực | Dropdown | Có | — | — | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). |
| F-AUT-014 | Mã tổ chức của tài khoản | UUID | Không | — | — | Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh. |
| F-AUT-001 | Tên hiển thị | Text | Có | 1–100 | — | 1–100 ký tự; không bắt buộc là tên thật. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AUT-02 tại mục 9.
10. **Business Rules:** BR-AUT-01, BR-AUT-13, BR-AUT-14 | Quyết định: DEC-02
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Phiên đăng nhập; token theo role.
13. **Trạng thái dữ liệu:** trước: Chưa xác thực; sau: Hết hạn (chuỗi: Chưa xác thực → Đã xác thực → Hết hạn)
14. **Hậu điều kiện:** Phiên hợp lệ theo role; mọi truy cập đặc quyền được ghi nhật ký.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Phiên hợp lệ theo role; mọi truy cập đặc quyền được ghi nhật ký."; Thất bại – MSG-AUT-02-E1: yêu cầu xác thực lại (MFA chống phishing).; MSG-AUT-02-E2: hiển thị 'error/retry', không mất dữ liệu đã nhập.; MSG-AUT-02-E3: không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro.
16. **Phân quyền:** R01: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.<br>[Người thân] Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. Quyền trong UC: Xem, Tạo.; R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.; R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem.<br>[Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem.<br>[Knowledge Publisher] Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. Quyền trong UC: Xem.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX01 – Onboarding, đăng ký/đăng nhập, khôi phục tài khoản (bổ sung)<br>HX14 – Đăng nhập, xác minh tư cách chuyên viên, hồ sơ tổ chức (bổ sung)

#### FR-AUT-03 – Quản lý bối cảnh việc làm (EmploymentContext) theo thời gian

1. **Mã/tên:** FR-AUT-03 ↔ UC-AUT-03 – Quản lý bối cảnh việc làm (EmploymentContext) theo thời gian | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Giữ lịch sử bối cảnh việc làm để chọn đúng quy tắc pháp lý theo thời điểm và phục vụ RCN.  
   **Mô tả:** Khi đổi việc, đổi nơi làm, tư cách cư trú hoặc hợp đồng, user tạo bối cảnh mới có ngày hiệu lực; bối cảnh cũ được giữ, không ghi đè. Các kết quả phụ thuộc bối cảnh bị đánh dấu stale và tính lại phần liên quan.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Hồ sơ đã tạo (UC-AUT-01).
5. **Trigger:** User chọn 'Thêm/sửa bối cảnh'. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Nơi làm việc, vùng, ngành, tư cách cư trú, hạn giấy phép, ngày hiệu lực.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AUT-004 | Quốc gia nơi làm việc | Dropdown | Có | — | — | Thuộc danh mục quốc gia; quyết định Law Pack áp dụng. |
| F-AUT-005 | Vùng/tỉnh/bang nơi làm việc | Dropdown | Không | — | — | Thuộc danh mục vùng của quốc gia đã chọn. |
| F-AUT-006 | Ngành/nhóm việc làm | Dropdown | Không | — | — | Thuộc danh mục ngành (Industry Pack). |
| F-AUT-007 | Tình trạng lưu trú/giấy phép lao động | Dropdown | Không | — | — | Thuộc danh mục tư cách của quốc gia; không bắt buộc, user có quyền bỏ qua. |
| F-AUT-008 | Hạn hiệu lực giấy phép | Date | Không | — | — | Định dạng ngày ISO; không nhỏ hơn ngày bắt đầu hiệu lực (nếu có). |
| F-AUT-011 | Ngày hiệu lực bối cảnh | Date | Có | — | — | Không được trùng khoảng với bản ghi bối cảnh khác của cùng người; lưu lịch sử, không ghi đè. |
| F-AUT-012 | Giai đoạn hành trình | Dropdown | Có | — | — | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AUT-03 tại mục 9.
10. **Business Rules:** BR-AUT-04, BR-AUT-05, BR-AUT-06, BR-AUT-07, BR-AUT-08, BR-AUT-11, BR-AUT-12 | Quyết định: DEC-03
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** EmploymentContext mới; danh sách kết quả cần tính lại.
13. **Trạng thái dữ liệu:** trước: Hiệu lực; sau: Đóng khoảng hiệu lực (chuỗi: Hiệu lực → Đóng khoảng hiệu lực)
14. **Hậu điều kiện:** Bối cảnh mới có hiệu lực, lịch sử được giữ.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Bối cảnh mới có hiệu lực, lịch sử được giữ."; Thất bại – MSG-AUT-03-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.; MSG-AUT-03-E2: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX02 – Bối cảnh việc làm (EmploymentContext): quốc gia, nơi làm, ngành, tư cách, hợp đồng theo thời gian (bổ sung)

#### FR-AUT-04 – Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)

1. **Mã/tên:** FR-AUT-04 ↔ UC-AUT-04 – Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo) | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Cho mọi role thiết lập ngôn ngữ giao diện, ngôn ngữ nơi làm việc, múi giờ và kênh thông báo để kết quả, bản nháp song ngữ và kỳ lương hiển thị đúng ngữ cảnh.  
   **Mô tả:** Người dùng mở Cài đặt (web: menu Cài đặt; app: tab Thêm → Tài khoản), xem và đổi tên hiển thị, ngôn ngữ giao diện, ngôn ngữ nơi làm việc, múi giờ, kênh nhận thông báo. Thay đổi lưu cục bộ (Z0); với tài khoản có máy chủ chỉ đồng bộ các trường không nhạy cảm. Đổi múi giờ làm các kết quả phụ thuộc kỳ/ca bị đánh dấu stale. Khóa truy cập, thiết bị và khôi phục được quản lý ở UC-SEC-01 và UC-SEC-02.
3. **Actor/đối tượng sử dụng:** Mọi role | Role: R01 – User: Người lao động (Sửa); Người thân (Sửa); R02 – Support Specialist: Chuyên viên (Sửa); Case Manager (Sửa); Legal Expert (Sửa); R03 – Admin: Admin hệ thống (Sửa)
4. **Tiền điều kiện:** Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02).
5. **Trigger:** Người dùng mở Cài đặt tài khoản. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Tên hiển thị, ngôn ngữ giao diện, ngôn ngữ nơi làm việc, múi giờ, kênh thông báo.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AUT-001 | Tên hiển thị | Text | Có | 1–100 | — | 1–100 ký tự; không bắt buộc là tên thật. |
| F-AUT-002 | Ngôn ngữ giao diện | Dropdown | Có | — | — | Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack). |
| F-AUT-015 | Ngôn ngữ nơi làm việc | Dropdown | Không | — | — | Mã BCP-47 thuộc Language Pack; dùng soạn bản nháp song ngữ; user được bỏ qua. |
| F-AUT-016 | Múi giờ | Dropdown | Có | — | theo thiết bị | Thuộc danh mục múi giờ IANA; ảnh hưởng ca qua nửa đêm và kỳ lương; mặc định theo thiết bị. |
| F-AUT-017 | Kênh nhận thông báo | Dropdown | Không | — | Trong ứng dụng | Trong ứng dụng / Đẩy / Email; Email chỉ khả dụng khi có tài khoản; mặc định Trong ứng dụng; nội dung thông báo luôn trung tính. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AUT-04 tại mục 9.
10. **Business Rules:** BR-AUT-01, BR-AUT-02, BR-AUT-15, BR-AUT-16, BR-AUT-17 | Quyết định: DEC-04
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Hồ sơ cài đặt tài khoản đã cập nhật.
13. **Trạng thái dữ liệu:** trước: Đã lưu; sau: Có hiệu lực (chuỗi: Đã lưu → Có hiệu lực)
14. **Hậu điều kiện:** Cài đặt mới có hiệu lực; kết quả phụ thuộc múi giờ được đánh dấu stale.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Cài đặt mới có hiệu lực; kết quả phụ thuộc múi giờ được đánh dấu stale."; Thất bại – MSG-AUT-04-E1: chặn và giải thích.; MSG-AUT-04-E2: giữ giá trị cũ, báo lỗi tại trường.
16. **Phân quyền:** R01: Toàn quyền trên hồ sơ cài đặt của chính mình (Z0). Quyền trong UC: Xem, Sửa.; R02: Chỉ hồ sơ tài khoản của chính mình; không liên quan dữ liệu ca. Quyền trong UC: Xem, Sửa.; R03: Chỉ hồ sơ tài khoản của chính mình; không liên quan cấu hình hệ thống (UC-ADM-05). Quyền trong UC: Xem, Sửa.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX13 – Cài đặt tài khoản và hồ sơ: ngôn ngữ, múi giờ, thiết bị, đồng bộ (bổ sung)

#### FR-AUT-05 – Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái

1. **Mã/tên:** FR-AUT-05 ↔ UC-AUT-05 – Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Cho chuyên viên đề nghị cấp quyền Support Specialist và theo dõi kết quả xác minh, vì quyền chuyên viên không được tự đăng ký.  
   **Mô tả:** Chuyên viên (NGO, công đoàn, nhân viên hỗ trợ, quản lý ca, chuyên gia pháp lý) đăng ký tài khoản, chọn hoặc đề nghị đăng ký tổ chức, nộp chứng nhận tư cách và chọn nhóm quyền đề nghị. Hồ sơ chuyển sang Admin xử lý tại UC-ADM-03. Chuyên viên theo dõi trạng thái (chờ, cần bổ sung, đã xác minh, từ chối, hết hạn) và bổ sung hồ sơ khi được yêu cầu. Chưa được xác minh thì không thấy ca nào.
3. **Actor/đối tượng sử dụng:** Chuyên viên | Role: R02 – Support Specialist: Chuyên viên (Khởi tạo); Case Manager (Khởi tạo); Legal Expert (Khởi tạo); R03 – Admin: Admin hệ thống (Phê duyệt (xử lý ở UC-ADM-03))
4. **Tiền điều kiện:** Đã đăng ký tài khoản (UC-AUT-02).
5. **Trigger:** Chuyên viên mở màn hình Xác minh tư cách. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Tổ chức đề nghị liên kết, chứng nhận tư cách hành nghề, nhóm quyền đề nghị.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AUT-020 | Tổ chức đề nghị liên kết | UUID | Có | — | — | Phải trỏ tới tổ chức đã đăng ký (F-ADM-003) hoặc kèm yêu cầu đăng ký tổ chức mới. |
| F-ADM-003 | Tên tổ chức | Text | Có | — | — | Duy nhất trong danh mục tổ chức. |
| F-ADM-006 | Tư cách hành nghề/chứng nhận chuyên viên | File | Không | — | — | Bắt buộc với Legal Expert; file PDF/ảnh. |
| F-ADM-007 | Role được gán | Dropdown | Có | — | — | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |
| F-AUT-018 | Trạng thái xác minh tư cách chuyên viên | Dropdown | Có | — | — | Chưa nộp / Chờ xác minh / Cần bổ sung / Đã xác minh / Từ chối / Hết hạn; chỉ Admin được chuyển sang Đã xác minh hoặc Từ chối. |
| F-AUT-019 | Ghi chú xác minh | Text | Không | ≤ 500 | — | Bắt buộc khi trạng thái là Cần bổ sung hoặc Từ chối; tối đa 500 ký tự; không chứa dữ liệu hồ sơ ca. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AUT-05 tại mục 9.
10. **Business Rules:** BR-ADM-03, BR-ADM-06, BR-AUT-18, BR-AUT-19, BR-AUT-20 | Quyết định: DEC-05
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Trạng thái xác minh tư cách chuyên viên.
13. **Trạng thái dữ liệu:** trước: Chưa nộp; sau: Hết hạn (chuỗi: Chưa nộp → Chờ xác minh → Cần bổ sung / Đã xác minh / Từ chối → Hết hạn)
14. **Hậu điều kiện:** Hồ sơ xác minh được ghi nhận; trạng thái cập nhật.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Hồ sơ xác minh được ghi nhận; trạng thái cập nhật."; Thất bại – MSG-AUT-05-E1: hồ sơ chờ xử lý tổ chức trước.; MSG-AUT-05-E2: yêu cầu tải lại.; MSG-AUT-05-E3: hiển thị ghi chú và không cấp quyền.
16. **Phân quyền:** R02: Chỉ hồ sơ xác minh của chính mình; chưa xác minh thì không truy cập ca. Quyền trong UC: Xem, Tạo, Sửa.; R03: Hồ sơ xác minh và tổ chức, không xem dữ liệu ca. Quyền trong UC: Xem, Phê duyệt.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX14 – Đăng nhập, xác minh tư cách chuyên viên, hồ sơ tổ chức (bổ sung)

### DSH – Tổng quan, Thông báo & Hành trình

#### FR-DSH-01 – Xem tổng quan hành trình & việc cần làm

1. **Mã/tên:** FR-DSH-01 ↔ UC-DSH-01 – Xem tổng quan hành trình & việc cần làm | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Cho user thấy trạng thái quyền lợi hiện tại và việc cần làm tiếp theo trong một màn hình.  
   **Mô tả:** Dashboard hiển thị các giai đoạn hành trình (Trước khi sang → Ký hợp đồng → Đang làm việc → Lương và quyền → Về nước), tiến độ hồ sơ, kỳ lương hiện tại, giờ làm thêm, thực nhận, kết quả đối chiếu theo dòng, giờ làm theo tuần, việc nên làm tiếp và chuỗi nhật ký bằng chứng. Cảnh báo luôn có lý do và dẫn tới căn cứ.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Theo dõi)
4. **Tiền điều kiện:** Đã có hồ sơ; dữ liệu càng đầy đủ kết quả càng đầy đủ.
5. **Trigger:** User mở Tổng quan. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Dữ liệu từ Contract DNA, Work Log, PayGuard, Evidence Vault, Salary Twin.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-DSH-006 | Tiến độ hồ sơ | Text | Không | — | — | Dạng x/y mục; chỉ đọc, hệ thống tính. |
| F-DSH-004 | Tên việc cần làm | Text | Có | ≤ 200 | — | Tối đa 200 ký tự; sinh từ kết quả kiểm tra hoặc do user thêm. |
| F-DSH-005 | Hạn việc | Date | Không | — | — | Không nhỏ hơn ngày tạo. |
| F-AUT-012 | Giai đoạn hành trình | Dropdown | Có | — | — | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | — | — | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| F-LOG-010 | Ngày bắt đầu kỳ lương | Date | Có | — | — | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| F-LOG-011 | Ngày kết thúc kỳ lương | Date | Có | — | — | Lớn hơn ngày bắt đầu. |
| F-EVI-006 | Vị trí trong chuỗi | Integer | Có | — | — | Tăng dần; sửa một mục làm đứt chuỗi. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-DSH-01 tại mục 9.
10. **Business Rules:** BR-AUT-12, BR-DSH-04, BR-DSH-05, BR-DSH-06, BR-LOG-10, BR-LOG-11, BR-PAY-13, BR-EVI-06 | Quyết định: DEC-06
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Bảng tổng quan, danh sách việc cần làm.
13. **Trạng thái dữ liệu:** Hiển thị theo trạng thái từng thẻ (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Không đổi dữ liệu nghiệp vụ.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Không đổi dữ liệu nghiệp vụ."; Thất bại – MSG-DSH-01-E1: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.; MSG-DSH-01-E2: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H01 – Tổng quan người lao động

#### FR-DSH-02 – Nhận & xử lý thông báo, cảnh báo có lý do

1. **Mã/tên:** FR-DSH-02 ↔ UC-DSH-02 – Nhận & xử lý thông báo, cảnh báo có lý do | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Báo cho các role về sự kiện cần chú ý mà không lộ dữ liệu nhạy cảm.  
   **Mô tả:** Hệ thống sinh thông báo trung tính (cảnh báo lệch cần làm rõ, hết hạn grant, Law Pack mới ảnh hưởng, phản hồi chuyên viên, yêu cầu bổ sung, sự cố hệ thống). Mỗi thông báo có lý do và liên kết đến nơi xử lý; user đánh dấu đã đọc/đã xử lý.
3. **Actor/đối tượng sử dụng:** Mọi role | Role: R01 – User: Người lao động (Theo dõi); Người thân (Theo dõi); R02 – Support Specialist: Chuyên viên (Theo dõi); Case Manager (Theo dõi); Legal Expert (Theo dõi); R03 – Admin: Admin hệ thống (Theo dõi); Knowledge Editor (Theo dõi); Knowledge Reviewer (Theo dõi); Knowledge Publisher (Theo dõi); Security & Audit (Theo dõi); AI Studio (Theo dõi)
4. **Tiền điều kiện:** Sự kiện kích hoạt thuộc phạm vi quyền của người nhận.
5. **Trigger:** Một sự kiện nghiệp vụ xảy ra. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Sự kiện nguồn, role người nhận, mức hiển thị.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-DSH-001 | Loại thông báo | Dropdown | Có | — | — | Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống. |
| F-DSH-002 | Lý do hiển thị | Text | Có | — | — | Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội. |
| F-DSH-003 | Trạng thái thông báo | Dropdown | Có | — | — | Mới / Đã đọc / Đã xử lý / Đã bỏ qua. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-DSH-02 tại mục 9.
10. **Business Rules:** BR-DSH-01, BR-DSH-02, BR-DSH-03 | Quyết định: DEC-07
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Thông báo, huy hiệu.
13. **Trạng thái dữ liệu:** trước: Mới; sau: Đã xử lý / Đã bỏ qua (chuỗi: Mới → Đã đọc → Đã xử lý / Đã bỏ qua)
14. **Hậu điều kiện:** Thông báo được ghi nhận trạng thái.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Thông báo được ghi nhận trạng thái."; Thất bại – MSG-DSH-02-E1: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.; MSG-DSH-02-E2: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R01: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Sửa.<br>[Người thân] Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. Quyền trong UC: Xem, Sửa.; R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Sửa.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Sửa.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem, Sửa.; R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Sửa.<br>[Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem, Sửa.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem, Sửa.<br>[Knowledge Publisher] Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. Quyền trong UC: Xem, Sửa.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Sửa.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem, Sửa.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX03 – Trung tâm thông báo (chuông chỉ là biểu tượng, chưa có màn hình) (bổ sung)<br>HX20 – Thông báo cho chuyên viên (ca mới, gia hạn/hết quyền đọc, yêu cầu bổ sung) (bổ sung)<br>HX31 – Màn hình trạng thái hệ thống: ngoại tuyến, đồng bộ lỗi, chưa đủ dữ liệu, đã hết hạn quyền (bổ sung)

#### FR-DSH-03 – Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu

1. **Mã/tên:** FR-DSH-03 ↔ UC-DSH-03 – Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Cho người dùng biết hệ thống đang ngoại tuyến hay trực tuyến, dữ liệu đã đồng bộ chưa, và vì sao một kết quả đang ở trạng thái Chưa đủ dữ liệu, Stale hoặc Hết hạn quyền.  
   **Mô tả:** Hệ thống hiển thị thống nhất ở mọi màn hình một dải trạng thái: kết nối (trực tuyến/ngoại tuyến/hạn chế), lần đồng bộ gần nhất, số thao tác đang chờ, và nhãn trạng thái dữ liệu của kết quả đang xem. Khi ngoại tuyến, chức năng chạy cục bộ vẫn dùng được; chức năng cần máy chủ (gửi gói, chuyên viên đọc ca) hiển thị lý do và hàng chờ. Nhãn Chưa đủ dữ liệu không bao giờ hiển thị như 0.
3. **Actor/đối tượng sử dụng:** Mọi role | Role: R01 – User: Người lao động (Theo dõi); Người thân (Theo dõi); R02 – Support Specialist: Chuyên viên (Theo dõi); Case Manager (Theo dõi); Legal Expert (Theo dõi); R03 – Admin: Admin hệ thống (Theo dõi)
4. **Tiền điều kiện:** Ứng dụng đang chạy.
5. **Trigger:** Hệ thống theo dõi kết nối và hàng đợi. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Trạng thái kết nối do Local Core xác định, hàng đợi đồng bộ, trạng thái kết quả/quyền.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-DSH-007 | Trạng thái kết nối | Dropdown | Có | — | — | Trực tuyến / Ngoại tuyến / Hạn chế; do Local Core xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến. |
| F-DSH-008 | Thời điểm đồng bộ gần nhất | DateTime | Không | — | — | ISO 8601 UTC; để trống nếu chưa từng đồng bộ. |
| F-DSH-009 | Số thao tác chờ đồng bộ | Number | Có | — | — | Số nguyên ≥ 0. |
| F-DSH-010 | Nhãn trạng thái dữ liệu | Dropdown | Có | — | — | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0 (logic ba giá trị). |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-DSH-03 tại mục 9.
10. **Business Rules:** BR-DSH-07, BR-DSH-08, BR-DSH-09, BR-DSH-10 | Quyết định: DEC-08
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Dải trạng thái và chi tiết hàng chờ.
13. **Trạng thái dữ liệu:** Trực tuyến / Ngoại tuyến / Hạn chế (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Trạng thái hiển thị đúng; không đổi dữ liệu nghiệp vụ.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Trạng thái hiển thị đúng; không đổi dữ liệu nghiệp vụ."; Thất bại – MSG-DSH-03-E1: giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ.; MSG-DSH-03-E2: ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu.
16. **Phân quyền:** R01: Chỉ trạng thái của thiết bị/tài khoản của chính mình. Quyền trong UC: Xem.; R02: Chỉ trạng thái của chính mình và hạn quyền đọc các ca được cấp. Quyền trong UC: Xem.; R03: Chỉ trạng thái của chính mình; chỉ số tổng hợp xem ở UC-ADM-01. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX31 – Màn hình trạng thái hệ thống: ngoại tuyến, đồng bộ lỗi, chưa đủ dữ liệu, đã hết hạn quyền (bổ sung)

### CON – Contract DNA

#### FR-CON-01 – Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị

1. **Mã/tên:** FR-CON-01 ↔ UC-CON-01 – Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Biến hợp đồng ngoại ngữ thành dữ liệu điều khoản có nguồn mà vẫn giữ bản gốc.  
   **Mô tả:** User chụp ảnh hoặc nhập PDF; hệ thống giữ bản gốc, xử lý trích xuất cục bộ (Z0) và lập bảng điều khoản với giá trị trích, nguồn (trang/dòng) và trạng thái. Bộ phân tích coi tài liệu là dữ liệu không tin cậy, không thực thi chỉ dẫn nhúng. OCR/LLM chỉ đề xuất, không kết luận.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết.
5. **Trigger:** User chọn 'Tải hợp đồng' (Web: nhập tệp; App: chụp). *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Ảnh/PDF hợp đồng hoặc phụ lục.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-CON-001 | Mã hợp đồng | UUID | Có | — | — | Hệ thống sinh, duy nhất, bất biến. |
| F-CON-002 | Tệp hợp đồng (ảnh/PDF) | File | Có | — | — | PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên. |
| F-CON-003 | Số phiên bản hợp đồng/phụ lục | Integer | Có | — | — | Tăng dần theo từng hợp đồng; không ghi đè bản cũ. |
| F-CON-004 | Bên ký (bên sử dụng lao động) | Text | Có | — | — | Trích xuất có nguồn; user xác nhận. |
| F-CON-005 | Thời hạn hợp đồng | Text | Có | — | — | Có đơn vị (tháng/năm) hoặc ngày bắt đầu–kết thúc; user xác nhận. |
| F-CON-006 | Đơn vị lương và mức lương | Decimal | Có | — | — | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |
| F-CON-007 | Điều khoản tăng ca (giờ tối đa, hệ số) | Text | Không | — | — | Trích xuất có nguồn; hệ số là số thập phân > 0. |
| F-CON-008 | Kỳ chốt công & ngày trả lương | Text | Có | — | — | Chốt ngày (1–31) và ngày trả; kỳ lương dùng khoảng nửa mở. |
| F-CON-009 | Điều khoản khấu trừ | Text | Không | — | — | Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền. |
| F-CON-010 | Điều khoản nghỉ phép | Text | Không | — | — | Số ngày/năm. |
| F-CON-011 | Điều khoản chấm dứt/thông báo trước | Text | Không | — | — | Số ngày báo trước. |
| F-CON-012 | Điều khoản phí/giữ giấy tờ | Text | Không | — | — | Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát. |
| F-CON-013 | Nguồn điều khoản (trang, dòng) | Text | Có | — | — | Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. |
| F-CON-014 | Trạng thái xác nhận điều khoản | Dropdown | Có | — | — | Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-CON-01 tại mục 9.
10. **Business Rules:** BR-CON-01, BR-CON-02, BR-CON-03, BR-CON-04, BR-CON-05, BR-CON-06, BR-CON-07, BR-CON-08, BR-CON-09, BR-CON-10, BR-CON-11, BR-CON-12, BR-CON-13, BR-CON-14 | Quyết định: DEC-09
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Bảng điều khoản; bản gốc bất biến.
13. **Trạng thái dữ liệu:** trước: Chưa trích; sau: Đã trích (chờ xác nhận) (chuỗi: Chưa trích → Đã trích (chờ xác nhận))
14. **Hậu điều kiện:** Hợp đồng và điều khoản trích xuất được lưu cục bộ, chưa tin cậy cho tới khi xác nhận.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Hợp đồng và điều khoản trích xuất được lưu cục bộ, chưa tin cậy cho tới khi xác nhận."; Thất bại – MSG-CON-01-E1: trạng thái 'unsupported script', chuyển sang nhập tay.; MSG-CON-01-E2: hiển thị 'error/retry', không mất dữ liệu đã nhập.; MSG-CON-01-E3: từ chối phân tích, báo lỗi, không thực thi nội dung nhúng.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H02 – Contract DNA – Hợp đồng

#### FR-CON-02 – Xác nhận/sửa trường điều khoản và đối chiếu bản gốc

1. **Mã/tên:** FR-CON-02 ↔ UC-CON-02 – Xác nhận/sửa trường điều khoản và đối chiếu bản gốc | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Bảo đảm mọi trường tiền/thời gian/điều kiện đều được user xác nhận trước khi đi vào phép tính.  
   **Mô tả:** User chọn một điều khoản, xem đoạn gốc được tô sáng cùng bản dịch song ngữ hỗ trợ, rồi Xác nhận hoặc Sửa giá trị. Trường chưa xác nhận không bao giờ được dùng như sự thật.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Xử lý)
4. **Tiền điều kiện:** Hợp đồng đã trích (UC-CON-01).
5. **Trigger:** User chọn điều khoản trong bảng. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Lựa chọn điều khoản và giá trị xác nhận/sửa.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-CON-014 | Trạng thái xác nhận điều khoản | Dropdown | Có | — | — | Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính. |
| F-CON-013 | Nguồn điều khoản (trang, dòng) | Text | Có | — | — | Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. |
| F-CON-016 | Bản dịch song ngữ | Text | Không | — | — | Chỉ hỗ trợ; luôn hiển thị đoạn gốc; bản dịch chưa được chuyên gia xác nhận phải gắn nhãn. |
| F-CON-006 | Đơn vị lương và mức lương | Decimal | Có | — | — | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |
| F-CON-007 | Điều khoản tăng ca (giờ tối đa, hệ số) | Text | Không | — | — | Trích xuất có nguồn; hệ số là số thập phân > 0. |
| F-CON-009 | Điều khoản khấu trừ | Text | Không | — | — | Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-CON-02 tại mục 9.
10. **Business Rules:** BR-CON-06, BR-CON-07, BR-CON-09, BR-CON-13, BR-CON-14, BR-CON-16
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Điều khoản đã xác nhận.
13. **Trạng thái dữ liệu:** trước: Cần bạn xác nhận; sau: Đã xác nhận (hoặc sửa) (chuỗi: Cần bạn xác nhận → Đã xác nhận (hoặc sửa))
14. **Hậu điều kiện:** Điều khoản chuyển 'Đã xác nhận' có thể dùng trong PayGuard/Salary Twin.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Điều khoản chuyển 'Đã xác nhận' có thể dùng trong PayGuard/Salary Twin."; Thất bại – MSG-CON-02-E1: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.; MSG-CON-02-E2: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Sửa.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H02 – Contract DNA – Hợp đồng

#### FR-CON-03 – So sánh phiên bản hợp đồng/phụ lục theo điều khoản

1. **Mã/tên:** FR-CON-03 ↔ UC-CON-03 – So sánh phiên bản hợp đồng/phụ lục theo điều khoản | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Phát hiện nội dung thêm/bỏ/đổi giữa các bản cam kết và tác động tới quyền lợi.  
   **Mô tả:** Khi tải phiên bản mới (phụ lục, hợp đồng gia hạn), hệ thống so sánh theo điều khoản và thực thể, phân loại Thêm/Bỏ/Thay đổi/Chưa ghép được, đối chiếu với quy tắc đã duyệt của Legal Compass và chỉ ra kỳ/quyền lợi bị ảnh hưởng.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Xử lý)
4. **Tiền điều kiện:** Có ít nhất hai phiên bản hợp đồng.
5. **Trigger:** User chọn hai phiên bản để so sánh. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Hai phiên bản hợp đồng đã trích.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-CON-003 | Số phiên bản hợp đồng/phụ lục | Integer | Có | — | — | Tăng dần theo từng hợp đồng; không ghi đè bản cũ. |
| F-CON-015 | Loại thay đổi giữa hai phiên bản | Dropdown | Có | — | — | Thêm / Bỏ / Thay đổi / Chưa ghép được. |
| F-CON-013 | Nguồn điều khoản (trang, dòng) | Text | Có | — | — | Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-CON-03 tại mục 9.
10. **Business Rules:** BR-CON-03, BR-CON-13, BR-CON-15 | Quyết định: DEC-10
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Danh sách thay đổi điều khoản.
13. **Trạng thái dữ liệu:** Thêm / Bỏ / Thay đổi / Chưa ghép được (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kết quả so sánh được lưu kèm phiên bản.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kết quả so sánh được lưu kèm phiên bản."; Thất bại – MSG-CON-03-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.; MSG-CON-03-E2: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX04 – Hồ sơ hợp đồng: tab So sánh phiên bản / So sánh trước khi ký (bổ sung)

#### FR-CON-04 – So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng)

1. **Mã/tên:** FR-CON-04 ↔ UC-CON-04 – So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng) | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Giúp user hiểu điều kiện và điểm cần làm rõ trước khi ký.  
   **Mô tả:** Chế độ so sánh mô phỏng các điều kiện đã khai báo (không phán xét hợp pháp hay vô hiệu), đối chiếu với quy tắc đã duyệt và gợi ý điểm cần hỏi trước khi ký; có thể kết nối Salary Twin để so lời đề nghị nhiều quốc gia.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có dự thảo hợp đồng/lời đề nghị.
5. **Trigger:** User tải dự thảo. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Dự thảo hợp đồng, điều kiện khai báo.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-CON-002 | Tệp hợp đồng (ảnh/PDF) | File | Có | — | — | PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên. |
| F-CON-006 | Đơn vị lương và mức lương | Decimal | Có | — | — | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |
| F-CON-012 | Điều khoản phí/giữ giấy tờ | Text | Không | — | — | Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát. |
| F-TWN-010 | Quốc gia của lời đề nghị việc làm | Dropdown | Không | — | — | Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-CON-04 tại mục 9.
10. **Business Rules:** BR-CON-02, BR-CON-06, BR-CON-12, BR-TWN-10 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Báo cáo so sánh trước ký.
13. **Trạng thái dữ liệu:** trước: Dự thảo; sau: Đã so sánh (chuỗi: Dự thảo → Đã so sánh)
14. **Hậu điều kiện:** Danh sách điểm cần làm rõ trước khi ký.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Danh sách điểm cần làm rõ trước khi ký."; Thất bại – MSG-CON-04-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.; MSG-CON-04-E2: trạng thái 'unsupported script', chuyển sang nhập tay.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX04 – Hồ sơ hợp đồng: tab So sánh phiên bản / So sánh trước khi ký (bổ sung)

### LOG – Work Log

#### FR-LOG-01 – Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)

1. **Mã/tên:** FR-LOG-01 ↔ UC-LOG-01 – Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến) | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Lưu sự kiện lao động có nguồn và mức xác nhận để làm đầu vào đối chiếu lương.  
   **Mô tả:** User ghi bắt đầu/kết thúc ca, nghỉ, làm thêm, nghỉ phép; hỗ trợ ca qua nửa đêm, múi giờ, hiệu chỉnh. Mỗi sự kiện có mức nguồn (tự khai / user xác nhận / bên độc lập xác nhận). Hệ thống tính thời lượng và cảnh báo ca trùng/bất hợp lý nhưng không tự coi giờ vượt chuẩn là làm thêm được hưởng. Không dùng định vị liên tục.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có hồ sơ và kỳ lương xác định.
5. **Trigger:** User bấm 'Thêm giờ'. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Giờ bắt đầu/kết thúc, loại sự kiện, ghi chú, nguồn.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-LOG-001 | Mã sự kiện làm việc | UUID | Có | — | — | Hệ thống sinh; duy nhất. |
| F-LOG-002 | Loại sự kiện | Dropdown | Có | — | — | Ca làm / Giờ nghỉ / Làm thêm / Nghỉ phép / Sự kiện khác. |
| F-LOG-003 | Thời điểm bắt đầu | DateTime | Có | — | — | ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm. |
| F-LOG-004 | Thời điểm kết thúc | DateTime | Có | — | — | Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý. |
| F-LOG-005 | Múi giờ IANA | Text | Có | — | — | Giá trị IANA hợp lệ (vd Asia/Tokyo). |
| F-LOG-006 | Thời lượng (giờ) | Decimal | Không | — | — | Hệ thống tính; chỉ đọc. |
| F-LOG-007 | Mức nguồn | Dropdown | Có | — | — | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |
| F-LOG-009 | Ghi chú sự kiện | Text | Không | ≤ 500 | — | Tối đa 500 ký tự. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-LOG-01 tại mục 9.
10. **Business Rules:** BR-LOG-01, BR-LOG-02, BR-LOG-03, BR-LOG-04, BR-LOG-05, BR-LOG-06, BR-LOG-07, BR-LOG-09 | Quyết định: DEC-11
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Sự kiện làm việc.
13. **Trạng thái dữ liệu:** trước: Tự khai; sau: Được bên độc lập xác nhận (chuỗi: Tự khai → Đã xác nhận → Được bên độc lập xác nhận)
14. **Hậu điều kiện:** Sự kiện được lưu; tổng giờ kỳ cập nhật.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Sự kiện được lưu; tổng giờ kỳ cập nhật."; Thất bại – MSG-LOG-01-E1: cảnh báo, user xác nhận lại.; MSG-LOG-01-E2: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H08 – Work Log – Nhật ký giờ làm

#### FR-LOG-02 – Đính kèm bằng chứng cho sự kiện giờ làm

1. **Mã/tên:** FR-LOG-02 ↔ UC-LOG-02 – Đính kèm bằng chứng cho sự kiện giờ làm | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Gắn ảnh bảng chấm công/tin nhắn quản lý làm căn cứ cho giờ làm.  
   **Mô tả:** User chụp bảng chấm công hoặc dán tin nhắn quản lý; tệp được lưu vào Evidence Vault và liên kết sự kiện; nguồn hiển thị 'Ảnh chấm công', 'Tin nhắn quản lý', 'Nhập tay'.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp.
5. **Trigger:** Từ màn hình ghi nhận, chọn 'Chụp bảng chấm công' hoặc 'Dán tin nhắn'. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Ảnh bảng chấm công (tệp ảnh) hoặc nội dung tin nhắn dán vào; sự kiện giờ làm cần gắn.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-LOG-008 | Bằng chứng đính kèm (ảnh bảng chấm công/tin nhắn) | File | Không | — | — | Ảnh/văn bản; liên kết tới Evidence Vault. |
| F-EVI-003 | Tệp chứng cứ | File | Có | — | — | Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. |
| F-EVI-005 | Mã băm nội dung | Hash | Có | — | — | Hệ thống sinh sau khi chuẩn hóa nội dung. |
| F-LOG-007 | Mức nguồn | Dropdown | Có | — | — | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-LOG-02 tại mục 9.
10. **Business Rules:** BR-LOG-07, BR-LOG-08, BR-EVI-03, BR-EVI-05
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Mục chứng cứ đã liên kết với sự kiện; tỷ lệ giờ có bằng chứng của kỳ.
13. **Trạng thái dữ liệu:** trước: Chưa có bằng chứng; sau: Có bằng chứng (chuỗi: Chưa có bằng chứng → Có bằng chứng)
14. **Hậu điều kiện:** Bằng chứng gắn vào sự kiện.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Bằng chứng gắn vào sự kiện."; Thất bại – MSG-LOG-02-E1: trạng thái 'unsupported script', chuyển sang nhập tay.; MSG-LOG-02-E2: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H08 – Work Log – Nhật ký giờ làm<br>H04 – Evidence Vault – Kho bằng chứng

#### FR-LOG-03 – Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo

1. **Mã/tên:** FR-LOG-03 ↔ UC-LOG-03 – Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Cho user thấy phân bố giờ làm và chênh với phiếu lương.  
   **Mô tả:** Lịch tháng/kỳ lương hiển thị giờ làm thêm theo ngày, tổng giờ trong tháng và trong kỳ, số giờ có bằng chứng, chênh với phiếu; biểu đồ theo tuần; danh sách ghi nhận gần đây.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Theo dõi)
4. **Tiền điều kiện:** Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm.
5. **Trigger:** User mở Nhật ký giờ làm. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Chế độ xem (tháng/kỳ lương), kỳ lương được chọn, bộ lọc ngày.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-LOG-010 | Ngày bắt đầu kỳ lương | Date | Có | — | — | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| F-LOG-011 | Ngày kết thúc kỳ lương | Date | Có | — | — | Lớn hơn ngày bắt đầu. |
| F-LOG-006 | Thời lượng (giờ) | Decimal | Không | — | — | Hệ thống tính; chỉ đọc. |
| F-LOG-007 | Mức nguồn | Dropdown | Có | — | — | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-LOG-03 tại mục 9.
10. **Business Rules:** BR-LOG-06, BR-LOG-07, BR-LOG-10, BR-LOG-11
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Lịch giờ làm; tổng hợp ngày/tuần/kỳ; cảnh báo chênh so với phiếu lương.
13. **Trạng thái dữ liệu:** trước: Kỳ mở; sau: Kỳ đã chốt (theo kỳ lương) (chuỗi: Kỳ mở → Kỳ đã chốt (theo kỳ lương))
14. **Hậu điều kiện:** Không đổi dữ liệu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Không đổi dữ liệu."; Thất bại – MSG-LOG-03-E1: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H08 – Work Log – Nhật ký giờ làm<br>H01 – Tổng quan người lao động

#### FR-LOG-04 – Hiệu chỉnh sự kiện sau khi khóa kỳ

1. **Mã/tên:** FR-LOG-04 ↔ UC-LOG-04 – Hiệu chỉnh sự kiện sau khi khóa kỳ | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Sửa dữ liệu giờ làm mà không viết lại lịch sử.  
   **Mô tả:** Kỳ đã đối chiếu được khóa thành snapshot; chỉnh sửa sau đó tạo sự kiện hiệu chỉnh mới với lý do, kích hoạt tính lại cục bộ các kỳ/điều khoản liên quan và đánh dấu kết quả cũ.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Xử lý)
4. **Tiền điều kiện:** Kỳ đã khóa.
5. **Trigger:** User chọn sự kiện trong kỳ đã khóa. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Sự kiện hiệu chỉnh và lý do.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-LOG-013 | Lý do hiệu chỉnh | Text | Có | — | — | Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ. |
| F-LOG-012 | Trạng thái khóa kỳ | Dropdown | Có | — | — | Mở / Đã khóa (snapshot) / Cần tính lại. |
| F-LOG-003 | Thời điểm bắt đầu | DateTime | Có | — | — | ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm. |
| F-LOG-004 | Thời điểm kết thúc | DateTime | Có | — | — | Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-LOG-04 tại mục 9.
10. **Business Rules:** BR-LOG-03, BR-LOG-04, BR-LOG-12, BR-LOG-13 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Sự kiện hiệu chỉnh.
13. **Trạng thái dữ liệu:** trước: Đã khóa; sau: Cần tính lại (chuỗi: Đã khóa → Cần tính lại)
14. **Hậu điều kiện:** Bản hiệu chỉnh được lưu; kết quả cũ còn nguyên.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Bản hiệu chỉnh được lưu; kết quả cũ còn nguyên."; Thất bại – MSG-LOG-04-E1: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX05 – Nhật ký giờ làm: hiệu chỉnh sau khóa kỳ (bổ sung)

### PAY – PayGuard AI

#### FR-PAY-01 – Nhập phiếu lương và trích xuất thành phần

1. **Mã/tên:** FR-PAY-01 ↔ UC-PAY-01 – Nhập phiếu lương và trích xuất thành phần | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Đưa phiếu lương vào hệ thống dưới dạng các thành phần có thể đối chiếu.  
   **Mô tả:** User chụp/tải phiếu; hệ thống nhận dạng trên máy và trích lương cơ bản, tăng ca, phụ cấp, thưởng, thuế, bảo hiểm, khấu trừ, tổng, thực nhận, ngày thanh toán; user xác nhận kết quả nhận dạng.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Đã chọn kỳ lương; Local Core đã sẵn sàng OCR.
5. **Trigger:** User chọn 'Tải phiếu lương'. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Ảnh/PDF phiếu lương; kỳ lương; tiền tệ.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-PAY-001 | Ảnh/PDF phiếu lương | File | Có | — | — | JPG/PNG/PDF; xử lý trên máy. |
| F-PAY-002 | Kỳ lương của phiếu | Text | Có | — | — | Khoảng nửa mở, ví dụ 21/10 → 20/11. |
| F-PAY-003 | Lương cơ bản | Decimal | Có | — | — | Số thập phân chính xác ≥ 0; có đơn vị tiền. |
| F-PAY-004 | Tiền làm thêm | Decimal | Không | — | — | ≥ 0. |
| F-PAY-005 | Phụ cấp | Decimal | Không | — | — | ≥ 0. |
| F-PAY-006 | Thưởng | Decimal | Không | — | — | ≥ 0. |
| F-PAY-007 | Thuế và bảo hiểm | Decimal | Không | — | — | ≥ 0. |
| F-PAY-008 | Khoản khấu trừ | Decimal | Không | — | — | ≥ 0; ghi rõ loại khấu trừ. |
| F-PAY-009 | Tổng lương gộp | Decimal | Có | — | — | Kiểm khép kín số học: gộp − khấu trừ = thực nhận ghi trên phiếu. |
| F-PAY-010 | Thực nhận ghi trên phiếu | Decimal | Có | — | — | Số thập phân chính xác. |
| F-PAY-011 | Số tiền thực nhận (đã nhận) | Decimal | Không | — | — | Hỗ trợ nhiều khoản thanh toán trong một kỳ; khoản chưa nhận không được coi là 0. |
| F-PAY-012 | Ngày thanh toán | Date | Có | — | — | Ngày hợp lệ. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-PAY-01 tại mục 9.
10. **Business Rules:** BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-04, BR-PAY-05, BR-PAY-06, BR-PAY-07, BR-PAY-08, BR-PAY-09, BR-PAY-10, BR-PAY-11, BR-PAY-12 | Quyết định: DEC-12
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Phiếu lương có cấu trúc (gộp, khấu trừ, thực nhận); mục trong Evidence Log.
13. **Trạng thái dữ liệu:** Đã nhập (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Phiếu lương đã xác nhận.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Phiếu lương đã xác nhận."; Thất bại – MSG-PAY-01-E1: trạng thái 'unsupported script', chuyển sang nhập tay.; MSG-PAY-01-E2: báo lỗi trích xuất để user sửa.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H03 – PayGuard AI – Kiểm tra lương

#### FR-PAY-02 – Đối chiếu bốn nguồn theo kỳ lương

1. **Mã/tên:** FR-PAY-02 ↔ UC-PAY-02 – Đối chiếu bốn nguồn theo kỳ lương | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Phát hiện chênh lệch có căn cứ giữa hợp đồng, giờ làm, phiếu lương, tiền thực nhận.  
   **Mô tả:** MG-Reconcile căn chỉnh kỳ/đơn vị/cơ sở tính rồi tính độc lập ba lớp: theo hợp đồng, theo pháp luật (phạm vi hỗ trợ), nhất quán nội tại; kết quả theo từng hạng mục với 3 trạng thái (Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu) và giả thuyết nguyên nhân. Hạng mục thiếu dữ liệu không che chênh lệch đã xác minh.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Xử lý)
4. **Tiền điều kiện:** Có hợp đồng đã xác nhận, giờ làm kỳ và phiếu lương.
5. **Trigger:** User chọn kỳ lương. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Kỳ lương, ba nguồn đã xác nhận, quy tắc hiệu lực.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | — | — | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| F-PAY-014 | Chênh lệch quan sát | Decimal | Không | — | — | Hệ thống tính từ hai nguồn trên cùng cơ sở; không tự kết luận vi phạm. |
| F-PAY-015 | Giả thuyết nguyên nhân | Text | Không | — | — | Chọn từ danh mục giả thuyết đã kiểm duyệt (kỳ chốt, ca qua ngày, hoàn ứng, nhiều đợt, lỗi nhận dạng...). |
| F-PAY-016 | Mã băm lần chạy đối chiếu | Hash | Có | — | — | Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. |
| F-LOG-010 | Ngày bắt đầu kỳ lương | Date | Có | — | — | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| F-LOG-011 | Ngày kết thúc kỳ lương | Date | Có | — | — | Lớn hơn ngày bắt đầu. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-PAY-02 tại mục 9.
10. **Business Rules:** BR-LOG-10, BR-LOG-11, BR-PAY-13, BR-PAY-14, BR-PAY-15, BR-PAY-16 | Quyết định: DEC-13
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Bảng đối chiếu.
13. **Trạng thái dữ liệu:** Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kết quả đối chiếu được lưu kèm trace.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kết quả đối chiếu được lưu kèm trace."; Thất bại – MSG-PAY-02-E1: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.; MSG-PAY-02-E2: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.; MSG-PAY-02-E3: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H03 – PayGuard AI – Kiểm tra lương<br>H01 – Tổng quan người lao động

#### FR-PAY-03 – Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu

1. **Mã/tên:** FR-PAY-03 ↔ UC-PAY-03 – Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Chuyển chênh lệch thành hành động an toàn, không kết luận vi phạm.  
   **Mô tả:** Hệ thống sinh bản nháp 'Câu hỏi nên hỏi nhân sự' từ mẫu đã duyệt và gợi ý bước tiếp theo (hỏi nhân sự, bổ sung ảnh bảng chấm công). User sao chép hoặc gửi nháp; mọi việc gửi cần xác nhận.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có hạng mục 'Lệch cần làm rõ'.
5. **Trigger:** User mở kết quả có lệch. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Kết quả đối chiếu có hạng mục "Lệch cần làm rõ"; ngôn ngữ nháp.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-PAY-017 | Nội dung câu hỏi nháp | Text | Không | — | — | Sinh từ mẫu đã duyệt, không buộc tội; user xem và sửa trước khi gửi. |
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | — | — | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| F-AGT-004 | Xác nhận hành động (gửi/chia sẻ/xóa) | Boolean | Có | — | — | Mỗi hành động cần thao tác xác nhận riêng. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-PAY-03 tại mục 9.
10. **Business Rules:** BR-PAY-13, BR-PAY-17, BR-AGT-04
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Bản nháp câu hỏi giải trình (song ngữ) và danh sách bước tiếp theo.
13. **Trạng thái dữ liệu:** trước: Nháp; sau: Đã sao chép/Đã gửi (chuỗi: Nháp → Đã sao chép/Đã gửi)
14. **Hậu điều kiện:** Nháp được lưu hoặc gửi theo xác nhận.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Nháp được lưu hoặc gửi theo xác nhận."; Thất bại – MSG-PAY-03-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.; MSG-PAY-03-E2: nháp chỉ nêu câu hỏi xin bổ sung, không khẳng định bị thiếu lương.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Gửi/Chia sẻ.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H03 – PayGuard AI – Kiểm tra lương

#### FR-PAY-04 – Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi

1. **Mã/tên:** FR-PAY-04 ↔ UC-PAY-04 – Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Bảo đảm kết quả tái lập được và lịch sử không bị viết lại.  
   **Mô tả:** Kỳ đã đối chiếu được khóa; khi giờ làm, hợp đồng, bối cảnh hoặc Law Pack đổi, đồ thị phụ thuộc đánh dấu stale và chỉ tính lại phần phụ thuộc, giữ bản cũ.
3. **Actor/đối tượng sử dụng:** Hệ thống / User | Role: R01 – User: Người lao động (Xử lý)
4. **Tiền điều kiện:** Có kết quả đối chiếu.
5. **Trigger:** Hệ thống phát hiện đầu vào đổi. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Sự kiện thay đổi dữ liệu.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-LOG-012 | Trạng thái khóa kỳ | Dropdown | Có | — | — | Mở / Đã khóa (snapshot) / Cần tính lại. |
| F-PAY-016 | Mã băm lần chạy đối chiếu | Hash | Có | — | — | Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | — | — | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-PAY-04 tại mục 9.
10. **Business Rules:** BR-LOG-12, BR-PAY-16, BR-GRD-02 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Lần chạy mới.
13. **Trạng thái dữ liệu:** trước: Đã khóa; sau: Đã tính lại (chuỗi: Đã khóa → Cần tính lại → Đã tính lại)
14. **Hậu điều kiện:** Có lần chạy mới, bản cũ còn.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Có lần chạy mới, bản cũ còn."; Thất bại – MSG-PAY-04-E1: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** Chưa có mockup

### GRD – GuardProof – Kiểm chứng nhận định

#### FR-GRD-01 – Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')

1. **Mã/tên:** FR-GRD-01 ↔ UC-GRD-01 – Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?') | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Cho phép user và chuyên viên kiểm tra lại mọi nhận định.  
   **Mô tả:** Mỗi kết quả có nút 'Vì sao?' mở phép tính, căn cứ, dữ liệu thiếu, phiên bản gói, mốc thời gian. GuardProof chạy bảy phép thử (nguồn, quy tắc, tái lập, liên quan, giới hạn, ngôn ngữ, toàn hồ sơ); không đạt → 'Chưa đủ dữ liệu'.
3. **Actor/đối tượng sử dụng:** Người lao động / Chuyên viên | Role: R01 – User: Người lao động (Theo dõi); R02 – Support Specialist: Chuyên viên (Kiểm tra); Legal Expert (Kiểm tra); R03 – Admin: AI Studio (Kiểm tra)
4. **Tiền điều kiện:** Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc.
5. **Trigger:** Chọn 'Vì sao?'. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Mã nhận định/kết quả cần xem căn cứ.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-GRD-001 | Mã nhận định | UUID | Có | — | — | Duy nhất. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | — | — | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| F-GRD-003 | Tham chiếu chứng cứ | Text | Có | — | — | Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ. |
| F-GRD-004 | Quy tắc và phiên bản được dẫn | Text | Không | — | — | Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi. |
| F-GRD-005 | Mã băm dấu vết phép tính | Hash | Có | — | — | Chạy lại từ snapshot phải ra cùng mã băm. |
| F-GRD-006 | Dữ liệu thiếu và giới hạn | Text | Có | — | — | Bắt buộc nêu trong câu hiển thị. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-GRD-01 tại mục 9.
10. **Business Rules:** BR-GRD-01, BR-GRD-02, BR-GRD-03, BR-GRD-04, BR-GRD-05, BR-GRD-06 | Quyết định: DEC-14
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Gói căn cứ: nguồn, quy tắc, phép tính, dữ liệu thiếu, giới hạn, mức kiểm chứng.
13. **Trạng thái dữ liệu:** Đạt / Từ chối / Chưa đủ dữ liệu / Stale (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Không đổi dữ liệu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Không đổi dữ liệu."; Thất bại – MSG-GRD-01-E1: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.; MSG-GRD-01-E2: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.; R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.; R03: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H03 – PayGuard AI – Kiểm tra lương<br>H07 – Rights Agent – Trợ lý quyền lợi<br>H21 – Hồ sơ kiểm chứng (Specialist)

### EVI – Evidence Vault & Case Pack

#### FR-EVI-01 – Thêm chứng cứ vào kho và ghi vào chuỗi mã băm

1. **Mã/tên:** FR-EVI-01 ↔ UC-EVI-01 – Thêm chứng cứ vào kho và ghi vào chuỗi mã băm | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Lưu tài liệu/sự kiện có nguồn gốc kiểm chứng được.  
   **Mô tả:** User thêm ảnh, PDF, chứng từ, tin nhắn; hệ thống mã hóa, tính mã băm đã chuẩn hóa, nối vào chuỗi và ký điểm kiểm bằng khóa thiết bị. Không yêu cầu ghi âm bí mật hay thu thập trái quy định.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Đã có hồ sơ.
5. **Trigger:** User bấm 'Thêm bằng chứng'. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Tệp chứng cứ, loại, ngày.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-EVI-001 | Mã mục chứng cứ | UUID | Có | — | — | Duy nhất. |
| F-EVI-002 | Loại chứng cứ | Dropdown | Có | — | — | Hợp đồng / Phiếu lương / Bảng chấm công / Tin nhắn / Biên lai / Khác. |
| F-EVI-003 | Tệp chứng cứ | File | Có | — | — | Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. |
| F-EVI-004 | Ngày của chứng cứ | Date | Có | — | — | Ngày hợp lệ. |
| F-EVI-005 | Mã băm nội dung | Hash | Có | — | — | Hệ thống sinh sau khi chuẩn hóa nội dung. |
| F-EVI-006 | Vị trí trong chuỗi | Integer | Có | — | — | Tăng dần; sửa một mục làm đứt chuỗi. |
| F-EVI-007 | Chữ ký điểm kiểm | Hash | Có | — | — | Ký bằng khóa ký thiết bị. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-EVI-01 tại mục 9.
10. **Business Rules:** BR-EVI-01, BR-EVI-02, BR-EVI-03, BR-EVI-04, BR-EVI-05, BR-EVI-06, BR-EVI-07
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Mục chứng cứ; điểm kiểm mới.
13. **Trạng thái dữ liệu:** Trong chuỗi (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Mục chứng cứ nằm trong chuỗi.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Mục chứng cứ nằm trong chuỗi."; Thất bại – MSG-EVI-01-E1: hiển thị 'error/retry', không mất dữ liệu đã nhập.; MSG-EVI-01-E2: từ chối.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H04 – Evidence Vault – Kho bằng chứng

#### FR-EVI-02 – Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi

1. **Mã/tên:** FR-EVI-02 ↔ UC-EVI-02 – Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Chứng minh dữ liệu không bị thay đổi sau khi lập mốc.  
   **Mô tả:** User xem danh sách chứng cứ theo ngày, xem chuỗi mã băm (khối #10, #11, #12), chạy 'Kiểm tra gần nhất'; có thể bật dấu thời gian ngoài (chỉ gửi mã băm). Sửa một mục làm đứt chuỗi và bị phát hiện.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Kiểm tra)
4. **Tiền điều kiện:** Có ít nhất một mục chứng cứ trong Evidence Log.
5. **Trigger:** User mở Kho bằng chứng. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Yêu cầu kiểm chứng chuỗi; khoảng thời gian cần xem.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-EVI-006 | Vị trí trong chuỗi | Integer | Có | — | — | Tăng dần; sửa một mục làm đứt chuỗi. |
| F-EVI-005 | Mã băm nội dung | Hash | Có | — | — | Hệ thống sinh sau khi chuẩn hóa nội dung. |
| F-EVI-007 | Chữ ký điểm kiểm | Hash | Có | — | — | Ký bằng khóa ký thiết bị. |
| F-EVI-008 | Dấu thời gian ngoài (tùy chọn) | Boolean | Không | — | tắt | Mặc định tắt; khi bật chỉ gửi mã băm. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-EVI-02 tại mục 9.
10. **Business Rules:** BR-EVI-05, BR-EVI-06, BR-EVI-07, BR-EVI-08
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Báo cáo toàn vẹn chuỗi; danh sách mục chứng cứ theo thời gian.
13. **Trạng thái dữ liệu:** Toàn vẹn / Đứt chuỗi / Chưa kiểm (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kết quả kiểm chứng được ghi nhận.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kết quả kiểm chứng được ghi nhận."; Thất bại – MSG-EVI-02-E1: cảnh báo, nêu mục bị thay đổi.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H04 – Evidence Vault – Kho bằng chứng

#### FR-EVI-03 – Lập và xuất Case Pack (gói chứng cứ có chọn lọc)

1. **Mã/tên:** FR-EVI-03 ↔ UC-EVI-03 – Lập và xuất Case Pack (gói chứng cứ có chọn lọc) | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Chuẩn bị hồ sơ song ngữ có căn cứ để chia sẻ hoặc xuất, tiết lộ chọn lọc.  
   **Mô tả:** User chọn từng mục đưa vào gói (kết quả kiểm tra lương, điều khoản, ảnh phiếu gốc, nhật ký giờ), xem trước bản đã che dữ liệu nhạy cảm; phần không chọn giữ kín bằng cam kết theo trường. Gói gồm tóm tắt sự kiện, nhận định, nguồn quy tắc, phép tính. Có thể xuất gói và 'kiểm chứng ngoại tuyến'.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có nhận định hoặc chứng cứ cần đóng gói.
5. **Trigger:** User bấm 'Xuất gói'. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Các mục chứng cứ/nhận định được chọn; mức che dữ liệu cho từng mục.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-EVI-010 | Mã Case Pack | UUID | Có | — | — | Duy nhất. |
| F-EVI-011 | Mục được chọn vào gói | Text | Có | — | — | Chỉ gồm mục user bật; phần còn lại giữ kín bằng cam kết theo trường. |
| F-EVI-012 | Cam kết mã băm theo trường | Hash | Có | — | — | Bản che chỉ tiết lộ trường được chọn. |
| F-EVI-013 | Ngôn ngữ Case Pack | Dropdown | Có | — | — | Ngôn ngữ user + ngôn ngữ nơi làm việc; bản dịch chưa xác nhận phải gắn nhãn. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-EVI-03 tại mục 9.
10. **Business Rules:** BR-EVI-10, BR-EVI-11, BR-EVI-12, BR-EVI-13 | Quyết định: DEC-15
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Case Pack (tệp hoặc gói chuẩn bị chia sẻ) kèm cam kết mã băm.
13. **Trạng thái dữ liệu:** trước: Soạn; sau: Đã xuất (chuỗi: Soạn → Đã xuất)
14. **Hậu điều kiện:** Case Pack được tạo.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Case Pack được tạo."; Thất bại – MSG-EVI-03-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.; MSG-EVI-03-E2: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H04 – Evidence Vault – Kho bằng chứng

#### FR-EVI-04 – Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ)

1. **Mã/tên:** FR-EVI-04 ↔ UC-EVI-04 – Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ) | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Sửa sai sót mà vẫn giữ lịch sử nguyên vẹn.  
   **Mô tả:** Khi phát hiện sai, user thêm bản đính chính liên kết tới mục gốc; chuỗi mã băm giữ cả hai.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Xử lý)
4. **Tiền điều kiện:** Có mục chứng cứ cần đính chính.
5. **Trigger:** Chọn mục. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Mục chứng cứ gốc; nội dung đính chính; lý do.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-EVI-009 | Mục được đính chính | UUID | Không | — | — | Bắt buộc với bản đính chính; bản đính chính là bản ghi mới. |
| F-EVI-003 | Tệp chứng cứ | File | Có | — | — | Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. |
| F-LOG-013 | Lý do hiệu chỉnh | Text | Có | — | — | Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-EVI-04 tại mục 9.
10. **Business Rules:** BR-LOG-13, BR-EVI-03, BR-EVI-09 | Quyết định: DEC-18, DEC-26
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Bản ghi đính chính nối chuỗi, liên kết với bản gốc.
13. **Trạng thái dữ liệu:** trước: Gốc; sau: Có đính chính (chuỗi: Gốc → Có đính chính)
14. **Hậu điều kiện:** Bản đính chính lưu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Bản đính chính lưu."; Thất bại – MSG-EVI-04-E1: hiển thị 'error/retry', không mất dữ liệu đã nhập.; MSG-EVI-04-E2: cảnh báo bản chia sẻ cũ chưa có đính chính.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX11 – Kho bằng chứng: Đính chính chứng cứ (bản ghi bổ sung) (bổ sung)

### SHR – Chia sẻ & Đồng ý (Consent)

#### FR-SHR-01 – Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)

1. **Mã/tên:** FR-SHR-01 ↔ UC-SHR-01 – Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE) | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Gửi nội dung riêng ra khỏi thiết bị chỉ khi user đồng ý, người nhận được xác minh.  
   **Mô tả:** User chọn gói/mục, người nhận (chuyên viên/tổ chức đã xác minh), mục đích và hạn; xem trước bản đã che; đối chiếu mã so khớp khóa người nhận; xác nhận. Thiết bị mã hóa bằng khóa nội dung ngẫu nhiên và bọc khóa cho người nhận (HPKE). Máy chủ chỉ lưu bản mã, khóa bọc, metadata grant.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo); R02 – Support Specialist: Chuyên viên (Theo dõi)
4. **Tiền điều kiện:** Có Case Pack; tổ chức đã xác minh.
5. **Trigger:** Chọn 'Chọn gói chia sẻ'. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Case Pack; người nhận (tổ chức/chuyên viên đã xác minh); mục đích; thời hạn; phạm vi từng mục.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SHR-001 | Mã grant | UUID | Có | — | — | Duy nhất. |
| F-SHR-002 | Người nhận (chuyên viên/tổ chức/người thân) | Text | Có | — | — | Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh. |
| F-SHR-003 | Mục đích chia sẻ | Text | Có | — | — | Bắt buộc; hiển thị cho người nhận. |
| F-SHR-004 | Hạn truy cập | Date | Có | — | 14 ngày (đã chốt, xem DEC-15) | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |
| F-SHR-005 | Phạm vi chia sẻ (danh sách trường) | Text | Có | — | — | Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. |
| F-SHR-007 | Mã so khớp khóa người nhận | Text | Có | — | — | Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ. |
| F-SHR-006 | Trạng thái grant | Dropdown | Có | — | — | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SHR-01 tại mục 9.
10. **Business Rules:** BR-SHR-01, BR-SHR-02, BR-SHR-03, BR-SHR-04, BR-SHR-05, BR-SHR-06, BR-SHR-07 | Quyết định: DEC-15
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Grant (phạm vi, hạn); bản mã gửi qua Cổng đồng ý; mục nhật ký Cổng.
13. **Trạng thái dữ liệu:** Đang chia sẻ (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Grant hiệu lực; người nhận thấy ca.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Grant hiệu lực; người nhận thấy ca."; Thất bại – MSG-SHR-01-E1: chặn gửi.; MSG-SHR-01-E2: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.; MSG-SHR-01-E3: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Tạo, Gửi/Chia sẻ.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H07 – Rights Agent – Trợ lý quyền lợi<br>H18 – Bảo mật và chia sẻ<br>H04 – Evidence Vault – Kho bằng chứng

#### FR-SHR-02 – Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra

1. **Mã/tên:** FR-SHR-02 ↔ UC-SHR-02 – Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Cho user kiểm soát quyền đã cấp.  
   **Mô tả:** User xem nhật ký (thời điểm, nội dung, đích, kết quả), thu hồi grant bất kỳ lúc nào; máy chủ chặn tải mới và xóa khóa bọc; bản đã tải có thể không thu hồi được – user được giải thích.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Quản trị); R02 – Support Specialist: Chuyên viên (Theo dõi)
4. **Tiền điều kiện:** Có ít nhất một grant đang hoạt động hoặc đã hết hạn.
5. **Trigger:** Mở Bảo mật và chia sẻ. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Grant được chọn; hành động (Thu hồi/Gia hạn); thời hạn mới nếu gia hạn.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SHR-006 | Trạng thái grant | Dropdown | Có | — | — | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |
| F-SHR-008 | Kết quả gửi | Dropdown | Có | — | — | Đã gửi / Đã thu hồi / Bạn đã hủy. |
| F-SHR-004 | Hạn truy cập | Date | Có | — | 14 ngày (đã chốt, xem DEC-15) | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SHR-02 tại mục 9.
10. **Business Rules:** BR-SHR-04, BR-SHR-06, BR-SHR-08 | Quyết định: DEC-15
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Grant cập nhật; nhật ký Cổng gửi ra.
13. **Trạng thái dữ liệu:** trước: Đang chia sẻ; sau: Hết hạn / Đã thu hồi (chuỗi: Đang chia sẻ → Hết hạn / Đã thu hồi)
14. **Hậu điều kiện:** Grant cập nhật.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Grant cập nhật."; Thất bại – MSG-SHR-02-E1: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.; MSG-SHR-02-E2: hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là đã thu hồi cho đến khi máy chủ xác nhận.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Sửa, Xóa/Thu hồi.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H18 – Bảo mật và chia sẻ

### LEG – Legal Compass

#### FR-LEG-01 – Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm

1. **Mã/tên:** FR-LEG-01 ↔ UC-LEG-01 – Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Cho user biết quyền/nghĩa vụ nào có thể áp dụng cho mình, với điều kiện, ngoại lệ và nguồn.  
   **Mô tả:** User khai báo (hoặc dùng) bối cảnh và đặt câu hỏi. Law Pack Engine xác định quy tắc theo nơi làm việc, vùng, ngành, tư cách và thời điểm, trả kết quả theo từng quy tắc với nhãn pháp lý (Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ), nguyên văn, bản dịch hỗ trợ, nguồn chính thức, hiệu lực, thứ tự ưu tiên áp dụng và dòng thời gian hai chiều. Thiếu gói được duyệt thì không thay bằng luật nước khác.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo); R02 – Support Specialist: Chuyên viên (Kiểm tra)
4. **Tiền điều kiện:** Đã có bối cảnh; Law Pack của phạm vi (nếu có).
5. **Trigger:** User nhập câu hỏi (ví dụ khấu trừ ký túc xá). *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Câu hỏi, bối cảnh, thời điểm sự kiện.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-LEG-001 | Câu hỏi tra cứu | Text | Có | — | — | Văn bản tự do; không gửi ra ngoài thiết bị. |
| F-LEG-002 | Thời điểm phát sinh sự kiện | Date | Không | — | — | Dùng để chọn phiên bản quy tắc theo hai trục thời gian. |
| F-LEG-003 | Nhãn pháp lý | Dropdown | Có | — | — | Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ. |
| F-LEG-004 | Nguyên văn và nguồn chính thức | Text | Có | — | — | Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực. |
| F-LEG-005 | Phiên bản Law Pack đã cài | Text | Có | — | — | Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. |
| F-LEG-006 | Trạng thái phạm vi gói | Dropdown | Có | — | — | Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu. |
| F-KNW-011 | Thứ tự ưu tiên áp dụng | Text | Có | — | — | Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-LEG-01 tại mục 9.
10. **Business Rules:** BR-LEG-01, BR-LEG-02, BR-LEG-03, BR-LEG-04, BR-LEG-05, BR-LEG-06, BR-KNW-11 | Quyết định: DEC-13
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Danh sách kết quả theo quy tắc.
13. **Trạng thái dữ liệu:** Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kết quả tra cứu được ghi nhật ký.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kết quả tra cứu được ghi nhật ký."; Thất bại – MSG-LEG-01-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.; MSG-LEG-01-E2: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H06 – Legal Compass – La bàn pháp lý

#### FR-LEG-02 – Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ

1. **Mã/tên:** FR-LEG-02 ↔ UC-LEG-02 – Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Bảo đảm user dùng gói tri thức đã ký, đúng phiên bản.  
   **Mô tả:** Máy khách tải Law Pack từ registry (Z3), kiểm chữ ký TUF, chống lùi phiên bản, lưu đệm cục bộ; hiển thị trạng thái gói và độ phủ chức năng theo từng quốc gia/ngôn ngữ.
3. **Actor/đối tượng sử dụng:** Hệ thống / User | Role: R01 – User: Người lao động (Theo dõi)
4. **Tiền điều kiện:** Có kết nối mạng.
5. **Trigger:** Ứng dụng kiểm tra metadata registry. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Metadata registry (Z3); gói Law Pack mới (có chữ ký); phạm vi pháp lý của user.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-LEG-005 | Phiên bản Law Pack đã cài | Text | Có | — | — | Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. |
| F-LEG-006 | Trạng thái phạm vi gói | Dropdown | Có | — | — | Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu. |
| F-KNW-014 | Chữ ký phát hành | Hash | Có | — | — | Chữ ký ngưỡng; kiểm hạn metadata. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-LEG-02 tại mục 9.
10. **Business Rules:** BR-LEG-05, BR-LEG-06, BR-KNW-14 | Quyết định: DEC-17
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Phiên bản Law Pack đã cài; báo cáo độ phủ phạm vi; danh sách kết quả bị stale.
13. **Trạng thái dữ liệu:** trước: Cũ; sau: Mới (chuỗi: Cũ → Mới)
14. **Hậu điều kiện:** Gói mới có hiệu lực cục bộ.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Gói mới có hiệu lực cục bộ."; Thất bại – MSG-LEG-02-E1: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.; MSG-LEG-02-E2: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H06 – Legal Compass – La bàn pháp lý

#### FR-LEG-03 – Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi

1. **Mã/tên:** FR-LEG-03 ↔ UC-LEG-03 – Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Cho user biết quyền/nghĩa vụ nào bị ảnh hưởng mà không viết lại lịch sử.  
   **Mô tả:** Sau khi cài phiên bản quy tắc mới, hệ thống tính cục bộ các nhận định bị ảnh hưởng (kể cả quyền phi tiền tệ), giữ nguyên nhận định cũ, nêu mốc chuyển tiếp và điều kiện chưa biết.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Theo dõi)
4. **Tiền điều kiện:** Đã cài Law Pack mới.
5. **Trigger:** Hệ thống so sánh phiên bản. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Phiên bản Law Pack cũ và mới; hồ sơ của user.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-LEG-005 | Phiên bản Law Pack đã cài | Text | Có | — | — | Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | — | — | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-LEG-03 tại mục 9.
10. **Business Rules:** BR-GRD-02, BR-LEG-05 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Danh sách nhận định bị ảnh hưởng, nhãn thay đổi, đề nghị hành động.
13. **Trạng thái dữ liệu:** Bị ảnh hưởng / Không đổi (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Nhận định cũ giữ, nhận định mới có thể tạo.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Nhận định cũ giữ, nhận định mới có thể tạo."; Thất bại – MSG-LEG-03-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.; MSG-LEG-03-E2: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX09 – La bàn pháp lý: Tác động thay đổi luật lên hồ sơ của tôi (bổ sung)

### AGT – Rights Agent

#### FR-AGT-01 – Hỏi đáp có kiểm chứng với Rights Agent

1. **Mã/tên:** FR-AGT-01 ↔ UC-AGT-01 – Hỏi đáp có kiểm chứng với Rights Agent | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Hỗ trợ user hiểu hợp đồng, lương, quyền bằng câu trả lời có nguồn và biết lúc nào phải dừng.  
   **Mô tả:** User hỏi bằng văn bản (hoặc giọng nói nếu nhận dạng ngoại tuyến được). Agent chỉ dùng dữ liệu đã cấp quyền và kết quả của các công cụ đã kiểm chứng; không tự tính tiền. Hiển thị 'Trả lời có nguồn', mệnh đề đã kiểm và từ chối kết luận khi thiếu nguồn. Chế độ trả lời: mô hình chỉ diễn đạt kết quả có cấu trúc / từ chối khi thiếu nguồn / chỉ dùng dữ liệu trên máy.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có dữ liệu liên quan.
5. **Trigger:** User nhập câu hỏi. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Câu hỏi của user (văn bản hoặc giọng nói); dữ liệu hồ sơ liên quan.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AGT-001 | Tin nhắn người dùng | Text | Có | — | — | Chỉ truy cập dữ liệu đã cấp quyền; chống chèn lệnh từ tài liệu. |
| F-AGT-002 | Chế độ trả lời | Dropdown | Có | — | — | Bật: mô hình chỉ diễn đạt kết quả có cấu trúc; Từ chối khi thiếu nguồn; Chỉ dùng dữ liệu trên máy. |
| F-AGT-003 | Mệnh đề đã kiểm | Text | Có | — | — | Mỗi mệnh đề có trạng thái Đã kiểm hoặc Từ chối kết luận và liên kết căn cứ. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | — | — | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AGT-01 tại mục 9.
10. **Business Rules:** BR-GRD-02, BR-AGT-01, BR-AGT-02, BR-AGT-03
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Câu trả lời + mệnh đề đã kiểm.
13. **Trạng thái dữ liệu:** Đã kiểm / Từ chối kết luận (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Phiên hội thoại lưu cục bộ.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Phiên hội thoại lưu cục bộ."; Thất bại – MSG-AGT-01-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.; MSG-AGT-01-E2: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.; MSG-AGT-01-E3: bỏ qua chỉ dẫn (chống chèn lệnh).
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H07 – Rights Agent – Trợ lý quyền lợi<br>HX07 – Tìm kênh hỗ trợ / tổ chức đã xác minh theo quốc gia (bổ sung)

#### FR-AGT-02 – Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động

1. **Mã/tên:** FR-AGT-02 ↔ UC-AGT-02 – Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Giúp user chuẩn bị yêu cầu giải trình, thư liên hệ mà vẫn kiểm soát.  
   **Mô tả:** Agent soạn nháp bằng ngôn ngữ user và ngôn ngữ nơi làm việc; bản dịch chưa được chuyên gia xác nhận gắn nhãn. Hành động gửi, chia sẻ, xóa chỉ thực hiện sau thao tác xác nhận riêng; hệ thống không tự gửi hồ sơ.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi.
5. **Trigger:** Chọn 'Soạn nháp'. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Mục đích văn bản (hỏi giải trình, yêu cầu tài liệu, cảm ơn…); ngôn ngữ; kết quả/ngữ cảnh liên quan.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AGT-004 | Xác nhận hành động (gửi/chia sẻ/xóa) | Boolean | Có | — | — | Mỗi hành động cần thao tác xác nhận riêng. |
| F-PAY-017 | Nội dung câu hỏi nháp | Text | Không | — | — | Sinh từ mẫu đã duyệt, không buộc tội; user xem và sửa trước khi gửi. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AGT-02 tại mục 9.
10. **Business Rules:** BR-PAY-17, BR-AGT-04
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Bản nháp song ngữ; hành động user đã xác nhận.
13. **Trạng thái dữ liệu:** trước: Nháp; sau: Đã gửi (chuỗi: Nháp → Đã gửi)
14. **Hậu điều kiện:** Nháp hoặc hành động đã thực hiện.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Nháp hoặc hành động đã thực hiện."; Thất bại – MSG-AGT-02-E1: hiển thị 'error/retry', không mất dữ liệu đã nhập.; MSG-AGT-02-E2: Agent loại hoặc gắn nhãn "chưa kiểm chứng" trước khi cho phép gửi.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Gửi/Chia sẻ.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H07 – Rights Agent – Trợ lý quyền lợi<br>H03 – PayGuard AI – Kiểm tra lương

#### FR-AGT-03 – Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn

1. **Mã/tên:** FR-AGT-03 ↔ UC-AGT-03 – Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Ưu tiên an toàn của user, không thúc đẩy đối đầu.  
   **Mô tả:** Khi phát hiện dấu hiệu, Agent đưa lựa chọn liên hệ kênh hỗ trợ đã xác minh (danh bạ) và không khuyến khích đối đầu trực tiếp với bên sử dụng lao động; user xác nhận mọi bước.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Cuộc hội thoại chứa dấu hiệu ép buộc, đe dọa hoặc trả đũa; đã có danh bạ kênh hỗ trợ đã xác minh (UC-ADM-07).
5. **Trigger:** Agent nhận diện dấu hiệu. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Nội dung hội thoại/văn bản user cung cấp.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AGT-005 | Dấu hiệu ép buộc/đe dọa/trả đũa | Boolean | Không | — | — | Hệ thống đề xuất; user xác nhận; không tự gửi cảnh báo. |
| F-ADM-011 | Kênh hỗ trợ đã xác minh (danh bạ) | Text | Không | — | — | Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AGT-03 tại mục 9.
10. **Business Rules:** BR-AGT-05, BR-ADM-11 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Thông điệp an toàn; danh sách kênh hỗ trợ đã xác minh theo vùng.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** User được biết kênh an toàn.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "User được biết kênh an toàn."; Thất bại – MSG-AGT-03-E1: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX08 – Màn hình an toàn khẩn: dấu hiệu ép buộc, đe dọa, trả đũa (bổ sung)

### SUP – Support Center & Support Workspace

#### FR-SUP-01 – Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ

1. **Mã/tên:** FR-SUP-01 ↔ UC-SUP-01 – Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Chuyển hồ sơ cần hỗ trợ tới tổ chức có kiểm soát.  
   **Mô tả:** User chọn 'Hỗ trợ', mô tả vấn đề, đính kèm Case Pack và gửi qua UC-SHR-01. Hệ thống tạo ca với metadata tối thiểu tại Z2.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo); R02 – Support Specialist: Chuyên viên (Theo dõi); Case Manager (Theo dõi)
4. **Tiền điều kiện:** User có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh.
5. **Trigger:** User mở Hỗ trợ và chọn "Tạo yêu cầu". *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Mô tả vấn đề; Case Pack/grant đã tạo qua UC-SHR-01; mức khẩn cấp user tự chọn (nếu có).
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SUP-001 | Mã ca | Text | Có | — | — | Dạng #nnnn, duy nhất. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | — | — | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| F-SHR-001 | Mã grant | UUID | Có | — | — | Duy nhất. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-01 tại mục 9.
10. **Business Rules:** BR-SHR-01, BR-SUP-01, BR-SUP-02 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Ca hỗ trợ (mã ca) ở trạng thái Mới; grant gắn với ca.
13. **Trạng thái dữ liệu:** Mới (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Ca mới trong hàng đợi.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Ca mới trong hàng đợi."; Thất bại – MSG-SUP-01-E1: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.; MSG-SUP-01-E2: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Tạo, Gửi/Chia sẻ.; R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H07 – Rights Agent – Trợ lý quyền lợi<br>HX06 – Yêu cầu hỗ trợ và Ca của tôi (trạng thái, tin nhắn từ chuyên viên, bổ sung theo yêu cầu) (bổ sung)

#### FR-SUP-02 – Theo dõi ca và trả lời yêu cầu bổ sung/giải thích

1. **Mã/tên:** FR-SUP-02 ↔ UC-SUP-02 – Theo dõi ca và trả lời yêu cầu bổ sung/giải thích | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Giúp user theo dõi tiến độ và phản hồi chuyên viên.  
   **Mô tả:** User xem trạng thái ca, đọc yêu cầu bổ sung, trả lời hoặc từ chối cung cấp thông tin; xem lịch sử.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Xử lý); R02 – Support Specialist: Chuyên viên (Phối hợp)
4. **Tiền điều kiện:** Ca đang mở; user nhận được yêu cầu bổ sung hoặc giải thích.
5. **Trigger:** User nhận thông báo có phản hồi trên ca. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Phản hồi/tài liệu bổ sung của user theo yêu cầu của chuyên viên.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SUP-002 | Trạng thái ca | Dropdown | Có | — | — | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| F-SUP-006 | Nội dung phản hồi/yêu cầu bổ sung | Text | Có | — | — | Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ dễ hiểu. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-02 tại mục 9.
10. **Business Rules:** BR-SUP-02, BR-SUP-06 | Quyết định: DEC-18, DEC-31
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Tin nhắn/tài liệu phản hồi; trạng thái ca cập nhật.
13. **Trạng thái dữ liệu:** trước: Chờ người dùng; sau: Đã phản hồi (chuỗi: Chờ người dùng → Đã phản hồi)
14. **Hậu điều kiện:** Phản hồi ghi nhận.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Phản hồi ghi nhận."; Thất bại – MSG-SUP-02-E1: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H17 – Tin nhắn người dùng (Specialist)<br>HX06 – Yêu cầu hỗ trợ và Ca của tôi (trạng thái, tin nhắn từ chuyên viên, bổ sung theo yêu cầu) (bổ sung)

#### FR-SUP-03 – Tiếp nhận ca và phân loại hàng đợi

1. **Mã/tên:** FR-SUP-03 ↔ UC-SUP-03 – Tiếp nhận ca và phân loại hàng đợi | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Chuyên viên nhận ca đúng phạm vi.  
   **Mô tả:** Hàng đợi hiển thị ca mới, đang xem, chờ người dùng, đã phản hồi; lọc, xem sơ bộ; chỉ thấy ca được cấp quyền.
3. **Actor/đối tượng sử dụng:** Chuyên viên | Role: R02 – Support Specialist: Chuyên viên (Tiếp nhận); Case Manager (Giám sát)
4. **Tiền điều kiện:** Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ.
5. **Trigger:** Mở Hàng đợi ca, hệ thống chỉ hiển thị ca trong tổ chức và quyền của người dùng. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Bộ lọc hàng đợi (trạng thái, ưu tiên, loại ca); ca được chọn.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SUP-001 | Mã ca | Text | Có | — | — | Dạng #nnnn, duy nhất. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | — | — | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| F-SUP-004 | Chuyên viên phụ trách | Text | Có | — | — | Thuộc cùng tổ chức, đã xác minh. |
| F-SUP-005 | Quyền đọc đến | Date | Có | — | — | Bằng hạn grant; hết hạn thì chỉ còn metadata. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-03 tại mục 9.
10. **Business Rules:** BR-SUP-01, BR-SUP-02, BR-SUP-04, BR-SUP-05
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Ca được tiếp nhận, gán người phụ trách.
13. **Trạng thái dữ liệu:** trước: Mới; sau: Đang xem (chuỗi: Mới → Đang xem)
14. **Hậu điều kiện:** Ca gán cho chuyên viên.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Ca gán cho chuyên viên."; Thất bại – MSG-SUP-03-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.; MSG-SUP-03-E2: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Sửa.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Sửa.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H13 – Support Workspace – Không gian hỗ trợ<br>H17 – Tin nhắn người dùng (Specialist)

#### FR-SUP-04 – Phân công, đặt ưu tiên và chuyển ca

1. **Mã/tên:** FR-SUP-04 ↔ UC-SUP-04 – Phân công, đặt ưu tiên và chuyển ca | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Phân bổ ca hợp lý.  
   **Mô tả:** Quản lý phân công ca, đặt mức ưu tiên, chuyển ca cho chuyên viên/chuyên gia khác; mọi chuyển giao ghi nhật ký.
3. **Actor/đối tượng sử dụng:** Quản lý ca | Role: R02 – Support Specialist: Chuyên viên (Phối hợp); Case Manager (Xử lý)
4. **Tiền điều kiện:** Quản lý ca có quyền trong tổ chức; ca đang mở.
5. **Trigger:** Quản lý chọn ca trong hàng đợi. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Ca; người nhận mới; mức ưu tiên; ghi chú chuyển.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SUP-004 | Chuyên viên phụ trách | Text | Có | — | — | Thuộc cùng tổ chức, đã xác minh. |
| F-SUP-003 | Mức ưu tiên | Dropdown | Không | — | — | Cao / Trung bình / Thấp (đã chốt, xem DEC-38). |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | — | — | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-04 tại mục 9.
10. **Business Rules:** BR-SUP-02, BR-SUP-03, BR-SUP-04 | Quyết định: DEC-18, DEC-38
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Ca được phân công; lịch sử chuyển ca.
13. **Trạng thái dữ liệu:** trước: Đang xem; sau: Đang xử lý (chuỗi: Đang xem → Đang xử lý)
14. **Hậu điều kiện:** Ca được phân công.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Ca được phân công."; Thất bại – MSG-SUP-04-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Sửa, Phê duyệt.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX15 – Phân công, ưu tiên và chuyển ca (nhóm Case Manager) (bổ sung)

#### FR-SUP-05 – Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm

1. **Mã/tên:** FR-SUP-05 ↔ UC-SUP-05 – Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Cho chuyên viên đọc đúng phạm vi và xác minh tính toàn vẹn.  
   **Mô tả:** Chuyên viên giải mã trên máy mình, xem gói người dùng chia sẻ, trường đã cam kết, xác minh mã băm; danh sách việc: Đọc gói, Xác minh cam kết, Gửi giải thích, Đóng ca.
3. **Actor/đối tượng sử dụng:** Chuyên viên | Role: R02 – Support Specialist: Chuyên viên (Xử lý); Legal Expert (Xử lý)
4. **Tiền điều kiện:** Grant còn hạn; chuyên viên đã nhận ca.
5. **Trigger:** Chuyên viên mở ca đang phụ trách. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Mã ca; bản mã gói chia sẻ; khóa giải mã của chuyên viên.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SUP-005 | Quyền đọc đến | Date | Có | — | — | Bằng hạn grant; hết hạn thì chỉ còn metadata. |
| F-EVI-012 | Cam kết mã băm theo trường | Hash | Có | — | — | Bản che chỉ tiết lộ trường được chọn. |
| F-SHR-005 | Phạm vi chia sẻ (danh sách trường) | Text | Có | — | — | Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-05 tại mục 9.
10. **Business Rules:** BR-EVI-12, BR-SHR-05, BR-SUP-05
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Hồ sơ ca đã giải mã trong phạm vi grant; danh sách mục cần rà soát.
13. **Trạng thái dữ liệu:** Đang xem (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Ca đã đọc; audit ghi lại.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Ca đã đọc; audit ghi lại."; Thất bại – MSG-SUP-05-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.; MSG-SUP-05-E2: cảnh báo, không dùng mục đó làm căn cứ, ghi nhật ký.
16. **Phân quyền:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H13 – Support Workspace – Không gian hỗ trợ

#### FR-SUP-06 – Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant

1. **Mã/tên:** FR-SUP-06 ↔ UC-SUP-06 – Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Giúp chuyên viên xác định nội dung cần làm rõ.  
   **Mô tả:** Contract Review, Payroll Investigation, Evidence Review chỉ trên dữ liệu được cấp quyền; kết quả chỉ nêu chỗ cần làm rõ, không kết luận vi phạm.
3. **Actor/đối tượng sử dụng:** Chuyên viên | Role: R02 – Support Specialist: Chuyên viên (Xử lý)
4. **Tiền điều kiện:** Đã mở ca; dữ liệu nằm trong phạm vi grant.
5. **Trigger:** Chọn loại rà soát (hợp đồng, lương, chi phí, chứng cứ). *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Dữ liệu hợp đồng, phiếu lương, giờ làm, chứng cứ trong phạm vi grant.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | — | — | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | — | — | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | — | — | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-06 tại mục 9.
10. **Business Rules:** BR-PAY-13, BR-GRD-02, BR-SUP-02
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Ghi chú rà soát; quyết định bước tiếp theo.
13. **Trạng thái dữ liệu:** Đang xử lý (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Nhận xét ca.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Nhận xét ca."; Thất bại – MSG-SUP-06-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.; MSG-SUP-06-E2: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
16. **Phân quyền:** R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H13 – Support Workspace – Không gian hỗ trợ<br>H21 – Hồ sơ kiểm chứng (Specialist)

#### FR-SUP-07 – Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng

1. **Mã/tên:** FR-SUP-07 ↔ UC-SUP-07 – Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Giao tiếp an toàn, dễ hiểu.  
   **Mô tả:** Chuyên viên chọn mẫu (Giải thích chênh lệch giờ làm, Hướng dẫn bổ sung bằng chứng, Hướng dẫn gửi câu hỏi cho nhân sự), soạn, kiểm checklist trước khi gửi (không kết luận vi phạm, đã dẫn nguồn, không nêu dữ liệu ngoài phạm vi, đã xác minh cam kết, ngôn ngữ dễ hiểu, user có thể trả lời) rồi gửi; lịch sử tin nhắn ghi nhật ký.
3. **Actor/đối tượng sử dụng:** Chuyên viên | Role: R02 – Support Specialist: Chuyên viên (Xử lý); Case Manager (Giám sát)
4. **Tiền điều kiện:** Chuyên viên đã rà soát; ca đang Đang xử lý.
5. **Trigger:** Chuyên viên chọn mẫu phản hồi phù hợp. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Nội dung phản hồi; mẫu phản hồi; tệp đính kèm (nếu có); danh sách thông tin cần user bổ sung.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SUP-006 | Nội dung phản hồi/yêu cầu bổ sung | Text | Có | — | — | Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ dễ hiểu. |
| F-SUP-007 | Mẫu phản hồi | Dropdown | Không | — | — | Chọn từ thư viện mẫu đã duyệt. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | — | — | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-07 tại mục 9.
10. **Business Rules:** BR-SUP-02, BR-SUP-06, BR-SUP-07 | Quyết định: DEC-34
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Tin nhắn đã gửi; ca ở trạng thái Chờ người dùng.
13. **Trạng thái dữ liệu:** trước: Đang xử lý; sau: Chờ người dùng (chuỗi: Đang xử lý → Chờ người dùng)
14. **Hậu điều kiện:** Phản hồi đã gửi, có nhật ký.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Phản hồi đã gửi, có nhật ký."; Thất bại – MSG-SUP-07-E1: chặn gửi, nêu mục chưa đạt.; MSG-SUP-07-E2: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Tạo, Gửi/Chia sẻ.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H17 – Tin nhắn người dùng (Specialist)

#### FR-SUP-08 – Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói

1. **Mã/tên:** FR-SUP-08 ↔ UC-SUP-08 – Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Chuẩn hóa căn cứ có thể tái kiểm.  
   **Mô tả:** Chuyên viên xem mệnh đề–nguồn–kết quả (Đạt/Từ chối thiếu nguồn), bộ kiểm độc lập, chuỗi bằng chứng toàn vẹn, gói có thể kiểm chứng; xác minh lại; xuất gói và đóng ca. Không dùng điểm tổng.
3. **Actor/đối tượng sử dụng:** Chuyên viên | Role: R02 – Support Specialist: Chuyên viên (Kiểm tra); Legal Expert (Kiểm tra)
4. **Tiền điều kiện:** Đã rà soát; có kết quả cần chứng minh.
5. **Trigger:** Mở Hồ sơ kiểm chứng của ca. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Các mệnh đề cần xác minh; dữ liệu và quy tắc liên quan trong grant.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | — | — | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| F-EVI-007 | Chữ ký điểm kiểm | Hash | Có | — | — | Ký bằng khóa ký thiết bị. |
| F-SUP-009 | Lý do đóng ca | Text | Có | — | — | Bắt buộc khi đóng. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-08 tại mục 9.
10. **Business Rules:** BR-GRD-02, BR-EVI-07, BR-SUP-09
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Hồ sơ kiểm chứng và gói xuất.
13. **Trạng thái dữ liệu:** Toàn vẹn / Từ chối / Chưa đủ dữ liệu (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Gói kiểm chứng.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Gói kiểm chứng."; Thất bại – MSG-SUP-08-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.; MSG-SUP-08-E2: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
16. **Phân quyền:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Xuất.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H21 – Hồ sơ kiểm chứng (Specialist)

#### FR-SUP-09 – Rà soát lịch chuyển tiếp và phản ví dụ

1. **Mã/tên:** FR-SUP-09 ↔ UC-SUP-09 – Rà soát lịch chuyển tiếp và phản ví dụ | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Giúp chuyên viên kiểm tra các kịch bản RCN.  
   **Mô tả:** Chuyên viên xem kịch bản và kết quả (Không có phương án/Vững/Có điều kiện/Chưa rõ), khoảng ngày khả thi, phản ví dụ nổi bật, và gửi giải thích cho user. Nhãn chỉ đúng trong mô hình.
3. **Actor/đối tượng sử dụng:** Chuyên viên | Role: R02 – Support Specialist: Chuyên viên (Kiểm tra); Legal Expert (Kiểm tra)
4. **Tiền điều kiện:** Có kế hoạch RCN được chia sẻ trong grant.
5. **Trigger:** Chuyên viên mở Rà soát lịch. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Kế hoạch/kịch bản chuyển tiếp user chia sẻ; ngày mốc.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-RCN-008 | Trạng thái kết quả | Dropdown | Có | — | — | Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. |
| F-RCN-009 | Phản ví dụ | Text | Không | — | — | Nêu ràng buộc xung đột; không kết luận pháp lý. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-09 tại mục 9.
10. **Business Rules:** BR-RCN-08, BR-RCN-09
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Phản hồi rà soát lịch gửi user.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Giải thích gửi user.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Giải thích gửi user."; Thất bại – MSG-SUP-09-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Tạo, Gửi/Chia sẻ.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H24 – Rà soát lịch và phản ví dụ

#### FR-SUP-10 – Tra cứu luật theo phạm vi và Kho phản ví dụ

1. **Mã/tên:** FR-SUP-10 ↔ UC-SUP-10 – Tra cứu luật theo phạm vi và Kho phản ví dụ | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Hỗ trợ nghiên cứu pháp lý trong phạm vi chuyên môn.  
   **Mô tả:** Legal Research: tra Law Pack và nguồn; Kho phản ví dụ: danh mục ca tham chiếu.
3. **Actor/đối tượng sử dụng:** Chuyên viên | Role: R02 – Support Specialist: Chuyên viên (Xử lý); Legal Expert (Xử lý)
4. **Tiền điều kiện:** Đã đăng nhập; tổ chức được cấp quyền tra cứu.
5. **Trigger:** Chọn Tra cứu luật. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Câu tra cứu; phạm vi pháp lý; loại nguồn.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-LEG-001 | Câu hỏi tra cứu | Text | Có | — | — | Văn bản tự do; không gửi ra ngoài thiết bị. |
| F-LEG-004 | Nguyên văn và nguồn chính thức | Text | Có | — | — | Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-10 tại mục 9.
10. **Business Rules:** BR-LEG-01, BR-LEG-04 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Kết quả tra cứu kèm phiên bản; ghi chú ca.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kết quả tra cứu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kết quả tra cứu."; Thất bại – MSG-SUP-10-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
16. **Phân quyền:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H13 – Support Workspace – Không gian hỗ trợ

#### FR-SUP-11 – Chuyển ca cho chuyên gia pháp lý và nhận ý kiến

1. **Mã/tên:** FR-SUP-11 ↔ UC-SUP-11 – Chuyển ca cho chuyên gia pháp lý và nhận ý kiến | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Nhiệm vụ cần tư cách hành nghề được xử lý đúng người.  
   **Mô tả:** Chuyên viên chuyển ca; chuyên gia xem gói trong grant, cho ý kiến/xác nhận bản dịch; chuyên viên chuyển tiếp phản hồi cho user.
3. **Actor/đối tượng sử dụng:** Chuyên viên / Chuyên gia | Role: R02 – Support Specialist: Chuyên viên (Khởi tạo); Case Manager (Giám sát); Legal Expert (Xử lý)
4. **Tiền điều kiện:** Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép.
5. **Trigger:** Chuyên viên chọn "Chuyển chuyên gia" và nêu câu hỏi. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Ca; câu hỏi cần ý kiến; hồ sơ trong grant.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SUP-008 | Chuyên gia nhận ca | Text | Không | — | — | Bắt buộc khi chuyển chuyên gia; có tư cách hành nghề đã xác minh. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | — | — | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| F-ADM-006 | Tư cách hành nghề/chứng nhận chuyên viên | File | Không | — | — | Bắt buộc với Legal Expert; file PDF/ảnh. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-11 tại mục 9.
10. **Business Rules:** BR-SUP-02, BR-SUP-08, BR-ADM-06 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Ý kiến chuyên gia gắn với ca.
13. **Trạng thái dữ liệu:** trước: Đang xử lý; sau: Có ý kiến (chuỗi: Đang xử lý → Đã chuyển → Có ý kiến)
14. **Hậu điều kiện:** Ý kiến chuyên gia.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Ý kiến chuyên gia."; Thất bại – MSG-SUP-11-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Sửa.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem, Tạo, Sửa.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX16 – Ý kiến chuyên gia pháp lý (hộp thư chuyển ca và trả lời) (bổ sung)

#### FR-SUP-12 – Đóng/mở lại ca và báo cáo ca

1. **Mã/tên:** FR-SUP-12 ↔ UC-SUP-12 – Đóng/mở lại ca và báo cáo ca | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Kết thúc ca có kiểm soát.  
   **Mô tả:** Đóng ca với lý do; mở lại cần grant còn hạn; báo cáo ca (thời gian xử lý, số yêu cầu bổ sung).
3. **Actor/đối tượng sử dụng:** Chuyên viên / Quản lý | Role: R02 – Support Specialist: Chuyên viên (Xử lý); Case Manager (Phê duyệt)
4. **Tiền điều kiện:** Ca đã xử lý và phản hồi user; checklist đóng ca đạt.
5. **Trigger:** Chuyên viên đề nghị đóng ca với lý do. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Lý do đóng/mở lại; kết quả xử lý.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SUP-009 | Lý do đóng ca | Text | Có | — | — | Bắt buộc khi đóng. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | — | — | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-12 tại mục 9.
10. **Business Rules:** BR-SUP-02, BR-SUP-09 | Quyết định: DEC-41
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Ca đã đóng và báo cáo ca.
13. **Trạng thái dữ liệu:** trước: Đã xong; sau: Đã đóng (chuỗi: Đã xong → Đã đóng)
14. **Hậu điều kiện:** Ca đóng.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Ca đóng."; Thất bại – MSG-SUP-12-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Sửa, Xuất.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Sửa, Phê duyệt, Xuất.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H21 – Hồ sơ kiểm chứng (Specialist)<br>HX18 – Ca đã đóng và mở lại; lịch sử ca (bổ sung)

#### FR-SUP-13 – Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức

1. **Mã/tên:** FR-SUP-13 ↔ UC-SUP-13 – Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Giám sát hiệu quả mà không lộ cá nhân.  
   **Mô tả:** Quản lý xem thống kê tổng hợp, quản lý thư viện mẫu phản hồi và thành viên nhóm (nếu được ủy quyền).
3. **Actor/đối tượng sử dụng:** Quản lý | Role: R02 – Support Specialist: Case Manager (Quản trị)
4. **Tiền điều kiện:** Quản lý được ủy quyền; dữ liệu chỉ ở dạng tổng hợp/metadata.
5. **Trigger:** Chọn loại báo cáo ca. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Kỳ báo cáo; bộ lọc tổ chức/nhóm; mẫu phản hồi; danh sách thành viên.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SUP-007 | Mẫu phản hồi | Dropdown | Không | — | — | Chọn từ thư viện mẫu đã duyệt. |
| F-ADM-003 | Tên tổ chức | Text | Có | — | — | Duy nhất trong danh mục tổ chức. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | — | — | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-13 tại mục 9.
10. **Business Rules:** BR-SUP-02, BR-SUP-07, BR-ADM-03 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Báo cáo tổng hợp; mẫu và nhóm cập nhật.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Báo cáo.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Báo cáo."; Thất bại – MSG-SUP-13-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R02: Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi, Xuất.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H13 – Support Workspace – Không gian hỗ trợ<br>HX19 – Quản lý nhóm tổ chức: thành viên, tải công việc, báo cáo tổng hợp (bổ sung)

#### FR-SUP-14 – Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ

1. **Mã/tên:** FR-SUP-14 ↔ UC-SUP-14 – Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Cho người lao động biết nên liên hệ ai, bằng ngôn ngữ nào và vào giờ nào trước hoặc song song với việc gửi yêu cầu hỗ trợ.  
   **Mô tả:** Người dùng chọn quốc gia (mặc định theo bối cảnh việc làm), ngôn ngữ và loại hỗ trợ. Hệ thống tra danh bạ do Admin quản lý (UC-ADM-07) và hiển thị tổ chức/kênh đã xác minh cùng phạm vi, ngôn ngữ, giờ hoạt động, cách liên hệ. Người dùng có thể mở Rights Agent để chuẩn bị nội dung hoặc chọn Gửi yêu cầu (UC-SUP-01). Hệ thống không tự gửi dữ liệu cá nhân khi tra danh bạ.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Theo dõi); R02 – Support Specialist: Chuyên viên (Theo dõi)
4. **Tiền điều kiện:** Có bối cảnh việc làm hoặc user tự chọn quốc gia.
5. **Trigger:** Người dùng mở Tìm kênh hỗ trợ. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Quốc gia, ngôn ngữ, loại hỗ trợ.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SUP-010 | Quốc gia cần hỗ trợ | Dropdown | Có | — | lấy từ EmploymentContext, user được đổi | Thuộc danh mục quốc gia; mặc định lấy từ EmploymentContext, user được đổi. |
| F-SUP-011 | Ngôn ngữ cần hỗ trợ | Dropdown | Không | — | — | Mã BCP-47 thuộc Language Pack. |
| F-SUP-012 | Loại hỗ trợ | Dropdown | Không | — | — | Danh mục do Admin quản lý (ví dụ tư vấn pháp lý, hỗ trợ khẩn, tiền lương, chỗ ở). |
| F-ADM-011 | Kênh hỗ trợ đã xác minh (danh bạ) | Text | Không | — | — | Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. |
| F-SUP-013 | Thời gian hoạt động của kênh | Text | Không | — | — | Hiển thị theo múi giờ của user; do Admin nhập ở danh bạ. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SUP-14 tại mục 9.
10. **Business Rules:** BR-AUT-03, BR-AUT-04, BR-ADM-11, BR-SUP-10, BR-SUP-11, BR-SUP-12, BR-SUP-13 | Quyết định: DEC-19
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Danh sách kênh/tổ chức hỗ trợ đã xác minh.
13. **Trạng thái dữ liệu:** Không có trạng thái riêng (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Không đổi dữ liệu nghiệp vụ.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Không đổi dữ liệu nghiệp vụ."; Thất bại – MSG-SUP-14-E1: hiển thị Chưa có dữ liệu, không gợi ý kênh chưa xác minh.; MSG-SUP-14-E2: hiển thị cảnh báo, vẫn cho xem.
16. **Phân quyền:** R01: Danh bạ công khai đã xác minh; không gửi dữ liệu cá nhân. Quyền trong UC: Xem.; R02: Danh bạ công khai đã xác minh (để chuyển ca). Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX07 – Tìm kênh hỗ trợ / tổ chức đã xác minh theo quốc gia (bổ sung)

### TWN – Salary Twin

#### FR-TWN-01 – Mô phỏng kịch bản thu nhập – chi phí

1. **Mã/tên:** FR-TWN-01 ↔ UC-TWN-01 – Mô phỏng kịch bản thu nhập – chi phí | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Cho user hiểu tài chính tương lai dưới các giả định.  
   **Mô tả:** Dựng kịch bản cơ sở, -10%, mất làm thêm, tùy chỉnh từ hợp đồng/kỳ đã đối chiếu và giả định user; hiển thị tiền dư, cơ cấu, quy đổi tiền theo tỷ giá do user nhập. Không gán xác suất; nêu giả định, đơn vị tiền, ngày tỷ giá.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có dữ liệu thu nhập và chi phí tối thiểu.
5. **Trigger:** Chọn hoặc tạo kịch bản. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Kịch bản; thu nhập; tỷ giá; giờ làm thêm; khoản gửi về; chi phí.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-TWN-001 | Loại kịch bản | Dropdown | Có | — | — | Cơ sở / −10% / Mất làm thêm / Tùy chỉnh / Thuận lợi / Bất lợi. |
| F-TWN-002 | Thu nhập gộp kỳ | Decimal | Có | — | — | Lấy từ hợp đồng/kỳ đã đối chiếu hoặc user nhập; số thập phân chính xác. |
| F-TWN-003 | Chi phí cố định | Decimal | Có | — | — | ≥ 0. |
| F-TWN-004 | Giờ làm thêm mỗi kỳ | Decimal | Không | — | — | ≥ 0. |
| F-TWN-005 | Tỷ giá quy đổi | Decimal | Có | — | — | > 0; kèm ngày tỷ giá; hiện ví dụ 1 JPY = 170 VND do user/giả định. |
| F-TWN-006 | Ngày tỷ giá | Date | Có | — | — | Bắt buộc để hiển thị kết quả quy đổi. |
| F-TWN-007 | Lãi vay giả định | Decimal | Không | — | — | ≥ 0; nếu thiếu kết quả gắn nhãn ước tính không lãi. |
| F-TWN-008 | Tiền gửi về mỗi kỳ | Decimal | Không | — | — | ≥ 0. |
| F-TWN-009 | Tiền dư dự kiến | Decimal | Không | — | — | Hệ thống tính; chỉ đọc. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-TWN-01 tại mục 9.
10. **Business Rules:** BR-TWN-01, BR-TWN-02, BR-TWN-03, BR-TWN-04, BR-TWN-05, BR-TWN-06, BR-TWN-07, BR-TWN-08, BR-TWN-09 | Quyết định: DEC-20
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Kết quả mô phỏng và giả định kèm theo.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kịch bản lưu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kịch bản lưu."; Thất bại – MSG-TWN-01-E1: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xuất.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H05 – Salary Twin – Mô phỏng

#### FR-TWN-02 – So sánh lời đề nghị việc làm nhiều quốc gia

1. **Mã/tên:** FR-TWN-02 ↔ UC-TWN-02 – So sánh lời đề nghị việc làm nhiều quốc gia | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Hỗ trợ lựa chọn việc làm.  
   **Mô tả:** So sánh các lời đề nghị khi có dữ liệu, kèm điều kiện pháp lý, khả năng đủ tư cách, dữ liệu chưa biết; không gợi ý nước 'an toàn tuyệt đối'.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có ít nhất hai lời đề nghị.
5. **Trigger:** Thêm từng lời đề nghị với quốc gia và điều kiện. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Hai hoặc nhiều lời đề nghị việc làm: quốc gia, lương, chi phí, điều kiện.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-TWN-010 | Quốc gia của lời đề nghị việc làm | Dropdown | Không | — | — | Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết. |
| F-TWN-002 | Thu nhập gộp kỳ | Decimal | Có | — | — | Lấy từ hợp đồng/kỳ đã đối chiếu hoặc user nhập; số thập phân chính xác. |
| F-CON-006 | Đơn vị lương và mức lương | Decimal | Có | — | — | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-TWN-02 tại mục 9.
10. **Business Rules:** BR-CON-06, BR-TWN-02, BR-TWN-10 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Bảng so sánh các lời đề nghị.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** So sánh lưu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "So sánh lưu."; Thất bại – MSG-TWN-02-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX10 – Mô phỏng thu nhập: So sánh lời đề nghị nhiều quốc gia (bổ sung)

### CST – Cost Ledger

#### FR-CST-01 – Ghi nhận và phân loại chi phí di cư

1. **Mã/tên:** FR-CST-01 ↔ UC-CST-01 – Ghi nhận và phân loại chi phí di cư | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Theo dõi tổng chi phí thực tế và chứng từ.  
   **Mô tả:** Thêm khoản chi (phí đào tạo, vé, khám sức khỏe, hồ sơ visa, dịch vụ trung gian...), đơn vị tiền, trạng thái, người chịu phí và biên lai; hiển thị tổng, cơ cấu và quy đổi nhanh.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có hồ sơ và ngữ cảnh việc làm.
5. **Trigger:** Bấm "Thêm khoản". *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Khoản chi: loại, số tiền, tiền tệ, ngày, bên nhận, biên lai.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-CST-001 | Tên khoản chi | Text | Có | 1–200 | — | 1–200 ký tự. |
| F-CST-002 | Nhóm chi phí | Dropdown | Có | — | — | Phí đào tạo / Vé máy bay / Khám sức khỏe / Hồ sơ visa / Phí dịch vụ trung gian / Nhà ở sinh hoạt / Khác. |
| F-CST-003 | Số tiền | Decimal | Có | — | — | > 0; số thập phân chính xác. |
| F-CST-004 | Đơn vị tiền | Dropdown | Có | — | — | ISO 4217; không cộng hai loại tiền khi chưa có tỷ giá. |
| F-CST-005 | Trạng thái khoản chi | Dropdown | Có | — | — | Dự kiến / Đã trả / Hoàn lại. |
| F-CST-006 | Người chịu phí | Dropdown | Có | — | — | Người lao động / Bên sử dụng lao động / Trung gian / Chưa rõ. |
| F-CST-007 | Biên lai/chứng từ | File | Không | — | — | Ảnh/PDF; liên kết Evidence Vault. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-CST-01 tại mục 9.
10. **Business Rules:** BR-CST-01, BR-CST-02, BR-CST-03, BR-CST-04, BR-CST-05, BR-CST-06, BR-CST-07
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Sổ chi phí cập nhật.
13. **Trạng thái dữ liệu:** Dự kiến / Đã trả / Hoàn lại (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Khoản chi lưu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Khoản chi lưu."; Thất bại – MSG-CST-01-E1: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi, Xuất.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H09 – Cost Ledger – Sổ chi phí

#### FR-CST-02 – Đối chiếu khoản phí với hợp đồng và quy tắc hành lang

1. **Mã/tên:** FR-CST-02 ↔ UC-CST-02 – Đối chiếu khoản phí với hợp đồng và quy tắc hành lang | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Phát hiện khoản cần làm rõ.  
   **Mô tả:** Đối chiếu từng khoản với cam kết hợp đồng và quy định xuất phát/nơi làm việc/hành lang khi có quy tắc; thiếu chứng từ → khoảng chi phí kèm giả định; không có quy tắc → 'chưa đủ dữ liệu pháp lý'.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Xử lý)
4. **Tiền điều kiện:** Có khoản chi và Law Pack/hợp đồng liên quan.
5. **Trigger:** Chọn khoản chi cần đối chiếu. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Khoản chi; hợp đồng liên quan; quy tắc về phí.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-CST-008 | Trạng thái đối chiếu quy tắc phí | Dropdown | Có | — | — | Phù hợp / Cần rà soát / Chưa đủ dữ liệu pháp lý. |
| F-CST-007 | Biên lai/chứng từ | File | Không | — | — | Ảnh/PDF; liên kết Evidence Vault. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-CST-02 tại mục 9.
10. **Business Rules:** BR-CST-07, BR-CST-08 | Quyết định: DEC-13
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Kết quả đối chiếu phí và danh sách cần bổ sung.
13. **Trạng thái dữ liệu:** Phù hợp/Cần rà soát/Chưa đủ dữ liệu (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Trạng thái đối chiếu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Trạng thái đối chiếu."; Thất bại – MSG-CST-02-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H09 – Cost Ledger – Sổ chi phí

### DBT – Debt & Family

#### FR-DBT-01 – Quản lý sổ khoản vay và lịch trả nợ

1. **Mã/tên:** FR-DBT-01 ↔ UC-DBT-01 – Quản lý sổ khoản vay và lịch trả nợ | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Theo dõi dư nợ và kỳ trả.  
   **Mô tả:** Nhập khoản vay (dư nợ, lãi, số tiền mỗi kỳ); hệ thống lập lịch trả bằng số học chính xác và hiển thị còn nợ sau từng kỳ.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có hồ sơ.
5. **Trigger:** Thêm khoản vay. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Khoản vay: số gốc, lãi, kỳ hạn, ngày bắt đầu, bên cho vay.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-DBT-001 | Dư nợ gốc | Decimal | Có | — | — | > 0. |
| F-DBT-002 | Lãi suất | Decimal | Không | — | — | ≥ 0; nếu thiếu, ghi chú tính không lãi. |
| F-DBT-003 | Số tiền mỗi kỳ trả | Decimal | Có | — | — | > 0. |
| F-DBT-004 | Số kỳ còn lại | Integer | Có | — | — | ≥ 1; lịch trả nợ được kiểm thử độc lập. |
| F-DBT-005 | Bên cho vay/người thân | Text | Không | ≤ 100 | — | Tối đa 100 ký tự. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-DBT-01 tại mục 9.
10. **Business Rules:** BR-DBT-01, BR-DBT-02, BR-DBT-03, BR-DBT-04, BR-DBT-05
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Lịch trả nợ.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Lịch trả lưu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Lịch trả lưu."; Thất bại – MSG-DBT-01-E1: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi, Xuất.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H10 – Debt & Family – Nợ và gia đình

#### FR-DBT-02 – Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu

1. **Mã/tên:** FR-DBT-02 ↔ UC-DBT-02 – Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Phân bổ tiền gửi về theo mục tiêu.  
   **Mô tả:** Nhập mục tiêu và người nhận; hiển thị tiến độ từng mục và tiền gửi về mỗi kỳ.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Có thông tin thu nhập.
5. **Trigger:** Thêm mục tiêu (gửi về, quỹ dự phòng, tiết kiệm). *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Mục tiêu: tên, số tiền, hạn; người nhận; tỷ lệ phân bổ.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-DBT-006 | Mục tiêu gửi về/tích lũy | Text | Có | — | — | Ví dụ Tiền học cho con; Quỹ khẩn cấp. |
| F-DBT-007 | Số tiền mục tiêu | Decimal | Có | — | — | > 0. |
| F-DBT-008 | Số đã tích lũy | Decimal | Không | — | — | ≥ 0 và ≤ mục tiêu. |
| F-DBT-009 | Người nhận tiền gửi về | Text | Không | ≤ 100 | — | Tối đa 100 ký tự; đối tượng người nhận tiền khác với người được cấp quyền xem (đã chốt, xem DEC-22). |
| F-TWN-008 | Tiền gửi về mỗi kỳ | Decimal | Không | — | — | ≥ 0. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-DBT-02 tại mục 9.
10. **Business Rules:** BR-TWN-08, BR-DBT-06, BR-DBT-07, BR-DBT-08, BR-DBT-09 | Quyết định: DEC-22
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Kế hoạch và tiến độ.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kế hoạch lưu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kế hoạch lưu."; Thất bại – MSG-DBT-02-E1: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H10 – Debt & Family – Nợ và gia đình

#### FR-DBT-03 – Kiểm tra chịu áp lực kế hoạch trả nợ

1. **Mã/tên:** FR-DBT-03 ↔ UC-DBT-03 – Kiểm tra chịu áp lực kế hoạch trả nợ | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Biết kế hoạch còn khả thi khi thu nhập giảm.  
   **Mô tả:** Chạy stress test theo khoảng thu nhập và sự kiện bất lợi; hiển thị tiền dư; không gán xác suất.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Xử lý)
4. **Tiền điều kiện:** Có khoản vay.
5. **Trigger:** Chọn kiểm tra áp lực. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Khoảng thu nhập thấp–cao; kế hoạch trả nợ.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-DBT-013 | Khoảng thu nhập kiểm tra áp lực | Decimal | Không | — | — | Min ≤ Max; không gán xác suất. |
| F-TWN-009 | Tiền dư dự kiến | Decimal | Không | — | — | Hệ thống tính; chỉ đọc. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-DBT-03 tại mục 9.
10. **Business Rules:** BR-TWN-09, BR-DBT-13 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Kết quả chịu áp lực.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kết quả kiểm tra.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kết quả kiểm tra."; Thất bại – MSG-DBT-03-E1: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H10 – Debt & Family – Nợ và gia đình<br>H05 – Salary Twin – Mô phỏng

#### FR-DBT-04 – Mời người thân và cấp quyền xem theo từng mục

1. **Mã/tên:** FR-DBT-04 ↔ UC-DBT-04 – Mời người thân và cấp quyền xem theo từng mục | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Chia sẻ tài chính có giới hạn.  
   **Mô tả:** Mời người thân, chọn mục từng người, đặt hạn (mặc định 14 ngày); hợp đồng, nhật ký, vấn đề pháp lý không chia sẻ mặc định; mã hóa riêng cho người nhận.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo); Người thân (Phối hợp)
4. **Tiền điều kiện:** Có dữ liệu để chia sẻ; user đã có tài khoản.
5. **Trigger:** Bấm "Mời người thân". *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Người thân (tên, cách liên hệ); các mục chia sẻ; thời hạn.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-DBT-010 | Liên hệ mời người thân | Text | Có | — | — | Email/số điện thoại hoặc mã mời; có phương án không phụ thuộc email. |
| F-DBT-011 | Mục tài chính chia sẻ cho người thân | Dropdown | Có | — | tắt) Ảnh phiếu lương, Nhật ký giờ làm | Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương, Nhật ký giờ làm. |
| F-DBT-012 | Thời hạn chia sẻ cho người thân | Date | Có | — | 14 ngày | Mặc định 14 ngày; có thể gia hạn. |
| F-SHR-006 | Trạng thái grant | Dropdown | Có | — | — | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-DBT-04 tại mục 9.
10. **Business Rules:** BR-SHR-06, BR-DBT-10, BR-DBT-11, BR-DBT-12
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Lời mời và grant cho người thân.
13. **Trạng thái dữ liệu:** Đang chia sẻ (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Grant gia đình.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Grant gia đình."; Thất bại – MSG-DBT-04-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R01: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Tạo, Gửi/Chia sẻ.<br>[Người thân] Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H16 – Chia sẻ gia đình

#### FR-DBT-05 – Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập

1. **Mã/tên:** FR-DBT-05 ↔ UC-DBT-05 – Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Kiểm soát quyền người thân.  
   **Mô tả:** Gia hạn/thu hồi từng người; xem nhật ký (xem 'Kết quả kiểm tra lương', chỉ đọc không tải).
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Quản trị); Người thân (Phối hợp)
4. **Tiền điều kiện:** Đã có grant người thân.
5. **Trigger:** Chọn người thân. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Người thân; hành động (gia hạn/thu hồi).
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SHR-006 | Trạng thái grant | Dropdown | Có | — | — | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |
| F-DBT-012 | Thời hạn chia sẻ cho người thân | Date | Có | — | 14 ngày | Mặc định 14 ngày; có thể gia hạn. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-DBT-05 tại mục 9.
10. **Business Rules:** BR-SHR-06, BR-DBT-12
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Grant cập nhật; nhật ký truy cập.
13. **Trạng thái dữ liệu:** trước: Đang chia sẻ; sau: Đã thu hồi (chuỗi: Đang chia sẻ → Đã thu hồi)
14. **Hậu điều kiện:** Quyền cập nhật.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Quyền cập nhật."; Thất bại – MSG-DBT-05-E1: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
16. **Phân quyền:** R01: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Sửa, Xóa/Thu hồi.<br>[Người thân] Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H16 – Chia sẻ gia đình

#### FR-DBT-06 – Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ

1. **Mã/tên:** FR-DBT-06 ↔ UC-DBT-06 – Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Cho người thân xem đúng phạm vi.  
   **Mô tả:** Chấp nhận lời mời qua khóa truy cập; chỉ xem các mục được cấp, chỉ đọc, hết hạn tự đóng.
3. **Actor/đối tượng sử dụng:** Người thân | Role: R01 – User: Người thân (Xử lý)
4. **Tiền điều kiện:** Người thân nhận được lời mời còn hạn.
5. **Trigger:** Nhận lời mời. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Mã mời; thông tin xác thực người thân.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-DBT-011 | Mục tài chính chia sẻ cho người thân | Dropdown | Có | — | tắt) Ảnh phiếu lương, Nhật ký giờ làm | Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương, Nhật ký giờ làm. |
| F-SHR-004 | Hạn truy cập | Date | Có | — | 14 ngày (đã chốt, xem DEC-15) | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-DBT-06 tại mục 9.
10. **Business Rules:** BR-SHR-04, BR-DBT-11 | Quyết định: DEC-15, DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Dữ liệu chỉ đọc.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Xem dữ liệu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Xem dữ liệu."; Thất bại – MSG-DBT-06-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R01: Chỉ đọc các mục được người lao động cấp, còn hạn; không tải về, không chuyển tiếp. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX12 – Màn hình Người thân: chấp nhận lời mời và xem mục được cấp (bổ sung)

### RAD – Wage Radar

#### FR-RAD-01 – Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý)

1. **Mã/tên:** FR-RAD-01 ↔ UC-RAD-01 – Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý) | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Cho user toàn quyền quyết định có đóng góp tín hiệu lương tập thể hay không.  
   **Mô tả:** Wage Radar tắt mặc định. User bật từng loại thông tin được phép đóng góp (mức lương theo giờ, ngành và vùng, số giờ làm thêm, loại hợp đồng, mức thưởng, thời gian làm việc), xem trước gói sẽ gửi (vùng, ngành, lương giờ dạng nhiều, ngưỡng k, ngân sách ε), chọn chế độ A (riêng tư vi phân cục bộ; đang bật) – chế độ B (tổng hợp riêng tư) đang bị chặn cho tới khi có hai bộ tổng hợp độc lập. User có thể thu hồi đồng ý bất kỳ lúc nào (dừng gửi từ kỳ kế tiếp). Lịch sử đồng ý được lưu.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Đã có kết quả đối chiếu hợp lệ.
5. **Trigger:** User mở Ra-đa lương – quyền tham gia. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Lựa chọn đồng ý theo trường, chế độ.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-RAD-001 | Đồng ý tham gia Wage Radar | Boolean | Có | — | tắt | Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào. |
| F-RAD-002 | Chia sẻ mức lương theo giờ (nhiễu) | Boolean | Không | — | — | Làm nhiễu trên máy trước khi gửi. |
| F-RAD-003 | Chia sẻ ngành và vùng | Boolean | Không | — | — | Chỉ mã vùng và ngành, không tên công ty. |
| F-RAD-004 | Chia sẻ số giờ làm thêm | Boolean | Không | — | tắt | Mặc định tắt. |
| F-RAD-005 | Chia sẻ loại hợp đồng | Boolean | Không | — | — | Chỉ nhóm hợp đồng. |
| F-RAD-006 | Chia sẻ mức thưởng | Boolean | Không | — | tắt | Mặc định tắt. |
| F-RAD-007 | Chia sẻ thời gian làm việc | Boolean | Không | — | — | Chỉ khoảng. |
| F-RAD-008 | Chế độ Radar | Dropdown | Có | — | — | A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). |
| F-RAD-009 | Ngưỡng nhóm tối thiểu k | Integer | Có | — | — | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| F-RAD-010 | Ngân sách riêng tư ε | Decimal | Có | — | — | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-RAD-01 tại mục 9.
10. **Business Rules:** BR-RAD-01, BR-RAD-02, BR-RAD-03, BR-RAD-04, BR-RAD-05, BR-RAD-06, BR-RAD-07, BR-RAD-08, BR-RAD-09, BR-RAD-10 | Quyết định: DEC-23
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Cấu hình đồng ý; lịch sử đồng ý.
13. **Trạng thái dữ liệu:** trước: Tắt; sau: Đã thu hồi (chuỗi: Tắt → Bật; Bật → Đã thu hồi)
14. **Hậu điều kiện:** Đồng ý được lưu; mọi gói gửi đều qua UC-RAD-02.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Đồng ý được lưu; mọi gói gửi đều qua UC-RAD-02."; Thất bại – MSG-RAD-01-E1: chặn và giải thích.; MSG-RAD-01-E2: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H11 – Wage Radar – Quyền tham gia

#### FR-RAD-02 – Gửi báo cáo ẩn danh qua Cổng gửi ra

1. **Mã/tên:** FR-RAD-02 ↔ UC-RAD-02 – Gửi báo cáo ẩn danh qua Cổng gửi ra | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Chuyển kết quả cá nhân thành báo cáo đã nhiễu một cách an toàn.  
   **Mô tả:** Theo đồng ý, thiết bị lọc theo schema, áp đáp ứng ngẫu nhiên (chế độ A) và gửi qua kênh không gắn tài khoản khi có thể; mã băm gói ghi vào Nhật ký bằng chứng; không gửi tên, ảnh, hợp đồng.
3. **Actor/đối tượng sử dụng:** Hệ thống (thay mặt User) | Role: R01 – User: Người lao động (Theo dõi)
4. **Tiền điều kiện:** Đồng ý còn hiệu lực; kết quả đủ điều kiện tham gia.
5. **Trigger:** Đến kỳ gửi. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Bản ghi đủ điều kiện (ngành, vùng, khoảng lương đã làm nhiễu); trạng thái đồng ý; ngân sách ε còn lại.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-RAD-001 | Đồng ý tham gia Wage Radar | Boolean | Có | — | tắt | Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào. |
| F-RAD-008 | Chế độ Radar | Dropdown | Có | — | — | A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). |
| F-RAD-010 | Ngân sách riêng tư ε | Decimal | Có | — | — | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |
| F-RAD-012 | Thời hạn lưu báo cáo | Integer | Có | — | — | Ngày; theo chính sách Radar. |
| F-SHR-008 | Kết quả gửi | Dropdown | Có | — | — | Đã gửi / Đã thu hồi / Bạn đã hủy. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-RAD-02 tại mục 9.
10. **Business Rules:** BR-SHR-08, BR-RAD-01, BR-RAD-08, BR-RAD-10, BR-RAD-12
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Báo cáo Radar.
13. **Trạng thái dữ liệu:** Đã gửi (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Báo cáo được Z2 lưu theo thời hạn.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Báo cáo được Z2 lưu theo thời hạn."; Thất bại – MSG-RAD-02-E1: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.; MSG-RAD-02-E2: không gửi.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H11 – Wage Radar – Quyền tham gia<br>H18 – Bảo mật và chia sẻ

#### FR-RAD-03 – Xem tín hiệu tập thể đã qua chính sách công bố

1. **Mã/tên:** FR-RAD-03 ↔ UC-RAD-03 – Xem tín hiệu tập thể đã qua chính sách công bố | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Cung cấp tham chiếu thống kê mà không truy ngược cá nhân.  
   **Mô tả:** Hiển thị khoảng lương giờ theo nhóm (vùng–ngành), cỡ mẫu, ô hiển thị hoặc ẩn dưới ngưỡng k, phân bố tương đối, cách đọc; chỉ là tín hiệu tham khảo, không kết luận về hợp đồng; dữ liệu mô phỏng được gắn nhãn.
3. **Actor/đối tượng sử dụng:** User / Chuyên viên | Role: R01 – User: Người lao động (Theo dõi); R02 – Support Specialist: Chuyên viên (Theo dõi); Case Manager (Theo dõi)
4. **Tiền điều kiện:** Radar có dữ liệu đủ điều kiện.
5. **Trigger:** Mở Ra-đa lương – tín hiệu tập thể. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Bộ lọc nhóm (ngành, vùng, kỳ); phạm vi người xem.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-RAD-011 | Trạng thái ô tổng hợp | Dropdown | Có | — | — | Hiển thị / Ẩn – dưới ngưỡng. |
| F-RAD-009 | Ngưỡng nhóm tối thiểu k | Integer | Có | — | — | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-RAD-03 tại mục 9.
10. **Business Rules:** BR-RAD-09, BR-RAD-11 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Bảng tín hiệu.
13. **Trạng thái dữ liệu:** Hiển thị / Ẩn – dưới ngưỡng (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Không đổi dữ liệu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Không đổi dữ liệu."; Thất bại – MSG-RAD-03-E1: chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem.; R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H12 – Wage Radar – Tín hiệu tập thể<br>HX17 – Ra-đa lương: tín hiệu tập thể đủ điều kiện (chỉ xem) (bổ sung)

#### FR-RAD-04 – Quản trị chính sách Wage Radar

1. **Mã/tên:** FR-RAD-04 ↔ UC-RAD-04 – Quản trị chính sách Wage Radar | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Đặt giới hạn công bố an toàn.  
   **Mô tả:** Đặt ngưỡng k, ngân sách ε, thời hạn lưu, chế độ; không đọc báo cáo thô; thay đổi có audit.
3. **Actor/đối tượng sử dụng:** Security & Audit Admin | Role: R03 – Admin: Admin hệ thống (Theo dõi); Security & Audit (Quản trị); AI Studio (Theo dõi)
4. **Tiền điều kiện:** Được cấp quyền.
5. **Trigger:** Mở chính sách Wage Radar. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Tham số chính sách: ngưỡng k, ngân sách ε, chu kỳ công bố, chế độ A/B.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-RAD-009 | Ngưỡng nhóm tối thiểu k | Integer | Có | — | — | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| F-RAD-010 | Ngân sách riêng tư ε | Decimal | Có | — | — | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |
| F-RAD-012 | Thời hạn lưu báo cáo | Integer | Có | — | — | Ngày; theo chính sách Radar. |
| F-RAD-008 | Chế độ Radar | Dropdown | Có | — | — | A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-RAD-04 tại mục 9.
10. **Business Rules:** BR-RAD-08, BR-RAD-09, BR-RAD-10, BR-RAD-12 | Quyết định: DEC-18, DEC-32
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Chính sách.
13. **Trạng thái dữ liệu:** trước: Nháp; sau: Hiệu lực (chuỗi: Nháp → Hiệu lực)
14. **Hậu điều kiện:** Chính sách mới.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Chính sách mới."; Thất bại – MSG-RAD-04-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Phê duyệt.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX24 – Chính sách Wage Radar: ngưỡng k, ngân sách ε, điều kiện công bố (bổ sung)

#### FR-RAD-05 – Tổng hợp và công bố tín hiệu theo ngưỡng

1. **Mã/tên:** FR-RAD-05 ↔ UC-RAD-05 – Tổng hợp và công bố tín hiệu theo ngưỡng | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Chỉ công bố ô đủ điều kiện.  
   **Mô tả:** Bộ tổng hợp cộng dồn, tính nhiễu, loại ô dưới ngưỡng; theo dõi ngân sách ε.
3. **Actor/đối tượng sử dụng:** Hệ thống | Role: R03 – Admin: Security & Audit (Theo dõi); AI Studio (Theo dõi)
4. **Tiền điều kiện:** Báo cáo đủ.
5. **Trigger:** Nhận báo cáo qua Cổng. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Báo cáo ẩn danh đã làm nhiễu từ thiết bị; chính sách đang hiệu lực.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-RAD-011 | Trạng thái ô tổng hợp | Dropdown | Có | — | — | Hiển thị / Ẩn – dưới ngưỡng. |
| F-RAD-009 | Ngưỡng nhóm tối thiểu k | Integer | Có | — | — | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| F-RAD-010 | Ngân sách riêng tư ε | Decimal | Có | — | — | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-RAD-05 tại mục 9.
10. **Business Rules:** BR-RAD-09, BR-RAD-10, BR-RAD-11 | Quyết định: DEC-42
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Tín hiệu.
13. **Trạng thái dữ liệu:** Hiển thị/Ẩn (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Ô công bố.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Ô công bố."; Thất bại – MSG-RAD-05-E1: dừng công bố.
16. **Phân quyền:** R03: [Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H12 – Wage Radar – Tín hiệu tập thể

### SEC – Bảo mật & Quyền riêng tư (User)

#### FR-SEC-01 – Thiết lập khóa ứng dụng, khóa truy cập và thiết bị

1. **Mã/tên:** FR-SEC-01 ↔ UC-SEC-01 – Thiết lập khóa ứng dụng, khóa truy cập và thiết bị | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Bảo vệ dữ liệu cục bộ.  
   **Mô tả:** Bật khóa ứng dụng, quản lý khóa truy cập (passkey) và thiết bị đã đăng ký; trạng thái 'Dữ liệu ở trên máy – không ký quỹ'.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Đã hoàn tất onboarding; thiết bị hỗ trợ phương thức khóa.
5. **Trigger:** Mở Bảo mật. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Phương thức khóa (mã PIN/sinh trắc); thiết bị cần thêm hoặc gỡ.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SEC-001 | Khóa ứng dụng | Dropdown | Có | — | khi có dữ liệu nhạy cảm | Sinh trắc/PIN/passkey; bật mặc định khi có dữ liệu nhạy cảm. |
| F-SEC-003 | Thiết bị tin cậy | Text | Không | — | — | Danh sách thiết bị; có thể thêm thiết bị dự phòng. |
| F-AUT-013 | Phương thức xác thực | Dropdown | Có | — | — | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SEC-01 tại mục 9.
10. **Business Rules:** BR-AUT-13, BR-SEC-01, BR-SEC-03
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Cài đặt khóa và danh sách thiết bị.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Khóa bật.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Khóa bật."; Thất bại – MSG-SEC-01-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H18 – Bảo mật và chia sẻ<br>HX13 – Cài đặt tài khoản và hồ sơ: ngôn ngữ, múi giờ, thiết bị, đồng bộ (bổ sung)

#### FR-SEC-02 – Tạo, lưu và kiểm tra cụm khôi phục

1. **Mã/tên:** FR-SEC-02 ↔ UC-SEC-02 – Tạo, lưu và kiểm tra cụm khôi phục | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Cho phép khôi phục dữ liệu mã hóa mà không có ký quỹ khóa.  
   **Mô tả:** Hiển thị cụm khôi phục một lần, giải thích rủi ro, nhắc thêm thiết bị dự phòng; ghi lần kiểm tra gần nhất.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo)
4. **Tiền điều kiện:** Đã thiết lập khóa.
5. **Trigger:** Mở Khôi phục. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Không có dữ liệu nhập; user xác nhận đã lưu và nhập thử cụm khôi phục.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SEC-002 | Cụm khôi phục | Text | Có | — | — | Hiển thị một lần; user tự lưu; mất cả thiết bị và cụm thì không khôi phục được (AD-6). |
| F-SEC-003 | Thiết bị tin cậy | Text | Không | — | — | Danh sách thiết bị; có thể thêm thiết bị dự phòng. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SEC-02 tại mục 9.
10. **Business Rules:** BR-SEC-02, BR-SEC-03
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Trạng thái khôi phục (Chưa lưu/Đã ghi/Đã kiểm tra).
13. **Trạng thái dữ liệu:** trước: Chưa lưu; sau: Đã ghi (chuỗi: Chưa lưu → Đã ghi)
14. **Hậu điều kiện:** Cụm khôi phục đã ghi.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Cụm khôi phục đã ghi."; Thất bại – MSG-SEC-02-E1: không thể khôi phục dữ liệu (theo thiết kế riêng tư).
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H18 – Bảo mật và chia sẻ

#### FR-SEC-03 – Quản lý quyền riêng tư và đồng ý

1. **Mã/tên:** FR-SEC-03 ↔ UC-SEC-03 – Quản lý quyền riêng tư và đồng ý | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Điều chỉnh các đồng ý.  
   **Mô tả:** Bật/tắt Ra-đa, chia sẻ cho chuyên viên, báo cáo ẩn danh để cải thiện.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Quản trị)
4. **Tiền điều kiện:** Đã có hồ sơ.
5. **Trigger:** Mở Quyền riêng tư. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Lựa chọn cho từng loại chia sẻ: Wage Radar, tự động chụp, thông báo, chia sẻ gia đình.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SEC-004 | Cài đặt Radar | Boolean | Có | — | — | Đồng bộ với đồng ý Radar. |
| F-SEC-005 | Cho phép chia sẻ cho chuyên viên | Boolean | Có | — | — | Bật/tắt chung; mỗi lần chia sẻ vẫn cần xác nhận. |
| F-SEC-006 | Gửi báo cáo ẩn danh để cải thiện | Boolean | Có | — | tắt | Mặc định tắt; nội dung dữ liệu chưa được mô tả trong báo cáo (đã chốt, xem DEC-25). |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SEC-03 tại mục 9.
10. **Business Rules:** BR-SEC-04, BR-SEC-05, BR-SEC-06 | Quyết định: DEC-25, DEC-30
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Cài đặt đồng ý và lịch sử.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Cài đặt lưu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Cài đặt lưu."; Thất bại – MSG-SEC-03-E1: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Sửa.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H18 – Bảo mật và chia sẻ<br>HX13 – Cài đặt tài khoản và hồ sơ: ngôn ngữ, múi giờ, thiết bị, đồng bộ (bổ sung)

#### FR-SEC-04 – Xuất toàn bộ dữ liệu và xóa dữ liệu

1. **Mã/tên:** FR-SEC-04 ↔ UC-SEC-04 – Xuất toàn bộ dữ liệu và xóa dữ liệu | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Quyền kiểm soát dữ liệu.  
   **Mô tả:** Xuất toàn bộ hoặc theo module; xóa dữ liệu cục bộ ngay, dữ liệu tại Z2 xóa theo chính sách lưu.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Quản trị)
4. **Tiền điều kiện:** Xác thực lại.
5. **Trigger:** Chọn Xuất hoặc Xóa dữ liệu. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Phạm vi xuất/xóa; xác thực lại.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-SEC-007 | Phạm vi xuất dữ liệu | Dropdown | Có | — | — | Toàn bộ / Theo module. |
| F-SEC-008 | Xác nhận xóa dữ liệu | Boolean | Có | — | — | Xóa cục bộ ngay; bản ở Z2 xóa theo chính sách lưu. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-SEC-04 tại mục 9.
10. **Business Rules:** BR-SEC-07, BR-SEC-08 | Quyết định: DEC-26
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Tệp xuất hoặc xác nhận đã xóa.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Dữ liệu xuất/xóa.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Dữ liệu xuất/xóa."; Thất bại – MSG-SEC-04-E1: yêu cầu xác thực lại (MFA chống phishing).; MSG-SEC-04-E2: chỉ xóa nội dung, giữ mã băm (đã chốt, xem DEC-26).
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xóa/Thu hồi, Xuất.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H18 – Bảo mật và chia sẻ

### ERR – Employment Rights Reconstruction (nâng cấp)

#### FR-ERR-01 – Dựng lại quyền lợi (Rights Reconstruction)

1. **Mã/tên:** FR-ERR-01 ↔ UC-ERR-01 – Dựng lại quyền lợi (Rights Reconstruction) | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Tách chênh lệch quan sát khỏi khoảng quyền lợi và nêu rõ giả thuyết.  
   **Mô tả:** Đồ thị sự kiện–luật–hợp đồng–phiếu lương–chứng từ; ERR sinh các giả thuyết đã kiểm duyệt, loại giả thuyết bất khả, trả khoảng quyền lợi theo từng giả thuyết (không phải xác suất), nêu điều thu hẹp khoảng và dữ kiện thiếu.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Xử lý); R02 – Support Specialist: Chuyên viên (Kiểm tra)
4. **Tiền điều kiện:** Có kết quả đối chiếu.
5. **Trigger:** Mở Dựng lại quyền lợi. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Snapshot hồ sơ (hợp đồng, giờ, phiếu lương, chứng cứ); Law Pack hiệu lực.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-ERR-001 | Đơn vị quyền lợi mô phỏng (CU) | Decimal | Không | — | — | Chỉ là đơn vị mô phỏng trong minh họa; không quy đổi tiền khi chưa xác định. |
| F-ERR-002 | Cận dưới khoảng quyền lợi | Decimal | Không | — | — | Theo giả thuyết và miền đã mô hình hóa; không phải khoảng tin cậy xác suất. |
| F-ERR-003 | Cận trên khoảng quyền lợi | Decimal | Không | — | — | ≥ cận dưới. |
| F-ERR-004 | Mã giả thuyết | Text | Có | — | — | Chọn từ danh mục giả thuyết đã kiểm duyệt. |
| F-ERR-005 | Trạng thái giả thuyết | Dropdown | Có | — | — | Khả thi / Bị loại / Chưa đủ dữ liệu. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-ERR-01 tại mục 9.
10. **Business Rules:** BR-ERR-01, BR-ERR-02, BR-ERR-03, BR-ERR-04, BR-ERR-05 | Quyết định: DEC-27
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Khoảng quyền lợi.
13. **Trạng thái dữ liệu:** Khả thi/Bị loại (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kết quả lưu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kết quả lưu."; Thất bại – MSG-ERR-01-E1: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.; MSG-ERR-01-E2: 'chưa xác định'.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Xuất.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H19 – Dựng lại quyền lợi (ERR)

#### FR-ERR-02 – Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau

1. **Mã/tên:** FR-ERR-02 ↔ UC-ERR-02 – Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Giảm bất định bằng ít việc nhất.  
   **Mô tả:** Hệ thống đề xuất việc nên làm xếp theo mức hữu ích; user làm hoặc bỏ qua; mỗi bằng chứng mới tính lại khoảng và ghi nhật ký. Không tự thu thập: tùy chọn tự chụp/đọc tin nhắn mặc định tắt.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Xử lý)
4. **Tiền điều kiện:** Có kết quả ERR.
5. **Trigger:** Xem đề xuất bằng chứng tiếp theo. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Quyết định user.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-ERR-006 | Câu hỏi/bằng chứng đề xuất | Text | Có | — | — | Phải có lý do, dữ liệu cần bổ sung, kịch bản có thể loại trừ và lựa chọn bỏ qua. |
| F-ERR-007 | Mức hữu ích | Dropdown | Có | — | — | Cao / Vừa / Thấp (xếp hạng theo mức thu hẹp khoảng, không dùng điểm tổng). |
| F-ERR-008 | Mức nỗ lực | Dropdown | Có | — | — | Thấp / Vừa / Cao. |
| F-ERR-009 | Quyết định của người dùng | Dropdown | Có | — | — | Làm / Bỏ qua. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-ERR-02 tại mục 9.
10. **Business Rules:** BR-ERR-06, BR-ERR-07, BR-ERR-08, BR-ERR-09 | Quyết định: DEC-28
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Trước/sau.
13. **Trạng thái dữ liệu:** Làm/Bỏ qua (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Khoảng cập nhật.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Khoảng cập nhật."; Thất bại – MSG-ERR-02-E1: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Sửa.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H20 – Bằng chứng chủ động

### RCN – Rights Continuity Navigator (nâng cấp)

#### FR-RCN-01 – Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)

1. **Mã/tên:** FR-RCN-01 ↔ UC-RCN-01 – Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator) | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Kiểm tra kế hoạch có thỏa mọi ràng buộc thời hạn/tư cách/hợp đồng.  
   **Mô tả:** User chọn mục tiêu và nhập mốc; RCN biên dịch ràng buộc thời gian (STN) và tìm kiếm giới hạn; trả kết quả một trong năm trạng thái.
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Khởi tạo); R02 – Support Specialist: Chuyên viên (Kiểm tra)
4. **Tiền điều kiện:** Có bối cảnh và quy tắc.
5. **Trigger:** Chọn mục tiêu. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Mục tiêu chuyển tiếp; ngày thông báo; mốc hợp đồng/giấy phép; nhóm áp dụng.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-RCN-001 | Mục tiêu chuyển tiếp | Dropdown | Có | — | — | Chuyển việc / Kết thúc hợp đồng / Gia hạn / Trở về. |
| F-RCN-002 | Chân trời tính (ngày) | Integer | Có | — | — | > 0; hữu hạn. |
| F-RCN-003 | Ngày thông báo (mốc 0) | Date | Có | — | — | Mốc tham chiếu của các khoảng thời hạn. |
| F-RCN-004 | Ngày mục tiêu | Integer | Không | — | — | Trong chân trời; ví dụ 20. |
| F-RCN-005 | Hạn cuối | Integer | Không | — | — | Trong chân trời; ví dụ 30. |
| F-RCN-006 | Ngày giấy phép có thể làm | Text | Không | — | — | Danh sách ngày (ví dụ 12, 18, 24); chưa rõ nguồn (đã chốt, xem DEC-39). |
| F-RCN-007 | Nhóm áp dụng (A/B) | Dropdown | Không | — | — | Nếu chưa biết nhóm trả 'Chưa rõ'; không giả định. |
| F-RCN-008 | Trạng thái kết quả | Dropdown | Có | — | — | Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-RCN-01 tại mục 9.
10. **Business Rules:** BR-RCN-01, BR-RCN-02, BR-RCN-03, BR-RCN-04, BR-RCN-05, BR-RCN-06, BR-RCN-07, BR-RCN-08 | Quyết định: DEC-18, DEC-39
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Kịch bản.
13. **Trạng thái dữ liệu:** Vững / Có điều kiện / Bị loại / Không khả thi / Chưa xác định (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kế hoạch lưu.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kế hoạch lưu."; Thất bại – MSG-RCN-01-E1: trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.; MSG-RCN-01-E2: trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Tạo, Xuất.; R02: Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H23 – Hoa tiêu quyền lợi (RCN)

#### FR-RCN-02 – Xem lịch thử, phản ví dụ và việc cần làm

1. **Mã/tên:** FR-RCN-02 ↔ UC-RCN-02 – Xem lịch thử, phản ví dụ và việc cần làm | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Giúp chuẩn bị theo mốc.  
   **Mô tả:** Hiển thị lịch ứng viên, nhánh không đạt, phản ví dụ, 'Bạn có thể làm gì' (chọn ngày, hỏi chuyên viên, theo dõi hạn, chuẩn bị giấy tờ).
3. **Actor/đối tượng sử dụng:** Người lao động | Role: R01 – User: Người lao động (Theo dõi)
4. **Tiền điều kiện:** Có kết quả.
5. **Trigger:** Mở kết quả. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Kịch bản đã lập; ngày cần nhắc.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-RCN-009 | Phản ví dụ | Text | Không | — | — | Nêu ràng buộc xung đột; không kết luận pháp lý. |
| F-RCN-008 | Trạng thái kết quả | Dropdown | Có | — | — | Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-RCN-02 tại mục 9.
10. **Business Rules:** BR-RCN-08, BR-RCN-09
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Danh sách việc.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Nhắc hạn.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Nhắc hạn."; Thất bại – MSG-RCN-02-E1: kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
16. **Phân quyền:** R01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. Quyền trong UC: Xem, Gửi/Chia sẻ.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H23 – Hoa tiêu quyền lợi (RCN)

### KNW – Knowledge Admin & Law Pack Studio

#### FR-KNW-01 – Quản lý nguồn luật và dữ liệu Global

1. **Mã/tên:** FR-KNW-01 ↔ UC-KNW-01 – Quản lý nguồn luật và dữ liệu Global | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Cung cấp danh mục nền cho Law Pack.  
   **Mô tả:** Quản lý nguồn luật, quốc gia, khu vực, thẩm quyền, hành lang di cư, ngôn ngữ, tiền tệ, phạm vi hỗ trợ, ma trận độ phủ OCR.
3. **Actor/đối tượng sử dụng:** Knowledge Editor | Role: R03 – Admin: Knowledge Editor (Xử lý); Knowledge Reviewer (Theo dõi)
4. **Tiền điều kiện:** Editor có quyền tri thức; danh mục thẩm quyền đã khai báo.
5. **Trigger:** Chọn danh mục nguồn. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Thông tin nguồn: tên, loại, thẩm quyền, URL/tệp, phạm vi.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-KNW-001 | Mã nguồn luật | Text | Có | — | — | Duy nhất; có đường dẫn nguồn chính thức. |
| F-KNW-002 | Mã thẩm quyền (quốc gia/vùng/hành lang) | Text | Có | — | — | Thuộc danh mục Global. |
| F-KNW-003 | Loại gói | Dropdown | Có | — | — | Country / Regional / Migration Corridor / Industry / International Standards / Language. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-KNW-01 tại mục 9.
10. **Business Rules:** BR-KNW-01, BR-KNW-02, BR-KNW-03 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Danh mục.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Danh mục cập nhật.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Danh mục cập nhật."; Thất bại – MSG-KNW-01-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R03: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX23 – Nguồn luật, quốc gia và hành lang di cư (bổ sung)

#### FR-KNW-02 – Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian)

1. **Mã/tên:** FR-KNW-02 ↔ UC-KNW-02 – Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian) | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Biến luật thành quy tắc có phiên bản.  
   **Mô tả:** Soạn quy tắc bằng Rule DSL (ví dụ KHAU_TRU_01), đặt ngày hiệu lực và ngày ghi nhận; tạo phiên bản (ví dụ 2026.12-rc1); xem thứ tự ưu tiên.
3. **Actor/đối tượng sử dụng:** Knowledge Editor | Role: R03 – Admin: Knowledge Editor (Xử lý)
4. **Tiền điều kiện:** Có nguồn luật.
5. **Trigger:** Tạo phiên bản Law Pack mới. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Quy tắc.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-KNW-004 | Mã quy tắc | Text | Có | — | — | Dạng KHAU_TRU_01; duy nhất trong gói. |
| F-KNW-005 | Nội dung quy tắc (Rule DSL) | Text | Có | — | — | Chỉ dùng toán tử chung của DSL; không nhúng mã tùy ý. |
| F-KNW-007 | Ngày hiệu lực quy tắc | Date | Có | — | — | Trục thời gian hiệu lực. |
| F-KNW-008 | Ngày ghi nhận vào hệ thống | Date | Có | — | — | Trục thời gian ghi nhận; hai chiều thời gian. |
| F-KNW-009 | Phiên bản Law Pack | Text | Có | — | — | Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản. |
| F-KNW-011 | Thứ tự ưu tiên áp dụng | Text | Có | — | — | Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-KNW-02 tại mục 9.
10. **Business Rules:** BR-KNW-04, BR-KNW-05, BR-KNW-07, BR-KNW-08, BR-KNW-09, BR-KNW-11
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Phiên bản.
13. **Trạng thái dữ liệu:** Soạn (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Bản nháp.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Bản nháp."; Thất bại – MSG-KNW-02-E1: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R03: Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem, Tạo, Sửa.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H14 – Knowledge Admin – Quản trị tri thức

#### FR-KNW-03 – Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt

1. **Mã/tên:** FR-KNW-03 ↔ UC-KNW-03 – Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Bảo đảm quy tắc đúng.  
   **Mô tả:** Kiểm tra cú pháp, ví dụ, hồi quy; kết quả 'Kiểm tra: đạt'.
3. **Actor/đối tượng sử dụng:** Knowledge Editor | Role: R03 – Admin: Knowledge Editor (Kiểm tra); AI Studio (Phối hợp)
4. **Tiền điều kiện:** Có bản nháp.
5. **Trigger:** Chạy kiểm tra cú pháp và xung đột. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Bản nháp.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-KNW-006 | Trạng thái quy tắc | Dropdown | Có | — | — | Đã duyệt / Chờ duyệt / Chưa có quy tắc / Mới / Sửa. |
| F-KNW-009 | Phiên bản Law Pack | Text | Có | — | — | Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-KNW-03 tại mục 9.
10. **Business Rules:** BR-KNW-06, BR-KNW-09
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Kết quả kiểm tra.
13. **Trạng thái dữ liệu:** Đạt (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Sẵn sàng duyệt.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Sẵn sàng duyệt."; Thất bại – MSG-KNW-03-E1: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R03: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H14 – Knowledge Admin – Quản trị tri thức

#### FR-KNW-04 – Rà soát và phê duyệt/trả lại (hai người duyệt)

1. **Mã/tên:** FR-KNW-04 ↔ UC-KNW-04 – Rà soát và phê duyệt/trả lại (hai người duyệt) | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Kiểm soát chất lượng.  
   **Mô tả:** Hai reviewer độc lập xem thay đổi, tác động, duyệt hoặc trả lại với lý do; không tự duyệt.
3. **Actor/đối tượng sử dụng:** Knowledge Reviewer | Role: R03 – Admin: Knowledge Editor (Phối hợp); Knowledge Reviewer (Phê duyệt); Knowledge Publisher (Theo dõi)
4. **Tiền điều kiện:** Đã gửi duyệt.
5. **Trigger:** Reviewer mở bản chờ duyệt. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Bản gửi duyệt; kết quả test; báo cáo tác động.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-KNW-012 | Quyết định rà soát | Dropdown | Có | — | — | Duyệt / Trả lại; reviewer khác editor. |
| F-KNW-013 | Lý do trả lại | Text | Có | — | — | Bắt buộc khi trả lại. |
| F-KNW-010 | Trạng thái phiên bản | Dropdown | Có | — | — | Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-KNW-04 tại mục 9.
10. **Business Rules:** BR-KNW-10, BR-KNW-12, BR-KNW-13
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Quyết định.
13. **Trạng thái dữ liệu:** trước: Chờ duyệt; sau: Đã duyệt (chuỗi: Chờ duyệt → Đã duyệt)
14. **Hậu điều kiện:** Đủ hai duyệt.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Đủ hai duyệt."; Thất bại – MSG-KNW-04-E1: yêu cầu xác thực lại (MFA chống phishing).; MSG-KNW-04-E2: chặn.
16. **Phân quyền:** R03: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem, Phê duyệt.<br>[Knowledge Publisher] Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H14 – Knowledge Admin – Quản trị tri thức<br>H22 – Tác động pháp lý (Admin)

#### FR-KNW-05 – Ký và phát hành Law Pack

1. **Mã/tên:** FR-KNW-05 ↔ UC-KNW-05 – Ký và phát hành Law Pack | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Phân phối tri thức an toàn.  
   **Mô tả:** Publisher ký bằng chữ ký ngưỡng, kiểm hạn metadata, phát hành; có thể thu hồi/lùi phiên bản.
3. **Actor/đối tượng sử dụng:** Knowledge Publisher | Role: R03 – Admin: Knowledge Publisher (Phê duyệt)
4. **Tiền điều kiện:** Đủ duyệt.
5. **Trigger:** Publisher chọn bản đã duyệt. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Bản đã duyệt; khóa ký; hạn metadata.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-KNW-014 | Chữ ký phát hành | Hash | Có | — | — | Chữ ký ngưỡng; kiểm hạn metadata. |
| F-KNW-010 | Trạng thái phiên bản | Dropdown | Có | — | — | Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. |
| F-AUD-007 | Hạn khóa/metadata | Date | Có | — | — | Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-KNW-05 tại mục 9.
10. **Business Rules:** BR-KNW-10, BR-KNW-14, BR-AUD-07 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Law Pack.
13. **Trạng thái dữ liệu:** trước: Đã duyệt; sau: Đang áp dụng (chuỗi: Đã duyệt → Đang áp dụng)
14. **Hậu điều kiện:** Phiên bản mới.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Phiên bản mới."; Thất bại – MSG-KNW-05-E1: yêu cầu xác thực lại (MFA chống phishing).; MSG-KNW-05-E2: chặn.
16. **Phân quyền:** R03: Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. Quyền trong UC: Xem, Tạo, Phê duyệt.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H14 – Knowledge Admin – Quản trị tri thức

### IMP – Legal Impact Lab

#### FR-IMP-01 – So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp

1. **Mã/tên:** FR-IMP-01 ↔ UC-IMP-01 – So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Biết tác động của thay đổi quy tắc.  
   **Mô tả:** Chạy lại 12 hồ sơ mẫu tổng hợp; hiển thị quy tắc thay đổi, chuyển nhãn, phân bố nhãn trước/sau; không truy cập đồ thị cá nhân.
3. **Actor/đối tượng sử dụng:** Knowledge Editor | Role: R03 – Admin: Knowledge Editor (Xử lý); Knowledge Reviewer (Kiểm tra); AI Studio (Phối hợp)
4. **Tiền điều kiện:** Có hai phiên bản.
5. **Trigger:** Chọn hai phiên bản cần so sánh. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Phiên bản.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-IMP-001 | Phiên bản so sánh (từ) | Text | Có | — | — | Tồn tại trong lịch sử Law Pack. |
| F-IMP-002 | Phiên bản so sánh (đến) | Text | Có | — | — | Khác phiên bản từ. |
| F-IMP-003 | Bộ hồ sơ mẫu tổng hợp | Text | Có | — | — | Chỉ dữ liệu tổng hợp (SYNTHETIC DATA). |
| F-IMP-004 | Chuyển nhãn trước → sau | Text | Có | — | — | Ví dụ Phù hợp → Cần hỏi lại. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-IMP-01 tại mục 9.
10. **Business Rules:** BR-IMP-01, BR-IMP-02, BR-IMP-03, BR-IMP-04
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Báo cáo tác động.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kết quả.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kết quả."; Thất bại – MSG-IMP-01-E1: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R03: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem, Xuất.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H22 – Tác động pháp lý (Admin)

#### FR-IMP-02 – Xem phản ví dụ và quyết định phát hành

1. **Mã/tên:** FR-IMP-02 ↔ UC-IMP-02 – Xem phản ví dụ và quyết định phát hành | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Ra quyết định dựa trên tác động.  
   **Mô tả:** Xem phản ví dụ (hồ sơ M-07), gửi duyệt hoặc giữ bản hiện tại; cần người duyệt đã xem tác động.
3. **Actor/đối tượng sử dụng:** Knowledge Editor/Reviewer | Role: R03 – Admin: Knowledge Editor (Xử lý); Knowledge Reviewer (Phê duyệt)
4. **Tiền điều kiện:** Có kết quả.
5. **Trigger:** Xem phản ví dụ sinh ra. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Kết quả.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-IMP-005 | Phản ví dụ được tạo | Text | Không | — | — | Hồ sơ mẫu có nhãn đổi; cần chuyên viên rà soát. |
| F-IMP-006 | Quyết định phát hành | Dropdown | Có | — | — | Gửi duyệt / Giữ bản hiện tại. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-IMP-02 tại mục 9.
10. **Business Rules:** BR-IMP-05, BR-IMP-06
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Quyết định phát hành.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Quyết định.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Quyết định."; Thất bại – MSG-IMP-02-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R03: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. Quyền trong UC: Xem, Phê duyệt.<br>[Knowledge Reviewer] Dữ liệu tri thức (Z3); không duyệt bản do mình soạn. Quyền trong UC: Xem, Phê duyệt.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H22 – Tác động pháp lý (Admin)

### AIS – Intelligence Studio – Giám sát AI

#### FR-AIS-01 – Giám sát chất lượng AI và GuardProof

1. **Mã/tên:** FR-AIS-01 ↔ UC-AIS-01 – Giám sát chất lượng AI và GuardProof | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Theo dõi chất lượng bằng số liệu tổng hợp.  
   **Mô tả:** Hiển thị tỷ lệ từ chối khi thiếu nguồn, bộ kiểm độc lập, mô hình đang dùng, xu hướng đánh giá, cảnh báo; không có dữ liệu cá nhân.
3. **Actor/đối tượng sử dụng:** AI Studio Admin | Role: R03 – Admin: AI Studio (Theo dõi)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Mở Giám sát AI. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** —
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AIS-005 | Chỉ số đánh giá | Text | Có | — | — | Tổng hợp; không chứa dữ liệu cá nhân. |
| F-AIS-006 | Cờ dữ liệu tổng hợp | Boolean | Có | — | — | Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AIS-01 tại mục 9.
10. **Business Rules:** BR-AIS-05, BR-AIS-06
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Dashboard.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Báo cáo.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Báo cáo."; Thất bại – MSG-AIS-01-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R03: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem, Xuất.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H15 – Giám sát AI

#### FR-AIS-02 – Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ

1. **Mã/tên:** FR-AIS-02 ↔ UC-AIS-02 – Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ | **Mức độ:** Đã có | **Căn cứ:** Có căn cứ tài liệu
2. **Mục đích:** Kiểm soát việc dùng LLM.  
   **Mô tả:** Đăng ký, gỡ, đánh giá mô hình; quy định LLM chỉ được diễn đạt/trích xuất; không quyết định nhãn pháp lý; ghim phiên bản, kiểm mã băm.
3. **Actor/đối tượng sử dụng:** AI Studio Admin | Role: R03 – Admin: AI Studio (Quản trị)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Chọn mô hình. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Mô hình.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AIS-001 | Mã mô hình | Text | Có | — | — | Duy nhất; ghim phiên bản; kiểm mã băm. |
| F-AIS-002 | Nhiệm vụ mô hình | Dropdown | Có | — | — | Trích xuất điều khoản / Diễn đạt / Trả lời... |
| F-AIS-003 | Trạng thái mô hình | Dropdown | Có | — | — | Đang dùng / Chờ đánh giá / Đã gỡ. |
| F-AIS-004 | Quyền vai trò mô hình ngôn ngữ | Dropdown | Có | — | — | Cho phép / Không (Diễn đạt lại, Trích xuất = Cho phép; Quyết định nhãn pháp lý, Tự bổ sung dữ kiện thiếu = Không). |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AIS-02 tại mục 9.
10. **Business Rules:** BR-AIS-01, BR-AIS-02, BR-AIS-03, BR-AIS-04
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Danh mục mô hình.
13. **Trạng thái dữ liệu:** trước: Chờ đánh giá; sau: Đang dùng (chuỗi: Chờ đánh giá → Đang dùng)
14. **Hậu điều kiện:** Mô hình cập nhật.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Mô hình cập nhật."; Thất bại – MSG-AIS-02-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R03: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H15 – Giám sát AI

#### FR-AIS-03 – Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp

1. **Mã/tên:** FR-AIS-03 ↔ UC-AIS-03 – Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Kiểm thử an toàn.  
   **Mô tả:** Chạy bộ fixture, xem GuardProof trace, rule trace, mô phỏng Radar; mọi màn hiển thị SYNTHETIC DATA.
3. **Actor/đối tượng sử dụng:** AI Studio Admin | Role: R03 – Admin: AI Studio (Xử lý)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Chọn bộ test và mô hình. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Fixture.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AIS-005 | Chỉ số đánh giá | Text | Có | — | — | Tổng hợp; không chứa dữ liệu cá nhân. |
| F-AIS-006 | Cờ dữ liệu tổng hợp | Boolean | Có | — | — | Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AIS-03 tại mục 9.
10. **Business Rules:** BR-AIS-05, BR-AIS-06 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Báo cáo benchmark.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Kết quả.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Kết quả."; Thất bại – MSG-AIS-03-E1: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R03: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem, Tạo, Xuất.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** H15 – Giám sát AI

### ADM – Quản trị hệ thống & Tổ chức

#### FR-ADM-01 – Xem dashboard hệ thống và giám sát vận hành

1. **Mã/tên:** FR-ADM-01 ↔ UC-ADM-01 – Xem dashboard hệ thống và giám sát vận hành | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Nắm tình trạng hệ thống.  
   **Mô tả:** Dashboard hệ thống, vùng dữ liệu, hàng đợi, cảnh báo sự cố; xử lý sự cố vận hành.
3. **Actor/đối tượng sử dụng:** Admin Hệ thống | Role: R03 – Admin: Admin hệ thống (Theo dõi); Security & Audit (Theo dõi); AI Studio (Theo dõi)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Mở dashboard vận hành. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** —
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-ADM-002 | Trạng thái tài khoản | Dropdown | Có | — | — | Hoạt động / Khóa / Chờ xác minh. |
| F-AUD-008 | Mã sự cố | Text | Có | — | — | Duy nhất. |
| F-AUD-009 | Mức độ sự cố | Dropdown | Có | — | — | Cao/Trung bình/Thấp. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-ADM-01 tại mục 9.
10. **Business Rules:** BR-ADM-02, BR-AUD-08, BR-AUD-09 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Dashboard vận hành (không chứa nội dung hồ sơ cá nhân).
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Sự cố xử lý.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Sự cố xử lý."; Thất bại – MSG-ADM-01-E1: hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
16. **Phân quyền:** R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Sửa.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem.<br>[AI Studio] Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H15 – Giám sát AI

#### FR-ADM-02 – Quản lý tài khoản người dùng và tổ chức

1. **Mã/tên:** FR-ADM-02 ↔ UC-ADM-02 – Quản lý tài khoản người dùng và tổ chức | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Duy trì danh mục.  
   **Mô tả:** Tạo/khóa/mở khóa tài khoản và tổ chức, quản lý membership; không đọc nội dung hồ sơ.
3. **Actor/đối tượng sử dụng:** Admin Hệ thống | Role: R02 – Support Specialist: Case Manager (Phối hợp); R03 – Admin: Admin hệ thống (Quản trị)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Chọn tài khoản hoặc tổ chức. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Tài khoản.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-ADM-001 | Mã tài khoản | UUID | Có | — | — | Duy nhất. |
| F-ADM-002 | Trạng thái tài khoản | Dropdown | Có | — | — | Hoạt động / Khóa / Chờ xác minh. |
| F-ADM-003 | Tên tổ chức | Text | Có | — | — | Duy nhất trong danh mục tổ chức. |
| F-ADM-004 | Loại tổ chức | Dropdown | Có | — | — | NGO / Công đoàn độc lập / Trung tâm hỗ trợ pháp lý / Khác. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-ADM-02 tại mục 9.
10. **Business Rules:** BR-ADM-01, BR-ADM-02, BR-ADM-03, BR-ADM-04 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Tài khoản.
13. **Trạng thái dữ liệu:** Hoạt động/Khóa (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Danh mục cập nhật.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Danh mục cập nhật."; Thất bại – MSG-ADM-02-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R02: Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem.; R03: Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX21 – Người dùng, tổ chức và xác minh chuyên viên (bổ sung)

#### FR-ADM-03 – Đăng ký tổ chức và xác minh chuyên viên

1. **Mã/tên:** FR-ADM-03 ↔ UC-ADM-03 – Đăng ký tổ chức và xác minh chuyên viên | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Đảm bảo chỉ người đủ điều kiện có quyền.  
   **Mô tả:** Tổ chức nộp hồ sơ; Admin xác minh tổ chức và từng chuyên viên (kể cả tư cách hành nghề), phê duyệt hoặc từ chối.
3. **Actor/đối tượng sử dụng:** Admin Hệ thống | Role: R02 – Support Specialist: Chuyên viên (Khởi tạo); Case Manager (Khởi tạo); Legal Expert (Khởi tạo); R03 – Admin: Admin hệ thống (Phê duyệt)
4. **Tiền điều kiện:** Hồ sơ.
5. **Trigger:** Tổ chức hoặc chuyên viên nộp hồ sơ. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Hồ sơ tổ chức; giấy tờ chuyên viên; tư cách hành nghề.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-ADM-003 | Tên tổ chức | Text | Có | — | — | Duy nhất trong danh mục tổ chức. |
| F-ADM-005 | Trạng thái xác minh | Dropdown | Có | — | — | Chờ xác minh / Đã xác minh / Từ chối / Thu hồi. |
| F-ADM-006 | Tư cách hành nghề/chứng nhận chuyên viên | File | Không | — | — | Bắt buộc với Legal Expert; file PDF/ảnh. |
| F-ADM-007 | Role được gán | Dropdown | Có | — | — | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-ADM-03 tại mục 9.
10. **Business Rules:** BR-ADM-03, BR-ADM-05, BR-ADM-06, BR-ADM-07 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Kết quả xác minh.
13. **Trạng thái dữ liệu:** trước: Chờ xác minh; sau: Đã xác minh (chuỗi: Chờ xác minh → Đã xác minh)
14. **Hậu điều kiện:** Tài khoản kích hoạt.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Tài khoản kích hoạt."; Thất bại – MSG-ADM-03-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R02: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. Quyền trong UC: Xem, Tạo.<br>[Case Manager] Ca và thống kê của tổ chức mình; không vượt grant từng ca. Quyền trong UC: Xem, Tạo.<br>[Legal Expert] Chỉ ca được chuyển; trường trong grant. Quyền trong UC: Xem, Tạo.; R03: Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Phê duyệt.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX14 – Đăng nhập, xác minh tư cách chuyên viên, hồ sơ tổ chức (bổ sung)<br>HX21 – Người dùng, tổ chức và xác minh chuyên viên (bổ sung)

#### FR-ADM-04 – Phân quyền role và permission

1. **Mã/tên:** FR-ADM-04 ↔ UC-ADM-04 – Phân quyền role và permission | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Kiểm soát quyền.  
   **Mô tả:** Quản lý role, permission, membership; tách vai Editor/Reviewer/Publisher; chặn tự duyệt.
3. **Actor/đối tượng sử dụng:** Admin Hệ thống | Role: R03 – Admin: Admin hệ thống (Quản trị); Security & Audit (Phê duyệt)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Chọn tài khoản. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Role.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-ADM-007 | Role được gán | Dropdown | Có | — | — | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |
| F-ADM-001 | Mã tài khoản | UUID | Có | — | — | Duy nhất. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-ADM-04 tại mục 9.
10. **Business Rules:** BR-ADM-01, BR-ADM-07 | Quyết định: DEC-18, DEC-32
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Phân quyền.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Role cập nhật.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Role cập nhật."; Thất bại – MSG-ADM-04-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX22 – Màn hình Vai trò: phân quyền và tách đặc quyền soạn/duyệt/phát hành (bổ sung)

#### FR-ADM-05 – Cấu hình chức năng, gói dịch vụ và thông báo hệ thống

1. **Mã/tên:** FR-ADM-05 ↔ UC-ADM-05 – Cấu hình chức năng, gói dịch vụ và thông báo hệ thống | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Điều chỉnh sản phẩm.  
   **Mô tả:** Bật/tắt chức năng, quản lý gói dịch vụ/thuê bao tổ chức, soạn thông báo hệ thống.
3. **Actor/đối tượng sử dụng:** Admin Hệ thống | Role: R03 – Admin: Admin hệ thống (Quản trị)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Chọn nhóm cấu hình (chức năng, gói dịch vụ, thông báo hệ thống). *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Cấu hình.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-ADM-008 | Cấu hình chức năng | Text | Có | — | — | Khóa cấu hình + giá trị; thay đổi có audit. |
| F-ADM-009 | Gói dịch vụ/thuê bao | Dropdown | Không | — | — | Gói theo số chuyên viên/dung lượng (chưa có giá chính thức). |
| F-ADM-010 | Nội dung thông báo hệ thống | Text | Không | — | — | Không chứa dữ liệu cá nhân. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-ADM-05 tại mục 9.
10. **Business Rules:** BR-ADM-08, BR-ADM-09, BR-ADM-10 | Quyết định: DEC-43
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Cấu hình.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Cấu hình áp dụng.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Cấu hình áp dụng."; Thất bại – MSG-ADM-05-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R03: Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX26 – Cấu hình tính năng, gói dịch vụ, mẫu thông báo (bổ sung)

#### FR-ADM-06 – Theo dõi hàng đợi và xử lý sự cố vận hành

1. **Mã/tên:** FR-ADM-06 ↔ UC-ADM-06 – Theo dõi hàng đợi và xử lý sự cố vận hành | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Duy trì dịch vụ.  
   **Mô tả:** Theo dõi hàng đợi, cảnh báo, sự cố trên mobile/web.
3. **Actor/đối tượng sử dụng:** Admin Hệ thống | Role: R03 – Admin: Admin hệ thống (Xử lý); Security & Audit (Xử lý)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Nhận cảnh báo hàng đợi/sự cố. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Sự cố.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AUD-008 | Mã sự cố | Text | Có | — | — | Duy nhất. |
| F-AUD-009 | Mức độ sự cố | Dropdown | Có | — | — | Cao/Trung bình/Thấp. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-ADM-06 tại mục 9.
10. **Business Rules:** BR-AUD-08, BR-AUD-09
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Báo cáo sự cố.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Sự cố đóng.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Sự cố đóng."; Thất bại – MSG-ADM-06-E1: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Sửa.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Sửa.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX27 – Hàng đợi vận hành và xử lý sự cố (bổ sung)

#### FR-ADM-07 – Quản lý danh bạ kênh hỗ trợ và tổ chức đã xác minh

1. **Mã/tên:** FR-ADM-07 ↔ UC-ADM-07 – Quản lý danh bạ kênh hỗ trợ và tổ chức đã xác minh | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Cung cấp kênh an toàn cho Rights Agent.  
   **Mô tả:** Quản lý danh bạ kênh hỗ trợ đã xác minh.
3. **Actor/đối tượng sử dụng:** Admin Hệ thống | Role: R03 – Admin: Admin hệ thống (Quản trị)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Thêm kênh hỗ trợ/tổ chức vào danh bạ. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Kênh.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-ADM-011 | Kênh hỗ trợ đã xác minh (danh bạ) | Text | Không | — | — | Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. |
| F-ADM-003 | Tên tổ chức | Text | Có | — | — | Duy nhất trong danh mục tổ chức. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-ADM-07 tại mục 9.
10. **Business Rules:** BR-ADM-03, BR-ADM-11 | Quyết định: DEC-44
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Danh bạ.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Danh bạ.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Danh bạ."; Thất bại – MSG-ADM-07-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R03: Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Xóa/Thu hồi.  
   **Ghi nhật ký:** BRD không nêu yêu cầu ghi nhật ký riêng – CẦN XÁC NHẬN.
- **Màn hình:** HX07 – Tìm kênh hỗ trợ / tổ chức đã xác minh theo quốc gia (bổ sung)<br>HX29 – Danh bạ tổ chức và kênh hỗ trợ đã xác minh (bổ sung)

### AUD – Bảo mật, Kiểm toán & Khóa

#### FR-AUD-01 – Xem và điều tra nhật ký kiểm toán

1. **Mã/tên:** FR-AUD-01 ↔ UC-AUD-01 – Xem và điều tra nhật ký kiểm toán | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Phát hiện truy cập bất thường.  
   **Mô tả:** Đọc nhật ký không chỉnh sửa được, lọc, cảnh báo bất thường, rà soát định kỳ.
3. **Actor/đối tượng sử dụng:** Security & Audit Admin | Role: R03 – Admin: Admin hệ thống (Theo dõi); Security & Audit (Kiểm tra)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Mở nhật ký kiểm toán. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Bộ lọc.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AUD-001 | Sự kiện kiểm toán | Text | Có | — | — | Ghi mọi truy cập đặc quyền; không sửa/xóa. |
| F-AUD-002 | Người thực hiện | Text | Có | — | — | Mã tài khoản. |
| F-AUD-003 | Thời điểm | DateTime | Có | — | — | UTC ISO 8601. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AUD-01 tại mục 9.
10. **Business Rules:** BR-AUD-01, BR-AUD-02, BR-AUD-03 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Nhật ký.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Báo cáo.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Báo cáo."; Thất bại – MSG-AUD-01-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R03: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. Quyền trong UC: Xem.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Xuất.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** Chưa có mockup

#### FR-AUD-02 – Quản lý chính sách đồng ý và bảo mật

1. **Mã/tên:** FR-AUD-02 ↔ UC-AUD-02 – Quản lý chính sách đồng ý và bảo mật | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Duy trì chính sách.  
   **Mô tả:** Quản lý consent policy, thời hạn lưu, phiên truy cập.
3. **Actor/đối tượng sử dụng:** Security & Audit Admin | Role: R03 – Admin: Security & Audit (Quản trị)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Chọn chính sách đồng ý/bảo mật. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Chính sách.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AUD-004 | Chính sách đồng ý | Text | Có | — | — | Có phiên bản; thay đổi có audit. |
| F-AUD-005 | Thời hạn lưu metadata | Integer | Có | — | — | > 0; theo chính sách. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AUD-02 tại mục 9.
10. **Business Rules:** BR-AUD-04, BR-AUD-05 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Chính sách.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Chính sách mới.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Chính sách mới."; Thất bại – MSG-AUD-02-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R03: Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa, Phê duyệt.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX25 – Chính sách đồng ý và bảo mật (bổ sung)

#### FR-AUD-03 – Quản lý khóa ký và hạn metadata

1. **Mã/tên:** FR-AUD-03 ↔ UC-AUD-03 – Quản lý khóa ký và hạn metadata | **Mức độ:** Thiếu | **Căn cứ:** Suy luận hợp lý
2. **Mục đích:** Bảo vệ chuỗi cung ứng gói luật.  
   **Mô tả:** Quản lý khóa TUF, chữ ký ngưỡng, xoay khóa, cảnh báo hạn.
3. **Actor/đối tượng sử dụng:** Security & Audit Admin | Role: R03 – Admin: Knowledge Publisher (Phối hợp); Security & Audit (Quản trị)
4. **Tiền điều kiện:** Quyền.
5. **Trigger:** Xem danh sách khóa ký và hạn metadata. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Khóa.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AUD-006 | Mã khóa ký | Text | Có | — | — | Khóa gốc TUF offline, chữ ký ngưỡng. |
| F-AUD-007 | Hạn khóa/metadata | Date | Có | — | — | Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AUD-03 tại mục 9.
10. **Business Rules:** BR-AUD-06, BR-AUD-07 | Quyết định: DEC-18
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Khóa.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Khóa mới.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Khóa mới."; Thất bại – MSG-AUD-03-E1: yêu cầu xác thực lại (MFA chống phishing).
16. **Phân quyền:** R03: [Knowledge Publisher] Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. Quyền trong UC: Xem.<br>[Security & Audit] Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** H14 – Knowledge Admin – Quản trị tri thức<br>HX30 – Màn hình Khóa và chữ ký: xoay khóa, hạn metadata (bổ sung)

#### FR-AUD-04 – Xử lý sự cố bảo mật

1. **Mã/tên:** FR-AUD-04 ↔ UC-AUD-04 – Xử lý sự cố bảo mật | **Mức độ:** Đề xuất | **Căn cứ:** Đã chốt theo ý tưởng
2. **Mục đích:** Ứng phó sự cố.  
   **Mô tả:** Tiếp nhận, phân loại, xử lý, thông báo sự cố bảo mật.
3. **Actor/đối tượng sử dụng:** Security & Audit Admin | Role: R03 – Admin: Security & Audit (Xử lý)
4. **Tiền điều kiện:** Có sự cố.
5. **Trigger:** Nhận báo cáo/cảnh báo sự cố bảo mật. *(suy từ bước 1 của luồng chính)*
6. **Dữ liệu đầu vào:** Sự cố.
| Mã trường | Tên | Kiểu | Bắt buộc | Độ dài | Mặc định | Quy tắc kiểm tra (11) |
|---|---|---|---|---|---|---|
| F-AUD-008 | Mã sự cố | Text | Có | — | — | Duy nhất. |
| F-AUD-009 | Mức độ sự cố | Dropdown | Có | — | — | Cao/Trung bình/Thấp. |

7–9. **Luồng chính / thay thế / ngoại lệ:** xem UC UC-AUD-04 tại mục 9.
10. **Business Rules:** BR-AUD-08, BR-AUD-09 | Quyết định: DEC-33, DEC-44
11. **Validation:** theo bảng trường ở khoản 6 ngay phía trên; dữ liệu thiếu → trạng thái "Chưa đủ dữ liệu" (không coi là 0) nếu trường không bắt buộc; trường bắt buộc thiếu/sai → chặn lưu và báo lỗi tại trường `[ĐX]`.
12. **Đầu ra:** Báo cáo.
13. **Trạng thái dữ liệu:** — (không có chuyển trạng thái nêu rõ)
14. **Hậu điều kiện:** Sự cố đóng.
15. **Thông báo `[ĐX]`, nội dung chính thức CẦN XÁC NHẬN:** Thành công – "Sự cố đóng."; Thất bại – MSG-AUD-04-E1: hiển thị 'error/retry', không mất dữ liệu đã nhập.
16. **Phân quyền:** R03: Nhật ký/chính sách; không có nội dung hồ sơ. Quyền trong UC: Xem, Tạo, Sửa.  
   **Ghi nhật ký:** có căn cứ trong mô tả (nhật ký/Evidence Log nêu ở luồng hoặc quyền).
- **Màn hình:** HX28 – Sự cố bảo mật: tiếp nhận, điều tra, đóng (bổ sung)

## 9. Đặc tả Use Case chi tiết

### AUT – Tài khoản, Onboarding & Bối cảnh việc làm

#### UC-AUT-01 – Onboarding & thiết lập hồ sơ ban đầu

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core (A01) |
| Tiền điều kiện | Cài đặt ứng dụng/truy cập web; chưa có hồ sơ. |
| Hậu điều kiện | Hồ sơ cục bộ và bối cảnh việc làm đầu tiên được tạo, dữ liệu nằm trên thiết bị. |
| UC liên quan | Phụ thuộc: —<br>Liên quan: UC-AUT-02, UC-AUT-03, UC-SEC-01, UC-AUT-04 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. Mở ứng dụng, chọn ngôn ngữ giao diện.
- 2. Chọn nơi làm việc (quốc gia/vùng) và tiền tệ; các trường khác có thể bỏ qua.
- 3. Hệ thống kiểm tra trạng thái gói tri thức của phạm vi đã chọn và hiển thị độ phủ (đã có / thiếu duyệt / chưa có dữ liệu).
- 4. User chọn chế độ: chỉ cục bộ hoặc đăng ký tài khoản (UC-AUT-02) để dùng hỗ trợ/chia sẻ.
- 5. Hệ thống tạo hồ sơ, EmploymentContext đầu tiên và chuyển tới UC-SEC-01 (khóa ứng dụng) rồi Tổng quan.

**Luồng thay thế:**

- A1: Bỏ qua trường tùy chọn → hồ sơ vẫn tạo; các chức năng cần trường đó hiển thị 'chưa đủ dữ liệu'.
- A2: Người chuẩn bị di cư chưa có nơi làm việc → chọn quốc gia dự kiến, đánh dấu giai đoạn 'Trước khi sang'.

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-AUT-02 – Đăng ký, đăng nhập & quản lý phiên theo role

| Mục | Nội dung |
|---|---|
| Actor chính | User / Specialist / Admin |
| Actor/Role phối hợp | Keycloak/OIDC (PKCE), WebAuthn; R02 (Khởi tạo); R03 (Khởi tạo) |
| Tiền điều kiện | Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03). |
| Hậu điều kiện | Phiên hợp lệ theo role; mọi truy cập đặc quyền được ghi nhật ký. |
| UC liên quan | Phụ thuộc: —<br>Liên quan: UC-ADM-03, UC-SEC-01, UC-SEC-02, UC-AUT-05 |
| Luồng nghiệp vụ | FL-06 |

**Luồng chính:**

- 1. User chọn đăng ký/đăng nhập; chọn passkey hoặc khóa bảo mật.
- 2. Hệ thống xác thực theo OIDC (mã ủy quyền + PKCE), gán role và phạm vi.
- 3. Với Specialist/Admin: yêu cầu MFA chống phishing, thiết lập phiên ngắn.
- 4. Hệ thống mở workspace theo role (User/Specialist/Admin) trên Web hoặc App.
- 5. Thao tác nhạy cảm (chia sẻ, xuất, phát hành, quản trị) yêu cầu xác thực lại.

**Luồng thay thế:**

- A1: User không có email ổn định → dùng phương án khôi phục không phụ thuộc email (đã chốt, xem DEC-02).
- A2: Người thân đăng nhập bằng tài khoản User qua lời mời (UC-DBT-06).

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- E3: Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro.

#### UC-AUT-03 – Quản lý bối cảnh việc làm (EmploymentContext) theo thời gian

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Hồ sơ đã tạo (UC-AUT-01). |
| Hậu điều kiện | Bối cảnh mới có hiệu lực, lịch sử được giữ. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-PAY-04, UC-RCN-01, UC-LEG-01 |
| Luồng nghiệp vụ | FL-07 |

**Luồng chính:**

- 1. User chọn 'Thêm/sửa bối cảnh'.
- 2. Nhập các trường bối cảnh mới và ngày hiệu lực.
- 3. Hệ thống kiểm tra không chồng khoảng hiệu lực và gói tri thức của phạm vi mới.
- 4. Lưu bối cảnh mới; bối cảnh cũ đóng khoảng hiệu lực.
- 5. Hệ thống đánh dấu các kết quả (PayGuard, Legal Compass, RCN, Salary Twin) phụ thuộc bối cảnh cũ là stale.

**Luồng thay thế:**

- A1: Sửa nhầm bối cảnh → tạo bản đính chính, không xóa lịch sử.

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.

#### UC-AUT-04 – Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)

| Mục | Nội dung |
|---|---|
| Actor chính | Mọi role |
| Actor/Role phối hợp | Local Core; Dịch vụ thông báo (A07); R02 (Sửa); R03 (Sửa) |
| Tiền điều kiện | Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02). |
| Hậu điều kiện | Cài đặt mới có hiệu lực; kết quả phụ thuộc múi giờ được đánh dấu stale. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-SEC-01, UC-DSH-02, UC-LOG-01 |
| Luồng nghiệp vụ | FL-15 |

**Luồng chính:**

- 1. Người dùng mở Cài đặt tài khoản.
- 2. Hệ thống hiển thị giá trị hiện tại của từng trường.
- 3. Người dùng sửa một hoặc nhiều trường.
- 4. Hệ thống kiểm tra giá trị theo danh mục (Language Pack, múi giờ).
- 5. Lưu cục bộ; nếu đổi múi giờ thì đánh dấu stale các kết quả phụ thuộc kỳ/ca.
- 6. Giao diện đổi ngôn ngữ ngay.

**Luồng thay thế:**

- A1: Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị nhãn bản dịch chưa được chuyên gia xác nhận.
- A2: Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ.

**Luồng ngoại lệ:**

- E1: Kênh Email chọn khi chưa có tài khoản → chặn và giải thích.
- E2: Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường.

#### UC-AUT-05 – Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái

| Mục | Nội dung |
|---|---|
| Actor chính | Chuyên viên |
| Actor/Role phối hợp | Keycloak/OIDC (PKCE), WebAuthn; R03 (Phê duyệt (xử lý ở UC-ADM-03)) |
| Tiền điều kiện | Đã đăng ký tài khoản (UC-AUT-02). |
| Hậu điều kiện | Hồ sơ xác minh được ghi nhận; trạng thái cập nhật. |
| UC liên quan | Phụ thuộc: UC-AUT-02<br>Liên quan: UC-ADM-03, UC-ADM-04, UC-SUP-03 |
| Luồng nghiệp vụ | FL-15 |

**Luồng chính:**

- 1. Chuyên viên mở màn hình Xác minh tư cách.
- 2. Chọn tổ chức hoặc đề nghị đăng ký tổ chức mới.
- 3. Tải chứng nhận tư cách và chọn nhóm quyền đề nghị.
- 4. Gửi hồ sơ; trạng thái chuyển Chờ xác minh.
- 5. Admin xử lý ở UC-ADM-03; hệ thống thông báo kết quả (UC-DSH-02).
- 6. Khi Đã xác minh, chuyên viên được truy cập Support Workspace theo nhóm quyền được gán.

**Luồng thay thế:**

- A1: Admin yêu cầu bổ sung → trạng thái Cần bổ sung; chuyên viên nộp lại.
- A2: Hồ sơ hết hạn → trạng thái Hết hạn; chặn nhận ca mới, ca đang mở giữ chế độ chỉ đọc đến khi gia hạn.

**Luồng ngoại lệ:**

- E1: Tổ chức chưa được xác minh → hồ sơ chờ xử lý tổ chức trước.
- E2: Tài liệu không đọc được → yêu cầu tải lại.
- E3: Bị từ chối → hiển thị ghi chú và không cấp quyền.

### DSH – Tổng quan, Thông báo & Hành trình

#### UC-DSH-01 – Xem tổng quan hành trình & việc cần làm

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Đã có hồ sơ; dữ liệu càng đầy đủ kết quả càng đầy đủ. |
| Hậu điều kiện | Không đổi dữ liệu nghiệp vụ. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-PAY-02, UC-LOG-03, UC-EVI-02 |
| Luồng nghiệp vụ | FL-10 |

**Luồng chính:**

- 1. User mở Tổng quan.
- 2. Hệ thống tổng hợp dữ liệu cục bộ (không gửi ra ngoài).
- 3. Hiển thị thẻ tiến độ, kỳ lương, giờ làm thêm, thực nhận và danh sách kết quả đối chiếu theo trạng thái.
- 4. Hiển thị 'Việc nên làm' sinh từ kết quả kiểm tra (bổ sung ảnh chấm công, soạn câu hỏi nhân sự, cập nhật kế hoạch gửi tiền).
- 5. User chọn một mục để đi tới màn hình chi tiết.

**Luồng thay thế:**

- A1: Chưa có dữ liệu → hiển thị trạng thái empty kèm hướng dẫn thêm dữ liệu.

**Luồng ngoại lệ:**

- E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-DSH-02 – Nhận & xử lý thông báo, cảnh báo có lý do

| Mục | Nội dung |
|---|---|
| Actor chính | Mọi role |
| Actor/Role phối hợp | Dịch vụ thông báo (A07); R02 (Theo dõi); R03 (Theo dõi) |
| Tiền điều kiện | Sự kiện kích hoạt thuộc phạm vi quyền của người nhận. |
| Hậu điều kiện | Thông báo được ghi nhận trạng thái. |
| UC liên quan | Phụ thuộc: —<br>Liên quan: UC-SUP-02, UC-LEG-03, UC-ADM-05, UC-DSH-03 |
| Luồng nghiệp vụ | FL-01, FL-03, FL-07 |

**Luồng chính:**

- 1. Một sự kiện nghiệp vụ xảy ra.
- 2. Hệ thống tạo thông báo với nội dung trung tính và lý do.
- 3. Dịch vụ thông báo gửi tới thiết bị/Web của đúng role.
- 4. Người nhận mở thông báo, hệ thống điều hướng tới màn hình xử lý.
- 5. Người nhận đánh dấu đã xử lý hoặc bỏ qua.

**Luồng thay thế:**

- A1: Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng.

**Luồng ngoại lệ:**

- E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-DSH-03 – Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu

| Mục | Nội dung |
|---|---|
| Actor chính | Mọi role |
| Actor/Role phối hợp | Local Core; Dịch vụ thông báo (A07); R02 (Theo dõi); R03 (Theo dõi) |
| Tiền điều kiện | Ứng dụng đang chạy. |
| Hậu điều kiện | Trạng thái hiển thị đúng; không đổi dữ liệu nghiệp vụ. |
| UC liên quan | Phụ thuộc: —<br>Liên quan: UC-DSH-01, UC-DSH-02, UC-SHR-01, UC-SUP-02 |
| Luồng nghiệp vụ | FL-15 |

**Luồng chính:**

- 1. Hệ thống theo dõi kết nối và hàng đợi.
- 2. Hiển thị dải trạng thái ở đầu màn hình.
- 3. Người dùng mở chi tiết để xem thao tác chờ và lý do của nhãn trạng thái.
- 4. Khi có mạng lại, hệ thống đồng bộ theo thứ tự và cập nhật nhãn.

**Luồng thay thế:**

- A1: Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện trạng thái cục bộ.

**Luồng ngoại lệ:**

- E1: Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ.
- E2: Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu.

### CON – Contract DNA

#### UC-CON-01 – Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | OCR/LLM cục bộ (A06) |
| Tiền điều kiện | Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết. |
| Hậu điều kiện | Hợp đồng và điều khoản trích xuất được lưu cục bộ, chưa tin cậy cho tới khi xác nhận. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-CON-02, UC-EVI-01 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. User chọn 'Tải hợp đồng' (Web: nhập tệp; App: chụp).
- 2. Hệ thống lưu bản gốc, tính mã băm và ghi vào Evidence Log.
- 3. OCR + trích xuất điều khoản trên máy, gắn trang/dòng nguồn.
- 4. Hệ thống phân loại từng điều khoản: Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu.
- 5. Hiển thị bảng điều khoản và số liệu tổng (đã chốt, xem DEC-09).

**Luồng thay thế:**

- A1: Điều khoản không tìm thấy (ví dụ phí môi giới) → trạng thái 'Chưa đủ dữ liệu', không điểm tổng.
- A2: Điều khoản giữ giấy tờ → gắn cờ cần rà soát (UC-LEG-01).

**Luồng ngoại lệ:**

- E1: Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.
- E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- E3: Tệp độc hại/vượt tài nguyên → từ chối phân tích, báo lỗi, không thực thi nội dung nhúng.

#### UC-CON-02 – Xác nhận/sửa trường điều khoản và đối chiếu bản gốc

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Hợp đồng đã trích (UC-CON-01). |
| Hậu điều kiện | Điều khoản chuyển 'Đã xác nhận' có thể dùng trong PayGuard/Salary Twin. |
| UC liên quan | Phụ thuộc: UC-CON-01<br>Liên quan: UC-PAY-02, UC-TWN-01 |
| Luồng nghiệp vụ | FL-10 |

**Luồng chính:**

- 1. User chọn điều khoản trong bảng.
- 2. Hệ thống hiển thị bản gốc trang/dòng và bản dịch hỗ trợ.
- 3. User bấm Xác nhận hoặc Sửa giá trị.
- 4. Hệ thống cập nhật trạng thái và đánh dấu kết quả phụ thuộc là stale.
- 5. Cập nhật số liệu tổng quan (đã xác nhận/cần xác nhận).

**Luồng thay thế:**

- A1: User không đồng ý với bản dịch → chỉ dựa vào bản gốc; bản dịch chưa được chuyên gia xác nhận có nhãn riêng.

**Luồng ngoại lệ:**

- E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.
- E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-CON-03 – So sánh phiên bản hợp đồng/phụ lục theo điều khoản

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core, Law Pack Engine |
| Tiền điều kiện | Có ít nhất hai phiên bản hợp đồng. |
| Hậu điều kiện | Kết quả so sánh được lưu kèm phiên bản. |
| UC liên quan | Phụ thuộc: UC-CON-02<br>Liên quan: UC-LEG-01, UC-PAY-04 |
| Luồng nghiệp vụ | FL-10 |

**Luồng chính:**

- 1. User chọn hai phiên bản để so sánh.
- 2. Hệ thống ghép điều khoản theo thực thể.
- 3. Phân loại thay đổi và đối chiếu quy tắc hiệu lực theo thời điểm.
- 4. Hiển thị danh sách thay đổi kèm kỳ/khoản bị ảnh hưởng.
- 5. User có thể chuyển thay đổi vào Case Pack hoặc hỏi Rights Agent.

**Luồng thay thế:**

- A1: Điều khoản không ghép được → nhãn 'Chưa ghép được', để user chọn thủ công.

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- E2: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.

#### UC-CON-04 – So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng)

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Law Pack Engine |
| Tiền điều kiện | Có dự thảo hợp đồng/lời đề nghị. |
| Hậu điều kiện | Danh sách điểm cần làm rõ trước khi ký. |
| UC liên quan | Phụ thuộc: UC-CON-01<br>Liên quan: UC-TWN-02 |
| Luồng nghiệp vụ | FL-10 |

**Luồng chính:**

- 1. User tải dự thảo.
- 2. Hệ thống trích điều khoản (UC-CON-01).
- 3. So sánh với quy tắc và với phương án khác.
- 4. Hiển thị điểm cần làm rõ trước khi ký, không kết luận hợp pháp/vô hiệu.
- 5. User lưu hoặc đưa sang Salary Twin.

**Luồng thay thế:**

- A1: Dự thảo thiếu điều khoản quan trọng → liệt kê 'Chưa đủ dữ liệu'.

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- E2: Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.

### LOG – Work Log

#### UC-LOG-01 – Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Có hồ sơ và kỳ lương xác định. |
| Hậu điều kiện | Sự kiện được lưu; tổng giờ kỳ cập nhật. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-LOG-02, UC-LOG-03, UC-PAY-02 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. User bấm 'Thêm giờ'.
- 2. Nhập ngày, giờ bắt đầu–kết thúc, loại sự kiện.
- 3. Hệ thống chuẩn hóa múi giờ, tính thời lượng và kiểm tra trùng/bất hợp lý.
- 4. Lưu sự kiện với mức nguồn; hiển thị trên lịch.
- 5. Cập nhật tổng giờ kỳ và đánh dấu kết quả đối chiếu liên quan (nếu có) là stale.

**Luồng thay thế:**

- A1: Ghi ngoại tuyến → lưu cục bộ, không cần mạng.
- A2: Ca qua nửa đêm → tự cắt theo kỳ nửa mở.

**Luồng ngoại lệ:**

- E1: Ca trùng hoặc khoảng thời gian bất hợp lý → cảnh báo, user xác nhận lại.
- E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.

#### UC-LOG-02 – Đính kèm bằng chứng cho sự kiện giờ làm

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Evidence Vault |
| Tiền điều kiện | Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp. |
| Hậu điều kiện | Bằng chứng gắn vào sự kiện. |
| UC liên quan | Phụ thuộc: UC-LOG-01<br>Liên quan: UC-EVI-01, UC-ERR-02 |
| Luồng nghiệp vụ | FL-08 |

**Luồng chính:**

- 1. Từ màn hình ghi nhận, chọn 'Chụp bảng chấm công' hoặc 'Dán tin nhắn'.
- 2. Hệ thống lưu tệp, chuẩn hóa nội dung, tính mã băm.
- 3. Ghi vào chuỗi mã băm Evidence Log.
- 4. Liên kết với sự kiện; cập nhật mức nguồn.
- 5. Hiển thị số giờ có bằng chứng kèm (ví dụ 18/24 giờ – minh họa).

**Luồng thay thế:**

- A1: Tin nhắn dán không có ngày → hệ thống yêu cầu user bổ sung ngày trước khi lưu.
- A2: Một bằng chứng dùng cho nhiều sự kiện → user chọn nhiều ngày để liên kết.
- A3: User bỏ qua bằng chứng → sự kiện giữ mức nguồn "tự khai".

**Luồng ngoại lệ:**

- E1: Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.
- E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-LOG-03 – Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm. |
| Hậu điều kiện | Không đổi dữ liệu. |
| UC liên quan | Phụ thuộc: UC-LOG-01<br>Liên quan: UC-PAY-02 |
| Luồng nghiệp vụ | FL-10 |

**Luồng chính:**

- 1. User mở Nhật ký giờ làm.
- 2. Chọn chế độ Tháng hoặc Kỳ lương.
- 3. Hệ thống tổng hợp giờ theo ngày/tuần/kỳ (kỳ nửa mở).
- 4. Hiển thị chênh so với phiếu lương nếu đã nhập phiếu.
- 5. User chọn một ngày để xem/sửa sự kiện.

**Luồng thay thế:**

- A1: Giờ ngoài kỳ → đẩy sang kỳ kế tiếp và đánh dấu.
- A2: Chưa nhập phiếu lương → chỉ hiển thị tổng giờ, không hiển thị chênh lệch.
- A3: Có ngày thiếu dữ liệu → hiển thị "Chưa đủ dữ liệu", không coi là 0 giờ.

**Luồng ngoại lệ:**

- E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.

#### UC-LOG-04 – Hiệu chỉnh sự kiện sau khi khóa kỳ

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Kỳ đã khóa. |
| Hậu điều kiện | Bản hiệu chỉnh được lưu; kết quả cũ còn nguyên. |
| UC liên quan | Phụ thuộc: UC-PAY-04<br>Liên quan: UC-PAY-02 |
| Luồng nghiệp vụ | FL-10 |

**Luồng chính:**

- 1. User chọn sự kiện trong kỳ đã khóa.
- 2. Hệ thống yêu cầu nhập lý do hiệu chỉnh.
- 3. Tạo sự kiện hiệu chỉnh mới (không sửa bản cũ).
- 4. Kỳ chuyển 'Cần tính lại'; kết quả cũ đánh dấu stale và giữ nguyên.
- 5. User chạy lại đối chiếu (UC-PAY-04).

**Luồng thay thế:**

- A1: User hủy hiệu chỉnh → không thay đổi.

**Luồng ngoại lệ:**

- E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.

### PAY – PayGuard AI

#### UC-PAY-01 – Nhập phiếu lương và trích xuất thành phần

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | OCR cục bộ |
| Tiền điều kiện | Đã chọn kỳ lương; Local Core đã sẵn sàng OCR. |
| Hậu điều kiện | Phiếu lương đã xác nhận. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-PAY-02, UC-EVI-01 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. User chọn 'Tải phiếu lương'.
- 2. Hệ thống OCR cục bộ và trích thành phần.
- 3. User xác nhận hoặc sửa từng thành phần.
- 4. Kiểm khép kín số học (gộp − khấu trừ = thực nhận).
- 5. Lưu phiếu; ghi vào Evidence Log; chuyển sang đối chiếu.

**Luồng thay thế:**

- A1: Nhiều khoản thanh toán trong kỳ → nhập nhiều khoản và cộng theo loại.
- A2: OCR sai → user sửa từng thành phần thủ công.
- A3: Phiếu bằng ngôn ngữ khác → OCR theo ngôn ngữ đã chọn, thành phần nào không nhận diện được để trống và đánh dấu.

**Luồng ngoại lệ:**

- E1: Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.
- E2: Số học không khép kín → báo lỗi trích xuất để user sửa.

#### UC-PAY-02 – Đối chiếu bốn nguồn theo kỳ lương

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core, GuardProof, Law Pack Engine |
| Tiền điều kiện | Có hợp đồng đã xác nhận, giờ làm kỳ và phiếu lương. |
| Hậu điều kiện | Kết quả đối chiếu được lưu kèm trace. |
| UC liên quan | Phụ thuộc: UC-CON-02, UC-LOG-01, UC-PAY-01<br>Liên quan: UC-GRD-01, UC-PAY-03, UC-ERR-01 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. User chọn kỳ lương.
- 2. Hệ thống chạy tám bước đối chiếu.
- 3. Hiển thị bảng từng dòng: tính từ bằng chứng / trên phiếu / chênh lệch / nhãn.
- 4. Hiển thị 'Mệnh đề đã kiểm', bước tiếp theo và câu hỏi gợi ý.
- 5. Ghi kết quả với mã băm đầu vào, phiên bản gói và bộ tính.

**Luồng thay thế:**

- A1: Input đổi → tạo lần chạy mới, giữ lần cũ.

**Luồng ngoại lệ:**

- E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- E2: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- E3: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.

#### UC-PAY-03 – Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Rights Agent |
| Tiền điều kiện | Có hạng mục 'Lệch cần làm rõ'. |
| Hậu điều kiện | Nháp được lưu hoặc gửi theo xác nhận. |
| UC liên quan | Phụ thuộc: UC-PAY-02<br>Liên quan: UC-AGT-02 |
| Luồng nghiệp vụ | FL-10 |

**Luồng chính:**

- 1. User mở kết quả có lệch.
- 2. Hệ thống sinh nháp từ mẫu.
- 3. User chỉnh sửa nếu muốn.
- 4. User chọn Sao chép hoặc Gửi bản nháp (qua UC-AGT-02/UC-SHR-01).
- 5. Hệ thống ghi nhật ký.

**Luồng thay thế:**

- A1: User không gửi → lưu nháp trong hồ sơ.
- A2: Chọn ngôn ngữ khác → hệ thống sinh lại bản nháp song ngữ.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- E2: Hạng mục thiếu dữ liệu → nháp chỉ nêu câu hỏi xin bổ sung, không khẳng định bị thiếu lương.

#### UC-PAY-04 – Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi

| Mục | Nội dung |
|---|---|
| Actor chính | Hệ thống / User |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Có kết quả đối chiếu. |
| Hậu điều kiện | Có lần chạy mới, bản cũ còn. |
| UC liên quan | Phụ thuộc: UC-PAY-02<br>Liên quan: UC-LOG-04, UC-AUT-03, UC-LEG-03 |
| Luồng nghiệp vụ | FL-08 |

**Luồng chính:**

- 1. Hệ thống phát hiện đầu vào đổi.
- 2. Đánh dấu kết quả liên quan stale.
- 3. Thông báo user.
- 4. User chạy lại; hệ thống tạo lần chạy mới.
- 5. Bản cũ vẫn xem được.

**Luồng thay thế:**

- A1: User bỏ qua → giữ stale.

**Luồng ngoại lệ:**

- E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.

### GRD – GuardProof – Kiểm chứng nhận định

#### UC-GRD-01 – Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động / Chuyên viên |
| Actor/Role phối hợp | GuardProof; R02 (Kiểm tra); R03 (Kiểm tra) |
| Tiền điều kiện | Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc. |
| Hậu điều kiện | Không đổi dữ liệu. |
| UC liên quan | Phụ thuộc: UC-PAY-02<br>Liên quan: UC-EVI-03, UC-SUP-08 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. Chọn 'Vì sao?'.
- 2. Hệ thống hiển thị nguồn, quy tắc, phép tính, dữ liệu thiếu và giới hạn.
- 3. Cho phép mở từng căn cứ.
- 4. Hiển thị mức kiểm chứng đã đạt.
- 5. Có thể đưa vào Case Pack.

**Luồng thay thế:**

- A1: Không tái lập được → hiển thị mức kiểm chứng từng phần.

**Luồng ngoại lệ:**

- E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.

### EVI – Evidence Vault & Case Pack

#### UC-EVI-01 – Thêm chứng cứ vào kho và ghi vào chuỗi mã băm

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Đã có hồ sơ. |
| Hậu điều kiện | Mục chứng cứ nằm trong chuỗi. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-EVI-02, UC-EVI-03 |
| Luồng nghiệp vụ | FL-10 |

**Luồng chính:**

- 1. User bấm 'Thêm bằng chứng'.
- 2. Chọn loại, tệp, ngày.
- 3. Hệ thống mã hóa, chuẩn hóa, tính mã băm.
- 4. Nối vào chuỗi và ký điểm kiểm.
- 5. Hiển thị mục mới 'Trong chuỗi'.

**Luồng thay thế:**

- A1: Thêm từ các module khác (hợp đồng, phiếu lương) → tự động.

**Luồng ngoại lệ:**

- E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- E2: Tệp độc hại → từ chối.

#### UC-EVI-02 – Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Evidence Log |
| Tiền điều kiện | Có ít nhất một mục chứng cứ trong Evidence Log. |
| Hậu điều kiện | Kết quả kiểm chứng được ghi nhận. |
| UC liên quan | Phụ thuộc: UC-EVI-01<br>Liên quan: UC-EVI-03 |
| Luồng nghiệp vụ | FL-10 |

**Luồng chính:**

- 1. User mở Kho bằng chứng.
- 2. Hệ thống hiển thị danh sách và chuỗi mã băm.
- 3. User bấm Kiểm chứng.
- 4. Hệ thống tính lại và so với điểm kiểm đã ký.
- 5. Hiển thị Toàn vẹn / Đứt chuỗi.

**Luồng thay thế:**

- A1: Chọn bật dấu thời gian ngoài → gửi mã băm (không gửi nội dung) qua Z1 tới dịch vụ dấu thời gian.
- A2: Lọc theo loại chứng cứ/kỳ lương.

**Luồng ngoại lệ:**

- E1: Đứt chuỗi → cảnh báo, nêu mục bị thay đổi.

#### UC-EVI-03 – Lập và xuất Case Pack (gói chứng cứ có chọn lọc)

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Cổng đồng ý (A02) |
| Tiền điều kiện | Có nhận định hoặc chứng cứ cần đóng gói. |
| Hậu điều kiện | Case Pack được tạo. |
| UC liên quan | Phụ thuộc: UC-EVI-02, UC-GRD-01<br>Liên quan: UC-SHR-01 |
| Luồng nghiệp vụ | FL-01, FL-02 |

**Luồng chính:**

- 1. User bấm 'Xuất gói'.
- 2. Bật/tắt từng mục để chia sẻ.
- 3. Hệ thống tạo bản xem trước đã che.
- 4. User xác nhận → xuất hoặc chuyển UC-SHR-01.
- 5. Ghi nhật ký tại Z1.

**Luồng thay thế:**

- A1: Thiếu dữ liệu để chạy lại → người nhận chỉ xác minh phần đủ căn cứ, phần còn lại nhãn "Chưa đủ dữ liệu".
- A2: User chỉ xuất tệp cục bộ, không chia sẻ → ghi nhật ký xuất, không qua Z1.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-EVI-04 – Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ)

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Evidence Log |
| Tiền điều kiện | Có mục chứng cứ cần đính chính. |
| Hậu điều kiện | Bản đính chính lưu. |
| UC liên quan | Phụ thuộc: UC-EVI-01<br>Liên quan: UC-SEC-04 |
| Luồng nghiệp vụ | FL-10 |

**Luồng chính:**

- 1. Chọn mục.
- 2. Chọn 'Đính chính'.
- 3. Nhập nội dung/lý do.
- 4. Tạo mục mới nối chuỗi.
- 5. Hiển thị liên kết gốc–đính chính.

**Luồng thay thế:**

- A1: User muốn xóa hẳn dữ liệu → chuyển UC-SEC-04 (đã chốt, xem DEC-26).
- A2: Đính chính nhiều mục → tạo từng bản ghi bổ sung riêng.

**Luồng ngoại lệ:**

- E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- E2: Mục gốc đã nằm trong Case Pack đang chia sẻ → cảnh báo bản chia sẻ cũ chưa có đính chính.

### SHR – Chia sẻ & Đồng ý (Consent)

#### UC-SHR-01 – Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Máy chủ Z2, Cổng đồng ý; R02 (Theo dõi) |
| Tiền điều kiện | Có Case Pack; tổ chức đã xác minh. |
| Hậu điều kiện | Grant hiệu lực; người nhận thấy ca. |
| UC liên quan | Phụ thuộc: UC-EVI-03<br>Liên quan: UC-SUP-03, UC-SHR-02 |
| Luồng nghiệp vụ | FL-01, FL-02 |

**Luồng chính:**

- 1. Chọn 'Chọn gói chia sẻ'.
- 2. Chọn người nhận và phạm vi.
- 3. Xem trước bản đã che.
- 4. Đối chiếu mã khóa người nhận.
- 5. Xác nhận → mã hóa và gửi.

**Luồng thay thế:**

- A1: Rủi ro cao → đối chiếu mã khóa người nhận qua kênh khác.
- A2: User chọn thời hạn khác mặc định → hệ thống cảnh báo nếu vượt mức tối đa.
- A3: Gửi lại cho người nhận khác → tạo grant mới, không dùng lại grant cũ.

**Luồng ngoại lệ:**

- E1: Khóa người nhận bị đổi bất ngờ → chặn gửi.
- E2: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- E3: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-SHR-02 – Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Máy chủ Z2; R02 (Theo dõi) |
| Tiền điều kiện | Có ít nhất một grant đang hoạt động hoặc đã hết hạn. |
| Hậu điều kiện | Grant cập nhật. |
| UC liên quan | Phụ thuộc: UC-SHR-01<br>Liên quan: UC-DBT-05 |
| Luồng nghiệp vụ | FL-02 |

**Luồng chính:**

- 1. Mở Bảo mật và chia sẻ.
- 2. Xem nhật ký.
- 3. Chọn grant → Thu hồi hoặc Gia hạn.
- 4. Máy chủ cập nhật.
- 5. Ghi nhật ký.

**Luồng thay thế:**

- A1: Gia hạn cần user đồng ý lại và xem lại phạm vi.
- A2: Thu hồi hàng loạt → thu hồi tất cả grant của một người nhận.

**Luồng ngoại lệ:**

- E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- E2: Thu hồi khi mất mạng → hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là đã thu hồi cho đến khi máy chủ xác nhận.

### LEG – Legal Compass

#### UC-LEG-01 – Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Law Pack Engine (Z0); R02 (Kiểm tra) |
| Tiền điều kiện | Đã có bối cảnh; Law Pack của phạm vi (nếu có). |
| Hậu điều kiện | Kết quả tra cứu được ghi nhật ký. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-GRD-01, UC-AGT-01, UC-LEG-02 |
| Luồng nghiệp vụ | FL-12 |

**Luồng chính:**

- 1. User nhập câu hỏi (ví dụ khấu trừ ký túc xá).
- 2. Hệ thống xác định phạm vi và phiên bản quy tắc hiệu lực theo thời điểm.
- 3. Trả kết quả theo quy tắc kèm nhãn, nguồn và điều kiện.
- 4. Hiển thị thứ tự ưu tiên và dòng thời gian hai chiều.
- 5. Ghi mỗi lần tra cứu vào nhật ký bằng chứng; có thể hỏi tiếp Rights Agent.

**Luồng thay thế:**

- A1: Thiếu dữ liệu loại hợp đồng → nhãn 'Chưa rõ', nêu dữ liệu cần bổ sung.

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.

#### UC-LEG-02 – Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ

| Mục | Nội dung |
|---|---|
| Actor chính | Hệ thống / User |
| Actor/Role phối hợp | Registry Law Pack (A04) |
| Tiền điều kiện | Có kết nối mạng. |
| Hậu điều kiện | Gói mới có hiệu lực cục bộ. |
| UC liên quan | Phụ thuộc: —<br>Liên quan: UC-LEG-03, UC-KNW-05 |
| Luồng nghiệp vụ | FL-03 |

**Luồng chính:**

- 1. Ứng dụng kiểm tra metadata registry.
- 2. Tải gói mới và xác minh chữ ký/hạn.
- 3. Cài và chuyển phiên bản; gói cũ lưu trữ.
- 4. Đánh dấu kết quả phụ thuộc là stale.
- 5. Thông báo user.

**Luồng thay thế:**

- A1: Tải gói không đủ dung lượng → hoãn và nhắc lại.
- A2: User đổi phạm vi → kiểm tra gói của phạm vi mới.

**Luồng ngoại lệ:**

- E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- E2: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-LEG-03 – Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Law Pack Engine |
| Tiền điều kiện | Đã cài Law Pack mới. |
| Hậu điều kiện | Nhận định cũ giữ, nhận định mới có thể tạo. |
| UC liên quan | Phụ thuộc: UC-LEG-02<br>Liên quan: UC-IMP-01, UC-DSH-02 |
| Luồng nghiệp vụ | FL-03 |

**Luồng chính:**

- 1. Hệ thống so sánh phiên bản.
- 2. Xác định nhận định bị ảnh hưởng.
- 3. Gắn nhãn thay đổi.
- 4. Gửi thông báo.
- 5. User xem chi tiết và có thể hỏi Rights Agent.

**Luồng thay thế:**

- A1: Không ảnh hưởng → thông báo "không đổi".
- A2: Một phần bị ảnh hưởng → hiển thị phần đổi và đề nghị tính lại.

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.

### AGT – Rights Agent

#### UC-AGT-01 – Hỏi đáp có kiểm chứng với Rights Agent

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | GuardProof, Law Pack Engine |
| Tiền điều kiện | Có dữ liệu liên quan. |
| Hậu điều kiện | Phiên hội thoại lưu cục bộ. |
| UC liên quan | Phụ thuộc: UC-LEG-01<br>Liên quan: UC-AGT-02, UC-SUP-01 |
| Luồng nghiệp vụ | FL-12 |

**Luồng chính:**

- 1. User nhập câu hỏi.
- 2. Agent chọn quy trình có kiểm soát (hiểu hợp đồng/kiểm kỳ lương/tra cứu quyền/xác định chứng cứ thiếu).
- 3. Công cụ tính và GuardProof kiểm chứng.
- 4. Agent diễn đạt bằng mẫu đã duyệt và nêu mệnh đề đã kiểm.
- 5. Nếu thiếu dữ liệu: hỏi đúng thông tin cần và đề nghị chuyển chuyên viên.

**Luồng thay thế:**

- A1: Giọng nói không nhận dạng được → nhập tay.

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- E2: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- E3: Tài liệu chứa chỉ dẫn độc hại → bỏ qua chỉ dẫn (chống chèn lệnh).

#### UC-AGT-02 – Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Rights Agent |
| Tiền điều kiện | Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi. |
| Hậu điều kiện | Nháp hoặc hành động đã thực hiện. |
| UC liên quan | Phụ thuộc: UC-AGT-01<br>Liên quan: UC-PAY-03, UC-SUP-01 |
| Luồng nghiệp vụ | FL-12 |

**Luồng chính:**

- 1. Chọn 'Soạn nháp'.
- 2. Agent sinh nháp song ngữ.
- 3. User sửa.
- 4. User xác nhận hành động.
- 5. Thực hiện (sao chép/gửi qua UC-SHR-01/UC-SUP-01).

**Luồng thay thế:**

- A1: User hủy → lưu nháp.
- A2: User chỉ sao chép → không ghi nhận gửi.

**Luồng ngoại lệ:**

- E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.
- E2: Văn bản chứa khẳng định chưa được kiểm chứng → Agent loại hoặc gắn nhãn "chưa kiểm chứng" trước khi cho phép gửi.

#### UC-AGT-03 – Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Danh bạ kênh hỗ trợ |
| Tiền điều kiện | Cuộc hội thoại chứa dấu hiệu ép buộc, đe dọa hoặc trả đũa; đã có danh bạ kênh hỗ trợ đã xác minh (UC-ADM-07). |
| Hậu điều kiện | User được biết kênh an toàn. |
| UC liên quan | Phụ thuộc: UC-AGT-01<br>Liên quan: UC-SUP-01, UC-ADM-07, UC-SUP-14 |
| Luồng nghiệp vụ | FL-12 |

**Luồng chính:**

- 1. Agent nhận diện dấu hiệu.
- 2. Hiển thị thông điệp an toàn.
- 3. Đưa kênh hỗ trợ đã xác minh.
- 4. User chọn liên hệ hoặc bỏ qua.
- 5. Có thể chuyển UC-SUP-01.

**Luồng thay thế:**

- A1: User không muốn liên hệ → ghi nhận lựa chọn, không ép buộc.
- A2: User muốn chuyển ca → UC-SUP-01.

**Luồng ngoại lệ:**

- E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.

### SUP – Support Center & Support Workspace

#### UC-SUP-01 – Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Máy chủ Z2; R02 (Theo dõi) |
| Tiền điều kiện | User có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh. |
| Hậu điều kiện | Ca mới trong hàng đợi. |
| UC liên quan | Phụ thuộc: UC-SHR-01<br>Liên quan: UC-SUP-03, UC-SUP-14 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. User mở Hỗ trợ và chọn "Tạo yêu cầu".
- 2. Nhập mô tả vấn đề bằng ngôn ngữ của mình.
- 3. Chọn hoặc tạo gói chia sẻ (UC-SHR-01) và xem trước bản đã che.
- 4. Xác nhận gửi; hệ thống mã hóa và gửi qua Cổng đồng ý.
- 5. Hệ thống tạo ca ở trạng thái Mới, vào hàng đợi và thông báo cho user mã ca.

**Luồng thay thế:**

- A1: Gửi từ Rights Agent ("Chuyển cho chuyên viên") → mô tả được điền sẵn, user xác nhận.
- A2: Chưa có gói chia sẻ → user chỉ gửi mô tả, ca ghi "chưa có hồ sơ đính kèm".

**Luồng ngoại lệ:**

- E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- E2: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-SUP-02 – Theo dõi ca và trả lời yêu cầu bổ sung/giải thích

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Chuyên viên; R02 (Phối hợp) |
| Tiền điều kiện | Ca đang mở; user nhận được yêu cầu bổ sung hoặc giải thích. |
| Hậu điều kiện | Phản hồi ghi nhận. |
| UC liên quan | Phụ thuộc: UC-SUP-01<br>Liên quan: UC-SUP-07 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. User nhận thông báo có phản hồi trên ca.
- 2. Mở ca và đọc yêu cầu/giải thích của chuyên viên.
- 3. Trả lời bằng văn bản hoặc chọn thêm mục chứng cứ để chia sẻ (qua grant hiện có hoặc grant mới).
- 4. Gửi phản hồi; hệ thống đổi trạng thái ca sang Đã phản hồi.
- 5. Hệ thống thông báo chuyên viên phụ trách.

**Luồng thay thế:**

- A1: User thu hồi grant → ca chuyển chỉ đọc metadata, chuyên viên không còn xem được nội dung.
- A2: User không trả lời → ca giữ Chờ người dùng; nhắc theo quy tắc (đã chốt, xem DEC-31).

**Luồng ngoại lệ:**

- E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.

#### UC-SUP-03 – Tiếp nhận ca và phân loại hàng đợi

| Mục | Nội dung |
|---|---|
| Actor chính | Chuyên viên |
| Actor/Role phối hợp | Hàng đợi (Z2) |
| Tiền điều kiện | Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ. |
| Hậu điều kiện | Ca gán cho chuyên viên. |
| UC liên quan | Phụ thuộc: UC-SUP-01<br>Liên quan: UC-SUP-04, UC-SUP-05 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. Mở Hàng đợi ca, hệ thống chỉ hiển thị ca trong tổ chức và quyền của người dùng.
- 2. Lọc/sắp xếp theo trạng thái, ưu tiên, thời hạn grant.
- 3. Chọn một ca để xem tóm tắt (metadata, loại vấn đề, hạn grant).
- 4. Bấm "Nhận ca" (hoặc quản lý giám sát chỉ xem).
- 5. Ca chuyển sang Đang xem; ghi nhật ký tiếp nhận.

**Luồng thay thế:**

- A1: Ca cần tư cách hành nghề → chuyển UC-SUP-11.
- A2: Ca đã có người nhận → hiển thị người đang phụ trách, không cho nhận trùng.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- E2: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-SUP-04 – Phân công, đặt ưu tiên và chuyển ca

| Mục | Nội dung |
|---|---|
| Actor chính | Quản lý ca |
| Actor/Role phối hợp | Chuyên viên |
| Tiền điều kiện | Quản lý ca có quyền trong tổ chức; ca đang mở. |
| Hậu điều kiện | Ca được phân công. |
| UC liên quan | Phụ thuộc: UC-SUP-03<br>Liên quan: UC-SUP-11 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. Quản lý chọn ca trong hàng đợi.
- 2. Chọn người xử lý trong tổ chức (đang hoạt động, đủ tư cách).
- 3. Đặt mức ưu tiên và ghi chú.
- 4. Lưu; hệ thống kiểm tra grant còn hiệu lực với người nhận mới.
- 5. Thông báo người nhận và ghi nhật ký phân công.

**Luồng thay thế:**

- A1: Chuyển sang tổ chức khác → cần grant mới của user, ca hiện tại chuyển chỉ đọc.
- A2: Người nhận mới không có quyền với phạm vi grant → chặn và báo lý do.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-SUP-05 – Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm

| Mục | Nội dung |
|---|---|
| Actor chính | Chuyên viên |
| Actor/Role phối hợp | Cổng đồng ý |
| Tiền điều kiện | Grant còn hạn; chuyên viên đã nhận ca. |
| Hậu điều kiện | Ca đã đọc; audit ghi lại. |
| UC liên quan | Phụ thuộc: UC-SUP-03<br>Liên quan: UC-SUP-06 |
| Luồng nghiệp vụ | FL-01, FL-02 |

**Luồng chính:**

- 1. Chuyên viên mở ca đang phụ trách.
- 2. Hệ thống giải mã gói bằng khóa của chuyên viên (Z2).
- 3. Hiển thị các mục được chia sẻ với nhãn Khớp/Lệch/Chưa đủ dữ liệu.
- 4. Hệ thống xác minh cam kết mã băm của từng mục.
- 5. Chuyên viên đánh dấu mục cần rà soát; ghi nhật ký mở ca.

**Luồng thay thế:**

- A1: Trường user giữ kín → chỉ xác minh cam kết mã băm, không xem nội dung.
- A2: Gói đã được thay bằng gói mới → mở phiên bản mới nhất và giữ lịch sử.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- E2: Cam kết không khớp → cảnh báo, không dùng mục đó làm căn cứ, ghi nhật ký.

#### UC-SUP-06 – Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant

| Mục | Nội dung |
|---|---|
| Actor chính | Chuyên viên |
| Actor/Role phối hợp | GuardProof |
| Tiền điều kiện | Đã mở ca; dữ liệu nằm trong phạm vi grant. |
| Hậu điều kiện | Nhận xét ca. |
| UC liên quan | Phụ thuộc: UC-SUP-05<br>Liên quan: UC-SUP-07, UC-SUP-08 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. Chọn loại rà soát (hợp đồng, lương, chi phí, chứng cứ).
- 2. Xem kết quả đối chiếu do hệ thống đã tính trên máy người dùng.
- 3. Mở căn cứ (UC-GRD-01) của từng hạng mục.
- 4. Ghi nhận xét và đánh dấu hạng mục cần hỏi thêm.
- 5. Quyết định: yêu cầu bổ sung (UC-SUP-07), chuyển chuyên gia (UC-SUP-11) hoặc lập hồ sơ kiểm chứng (UC-SUP-08).

**Luồng thay thế:**

- A1: Thiếu dữ liệu → yêu cầu bổ sung thay vì kết luận.
- A2: Hạng mục ngoài phạm vi grant → hệ thống không hiển thị và ghi nhận cần grant mới.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- E2: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.

#### UC-SUP-07 – Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng

| Mục | Nội dung |
|---|---|
| Actor chính | Chuyên viên |
| Actor/Role phối hợp | Người dùng |
| Tiền điều kiện | Chuyên viên đã rà soát; ca đang Đang xử lý. |
| Hậu điều kiện | Phản hồi đã gửi, có nhật ký. |
| UC liên quan | Phụ thuộc: UC-SUP-06<br>Liên quan: UC-SUP-02 |
| Luồng nghiệp vụ | FL-01, FL-07 |

**Luồng chính:**

- 1. Chuyên viên chọn mẫu phản hồi phù hợp.
- 2. Soạn nội dung, nêu rõ mục cần bổ sung và lý do.
- 3. Hệ thống chạy checklist an toàn (không cam kết kết quả pháp lý, không yêu cầu dữ liệu ngoài phạm vi grant).
- 4. Gửi tới user qua kênh trong ứng dụng.
- 5. Ca chuyển Chờ người dùng; user nhận thông báo (UC-DSH-02).

**Luồng thay thế:**

- A1: Lưu nháp để gửi sau.
- A2: Quản lý ca duyệt trước khi gửi với ca nhạy cảm (đã chốt, xem DEC-34).

**Luồng ngoại lệ:**

- E1: Checklist chưa đạt → chặn gửi, nêu mục chưa đạt.
- E2: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-SUP-08 – Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói

| Mục | Nội dung |
|---|---|
| Actor chính | Chuyên viên |
| Actor/Role phối hợp | GuardProof |
| Tiền điều kiện | Đã rà soát; có kết quả cần chứng minh. |
| Hậu điều kiện | Gói kiểm chứng. |
| UC liên quan | Phụ thuộc: UC-SUP-06<br>Liên quan: UC-SUP-12 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. Mở Hồ sơ kiểm chứng của ca.
- 2. Xem từng mệnh đề cùng căn cứ và mức kiểm chứng.
- 3. Bấm "Xác minh lại" để chạy lại trên dữ liệu được chia sẻ.
- 4. Loại bỏ hoặc gắn nhãn mệnh đề không đủ nguồn.
- 5. Xuất gói kiểm chứng; chuyển sang đóng ca (UC-SUP-12) khi đủ.

**Luồng thay thế:**

- A1: Mệnh đề không đủ nguồn → Từ chối.
- A2: Chuyên gia pháp lý ký xác nhận thêm (UC-SUP-11).

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.
- E2: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.

#### UC-SUP-09 – Rà soát lịch chuyển tiếp và phản ví dụ

| Mục | Nội dung |
|---|---|
| Actor chính | Chuyên viên |
| Actor/Role phối hợp | RCN |
| Tiền điều kiện | Có kế hoạch RCN được chia sẻ trong grant. |
| Hậu điều kiện | Giải thích gửi user. |
| UC liên quan | Phụ thuộc: UC-RCN-01<br>Liên quan: UC-SUP-07 |
| Luồng nghiệp vụ | FL-07 |

**Luồng chính:**

- 1. Chuyên viên mở Rà soát lịch.
- 2. Xem trạng thái từng ngày của từng kịch bản.
- 3. Thêm kịch bản/phản ví dụ nếu cần.
- 4. Soạn giải thích cho user.
- 5. Gửi cùng lịch và phản ví dụ đính kèm.

**Luồng thay thế:**

- A1: Lưu nháp.
- A2: Chuyển chuyên gia nếu cần ý kiến pháp lý.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-SUP-10 – Tra cứu luật theo phạm vi và Kho phản ví dụ

| Mục | Nội dung |
|---|---|
| Actor chính | Chuyên viên |
| Actor/Role phối hợp | Law Pack Engine |
| Tiền điều kiện | Đã đăng nhập; tổ chức được cấp quyền tra cứu. |
| Hậu điều kiện | Kết quả tra cứu. |
| UC liên quan | Phụ thuộc: UC-SUP-03<br>Liên quan: UC-SUP-11 |
| Luồng nghiệp vụ | FL-12 |

**Luồng chính:**

- 1. Chọn Tra cứu luật.
- 2. Chọn phạm vi và nhập câu tra cứu.
- 3. Hệ thống trả kết quả từ gói luật đã duyệt và Kho phản ví dụ.
- 4. Xem căn cứ và phiên bản áp dụng.
- 5. Lưu kết quả vào ghi chú ca.

**Luồng thay thế:**

- A1: Ngoài phạm vi chuyên môn → chuyển chuyên gia.
- A2: Không có kết quả → nêu "chưa có dữ liệu phạm vi này".

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.

#### UC-SUP-11 – Chuyển ca cho chuyên gia pháp lý và nhận ý kiến

| Mục | Nội dung |
|---|---|
| Actor chính | Chuyên viên / Chuyên gia |
| Actor/Role phối hợp | Quản lý ca |
| Tiền điều kiện | Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép. |
| Hậu điều kiện | Ý kiến chuyên gia. |
| UC liên quan | Phụ thuộc: UC-SUP-06<br>Liên quan: UC-SUP-07 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. Chuyên viên chọn "Chuyển chuyên gia" và nêu câu hỏi.
- 2. Chuyên gia nhận ca và xem gói trong phạm vi grant.
- 3. Chuyên gia cho ý kiến, có thể yêu cầu bổ sung.
- 4. Ý kiến gắn vào ca, ghi nhật ký.
- 5. Chuyên viên dùng ý kiến để phản hồi user (UC-SUP-07).

**Luồng thay thế:**

- A1: Chuyên gia từ chối → chuyển chuyên gia khác.
- A2: Cần grant mở rộng → yêu cầu user cấp thêm (UC-SUP-02).

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-SUP-12 – Đóng/mở lại ca và báo cáo ca

| Mục | Nội dung |
|---|---|
| Actor chính | Chuyên viên / Quản lý |
| Actor/Role phối hợp | Người dùng |
| Tiền điều kiện | Ca đã xử lý và phản hồi user; checklist đóng ca đạt. |
| Hậu điều kiện | Ca đóng. |
| UC liên quan | Phụ thuộc: UC-SUP-08<br>Liên quan: UC-SUP-13 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. Chuyên viên đề nghị đóng ca với lý do.
- 2. Quản lý ca xem lại kết quả và checklist.
- 3. Quản lý phê duyệt hoặc trả lại.
- 4. Ca chuyển Đã đóng; grant hết hiệu lực theo cấu hình.
- 5. Báo cáo ca cập nhật; thông báo user.

**Luồng thay thế:**

- A1: Mở lại ca cần grant mới của user.
- A2: Quản lý trả lại → chuyên viên bổ sung.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-SUP-13 – Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức

| Mục | Nội dung |
|---|---|
| Actor chính | Quản lý |
| Actor/Role phối hợp | Admin tổ chức |
| Tiền điều kiện | Quản lý được ủy quyền; dữ liệu chỉ ở dạng tổng hợp/metadata. |
| Hậu điều kiện | Báo cáo. |
| UC liên quan | Phụ thuộc: UC-SUP-12<br>Liên quan: UC-ADM-02 |
| Luồng nghiệp vụ | FL-01 |

**Luồng chính:**

- 1. Chọn loại báo cáo ca.
- 2. Chọn kỳ và bộ lọc.
- 3. Xem hoặc xuất báo cáo (không có nội dung hồ sơ cá nhân).
- 4. Quản lý mẫu phản hồi (thêm/sửa/ngừng dùng).
- 5. Quản lý nhóm/thành viên của tổ chức.

**Luồng thay thế:**

- A1: Ngoài phạm vi tổ chức → từ chối.
- A2: Báo cáo cho nhà tài trợ chưa có đặc tả → xem Gap.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-SUP-14 – Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Registry danh bạ (Z3); quản trị tại UC-ADM-07; R02 (Theo dõi) |
| Tiền điều kiện | Có bối cảnh việc làm hoặc user tự chọn quốc gia. |
| Hậu điều kiện | Không đổi dữ liệu nghiệp vụ. |
| UC liên quan | Phụ thuộc: UC-AUT-03<br>Liên quan: UC-SUP-01, UC-ADM-07, UC-AGT-01, UC-AGT-03 |
| Luồng nghiệp vụ | FL-15 |

**Luồng chính:**

- 1. Người dùng mở Tìm kênh hỗ trợ.
- 2. Hệ thống điền sẵn quốc gia từ bối cảnh việc làm; người dùng chọn ngôn ngữ và loại hỗ trợ.
- 3. Hệ thống tra danh bạ đã xác minh và hiển thị kết quả.
- 4. Người dùng xem chi tiết kênh và chọn Chuẩn bị với Rights Agent hoặc Gửi yêu cầu (UC-SUP-01).

**Luồng thay thế:**

- A1: Có dấu hiệu ép buộc/đe dọa → hiển thị ngay hướng dẫn an toàn (UC-AGT-03) trước danh sách.
- A2: Ngoại tuyến → dùng bản danh bạ đã lưu cục bộ, ghi rõ ngày cập nhật.

**Luồng ngoại lệ:**

- E1: Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ → hiển thị Chưa có dữ liệu, không gợi ý kênh chưa xác minh.
- E2: Danh bạ hết hạn → hiển thị cảnh báo, vẫn cho xem.

### TWN – Salary Twin

#### UC-TWN-01 – Mô phỏng kịch bản thu nhập – chi phí

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Có dữ liệu thu nhập và chi phí tối thiểu. |
| Hậu điều kiện | Kịch bản lưu. |
| UC liên quan | Phụ thuộc: UC-CON-02<br>Liên quan: UC-DBT-03 |
| Luồng nghiệp vụ | FL-11 |

**Luồng chính:**

- 1. Chọn hoặc tạo kịch bản.
- 2. Điều chỉnh giả định (giờ làm thêm, tỷ giá, gửi về, chi phí).
- 3. Hệ thống tính bằng số thập phân chính xác, không làm tròn trung gian.
- 4. Hiển thị tiền còn lại và cơ cấu thu chi, ghi rõ giả định.
- 5. Lưu kịch bản để so sánh.

**Luồng thay thế:**

- A1: Thiếu lãi vay → nhãn "ước tính không lãi".
- A2: Thiếu tỷ giá → không quy đổi, hiển thị riêng từng loại tiền.

**Luồng ngoại lệ:**

- E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.

#### UC-TWN-02 – So sánh lời đề nghị việc làm nhiều quốc gia

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Law Pack Engine |
| Tiền điều kiện | Có ít nhất hai lời đề nghị. |
| Hậu điều kiện | So sánh lưu. |
| UC liên quan | Phụ thuộc: UC-TWN-01<br>Liên quan: UC-CON-04 |
| Luồng nghiệp vụ | FL-11 |

**Luồng chính:**

- 1. Thêm từng lời đề nghị với quốc gia và điều kiện.
- 2. Hệ thống nạp quy tắc theo Law Pack từng quốc gia.
- 3. Tính thu nhập dự kiến sau chi phí.
- 4. Hiển thị khác biệt và điểm chưa đủ dữ liệu.
- 5. Lưu so sánh.

**Luồng thay thế:**

- A1: Thiếu Law Pack một quốc gia → nêu giới hạn, không kết luận.
- A2: Khác tiền tệ → quy đổi theo tỷ giá user nhập.

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.

### CST – Cost Ledger

#### UC-CST-01 – Ghi nhận và phân loại chi phí di cư

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Evidence Vault |
| Tiền điều kiện | Có hồ sơ và ngữ cảnh việc làm. |
| Hậu điều kiện | Khoản chi lưu. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-CST-02, UC-TWN-01 |
| Luồng nghiệp vụ | FL-11 |

**Luồng chính:**

- 1. Bấm "Thêm khoản".
- 2. Nhập loại, số tiền, tiền tệ, ngày, bên nhận.
- 3. Đính biên lai (ảnh) nếu có; đưa vào Evidence Log.
- 4. Chọn trạng thái Dự kiến/Đã trả/Hoàn lại.
- 5. Hệ thống cập nhật tổng theo từng loại tiền.

**Luồng thay thế:**

- A1: Không cộng hai loại tiền khi chưa có tỷ giá.
- A2: Khoản đã hoàn → ghi nhận khoản hoàn liên kết.

**Luồng ngoại lệ:**

- E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.

#### UC-CST-02 – Đối chiếu khoản phí với hợp đồng và quy tắc hành lang

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Law Pack Engine |
| Tiền điều kiện | Có khoản chi và Law Pack/hợp đồng liên quan. |
| Hậu điều kiện | Trạng thái đối chiếu. |
| UC liên quan | Phụ thuộc: UC-CST-01<br>Liên quan: UC-AGT-01 |
| Luồng nghiệp vụ | FL-11 |

**Luồng chính:**

- 1. Chọn khoản chi cần đối chiếu.
- 2. Hệ thống tìm quy tắc về phí theo phạm vi.
- 3. Đối chiếu với hợp đồng và quy tắc (không kết luận hợp pháp).
- 4. Hiển thị trạng thái và mục "Cần bổ sung".
- 5. Cho phép hỏi Rights Agent hoặc chuyển hỗ trợ.

**Luồng thay thế:**

- A1: Không có quy tắc → "Chưa đủ dữ liệu".
- A2: Hợp đồng chưa nhập → gợi ý nhập hợp đồng (UC-CON-01).

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.

### DBT – Debt & Family

#### UC-DBT-01 – Quản lý sổ khoản vay và lịch trả nợ

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Có hồ sơ. |
| Hậu điều kiện | Lịch trả lưu. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-DBT-02, UC-DBT-03 |
| Luồng nghiệp vụ | FL-11 |

**Luồng chính:**

- 1. Thêm khoản vay.
- 2. Nhập số gốc, lãi suất, kỳ hạn, ngày trả.
- 3. Hệ thống tính lịch trả nợ.
- 4. Hiển thị dư nợ và kỳ tới.
- 5. Lưu và nhắc hạn (nếu bật).

**Luồng thay thế:**

- A1: Thiếu lãi → ghi chú "không lãi".
- A2: Trả trước hạn → tính lại lịch.

**Luồng ngoại lệ:**

- E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.

#### UC-DBT-02 – Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Salary Twin |
| Tiền điều kiện | Có thông tin thu nhập. |
| Hậu điều kiện | Kế hoạch lưu. |
| UC liên quan | Phụ thuộc: UC-DBT-01<br>Liên quan: UC-DBT-04 |
| Luồng nghiệp vụ | FL-11 |

**Luồng chính:**

- 1. Thêm mục tiêu (gửi về, quỹ dự phòng, tiết kiệm).
- 2. Chọn người nhận (nếu có).
- 3. Phân bổ từ thu nhập.
- 4. Lưu kế hoạch.
- 5. Hiển thị tiến độ so với mục tiêu.

**Luồng thay thế:**

- A1: Hệ thống không cung cấp dịch vụ chuyển tiền; chỉ lập kế hoạch.
- A2: Thu nhập thiếu → "Chưa đủ dữ liệu".

**Luồng ngoại lệ:**

- E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.

#### UC-DBT-03 – Kiểm tra chịu áp lực kế hoạch trả nợ

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Salary Twin |
| Tiền điều kiện | Có khoản vay. |
| Hậu điều kiện | Kết quả kiểm tra. |
| UC liên quan | Phụ thuộc: UC-DBT-01, UC-TWN-01<br>Liên quan: — |
| Luồng nghiệp vụ | FL-11 |

**Luồng chính:**

- 1. Chọn kiểm tra áp lực.
- 2. Nhập khoảng thu nhập min–max.
- 3. Hệ thống chạy các kịch bản trong khoảng.
- 4. Hiển thị kịch bản không đủ trả.
- 5. Lưu kết quả.

**Luồng thay thế:**

- A1: Khoảng min>max → báo lỗi.

**Luồng ngoại lệ:**

- E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.

#### UC-DBT-04 – Mời người thân và cấp quyền xem theo từng mục

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Cổng đồng ý |
| Tiền điều kiện | Có dữ liệu để chia sẻ; user đã có tài khoản. |
| Hậu điều kiện | Grant gia đình. |
| UC liên quan | Phụ thuộc: UC-DBT-02<br>Liên quan: UC-DBT-06 |
| Luồng nghiệp vụ | FL-05 |

**Luồng chính:**

- 1. Bấm "Mời người thân".
- 2. Chọn các mục được xem (từng mục).
- 3. Đặt thời hạn.
- 4. Xem trước dữ liệu người thân sẽ thấy.
- 5. Gửi lời mời; tạo grant.

**Luồng thay thế:**

- A1: Người thân chưa có ứng dụng → tạo mã mời.
- A2: Mặc định thời hạn khác nhau trong báo cáo → xem Gap.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-DBT-05 – Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Máy chủ Z2 |
| Tiền điều kiện | Đã có grant người thân. |
| Hậu điều kiện | Quyền cập nhật. |
| UC liên quan | Phụ thuộc: UC-DBT-04<br>Liên quan: UC-SHR-02 |
| Luồng nghiệp vụ | FL-05 |

**Luồng chính:**

- 1. Chọn người thân.
- 2. Xem nhật ký truy cập.
- 3. Chọn Gia hạn hoặc Thu hồi.
- 4. Xác nhận.
- 5. Cập nhật grant và ghi nhật ký.

**Luồng thay thế:**

- A1: Thu hồi tất cả.

**Luồng ngoại lệ:**

- E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.

#### UC-DBT-06 – Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ

| Mục | Nội dung |
|---|---|
| Actor chính | Người thân |
| Actor/Role phối hợp | Cổng đồng ý |
| Tiền điều kiện | Người thân nhận được lời mời còn hạn. |
| Hậu điều kiện | Xem dữ liệu. |
| UC liên quan | Phụ thuộc: UC-DBT-04<br>Liên quan: — |
| Luồng nghiệp vụ | FL-05 |

**Luồng chính:**

- 1. Nhận lời mời.
- 2. Xác thực danh tính người thân.
- 3. Chấp nhận lời mời.
- 4. Xem dữ liệu chỉ đọc trong phạm vi.
- 5. Quyền hết hạn thì mất truy cập.

**Luồng thay thế:**

- A1: Từ chối lời mời.
- A2: Hết hạn → mời lại.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

### RAD – Wage Radar

#### UC-RAD-01 – Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý)

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Cổng đồng ý Z1 |
| Tiền điều kiện | Đã có kết quả đối chiếu hợp lệ. |
| Hậu điều kiện | Đồng ý được lưu; mọi gói gửi đều qua UC-RAD-02. |
| UC liên quan | Phụ thuộc: UC-PAY-02<br>Liên quan: UC-RAD-02, UC-SEC-03 |
| Luồng nghiệp vụ | FL-04 |

**Luồng chính:**

- 1. User mở Ra-đa lương – quyền tham gia.
- 2. Đọc giải thích dữ liệu đóng góp, không gửi dữ liệu thô.
- 3. Bật từng nhóm thông tin; xem 'Gói sẽ gửi (xem trước)'.
- 4. Chọn chế độ (A đang dùng; B bị chặn).
- 5. Bấm 'Bật chia sẻ'; hệ thống ghi lịch sử đồng ý.

**Luồng thay thế:**

- A1: Bấm 'Thu hồi đồng ý' → dừng gửi từ kỳ kế tiếp; dữ liệu đã tổng hợp không rút lại được từng cá nhân (cần nêu rõ cho user).
- A2: Tắt từng trường → hiệu lực từ kỳ kế tiếp.

**Luồng ngoại lệ:**

- E1: Chế độ B chưa đủ điều kiện → chặn và giải thích.
- E2: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.

#### UC-RAD-02 – Gửi báo cáo ẩn danh qua Cổng gửi ra

| Mục | Nội dung |
|---|---|
| Actor chính | Hệ thống (thay mặt User) |
| Actor/Role phối hợp | Cổng Z1, Máy chủ Z2 |
| Tiền điều kiện | Đồng ý còn hiệu lực; kết quả đủ điều kiện tham gia. |
| Hậu điều kiện | Báo cáo được Z2 lưu theo thời hạn. |
| UC liên quan | Phụ thuộc: UC-RAD-01<br>Liên quan: UC-RAD-05 |
| Luồng nghiệp vụ | FL-04 |

**Luồng chính:**

- 1. Đến kỳ gửi.
- 2. Hệ thống lọc bản ghi.
- 3. Làm nhiễu trên máy.
- 4. Gửi qua Z1.
- 5. Ghi nhật ký.

**Luồng thay thế:**

- A1: Rút đồng ý trước kỳ → bỏ qua.

**Luồng ngoại lệ:**

- E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.
- E2: Vượt ngân sách ε → không gửi.

#### UC-RAD-03 – Xem tín hiệu tập thể đã qua chính sách công bố

| Mục | Nội dung |
|---|---|
| Actor chính | User / Chuyên viên |
| Actor/Role phối hợp | Bộ tổng hợp; R02 (Theo dõi) |
| Tiền điều kiện | Radar có dữ liệu đủ điều kiện. |
| Hậu điều kiện | Không đổi dữ liệu. |
| UC liên quan | Phụ thuộc: UC-RAD-05<br>Liên quan: — |
| Luồng nghiệp vụ | FL-04 |

**Luồng chính:**

- 1. Mở Ra-đa lương – tín hiệu tập thể.
- 2. Hệ thống tải các ô đã công bố.
- 3. Hiển thị khoảng và cỡ mẫu.
- 4. Ẩn ô n<k.
- 5. Hiển thị so sánh cục bộ.

**Luồng thay thế:**

- A1: Dữ liệu mô phỏng → gắn nhãn 'Mô phỏng'.
- A2: Ô dưới ngưỡng k → hiển thị "ẩn – dưới ngưỡng".

**Luồng ngoại lệ:**

- E1: Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.

#### UC-RAD-04 – Quản trị chính sách Wage Radar

| Mục | Nội dung |
|---|---|
| Actor chính | Security & Audit Admin |
| Actor/Role phối hợp | Bộ tổng hợp |
| Tiền điều kiện | Được cấp quyền. |
| Hậu điều kiện | Chính sách mới. |
| UC liên quan | Phụ thuộc: UC-AUD-02<br>Liên quan: UC-RAD-05 |
| Luồng nghiệp vụ | FL-04 |

**Luồng chính:**

- 1. Mở chính sách Wage Radar.
- 2. Chỉnh tham số (k, ε, chu kỳ, nhóm được công bố).
- 3. Mô phỏng tác động trên dữ liệu tổng hợp.
- 4. Gửi phê duyệt theo quy định tách vai (đã chốt, xem DEC-32).
- 5. Sau khi xác nhận → áp dụng; ghi nhật ký audit.

**Luồng thay thế:**

- A1: Giảm k dưới ngưỡng an toàn → chặn.
- A2: Chế độ B (bị chặn trong báo cáo) → không cho bật.

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-RAD-05 – Tổng hợp và công bố tín hiệu theo ngưỡng

| Mục | Nội dung |
|---|---|
| Actor chính | Hệ thống |
| Actor/Role phối hợp | Z2 |
| Tiền điều kiện | Báo cáo đủ. |
| Hậu điều kiện | Ô công bố. |
| UC liên quan | Phụ thuộc: UC-RAD-02<br>Liên quan: UC-RAD-03 |
| Luồng nghiệp vụ | FL-04 |

**Luồng chính:**

- 1. Nhận báo cáo qua Cổng.
- 2. Loại bản trùng/không hợp lệ.
- 3. Cộng dồn theo ô (ngành, vùng, kỳ).
- 4. Áp ngưỡng k và ngân sách ε.
- 5. Công bố ô đủ điều kiện; ghi nhật ký tổng hợp.

**Luồng thay thế:**

- A1: Ô dưới ngưỡng ẩn.

**Luồng ngoại lệ:**

- E1: Cạn ngân sách → dừng công bố.

### SEC – Bảo mật & Quyền riêng tư (User)

#### UC-SEC-01 – Thiết lập khóa ứng dụng, khóa truy cập và thiết bị

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Đã hoàn tất onboarding; thiết bị hỗ trợ phương thức khóa. |
| Hậu điều kiện | Khóa bật. |
| UC liên quan | Phụ thuộc: UC-AUT-01<br>Liên quan: UC-SEC-02, UC-AUT-04 |
| Luồng nghiệp vụ | FL-13 |

**Luồng chính:**

- 1. Mở Bảo mật.
- 2. Chọn phương thức khóa ứng dụng.
- 3. Xác thực lại để xác nhận.
- 4. Thêm hoặc gỡ thiết bị.
- 5. Lưu; ghi lịch sử bảo mật cục bộ.

**Luồng thay thế:**

- A1: Thêm thiết bị mới → xác thực từ thiết bị cũ.
- A2: Quên khóa → dùng cụm khôi phục (UC-SEC-02).

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-SEC-02 – Tạo, lưu và kiểm tra cụm khôi phục

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Local Core |
| Tiền điều kiện | Đã thiết lập khóa. |
| Hậu điều kiện | Cụm khôi phục đã ghi. |
| UC liên quan | Phụ thuộc: UC-SEC-01<br>Liên quan: — |
| Luồng nghiệp vụ | FL-13 |

**Luồng chính:**

- 1. Mở Khôi phục.
- 2. Hệ thống hiển thị cụm khôi phục một lần.
- 3. User xác nhận đã lưu an toàn.
- 4. Hệ thống kiểm tra bằng cách yêu cầu nhập lại một phần.
- 5. Nhắc thêm thiết bị dự phòng.

**Luồng thay thế:**

- A1: Thêm thiết bị dự phòng thay cho cụm khôi phục.
- A2: User bỏ qua → hiển thị cảnh báo mất dữ liệu nếu mất thiết bị.

**Luồng ngoại lệ:**

- E1: Mất cả thiết bị và cụm khôi phục → không thể khôi phục dữ liệu (theo thiết kế riêng tư).

#### UC-SEC-03 – Quản lý quyền riêng tư và đồng ý

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Cổng đồng ý |
| Tiền điều kiện | Đã có hồ sơ. |
| Hậu điều kiện | Cài đặt lưu. |
| UC liên quan | Phụ thuộc: UC-AUT-02<br>Liên quan: UC-RAD-01 |
| Luồng nghiệp vụ | FL-13 |

**Luồng chính:**

- 1. Mở Quyền riêng tư.
- 2. Xem trạng thái từng quyền đồng ý.
- 3. Bật/tắt và đọc mô tả hệ quả.
- 4. Xác nhận thay đổi.
- 5. Lưu; ghi lịch sử đồng ý.

**Luồng thay thế:**

- A1: Rút đồng ý → dừng gửi ngay; dữ liệu đã gửi không thể thu hồi theo thiết kế ẩn danh (đã chốt, xem DEC-30).
- A2: Tự động chụp (Hình 20) xung đột nguyên tắc riêng tư → xem Gap.

**Luồng ngoại lệ:**

- E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-SEC-04 – Xuất toàn bộ dữ liệu và xóa dữ liệu

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Máy chủ Z2 |
| Tiền điều kiện | Xác thực lại. |
| Hậu điều kiện | Dữ liệu xuất/xóa. |
| UC liên quan | Phụ thuộc: UC-SEC-01<br>Liên quan: UC-EVI-04 |
| Luồng nghiệp vụ | FL-13 |

**Luồng chính:**

- 1. Chọn Xuất hoặc Xóa dữ liệu.
- 2. Chọn phạm vi.
- 3. Xác thực lại.
- 4. Xác nhận hệ quả; thực hiện.
- 5. Thông báo kết quả; xóa cục bộ gắn dấu tombstone.

**Luồng thay thế:**

- A1: Hủy trước khi xác nhận → không đổi gì.
- A2: Xóa tài khoản máy chủ nhưng giữ dữ liệu cục bộ.

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- E2: Xung đột với chuỗi băm bất biến → chỉ xóa nội dung, giữ mã băm (đã chốt, xem DEC-26).

### ERR – Employment Rights Reconstruction (nâng cấp)

#### UC-ERR-01 – Dựng lại quyền lợi (Rights Reconstruction)

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | MG-Reconcile, GuardProof; R02 (Kiểm tra) |
| Tiền điều kiện | Có kết quả đối chiếu. |
| Hậu điều kiện | Kết quả lưu. |
| UC liên quan | Phụ thuộc: UC-PAY-02<br>Liên quan: UC-ERR-02 |
| Luồng nghiệp vụ | FL-08 |

**Luồng chính:**

- 1. Mở Dựng lại quyền lợi.
- 2. Hệ thống dựng đồ thị.
- 3. Sinh và kiểm tra giả thuyết.
- 4. Hiển thị khoảng và bảng giả thuyết.
- 5. Hiển thị điều thu hẹp khoảng.

**Luồng thay thế:**

- A1: Không có nghiệm → nêu ràng buộc mâu thuẫn.

**Luồng ngoại lệ:**

- E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.
- E2: Hết thời gian giải → 'chưa xác định'.

#### UC-ERR-02 – Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Rights Agent |
| Tiền điều kiện | Có kết quả ERR. |
| Hậu điều kiện | Khoảng cập nhật. |
| UC liên quan | Phụ thuộc: UC-ERR-01<br>Liên quan: UC-LOG-02 |
| Luồng nghiệp vụ | FL-08 |

**Luồng chính:**

- 1. Xem đề xuất bằng chứng tiếp theo.
- 2. Chọn Làm hoặc Bỏ qua cho từng đề xuất.
- 3. Thu thập bằng chứng (UC-EVI-01/UC-LOG-02).
- 4. Hệ thống tái tính khoảng quyền lợi.
- 5. Hiển thị so sánh trước/sau.

**Luồng thay thế:**

- A1: Không còn câu hỏi an toàn → dừng.

**Luồng ngoại lệ:**

- E1: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.

### RCN – Rights Continuity Navigator (nâng cấp)

#### UC-RCN-01 – Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | Law Pack Engine; R02 (Kiểm tra) |
| Tiền điều kiện | Có bối cảnh và quy tắc. |
| Hậu điều kiện | Kế hoạch lưu. |
| UC liên quan | Phụ thuộc: UC-AUT-03<br>Liên quan: UC-RCN-02, UC-SUP-09 |
| Luồng nghiệp vụ | FL-07 |

**Luồng chính:**

- 1. Chọn mục tiêu.
- 2. Nhập mốc.
- 3. Hệ thống kiểm tra.
- 4. Hiển thị trục thời gian và nhãn.
- 5. Lưu kịch bản.

**Luồng thay thế:**

- A1: Thiếu nhóm áp dụng → Chưa rõ.

**Luồng ngoại lệ:**

- E1: Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.
- E2: Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.

#### UC-RCN-02 – Xem lịch thử, phản ví dụ và việc cần làm

| Mục | Nội dung |
|---|---|
| Actor chính | Người lao động |
| Actor/Role phối hợp | RCN |
| Tiền điều kiện | Có kết quả. |
| Hậu điều kiện | Nhắc hạn. |
| UC liên quan | Phụ thuộc: UC-RCN-01<br>Liên quan: UC-DSH-02, UC-SUP-09 |
| Luồng nghiệp vụ | FL-07 |

**Luồng chính:**

- 1. Mở kết quả.
- 2. Xem trạng thái theo ngày.
- 3. Xem phản ví dụ.
- 4. Đặt nhắc hạn.
- 5. Gửi chuyên viên.

**Luồng thay thế:**

- A1: Chưa có kết quả → hướng dẫn lập kế hoạch (UC-RCN-01).
- A2: User đặt nhắc hạn → tạo thông báo cục bộ.

**Luồng ngoại lệ:**

- E1: Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.

### KNW – Knowledge Admin & Law Pack Studio

#### UC-KNW-01 – Quản lý nguồn luật và dữ liệu Global

| Mục | Nội dung |
|---|---|
| Actor chính | Knowledge Editor |
| Actor/Role phối hợp | Admin |
| Tiền điều kiện | Editor có quyền tri thức; danh mục thẩm quyền đã khai báo. |
| Hậu điều kiện | Danh mục cập nhật. |
| UC liên quan | Phụ thuộc: UC-AUD-02<br>Liên quan: UC-KNW-02 |
| Luồng nghiệp vụ | FL-03 |

**Luồng chính:**

- 1. Chọn danh mục nguồn.
- 2. Thêm hoặc sửa nguồn.
- 3. Gán thẩm quyền và phạm vi.
- 4. Lưu nháp.
- 5. Ghi audit; Reviewer thấy khi duyệt bản kế tiếp.

**Luồng thay thế:**

- A1: Nguồn trùng → từ chối và gợi ý bản có sẵn.
- A2: Nguồn mất hiệu lực → đánh dấu ngừng dùng.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-KNW-02 – Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian)

| Mục | Nội dung |
|---|---|
| Actor chính | Knowledge Editor |
| Actor/Role phối hợp | Rule Builder |
| Tiền điều kiện | Có nguồn luật. |
| Hậu điều kiện | Bản nháp. |
| UC liên quan | Phụ thuộc: UC-KNW-01<br>Liên quan: UC-KNW-03 |
| Luồng nghiệp vụ | FL-03 |

**Luồng chính:**

- 1. Tạo phiên bản Law Pack mới.
- 2. Soạn quy tắc theo Rule DSL gắn nguồn luật.
- 3. Đặt hiệu lực (thời điểm có hiệu lực, thời điểm ghi nhận).
- 4. Hệ thống kiểm tra cú pháp và xung đột.
- 5. Lưu nháp.

**Luồng thay thế:**

- A1: Quy tắc vượt DSL → quy trình thay đổi DSL.

**Luồng ngoại lệ:**

- E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-KNW-03 – Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt

| Mục | Nội dung |
|---|---|
| Actor chính | Knowledge Editor |
| Actor/Role phối hợp | Impact Lab |
| Tiền điều kiện | Có bản nháp. |
| Hậu điều kiện | Sẵn sàng duyệt. |
| UC liên quan | Phụ thuộc: UC-KNW-02<br>Liên quan: UC-IMP-01 |
| Luồng nghiệp vụ | FL-03 |

**Luồng chính:**

- 1. Chạy kiểm tra cú pháp và xung đột.
- 2. Chạy bộ test hồi quy.
- 3. Xem kết quả; sửa lỗi.
- 4. Chạy So sánh tác động (UC-IMP-01).
- 5. Gửi duyệt khi đạt.

**Luồng thay thế:**

- A1: Không đạt → sửa.

**Luồng ngoại lệ:**

- E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-KNW-04 – Rà soát và phê duyệt/trả lại (hai người duyệt)

| Mục | Nội dung |
|---|---|
| Actor chính | Knowledge Reviewer |
| Actor/Role phối hợp | Impact Lab |
| Tiền điều kiện | Đã gửi duyệt. |
| Hậu điều kiện | Đủ hai duyệt. |
| UC liên quan | Phụ thuộc: UC-KNW-03, UC-IMP-02<br>Liên quan: UC-KNW-05 |
| Luồng nghiệp vụ | FL-03 |

**Luồng chính:**

- 1. Reviewer mở bản chờ duyệt.
- 2. Xem thay đổi so với bản trước.
- 3. Xem báo cáo tác động (UC-IMP-01).
- 4. Duyệt hoặc Trả lại kèm lý do.
- 5. Đủ số người duyệt → chuyển Publisher.

**Luồng thay thế:**

- A1: Trả lại → Editor sửa.

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- E2: Reviewer trùng Editor → chặn.

#### UC-KNW-05 – Ký và phát hành Law Pack

| Mục | Nội dung |
|---|---|
| Actor chính | Knowledge Publisher |
| Actor/Role phối hợp | Registry |
| Tiền điều kiện | Đủ duyệt. |
| Hậu điều kiện | Phiên bản mới. |
| UC liên quan | Phụ thuộc: UC-KNW-04<br>Liên quan: UC-LEG-02, UC-AUD-03 |
| Luồng nghiệp vụ | FL-03 |

**Luồng chính:**

- 1. Publisher chọn bản đã duyệt.
- 2. Xác thực nhiều lớp và ký bằng khóa.
- 3. Phát hành lên Registry (Z3).
- 4. Thiết bị tải về theo UC-LEG-02.
- 5. Theo dõi tỷ lệ cài và ghi audit.

**Luồng thay thế:**

- A1: Thu hồi bản đã phát hành → phát hành bản thay thế.

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).
- E2: Metadata hết hạn → chặn.

### IMP – Legal Impact Lab

#### UC-IMP-01 – So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp

| Mục | Nội dung |
|---|---|
| Actor chính | Knowledge Editor |
| Actor/Role phối hợp | Law Pack Engine |
| Tiền điều kiện | Có hai phiên bản. |
| Hậu điều kiện | Kết quả. |
| UC liên quan | Phụ thuộc: UC-KNW-02<br>Liên quan: UC-IMP-02 |
| Luồng nghiệp vụ | FL-03 |

**Luồng chính:**

- 1. Chọn hai phiên bản cần so sánh.
- 2. Chạy lại bộ hồ sơ mẫu tổng hợp.
- 3. Xem danh sách kết quả thay đổi.
- 4. Xem phân bố tác động theo nhóm.
- 5. Gửi báo cáo cho Reviewer.

**Luồng thay thế:**

- A1: Không có thay đổi → báo "không tác động".

**Luồng ngoại lệ:**

- E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-IMP-02 – Xem phản ví dụ và quyết định phát hành

| Mục | Nội dung |
|---|---|
| Actor chính | Knowledge Editor/Reviewer |
| Actor/Role phối hợp | Impact Lab |
| Tiền điều kiện | Có kết quả. |
| Hậu điều kiện | Quyết định. |
| UC liên quan | Phụ thuộc: UC-IMP-01<br>Liên quan: UC-KNW-04 |
| Luồng nghiệp vụ | FL-03 |

**Luồng chính:**

- 1. Xem phản ví dụ sinh ra.
- 2. Đánh giá mức chấp nhận.
- 3. Quyết định phát hành hoặc giữ bản cũ.
- 4. Gửi quyết định.
- 5. Ghi nhận và thông báo.

**Luồng thay thế:**

- A1: Giữ bản cũ.

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

### AIS – Intelligence Studio – Giám sát AI

#### UC-AIS-01 – Giám sát chất lượng AI và GuardProof

| Mục | Nội dung |
|---|---|
| Actor chính | AI Studio Admin |
| Actor/Role phối hợp | GuardProof |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Báo cáo. |
| UC liên quan | Phụ thuộc: UC-AUD-02<br>Liên quan: UC-AIS-02 |
| Luồng nghiệp vụ | FL-09 |

**Luồng chính:**

- 1. Mở Giám sát AI.
- 2. Xem chỉ số chất lượng và tỷ lệ GuardProof từ chối.
- 3. Xem cảnh báo suy giảm.
- 4. Điều tra trace trên dữ liệu tổng hợp.
- 5. Ghi chú và gửi đề xuất.

**Luồng thay thế:**

- A1: Cảnh báo nghiêm trọng → tạm ngừng mô hình (UC-AIS-02).

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-AIS-02 – Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ

| Mục | Nội dung |
|---|---|
| Actor chính | AI Studio Admin |
| Actor/Role phối hợp | Intelligence Studio |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Mô hình cập nhật. |
| UC liên quan | Phụ thuộc: UC-AIS-03<br>Liên quan: UC-AUD-01 |
| Luồng nghiệp vụ | FL-09 |

**Luồng chính:**

- 1. Chọn mô hình.
- 2. Đăng ký.
- 3. Đánh giá.
- 4. Đưa vào dùng.
- 5. Ghi audit.

**Luồng thay thế:**

- A1: Gỡ mô hình khỏi danh mục.
- A2: Quay lại mô hình trước khi đánh giá không đạt.

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-AIS-03 – Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp

| Mục | Nội dung |
|---|---|
| Actor chính | AI Studio Admin |
| Actor/Role phối hợp | Intelligence Studio |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Kết quả. |
| UC liên quan | Phụ thuộc: UC-AIS-02<br>Liên quan: UC-AIS-01 |
| Luồng nghiệp vụ | FL-09 |

**Luồng chính:**

- 1. Chọn bộ test và mô hình.
- 2. Chạy benchmark trên fixture tổng hợp.
- 3. Xem trace từng ca.
- 4. So sánh với lần trước.
- 5. Lưu báo cáo.

**Luồng thay thế:**

- A1: —

**Luồng ngoại lệ:**

- E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

### ADM – Quản trị hệ thống & Tổ chức

#### UC-ADM-01 – Xem dashboard hệ thống và giám sát vận hành

| Mục | Nội dung |
|---|---|
| Actor chính | Admin Hệ thống |
| Actor/Role phối hợp | Monitoring |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Sự cố xử lý. |
| UC liên quan | Phụ thuộc: UC-AUT-02<br>Liên quan: UC-ADM-06 |
| Luồng nghiệp vụ | FL-14 |

**Luồng chính:**

- 1. Mở dashboard vận hành.
- 2. Xem chỉ số sức khỏe dịch vụ, hàng đợi, lỗi.
- 3. Xem các cảnh báo đang mở.
- 4. Chọn sự cố để xem chi tiết (UC-ADM-06).
- 5. Ghi chú và đóng cảnh báo đã xử lý.

**Luồng thay thế:**

- A1: —

**Luồng ngoại lệ:**

- E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.

#### UC-ADM-02 – Quản lý tài khoản người dùng và tổ chức

| Mục | Nội dung |
|---|---|
| Actor chính | Admin Hệ thống |
| Actor/Role phối hợp | Z2; R03 (Quản trị) |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Danh mục cập nhật. |
| UC liên quan | Phụ thuộc: UC-ADM-03<br>Liên quan: — |
| Luồng nghiệp vụ | FL-14 |

**Luồng chính:**

- 1. Chọn tài khoản hoặc tổ chức.
- 2. Thêm mới hoặc sửa thông tin.
- 3. Gán membership và trạng thái.
- 4. Xác thực nhiều lớp cho thao tác nhạy cảm.
- 5. Lưu; ghi audit.

**Luồng thay thế:**

- A1: —

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-ADM-03 – Đăng ký tổ chức và xác minh chuyên viên

| Mục | Nội dung |
|---|---|
| Actor chính | Admin Hệ thống |
| Actor/Role phối hợp | —; R03 (Phê duyệt) |
| Tiền điều kiện | Hồ sơ. |
| Hậu điều kiện | Tài khoản kích hoạt. |
| UC liên quan | Phụ thuộc: —<br>Liên quan: UC-ADM-04, UC-AUT-05 |
| Luồng nghiệp vụ | FL-06, FL-15 |

**Luồng chính:**

- 1. Tổ chức hoặc chuyên viên nộp hồ sơ.
- 2. Admin kiểm tra giấy tờ.
- 3. Admin phê duyệt hoặc từ chối kèm lý do.
- 4. Gán role (Specialist/Manager/Legal Expert).
- 5. Thông báo kết quả; tạo nhật ký.

**Luồng thay thế:**

- A1: Từ chối → nộp lại.
- A2: Bổ sung hồ sơ → quay lại bước kiểm tra.

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-ADM-04 – Phân quyền role và permission

| Mục | Nội dung |
|---|---|
| Actor chính | Admin Hệ thống |
| Actor/Role phối hợp | — |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Role cập nhật. |
| UC liên quan | Phụ thuộc: UC-ADM-03<br>Liên quan: UC-AUD-01 |
| Luồng nghiệp vụ | FL-06 |

**Luồng chính:**

- 1. Chọn tài khoản.
- 2. Chọn role/permission cần gán hoặc gỡ.
- 3. Hệ thống kiểm tra tách vai (người soạn ≠ người duyệt; Admin không đọc hồ sơ cá nhân).
- 4. Security & Audit Admin phê duyệt thay đổi phân quyền nhạy cảm (đã chốt, xem DEC-32).
- 5. Lưu; ghi audit.

**Luồng thay thế:**

- A1: —

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-ADM-05 – Cấu hình chức năng, gói dịch vụ và thông báo hệ thống

| Mục | Nội dung |
|---|---|
| Actor chính | Admin Hệ thống |
| Actor/Role phối hợp | — |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Cấu hình áp dụng. |
| UC liên quan | Phụ thuộc: —<br>Liên quan: UC-DSH-02 |
| Luồng nghiệp vụ | FL-14 |

**Luồng chính:**

- 1. Chọn nhóm cấu hình (chức năng, gói dịch vụ, thông báo hệ thống).
- 2. Sửa giá trị.
- 3. Xem trước ảnh hưởng.
- 4. Xác thực và lưu.
- 5. Ghi audit; áp dụng theo thời gian đặt.

**Luồng thay thế:**

- A1: Hoàn tác về cấu hình trước.

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-ADM-06 – Theo dõi hàng đợi và xử lý sự cố vận hành

| Mục | Nội dung |
|---|---|
| Actor chính | Admin Hệ thống |
| Actor/Role phối hợp | — |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Sự cố đóng. |
| UC liên quan | Phụ thuộc: UC-ADM-01<br>Liên quan: — |
| Luồng nghiệp vụ | FL-14 |

**Luồng chính:**

- 1. Nhận cảnh báo hàng đợi/sự cố.
- 2. Xem chi tiết và mức độ.
- 3. Xử lý (thử lại, tạm dừng, chuyển hàng đợi).
- 4. Xác nhận hệ thống ổn định, đóng sự cố.
- 5. Lập báo cáo sự cố.

**Luồng thay thế:**

- A1: Sự cố liên quan bảo mật → chuyển UC-AUD-04.

**Luồng ngoại lệ:**

- E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

#### UC-ADM-07 – Quản lý danh bạ kênh hỗ trợ và tổ chức đã xác minh

| Mục | Nội dung |
|---|---|
| Actor chính | Admin Hệ thống |
| Actor/Role phối hợp | — |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Danh bạ. |
| UC liên quan | Phụ thuộc: UC-ADM-03<br>Liên quan: UC-AGT-03, UC-SUP-14 |
| Luồng nghiệp vụ | FL-14 |

**Luồng chính:**

- 1. Thêm kênh hỗ trợ/tổ chức vào danh bạ.
- 2. Xác minh thông tin và vùng phục vụ.
- 3. Công bố cho người dùng.
- 4. Định kỳ rà soát, cập nhật.
- 5. Ghi audit.

**Luồng thay thế:**

- A1: Kênh không còn hoạt động → ngừng công bố.

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

### AUD – Bảo mật, Kiểm toán & Khóa

#### UC-AUD-01 – Xem và điều tra nhật ký kiểm toán

| Mục | Nội dung |
|---|---|
| Actor chính | Security & Audit Admin |
| Actor/Role phối hợp | — |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Báo cáo. |
| UC liên quan | Phụ thuộc: —<br>Liên quan: UC-AUD-04 |
| Luồng nghiệp vụ | FL-06, FL-09 |

**Luồng chính:**

- 1. Mở nhật ký kiểm toán.
- 2. Lọc theo người dùng, sự kiện, thời gian.
- 3. Xem chi tiết (không lộ nội dung hồ sơ cá nhân).
- 4. Đánh dấu sự kiện cần điều tra.
- 5. Xuất báo cáo kiểm toán.

**Luồng thay thế:**

- A1: Phát hiện bất thường → mở sự cố bảo mật (UC-AUD-04).

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-AUD-02 – Quản lý chính sách đồng ý và bảo mật

| Mục | Nội dung |
|---|---|
| Actor chính | Security & Audit Admin |
| Actor/Role phối hợp | — |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Chính sách mới. |
| UC liên quan | Phụ thuộc: —<br>Liên quan: UC-RAD-04 |
| Luồng nghiệp vụ | FL-13 |

**Luồng chính:**

- 1. Chọn chính sách đồng ý/bảo mật.
- 2. Sửa nội dung, thời hạn mặc định.
- 3. Trình phê duyệt theo quy định.
- 4. Áp dụng và thông báo.
- 5. Ghi audit.

**Luồng thay thế:**

- A1: Hoàn tác về phiên bản trước.

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-AUD-03 – Quản lý khóa ký và hạn metadata

| Mục | Nội dung |
|---|---|
| Actor chính | Security & Audit Admin |
| Actor/Role phối hợp | — |
| Tiền điều kiện | Quyền. |
| Hậu điều kiện | Khóa mới. |
| UC liên quan | Phụ thuộc: —<br>Liên quan: UC-KNW-05 |
| Luồng nghiệp vụ | FL-03 |

**Luồng chính:**

- 1. Xem danh sách khóa ký và hạn metadata.
- 2. Nhận cảnh báo sắp hết hạn.
- 3. Thực hiện xoay khóa/gia hạn metadata.
- 4. Xác nhận bản mới được Registry công bố.
- 5. Ghi audit.

**Luồng thay thế:**

- A1: Khóa nghi bị lộ → thu hồi khẩn cấp (UC-AUD-04).

**Luồng ngoại lệ:**

- E1: Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).

#### UC-AUD-04 – Xử lý sự cố bảo mật

| Mục | Nội dung |
|---|---|
| Actor chính | Security & Audit Admin |
| Actor/Role phối hợp | — |
| Tiền điều kiện | Có sự cố. |
| Hậu điều kiện | Sự cố đóng. |
| UC liên quan | Phụ thuộc: UC-AUD-01<br>Liên quan: — |
| Luồng nghiệp vụ | FL-14 |

**Luồng chính:**

- 1. Nhận báo cáo/cảnh báo sự cố bảo mật.
- 2. Phân loại mức độ.
- 3. Khoanh vùng và xử lý.
- 4. Thông báo bên liên quan theo quy định.
- 5. Đóng sự cố và lập báo cáo.

**Luồng thay thế:**

- A1: Sự cố ảnh hưởng dữ liệu người dùng → thông báo người dùng (đã chốt, xem DEC-33).

**Luồng ngoại lệ:**

- E1: Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.

## 10. Đặc tả giao diện và hành vi hệ thống

Chỉ mô tả những gì có trong mockup/BRD. Màn hình `HX` chưa có thiết kế: danh sách thành phần là **đề xuất**, bố cục **CẦN XÁC NHẬN** với UI/UX. Hành vi chung `[ĐX]`: **Loading** – chỉ báo tiến trình, giữ thao tác cục bộ; **Empty** – nhãn "Chưa đủ dữ liệu" kèm gợi ý bổ sung, không hiện 0; **Success** – thông báo theo mục 17; **Error** – thông báo tại trường hoặc dải lỗi, không lộ nội dung khi permission denied. **Responsive/Accessibility:** theo NFR-08 (RTL, phóng chữ, trình đọc màn hình, trạng thái không chỉ bằng màu); chi tiết responsive CẦN XÁC NHẬN.

### H01 – Tổng quan người lao động

- **Hình/UI:** UI-01 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Dashboard hành trình
- **UC liên kết:** UC-DSH-01, UC-LOG-03, UC-PAY-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thẻ tiến độ & kỳ lương | Card | UC-DSH-01 | DSH.profile_progress; LOG.period_start | Hiển thị |
| Danh sách kết quả đối chiếu theo dòng | Table | UC-PAY-02 | PAY.reconcile_item_status | Nhãn Khớp/Lệch/Chưa đủ dữ liệu |
| Việc nên làm tiếp | List | UC-DSH-01 | DSH.todo_title | Quy tắc sinh việc chưa rõ |
| Chuỗi nhật ký bằng chứng | Widget | UC-EVI-02 | EVI.evidence_chain_index | Xem H04 |
| Biểu tượng chuông / ô 'Tìm trong hồ sơ' | Header | UC-DSH-02 | DSH.notif_type | Không có mô tả nghiệp vụ |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-DSH-006 | Tiến độ hồ sơ | Text | Không | Dạng x/y mục; chỉ đọc, hệ thống tính. |
| F-DSH-004 | Tên việc cần làm | Text | Có | Tối đa 200 ký tự; sinh từ kết quả kiểm tra hoặc do user thêm. |
| F-DSH-005 | Hạn việc | Date | Không | Không nhỏ hơn ngày tạo. |
| F-AUT-012 | Giai đoạn hành trình | Dropdown | Có | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| F-LOG-010 | Ngày bắt đầu kỳ lương | Date | Có | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| F-LOG-011 | Ngày kết thúc kỳ lương | Date | Có | Lớn hơn ngày bắt đầu. |
| F-EVI-006 | Vị trí trong chuỗi | Integer | Có | Tăng dần; sửa một mục làm đứt chuỗi. |
| F-LOG-006 | Thời lượng (giờ) | Decimal | Không | Hệ thống tính; chỉ đọc. |
| F-LOG-007 | Mức nguồn | Dropdown | Có | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |
| F-PAY-014 | Chênh lệch quan sát | Decimal | Không | Hệ thống tính từ hai nguồn trên cùng cơ sở; không tự kết luận vi phạm. |
| F-PAY-015 | Giả thuyết nguyên nhân | Text | Không | Chọn từ danh mục giả thuyết đã kiểm duyệt (kỳ chốt, ca qua ngày, hoàn ứng, nhiều đợt, lỗi nhận dạng...). |
| F-PAY-016 | Mã băm lần chạy đối chiếu | Hash | Có | Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H02 – Contract DNA – Hợp đồng

- **Hình/UI:** UI-02 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Bảng điều khoản
- **UC liên kết:** UC-CON-01, UC-CON-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Nút Tải hợp đồng | Button | UC-CON-01 | CON.contract_file | Web: tải; App: chụp |
| Bảng điều khoản & trạng thái | Table | UC-CON-01 | CON.clause_confirm_status; CON.clause_source_ref | 18/12/4/2 minh họa |
| Nút Xác nhận / Sửa | Button | UC-CON-02 | CON.clause_confirm_status | — |
| Bản gốc & bản dịch | Panel | UC-CON-02 | CON.contract_translation | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-CON-001 | Mã hợp đồng | UUID | Có | Hệ thống sinh, duy nhất, bất biến. |
| F-CON-002 | Tệp hợp đồng (ảnh/PDF) | File | Có | PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên. |
| F-CON-003 | Số phiên bản hợp đồng/phụ lục | Integer | Có | Tăng dần theo từng hợp đồng; không ghi đè bản cũ. |
| F-CON-004 | Bên ký (bên sử dụng lao động) | Text | Có | Trích xuất có nguồn; user xác nhận. |
| F-CON-005 | Thời hạn hợp đồng | Text | Có | Có đơn vị (tháng/năm) hoặc ngày bắt đầu–kết thúc; user xác nhận. |
| F-CON-006 | Đơn vị lương và mức lương | Decimal | Có | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |
| F-CON-007 | Điều khoản tăng ca (giờ tối đa, hệ số) | Text | Không | Trích xuất có nguồn; hệ số là số thập phân > 0. |
| F-CON-008 | Kỳ chốt công & ngày trả lương | Text | Có | Chốt ngày (1–31) và ngày trả; kỳ lương dùng khoảng nửa mở. |
| F-CON-009 | Điều khoản khấu trừ | Text | Không | Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền. |
| F-CON-010 | Điều khoản nghỉ phép | Text | Không | Số ngày/năm. |
| F-CON-011 | Điều khoản chấm dứt/thông báo trước | Text | Không | Số ngày báo trước. |
| F-CON-012 | Điều khoản phí/giữ giấy tờ | Text | Không | Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát. |
| F-CON-013 | Nguồn điều khoản (trang, dòng) | Text | Có | Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. |
| F-CON-014 | Trạng thái xác nhận điều khoản | Dropdown | Có | Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính. |
| F-CON-016 | Bản dịch song ngữ | Text | Không | Chỉ hỗ trợ; luôn hiển thị đoạn gốc; bản dịch chưa được chuyên gia xác nhận phải gắn nhãn. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H03 – PayGuard AI – Kiểm tra lương

- **Hình/UI:** UI-03 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Đối chiếu kỳ lương
- **UC liên kết:** UC-AGT-02, UC-GRD-01, UC-PAY-01, UC-PAY-02, UC-PAY-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Tải phiếu lương | Button | UC-PAY-01 | PAY.payslip_file | — |
| Bảng đối chiếu từng dòng | Table | UC-PAY-02 | PAY.reconcile_diff; PAY.reconcile_item_status | — |
| Mệnh đề đã kiểm | Panel | UC-GRD-01 | GRD.assertion_status | Nút Vì sao? |
| Câu hỏi nên hỏi nhân sự (Sao chép/Gửi nháp) | Panel | UC-PAY-03 | PAY.draft_question | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AGT-004 | Xác nhận hành động (gửi/chia sẻ/xóa) | Boolean | Có | Mỗi hành động cần thao tác xác nhận riêng. |
| F-PAY-017 | Nội dung câu hỏi nháp | Text | Không | Sinh từ mẫu đã duyệt, không buộc tội; user xem và sửa trước khi gửi. |
| F-GRD-001 | Mã nhận định | UUID | Có | Duy nhất. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| F-GRD-003 | Tham chiếu chứng cứ | Text | Có | Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ. |
| F-GRD-004 | Quy tắc và phiên bản được dẫn | Text | Không | Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi. |
| F-GRD-005 | Mã băm dấu vết phép tính | Hash | Có | Chạy lại từ snapshot phải ra cùng mã băm. |
| F-GRD-006 | Dữ liệu thiếu và giới hạn | Text | Có | Bắt buộc nêu trong câu hiển thị. |
| F-PAY-001 | Ảnh/PDF phiếu lương | File | Có | JPG/PNG/PDF; xử lý trên máy. |
| F-PAY-002 | Kỳ lương của phiếu | Text | Có | Khoảng nửa mở, ví dụ 21/10 → 20/11. |
| F-PAY-003 | Lương cơ bản | Decimal | Có | Số thập phân chính xác ≥ 0; có đơn vị tiền. |
| F-PAY-004 | Tiền làm thêm | Decimal | Không | ≥ 0. |
| F-PAY-005 | Phụ cấp | Decimal | Không | ≥ 0. |
| F-PAY-006 | Thưởng | Decimal | Không | ≥ 0. |
| F-PAY-007 | Thuế và bảo hiểm | Decimal | Không | ≥ 0. |
| F-PAY-008 | Khoản khấu trừ | Decimal | Không | ≥ 0; ghi rõ loại khấu trừ. |
| F-PAY-009 | Tổng lương gộp | Decimal | Có | Kiểm khép kín số học: gộp − khấu trừ = thực nhận ghi trên phiếu. |
| F-PAY-010 | Thực nhận ghi trên phiếu | Decimal | Có | Số thập phân chính xác. |
| F-PAY-011 | Số tiền thực nhận (đã nhận) | Decimal | Không | Hỗ trợ nhiều khoản thanh toán trong một kỳ; khoản chưa nhận không được coi là 0. |
| F-PAY-012 | Ngày thanh toán | Date | Có | Ngày hợp lệ. |
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| F-PAY-014 | Chênh lệch quan sát | Decimal | Không | Hệ thống tính từ hai nguồn trên cùng cơ sở; không tự kết luận vi phạm. |
| F-PAY-015 | Giả thuyết nguyên nhân | Text | Không | Chọn từ danh mục giả thuyết đã kiểm duyệt (kỳ chốt, ca qua ngày, hoàn ứng, nhiều đợt, lỗi nhận dạng...). |
| F-PAY-016 | Mã băm lần chạy đối chiếu | Hash | Có | Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. |
| F-LOG-010 | Ngày bắt đầu kỳ lương | Date | Có | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| F-LOG-011 | Ngày kết thúc kỳ lương | Date | Có | Lớn hơn ngày bắt đầu. |

- **Xác nhận trước thao tác quan trọng:** UC-AGT-02, UC-PAY-03 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H04 – Evidence Vault – Kho bằng chứng

- **Hình/UI:** UI-04 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Chuỗi mã băm, xuất gói
- **UC liên kết:** UC-EVI-01, UC-EVI-02, UC-EVI-03, UC-LOG-02, UC-SHR-01

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Danh sách chứng cứ & chuỗi mã băm | List | UC-EVI-02 | EVI.evidence_hash; EVI.evidence_chain_index | — |
| Nút Thêm bằng chứng | Button | UC-EVI-01 | EVI.evidence_file | — |
| Nút Kiểm chứng | Button | UC-EVI-02 | EVI.evidence_checkpoint_sig | — |
| Dấu thời gian ngoài (toggle) | Toggle | UC-EVI-02 | EVI.evidence_timestamp_ext | Tắt mặc định |
| Xuất gói bằng chứng & chọn mục | Button/Toggle | UC-EVI-03 | EVI.casepack_selected_items | Thiếu preview che |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-EVI-001 | Mã mục chứng cứ | UUID | Có | Duy nhất. |
| F-EVI-002 | Loại chứng cứ | Dropdown | Có | Hợp đồng / Phiếu lương / Bảng chấm công / Tin nhắn / Biên lai / Khác. |
| F-EVI-003 | Tệp chứng cứ | File | Có | Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. |
| F-EVI-004 | Ngày của chứng cứ | Date | Có | Ngày hợp lệ. |
| F-EVI-005 | Mã băm nội dung | Hash | Có | Hệ thống sinh sau khi chuẩn hóa nội dung. |
| F-EVI-006 | Vị trí trong chuỗi | Integer | Có | Tăng dần; sửa một mục làm đứt chuỗi. |
| F-EVI-007 | Chữ ký điểm kiểm | Hash | Có | Ký bằng khóa ký thiết bị. |
| F-EVI-008 | Dấu thời gian ngoài (tùy chọn) | Boolean | Không | Mặc định tắt; khi bật chỉ gửi mã băm. |
| F-EVI-010 | Mã Case Pack | UUID | Có | Duy nhất. |
| F-EVI-011 | Mục được chọn vào gói | Text | Có | Chỉ gồm mục user bật; phần còn lại giữ kín bằng cam kết theo trường. |
| F-EVI-012 | Cam kết mã băm theo trường | Hash | Có | Bản che chỉ tiết lộ trường được chọn. |
| F-EVI-013 | Ngôn ngữ Case Pack | Dropdown | Có | Ngôn ngữ user + ngôn ngữ nơi làm việc; bản dịch chưa xác nhận phải gắn nhãn. |
| F-LOG-008 | Bằng chứng đính kèm (ảnh bảng chấm công/tin nhắn) | File | Không | Ảnh/văn bản; liên kết tới Evidence Vault. |
| F-LOG-007 | Mức nguồn | Dropdown | Có | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |
| F-SHR-001 | Mã grant | UUID | Có | Duy nhất. |
| F-SHR-002 | Người nhận (chuyên viên/tổ chức/người thân) | Text | Có | Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh. |
| F-SHR-003 | Mục đích chia sẻ | Text | Có | Bắt buộc; hiển thị cho người nhận. |
| F-SHR-004 | Hạn truy cập | Date | Có | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |
| F-SHR-005 | Phạm vi chia sẻ (danh sách trường) | Text | Có | Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. |
| F-SHR-007 | Mã so khớp khóa người nhận | Text | Có | Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ. |
| F-SHR-006 | Trạng thái grant | Dropdown | Có | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |

- **Xác nhận trước thao tác quan trọng:** UC-SHR-01 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H05 – Salary Twin – Mô phỏng

- **Hình/UI:** UI-05 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Kịch bản thu nhập
- **UC liên kết:** UC-DBT-03, UC-TWN-01

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Chọn kịch bản | Tab | UC-TWN-01 | TWN.scenario_type | — |
| Giả định & tỷ giá | Form | UC-TWN-01 | TWN.scenario_fx_rate; TWN.scenario_overtime_hours | — |
| Kết quả tiền dư | Card | UC-TWN-01 | TWN.scenario_surplus | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-DBT-013 | Khoảng thu nhập kiểm tra áp lực | Decimal | Không | Min ≤ Max; không gán xác suất. |
| F-TWN-009 | Tiền dư dự kiến | Decimal | Không | Hệ thống tính; chỉ đọc. |
| F-TWN-001 | Loại kịch bản | Dropdown | Có | Cơ sở / −10% / Mất làm thêm / Tùy chỉnh / Thuận lợi / Bất lợi. |
| F-TWN-002 | Thu nhập gộp kỳ | Decimal | Có | Lấy từ hợp đồng/kỳ đã đối chiếu hoặc user nhập; số thập phân chính xác. |
| F-TWN-003 | Chi phí cố định | Decimal | Có | ≥ 0. |
| F-TWN-004 | Giờ làm thêm mỗi kỳ | Decimal | Không | ≥ 0. |
| F-TWN-005 | Tỷ giá quy đổi | Decimal | Có | > 0; kèm ngày tỷ giá; hiện ví dụ 1 JPY = 170 VND do user/giả định. |
| F-TWN-006 | Ngày tỷ giá | Date | Có | Bắt buộc để hiển thị kết quả quy đổi. |
| F-TWN-007 | Lãi vay giả định | Decimal | Không | ≥ 0; nếu thiếu kết quả gắn nhãn ước tính không lãi. |
| F-TWN-008 | Tiền gửi về mỗi kỳ | Decimal | Không | ≥ 0. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H06 – Legal Compass – La bàn pháp lý

- **Hình/UI:** UI-06 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Tra cứu quy định
- **UC liên kết:** UC-LEG-01, UC-LEG-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Ô câu hỏi/ngữ cảnh | Form | UC-LEG-01 | LEG.legal_question | — |
| Kết quả theo quy tắc + nhãn | List | UC-LEG-01 | LEG.legal_result_label | — |
| Trạng thái gói tri thức | Badge | UC-LEG-02 | LEG.lawpack_installed_version | — |
| Thứ tự ưu tiên & dòng thời gian | Panel | UC-LEG-01 | KNW.pack_priority_order | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-LEG-001 | Câu hỏi tra cứu | Text | Có | Văn bản tự do; không gửi ra ngoài thiết bị. |
| F-LEG-002 | Thời điểm phát sinh sự kiện | Date | Không | Dùng để chọn phiên bản quy tắc theo hai trục thời gian. |
| F-LEG-003 | Nhãn pháp lý | Dropdown | Có | Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ. |
| F-LEG-004 | Nguyên văn và nguồn chính thức | Text | Có | Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực. |
| F-LEG-005 | Phiên bản Law Pack đã cài | Text | Có | Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. |
| F-LEG-006 | Trạng thái phạm vi gói | Dropdown | Có | Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu. |
| F-KNW-011 | Thứ tự ưu tiên áp dụng | Text | Có | Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ. |
| F-KNW-014 | Chữ ký phát hành | Hash | Có | Chữ ký ngưỡng; kiểm hạn metadata. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H07 – Rights Agent – Trợ lý quyền lợi

- **Hình/UI:** UI-07 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Hỏi đáp có kiểm chứng
- **UC liên kết:** UC-AGT-01, UC-AGT-02, UC-GRD-01, UC-SHR-01, UC-SUP-01

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Khung hội thoại | Chat | UC-AGT-01 | AGT.agent_message | — |
| Chế độ trả lời | Toggle | UC-AGT-01 | AGT.agent_answer_mode | — |
| Mệnh đề đã kiểm | Panel | UC-AGT-01 | AGT.agent_proposition | — |
| Chuyển cho chuyên viên | Button | UC-SUP-01 | SHR.grant_scope | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AGT-001 | Tin nhắn người dùng | Text | Có | Chỉ truy cập dữ liệu đã cấp quyền; chống chèn lệnh từ tài liệu. |
| F-AGT-002 | Chế độ trả lời | Dropdown | Có | Bật: mô hình chỉ diễn đạt kết quả có cấu trúc; Từ chối khi thiếu nguồn; Chỉ dùng dữ liệu trên máy. |
| F-AGT-003 | Mệnh đề đã kiểm | Text | Có | Mỗi mệnh đề có trạng thái Đã kiểm hoặc Từ chối kết luận và liên kết căn cứ. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| F-AGT-004 | Xác nhận hành động (gửi/chia sẻ/xóa) | Boolean | Có | Mỗi hành động cần thao tác xác nhận riêng. |
| F-PAY-017 | Nội dung câu hỏi nháp | Text | Không | Sinh từ mẫu đã duyệt, không buộc tội; user xem và sửa trước khi gửi. |
| F-GRD-001 | Mã nhận định | UUID | Có | Duy nhất. |
| F-GRD-003 | Tham chiếu chứng cứ | Text | Có | Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ. |
| F-GRD-004 | Quy tắc và phiên bản được dẫn | Text | Không | Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi. |
| F-GRD-005 | Mã băm dấu vết phép tính | Hash | Có | Chạy lại từ snapshot phải ra cùng mã băm. |
| F-GRD-006 | Dữ liệu thiếu và giới hạn | Text | Có | Bắt buộc nêu trong câu hiển thị. |
| F-SHR-001 | Mã grant | UUID | Có | Duy nhất. |
| F-SHR-002 | Người nhận (chuyên viên/tổ chức/người thân) | Text | Có | Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh. |
| F-SHR-003 | Mục đích chia sẻ | Text | Có | Bắt buộc; hiển thị cho người nhận. |
| F-SHR-004 | Hạn truy cập | Date | Có | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |
| F-SHR-005 | Phạm vi chia sẻ (danh sách trường) | Text | Có | Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. |
| F-SHR-007 | Mã so khớp khóa người nhận | Text | Có | Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ. |
| F-SHR-006 | Trạng thái grant | Dropdown | Có | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |
| F-SUP-001 | Mã ca | Text | Có | Dạng #nnnn, duy nhất. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |

- **Xác nhận trước thao tác quan trọng:** UC-AGT-02, UC-SHR-01, UC-SUP-01 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H08 – Work Log – Nhật ký giờ làm

- **Hình/UI:** UI-08 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Lịch & ghi nhận
- **UC liên kết:** UC-LOG-01, UC-LOG-02, UC-LOG-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Lịch tháng/kỳ | Calendar | UC-LOG-03 | LOG.period_start | — |
| Form Ghi nhận mới | Form | UC-LOG-01 | LOG.event_start; LOG.event_end; LOG.event_type | — |
| Chụp bảng chấm công / Dán tin nhắn | Button | UC-LOG-02 | LOG.event_attachment | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-LOG-001 | Mã sự kiện làm việc | UUID | Có | Hệ thống sinh; duy nhất. |
| F-LOG-002 | Loại sự kiện | Dropdown | Có | Ca làm / Giờ nghỉ / Làm thêm / Nghỉ phép / Sự kiện khác. |
| F-LOG-003 | Thời điểm bắt đầu | DateTime | Có | ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm. |
| F-LOG-004 | Thời điểm kết thúc | DateTime | Có | Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý. |
| F-LOG-005 | Múi giờ IANA | Text | Có | Giá trị IANA hợp lệ (vd Asia/Tokyo). |
| F-LOG-006 | Thời lượng (giờ) | Decimal | Không | Hệ thống tính; chỉ đọc. |
| F-LOG-007 | Mức nguồn | Dropdown | Có | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |
| F-LOG-009 | Ghi chú sự kiện | Text | Không | Tối đa 500 ký tự. |
| F-LOG-008 | Bằng chứng đính kèm (ảnh bảng chấm công/tin nhắn) | File | Không | Ảnh/văn bản; liên kết tới Evidence Vault. |
| F-EVI-003 | Tệp chứng cứ | File | Có | Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. |
| F-EVI-005 | Mã băm nội dung | Hash | Có | Hệ thống sinh sau khi chuẩn hóa nội dung. |
| F-LOG-010 | Ngày bắt đầu kỳ lương | Date | Có | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| F-LOG-011 | Ngày kết thúc kỳ lương | Date | Có | Lớn hơn ngày bắt đầu. |

- **Xác nhận trước thao tác quan trọng:** UC-LOG-01 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H09 – Cost Ledger – Sổ chi phí

- **Hình/UI:** UI-09 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Chi phí di cư
- **UC liên kết:** UC-CST-01, UC-CST-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Danh sách khoản chi & tổng | Table | UC-CST-01 | CST.cost_amount; CST.cost_category | — |
| Trạng thái đối chiếu / Cần bổ sung | Badge | UC-CST-02 | CST.cost_rule_status | Dòng cảnh báo 'không kết luận hợp pháp' |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-CST-001 | Tên khoản chi | Text | Có | 1–200 ký tự. |
| F-CST-002 | Nhóm chi phí | Dropdown | Có | Phí đào tạo / Vé máy bay / Khám sức khỏe / Hồ sơ visa / Phí dịch vụ trung gian / Nhà ở sinh hoạt / Khác. |
| F-CST-003 | Số tiền | Decimal | Có | > 0; số thập phân chính xác. |
| F-CST-004 | Đơn vị tiền | Dropdown | Có | ISO 4217; không cộng hai loại tiền khi chưa có tỷ giá. |
| F-CST-005 | Trạng thái khoản chi | Dropdown | Có | Dự kiến / Đã trả / Hoàn lại. |
| F-CST-006 | Người chịu phí | Dropdown | Có | Người lao động / Bên sử dụng lao động / Trung gian / Chưa rõ. |
| F-CST-007 | Biên lai/chứng từ | File | Không | Ảnh/PDF; liên kết Evidence Vault. |
| F-CST-008 | Trạng thái đối chiếu quy tắc phí | Dropdown | Có | Phù hợp / Cần rà soát / Chưa đủ dữ liệu pháp lý. |

- **Xác nhận trước thao tác quan trọng:** UC-CST-01 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H10 – Debt & Family – Nợ và gia đình

- **Hình/UI:** UI-10 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Nợ, kế hoạch gửi tiền
- **UC liên kết:** UC-DBT-01, UC-DBT-02, UC-DBT-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Danh sách khoản vay | Table | UC-DBT-01 | DBT.loan_installment; DBT.loan_periods | — |
| Kế hoạch gửi tiền & người nhận | Table | UC-DBT-02 | DBT.remit_goal_target; DBT.remit_recipient | — |
| Tiền dư khi thu nhập giảm | Card | UC-DBT-03 | TWN.scenario_surplus | Một phần |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-DBT-001 | Dư nợ gốc | Decimal | Có | > 0. |
| F-DBT-002 | Lãi suất | Decimal | Không | ≥ 0; nếu thiếu, ghi chú tính không lãi. |
| F-DBT-003 | Số tiền mỗi kỳ trả | Decimal | Có | > 0. |
| F-DBT-004 | Số kỳ còn lại | Integer | Có | ≥ 1; lịch trả nợ được kiểm thử độc lập. |
| F-DBT-005 | Bên cho vay/người thân | Text | Không | Tối đa 100 ký tự. |
| F-DBT-006 | Mục tiêu gửi về/tích lũy | Text | Có | Ví dụ Tiền học cho con; Quỹ khẩn cấp. |
| F-DBT-007 | Số tiền mục tiêu | Decimal | Có | > 0. |
| F-DBT-008 | Số đã tích lũy | Decimal | Không | ≥ 0 và ≤ mục tiêu. |
| F-DBT-009 | Người nhận tiền gửi về | Text | Không | Tối đa 100 ký tự; đối tượng người nhận tiền khác với người được cấp quyền xem (đã chốt, xem DEC-22). |
| F-TWN-008 | Tiền gửi về mỗi kỳ | Decimal | Không | ≥ 0. |
| F-DBT-013 | Khoảng thu nhập kiểm tra áp lực | Decimal | Không | Min ≤ Max; không gán xác suất. |
| F-TWN-009 | Tiền dư dự kiến | Decimal | Không | Hệ thống tính; chỉ đọc. |

- **Xác nhận trước thao tác quan trọng:** UC-DBT-01, UC-DBT-02 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H11 – Wage Radar – Quyền tham gia

- **Hình/UI:** UI-11 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Đồng ý & gói gửi
- **UC liên kết:** UC-RAD-01, UC-RAD-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Toggle từng loại dữ liệu | Toggle | UC-RAD-01 | RAD.radar_share_* | — |
| Gói sẽ gửi (xem trước) | Panel | UC-RAD-01 | RAD.radar_k_threshold; RAD.radar_epsilon_budget | — |
| Nhật ký gửi ra | List | UC-RAD-02 | SHR.sharelog_result | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-RAD-001 | Đồng ý tham gia Wage Radar | Boolean | Có | Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào. |
| F-RAD-002 | Chia sẻ mức lương theo giờ (nhiễu) | Boolean | Không | Làm nhiễu trên máy trước khi gửi. |
| F-RAD-003 | Chia sẻ ngành và vùng | Boolean | Không | Chỉ mã vùng và ngành, không tên công ty. |
| F-RAD-004 | Chia sẻ số giờ làm thêm | Boolean | Không | Mặc định tắt. |
| F-RAD-005 | Chia sẻ loại hợp đồng | Boolean | Không | Chỉ nhóm hợp đồng. |
| F-RAD-006 | Chia sẻ mức thưởng | Boolean | Không | Mặc định tắt. |
| F-RAD-007 | Chia sẻ thời gian làm việc | Boolean | Không | Chỉ khoảng. |
| F-RAD-008 | Chế độ Radar | Dropdown | Có | A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). |
| F-RAD-009 | Ngưỡng nhóm tối thiểu k | Integer | Có | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| F-RAD-010 | Ngân sách riêng tư ε | Decimal | Có | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |
| F-RAD-012 | Thời hạn lưu báo cáo | Integer | Có | Ngày; theo chính sách Radar. |
| F-SHR-008 | Kết quả gửi | Dropdown | Có | Đã gửi / Đã thu hồi / Bạn đã hủy. |

- **Xác nhận trước thao tác quan trọng:** UC-RAD-01 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H12 – Wage Radar – Tín hiệu tập thể

- **Hình/UI:** UI-12 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Tín hiệu đã công bố
- **UC liên kết:** UC-RAD-03, UC-RAD-05

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Bảng tín hiệu theo nhóm | Table | UC-RAD-03 | RAD.radar_cell_status | Nhãn Mô phỏng |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-RAD-011 | Trạng thái ô tổng hợp | Dropdown | Có | Hiển thị / Ẩn – dưới ngưỡng. |
| F-RAD-009 | Ngưỡng nhóm tối thiểu k | Integer | Có | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| F-RAD-010 | Ngân sách riêng tư ε | Decimal | Có | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H13 – Support Workspace – Không gian hỗ trợ

- **Hình/UI:** UI-13 | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Hàng đợi ca, gói chia sẻ
- **UC liên kết:** UC-SUP-03, UC-SUP-05, UC-SUP-06, UC-SUP-10, UC-SUP-13

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Hàng đợi ca + bộ lọc | List | UC-SUP-03 | SUP.case_status | — |
| Gói người dùng đã chia sẻ | Panel | UC-SUP-05 | SHR.grant_scope | — |
| Trường đã cam kết / xác minh mã băm | Panel | UC-SUP-05 | EVI.casepack_field_commit | — |
| Danh sách việc | Checklist | UC-SUP-06 | SUP.case_status | — |
| Giải thích cho người dùng (Gửi/Lưu nháp) | Form | UC-SUP-07 | SUP.case_message_body | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-SUP-001 | Mã ca | Text | Có | Dạng #nnnn, duy nhất. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| F-SUP-004 | Chuyên viên phụ trách | Text | Có | Thuộc cùng tổ chức, đã xác minh. |
| F-SUP-005 | Quyền đọc đến | Date | Có | Bằng hạn grant; hết hạn thì chỉ còn metadata. |
| F-EVI-012 | Cam kết mã băm theo trường | Hash | Có | Bản che chỉ tiết lộ trường được chọn. |
| F-SHR-005 | Phạm vi chia sẻ (danh sách trường) | Text | Có | Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. |
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| F-LEG-001 | Câu hỏi tra cứu | Text | Có | Văn bản tự do; không gửi ra ngoài thiết bị. |
| F-LEG-004 | Nguyên văn và nguồn chính thức | Text | Có | Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực. |
| F-SUP-007 | Mẫu phản hồi | Dropdown | Không | Chọn từ thư viện mẫu đã duyệt. |
| F-ADM-003 | Tên tổ chức | Text | Có | Duy nhất trong danh mục tổ chức. |

- **Xác nhận trước thao tác quan trọng:** UC-SUP-13 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H14 – Knowledge Admin – Quản trị tri thức

- **Hình/UI:** UI-14 | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Law Pack, quy tắc, phê duyệt [Nhóm quyền: Knowledge Editor/Knowledge Reviewer/Knowledge Publisher]
- **UC liên kết:** UC-AUD-03, UC-KNW-02, UC-KNW-03, UC-KNW-04, UC-KNW-05

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Phiên bản Law Pack | Table | UC-KNW-02 | KNW.pack_version; KNW.pack_status | — |
| Trình soạn quy tắc | Editor | UC-KNW-02 | KNW.rule_dsl | Kiểm tra: đạt |
| Phê duyệt hai người | Panel | UC-KNW-04 | KNW.review_decision | Duyệt/Trả lại |
| Phát hành an toàn / chữ ký | Panel | UC-KNW-05 | KNW.pack_signature | Hết hạn sau 6 ngày |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AUD-006 | Mã khóa ký | Text | Có | Khóa gốc TUF offline, chữ ký ngưỡng. |
| F-AUD-007 | Hạn khóa/metadata | Date | Có | Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). |
| F-KNW-004 | Mã quy tắc | Text | Có | Dạng KHAU_TRU_01; duy nhất trong gói. |
| F-KNW-005 | Nội dung quy tắc (Rule DSL) | Text | Có | Chỉ dùng toán tử chung của DSL; không nhúng mã tùy ý. |
| F-KNW-007 | Ngày hiệu lực quy tắc | Date | Có | Trục thời gian hiệu lực. |
| F-KNW-008 | Ngày ghi nhận vào hệ thống | Date | Có | Trục thời gian ghi nhận; hai chiều thời gian. |
| F-KNW-009 | Phiên bản Law Pack | Text | Có | Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản. |
| F-KNW-011 | Thứ tự ưu tiên áp dụng | Text | Có | Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ. |
| F-KNW-006 | Trạng thái quy tắc | Dropdown | Có | Đã duyệt / Chờ duyệt / Chưa có quy tắc / Mới / Sửa. |
| F-KNW-012 | Quyết định rà soát | Dropdown | Có | Duyệt / Trả lại; reviewer khác editor. |
| F-KNW-013 | Lý do trả lại | Text | Có | Bắt buộc khi trả lại. |
| F-KNW-010 | Trạng thái phiên bản | Dropdown | Có | Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. |
| F-KNW-014 | Chữ ký phát hành | Hash | Có | Chữ ký ngưỡng; kiểm hạn metadata. |

- **Xác nhận trước thao tác quan trọng:** UC-KNW-04, UC-KNW-05 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H15 – Giám sát AI

- **Hình/UI:** UI-15 | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Chỉ số, mô hình [Nhóm quyền: AI Studio]
- **UC liên kết:** UC-ADM-01, UC-AIS-01, UC-AIS-02, UC-AIS-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Chỉ số bộ kiểm độc lập | Card | UC-AIS-01 | AIS.eval_metric | Số liệu minh họa |
| Vai trò LLM | Table | UC-AIS-02 | AIS.llm_role_permission | — |
| Mô hình đã đăng ký | Table | UC-AIS-02 | AIS.model_status | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ADM-002 | Trạng thái tài khoản | Dropdown | Có | Hoạt động / Khóa / Chờ xác minh. |
| F-AUD-008 | Mã sự cố | Text | Có | Duy nhất. |
| F-AUD-009 | Mức độ sự cố | Dropdown | Có | Cao/Trung bình/Thấp. |
| F-AIS-005 | Chỉ số đánh giá | Text | Có | Tổng hợp; không chứa dữ liệu cá nhân. |
| F-AIS-006 | Cờ dữ liệu tổng hợp | Boolean | Có | Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng. |
| F-AIS-001 | Mã mô hình | Text | Có | Duy nhất; ghim phiên bản; kiểm mã băm. |
| F-AIS-002 | Nhiệm vụ mô hình | Dropdown | Có | Trích xuất điều khoản / Diễn đạt / Trả lời... |
| F-AIS-003 | Trạng thái mô hình | Dropdown | Có | Đang dùng / Chờ đánh giá / Đã gỡ. |
| F-AIS-004 | Quyền vai trò mô hình ngôn ngữ | Dropdown | Có | Cho phép / Không (Diễn đạt lại, Trích xuất = Cho phép; Quyết định nhãn pháp lý, Tự bổ sung dữ kiện thiếu = Không). |

- **Xác nhận trước thao tác quan trọng:** UC-AIS-02 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H16 – Chia sẻ gia đình

- **Hình/UI:** UI-16 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Grant người thân
- **UC liên kết:** UC-DBT-04, UC-DBT-05

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Chọn mục chia sẻ cho từng người | Table | UC-DBT-04 | DBT.family_share_items | — |
| Thời hạn / Gia hạn / Thu hồi | Panel | UC-DBT-05 | DBT.family_share_expiry | — |
| Nhật ký truy cập | List | UC-DBT-05 | SHR.sharelog_result | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-DBT-010 | Liên hệ mời người thân | Text | Có | Email/số điện thoại hoặc mã mời; có phương án không phụ thuộc email. |
| F-DBT-011 | Mục tài chính chia sẻ cho người thân | Dropdown | Có | Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương, Nhật ký giờ làm. |
| F-DBT-012 | Thời hạn chia sẻ cho người thân | Date | Có | Mặc định 14 ngày; có thể gia hạn. |
| F-SHR-006 | Trạng thái grant | Dropdown | Có | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |

- **Xác nhận trước thao tác quan trọng:** UC-DBT-04, UC-DBT-05 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H17 – Tin nhắn người dùng (Specialist)

- **Hình/UI:** UI-19 | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Soạn phản hồi
- **UC liên kết:** UC-SUP-02, UC-SUP-03, UC-SUP-07

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Soạn phản hồi + mẫu | Form | UC-SUP-07 | SUP.case_template_id | — |
| Checklist trước khi gửi | Checklist | UC-SUP-07 | SUP.case_message_body | — |
| Lịch sử tin nhắn | List | UC-SUP-07 | SUP.case_status | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-SUP-002 | Trạng thái ca | Dropdown | Có | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| F-SUP-006 | Nội dung phản hồi/yêu cầu bổ sung | Text | Có | Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ dễ hiểu. |
| F-SUP-001 | Mã ca | Text | Có | Dạng #nnnn, duy nhất. |
| F-SUP-004 | Chuyên viên phụ trách | Text | Có | Thuộc cùng tổ chức, đã xác minh. |
| F-SUP-005 | Quyền đọc đến | Date | Có | Bằng hạn grant; hết hạn thì chỉ còn metadata. |
| F-SUP-007 | Mẫu phản hồi | Dropdown | Không | Chọn từ thư viện mẫu đã duyệt. |

- **Xác nhận trước thao tác quan trọng:** UC-SUP-07 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H18 – Bảo mật và chia sẻ

- **Hình/UI:** UI-22 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Khóa, khôi phục, nhật ký Z1
- **UC liên kết:** UC-RAD-02, UC-SEC-01, UC-SEC-02, UC-SEC-03, UC-SEC-04, UC-SHR-01, UC-SHR-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Khóa truy cập & thiết bị | List | UC-SEC-01 | SEC.device_registered | — |
| Khôi phục | Panel | UC-SEC-02 | SEC.recovery_phrase | — |
| Nhật ký Cổng gửi ra (Z1) | Table | UC-SHR-02 | SHR.sharelog_result | — |
| Quyền riêng tư (toggle) | Toggle | UC-SEC-03 | SEC.privacy_radar | — |
| Xuất / Xóa dữ liệu | Button | UC-SEC-04 | SEC.export_scope | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-RAD-001 | Đồng ý tham gia Wage Radar | Boolean | Có | Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào. |
| F-RAD-008 | Chế độ Radar | Dropdown | Có | A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). |
| F-RAD-010 | Ngân sách riêng tư ε | Decimal | Có | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |
| F-RAD-012 | Thời hạn lưu báo cáo | Integer | Có | Ngày; theo chính sách Radar. |
| F-SHR-008 | Kết quả gửi | Dropdown | Có | Đã gửi / Đã thu hồi / Bạn đã hủy. |
| F-SEC-001 | Khóa ứng dụng | Dropdown | Có | Sinh trắc/PIN/passkey; bật mặc định khi có dữ liệu nhạy cảm. |
| F-SEC-003 | Thiết bị tin cậy | Text | Không | Danh sách thiết bị; có thể thêm thiết bị dự phòng. |
| F-AUT-013 | Phương thức xác thực | Dropdown | Có | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). |
| F-SEC-002 | Cụm khôi phục | Text | Có | Hiển thị một lần; user tự lưu; mất cả thiết bị và cụm thì không khôi phục được (AD-6). |
| F-SEC-004 | Cài đặt Radar | Boolean | Có | Đồng bộ với đồng ý Radar. |
| F-SEC-005 | Cho phép chia sẻ cho chuyên viên | Boolean | Có | Bật/tắt chung; mỗi lần chia sẻ vẫn cần xác nhận. |
| F-SEC-006 | Gửi báo cáo ẩn danh để cải thiện | Boolean | Có | Mặc định tắt; nội dung dữ liệu chưa được mô tả trong báo cáo (đã chốt, xem DEC-25). |
| F-SEC-007 | Phạm vi xuất dữ liệu | Dropdown | Có | Toàn bộ / Theo module. |
| F-SEC-008 | Xác nhận xóa dữ liệu | Boolean | Có | Xóa cục bộ ngay; bản ở Z2 xóa theo chính sách lưu. |
| F-SHR-001 | Mã grant | UUID | Có | Duy nhất. |
| F-SHR-002 | Người nhận (chuyên viên/tổ chức/người thân) | Text | Có | Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh. |
| F-SHR-003 | Mục đích chia sẻ | Text | Có | Bắt buộc; hiển thị cho người nhận. |
| F-SHR-004 | Hạn truy cập | Date | Có | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |
| F-SHR-005 | Phạm vi chia sẻ (danh sách trường) | Text | Có | Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. |
| F-SHR-007 | Mã so khớp khóa người nhận | Text | Có | Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ. |
| F-SHR-006 | Trạng thái grant | Dropdown | Có | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |

- **Xác nhận trước thao tác quan trọng:** UC-SEC-01, UC-SEC-04, UC-SHR-01, UC-SHR-02 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H19 – Dựng lại quyền lợi (ERR)

- **Hình/UI:** UI-23 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Khoảng quyền lợi, giả thuyết
- **UC liên kết:** UC-ERR-01

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Khoảng quyền lợi theo giả thuyết | Chart | UC-ERR-01 | ERR.rights_range_min; ERR.rights_range_max | Đơn vị CU |
| Bảng giả thuyết | Table | UC-ERR-01 | ERR.hypothesis_status | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ERR-001 | Đơn vị quyền lợi mô phỏng (CU) | Decimal | Không | Chỉ là đơn vị mô phỏng trong minh họa; không quy đổi tiền khi chưa xác định. |
| F-ERR-002 | Cận dưới khoảng quyền lợi | Decimal | Không | Theo giả thuyết và miền đã mô hình hóa; không phải khoảng tin cậy xác suất. |
| F-ERR-003 | Cận trên khoảng quyền lợi | Decimal | Không | ≥ cận dưới. |
| F-ERR-004 | Mã giả thuyết | Text | Có | Chọn từ danh mục giả thuyết đã kiểm duyệt. |
| F-ERR-005 | Trạng thái giả thuyết | Dropdown | Có | Khả thi / Bị loại / Chưa đủ dữ liệu. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H20 – Bằng chứng chủ động

- **Hình/UI:** UI-24 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Đề xuất bằng chứng
- **UC liên kết:** UC-ERR-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Đề xuất thu thập bằng chứng | Table | UC-ERR-02 | ERR.evidence_q_utility; ERR.evidence_q_effort | — |
| Bạn chọn (toggle) | Toggle | UC-ERR-02 | ERR.evidence_q_decision | Tự chụp/đọc tin nhắn: Đã chốt (xem DEC-28) |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ERR-006 | Câu hỏi/bằng chứng đề xuất | Text | Có | Phải có lý do, dữ liệu cần bổ sung, kịch bản có thể loại trừ và lựa chọn bỏ qua. |
| F-ERR-007 | Mức hữu ích | Dropdown | Có | Cao / Vừa / Thấp (xếp hạng theo mức thu hẹp khoảng, không dùng điểm tổng). |
| F-ERR-008 | Mức nỗ lực | Dropdown | Có | Thấp / Vừa / Cao. |
| F-ERR-009 | Quyết định của người dùng | Dropdown | Có | Làm / Bỏ qua. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H21 – Hồ sơ kiểm chứng (Specialist)

- **Hình/UI:** UI-25 | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Mệnh đề–nguồn–kết quả
- **UC liên kết:** UC-GRD-01, UC-SUP-06, UC-SUP-08, UC-SUP-12

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Mệnh đề–nguồn–kết quả | Table | UC-SUP-08 | GRD.assertion_status | — |
| Xuất gói / Đóng ca | Button | UC-SUP-12 | SUP.case_close_reason | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-GRD-001 | Mã nhận định | UUID | Có | Duy nhất. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| F-GRD-003 | Tham chiếu chứng cứ | Text | Có | Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ. |
| F-GRD-004 | Quy tắc và phiên bản được dẫn | Text | Không | Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi. |
| F-GRD-005 | Mã băm dấu vết phép tính | Hash | Có | Chạy lại từ snapshot phải ra cùng mã băm. |
| F-GRD-006 | Dữ liệu thiếu và giới hạn | Text | Có | Bắt buộc nêu trong câu hiển thị. |
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| F-EVI-007 | Chữ ký điểm kiểm | Hash | Có | Ký bằng khóa ký thiết bị. |
| F-SUP-009 | Lý do đóng ca | Text | Có | Bắt buộc khi đóng. |

- **Xác nhận trước thao tác quan trọng:** UC-SUP-12 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H22 – Tác động pháp lý (Admin)

- **Hình/UI:** UI-26 | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** So sánh phiên bản [Nhóm quyền: Knowledge Editor/Knowledge Reviewer]
- **UC liên kết:** UC-IMP-01, UC-IMP-02, UC-KNW-04

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Tác động theo quy tắc | Table | UC-IMP-01 | IMP.impact_label_change | — |
| Phản ví dụ & Quyết định phát hành | Panel | UC-IMP-02 | IMP.impact_release_decision | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-IMP-001 | Phiên bản so sánh (từ) | Text | Có | Tồn tại trong lịch sử Law Pack. |
| F-IMP-002 | Phiên bản so sánh (đến) | Text | Có | Khác phiên bản từ. |
| F-IMP-003 | Bộ hồ sơ mẫu tổng hợp | Text | Có | Chỉ dữ liệu tổng hợp (SYNTHETIC DATA). |
| F-IMP-004 | Chuyển nhãn trước → sau | Text | Có | Ví dụ Phù hợp → Cần hỏi lại. |
| F-IMP-005 | Phản ví dụ được tạo | Text | Không | Hồ sơ mẫu có nhãn đổi; cần chuyên viên rà soát. |
| F-IMP-006 | Quyết định phát hành | Dropdown | Có | Gửi duyệt / Giữ bản hiện tại. |
| F-KNW-012 | Quyết định rà soát | Dropdown | Có | Duyệt / Trả lại; reviewer khác editor. |
| F-KNW-013 | Lý do trả lại | Text | Có | Bắt buộc khi trả lại. |
| F-KNW-010 | Trạng thái phiên bản | Dropdown | Có | Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. |

- **Xác nhận trước thao tác quan trọng:** UC-IMP-02, UC-KNW-04 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H23 – Hoa tiêu quyền lợi (RCN)

- **Hình/UI:** UI-27 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Trục thời gian
- **UC liên kết:** UC-RCN-01, UC-RCN-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Trục thời gian | Chart | UC-RCN-01 | RCN.rcn_notice_day; RCN.rcn_deadline_day | — |
| Trạng thái theo ngày | Table | UC-RCN-02 | RCN.rcn_result_state | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-RCN-001 | Mục tiêu chuyển tiếp | Dropdown | Có | Chuyển việc / Kết thúc hợp đồng / Gia hạn / Trở về. |
| F-RCN-002 | Chân trời tính (ngày) | Integer | Có | > 0; hữu hạn. |
| F-RCN-003 | Ngày thông báo (mốc 0) | Date | Có | Mốc tham chiếu của các khoảng thời hạn. |
| F-RCN-004 | Ngày mục tiêu | Integer | Không | Trong chân trời; ví dụ 20. |
| F-RCN-005 | Hạn cuối | Integer | Không | Trong chân trời; ví dụ 30. |
| F-RCN-006 | Ngày giấy phép có thể làm | Text | Không | Danh sách ngày (ví dụ 12, 18, 24); chưa rõ nguồn (đã chốt, xem DEC-39). |
| F-RCN-007 | Nhóm áp dụng (A/B) | Dropdown | Không | Nếu chưa biết nhóm trả 'Chưa rõ'; không giả định. |
| F-RCN-008 | Trạng thái kết quả | Dropdown | Có | Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. |
| F-RCN-009 | Phản ví dụ | Text | Không | Nêu ràng buộc xung đột; không kết luận pháp lý. |

- **Xác nhận trước thao tác quan trọng:** UC-RCN-02 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H24 – Rà soát lịch và phản ví dụ

- **Hình/UI:** UI-28 | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Kịch bản RCN
- **UC liên kết:** UC-SUP-09

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Kịch bản và kết quả | Table | UC-SUP-09 | RCN.rcn_result_state | — |
| Gửi giải thích | Form | UC-SUP-09 | SUP.case_message_body | — |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-RCN-008 | Trạng thái kết quả | Dropdown | Có | Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. |
| F-RCN-009 | Phản ví dụ | Text | Không | Nêu ràng buộc xung đột; không kết luận pháp lý. |

- **Xác nhận trước thao tác quan trọng:** UC-SUP-09 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H25 – Tổng quan người lao động (web, bản tổng quan đầy đủ)

- **Hình/UI:** UI-17 | **Nền tảng:** Web | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Tổng quan hành trình, kỳ lương, việc nên làm, chuỗi nhật ký bằng chứng (bản web của UI-01)
- **UC liên kết:** UC-DSH-01, UC-EVI-02, UC-LOG-03, UC-PAY-02
**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-DSH-006 | Tiến độ hồ sơ | Text | Không | Dạng x/y mục; chỉ đọc, hệ thống tính. |
| F-DSH-004 | Tên việc cần làm | Text | Có | Tối đa 200 ký tự; sinh từ kết quả kiểm tra hoặc do user thêm. |
| F-DSH-005 | Hạn việc | Date | Không | Không nhỏ hơn ngày tạo. |
| F-AUT-012 | Giai đoạn hành trình | Dropdown | Có | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| F-LOG-010 | Ngày bắt đầu kỳ lương | Date | Có | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| F-LOG-011 | Ngày kết thúc kỳ lương | Date | Có | Lớn hơn ngày bắt đầu. |
| F-EVI-006 | Vị trí trong chuỗi | Integer | Có | Tăng dần; sửa một mục làm đứt chuỗi. |
| F-EVI-005 | Mã băm nội dung | Hash | Có | Hệ thống sinh sau khi chuẩn hóa nội dung. |
| F-EVI-007 | Chữ ký điểm kiểm | Hash | Có | Ký bằng khóa ký thiết bị. |
| F-EVI-008 | Dấu thời gian ngoài (tùy chọn) | Boolean | Không | Mặc định tắt; khi bật chỉ gửi mã băm. |
| F-LOG-006 | Thời lượng (giờ) | Decimal | Không | Hệ thống tính; chỉ đọc. |
| F-LOG-007 | Mức nguồn | Dropdown | Có | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |
| F-PAY-014 | Chênh lệch quan sát | Decimal | Không | Hệ thống tính từ hai nguồn trên cùng cơ sở; không tự kết luận vi phạm. |
| F-PAY-015 | Giả thuyết nguyên nhân | Text | Không | Chọn từ danh mục giả thuyết đã kiểm duyệt (kỳ chốt, ca qua ngày, hoàn ứng, nhiều đợt, lỗi nhận dạng...). |
| F-PAY-016 | Mã băm lần chạy đối chiếu | Hash | Có | Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H26 – Trung tâm chức năng / điều hướng (Web: lưới chức năng; App: tab Thêm)

- **Hình/UI:** UI-18 | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Lưới 12 chức năng, hoạt động gần đây, lối tắt, tài khoản (khóa truy cập, chia sẻ, ngôn ngữ)
- **UC liên kết:** UC-DBT-04, UC-DSH-01, UC-SEC-01
**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-DBT-010 | Liên hệ mời người thân | Text | Có | Email/số điện thoại hoặc mã mời; có phương án không phụ thuộc email. |
| F-DBT-011 | Mục tài chính chia sẻ cho người thân | Dropdown | Có | Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương, Nhật ký giờ làm. |
| F-DBT-012 | Thời hạn chia sẻ cho người thân | Date | Có | Mặc định 14 ngày; có thể gia hạn. |
| F-SHR-006 | Trạng thái grant | Dropdown | Có | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |
| F-DSH-006 | Tiến độ hồ sơ | Text | Không | Dạng x/y mục; chỉ đọc, hệ thống tính. |
| F-DSH-004 | Tên việc cần làm | Text | Có | Tối đa 200 ký tự; sinh từ kết quả kiểm tra hoặc do user thêm. |
| F-DSH-005 | Hạn việc | Date | Không | Không nhỏ hơn ngày tạo. |
| F-AUT-012 | Giai đoạn hành trình | Dropdown | Có | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| F-LOG-010 | Ngày bắt đầu kỳ lương | Date | Có | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| F-LOG-011 | Ngày kết thúc kỳ lương | Date | Có | Lớn hơn ngày bắt đầu. |
| F-EVI-006 | Vị trí trong chuỗi | Integer | Có | Tăng dần; sửa một mục làm đứt chuỗi. |
| F-SEC-001 | Khóa ứng dụng | Dropdown | Có | Sinh trắc/PIN/passkey; bật mặc định khi có dữ liệu nhạy cảm. |
| F-SEC-003 | Thiết bị tin cậy | Text | Không | Danh sách thiết bị; có thể thêm thiết bị dự phòng. |
| F-AUT-013 | Phương thức xác thực | Dropdown | Có | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). |

- **Xác nhận trước thao tác quan trọng:** UC-DBT-04, UC-SEC-01 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H27 – Tổng quan quản trị (web)

- **Hình/UI:** UI-20 | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Vùng Z0–Z3, tình trạng thành phần, việc cần xử lý, nhật ký kiểm toán rút gọn
- **UC liên kết:** UC-ADM-01, UC-ADM-06, UC-AUD-01
**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ADM-002 | Trạng thái tài khoản | Dropdown | Có | Hoạt động / Khóa / Chờ xác minh. |
| F-AUD-008 | Mã sự cố | Text | Có | Duy nhất. |
| F-AUD-009 | Mức độ sự cố | Dropdown | Có | Cao/Trung bình/Thấp. |
| F-AUD-001 | Sự kiện kiểm toán | Text | Có | Ghi mọi truy cập đặc quyền; không sửa/xóa. |
| F-AUD-002 | Người thực hiện | Text | Có | Mã tài khoản. |
| F-AUD-003 | Thời điểm | DateTime | Có | UTC ISO 8601. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### H28 – Cảnh báo và phê duyệt (Admin app / nhật ký kiểm toán)

- **Hình/UI:** UI-21 | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** đã có mockup
- **Mục đích:** Cảnh báo cần xử lý, duyệt nhanh gói luật (2 người duyệt), nhật ký kiểm toán
- **UC liên kết:** UC-ADM-03, UC-AUD-01, UC-AUD-03, UC-KNW-04
**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ADM-003 | Tên tổ chức | Text | Có | Duy nhất trong danh mục tổ chức. |
| F-ADM-005 | Trạng thái xác minh | Dropdown | Có | Chờ xác minh / Đã xác minh / Từ chối / Thu hồi. |
| F-ADM-006 | Tư cách hành nghề/chứng nhận chuyên viên | File | Không | Bắt buộc với Legal Expert; file PDF/ảnh. |
| F-ADM-007 | Role được gán | Dropdown | Có | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |
| F-AUD-001 | Sự kiện kiểm toán | Text | Có | Ghi mọi truy cập đặc quyền; không sửa/xóa. |
| F-AUD-002 | Người thực hiện | Text | Có | Mã tài khoản. |
| F-AUD-003 | Thời điểm | DateTime | Có | UTC ISO 8601. |
| F-AUD-006 | Mã khóa ký | Text | Có | Khóa gốc TUF offline, chữ ký ngưỡng. |
| F-AUD-007 | Hạn khóa/metadata | Date | Có | Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). |
| F-KNW-012 | Quyết định rà soát | Dropdown | Có | Duyệt / Trả lại; reviewer khác editor. |
| F-KNW-013 | Lý do trả lại | Text | Có | Bắt buộc khi trả lại. |
| F-KNW-010 | Trạng thái phiên bản | Dropdown | Có | Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. |

- **Xác nhận trước thao tác quan trọng:** UC-ADM-03, UC-KNW-04 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX01 – Onboarding, đăng ký/đăng nhập, khôi phục tài khoản

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Không có menu/màn hình nào cho điểm vào; báo cáo yêu cầu xác thực theo role (Bảng 25) và onboarding (§16.1).
- **UC liên kết:** UC-AUT-01, UC-AUT-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-AUT-01 | AUT.display_name; AUT.ui_language; AUT.origin_country; AUT.work_country | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AUT-001 | Tên hiển thị | Text | Có | 1–100 ký tự; không bắt buộc là tên thật. |
| F-AUT-002 | Ngôn ngữ giao diện | Dropdown | Có | Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack). |
| F-AUT-003 | Quốc gia xuất phát | Dropdown | Không | Thuộc danh mục quốc gia (Global master data). User được phép bỏ qua. |
| F-AUT-004 | Quốc gia nơi làm việc | Dropdown | Có | Thuộc danh mục quốc gia; quyết định Law Pack áp dụng. |
| F-AUT-005 | Vùng/tỉnh/bang nơi làm việc | Dropdown | Không | Thuộc danh mục vùng của quốc gia đã chọn. |
| F-AUT-006 | Ngành/nhóm việc làm | Dropdown | Không | Thuộc danh mục ngành (Industry Pack). |
| F-AUT-007 | Tình trạng lưu trú/giấy phép lao động | Dropdown | Không | Thuộc danh mục tư cách của quốc gia; không bắt buộc, user có quyền bỏ qua. |
| F-AUT-009 | Đơn vị tiền quê nhà | Dropdown | Không | Mã ISO 4217. |
| F-AUT-010 | Đơn vị tiền nơi làm việc | Dropdown | Có | Mã ISO 4217. |
| F-AUT-012 | Giai đoạn hành trình | Dropdown | Có | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |
| F-AUT-013 | Phương thức xác thực | Dropdown | Có | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). |
| F-AUT-014 | Mã tổ chức của tài khoản | UUID | Không | Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX02 – Bối cảnh việc làm (EmploymentContext): quốc gia, nơi làm, ngành, tư cách, hợp đồng theo thời gian

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Law Pack và RCN cần bối cảnh theo ngày hiệu lực nhưng không có chỗ khai báo/sửa trên menu.
- **UC liên kết:** UC-AUT-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-AUT-03 | AUT.work_country; AUT.work_region; AUT.industry; AUT.residence_status | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AUT-004 | Quốc gia nơi làm việc | Dropdown | Có | Thuộc danh mục quốc gia; quyết định Law Pack áp dụng. |
| F-AUT-005 | Vùng/tỉnh/bang nơi làm việc | Dropdown | Không | Thuộc danh mục vùng của quốc gia đã chọn. |
| F-AUT-006 | Ngành/nhóm việc làm | Dropdown | Không | Thuộc danh mục ngành (Industry Pack). |
| F-AUT-007 | Tình trạng lưu trú/giấy phép lao động | Dropdown | Không | Thuộc danh mục tư cách của quốc gia; không bắt buộc, user có quyền bỏ qua. |
| F-AUT-008 | Hạn hiệu lực giấy phép | Date | Không | Định dạng ngày ISO; không nhỏ hơn ngày bắt đầu hiệu lực (nếu có). |
| F-AUT-011 | Ngày hiệu lực bối cảnh | Date | Có | Không được trùng khoảng với bản ghi bối cảnh khác của cùng người; lưu lịch sử, không ghi đè. |
| F-AUT-012 | Giai đoạn hành trình | Dropdown | Có | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX03 – Trung tâm thông báo (chuông chỉ là biểu tượng, chưa có màn hình)

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Cảnh báo lệch, hạn grant, gói luật đổi cần nơi xem và xử lý; có icon chuông ở mọi màn hình nhưng không có trang.
- **UC liên kết:** UC-DSH-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-DSH-02 | DSH.notif_type; DSH.notif_reason; DSH.notif_status | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-DSH-001 | Loại thông báo | Dropdown | Có | Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống. |
| F-DSH-002 | Lý do hiển thị | Text | Có | Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội. |
| F-DSH-003 | Trạng thái thông báo | Dropdown | Có | Mới / Đã đọc / Đã xử lý / Đã bỏ qua. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX04 – Hồ sơ hợp đồng: tab So sánh phiên bản / So sánh trước khi ký

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Báo cáo mô tả so sánh phụ lục và chế độ so sánh trước ký, mockup UI-02 chỉ có bảng điều khoản.
- **UC liên kết:** UC-CON-03, UC-CON-04

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-CON-03 | CON.contract_version_no; CON.clause_diff_type; CON.clause_source_ref | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-CON-003 | Số phiên bản hợp đồng/phụ lục | Integer | Có | Tăng dần theo từng hợp đồng; không ghi đè bản cũ. |
| F-CON-015 | Loại thay đổi giữa hai phiên bản | Dropdown | Có | Thêm / Bỏ / Thay đổi / Chưa ghép được. |
| F-CON-013 | Nguồn điều khoản (trang, dòng) | Text | Có | Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. |
| F-CON-002 | Tệp hợp đồng (ảnh/PDF) | File | Có | PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên. |
| F-CON-006 | Đơn vị lương và mức lương | Decimal | Có | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |
| F-CON-012 | Điều khoản phí/giữ giấy tờ | Text | Không | Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát. |
| F-TWN-010 | Quốc gia của lời đề nghị việc làm | Dropdown | Không | Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX05 – Nhật ký giờ làm: hiệu chỉnh sau khóa kỳ

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Báo cáo nêu hiệu chỉnh; chưa có luồng/màn hình.
- **UC liên kết:** UC-LOG-04

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-LOG-04 | LOG.correction_reason; LOG.period_lock_status; LOG.event_start; LOG.event_end | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-LOG-013 | Lý do hiệu chỉnh | Text | Có | Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ. |
| F-LOG-012 | Trạng thái khóa kỳ | Dropdown | Có | Mở / Đã khóa (snapshot) / Cần tính lại. |
| F-LOG-003 | Thời điểm bắt đầu | DateTime | Có | ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm. |
| F-LOG-004 | Thời điểm kết thúc | DateTime | Có | Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX06 – Yêu cầu hỗ trợ và Ca của tôi (trạng thái, tin nhắn từ chuyên viên, bổ sung theo yêu cầu)

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Chuyên viên có "Tin nhắn người dùng" nhưng phía User không có menu nhận và trả lời; chỉ có nút Chuyển cho chuyên viên trong Trợ lý.
- **UC liên kết:** UC-SUP-01, UC-SUP-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-SUP-01 | SUP.case_id; SUP.case_status; SHR.grant_id | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-SUP-001 | Mã ca | Text | Có | Dạng #nnnn, duy nhất. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| F-SHR-001 | Mã grant | UUID | Có | Duy nhất. |
| F-SUP-006 | Nội dung phản hồi/yêu cầu bổ sung | Text | Có | Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ dễ hiểu. |

- **Xác nhận trước thao tác quan trọng:** UC-SUP-01 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX07 – Tìm kênh hỗ trợ / tổ chức đã xác minh theo quốc gia

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Báo cáo nói hướng dẫn liên hệ tổ chức hỗ trợ và kênh hỗ trợ; chưa có danh bạ phía User.
- **UC liên kết:** UC-ADM-07, UC-AGT-01, UC-SUP-14

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-SUP-14 | SUP.support_country; SUP.support_language; SUP.support_type; ADM.directory_channel | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ADM-011 | Kênh hỗ trợ đã xác minh (danh bạ) | Text | Không | Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. |
| F-ADM-003 | Tên tổ chức | Text | Có | Duy nhất trong danh mục tổ chức. |
| F-AGT-001 | Tin nhắn người dùng | Text | Có | Chỉ truy cập dữ liệu đã cấp quyền; chống chèn lệnh từ tài liệu. |
| F-AGT-002 | Chế độ trả lời | Dropdown | Có | Bật: mô hình chỉ diễn đạt kết quả có cấu trúc; Từ chối khi thiếu nguồn; Chỉ dùng dữ liệu trên máy. |
| F-AGT-003 | Mệnh đề đã kiểm | Text | Có | Mỗi mệnh đề có trạng thái Đã kiểm hoặc Từ chối kết luận và liên kết căn cứ. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| F-SUP-010 | Quốc gia cần hỗ trợ | Dropdown | Có | Thuộc danh mục quốc gia; mặc định lấy từ EmploymentContext, user được đổi. |
| F-SUP-011 | Ngôn ngữ cần hỗ trợ | Dropdown | Không | Mã BCP-47 thuộc Language Pack. |
| F-SUP-012 | Loại hỗ trợ | Dropdown | Không | Danh mục do Admin quản lý (ví dụ tư vấn pháp lý, hỗ trợ khẩn, tiền lương, chỗ ở). |
| F-SUP-013 | Thời gian hoạt động của kênh | Text | Không | Hiển thị theo múi giờ của user; do Admin nhập ở danh bạ. |

- **Xác nhận trước thao tác quan trọng:** UC-ADM-07 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX08 – Màn hình an toàn khẩn: dấu hiệu ép buộc, đe dọa, trả đũa

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Báo cáo có kịch bản này (giữ giấy tờ, ép buộc); chưa có giao diện hướng dẫn an toàn.
- **UC liên kết:** UC-AGT-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-AGT-03 | AGT.agent_distress_flag; ADM.directory_channel | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AGT-005 | Dấu hiệu ép buộc/đe dọa/trả đũa | Boolean | Không | Hệ thống đề xuất; user xác nhận; không tự gửi cảnh báo. |
| F-ADM-011 | Kênh hỗ trợ đã xác minh (danh bạ) | Text | Không | Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX09 – La bàn pháp lý: Tác động thay đổi luật lên hồ sơ của tôi

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Báo cáo mô tả phân tích tác động khi luật đổi; chưa có màn hình phía User.
- **UC liên kết:** UC-LEG-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-LEG-03 | LEG.lawpack_installed_version; GRD.assertion_status | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-LEG-005 | Phiên bản Law Pack đã cài | Text | Có | Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. |
| F-GRD-002 | Trạng thái nhận định | Dropdown | Có | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX10 – Mô phỏng thu nhập: So sánh lời đề nghị nhiều quốc gia

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Báo cáo nêu so sánh lời đề nghị; UI-05 chỉ có kịch bản đơn.
- **UC liên kết:** UC-TWN-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-TWN-02 | TWN.offer_country; TWN.scenario_income_gross; CON.contract_wage_unit | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-TWN-010 | Quốc gia của lời đề nghị việc làm | Dropdown | Không | Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết. |
| F-TWN-002 | Thu nhập gộp kỳ | Decimal | Có | Lấy từ hợp đồng/kỳ đã đối chiếu hoặc user nhập; số thập phân chính xác. |
| F-CON-006 | Đơn vị lương và mức lương | Decimal | Có | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX11 – Kho bằng chứng: Đính chính chứng cứ (bản ghi bổ sung)

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Báo cáo nêu đính chính thêm vào, không sửa bản cũ.
- **UC liên kết:** UC-EVI-04

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-EVI-04 | EVI.evidence_correction_of; EVI.evidence_file; LOG.correction_reason | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-EVI-009 | Mục được đính chính | UUID | Không | Bắt buộc với bản đính chính; bản đính chính là bản ghi mới. |
| F-EVI-003 | Tệp chứng cứ | File | Có | Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. |
| F-LOG-013 | Lý do hiệu chỉnh | Text | Có | Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX12 – Màn hình Người thân: chấp nhận lời mời và xem mục được cấp

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Mockup chỉ có phía người cấp quyền (UI-16); phía người nhận không có màn hình.
- **UC liên kết:** UC-DBT-06

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-DBT-06 | DBT.family_share_items; SHR.grant_expiry | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-DBT-011 | Mục tài chính chia sẻ cho người thân | Dropdown | Có | Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương, Nhật ký giờ làm. |
| F-SHR-004 | Hạn truy cập | Date | Có | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX13 – Cài đặt tài khoản và hồ sơ: ngôn ngữ, múi giờ, thiết bị, đồng bộ

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Bản app có mục Ngôn ngữ trong tab Thêm; bản web không có menu Cài đặt.
- **UC liên kết:** UC-AUT-04, UC-SEC-01, UC-SEC-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-AUT-04 | AUT.display_name; AUT.ui_language; AUT.workplace_language; AUT.timezone | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AUT-001 | Tên hiển thị | Text | Có | 1–100 ký tự; không bắt buộc là tên thật. |
| F-AUT-002 | Ngôn ngữ giao diện | Dropdown | Có | Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack). |
| F-AUT-015 | Ngôn ngữ nơi làm việc | Dropdown | Không | Mã BCP-47 thuộc Language Pack; dùng soạn bản nháp song ngữ; user được bỏ qua. |
| F-AUT-016 | Múi giờ | Dropdown | Có | Thuộc danh mục múi giờ IANA; ảnh hưởng ca qua nửa đêm và kỳ lương; mặc định theo thiết bị. |
| F-AUT-017 | Kênh nhận thông báo | Dropdown | Không | Trong ứng dụng / Đẩy / Email; Email chỉ khả dụng khi có tài khoản; mặc định Trong ứng dụng; nội dung thông báo luôn trung tính. |
| F-SEC-001 | Khóa ứng dụng | Dropdown | Có | Sinh trắc/PIN/passkey; bật mặc định khi có dữ liệu nhạy cảm. |
| F-SEC-003 | Thiết bị tin cậy | Text | Không | Danh sách thiết bị; có thể thêm thiết bị dự phòng. |
| F-AUT-013 | Phương thức xác thực | Dropdown | Có | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). |
| F-SEC-004 | Cài đặt Radar | Boolean | Có | Đồng bộ với đồng ý Radar. |
| F-SEC-005 | Cho phép chia sẻ cho chuyên viên | Boolean | Có | Bật/tắt chung; mỗi lần chia sẻ vẫn cần xác nhận. |
| F-SEC-006 | Gửi báo cáo ẩn danh để cải thiện | Boolean | Có | Mặc định tắt; nội dung dữ liệu chưa được mô tả trong báo cáo (đã chốt, xem DEC-25). |

- **Xác nhận trước thao tác quan trọng:** UC-SEC-01 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX14 – Đăng nhập, xác minh tư cách chuyên viên, hồ sơ tổ chức

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Quyền chuyên viên phải được xác minh (Bảng 4); không có màn hình đăng ký/chờ duyệt.
- **UC liên kết:** UC-ADM-03, UC-AUT-02, UC-AUT-05

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-AUT-05 | AUT.applicant_org_id; ADM.org_name; ADM.specialist_credential; ADM.role_assignment | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ADM-003 | Tên tổ chức | Text | Có | Duy nhất trong danh mục tổ chức. |
| F-ADM-005 | Trạng thái xác minh | Dropdown | Có | Chờ xác minh / Đã xác minh / Từ chối / Thu hồi. |
| F-ADM-006 | Tư cách hành nghề/chứng nhận chuyên viên | File | Không | Bắt buộc với Legal Expert; file PDF/ảnh. |
| F-ADM-007 | Role được gán | Dropdown | Có | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |
| F-AUT-013 | Phương thức xác thực | Dropdown | Có | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). |
| F-AUT-014 | Mã tổ chức của tài khoản | UUID | Không | Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh. |
| F-AUT-001 | Tên hiển thị | Text | Có | 1–100 ký tự; không bắt buộc là tên thật. |
| F-AUT-020 | Tổ chức đề nghị liên kết | UUID | Có | Phải trỏ tới tổ chức đã đăng ký (F-ADM-003) hoặc kèm yêu cầu đăng ký tổ chức mới. |
| F-AUT-018 | Trạng thái xác minh tư cách chuyên viên | Dropdown | Có | Chưa nộp / Chờ xác minh / Cần bổ sung / Đã xác minh / Từ chối / Hết hạn; chỉ Admin được chuyển sang Đã xác minh hoặc Từ chối. |
| F-AUT-019 | Ghi chú xác minh | Text | Không | Bắt buộc khi trạng thái là Cần bổ sung hoặc Từ chối; tối đa 500 ký tự; không chứa dữ liệu hồ sơ ca. |

- **Xác nhận trước thao tác quan trọng:** UC-ADM-03, UC-AUT-05 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX15 – Phân công, ưu tiên và chuyển ca (nhóm Case Manager)

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Hàng đợi chỉ có Lọc; không có thao tác phân công/ưu tiên/chuyển ca.
- **UC liên kết:** UC-SUP-04

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-SUP-04 | SUP.case_assignee; SUP.case_priority; SUP.case_status | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-SUP-004 | Chuyên viên phụ trách | Text | Có | Thuộc cùng tổ chức, đã xác minh. |
| F-SUP-003 | Mức ưu tiên | Dropdown | Không | Cao / Trung bình / Thấp (đã chốt, xem DEC-38). |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |

- **Xác nhận trước thao tác quan trọng:** UC-SUP-04 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX16 – Ý kiến chuyên gia pháp lý (hộp thư chuyển ca và trả lời)

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Báo cáo có "chuyển chuyên gia"; mockup có chữ "chuyển chuyên gia" nhưng không có hộp thư cho Legal Expert.
- **UC liên kết:** UC-SUP-11

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-SUP-11 | SUP.case_expert_id; SUP.case_status; ADM.specialist_credential | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-SUP-008 | Chuyên gia nhận ca | Text | Không | Bắt buộc khi chuyển chuyên gia; có tư cách hành nghề đã xác minh. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| F-ADM-006 | Tư cách hành nghề/chứng nhận chuyên viên | File | Không | Bắt buộc với Legal Expert; file PDF/ảnh. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX17 – Ra-đa lương: tín hiệu tập thể đủ điều kiện (chỉ xem)

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Bảng 4 cho chuyên viên xem tín hiệu Radar; menu chuyên viên không có mục này.
- **UC liên kết:** UC-RAD-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-RAD-03 | RAD.radar_cell_status; RAD.radar_k_threshold | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-RAD-011 | Trạng thái ô tổng hợp | Dropdown | Có | Hiển thị / Ẩn – dưới ngưỡng. |
| F-RAD-009 | Ngưỡng nhóm tối thiểu k | Integer | Có | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX18 – Ca đã đóng và mở lại; lịch sử ca

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Chỉ có việc "Đóng ca" trong danh sách, không có danh sách ca đã đóng/mở lại.
- **UC liên kết:** UC-SUP-12

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-SUP-12 | SUP.case_close_reason; SUP.case_status | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-SUP-009 | Lý do đóng ca | Text | Có | Bắt buộc khi đóng. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |

- **Xác nhận trước thao tác quan trọng:** UC-SUP-12 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX19 – Quản lý nhóm tổ chức: thành viên, tải công việc, báo cáo tổng hợp

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Báo cáo nêu quản lý ca và nhóm; chỉ có Báo cáo ca.
- **UC liên kết:** UC-SUP-13

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-SUP-13 | SUP.case_template_id; ADM.org_name; SUP.case_status | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-SUP-007 | Mẫu phản hồi | Dropdown | Không | Chọn từ thư viện mẫu đã duyệt. |
| F-ADM-003 | Tên tổ chức | Text | Có | Duy nhất trong danh mục tổ chức. |
| F-SUP-002 | Trạng thái ca | Dropdown | Có | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |

- **Xác nhận trước thao tác quan trọng:** UC-SUP-13 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX20 – Thông báo cho chuyên viên (ca mới, gia hạn/hết quyền đọc, yêu cầu bổ sung)

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R02 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Có icon chuông, chưa có màn hình.
- **UC liên kết:** UC-DSH-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-DSH-02 | DSH.notif_type; DSH.notif_reason; DSH.notif_status | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-DSH-001 | Loại thông báo | Dropdown | Có | Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống. |
| F-DSH-002 | Lý do hiển thị | Text | Có | Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội. |
| F-DSH-003 | Trạng thái thông báo | Dropdown | Có | Mới / Đã đọc / Đã xử lý / Đã bỏ qua. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX21 – Người dùng, tổ chức và xác minh chuyên viên

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Có thẻ "Yêu cầu quyền chuyên viên mới" trong UI-20/21 nhưng không có menu/màn hình xử lý.
- **UC liên kết:** UC-ADM-02, UC-ADM-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-ADM-02 | ADM.account_id; ADM.account_status; ADM.org_name; ADM.org_type | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ADM-001 | Mã tài khoản | UUID | Có | Duy nhất. |
| F-ADM-002 | Trạng thái tài khoản | Dropdown | Có | Hoạt động / Khóa / Chờ xác minh. |
| F-ADM-003 | Tên tổ chức | Text | Có | Duy nhất trong danh mục tổ chức. |
| F-ADM-004 | Loại tổ chức | Dropdown | Có | NGO / Công đoàn độc lập / Trung tâm hỗ trợ pháp lý / Khác. |
| F-ADM-005 | Trạng thái xác minh | Dropdown | Có | Chờ xác minh / Đã xác minh / Từ chối / Thu hồi. |
| F-ADM-006 | Tư cách hành nghề/chứng nhận chuyên viên | File | Không | Bắt buộc với Legal Expert; file PDF/ảnh. |
| F-ADM-007 | Role được gán | Dropdown | Có | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |

- **Xác nhận trước thao tác quan trọng:** UC-ADM-02, UC-ADM-03 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX22 – Màn hình Vai trò: phân quyền và tách đặc quyền soạn/duyệt/phát hành

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Có menu Vai trò nhưng chưa có màn hình; cần ma trận quyền và quy tắc không tự duyệt.
- **UC liên kết:** UC-ADM-04

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-ADM-04 | ADM.role_assignment; ADM.account_id | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ADM-007 | Role được gán | Dropdown | Có | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |
| F-ADM-001 | Mã tài khoản | UUID | Có | Duy nhất. |

- **Xác nhận trước thao tác quan trọng:** UC-ADM-04 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX23 – Nguồn luật, quốc gia và hành lang di cư

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – UI-14 chỉ có phiên bản, quy tắc và trình soạn; báo cáo nêu quản lý nguồn, quốc gia, hành lang.
- **UC liên kết:** UC-KNW-01

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-KNW-01 | KNW.source_id; KNW.jurisdiction_code; KNW.pack_type | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-KNW-001 | Mã nguồn luật | Text | Có | Duy nhất; có đường dẫn nguồn chính thức. |
| F-KNW-002 | Mã thẩm quyền (quốc gia/vùng/hành lang) | Text | Có | Thuộc danh mục Global. |
| F-KNW-003 | Loại gói | Dropdown | Có | Country / Regional / Migration Corridor / Industry / International Standards / Language. |

- **Xác nhận trước thao tác quan trọng:** UC-KNW-01 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX24 – Chính sách Wage Radar: ngưỡng k, ngân sách ε, điều kiện công bố

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Mockup UI-12 hiển thị k ≥ 20; không có nơi cấu hình và phê duyệt chính sách.
- **UC liên kết:** UC-RAD-04

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-RAD-04 | RAD.radar_k_threshold; RAD.radar_epsilon_budget; RAD.radar_retention; RAD.radar_mode | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-RAD-009 | Ngưỡng nhóm tối thiểu k | Integer | Có | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| F-RAD-010 | Ngân sách riêng tư ε | Decimal | Có | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |
| F-RAD-012 | Thời hạn lưu báo cáo | Integer | Có | Ngày; theo chính sách Radar. |
| F-RAD-008 | Chế độ Radar | Dropdown | Có | A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). |

- **Xác nhận trước thao tác quan trọng:** UC-RAD-04 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX25 – Chính sách đồng ý và bảo mật

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Không có menu cho chính sách consent; Cài đặt chưa có màn hình.
- **UC liên kết:** UC-AUD-02

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-AUD-02 | AUD.consent_policy_text; AUD.retention_days | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AUD-004 | Chính sách đồng ý | Text | Có | Có phiên bản; thay đổi có audit. |
| F-AUD-005 | Thời hạn lưu metadata | Integer | Có | > 0; theo chính sách. |

- **Xác nhận trước thao tác quan trọng:** UC-AUD-02 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX26 – Cấu hình tính năng, gói dịch vụ, mẫu thông báo

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Menu Cài đặt chưa có màn hình.
- **UC liên kết:** UC-ADM-05

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-ADM-05 | ADM.feature_flag; ADM.service_plan; ADM.announcement_text | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ADM-008 | Cấu hình chức năng | Text | Có | Khóa cấu hình + giá trị; thay đổi có audit. |
| F-ADM-009 | Gói dịch vụ/thuê bao | Dropdown | Không | Gói theo số chuyên viên/dung lượng (chưa có giá chính thức). |
| F-ADM-010 | Nội dung thông báo hệ thống | Text | Không | Không chứa dữ liệu cá nhân. |

- **Xác nhận trước thao tác quan trọng:** UC-ADM-05 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX27 – Hàng đợi vận hành và xử lý sự cố

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – UI-20 chỉ có chỉ số tình trạng; không có thao tác xử lý.
- **UC liên kết:** UC-ADM-06

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-ADM-06 | AUD.incident_id; AUD.incident_severity | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AUD-008 | Mã sự cố | Text | Có | Duy nhất. |
| F-AUD-009 | Mức độ sự cố | Dropdown | Có | Cao/Trung bình/Thấp. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX28 – Sự cố bảo mật: tiếp nhận, điều tra, đóng

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Chưa có menu cho quy trình sự cố; nhật ký kiểm toán chỉ để xem.
- **UC liên kết:** UC-AUD-04

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-AUD-04 | AUD.incident_id; AUD.incident_severity | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AUD-008 | Mã sự cố | Text | Có | Duy nhất. |
| F-AUD-009 | Mức độ sự cố | Dropdown | Có | Cao/Trung bình/Thấp. |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX29 – Danh bạ tổ chức và kênh hỗ trợ đã xác minh

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Nguồn dữ liệu cho phần Tìm kênh hỗ trợ của User.
- **UC liên kết:** UC-ADM-07

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-ADM-07 | ADM.directory_channel; ADM.org_name | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-ADM-011 | Kênh hỗ trợ đã xác minh (danh bạ) | Text | Không | Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. |
| F-ADM-003 | Tên tổ chức | Text | Có | Duy nhất trong danh mục tổ chức. |

- **Xác nhận trước thao tác quan trọng:** UC-ADM-07 – yêu cầu xác nhận riêng, xem trước dữ liệu, mục đích, người nhận, hạn `[BRD DEC-15]`.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX30 – Màn hình Khóa và chữ ký: xoay khóa, hạn metadata

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Có menu, chưa có màn hình; UI-14/20 chỉ nêu cảnh báo hết hạn.
- **UC liên kết:** UC-AUD-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-AUD-03 | AUD.key_id; AUD.key_expiry | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-AUD-006 | Mã khóa ký | Text | Có | Khóa gốc TUF offline, chữ ký ngưỡng. |
| F-AUD-007 | Hạn khóa/metadata | Date | Có | Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

### HX31 – Màn hình trạng thái hệ thống: ngoại tuyến, đồng bộ lỗi, chưa đủ dữ liệu, đã hết hạn quyền

- **Hình/UI:** Chưa có (đã chốt bổ sung) | **Nền tảng:** Web + App | **Role/Actor:** R01/R02/R03 | **Trạng thái thiết kế:** CHƯA có thiết kế (đề xuất)
- **Mục đích:** Màn hình bổ sung (đã chốt đưa vào BRD, chờ thiết kế) – Nguyên tắc offline-capable và "chưa đủ dữ liệu" cần mẫu màn hình/trạng thái rỗng thống nhất; mockup chỉ có nhãn.
- **UC liên kết:** UC-DSH-02, UC-DSH-03

| Thành phần | Loại | UC | Trường dữ liệu | Ghi chú/hành vi |
|---|---|---|---|---|
| Thành phần chính (đề xuất) | Screen | UC-DSH-03 | DSH.connectivity_state; DSH.last_sync_at; DSH.pending_sync_count; DSH.data_state_badge | Đã chốt – chờ thiết kế UI/UX |

**Trường dữ liệu liên quan (nhãn/kiểu/bắt buộc/điều kiện nhập):**

| Mã | Nhãn | Kiểu | Bắt buộc | Điều kiện nhập |
|---|---|---|---|---|
| F-DSH-001 | Loại thông báo | Dropdown | Có | Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống. |
| F-DSH-002 | Lý do hiển thị | Text | Có | Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội. |
| F-DSH-003 | Trạng thái thông báo | Dropdown | Có | Mới / Đã đọc / Đã xử lý / Đã bỏ qua. |
| F-DSH-007 | Trạng thái kết nối | Dropdown | Có | Trực tuyến / Ngoại tuyến / Hạn chế; do Local Core xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến. |
| F-DSH-008 | Thời điểm đồng bộ gần nhất | DateTime | Không | ISO 8601 UTC; để trống nếu chưa từng đồng bộ. |
| F-DSH-009 | Số thao tác chờ đồng bộ | Number | Có | Số nguyên ≥ 0. |
| F-DSH-010 | Nhãn trạng thái dữ liệu | Dropdown | Có | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0 (logic ba giá trị). |

- **Xác nhận trước thao tác quan trọng:** không có thao tác quan trọng nêu trong BRD.
- **Hiển thị/ẩn/khóa trường, tìm kiếm-lọc-sắp xếp-phân trang:** BRD chưa quy định chi tiết – CẦN XÁC NHẬN khi có thiết kế.

## 11. Đặc tả CRUD

Thao tác suy từ "Quyền trong UC" của các UC dùng trường của thực thể; điều kiện được phép lấy từ cột Quyền truy cập. Kiểu xóa: BRD dùng "Xóa/Thu hồi"; **xóa mềm hay cứng: CẦN XÁC NHẬN**, trừ xóa dữ liệu người dùng (UC-SEC-04): xóa nội dung và khóa, giữ mã băm (DEC-26). Import: BRD không nêu nhập hàng loạt – CẦN XÁC NHẬN. Kiểm tra trùng: chỉ áp dụng khi quy tắc trường có "Duy nhất"/"không trùng". Lịch sử thay đổi: chỉ có Evidence Log, nhật ký grant, phiên bản Law Pack và lịch sử bối cảnh (không ghi đè).

### AUT – Tài khoản, Onboarding & Bối cảnh việc làm

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| WorkerProfile / EmploymentContext | Xem | UC-AUT-01, UC-AUT-02, UC-AUT-03, UC-AUT-04, UC-DSH-01, UC-SEC-01, UC-SUP-14 | UC-AUT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-AUT-02: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-AUT-001, F-AUT-002, F-AUT-003, F-AUT-004 … | BR-AUT-01, BR-AUT-02, BR-AUT-03 | Kết quả: theo hậu điều kiện của UC |
| WorkerProfile / EmploymentContext | Thêm | UC-AUT-01, UC-AUT-02, UC-AUT-03, UC-SEC-01 | UC-AUT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-AUT-02: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-AUT-001, F-AUT-002, F-AUT-003, F-AUT-004 … | BR-AUT-01, BR-AUT-02, BR-AUT-03 | Kết quả: theo hậu điều kiện của UC |
| WorkerProfile / EmploymentContext | Sửa | UC-AUT-01, UC-AUT-03, UC-AUT-04, UC-SEC-01 | UC-AUT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-AUT-03: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-AUT-001, F-AUT-002, F-AUT-003, F-AUT-004 … | BR-AUT-01, BR-AUT-02, BR-AUT-03 | Kết quả: theo hậu điều kiện của UC |
| WorkerProfile / EmploymentContext | Xóa/Hủy/Thu hồi | UC-SEC-01 | UC-SEC-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-AUT-001, F-AUT-002, F-AUT-003, F-AUT-004 … | BR-AUT-01, BR-AUT-02, BR-AUT-03 | Kết quả: theo hậu điều kiện của UC |
| WorkerProfile / EmploymentContext | Export | UC-DSH-01 | UC-DSH-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-AUT-001, F-AUT-002, F-AUT-003, F-AUT-004 … | BR-AUT-01, BR-AUT-02, BR-AUT-03 | Kết quả: theo hậu điều kiện của UC |
| SpecialistProfile | Xem | UC-AUT-05 | UC-AUT-05: Chỉ hồ sơ xác minh của chính mình; chưa xác minh thì không truy cập ca. | F-AUT-018, F-AUT-019, F-AUT-020 | BR-AUT-18, BR-AUT-19, BR-AUT-20 | Kết quả: theo hậu điều kiện của UC |
| SpecialistProfile | Thêm | UC-AUT-05 | UC-AUT-05: Chỉ hồ sơ xác minh của chính mình; chưa xác minh thì không truy cập ca. | F-AUT-018, F-AUT-019, F-AUT-020 | BR-AUT-18, BR-AUT-19, BR-AUT-20 | Kết quả: theo hậu điều kiện của UC |
| SpecialistProfile | Sửa | UC-AUT-05 | UC-AUT-05: Chỉ hồ sơ xác minh của chính mình; chưa xác minh thì không truy cập ca. | F-AUT-018, F-AUT-019, F-AUT-020 | BR-AUT-18, BR-AUT-19, BR-AUT-20 | Kết quả: theo hậu điều kiện của UC |
| SpecialistProfile | Xóa/Hủy/Thu hồi | — | — | — | — | Không có UC hỗ trợ: CẦN XÁC NHẬN có chủ đích hay thiếu |
| SpecialistProfile | Duyệt/Gửi | UC-AUT-05 | UC-AUT-05: Chỉ hồ sơ xác minh của chính mình; chưa xác minh thì không truy cập ca. | F-AUT-018, F-AUT-019, F-AUT-020 | BR-AUT-18, BR-AUT-19, BR-AUT-20 | Kết quả: theo hậu điều kiện của UC |

### DSH – Tổng quan, Thông báo & Hành trình

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| Notification / TodoItem | Xem | UC-DSH-01, UC-DSH-02 | UC-DSH-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DSH-02: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-DSH-001, F-DSH-002, F-DSH-003, F-DSH-004 … | BR-DSH-01, BR-DSH-02, BR-DSH-03 | Kết quả: theo hậu điều kiện của UC |
| Notification / TodoItem | Sửa | UC-DSH-02 | UC-DSH-02: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-DSH-001, F-DSH-002, F-DSH-003, F-DSH-004 … | BR-DSH-01, BR-DSH-02, BR-DSH-03 | Kết quả: theo hậu điều kiện của UC |
| Notification / TodoItem | Export | UC-DSH-01 | UC-DSH-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-DSH-001, F-DSH-002, F-DSH-003, F-DSH-004 … | BR-DSH-01, BR-DSH-02, BR-DSH-03 | Kết quả: theo hậu điều kiện của UC |
| SyncState | Xem | UC-DSH-03 | UC-DSH-03: Chỉ trạng thái của thiết bị/tài khoản của chính mình. | F-DSH-007, F-DSH-008, F-DSH-009, F-DSH-010 | BR-DSH-07, BR-DSH-08, BR-DSH-09 | Kết quả: theo hậu điều kiện của UC |

### CON – Contract DNA

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| Contract / ContractVersion / ContractClause | Xem | UC-CON-01, UC-CON-02, UC-CON-03, UC-CON-04, UC-TWN-02 | UC-CON-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-CON-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-CON-001, F-CON-002, F-CON-003, F-CON-004 … | BR-CON-01, BR-CON-02, BR-CON-03 | Kết quả: theo hậu điều kiện của UC |
| Contract / ContractVersion / ContractClause | Thêm | UC-CON-01, UC-CON-03, UC-CON-04, UC-TWN-02 | UC-CON-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-CON-03: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-CON-001, F-CON-002, F-CON-003, F-CON-004 … | BR-CON-01, BR-CON-02, BR-CON-03 | Kết quả: theo hậu điều kiện của UC |
| Contract / ContractVersion / ContractClause | Sửa | UC-CON-02 | UC-CON-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-CON-001, F-CON-002, F-CON-003, F-CON-004 … | BR-CON-01, BR-CON-02, BR-CON-03 | Kết quả: theo hậu điều kiện của UC |
| Contract / ContractVersion / ContractClause | Xóa/Hủy/Thu hồi | — | — | — | — | Không có UC hỗ trợ: CẦN XÁC NHẬN có chủ đích hay thiếu |
| Contract / ContractVersion / ContractClause | Export | UC-CON-04, UC-TWN-02 | UC-CON-04: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-TWN-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-CON-001, F-CON-002, F-CON-003, F-CON-004 … | BR-CON-01, BR-CON-02, BR-CON-03 | Kết quả: theo hậu điều kiện của UC |

### LOG – Work Log

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| WorkEvent / WorkPeriodSnapshot | Xem | UC-DSH-01, UC-EVI-04, UC-LOG-01, UC-LOG-02, UC-LOG-03, UC-LOG-04, UC-PAY-02, UC-PAY-04 | UC-DSH-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-EVI-04: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-LOG-001, F-LOG-002, F-LOG-003, F-LOG-004 … | BR-LOG-01, BR-LOG-02, BR-LOG-03 | Kết quả: theo hậu điều kiện của UC |
| WorkEvent / WorkPeriodSnapshot | Thêm | UC-EVI-04, UC-LOG-01, UC-LOG-02, UC-LOG-04, UC-PAY-04 | UC-EVI-04: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-LOG-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-LOG-001, F-LOG-002, F-LOG-003, F-LOG-004 … | BR-LOG-01, BR-LOG-02, BR-LOG-03 | Kết quả: theo hậu điều kiện của UC |
| WorkEvent / WorkPeriodSnapshot | Sửa | UC-LOG-01 | UC-LOG-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-LOG-001, F-LOG-002, F-LOG-003, F-LOG-004 … | BR-LOG-01, BR-LOG-02, BR-LOG-03 | Kết quả: theo hậu điều kiện của UC |
| WorkEvent / WorkPeriodSnapshot | Xóa/Hủy/Thu hồi | UC-LOG-01 | UC-LOG-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-LOG-001, F-LOG-002, F-LOG-003, F-LOG-004 … | BR-LOG-01, BR-LOG-02, BR-LOG-03 | Kết quả: theo hậu điều kiện của UC |
| WorkEvent / WorkPeriodSnapshot | Export | UC-DSH-01, UC-LOG-03, UC-PAY-02 | UC-DSH-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-LOG-03: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-LOG-001, F-LOG-002, F-LOG-003, F-LOG-004 … | BR-LOG-01, BR-LOG-02, BR-LOG-03 | Kết quả: theo hậu điều kiện của UC |

### PAY – PayGuard AI

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| Payslip / PaymentReceived / ReconcileRun / Finding | Xem | UC-AGT-02, UC-DSH-01, UC-PAY-01, UC-PAY-02, UC-PAY-03, UC-PAY-04, UC-SUP-06 | UC-AGT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DSH-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-PAY-001, F-PAY-002, F-PAY-003, F-PAY-004 … | BR-PAY-01, BR-PAY-02, BR-PAY-03 | Kết quả: theo hậu điều kiện của UC |
| Payslip / PaymentReceived / ReconcileRun / Finding | Thêm | UC-AGT-02, UC-PAY-01, UC-PAY-03, UC-PAY-04 | UC-AGT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-PAY-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-PAY-001, F-PAY-002, F-PAY-003, F-PAY-004 … | BR-PAY-01, BR-PAY-02, BR-PAY-03 | Kết quả: theo hậu điều kiện của UC |
| Payslip / PaymentReceived / ReconcileRun / Finding | Sửa | UC-PAY-01 | UC-PAY-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-PAY-001, F-PAY-002, F-PAY-003, F-PAY-004 … | BR-PAY-01, BR-PAY-02, BR-PAY-03 | Bất biến theo thiết kế (đính chính bằng bản ghi mới) |
| Payslip / PaymentReceived / ReconcileRun / Finding | Export | UC-DSH-01, UC-PAY-02 | UC-DSH-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-PAY-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-PAY-001, F-PAY-002, F-PAY-003, F-PAY-004 … | BR-PAY-01, BR-PAY-02, BR-PAY-03 | Kết quả: theo hậu điều kiện của UC |
| Payslip / PaymentReceived / ReconcileRun / Finding | Duyệt/Gửi | UC-AGT-02, UC-PAY-03 | UC-AGT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-PAY-03: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-PAY-001, F-PAY-002, F-PAY-003, F-PAY-004 … | BR-PAY-01, BR-PAY-02, BR-PAY-03 | Kết quả: theo hậu điều kiện của UC |

### GRD – GuardProof – Kiểm chứng nhận định

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| Assertion / TraceBundle | Xem | UC-AGT-01, UC-GRD-01, UC-LEG-03, UC-PAY-04, UC-SUP-06, UC-SUP-08 | UC-AGT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-GRD-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-GRD-001, F-GRD-002, F-GRD-003, F-GRD-004 … | BR-GRD-01, BR-GRD-02, BR-GRD-03 | Kết quả: theo hậu điều kiện của UC |
| Assertion / TraceBundle | Thêm | UC-AGT-01, UC-PAY-04 | UC-AGT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-PAY-04: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-GRD-001, F-GRD-002, F-GRD-003, F-GRD-004 … | BR-GRD-01, BR-GRD-02, BR-GRD-03 | Kết quả: theo hậu điều kiện của UC |
| Assertion / TraceBundle | Export | UC-SUP-08 | UC-SUP-08: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. | F-GRD-001, F-GRD-002, F-GRD-003, F-GRD-004 … | BR-GRD-01, BR-GRD-02, BR-GRD-03 | Kết quả: theo hậu điều kiện của UC |

### EVI – Evidence Vault & Case Pack

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| EvidenceItem / EvidenceLogCheckpoint / CasePack | Xem | UC-DSH-01, UC-EVI-01, UC-EVI-02, UC-EVI-03, UC-EVI-04, UC-LOG-02, UC-SUP-05, UC-SUP-08 | UC-DSH-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-EVI-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-EVI-001, F-EVI-002, F-EVI-003, F-EVI-004 … | BR-EVI-01, BR-EVI-02, BR-EVI-03 | Kết quả: theo hậu điều kiện của UC |
| EvidenceItem / EvidenceLogCheckpoint / CasePack | Thêm | UC-EVI-01, UC-EVI-03, UC-EVI-04, UC-LOG-02 | UC-EVI-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-EVI-03: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-EVI-001, F-EVI-002, F-EVI-003, F-EVI-004 … | BR-EVI-01, BR-EVI-02, BR-EVI-03 | Kết quả: theo hậu điều kiện của UC |
| EvidenceItem / EvidenceLogCheckpoint / CasePack | Export | UC-DSH-01, UC-EVI-02, UC-EVI-03, UC-SUP-08 | UC-DSH-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-EVI-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-EVI-001, F-EVI-002, F-EVI-003, F-EVI-004 … | BR-EVI-01, BR-EVI-02, BR-EVI-03 | Kết quả: theo hậu điều kiện của UC |

### SHR – Chia sẻ & Đồng ý (Consent)

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| Grant / ShareLogEntry | Xem | UC-DBT-04, UC-DBT-05, UC-DBT-06, UC-RAD-02, UC-SHR-01, UC-SHR-02, UC-SUP-01, UC-SUP-05 | UC-DBT-04: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DBT-05: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SHR-001, F-SHR-002, F-SHR-003, F-SHR-004 … | BR-SHR-01, BR-SHR-02, BR-SHR-03 | Kết quả: theo hậu điều kiện của UC |
| Grant / ShareLogEntry | Thêm | UC-DBT-04, UC-SHR-01, UC-SUP-01 | UC-DBT-04: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SHR-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SHR-001, F-SHR-002, F-SHR-003, F-SHR-004 … | BR-SHR-01, BR-SHR-02, BR-SHR-03 | Kết quả: theo hậu điều kiện của UC |
| Grant / ShareLogEntry | Sửa | UC-DBT-05, UC-SHR-02 | UC-DBT-05: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SHR-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SHR-001, F-SHR-002, F-SHR-003, F-SHR-004 … | BR-SHR-01, BR-SHR-02, BR-SHR-03 | Bất biến theo thiết kế (đính chính bằng bản ghi mới) |
| Grant / ShareLogEntry | Xóa/Hủy/Thu hồi | UC-DBT-05, UC-SHR-02 | UC-DBT-05: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SHR-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SHR-001, F-SHR-002, F-SHR-003, F-SHR-004 … | BR-SHR-01, BR-SHR-02, BR-SHR-03 | Bất biến theo thiết kế (đính chính bằng bản ghi mới) |
| Grant / ShareLogEntry | Duyệt/Gửi | UC-DBT-04, UC-SHR-01, UC-SUP-01 | UC-DBT-04: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SHR-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SHR-001, F-SHR-002, F-SHR-003, F-SHR-004 … | BR-SHR-01, BR-SHR-02, BR-SHR-03 | Kết quả: theo hậu điều kiện của UC |

### LEG – Legal Compass

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| LegalQuery / LawPackLocal | Xem | UC-LEG-01, UC-LEG-02, UC-LEG-03, UC-SUP-10 | UC-LEG-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-LEG-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-LEG-001, F-LEG-002, F-LEG-003, F-LEG-004 … | BR-LEG-01, BR-LEG-02, BR-LEG-03 | Kết quả: theo hậu điều kiện của UC |
| LegalQuery / LawPackLocal | Thêm | UC-LEG-01 | UC-LEG-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-LEG-001, F-LEG-002, F-LEG-003, F-LEG-004 … | BR-LEG-01, BR-LEG-02, BR-LEG-03 | Kết quả: theo hậu điều kiện của UC |
| LegalQuery / LawPackLocal | Sửa | — | — | — | — | Không có UC hỗ trợ: CẦN XÁC NHẬN có chủ đích hay thiếu |
| LegalQuery / LawPackLocal | Xóa/Hủy/Thu hồi | — | — | — | — | Không có UC hỗ trợ: CẦN XÁC NHẬN có chủ đích hay thiếu |
| LegalQuery / LawPackLocal | Export | UC-LEG-01 | UC-LEG-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-LEG-001, F-LEG-002, F-LEG-003, F-LEG-004 … | BR-LEG-01, BR-LEG-02, BR-LEG-03 | Kết quả: theo hậu điều kiện của UC |

### AGT – Rights Agent

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| AgentSession / Draft | Xem | UC-AGT-01, UC-AGT-02, UC-AGT-03, UC-PAY-03 | UC-AGT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-AGT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-AGT-001, F-AGT-002, F-AGT-003, F-AGT-004 … | BR-AGT-01, BR-AGT-02, BR-AGT-03 | Kết quả: theo hậu điều kiện của UC |
| AgentSession / Draft | Thêm | UC-AGT-01, UC-AGT-02, UC-PAY-03 | UC-AGT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-AGT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-AGT-001, F-AGT-002, F-AGT-003, F-AGT-004 … | BR-AGT-01, BR-AGT-02, BR-AGT-03 | Kết quả: theo hậu điều kiện của UC |
| AgentSession / Draft | Sửa | — | — | — | — | Không có UC hỗ trợ: CẦN XÁC NHẬN có chủ đích hay thiếu |
| AgentSession / Draft | Xóa/Hủy/Thu hồi | — | — | — | — | Không có UC hỗ trợ: CẦN XÁC NHẬN có chủ đích hay thiếu |
| AgentSession / Draft | Duyệt/Gửi | UC-AGT-02, UC-PAY-03 | UC-AGT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-PAY-03: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-AGT-001, F-AGT-002, F-AGT-003, F-AGT-004 … | BR-AGT-01, BR-AGT-02, BR-AGT-03 | Kết quả: theo hậu điều kiện của UC |

### SUP – Support Center & Support Workspace

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| SupportCase / CaseMessage | Xem | UC-SUP-01, UC-SUP-02, UC-SUP-03, UC-SUP-04, UC-SUP-05, UC-SUP-06, UC-SUP-07, UC-SUP-08, UC-SUP-11, UC-SUP-12, UC-SUP-13 | UC-SUP-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SUP-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SUP-001, F-SUP-002, F-SUP-003, F-SUP-004 … | BR-SUP-01, BR-SUP-02, BR-SUP-03 | Kết quả: theo hậu điều kiện của UC |
| SupportCase / CaseMessage | Thêm | UC-SUP-01, UC-SUP-02, UC-SUP-07, UC-SUP-11, UC-SUP-13 | UC-SUP-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SUP-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SUP-001, F-SUP-002, F-SUP-003, F-SUP-004 … | BR-SUP-01, BR-SUP-02, BR-SUP-03 | Kết quả: theo hậu điều kiện của UC |
| SupportCase / CaseMessage | Sửa | UC-SUP-02, UC-SUP-03, UC-SUP-04, UC-SUP-11, UC-SUP-12, UC-SUP-13 | UC-SUP-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SUP-03: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. | F-SUP-001, F-SUP-002, F-SUP-003, F-SUP-004 … | BR-SUP-01, BR-SUP-02, BR-SUP-03 | Kết quả: theo hậu điều kiện của UC |
| SupportCase / CaseMessage | Xóa/Hủy/Thu hồi | UC-SUP-13 | UC-SUP-13: Ca và thống kê của tổ chức mình; không vượt grant từng ca. | F-SUP-001, F-SUP-002, F-SUP-003, F-SUP-004 … | BR-SUP-01, BR-SUP-02, BR-SUP-03 | Kết quả: theo hậu điều kiện của UC |
| SupportCase / CaseMessage | Export | UC-SUP-08, UC-SUP-12, UC-SUP-13 | UC-SUP-08: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant.; UC-SUP-12: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. | F-SUP-001, F-SUP-002, F-SUP-003, F-SUP-004 … | BR-SUP-01, BR-SUP-02, BR-SUP-03 | Kết quả: theo hậu điều kiện của UC |
| SupportCase / CaseMessage | Duyệt/Gửi | UC-SUP-01, UC-SUP-04, UC-SUP-07, UC-SUP-12 | UC-SUP-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SUP-04: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. | F-SUP-001, F-SUP-002, F-SUP-003, F-SUP-004 … | BR-SUP-01, BR-SUP-02, BR-SUP-03 | Kết quả: theo hậu điều kiện của UC |
| SupportDirectoryQuery | Xem | UC-SUP-14 | UC-SUP-14: Danh bạ công khai đã xác minh; không gửi dữ liệu cá nhân. | F-SUP-010, F-SUP-011, F-SUP-012 | BR-SUP-10, BR-SUP-11, BR-SUP-12 | Kết quả: theo hậu điều kiện của UC |
| SupportChannel | Xem | UC-SUP-14 | UC-SUP-14: Danh bạ công khai đã xác minh; không gửi dữ liệu cá nhân. | F-SUP-013 | BR-SUP-13 | Kết quả: theo hậu điều kiện của UC |

### TWN – Salary Twin

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| Scenario | Xem | UC-CON-04, UC-DBT-02, UC-DBT-03, UC-TWN-01, UC-TWN-02 | UC-CON-04: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DBT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-TWN-001, F-TWN-002, F-TWN-003, F-TWN-004 … | BR-TWN-01, BR-TWN-02, BR-TWN-03 | Kết quả: theo hậu điều kiện của UC |
| Scenario | Thêm | UC-CON-04, UC-DBT-02, UC-DBT-03, UC-TWN-01, UC-TWN-02 | UC-CON-04: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DBT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-TWN-001, F-TWN-002, F-TWN-003, F-TWN-004 … | BR-TWN-01, BR-TWN-02, BR-TWN-03 | Kết quả: theo hậu điều kiện của UC |
| Scenario | Sửa | UC-DBT-02, UC-TWN-01 | UC-DBT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-TWN-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-TWN-001, F-TWN-002, F-TWN-003, F-TWN-004 … | BR-TWN-01, BR-TWN-02, BR-TWN-03 | Kết quả: theo hậu điều kiện của UC |
| Scenario | Xóa/Hủy/Thu hồi | UC-DBT-02 | UC-DBT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-TWN-001, F-TWN-002, F-TWN-003, F-TWN-004 … | BR-TWN-01, BR-TWN-02, BR-TWN-03 | Kết quả: theo hậu điều kiện của UC |
| Scenario | Export | UC-CON-04, UC-DBT-03, UC-TWN-01, UC-TWN-02 | UC-CON-04: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DBT-03: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-TWN-001, F-TWN-002, F-TWN-003, F-TWN-004 … | BR-TWN-01, BR-TWN-02, BR-TWN-03 | Kết quả: theo hậu điều kiện của UC |

### CST – Cost Ledger

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| CostItem | Xem | UC-CST-01, UC-CST-02 | UC-CST-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-CST-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-CST-001, F-CST-002, F-CST-003, F-CST-004 … | BR-CST-01, BR-CST-02, BR-CST-03 | Kết quả: theo hậu điều kiện của UC |
| CostItem | Thêm | UC-CST-01 | UC-CST-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-CST-001, F-CST-002, F-CST-003, F-CST-004 … | BR-CST-01, BR-CST-02, BR-CST-03 | Kết quả: theo hậu điều kiện của UC |
| CostItem | Sửa | UC-CST-01 | UC-CST-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-CST-001, F-CST-002, F-CST-003, F-CST-004 … | BR-CST-01, BR-CST-02, BR-CST-03 | Kết quả: theo hậu điều kiện của UC |
| CostItem | Xóa/Hủy/Thu hồi | UC-CST-01 | UC-CST-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-CST-001, F-CST-002, F-CST-003, F-CST-004 … | BR-CST-01, BR-CST-02, BR-CST-03 | Kết quả: theo hậu điều kiện của UC |
| CostItem | Export | UC-CST-01, UC-CST-02 | UC-CST-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-CST-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-CST-001, F-CST-002, F-CST-003, F-CST-004 … | BR-CST-01, BR-CST-02, BR-CST-03 | Kết quả: theo hậu điều kiện của UC |

### DBT – Debt & Family

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| Loan / FundGoal / FamilyGrant | Xem | UC-DBT-01, UC-DBT-02, UC-DBT-03, UC-DBT-04, UC-DBT-05, UC-DBT-06 | UC-DBT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DBT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-DBT-001, F-DBT-002, F-DBT-003, F-DBT-004 … | BR-DBT-01, BR-DBT-02, BR-DBT-03 | Kết quả: theo hậu điều kiện của UC |
| Loan / FundGoal / FamilyGrant | Thêm | UC-DBT-01, UC-DBT-02, UC-DBT-03, UC-DBT-04 | UC-DBT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DBT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-DBT-001, F-DBT-002, F-DBT-003, F-DBT-004 … | BR-DBT-01, BR-DBT-02, BR-DBT-03 | Kết quả: theo hậu điều kiện của UC |
| Loan / FundGoal / FamilyGrant | Sửa | UC-DBT-01, UC-DBT-02, UC-DBT-05 | UC-DBT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DBT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-DBT-001, F-DBT-002, F-DBT-003, F-DBT-004 … | BR-DBT-01, BR-DBT-02, BR-DBT-03 | Kết quả: theo hậu điều kiện của UC |
| Loan / FundGoal / FamilyGrant | Xóa/Hủy/Thu hồi | UC-DBT-01, UC-DBT-02, UC-DBT-05 | UC-DBT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DBT-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-DBT-001, F-DBT-002, F-DBT-003, F-DBT-004 … | BR-DBT-01, BR-DBT-02, BR-DBT-03 | Kết quả: theo hậu điều kiện của UC |
| Loan / FundGoal / FamilyGrant | Export | UC-DBT-01, UC-DBT-03 | UC-DBT-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-DBT-03: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-DBT-001, F-DBT-002, F-DBT-003, F-DBT-004 … | BR-DBT-01, BR-DBT-02, BR-DBT-03 | Kết quả: theo hậu điều kiện của UC |
| Loan / FundGoal / FamilyGrant | Duyệt/Gửi | UC-DBT-04 | UC-DBT-04: [Người lao động] Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-DBT-001, F-DBT-002, F-DBT-003, F-DBT-004 … | BR-DBT-01, BR-DBT-02, BR-DBT-03 | Kết quả: theo hậu điều kiện của UC |

### RAD – Wage Radar

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| RadarConsent / RadarReport / RadarAggregate | Xem | UC-RAD-01, UC-RAD-02, UC-RAD-03, UC-RAD-04, UC-RAD-05 | UC-RAD-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-RAD-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-RAD-001, F-RAD-002, F-RAD-003, F-RAD-004 … | BR-RAD-01, BR-RAD-02, BR-RAD-03 | Kết quả: theo hậu điều kiện của UC |
| RadarConsent / RadarReport / RadarAggregate | Thêm | UC-RAD-01, UC-RAD-04 | UC-RAD-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-RAD-04: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. | F-RAD-001, F-RAD-002, F-RAD-003, F-RAD-004 … | BR-RAD-01, BR-RAD-02, BR-RAD-03 | Kết quả: theo hậu điều kiện của UC |
| RadarConsent / RadarReport / RadarAggregate | Sửa | UC-RAD-01, UC-RAD-04 | UC-RAD-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-RAD-04: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. | F-RAD-001, F-RAD-002, F-RAD-003, F-RAD-004 … | BR-RAD-01, BR-RAD-02, BR-RAD-03 | Bất biến theo thiết kế (đính chính bằng bản ghi mới) |
| RadarConsent / RadarReport / RadarAggregate | Xóa/Hủy/Thu hồi | UC-RAD-01 | UC-RAD-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-RAD-001, F-RAD-002, F-RAD-003, F-RAD-004 … | BR-RAD-01, BR-RAD-02, BR-RAD-03 | Bất biến theo thiết kế (đính chính bằng bản ghi mới) |
| RadarConsent / RadarReport / RadarAggregate | Duyệt/Gửi | UC-RAD-04 | UC-RAD-04: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. | F-RAD-001, F-RAD-002, F-RAD-003, F-RAD-004 … | BR-RAD-01, BR-RAD-02, BR-RAD-03 | Kết quả: theo hậu điều kiện của UC |

### SEC – Bảo mật & Quyền riêng tư (User)

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| AppLock / RecoveryKit / PrivacySetting | Xem | UC-SEC-01, UC-SEC-02, UC-SEC-03 | UC-SEC-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SEC-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SEC-001, F-SEC-002, F-SEC-003, F-SEC-004 … | BR-SEC-01, BR-SEC-02, BR-SEC-03 | Kết quả: theo hậu điều kiện của UC |
| AppLock / RecoveryKit / PrivacySetting | Thêm | UC-SEC-01, UC-SEC-02 | UC-SEC-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SEC-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SEC-001, F-SEC-002, F-SEC-003, F-SEC-004 … | BR-SEC-01, BR-SEC-02, BR-SEC-03 | Kết quả: theo hậu điều kiện của UC |
| AppLock / RecoveryKit / PrivacySetting | Sửa | UC-SEC-01, UC-SEC-03 | UC-SEC-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SEC-03: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SEC-001, F-SEC-002, F-SEC-003, F-SEC-004 … | BR-SEC-01, BR-SEC-02, BR-SEC-03 | Kết quả: theo hậu điều kiện của UC |
| AppLock / RecoveryKit / PrivacySetting | Xóa/Hủy/Thu hồi | UC-SEC-01, UC-SEC-04 | UC-SEC-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SEC-04: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SEC-001, F-SEC-002, F-SEC-003, F-SEC-004 … | BR-SEC-01, BR-SEC-02, BR-SEC-03 | Kết quả: theo hậu điều kiện của UC |
| AppLock / RecoveryKit / PrivacySetting | Export | UC-SEC-04 | UC-SEC-04: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-SEC-001, F-SEC-002, F-SEC-003, F-SEC-004 … | BR-SEC-01, BR-SEC-02, BR-SEC-03 | Kết quả: theo hậu điều kiện của UC |

### ERR – Employment Rights Reconstruction (nâng cấp)

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| ConstraintModel / Hypothesis / EvidenceQuestion | Xem | UC-ERR-01, UC-ERR-02 | UC-ERR-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-ERR-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-ERR-001, F-ERR-002, F-ERR-003, F-ERR-004 … | BR-ERR-01, BR-ERR-02, BR-ERR-03 | Kết quả: theo hậu điều kiện của UC |
| ConstraintModel / Hypothesis / EvidenceQuestion | Thêm | UC-ERR-02 | UC-ERR-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-ERR-001, F-ERR-002, F-ERR-003, F-ERR-004 … | BR-ERR-01, BR-ERR-02, BR-ERR-03 | Kết quả: theo hậu điều kiện của UC |
| ConstraintModel / Hypothesis / EvidenceQuestion | Sửa | UC-ERR-02 | UC-ERR-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-ERR-001, F-ERR-002, F-ERR-003, F-ERR-004 … | BR-ERR-01, BR-ERR-02, BR-ERR-03 | Bất biến theo thiết kế (đính chính bằng bản ghi mới) |
| ConstraintModel / Hypothesis / EvidenceQuestion | Export | UC-ERR-01 | UC-ERR-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-ERR-001, F-ERR-002, F-ERR-003, F-ERR-004 … | BR-ERR-01, BR-ERR-02, BR-ERR-03 | Kết quả: theo hậu điều kiện của UC |

### RCN – Rights Continuity Navigator (nâng cấp)

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| TransitionPlan / Scenario | Xem | UC-RCN-01, UC-RCN-02, UC-SUP-09 | UC-RCN-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-RCN-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-RCN-001, F-RCN-002, F-RCN-003, F-RCN-004 … | BR-RCN-01, BR-RCN-02, BR-RCN-03 | Kết quả: theo hậu điều kiện của UC |
| TransitionPlan / Scenario | Thêm | UC-RCN-01, UC-SUP-09 | UC-RCN-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SUP-09: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. | F-RCN-001, F-RCN-002, F-RCN-003, F-RCN-004 … | BR-RCN-01, BR-RCN-02, BR-RCN-03 | Kết quả: theo hậu điều kiện của UC |
| TransitionPlan / Scenario | Sửa | — | — | — | — | Không có UC hỗ trợ: CẦN XÁC NHẬN có chủ đích hay thiếu |
| TransitionPlan / Scenario | Xóa/Hủy/Thu hồi | — | — | — | — | Không có UC hỗ trợ: CẦN XÁC NHẬN có chủ đích hay thiếu |
| TransitionPlan / Scenario | Export | UC-RCN-01 | UC-RCN-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-RCN-001, F-RCN-002, F-RCN-003, F-RCN-004 … | BR-RCN-01, BR-RCN-02, BR-RCN-03 | Kết quả: theo hậu điều kiện của UC |
| TransitionPlan / Scenario | Duyệt/Gửi | UC-RCN-02, UC-SUP-09 | UC-RCN-02: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng.; UC-SUP-09: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. | F-RCN-001, F-RCN-002, F-RCN-003, F-RCN-004 … | BR-RCN-01, BR-RCN-02, BR-RCN-03 | Kết quả: theo hậu điều kiện của UC |

### KNW – Knowledge Admin & Law Pack Studio

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| LegalSource / Rule / LawPack / LawPackVersion | Xem | UC-KNW-01, UC-KNW-02, UC-KNW-03, UC-KNW-04, UC-KNW-05, UC-LEG-01, UC-LEG-02 | UC-KNW-01: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân.; UC-KNW-02: Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. | F-KNW-001, F-KNW-002, F-KNW-003, F-KNW-004 … | BR-KNW-01, BR-KNW-02, BR-KNW-03 | Kết quả: theo hậu điều kiện của UC |
| LegalSource / Rule / LawPack / LawPackVersion | Thêm | UC-KNW-01, UC-KNW-02, UC-KNW-05, UC-LEG-01 | UC-KNW-01: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân.; UC-KNW-02: Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. | F-KNW-001, F-KNW-002, F-KNW-003, F-KNW-004 … | BR-KNW-01, BR-KNW-02, BR-KNW-03 | Kết quả: theo hậu điều kiện của UC |
| LegalSource / Rule / LawPack / LawPackVersion | Sửa | UC-KNW-01, UC-KNW-02 | UC-KNW-01: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân.; UC-KNW-02: Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. | F-KNW-001, F-KNW-002, F-KNW-003, F-KNW-004 … | BR-KNW-01, BR-KNW-02, BR-KNW-03 | Kết quả: theo hậu điều kiện của UC |
| LegalSource / Rule / LawPack / LawPackVersion | Xóa/Hủy/Thu hồi | UC-KNW-01 | UC-KNW-01: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. | F-KNW-001, F-KNW-002, F-KNW-003, F-KNW-004 … | BR-KNW-01, BR-KNW-02, BR-KNW-03 | Kết quả: theo hậu điều kiện của UC |
| LegalSource / Rule / LawPack / LawPackVersion | Export | UC-LEG-01 | UC-LEG-01: Toàn quyền trên dữ liệu của chính mình (Z0); mọi gửi ra ngoài thiết bị cần xác nhận riêng. | F-KNW-001, F-KNW-002, F-KNW-003, F-KNW-004 … | BR-KNW-01, BR-KNW-02, BR-KNW-03 | Kết quả: theo hậu điều kiện của UC |
| LegalSource / Rule / LawPack / LawPackVersion | Duyệt/Gửi | UC-KNW-04, UC-KNW-05 | UC-KNW-04: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân.; UC-KNW-05: Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. | F-KNW-001, F-KNW-002, F-KNW-003, F-KNW-004 … | BR-KNW-01, BR-KNW-02, BR-KNW-03 | Kết quả: theo hậu điều kiện của UC |

### IMP – Legal Impact Lab

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| ImpactRun | Xem | UC-IMP-01, UC-IMP-02 | UC-IMP-01: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân.; UC-IMP-02: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. | F-IMP-001, F-IMP-002, F-IMP-003, F-IMP-004 … | BR-IMP-01, BR-IMP-02, BR-IMP-03 | Kết quả: theo hậu điều kiện của UC |
| ImpactRun | Export | UC-IMP-01 | UC-IMP-01: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. | F-IMP-001, F-IMP-002, F-IMP-003, F-IMP-004 … | BR-IMP-01, BR-IMP-02, BR-IMP-03 | Kết quả: theo hậu điều kiện của UC |
| ImpactRun | Duyệt/Gửi | UC-IMP-02 | UC-IMP-02: [Knowledge Editor] Dữ liệu tri thức (Z3); không truy cập hồ sơ cá nhân. | F-IMP-001, F-IMP-002, F-IMP-003, F-IMP-004 … | BR-IMP-01, BR-IMP-02, BR-IMP-03 | Kết quả: theo hậu điều kiện của UC |

### AIS – Intelligence Studio – Giám sát AI

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| ModelRegistry / EvalRun | Xem | UC-AIS-01, UC-AIS-02, UC-AIS-03 | UC-AIS-01: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng.; UC-AIS-02: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. | F-AIS-001, F-AIS-002, F-AIS-003, F-AIS-004 … | BR-AIS-01, BR-AIS-02, BR-AIS-03 | Kết quả: theo hậu điều kiện của UC |
| ModelRegistry / EvalRun | Thêm | UC-AIS-02, UC-AIS-03 | UC-AIS-02: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng.; UC-AIS-03: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. | F-AIS-001, F-AIS-002, F-AIS-003, F-AIS-004 … | BR-AIS-01, BR-AIS-02, BR-AIS-03 | Kết quả: theo hậu điều kiện của UC |
| ModelRegistry / EvalRun | Sửa | UC-AIS-02 | UC-AIS-02: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. | F-AIS-001, F-AIS-002, F-AIS-003, F-AIS-004 … | BR-AIS-01, BR-AIS-02, BR-AIS-03 | Kết quả: theo hậu điều kiện của UC |
| ModelRegistry / EvalRun | Xóa/Hủy/Thu hồi | UC-AIS-02 | UC-AIS-02: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. | F-AIS-001, F-AIS-002, F-AIS-003, F-AIS-004 … | BR-AIS-01, BR-AIS-02, BR-AIS-03 | Kết quả: theo hậu điều kiện của UC |
| ModelRegistry / EvalRun | Export | UC-AIS-01, UC-AIS-03 | UC-AIS-01: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng.; UC-AIS-03: Dữ liệu tổng hợp/fixture; dữ liệu thật chỉ khi có grant riêng. | F-AIS-001, F-AIS-002, F-AIS-003, F-AIS-004 … | BR-AIS-01, BR-AIS-02, BR-AIS-03 | Kết quả: theo hậu điều kiện của UC |

### ADM – Quản trị hệ thống & Tổ chức

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| Account / Organization / Membership / Permission | Xem | UC-ADM-01, UC-ADM-02, UC-ADM-03, UC-ADM-04, UC-ADM-05, UC-ADM-07, UC-AGT-03, UC-AUT-05, UC-SUP-11, UC-SUP-13, UC-SUP-14 | UC-ADM-01: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ.; UC-ADM-02: Ca và thống kê của tổ chức mình; không vượt grant từng ca. | F-ADM-001, F-ADM-002, F-ADM-003, F-ADM-004 … | BR-ADM-01, BR-ADM-02, BR-ADM-03 | Kết quả: theo hậu điều kiện của UC |
| Account / Organization / Membership / Permission | Thêm | UC-ADM-02, UC-ADM-03, UC-ADM-04, UC-ADM-05, UC-ADM-07, UC-AUT-05, UC-SUP-11, UC-SUP-13 | UC-ADM-02: Ca và thống kê của tổ chức mình; không vượt grant từng ca.; UC-ADM-03: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant. | F-ADM-001, F-ADM-002, F-ADM-003, F-ADM-004 … | BR-ADM-01, BR-ADM-02, BR-ADM-03 | Kết quả: theo hậu điều kiện của UC |
| Account / Organization / Membership / Permission | Sửa | UC-ADM-01, UC-ADM-02, UC-ADM-03, UC-ADM-04, UC-ADM-05, UC-ADM-07, UC-AUT-05, UC-SUP-11, UC-SUP-13 | UC-ADM-01: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ.; UC-ADM-02: Ca và thống kê của tổ chức mình; không vượt grant từng ca. | F-ADM-001, F-ADM-002, F-ADM-003, F-ADM-004 … | BR-ADM-01, BR-ADM-02, BR-ADM-03 | Kết quả: theo hậu điều kiện của UC |
| Account / Organization / Membership / Permission | Xóa/Hủy/Thu hồi | UC-ADM-02, UC-ADM-04, UC-ADM-05, UC-ADM-07, UC-SUP-13 | UC-ADM-02: Ca và thống kê của tổ chức mình; không vượt grant từng ca.; UC-ADM-04: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. | F-ADM-001, F-ADM-002, F-ADM-003, F-ADM-004 … | BR-ADM-01, BR-ADM-02, BR-ADM-03 | Kết quả: theo hậu điều kiện của UC |
| Account / Organization / Membership / Permission | Export | UC-SUP-13 | UC-SUP-13: Ca và thống kê của tổ chức mình; không vượt grant từng ca. | F-ADM-001, F-ADM-002, F-ADM-003, F-ADM-004 … | BR-ADM-01, BR-ADM-02, BR-ADM-03 | Kết quả: theo hậu điều kiện của UC |
| Account / Organization / Membership / Permission | Duyệt/Gửi | UC-ADM-03, UC-AUT-05 | UC-ADM-03: [Chuyên viên] Chỉ ca/trường trong grant còn hạn của tổ chức đã xác minh; không tải ngoài grant.; UC-AUT-05: Chỉ hồ sơ xác minh của chính mình; chưa xác minh thì không truy cập ca. | F-ADM-001, F-ADM-002, F-ADM-003, F-ADM-004 … | BR-ADM-01, BR-ADM-02, BR-ADM-03 | Kết quả: theo hậu điều kiện của UC |

### AUD – Bảo mật, Kiểm toán & Khóa

| Đối tượng | Thao tác | UC | Điều kiện được phép | Dữ liệu ảnh hưởng | Ràng buộc (BR) | Kết quả/ghi chú |
|---|---|---|---|---|---|---|
| AuditLog / ConsentPolicy / SigningKey | Xem | UC-ADM-01, UC-ADM-06, UC-AUD-01, UC-AUD-02, UC-AUD-03, UC-AUD-04, UC-KNW-05 | UC-ADM-01: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ.; UC-ADM-06: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. | F-AUD-001, F-AUD-002, F-AUD-003, F-AUD-004 … | BR-AUD-01, BR-AUD-02, BR-AUD-03 | Kết quả: theo hậu điều kiện của UC |
| AuditLog / ConsentPolicy / SigningKey | Thêm | UC-AUD-02, UC-AUD-03, UC-AUD-04, UC-KNW-05 | UC-AUD-02: Nhật ký/chính sách; không có nội dung hồ sơ.; UC-AUD-03: [Knowledge Publisher] Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. | F-AUD-001, F-AUD-002, F-AUD-003, F-AUD-004 … | BR-AUD-01, BR-AUD-02, BR-AUD-03 | Kết quả: theo hậu điều kiện của UC |
| AuditLog / ConsentPolicy / SigningKey | Sửa | UC-ADM-01, UC-ADM-06, UC-AUD-02, UC-AUD-03, UC-AUD-04 | UC-ADM-01: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ.; UC-ADM-06: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. | F-AUD-001, F-AUD-002, F-AUD-003, F-AUD-004 … | BR-AUD-01, BR-AUD-02, BR-AUD-03 | Bất biến theo thiết kế (đính chính bằng bản ghi mới) |
| AuditLog / ConsentPolicy / SigningKey | Export | UC-AUD-01 | UC-AUD-01: [Admin hệ thống] Metadata và cấu hình; không có khóa giải mã nội dung hồ sơ. | F-AUD-001, F-AUD-002, F-AUD-003, F-AUD-004 … | BR-AUD-01, BR-AUD-02, BR-AUD-03 | Kết quả: theo hậu điều kiện của UC |
| AuditLog / ConsentPolicy / SigningKey | Duyệt/Gửi | UC-AUD-02, UC-KNW-05 | UC-AUD-02: Nhật ký/chính sách; không có nội dung hồ sơ.; UC-KNW-05: Dữ liệu tri thức (Z3); chỉ phát hành bản đã đủ duyệt. | F-AUD-001, F-AUD-002, F-AUD-003, F-AUD-004 … | BR-AUD-01, BR-AUD-02, BR-AUD-03 | Kết quả: theo hậu điều kiện của UC |

## 12. Business Rules và Validation Rules

**12.1 Luật theo trường** (BR kế thừa mã từ BRD §9.1).

| BR | Trường | Tên | Kiểu | Bắt buộc | Độ dài | Duy nhất | Quy tắc kiểm tra | Nguồn căn cứ |
|---|---|---|---|---|---|---|---|---|
| BR-AUT-01 | F-AUT-001 | Tên hiển thị | Text | Có | 1–100 | Không nêu | 1–100 ký tự; không bắt buộc là tên thật. | Mockup |
| BR-AUT-02 | F-AUT-002 | Ngôn ngữ giao diện | Dropdown | Có | — | Không nêu | Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack). | Báo cáo |
| BR-AUT-03 | F-AUT-003 | Quốc gia xuất phát | Dropdown | Không | — | Không nêu | Thuộc danh mục quốc gia (Global master data). User được phép bỏ qua. | Báo cáo |
| BR-AUT-04 | F-AUT-004 | Quốc gia nơi làm việc | Dropdown | Có | — | Không nêu | Thuộc danh mục quốc gia; quyết định Law Pack áp dụng. | Báo cáo |
| BR-AUT-05 | F-AUT-005 | Vùng/tỉnh/bang nơi làm việc | Dropdown | Không | — | Không nêu | Thuộc danh mục vùng của quốc gia đã chọn. | Báo cáo |
| BR-AUT-06 | F-AUT-006 | Ngành/nhóm việc làm | Dropdown | Không | — | Không nêu | Thuộc danh mục ngành (Industry Pack). | Báo cáo |
| BR-AUT-07 | F-AUT-007 | Tình trạng lưu trú/giấy phép lao động | Dropdown | Không | — | Không nêu | Thuộc danh mục tư cách của quốc gia; không bắt buộc, user có quyền bỏ qua. | Báo cáo |
| BR-AUT-08 | F-AUT-008 | Hạn hiệu lực giấy phép | Date | Không | — | Không nêu | Định dạng ngày ISO; không nhỏ hơn ngày bắt đầu hiệu lực (nếu có). | Đề xuất |
| BR-AUT-09 | F-AUT-009 | Đơn vị tiền quê nhà | Dropdown | Không | — | Không nêu | Mã ISO 4217. | Mockup |
| BR-AUT-10 | F-AUT-010 | Đơn vị tiền nơi làm việc | Dropdown | Có | — | Không nêu | Mã ISO 4217. | Mockup |
| BR-AUT-11 | F-AUT-011 | Ngày hiệu lực bối cảnh | Date | Có | — | Không nêu | Không được trùng khoảng với bản ghi bối cảnh khác của cùng người; lưu lịch sử, không ghi đè. | Báo cáo |
| BR-AUT-12 | F-AUT-012 | Giai đoạn hành trình | Dropdown | Có | — | Không nêu | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. | Mockup |
| BR-AUT-13 | F-AUT-013 | Phương thức xác thực | Dropdown | Có | — | Không nêu | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). | Báo cáo |
| BR-AUT-14 | F-AUT-014 | Mã tổ chức của tài khoản | UUID | Không | — | Không nêu | Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh. | Đề xuất |
| BR-DSH-01 | F-DSH-001 | Loại thông báo | Dropdown | Có | — | Không nêu | Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống. | Đề xuất |
| BR-DSH-02 | F-DSH-002 | Lý do hiển thị | Text | Có | — | Không nêu | Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội. | Báo cáo |
| BR-DSH-03 | F-DSH-003 | Trạng thái thông báo | Dropdown | Có | — | Không nêu | Mới / Đã đọc / Đã xử lý / Đã bỏ qua. | Đề xuất |
| BR-DSH-04 | F-DSH-004 | Tên việc cần làm | Text | Có | ≤ 200 | Không nêu | Tối đa 200 ký tự; sinh từ kết quả kiểm tra hoặc do user thêm. | Mockup |
| BR-DSH-05 | F-DSH-005 | Hạn việc | Date | Không | — | Không nêu | Không nhỏ hơn ngày tạo. | Đề xuất |
| BR-DSH-06 | F-DSH-006 | Tiến độ hồ sơ | Text | Không | — | Không nêu | Dạng x/y mục; chỉ đọc, hệ thống tính. | Mockup |
| BR-CON-01 | F-CON-001 | Mã hợp đồng | UUID | Có | — | Có | Hệ thống sinh, duy nhất, bất biến. | Đề xuất |
| BR-CON-02 | F-CON-002 | Tệp hợp đồng (ảnh/PDF) | File | Có | — | Không nêu | PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên. | Báo cáo |
| BR-CON-03 | F-CON-003 | Số phiên bản hợp đồng/phụ lục | Integer | Có | — | Không nêu | Tăng dần theo từng hợp đồng; không ghi đè bản cũ. | Báo cáo |
| BR-CON-04 | F-CON-004 | Bên ký (bên sử dụng lao động) | Text | Có | — | Không nêu | Trích xuất có nguồn; user xác nhận. | Báo cáo |
| BR-CON-05 | F-CON-005 | Thời hạn hợp đồng | Text | Có | — | Không nêu | Có đơn vị (tháng/năm) hoặc ngày bắt đầu–kết thúc; user xác nhận. | Báo cáo |
| BR-CON-06 | F-CON-006 | Đơn vị lương và mức lương | Decimal | Có | — | Không nêu | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. | Báo cáo |
| BR-CON-07 | F-CON-007 | Điều khoản tăng ca (giờ tối đa, hệ số) | Text | Không | — | Không nêu | Trích xuất có nguồn; hệ số là số thập phân > 0. | Báo cáo |
| BR-CON-08 | F-CON-008 | Kỳ chốt công & ngày trả lương | Text | Có | — | Không nêu | Chốt ngày (1–31) và ngày trả; kỳ lương dùng khoảng nửa mở. | Báo cáo |
| BR-CON-09 | F-CON-009 | Điều khoản khấu trừ | Text | Không | — | Không nêu | Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền. | Báo cáo |
| BR-CON-10 | F-CON-010 | Điều khoản nghỉ phép | Text | Không | — | Không nêu | Số ngày/năm. | Báo cáo |
| BR-CON-11 | F-CON-011 | Điều khoản chấm dứt/thông báo trước | Text | Không | — | Không nêu | Số ngày báo trước. | Báo cáo |
| BR-CON-12 | F-CON-012 | Điều khoản phí/giữ giấy tờ | Text | Không | — | Không nêu | Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát. | Báo cáo |
| BR-CON-13 | F-CON-013 | Nguồn điều khoản (trang, dòng) | Text | Có | — | Không nêu | Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. | Mockup |
| BR-CON-14 | F-CON-014 | Trạng thái xác nhận điều khoản | Dropdown | Có | — | Không nêu | Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính. | Mockup |
| BR-CON-15 | F-CON-015 | Loại thay đổi giữa hai phiên bản | Dropdown | Có | — | Không nêu | Thêm / Bỏ / Thay đổi / Chưa ghép được. | Báo cáo |
| BR-CON-16 | F-CON-016 | Bản dịch song ngữ | Text | Không | — | Không nêu | Chỉ hỗ trợ; luôn hiển thị đoạn gốc; bản dịch chưa được chuyên gia xác nhận phải gắn nhãn. | Báo cáo |
| BR-LOG-01 | F-LOG-001 | Mã sự kiện làm việc | UUID | Có | — | Có | Hệ thống sinh; duy nhất. | Đề xuất |
| BR-LOG-02 | F-LOG-002 | Loại sự kiện | Dropdown | Có | — | Không nêu | Ca làm / Giờ nghỉ / Làm thêm / Nghỉ phép / Sự kiện khác. | Báo cáo |
| BR-LOG-03 | F-LOG-003 | Thời điểm bắt đầu | DateTime | Có | — | Không nêu | ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm. | Mockup |
| BR-LOG-04 | F-LOG-004 | Thời điểm kết thúc | DateTime | Có | — | Không nêu | Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý. | Mockup |
| BR-LOG-05 | F-LOG-005 | Múi giờ IANA | Text | Có | — | Không nêu | Giá trị IANA hợp lệ (vd Asia/Tokyo). | Báo cáo |
| BR-LOG-06 | F-LOG-006 | Thời lượng (giờ) | Decimal | Không | — | Không nêu | Hệ thống tính; chỉ đọc. | Mockup |
| BR-LOG-07 | F-LOG-007 | Mức nguồn | Dropdown | Có | — | Không nêu | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. | Báo cáo |
| BR-LOG-08 | F-LOG-008 | Bằng chứng đính kèm (ảnh bảng chấm công/tin nhắn) | File | Không | — | Không nêu | Ảnh/văn bản; liên kết tới Evidence Vault. | Mockup |
| BR-LOG-09 | F-LOG-009 | Ghi chú sự kiện | Text | Không | ≤ 500 | Không nêu | Tối đa 500 ký tự. | Đề xuất |
| BR-LOG-10 | F-LOG-010 | Ngày bắt đầu kỳ lương | Date | Có | — | Không nêu | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. | Mockup |
| BR-LOG-11 | F-LOG-011 | Ngày kết thúc kỳ lương | Date | Có | — | Không nêu | Lớn hơn ngày bắt đầu. | Mockup |
| BR-LOG-12 | F-LOG-012 | Trạng thái khóa kỳ | Dropdown | Có | — | Không nêu | Mở / Đã khóa (snapshot) / Cần tính lại. | Báo cáo |
| BR-LOG-13 | F-LOG-013 | Lý do hiệu chỉnh | Text | Có | — | Không nêu | Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ. | Báo cáo |
| BR-PAY-01 | F-PAY-001 | Ảnh/PDF phiếu lương | File | Có | — | Không nêu | JPG/PNG/PDF; xử lý trên máy. | Mockup |
| BR-PAY-02 | F-PAY-002 | Kỳ lương của phiếu | Text | Có | — | Không nêu | Khoảng nửa mở, ví dụ 21/10 → 20/11. | Mockup |
| BR-PAY-03 | F-PAY-003 | Lương cơ bản | Decimal | Có | — | Không nêu | Số thập phân chính xác ≥ 0; có đơn vị tiền. | Mockup |
| BR-PAY-04 | F-PAY-004 | Tiền làm thêm | Decimal | Không | — | Không nêu | ≥ 0. | Mockup |
| BR-PAY-05 | F-PAY-005 | Phụ cấp | Decimal | Không | — | Không nêu | ≥ 0. | Báo cáo |
| BR-PAY-06 | F-PAY-006 | Thưởng | Decimal | Không | — | Không nêu | ≥ 0. | Báo cáo |
| BR-PAY-07 | F-PAY-007 | Thuế và bảo hiểm | Decimal | Không | — | Không nêu | ≥ 0. | Báo cáo |
| BR-PAY-08 | F-PAY-008 | Khoản khấu trừ | Decimal | Không | — | Không nêu | ≥ 0; ghi rõ loại khấu trừ. | Mockup |
| BR-PAY-09 | F-PAY-009 | Tổng lương gộp | Decimal | Có | — | Không nêu | Kiểm khép kín số học: gộp − khấu trừ = thực nhận ghi trên phiếu. | Mockup |
| BR-PAY-10 | F-PAY-010 | Thực nhận ghi trên phiếu | Decimal | Có | — | Không nêu | Số thập phân chính xác. | Mockup |
| BR-PAY-11 | F-PAY-011 | Số tiền thực nhận (đã nhận) | Decimal | Không | — | Không nêu | Hỗ trợ nhiều khoản thanh toán trong một kỳ; khoản chưa nhận không được coi là 0. | Mockup |
| BR-PAY-12 | F-PAY-012 | Ngày thanh toán | Date | Có | — | Không nêu | Ngày hợp lệ. | Báo cáo |
| BR-PAY-13 | F-PAY-013 | Trạng thái hạng mục đối chiếu | Dropdown | Có | — | Không nêu | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. | Mockup |
| BR-PAY-14 | F-PAY-014 | Chênh lệch quan sát | Decimal | Không | — | Không nêu | Hệ thống tính từ hai nguồn trên cùng cơ sở; không tự kết luận vi phạm. | Mockup |
| BR-PAY-15 | F-PAY-015 | Giả thuyết nguyên nhân | Text | Không | — | Không nêu | Chọn từ danh mục giả thuyết đã kiểm duyệt (kỳ chốt, ca qua ngày, hoàn ứng, nhiều đợt, lỗi nhận dạng...). | Báo cáo |
| BR-PAY-16 | F-PAY-016 | Mã băm lần chạy đối chiếu | Hash | Có | — | Không nêu | Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. | Báo cáo |
| BR-PAY-17 | F-PAY-017 | Nội dung câu hỏi nháp | Text | Không | — | Không nêu | Sinh từ mẫu đã duyệt, không buộc tội; user xem và sửa trước khi gửi. | Mockup |
| BR-GRD-01 | F-GRD-001 | Mã nhận định | UUID | Có | — | Có | Duy nhất. | Báo cáo |
| BR-GRD-02 | F-GRD-002 | Trạng thái nhận định | Dropdown | Có | — | Không nêu | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. | Mockup |
| BR-GRD-03 | F-GRD-003 | Tham chiếu chứng cứ | Text | Có | — | Không nêu | Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ. | Báo cáo |
| BR-GRD-04 | F-GRD-004 | Quy tắc và phiên bản được dẫn | Text | Không | — | Không nêu | Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi. | Báo cáo |
| BR-GRD-05 | F-GRD-005 | Mã băm dấu vết phép tính | Hash | Có | — | Không nêu | Chạy lại từ snapshot phải ra cùng mã băm. | Báo cáo |
| BR-GRD-06 | F-GRD-006 | Dữ liệu thiếu và giới hạn | Text | Có | — | Không nêu | Bắt buộc nêu trong câu hiển thị. | Báo cáo |
| BR-EVI-01 | F-EVI-001 | Mã mục chứng cứ | UUID | Có | — | Có | Duy nhất. | Đề xuất |
| BR-EVI-02 | F-EVI-002 | Loại chứng cứ | Dropdown | Có | — | Không nêu | Hợp đồng / Phiếu lương / Bảng chấm công / Tin nhắn / Biên lai / Khác. | Mockup |
| BR-EVI-03 | F-EVI-003 | Tệp chứng cứ | File | Có | — | Không nêu | Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. | Báo cáo |
| BR-EVI-04 | F-EVI-004 | Ngày của chứng cứ | Date | Có | — | Không nêu | Ngày hợp lệ. | Mockup |
| BR-EVI-05 | F-EVI-005 | Mã băm nội dung | Hash | Có | — | Không nêu | Hệ thống sinh sau khi chuẩn hóa nội dung. | Mockup |
| BR-EVI-06 | F-EVI-006 | Vị trí trong chuỗi | Integer | Có | — | Không nêu | Tăng dần; sửa một mục làm đứt chuỗi. | Mockup |
| BR-EVI-07 | F-EVI-007 | Chữ ký điểm kiểm | Hash | Có | — | Không nêu | Ký bằng khóa ký thiết bị. | Báo cáo |
| BR-EVI-08 | F-EVI-008 | Dấu thời gian ngoài (tùy chọn) | Boolean | Không | — | Không nêu | Mặc định tắt; khi bật chỉ gửi mã băm. | Mockup |
| BR-EVI-09 | F-EVI-009 | Mục được đính chính | UUID | Không | — | Không nêu | Bắt buộc với bản đính chính; bản đính chính là bản ghi mới. | Báo cáo |
| BR-EVI-10 | F-EVI-010 | Mã Case Pack | UUID | Có | — | Có | Duy nhất. | Đề xuất |
| BR-EVI-11 | F-EVI-011 | Mục được chọn vào gói | Text | Có | — | Không nêu | Chỉ gồm mục user bật; phần còn lại giữ kín bằng cam kết theo trường. | Mockup |
| BR-EVI-12 | F-EVI-012 | Cam kết mã băm theo trường | Hash | Có | — | Không nêu | Bản che chỉ tiết lộ trường được chọn. | Mockup |
| BR-EVI-13 | F-EVI-013 | Ngôn ngữ Case Pack | Dropdown | Có | — | Không nêu | Ngôn ngữ user + ngôn ngữ nơi làm việc; bản dịch chưa xác nhận phải gắn nhãn. | Báo cáo |
| BR-SHR-01 | F-SHR-001 | Mã grant | UUID | Có | — | Có | Duy nhất. | Đề xuất |
| BR-SHR-02 | F-SHR-002 | Người nhận (chuyên viên/tổ chức/người thân) | Text | Có | — | Không nêu | Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh. | Báo cáo |
| BR-SHR-03 | F-SHR-003 | Mục đích chia sẻ | Text | Có | — | Không nêu | Bắt buộc; hiển thị cho người nhận. | Báo cáo |
| BR-SHR-04 | F-SHR-004 | Hạn truy cập | Date | Có | — | Không nêu | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. | Mockup |
| BR-SHR-05 | F-SHR-005 | Phạm vi chia sẻ (danh sách trường) | Text | Có | — | Không nêu | Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. | Báo cáo |
| BR-SHR-06 | F-SHR-006 | Trạng thái grant | Dropdown | Có | — | Không nêu | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. | Mockup |
| BR-SHR-07 | F-SHR-007 | Mã so khớp khóa người nhận | Text | Có | — | Không nêu | Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ. | Báo cáo |
| BR-SHR-08 | F-SHR-008 | Kết quả gửi | Dropdown | Có | — | Không nêu | Đã gửi / Đã thu hồi / Bạn đã hủy. | Mockup |
| BR-LEG-01 | F-LEG-001 | Câu hỏi tra cứu | Text | Có | — | Không nêu | Văn bản tự do; không gửi ra ngoài thiết bị. | Mockup |
| BR-LEG-02 | F-LEG-002 | Thời điểm phát sinh sự kiện | Date | Không | — | Không nêu | Dùng để chọn phiên bản quy tắc theo hai trục thời gian. | Báo cáo |
| BR-LEG-03 | F-LEG-003 | Nhãn pháp lý | Dropdown | Có | — | Không nêu | Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ. | Mockup |
| BR-LEG-04 | F-LEG-004 | Nguyên văn và nguồn chính thức | Text | Có | — | Không nêu | Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực. | Báo cáo |
| BR-LEG-05 | F-LEG-005 | Phiên bản Law Pack đã cài | Text | Có | — | Không nêu | Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. | Mockup |
| BR-LEG-06 | F-LEG-006 | Trạng thái phạm vi gói | Dropdown | Có | — | Không nêu | Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu. | Báo cáo |
| BR-AGT-01 | F-AGT-001 | Tin nhắn người dùng | Text | Có | — | Không nêu | Chỉ truy cập dữ liệu đã cấp quyền; chống chèn lệnh từ tài liệu. | Mockup |
| BR-AGT-02 | F-AGT-002 | Chế độ trả lời | Dropdown | Có | — | Không nêu | Bật: mô hình chỉ diễn đạt kết quả có cấu trúc; Từ chối khi thiếu nguồn; Chỉ dùng dữ liệu trên máy. | Mockup |
| BR-AGT-03 | F-AGT-003 | Mệnh đề đã kiểm | Text | Có | — | Không nêu | Mỗi mệnh đề có trạng thái Đã kiểm hoặc Từ chối kết luận và liên kết căn cứ. | Mockup |
| BR-AGT-04 | F-AGT-004 | Xác nhận hành động (gửi/chia sẻ/xóa) | Boolean | Có | — | Không nêu | Mỗi hành động cần thao tác xác nhận riêng. | Báo cáo |
| BR-AGT-05 | F-AGT-005 | Dấu hiệu ép buộc/đe dọa/trả đũa | Boolean | Không | — | Không nêu | Hệ thống đề xuất; user xác nhận; không tự gửi cảnh báo. | Báo cáo |
| BR-SUP-01 | F-SUP-001 | Mã ca | Text | Có | — | Có | Dạng #nnnn, duy nhất. | Mockup |
| BR-SUP-02 | F-SUP-002 | Trạng thái ca | Dropdown | Có | — | Không nêu | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. | Mockup |
| BR-SUP-03 | F-SUP-003 | Mức ưu tiên | Dropdown | Không | — | Không nêu | Cao / Trung bình / Thấp (đã chốt, xem DEC-38). | Đề xuất |
| BR-SUP-04 | F-SUP-004 | Chuyên viên phụ trách | Text | Có | — | Không nêu | Thuộc cùng tổ chức, đã xác minh. | Báo cáo |
| BR-SUP-05 | F-SUP-005 | Quyền đọc đến | Date | Có | — | Không nêu | Bằng hạn grant; hết hạn thì chỉ còn metadata. | Mockup |
| BR-SUP-06 | F-SUP-006 | Nội dung phản hồi/yêu cầu bổ sung | Text | Có | — | Không nêu | Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ dễ hiểu. | Mockup |
| BR-SUP-07 | F-SUP-007 | Mẫu phản hồi | Dropdown | Không | — | Không nêu | Chọn từ thư viện mẫu đã duyệt. | Mockup |
| BR-SUP-08 | F-SUP-008 | Chuyên gia nhận ca | Text | Không | — | Không nêu | Bắt buộc khi chuyển chuyên gia; có tư cách hành nghề đã xác minh. | Báo cáo |
| BR-SUP-09 | F-SUP-009 | Lý do đóng ca | Text | Có | — | Không nêu | Bắt buộc khi đóng. | Đề xuất |
| BR-TWN-01 | F-TWN-001 | Loại kịch bản | Dropdown | Có | — | Không nêu | Cơ sở / −10% / Mất làm thêm / Tùy chỉnh / Thuận lợi / Bất lợi. | Mockup |
| BR-TWN-02 | F-TWN-002 | Thu nhập gộp kỳ | Decimal | Có | — | Không nêu | Lấy từ hợp đồng/kỳ đã đối chiếu hoặc user nhập; số thập phân chính xác. | Mockup |
| BR-TWN-03 | F-TWN-003 | Chi phí cố định | Decimal | Có | — | Không nêu | ≥ 0. | Mockup |
| BR-TWN-04 | F-TWN-004 | Giờ làm thêm mỗi kỳ | Decimal | Không | — | Không nêu | ≥ 0. | Mockup |
| BR-TWN-05 | F-TWN-005 | Tỷ giá quy đổi | Decimal | Có | — | Không nêu | > 0; kèm ngày tỷ giá; hiện ví dụ 1 JPY = 170 VND do user/giả định. | Mockup |
| BR-TWN-06 | F-TWN-006 | Ngày tỷ giá | Date | Có | — | Không nêu | Bắt buộc để hiển thị kết quả quy đổi. | Báo cáo |
| BR-TWN-07 | F-TWN-007 | Lãi vay giả định | Decimal | Không | — | Không nêu | ≥ 0; nếu thiếu kết quả gắn nhãn ước tính không lãi. | Báo cáo |
| BR-TWN-08 | F-TWN-008 | Tiền gửi về mỗi kỳ | Decimal | Không | — | Không nêu | ≥ 0. | Mockup |
| BR-TWN-09 | F-TWN-009 | Tiền dư dự kiến | Decimal | Không | — | Không nêu | Hệ thống tính; chỉ đọc. | Mockup |
| BR-TWN-10 | F-TWN-010 | Quốc gia của lời đề nghị việc làm | Dropdown | Không | — | Không nêu | Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết. | Báo cáo |
| BR-CST-01 | F-CST-001 | Tên khoản chi | Text | Có | 1–200 | Không nêu | 1–200 ký tự. | Mockup |
| BR-CST-02 | F-CST-002 | Nhóm chi phí | Dropdown | Có | — | Không nêu | Phí đào tạo / Vé máy bay / Khám sức khỏe / Hồ sơ visa / Phí dịch vụ trung gian / Nhà ở sinh hoạt / Khác. | Mockup |
| BR-CST-03 | F-CST-003 | Số tiền | Decimal | Có | — | Không nêu | > 0; số thập phân chính xác. | Mockup |
| BR-CST-04 | F-CST-004 | Đơn vị tiền | Dropdown | Có | — | Không nêu | ISO 4217; không cộng hai loại tiền khi chưa có tỷ giá. | Mockup |
| BR-CST-05 | F-CST-005 | Trạng thái khoản chi | Dropdown | Có | — | Không nêu | Dự kiến / Đã trả / Hoàn lại. | Báo cáo |
| BR-CST-06 | F-CST-006 | Người chịu phí | Dropdown | Có | — | Không nêu | Người lao động / Bên sử dụng lao động / Trung gian / Chưa rõ. | Báo cáo |
| BR-CST-07 | F-CST-007 | Biên lai/chứng từ | File | Không | — | Không nêu | Ảnh/PDF; liên kết Evidence Vault. | Mockup |
| BR-CST-08 | F-CST-008 | Trạng thái đối chiếu quy tắc phí | Dropdown | Có | — | Không nêu | Phù hợp / Cần rà soát / Chưa đủ dữ liệu pháp lý. | Báo cáo |
| BR-DBT-01 | F-DBT-001 | Dư nợ gốc | Decimal | Có | — | Không nêu | > 0. | Mockup |
| BR-DBT-02 | F-DBT-002 | Lãi suất | Decimal | Không | — | Không nêu | ≥ 0; nếu thiếu, ghi chú tính không lãi. | Báo cáo |
| BR-DBT-03 | F-DBT-003 | Số tiền mỗi kỳ trả | Decimal | Có | — | Không nêu | > 0. | Mockup |
| BR-DBT-04 | F-DBT-004 | Số kỳ còn lại | Integer | Có | — | Không nêu | ≥ 1; lịch trả nợ được kiểm thử độc lập. | Mockup |
| BR-DBT-05 | F-DBT-005 | Bên cho vay/người thân | Text | Không | ≤ 100 | Không nêu | Tối đa 100 ký tự. | Mockup |
| BR-DBT-06 | F-DBT-006 | Mục tiêu gửi về/tích lũy | Text | Có | — | Không nêu | Ví dụ Tiền học cho con; Quỹ khẩn cấp. | Mockup |
| BR-DBT-07 | F-DBT-007 | Số tiền mục tiêu | Decimal | Có | — | Không nêu | > 0. | Mockup |
| BR-DBT-08 | F-DBT-008 | Số đã tích lũy | Decimal | Không | — | Không nêu | ≥ 0 và ≤ mục tiêu. | Mockup |
| BR-DBT-09 | F-DBT-009 | Người nhận tiền gửi về | Text | Không | ≤ 100 | Không nêu | Tối đa 100 ký tự; đối tượng người nhận tiền khác với người được cấp quyền xem (đã chốt, xem DEC-22). | Mockup |
| BR-DBT-10 | F-DBT-010 | Liên hệ mời người thân | Text | Có | — | Không nêu | Email/số điện thoại hoặc mã mời; có phương án không phụ thuộc email. | Báo cáo |
| BR-DBT-11 | F-DBT-011 | Mục tài chính chia sẻ cho người thân | Dropdown | Có | — | Không nêu | Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương, Nhật ký giờ làm. | Mockup |
| BR-DBT-12 | F-DBT-012 | Thời hạn chia sẻ cho người thân | Date | Có | — | Không nêu | Mặc định 14 ngày; có thể gia hạn. | Mockup |
| BR-DBT-13 | F-DBT-013 | Khoảng thu nhập kiểm tra áp lực | Decimal | Không | — | Không nêu | Min ≤ Max; không gán xác suất. | Đề xuất |
| BR-RAD-01 | F-RAD-001 | Đồng ý tham gia Wage Radar | Boolean | Có | — | Không nêu | Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào. | Mockup |
| BR-RAD-02 | F-RAD-002 | Chia sẻ mức lương theo giờ (nhiễu) | Boolean | Không | — | Không nêu | Làm nhiễu trên máy trước khi gửi. | Mockup |
| BR-RAD-03 | F-RAD-003 | Chia sẻ ngành và vùng | Boolean | Không | — | Không nêu | Chỉ mã vùng và ngành, không tên công ty. | Mockup |
| BR-RAD-04 | F-RAD-004 | Chia sẻ số giờ làm thêm | Boolean | Không | — | Không nêu | Mặc định tắt. | Mockup |
| BR-RAD-05 | F-RAD-005 | Chia sẻ loại hợp đồng | Boolean | Không | — | Không nêu | Chỉ nhóm hợp đồng. | Mockup |
| BR-RAD-06 | F-RAD-006 | Chia sẻ mức thưởng | Boolean | Không | — | Không nêu | Mặc định tắt. | Mockup |
| BR-RAD-07 | F-RAD-007 | Chia sẻ thời gian làm việc | Boolean | Không | — | Không nêu | Chỉ khoảng. | Mockup |
| BR-RAD-08 | F-RAD-008 | Chế độ Radar | Dropdown | Có | — | Không nêu | A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). | Mockup |
| BR-RAD-09 | F-RAD-009 | Ngưỡng nhóm tối thiểu k | Integer | Có | — | Không nêu | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. | Mockup |
| BR-RAD-10 | F-RAD-010 | Ngân sách riêng tư ε | Decimal | Có | — | Không nêu | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). | Mockup |
| BR-RAD-11 | F-RAD-011 | Trạng thái ô tổng hợp | Dropdown | Có | — | Không nêu | Hiển thị / Ẩn – dưới ngưỡng. | Mockup |
| BR-RAD-12 | F-RAD-012 | Thời hạn lưu báo cáo | Integer | Có | — | Không nêu | Ngày; theo chính sách Radar. | Báo cáo |
| BR-SEC-01 | F-SEC-001 | Khóa ứng dụng | Dropdown | Có | — | Không nêu | Sinh trắc/PIN/passkey; bật mặc định khi có dữ liệu nhạy cảm. | Báo cáo |
| BR-SEC-02 | F-SEC-002 | Cụm khôi phục | Text | Có | — | Không nêu | Hiển thị một lần; user tự lưu; mất cả thiết bị và cụm thì không khôi phục được (AD-6). | Báo cáo |
| BR-SEC-03 | F-SEC-003 | Thiết bị tin cậy | Text | Không | — | Không nêu | Danh sách thiết bị; có thể thêm thiết bị dự phòng. | Mockup |
| BR-SEC-04 | F-SEC-004 | Cài đặt Radar | Boolean | Có | — | Không nêu | Đồng bộ với đồng ý Radar. | Mockup |
| BR-SEC-05 | F-SEC-005 | Cho phép chia sẻ cho chuyên viên | Boolean | Có | — | Không nêu | Bật/tắt chung; mỗi lần chia sẻ vẫn cần xác nhận. | Mockup |
| BR-SEC-06 | F-SEC-006 | Gửi báo cáo ẩn danh để cải thiện | Boolean | Có | — | Không nêu | Mặc định tắt; nội dung dữ liệu chưa được mô tả trong báo cáo (đã chốt, xem DEC-25). | Mockup |
| BR-SEC-07 | F-SEC-007 | Phạm vi xuất dữ liệu | Dropdown | Có | — | Không nêu | Toàn bộ / Theo module. | Mockup |
| BR-SEC-08 | F-SEC-008 | Xác nhận xóa dữ liệu | Boolean | Có | — | Không nêu | Xóa cục bộ ngay; bản ở Z2 xóa theo chính sách lưu. | Mockup |
| BR-ERR-01 | F-ERR-001 | Đơn vị quyền lợi mô phỏng (CU) | Decimal | Không | — | Không nêu | Chỉ là đơn vị mô phỏng trong minh họa; không quy đổi tiền khi chưa xác định. | Mockup |
| BR-ERR-02 | F-ERR-002 | Cận dưới khoảng quyền lợi | Decimal | Không | — | Không nêu | Theo giả thuyết và miền đã mô hình hóa; không phải khoảng tin cậy xác suất. | Báo cáo |
| BR-ERR-03 | F-ERR-003 | Cận trên khoảng quyền lợi | Decimal | Không | — | Không nêu | ≥ cận dưới. | Báo cáo |
| BR-ERR-04 | F-ERR-004 | Mã giả thuyết | Text | Có | — | Không nêu | Chọn từ danh mục giả thuyết đã kiểm duyệt. | Báo cáo |
| BR-ERR-05 | F-ERR-005 | Trạng thái giả thuyết | Dropdown | Có | — | Không nêu | Khả thi / Bị loại / Chưa đủ dữ liệu. | Báo cáo |
| BR-ERR-06 | F-ERR-006 | Câu hỏi/bằng chứng đề xuất | Text | Có | — | Không nêu | Phải có lý do, dữ liệu cần bổ sung, kịch bản có thể loại trừ và lựa chọn bỏ qua. | Mockup |
| BR-ERR-07 | F-ERR-007 | Mức hữu ích | Dropdown | Có | — | Không nêu | Cao / Vừa / Thấp (xếp hạng theo mức thu hẹp khoảng, không dùng điểm tổng). | Mockup |
| BR-ERR-08 | F-ERR-008 | Mức nỗ lực | Dropdown | Có | — | Không nêu | Thấp / Vừa / Cao. | Mockup |
| BR-ERR-09 | F-ERR-009 | Quyết định của người dùng | Dropdown | Có | — | Không nêu | Làm / Bỏ qua. | Báo cáo |
| BR-RCN-01 | F-RCN-001 | Mục tiêu chuyển tiếp | Dropdown | Có | — | Không nêu | Chuyển việc / Kết thúc hợp đồng / Gia hạn / Trở về. | Báo cáo |
| BR-RCN-02 | F-RCN-002 | Chân trời tính (ngày) | Integer | Có | — | Không nêu | > 0; hữu hạn. | Mockup |
| BR-RCN-03 | F-RCN-003 | Ngày thông báo (mốc 0) | Date | Có | — | Không nêu | Mốc tham chiếu của các khoảng thời hạn. | Mockup |
| BR-RCN-04 | F-RCN-004 | Ngày mục tiêu | Integer | Không | — | Không nêu | Trong chân trời; ví dụ 20. | Mockup |
| BR-RCN-05 | F-RCN-005 | Hạn cuối | Integer | Không | — | Không nêu | Trong chân trời; ví dụ 30. | Mockup |
| BR-RCN-06 | F-RCN-006 | Ngày giấy phép có thể làm | Text | Không | — | Không nêu | Danh sách ngày (ví dụ 12, 18, 24); chưa rõ nguồn (đã chốt, xem DEC-39). | Mockup |
| BR-RCN-07 | F-RCN-007 | Nhóm áp dụng (A/B) | Dropdown | Không | — | Không nêu | Nếu chưa biết nhóm trả 'Chưa rõ'; không giả định. | Mockup |
| BR-RCN-08 | F-RCN-008 | Trạng thái kết quả | Dropdown | Có | — | Không nêu | Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. | Báo cáo |
| BR-RCN-09 | F-RCN-009 | Phản ví dụ | Text | Không | — | Không nêu | Nêu ràng buộc xung đột; không kết luận pháp lý. | Mockup |
| BR-KNW-01 | F-KNW-001 | Mã nguồn luật | Text | Có | — | Có | Duy nhất; có đường dẫn nguồn chính thức. | Báo cáo |
| BR-KNW-02 | F-KNW-002 | Mã thẩm quyền (quốc gia/vùng/hành lang) | Text | Có | — | Không nêu | Thuộc danh mục Global. | Báo cáo |
| BR-KNW-03 | F-KNW-003 | Loại gói | Dropdown | Có | — | Không nêu | Country / Regional / Migration Corridor / Industry / International Standards / Language. | Báo cáo |
| BR-KNW-04 | F-KNW-004 | Mã quy tắc | Text | Có | — | Có | Dạng KHAU_TRU_01; duy nhất trong gói. | Mockup |
| BR-KNW-05 | F-KNW-005 | Nội dung quy tắc (Rule DSL) | Text | Có | — | Không nêu | Chỉ dùng toán tử chung của DSL; không nhúng mã tùy ý. | Mockup |
| BR-KNW-06 | F-KNW-006 | Trạng thái quy tắc | Dropdown | Có | — | Không nêu | Đã duyệt / Chờ duyệt / Chưa có quy tắc / Mới / Sửa. | Mockup |
| BR-KNW-07 | F-KNW-007 | Ngày hiệu lực quy tắc | Date | Có | — | Không nêu | Trục thời gian hiệu lực. | Mockup |
| BR-KNW-08 | F-KNW-008 | Ngày ghi nhận vào hệ thống | Date | Có | — | Không nêu | Trục thời gian ghi nhận; hai chiều thời gian. | Mockup |
| BR-KNW-09 | F-KNW-009 | Phiên bản Law Pack | Text | Có | — | Không nêu | Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản. | Mockup |
| BR-KNW-10 | F-KNW-010 | Trạng thái phiên bản | Dropdown | Có | — | Không nêu | Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. | Mockup |
| BR-KNW-11 | F-KNW-011 | Thứ tự ưu tiên áp dụng | Text | Có | — | Không nêu | Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ. | Mockup |
| BR-KNW-12 | F-KNW-012 | Quyết định rà soát | Dropdown | Có | — | Không nêu | Duyệt / Trả lại; reviewer khác editor. | Mockup |
| BR-KNW-13 | F-KNW-013 | Lý do trả lại | Text | Có | — | Không nêu | Bắt buộc khi trả lại. | Đề xuất |
| BR-KNW-14 | F-KNW-014 | Chữ ký phát hành | Hash | Có | — | Không nêu | Chữ ký ngưỡng; kiểm hạn metadata. | Mockup |
| BR-IMP-01 | F-IMP-001 | Phiên bản so sánh (từ) | Text | Có | — | Không nêu | Tồn tại trong lịch sử Law Pack. | Mockup |
| BR-IMP-02 | F-IMP-002 | Phiên bản so sánh (đến) | Text | Có | — | Không nêu | Khác phiên bản từ. | Mockup |
| BR-IMP-03 | F-IMP-003 | Bộ hồ sơ mẫu tổng hợp | Text | Có | — | Không nêu | Chỉ dữ liệu tổng hợp (SYNTHETIC DATA). | Mockup |
| BR-IMP-04 | F-IMP-004 | Chuyển nhãn trước → sau | Text | Có | — | Không nêu | Ví dụ Phù hợp → Cần hỏi lại. | Mockup |
| BR-IMP-05 | F-IMP-005 | Phản ví dụ được tạo | Text | Không | — | Không nêu | Hồ sơ mẫu có nhãn đổi; cần chuyên viên rà soát. | Mockup |
| BR-IMP-06 | F-IMP-006 | Quyết định phát hành | Dropdown | Có | — | Không nêu | Gửi duyệt / Giữ bản hiện tại. | Mockup |
| BR-AIS-01 | F-AIS-001 | Mã mô hình | Text | Có | — | Có | Duy nhất; ghim phiên bản; kiểm mã băm. | Mockup |
| BR-AIS-02 | F-AIS-002 | Nhiệm vụ mô hình | Dropdown | Có | — | Không nêu | Trích xuất điều khoản / Diễn đạt / Trả lời... | Mockup |
| BR-AIS-03 | F-AIS-003 | Trạng thái mô hình | Dropdown | Có | — | Không nêu | Đang dùng / Chờ đánh giá / Đã gỡ. | Mockup |
| BR-AIS-04 | F-AIS-004 | Quyền vai trò mô hình ngôn ngữ | Dropdown | Có | — | Không nêu | Cho phép / Không (Diễn đạt lại, Trích xuất = Cho phép; Quyết định nhãn pháp lý, Tự bổ sung dữ kiện thiếu = Không). | Mockup |
| BR-AIS-05 | F-AIS-005 | Chỉ số đánh giá | Text | Có | — | Không nêu | Tổng hợp; không chứa dữ liệu cá nhân. | Mockup |
| BR-AIS-06 | F-AIS-006 | Cờ dữ liệu tổng hợp | Boolean | Có | — | Không nêu | Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng. | Báo cáo |
| BR-ADM-01 | F-ADM-001 | Mã tài khoản | UUID | Có | — | Có | Duy nhất. | Đề xuất |
| BR-ADM-02 | F-ADM-002 | Trạng thái tài khoản | Dropdown | Có | — | Không nêu | Hoạt động / Khóa / Chờ xác minh. | Đề xuất |
| BR-ADM-03 | F-ADM-003 | Tên tổ chức | Text | Có | — | Có | Duy nhất trong danh mục tổ chức. | Báo cáo |
| BR-ADM-04 | F-ADM-004 | Loại tổ chức | Dropdown | Có | — | Không nêu | NGO / Công đoàn độc lập / Trung tâm hỗ trợ pháp lý / Khác. | Báo cáo |
| BR-ADM-05 | F-ADM-005 | Trạng thái xác minh | Dropdown | Có | — | Không nêu | Chờ xác minh / Đã xác minh / Từ chối / Thu hồi. | Báo cáo |
| BR-ADM-06 | F-ADM-006 | Tư cách hành nghề/chứng nhận chuyên viên | File | Không | — | Không nêu | Bắt buộc với Legal Expert; file PDF/ảnh. | Báo cáo |
| BR-ADM-07 | F-ADM-007 | Role được gán | Dropdown | Có | — | Không nêu | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. | Báo cáo |
| BR-ADM-08 | F-ADM-008 | Cấu hình chức năng | Text | Có | — | Không nêu | Khóa cấu hình + giá trị; thay đổi có audit. | Mockup |
| BR-ADM-09 | F-ADM-009 | Gói dịch vụ/thuê bao | Dropdown | Không | — | Không nêu | Gói theo số chuyên viên/dung lượng (chưa có giá chính thức). | Báo cáo |
| BR-ADM-10 | F-ADM-010 | Nội dung thông báo hệ thống | Text | Không | — | Không nêu | Không chứa dữ liệu cá nhân. | Mockup |
| BR-ADM-11 | F-ADM-011 | Kênh hỗ trợ đã xác minh (danh bạ) | Text | Không | — | Không nêu | Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. | Đề xuất |
| BR-AUD-01 | F-AUD-001 | Sự kiện kiểm toán | Text | Có | — | Không nêu | Ghi mọi truy cập đặc quyền; không sửa/xóa. | Báo cáo |
| BR-AUD-02 | F-AUD-002 | Người thực hiện | Text | Có | — | Không nêu | Mã tài khoản. | Báo cáo |
| BR-AUD-03 | F-AUD-003 | Thời điểm | DateTime | Có | — | Không nêu | UTC ISO 8601. | Báo cáo |
| BR-AUD-04 | F-AUD-004 | Chính sách đồng ý | Text | Có | — | Không nêu | Có phiên bản; thay đổi có audit. | Mockup |
| BR-AUD-05 | F-AUD-005 | Thời hạn lưu metadata | Integer | Có | — | Không nêu | > 0; theo chính sách. | Báo cáo |
| BR-AUD-06 | F-AUD-006 | Mã khóa ký | Text | Có | — | Không nêu | Khóa gốc TUF offline, chữ ký ngưỡng. | Báo cáo |
| BR-AUD-07 | F-AUD-007 | Hạn khóa/metadata | Date | Có | — | Không nêu | Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). | Mockup |
| BR-AUD-08 | F-AUD-008 | Mã sự cố | Text | Có | — | Có | Duy nhất. | Đề xuất |
| BR-AUD-09 | F-AUD-009 | Mức độ sự cố | Dropdown | Có | — | Không nêu | Cao/Trung bình/Thấp. | Đề xuất |
| BR-AUT-15 | F-AUT-015 | Ngôn ngữ nơi làm việc | Dropdown | Không | — | Không nêu | Mã BCP-47 thuộc Language Pack; dùng soạn bản nháp song ngữ; user được bỏ qua. | Đề xuất |
| BR-AUT-16 | F-AUT-016 | Múi giờ | Dropdown | Có | — | Không nêu | Thuộc danh mục múi giờ IANA; ảnh hưởng ca qua nửa đêm và kỳ lương; mặc định theo thiết bị. | Đề xuất |
| BR-AUT-17 | F-AUT-017 | Kênh nhận thông báo | Dropdown | Không | — | Không nêu | Trong ứng dụng / Đẩy / Email; Email chỉ khả dụng khi có tài khoản; mặc định Trong ứng dụng; nội dung thông báo luôn trung tính. | Đề xuất |
| BR-AUT-18 | F-AUT-018 | Trạng thái xác minh tư cách chuyên viên | Dropdown | Có | — | Không nêu | Chưa nộp / Chờ xác minh / Cần bổ sung / Đã xác minh / Từ chối / Hết hạn; chỉ Admin được chuyển sang Đã xác minh hoặc Từ chối. | Đề xuất |
| BR-AUT-19 | F-AUT-019 | Ghi chú xác minh | Text | Không | ≤ 500 | Không nêu | Bắt buộc khi trạng thái là Cần bổ sung hoặc Từ chối; tối đa 500 ký tự; không chứa dữ liệu hồ sơ ca. | Đề xuất |
| BR-AUT-20 | F-AUT-020 | Tổ chức đề nghị liên kết | UUID | Có | — | Không nêu | Phải trỏ tới tổ chức đã đăng ký (F-ADM-003) hoặc kèm yêu cầu đăng ký tổ chức mới. | Đề xuất |
| BR-DSH-07 | F-DSH-007 | Trạng thái kết nối | Dropdown | Có | — | Không nêu | Trực tuyến / Ngoại tuyến / Hạn chế; do Local Core xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến. | Đề xuất |
| BR-DSH-08 | F-DSH-008 | Thời điểm đồng bộ gần nhất | DateTime | Không | — | Không nêu | ISO 8601 UTC; để trống nếu chưa từng đồng bộ. | Đề xuất |
| BR-DSH-09 | F-DSH-009 | Số thao tác chờ đồng bộ | Number | Có | — | Không nêu | Số nguyên ≥ 0. | Đề xuất |
| BR-DSH-10 | F-DSH-010 | Nhãn trạng thái dữ liệu | Dropdown | Có | — | Không nêu | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0 (logic ba giá trị). | Đề xuất |
| BR-SUP-10 | F-SUP-010 | Quốc gia cần hỗ trợ | Dropdown | Có | — | Không nêu | Thuộc danh mục quốc gia; mặc định lấy từ EmploymentContext, user được đổi. | Đề xuất |
| BR-SUP-11 | F-SUP-011 | Ngôn ngữ cần hỗ trợ | Dropdown | Không | — | Không nêu | Mã BCP-47 thuộc Language Pack. | Đề xuất |
| BR-SUP-12 | F-SUP-012 | Loại hỗ trợ | Dropdown | Không | — | Không nêu | Danh mục do Admin quản lý (ví dụ tư vấn pháp lý, hỗ trợ khẩn, tiền lương, chỗ ở). | Đề xuất |
| BR-SUP-13 | F-SUP-013 | Thời gian hoạt động của kênh | Text | Không | — | Không nêu | Hiển thị theo múi giờ của user; do Admin nhập ở danh bạ. | Đề xuất |

**12.2 Luật nghiệp vụ chung (từ quyết định BA):**

| Mã | Chủ đề | Quy tắc | Tính chất |
|---|---|---|---|
| BR-DEC-01 | Onboarding: bước và trường bắt buộc | Onboarding tối thiểu: chọn ngôn ngữ → tạo khóa/hồ sơ cục bộ → (tùy chọn) bối cảnh việc làm. Không trường nào bắt buộc ngoài ngôn ngữ; mọi trường bối cảnh được phép bỏ qua và hệ thống ghi nhận là "chưa biết". | Chốt theo báo cáo |
| BR-DEC-02 | Khôi phục tài khoản không phụ thuộc email | Dùng mã khôi phục do người dùng giữ, hiển thị một lần; nếu dùng mật khẩu thì dẫn xuất Argon2id. Mất cả thiết bị và mã khôi phục thì mất dữ liệu cục bộ, và phải giải thích rõ trước khi hoàn tất thiết lập. Email/SĐT chỉ là kênh tùy chọn. | Chốt theo báo cáo |
| BR-DEC-03 | Quy tắc chồng khoảng EmploymentContext | Không cho hai bối cảnh cùng thẩm quyền chồng thời gian; nếu chồng thì chặn lưu và yêu cầu chỉnh ngày. Khác thẩm quyền được phép chồng (làm hai nơi) nhưng gắn nhãn "cần làm rõ". Đổi bối cảnh làm kết quả phụ thuộc chuyển Stale. | Mặc định BA (cấu hình được) |
| BR-DEC-04 | Ngôn ngữ hỗ trợ và đồng bộ cài đặt | Danh sách ngôn ngữ lấy từ Language Pack manifest, không cố định trong BRD; ngôn ngữ chưa có gói dùng ngôn ngữ dự phòng kèm nhãn bản dịch chưa xác nhận. Cài đặt lưu cục bộ; chỉ trường không nhạy cảm đồng bộ khi có tài khoản. | Chốt theo báo cáo |
| BR-DEC-05 | Chứng nhận và hiệu lực xác minh chuyên viên | Danh mục chứng nhận chấp nhận do Admin cấu hình theo thẩm quyền/tổ chức (không cố định theo quốc gia). Chuyên viên chỉ đề nghị; Admin quyết định nhóm quyền. Hiệu lực mặc định 12 tháng rồi tái xác minh; hết hạn thì ca đang mở chuyển chỉ đọc. | Mặc định BA (cấu hình được) |
| BR-DEC-06 | Quy tắc sinh "Việc nên làm" | Sinh bằng quy tắc xác định từ trạng thái dữ liệu (thiếu bằng chứng, kỳ chưa đối chiếu, grant sắp hết hạn, điều khoản chưa xác nhận), xếp theo mức hữu ích đối với khoảng bất định của ERR; user làm hoặc bỏ qua; không tự thu thập dữ liệu. | Chốt theo báo cáo |
| BR-DEC-07 | Thông báo: loại, kênh, ngôn ngữ | Danh mục loại thông báo cố định (nhắc kỳ lương, grant sắp hết hạn, ca có phản hồi, cập nhật Law Pack, kết quả xác minh). Nội dung trung tính, không chứa dữ liệu nhạy cảm, theo ngôn ngữ người dùng. Thêm Trung tâm thông báo (HX). | Mặc định BA (cấu hình được) |
| BR-DEC-08 | Chính sách thử lại đồng bộ và ngoại tuyến lâu | Thử lại theo lùi mũ, giữ nguyên hàng chờ, không mất dữ liệu cục bộ. Ngoại tuyến lâu: hiển thị thời điểm đồng bộ cuối và số thao tác chờ; chức năng cục bộ vẫn chạy; thao tác cần máy chủ báo rõ "ngoại tuyến", không giả kết quả. | Chốt theo báo cáo |
| BR-DEC-09 | Độ phủ OCR theo ngôn ngữ/chữ viết | Quản lý bằng ma trận độ phủ OCR trong Country/Language Pack. Ngôn ngữ hoặc chữ viết chưa phủ thì cho nhập tay, hiển thị rõ giới hạn và không suy đoán nội dung. | Chốt theo báo cáo |
| BR-DEC-10 | So sánh phiên bản quy tắc | Có màn hình so sánh hai phiên bản Law Pack (khác biệt, hiệu lực, điều khoản chuyển tiếp) và tác động lên quyền liên quan, đưa vào HX. | Chốt theo báo cáo |
| BR-DEC-11 | Bên độc lập xác nhận bằng chứng | Bên xác nhận là chuyên viên hoặc tổ chức đã xác minh, không phải bên sử dụng lao động và không phải chính người nộp. Xác nhận ký bằng khóa, ghi vào chuỗi Evidence Log kèm mức xác nhận (chưa/tự xác nhận/độc lập xác nhận). | Mặc định BA (cấu hình được) |
| BR-DEC-12 | Thiết lập kỳ lương theo hợp đồng | Thêm bước thiết lập kỳ lương (chu kỳ, ngày chốt, đơn vị tiền tệ, múi giờ) ngay sau khi xác nhận điều khoản hợp đồng; hỗ trợ kỳ nửa mở và ca qua nửa đêm. | Chốt theo báo cáo |
| BR-DEC-13 | Lớp đối chiếu pháp luật trong kiểm tra lương | Hiển thị riêng lớp "Đối chiếu quy tắc" với nhãn "Phù hợp quy tắc mẫu", không phải kết luận hợp pháp. MG-Reconcile 8 bước là chuẩn nghiệp vụ; mockup được hiểu là rút gọn hiển thị. | Chốt theo báo cáo |
| BR-DEC-14 | Màn hình trace chi tiết | Thêm màn hình xem lại cách tính (replay): từng bước, nguồn trích dẫn, phiên bản quy tắc, dữ liệu đầu vào; ngoại tuyến vẫn chạy được. | Chốt theo báo cáo |
| BR-DEC-15 | Xem trước bản che, chọn người nhận, hạn chia sẻ | Mọi lần gửi ra ngoài qua Cổng gửi ra phải xem trước bản đã che, mục đích, người nhận, thời hạn và quyền thu hồi. Hạn mặc định 14 ngày, gia hạn chỉ khi user đồng ý. Mã so khớp khóa người nhận bắt buộc khi rủi ro cao. | Chốt theo báo cáo |
| BR-DEC-17 | Màn hình trạng thái gói luật | Thêm màn hình trạng thái Law Pack trên thiết bị (phiên bản, hiệu lực, độ phủ, ngày cập nhật) và trạng thái đủ/thiếu gói theo thẩm quyền. | Chốt theo báo cáo |
| BR-DEC-18 | Các màn hình còn thiếu mockup | Mọi UC chưa có mockup đã được gắn màn hình bổ sung HX01–HX31 (xem 05_Lien_ket_Mockup và 08_Ra_soat_Menu). Ưu tiên thiết kế: Cao trước. Phạm vi nghiệp vụ đã chốt; chi tiết bố cục chờ thiết kế UI/UX. | Chốt theo báo cáo |
| BR-DEC-19 | Phạm vi địa lý và ẩn kênh khi rủi ro an toàn | Không cố định quốc gia: phạm vi theo manifest Support Directory của từng thẩm quyền, mở rộng bằng Country/Corridor Pack. Khi có dấu hiệu ép buộc/đe dọa, hiển thị hướng dẫn an toàn và kênh khẩn trước; chỉ hiển thị kênh đã xác minh. | Chốt theo báo cáo |
| BR-DEC-20 | Nguồn tỷ giá | Nguồn tỷ giá là tham số cấu hình theo Country Pack; user có thể nhập tay. Mỗi tỷ giá lưu nguồn và ngày tham chiếu; không có tỷ giá thì kết quả "chưa đủ dữ liệu", không dùng giá trị mặc định. | Mặc định BA (cấu hình được) |
| BR-DEC-22 | Người nhận tiền ≠ người được cấp quyền xem | Hai trường tách biệt: người nhận tiền (đối tượng trong sổ nợ/gia đình, nhập tự do ≤ 100 ký tự) và người được cấp quyền xem (tài khoản được mời). Quan hệ giữa hai bên không được suy ra. | Chốt theo báo cáo |
| BR-DEC-23 | Taxonomy ngành/vùng và ngưỡng k, ε | Taxonomy do Admin quản lý theo phiên bản và công bố qua Law/Radar Pack; ngưỡng k và ε là tham số chính sách có phiên bản, mô phỏng trước và duyệt hai người. Báo cáo không đặt ε an toàn phổ quát nên BRD không cố định giá trị. | Chốt theo báo cáo |
| BR-DEC-25 | "Báo cáo ẩn danh để cải thiện" | Tùy chọn tách khỏi Wage Radar, mặc định tắt, chỉ gửi mẫu lỗi đã che (loại lỗi, phiên bản, ngôn ngữ), không chứa dữ liệu hồ sơ; mỗi lần bật có giải thích và xem trước. | Mặc định BA (cấu hình được) |
| BR-DEC-26 | Xóa dữ liệu so với chuỗi chứng cứ bất biến | Xóa nội dung và khóa giải mã, giữ mã băm không đảo ngược để chuỗi không vỡ; thông báo rõ cho user và không thể khôi phục nội dung sau khi xóa. | Chốt theo báo cáo |
| BR-DEC-27 | Năng lực nâng cấp chưa kiểm chứng | Giữ trong BRD với nhãn "nâng cấp – chưa kiểm chứng"; MVP không phụ thuộc; kết quả luôn hiển thị giới hạn kiểm chứng. | Chốt theo báo cáo |
| BR-DEC-28 | Tự chụp ảnh hoặc đọc tin nhắn (Hình 20) | Chỉ thu thập khi user chủ động cho từng lần (chụp, chọn tệp, dán); không tự động chụp hay đọc nền. Quyền hệ điều hành xin riêng, giải thích mục đích và có thể thu hồi. | Chốt theo báo cáo |
| BR-DEC-30 | Rút đồng ý Wage Radar | Rút đồng ý thì dừng gửi ngay. Dữ liệu đã đóng góp đã là tín hiệu tổng hợp, không truy ngược theo thiết kế ẩn danh; điều này phải nêu rõ khi user bật đồng ý. | Chốt theo báo cáo |
| BR-DEC-31 | Nhắc khi user không trả lời ca | Ca giữ "Chờ người dùng", không tự đóng. Nhắc tối đa 3 lần theo chu kỳ cấu hình (mặc định ngày 3, 7, 14) qua thông báo trung tính; grant hết hạn thì ca chỉ còn siêu dữ liệu. | Mặc định BA (cấu hình được) |
| BR-DEC-32 | Người duyệt chính sách Radar và phân quyền | Security & Audit Admin duyệt; người soạn khác người duyệt; chính sách nhạy cảm cần hai người duyệt; Admin hệ thống không đọc hồ sơ cá nhân. | Chốt theo báo cáo |
| BR-DEC-33 | Quy trình khi sự cố ảnh hưởng dữ liệu | Security & Audit Admin chủ trì: ngăn chặn, đánh giá phạm vi, thông báo người dùng bằng ngôn ngữ của họ trong thời hạn theo thẩm quyền áp dụng, ghi nhật ký không chỉnh sửa được, báo cáo sau sự cố. Thêm menu Sự cố (HX). | Mặc định BA (cấu hình được) |
| BR-DEC-34 | Quản lý ca duyệt trước khi gửi phản hồi | Cấu hình theo tổ chức; mặc định bật cho ca nhạy cảm (có cờ ép buộc, tranh chấp, chuyển chuyên gia pháp lý). | Mặc định BA (cấu hình được) |
| BR-DEC-35 | Tách nhóm quyền Case Manager và Legal Expert | Giữ tách thành nhóm quyền (không phải role) trong Support Specialist, vì báo cáo mô tả quản lý ca và chuyên gia pháp lý là nhóm năng lực với quyền khác nhau. | Chốt theo báo cáo |
| BR-DEC-36 | Phạm vi MVP của màn hình nâng cấp H19–H24 | Giữ trong BRD là phạm vi Giai đoạn 2 (nâng cấp), không chặn MVP; MVP chạy được với các màn H01–H18. | Chốt theo báo cáo |
| BR-DEC-38 | Quy tắc ưu tiên ca | Cao nếu có cờ ép buộc/đe dọa, grant hết hạn trong 3 ngày hoặc tranh chấp lương đã quá hạn; Trung bình nếu đang chờ bổ sung; còn lại Thấp. Quản lý ca được ghi đè kèm lý do. | Mặc định BA (cấu hình được) |
| BR-DEC-39 | Ngày nhắc trong tháng (ví dụ 12, 18, 24) | Danh sách ngày nhắc do user chọn, mặc định theo ngày chốt kỳ lương trong hợp đồng; không cố định giá trị trong hệ thống. | Mặc định BA (cấu hình được) |
| BR-DEC-40 | Phạm vi toàn cầu (nguyên tắc chung) | BRD không gắn quốc gia, quốc tịch hay hành lang di cư nào. Mọi dữ liệu địa phương (luật, mẫu chứng từ, tham số lương/thuế, danh bạ, OCR, tiền tệ, ngôn ngữ) nằm trong Country/Corridor/Law/Language Pack có manifest, kiểm thử riêng. Chưa có gói được duyệt thì hệ thống nói rõ giới hạn và chuyển chuyên gia, không thay bằng luật nước khác. | Chốt theo báo cáo |
| BR-DEC-41 | Chính sách lưu sau khi đóng ca | Ca đóng giữ ở chế độ chỉ đọc siêu dữ liệu; nội dung gói giải mã hết hạn theo grant, không giữ thêm. Báo cáo ca chỉ chứa số liệu tổng hợp đã che. User có thể mở lại ca bằng grant mới. | Mặc định BA (cấu hình được) |
| BR-DEC-42 | Vận hành Wage Radar chế độ A | Chế độ A: thiết bị áp đáp ứng ngẫu nhiên rồi gửi qua kênh không gắn tài khoản; máy chủ chỉ cộng dồn theo ô (ngành, vùng, kỳ) khi đủ ngưỡng k, loại bản trùng/không hợp lệ, không lưu định danh. Admin chỉ xem tổng hợp, không xem bản ghi từng người. | Chốt theo báo cáo |
| BR-DEC-43 | Gói dịch vụ/thuê bao | Gói dịch vụ là cờ năng lực theo tổ chức (Support Workspace theo thuê bao; User dùng miễn phí cốt lõi). BRD chỉ quản lý bật/tắt chức năng và hạn mức theo gói, không đặc tả giá. | Mặc định BA (cấu hình được) |
| BR-DEC-44 | UC suy luận từ báo cáo | UC suy luận được giữ vì cần để nghiệp vụ liền mạch (quản lý danh bạ, xử lý sự cố, quản trị gói) và đều bám một mục báo cáo đã trích ở cột căn cứ. Phạm vi trường dữ liệu là mức tối thiểu có thể mở rộng. | Mặc định BA (cấu hình được) |

**12.3 Quy tắc xử lý dữ liệu không hợp lệ `[ĐX]`:** thiếu → nhãn Chưa đủ dữ liệu; sai định dạng → từ chối tại trường, giữ giá trị cũ; trùng khoảng thời gian (EmploymentContext) → chặn lưu (DEC-03); xung đột chuỗi bất biến khi xóa → chỉ xóa nội dung, giữ mã băm (DEC-26).

## 13. Workflow và State Transition

Trạng thái, trạng thái đầu/cuối và chuyển tiếp lấy từ cột "Trạng thái" của từng UC (chuỗi `A → B`). Trạng thái đầu = phần tử đầu chuỗi, kết thúc = phần tử cuối. **Không tạo thêm trạng thái hay quyền ngoài BRD.** Điều kiện chặn chuyển trạng thái: quyền/grant (ngoại lệ "permission denied"), validation, checklist (UC-SUP-09…). **Xử lý thay đổi đồng thời: BRD chưa nêu – CẦN XÁC NHẬN** (đề xuất `[ĐX]`: kiểm tra phiên bản bản ghi trước khi lưu). **Lưu vết:** Evidence Log, nhật ký Cổng gửi ra, nhật ký kiểm toán (UC-AUD-01).

**Trạng thái liệt kê trong từ điển dữ liệu:**

| Trường | Tên | Giá trị/quy tắc | UC |
|---|---|---|---|
| F-DSH-003 | Trạng thái thông báo | Mới / Đã đọc / Đã xử lý / Đã bỏ qua. | UC-DSH-02 |
| F-CON-014 | Trạng thái xác nhận điều khoản | Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính. | UC-CON-01, UC-CON-02 |
| F-LOG-012 | Trạng thái khóa kỳ | Mở / Đã khóa (snapshot) / Cần tính lại. | UC-LOG-04, UC-PAY-04 |
| F-PAY-013 | Trạng thái hạng mục đối chiếu | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. | UC-DSH-01, UC-PAY-02, UC-PAY-03, UC-SUP-06 |
| F-GRD-002 | Trạng thái nhận định | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. | UC-PAY-04, UC-GRD-01, UC-LEG-03, UC-AGT-01, UC-SUP-06, UC-SUP-08 |
| F-SHR-006 | Trạng thái grant | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. | UC-SHR-01, UC-SHR-02, UC-DBT-04, UC-DBT-05 |
| F-LEG-006 | Trạng thái phạm vi gói | Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu. | UC-LEG-01, UC-LEG-02 |
| F-SUP-002 | Trạng thái ca | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. | UC-SUP-01, UC-SUP-02, UC-SUP-03, UC-SUP-04, UC-SUP-06, UC-SUP-07, UC-SUP-11, UC-SUP-12, UC-SUP-13 |
| F-CST-005 | Trạng thái khoản chi | Dự kiến / Đã trả / Hoàn lại. | UC-CST-01 |
| F-CST-008 | Trạng thái đối chiếu quy tắc phí | Phù hợp / Cần rà soát / Chưa đủ dữ liệu pháp lý. | UC-CST-02 |
| F-RAD-011 | Trạng thái ô tổng hợp | Hiển thị / Ẩn – dưới ngưỡng. | UC-RAD-03, UC-RAD-05 |
| F-ERR-005 | Trạng thái giả thuyết | Khả thi / Bị loại / Chưa đủ dữ liệu. | UC-ERR-01 |
| F-RCN-008 | Trạng thái kết quả | Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. | UC-SUP-09, UC-RCN-01, UC-RCN-02 |
| F-KNW-006 | Trạng thái quy tắc | Đã duyệt / Chờ duyệt / Chưa có quy tắc / Mới / Sửa. | UC-KNW-03 |
| F-KNW-010 | Trạng thái phiên bản | Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. | UC-KNW-04, UC-KNW-05 |
| F-AIS-003 | Trạng thái mô hình | Đang dùng / Chờ đánh giá / Đã gỡ. | UC-AIS-02 |
| F-ADM-002 | Trạng thái tài khoản | Hoạt động / Khóa / Chờ xác minh. | UC-ADM-01, UC-ADM-02 |
| F-ADM-005 | Trạng thái xác minh | Chờ xác minh / Đã xác minh / Từ chối / Thu hồi. | UC-ADM-03 |
| F-AUT-018 | Trạng thái xác minh tư cách chuyên viên | Chưa nộp / Chờ xác minh / Cần bổ sung / Đã xác minh / Từ chối / Hết hạn; chỉ Admin được chuyển sang Đã xác minh hoặc Từ chối. | UC-AUT-05 |
| F-DSH-007 | Trạng thái kết nối | Trực tuyến / Ngoại tuyến / Hạn chế; do Local Core xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến. | UC-DSH-03 |
| F-DSH-010 | Nhãn trạng thái dữ liệu | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0 (logic ba giá trị). | UC-DSH-03 |

### AUT – Tài khoản, Onboarding & Bối cảnh việc làm

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-AUT-01 | Chưa có | Đã tạo | Người lao động | Cài đặt ứng dụng/truy cập web; chưa có hồ sơ. |
| UC-AUT-02 | Chưa xác thực | Đã xác thực | AI Studio, Admin hệ thống, Case Manager, Chuyên viên, Knowledge Editor, Knowledge Publisher, Knowledge Reviewer, Legal Expert, Người lao động, Người thân, Security & Audit | Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03). |
| UC-AUT-02 | Đã xác thực | Hết hạn | AI Studio, Admin hệ thống, Case Manager, Chuyên viên, Knowledge Editor, Knowledge Publisher, Knowledge Reviewer, Legal Expert, Người lao động, Người thân, Security & Audit | Điều kiện của bước trước hoàn tất |
| UC-AUT-03 | Hiệu lực | Đóng khoảng hiệu lực | Người lao động | Hồ sơ đã tạo (UC-AUT-01). |
| UC-AUT-04 | Đã lưu | Có hiệu lực | Admin hệ thống, Case Manager, Chuyên viên, Legal Expert, Người lao động, Người thân | Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02). |
| UC-AUT-05 | Chưa nộp | Chờ xác minh | Admin hệ thống, Case Manager, Chuyên viên, Legal Expert | Đã đăng ký tài khoản (UC-AUT-02). |
| UC-AUT-05 | Chờ xác minh | Cần bổ sung | Admin hệ thống, Case Manager, Chuyên viên, Legal Expert | Điều kiện của bước trước hoàn tất |
| UC-AUT-05 | Chờ xác minh | Đã xác minh | Admin hệ thống, Case Manager, Chuyên viên, Legal Expert | Điều kiện của bước trước hoàn tất |
| UC-AUT-05 | Chờ xác minh | Từ chối | Admin hệ thống, Case Manager, Chuyên viên, Legal Expert | Điều kiện của bước trước hoàn tất |
| UC-AUT-05 | Cần bổ sung | Hết hạn | Admin hệ thống, Case Manager, Chuyên viên, Legal Expert | Điều kiện của bước trước hoàn tất |
| UC-AUT-05 | Đã xác minh | Hết hạn | Admin hệ thống, Case Manager, Chuyên viên, Legal Expert | Điều kiện của bước trước hoàn tất |
| UC-AUT-05 | Từ chối | Hết hạn | Admin hệ thống, Case Manager, Chuyên viên, Legal Expert | Điều kiện của bước trước hoàn tất |

**UC-AUT-01** – Onboarding & thiết lập hồ sơ ban đầu

```mermaid
stateDiagram-v2
  state "Đã tạo" as s1
  state "Chưa có" as s0
  %% UC-AUT-01
  s0 --> s1
  [*] --> s0
```

**UC-AUT-02** – Đăng ký, đăng nhập & quản lý phiên theo role

```mermaid
stateDiagram-v2
  state "Hết hạn" as s2
  state "Đã xác thực" as s1
  state "Chưa xác thực" as s0
  %% UC-AUT-02
  s0 --> s1
  s1 --> s2
  [*] --> s0
```

**UC-AUT-03** – Quản lý bối cảnh việc làm (EmploymentContext) theo thời gian

```mermaid
stateDiagram-v2
  state "Đóng khoảng hiệu lực" as s1
  state "Hiệu lực" as s0
  %% UC-AUT-03
  s0 --> s1
  [*] --> s0
```

**UC-AUT-04** – Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)

```mermaid
stateDiagram-v2
  state "Có hiệu lực" as s1
  state "Đã lưu" as s0
  %% UC-AUT-04
  s0 --> s1
  [*] --> s0
```

**UC-AUT-05** – Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái

```mermaid
stateDiagram-v2
  state "Hết hạn" as s5
  state "Từ chối" as s4
  state "Đã xác minh" as s3
  state "Cần bổ sung" as s2
  state "Chờ xác minh" as s1
  state "Chưa nộp" as s0
  %% UC-AUT-05
  s0 --> s1
  s1 --> s2
  s1 --> s3
  s1 --> s4
  s2 --> s5
  s3 --> s5
  s4 --> s5
  [*] --> s0
```

### DSH – Tổng quan, Thông báo & Hành trình

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-DSH-02 | Mới | Đã đọc | AI Studio, Admin hệ thống, Case Manager, Chuyên viên, Knowledge Editor, Knowledge Publisher, Knowledge Reviewer, Legal Expert, Người lao động, Người thân, Security & Audit | Sự kiện kích hoạt thuộc phạm vi quyền của người nhận. |
| UC-DSH-02 | Đã đọc | Đã xử lý | AI Studio, Admin hệ thống, Case Manager, Chuyên viên, Knowledge Editor, Knowledge Publisher, Knowledge Reviewer, Legal Expert, Người lao động, Người thân, Security & Audit | Điều kiện của bước trước hoàn tất |
| UC-DSH-02 | Đã đọc | Đã bỏ qua | AI Studio, Admin hệ thống, Case Manager, Chuyên viên, Knowledge Editor, Knowledge Publisher, Knowledge Reviewer, Legal Expert, Người lao động, Người thân, Security & Audit | Điều kiện của bước trước hoàn tất |

**UC-DSH-02** – Nhận & xử lý thông báo, cảnh báo có lý do

```mermaid
stateDiagram-v2
  state "Đã bỏ qua" as s3
  state "Đã xử lý" as s2
  state "Đã đọc" as s1
  state "Mới" as s0
  %% UC-DSH-02
  s0 --> s1
  s1 --> s2
  s1 --> s3
  [*] --> s0
```

### CON – Contract DNA

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-CON-01 | Chưa trích | Đã trích (chờ xác nhận) | Người lao động | Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết. |
| UC-CON-02 | Cần bạn xác nhận | Đã xác nhận (hoặc sửa) | Người lao động | Hợp đồng đã trích (UC-CON-01). |
| UC-CON-04 | Dự thảo | Đã so sánh | Người lao động | Có dự thảo hợp đồng/lời đề nghị. |

**UC-CON-01** – Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị

```mermaid
stateDiagram-v2
  state "Đã trích (chờ xác nhận)" as s1
  state "Chưa trích" as s0
  %% UC-CON-01
  s0 --> s1
  [*] --> s0
```

**UC-CON-02** – Xác nhận/sửa trường điều khoản và đối chiếu bản gốc

```mermaid
stateDiagram-v2
  state "Đã xác nhận (hoặc sửa)" as s1
  state "Cần bạn xác nhận" as s0
  %% UC-CON-02
  s0 --> s1
  [*] --> s0
```

**UC-CON-04** – So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng)

```mermaid
stateDiagram-v2
  state "Đã so sánh" as s1
  state "Dự thảo" as s0
  %% UC-CON-04
  s0 --> s1
  [*] --> s0
```

### LOG – Work Log

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-LOG-01 | Tự khai | Đã xác nhận | Người lao động | Có hồ sơ và kỳ lương xác định. |
| UC-LOG-01 | Đã xác nhận | Được bên độc lập xác nhận | Người lao động | Điều kiện của bước trước hoàn tất |
| UC-LOG-02 | Chưa có bằng chứng | Có bằng chứng | Người lao động | Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp. |
| UC-LOG-03 | Kỳ mở | Kỳ đã chốt (theo kỳ lương) | Người lao động | Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm. |
| UC-LOG-04 | Đã khóa | Cần tính lại | Người lao động | Kỳ đã khóa. |

**UC-LOG-01** – Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)

```mermaid
stateDiagram-v2
  state "Được bên độc lập xác nhận" as s2
  state "Đã xác nhận" as s1
  state "Tự khai" as s0
  %% UC-LOG-01
  s0 --> s1
  s1 --> s2
  [*] --> s0
```

**UC-LOG-02** – Đính kèm bằng chứng cho sự kiện giờ làm

```mermaid
stateDiagram-v2
  state "Có bằng chứng" as s1
  state "Chưa có bằng chứng" as s0
  %% UC-LOG-02
  s0 --> s1
  [*] --> s0
```

**UC-LOG-03** – Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo

```mermaid
stateDiagram-v2
  state "Kỳ đã chốt (theo kỳ lương)" as s1
  state "Kỳ mở" as s0
  %% UC-LOG-03
  s0 --> s1
  [*] --> s0
```

**UC-LOG-04** – Hiệu chỉnh sự kiện sau khi khóa kỳ

```mermaid
stateDiagram-v2
  state "Cần tính lại" as s1
  state "Đã khóa" as s0
  %% UC-LOG-04
  s0 --> s1
  [*] --> s0
```

### PAY – PayGuard AI

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-PAY-03 | Nháp | Đã sao chép/Đã gửi | Người lao động | Có hạng mục 'Lệch cần làm rõ'. |
| UC-PAY-04 | Đã khóa | Cần tính lại | Người lao động | Có kết quả đối chiếu. |
| UC-PAY-04 | Cần tính lại | Đã tính lại | Người lao động | Điều kiện của bước trước hoàn tất |

**UC-PAY-03** – Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu

```mermaid
stateDiagram-v2
  state "Đã sao chép/Đã gửi" as s1
  state "Nháp" as s0
  %% UC-PAY-03
  s0 --> s1
  [*] --> s0
```

**UC-PAY-04** – Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi

```mermaid
stateDiagram-v2
  state "Đã tính lại" as s2
  state "Cần tính lại" as s1
  state "Đã khóa" as s0
  %% UC-PAY-04
  s0 --> s1
  s1 --> s2
  [*] --> s0
```

### EVI – Evidence Vault & Case Pack

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-EVI-03 | Soạn | Đã xuất | Người lao động | Có nhận định hoặc chứng cứ cần đóng gói. |
| UC-EVI-04 | Gốc | Có đính chính | Người lao động | Có mục chứng cứ cần đính chính. |

**UC-EVI-03** – Lập và xuất Case Pack (gói chứng cứ có chọn lọc)

```mermaid
stateDiagram-v2
  state "Đã xuất" as s1
  state "Soạn" as s0
  %% UC-EVI-03
  s0 --> s1
  [*] --> s0
```

**UC-EVI-04** – Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ)

```mermaid
stateDiagram-v2
  state "Có đính chính" as s1
  state "Gốc" as s0
  %% UC-EVI-04
  s0 --> s1
  [*] --> s0
```

### SHR – Chia sẻ & Đồng ý (Consent)

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-SHR-02 | Đang chia sẻ | Hết hạn | Chuyên viên, Người lao động | Có ít nhất một grant đang hoạt động hoặc đã hết hạn. |
| UC-SHR-02 | Đang chia sẻ | Đã thu hồi | Chuyên viên, Người lao động | Có ít nhất một grant đang hoạt động hoặc đã hết hạn. |

**UC-SHR-02** – Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra

```mermaid
stateDiagram-v2
  state "Đã thu hồi" as s2
  state "Hết hạn" as s1
  state "Đang chia sẻ" as s0
  %% UC-SHR-02
  s0 --> s1
  s0 --> s2
  [*] --> s0
```

### LEG – Legal Compass

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-LEG-02 | Cũ | Mới | Người lao động | Có kết nối mạng. |

**UC-LEG-02** – Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ

```mermaid
stateDiagram-v2
  state "Mới" as s1
  state "Cũ" as s0
  %% UC-LEG-02
  s0 --> s1
  [*] --> s0
```

### AGT – Rights Agent

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-AGT-02 | Nháp | Đã gửi | Người lao động | Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi. |

**UC-AGT-02** – Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động

```mermaid
stateDiagram-v2
  state "Đã gửi" as s1
  state "Nháp" as s0
  %% UC-AGT-02
  s0 --> s1
  [*] --> s0
```

### SUP – Support Center & Support Workspace

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-SUP-02 | Chờ người dùng | Đã phản hồi | Chuyên viên, Người lao động | Ca đang mở; user nhận được yêu cầu bổ sung hoặc giải thích. |
| UC-SUP-03 | Mới | Đang xem | Case Manager, Chuyên viên | Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ. |
| UC-SUP-04 | Đang xem | Đang xử lý | Case Manager, Chuyên viên | Quản lý ca có quyền trong tổ chức; ca đang mở. |
| UC-SUP-07 | Đang xử lý | Chờ người dùng | Case Manager, Chuyên viên | Chuyên viên đã rà soát; ca đang Đang xử lý. |
| UC-SUP-11 | Đang xử lý | Đã chuyển | Case Manager, Chuyên viên, Legal Expert | Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép. |
| UC-SUP-11 | Đã chuyển | Có ý kiến | Case Manager, Chuyên viên, Legal Expert | Điều kiện của bước trước hoàn tất |
| UC-SUP-12 | Đã xong | Đã đóng | Case Manager, Chuyên viên | Ca đã xử lý và phản hồi user; checklist đóng ca đạt. |

**UC-SUP-02** – Theo dõi ca và trả lời yêu cầu bổ sung/giải thích

```mermaid
stateDiagram-v2
  state "Đã phản hồi" as s1
  state "Chờ người dùng" as s0
  %% UC-SUP-02
  s0 --> s1
  [*] --> s0
```

**UC-SUP-03** – Tiếp nhận ca và phân loại hàng đợi

```mermaid
stateDiagram-v2
  state "Đang xem" as s1
  state "Mới" as s0
  %% UC-SUP-03
  s0 --> s1
  [*] --> s0
```

**UC-SUP-04** – Phân công, đặt ưu tiên và chuyển ca

```mermaid
stateDiagram-v2
  state "Đang xử lý" as s1
  state "Đang xem" as s0
  %% UC-SUP-04
  s0 --> s1
  [*] --> s0
```

**UC-SUP-07** – Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng

```mermaid
stateDiagram-v2
  state "Chờ người dùng" as s1
  state "Đang xử lý" as s0
  %% UC-SUP-07
  s0 --> s1
  [*] --> s0
```

**UC-SUP-11** – Chuyển ca cho chuyên gia pháp lý và nhận ý kiến

```mermaid
stateDiagram-v2
  state "Có ý kiến" as s2
  state "Đã chuyển" as s1
  state "Đang xử lý" as s0
  %% UC-SUP-11
  s0 --> s1
  s1 --> s2
  [*] --> s0
```

**UC-SUP-12** – Đóng/mở lại ca và báo cáo ca

```mermaid
stateDiagram-v2
  state "Đã đóng" as s1
  state "Đã xong" as s0
  %% UC-SUP-12
  s0 --> s1
  [*] --> s0
```

### DBT – Debt & Family

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-DBT-05 | Đang chia sẻ | Đã thu hồi | Người lao động, Người thân | Đã có grant người thân. |

**UC-DBT-05** – Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập

```mermaid
stateDiagram-v2
  state "Đã thu hồi" as s1
  state "Đang chia sẻ" as s0
  %% UC-DBT-05
  s0 --> s1
  [*] --> s0
```

### RAD – Wage Radar

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-RAD-01 | Tắt | Bật; Bật | Người lao động | Đã có kết quả đối chiếu hợp lệ. |
| UC-RAD-01 | Bật; Bật | Đã thu hồi | Người lao động | Điều kiện của bước trước hoàn tất |
| UC-RAD-04 | Nháp | Hiệu lực | AI Studio, Admin hệ thống, Security & Audit | Được cấp quyền. |

**UC-RAD-01** – Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý)

```mermaid
stateDiagram-v2
  state "Đã thu hồi" as s2
  state "Bật; Bật" as s1
  state "Tắt" as s0
  %% UC-RAD-01
  s0 --> s1
  s1 --> s2
  [*] --> s0
```

**UC-RAD-04** – Quản trị chính sách Wage Radar

```mermaid
stateDiagram-v2
  state "Hiệu lực" as s1
  state "Nháp" as s0
  %% UC-RAD-04
  s0 --> s1
  [*] --> s0
```

### SEC – Bảo mật & Quyền riêng tư (User)

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-SEC-02 | Chưa lưu | Đã ghi | Người lao động | Đã thiết lập khóa. |

**UC-SEC-02** – Tạo, lưu và kiểm tra cụm khôi phục

```mermaid
stateDiagram-v2
  state "Đã ghi" as s1
  state "Chưa lưu" as s0
  %% UC-SEC-02
  s0 --> s1
  [*] --> s0
```

### KNW – Knowledge Admin & Law Pack Studio

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-KNW-04 | Chờ duyệt | Đã duyệt | Knowledge Editor, Knowledge Publisher, Knowledge Reviewer | Đã gửi duyệt. |
| UC-KNW-05 | Đã duyệt | Đang áp dụng | Knowledge Publisher | Đủ duyệt. |

**UC-KNW-04** – Rà soát và phê duyệt/trả lại (hai người duyệt)

```mermaid
stateDiagram-v2
  state "Đã duyệt" as s1
  state "Chờ duyệt" as s0
  %% UC-KNW-04
  s0 --> s1
  [*] --> s0
```

**UC-KNW-05** – Ký và phát hành Law Pack

```mermaid
stateDiagram-v2
  state "Đang áp dụng" as s1
  state "Đã duyệt" as s0
  %% UC-KNW-05
  s0 --> s1
  [*] --> s0
```

### AIS – Intelligence Studio – Giám sát AI

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-AIS-02 | Chờ đánh giá | Đang dùng | AI Studio | Quyền. |

**UC-AIS-02** – Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ

```mermaid
stateDiagram-v2
  state "Đang dùng" as s1
  state "Chờ đánh giá" as s0
  %% UC-AIS-02
  s0 --> s1
  [*] --> s0
```

### ADM – Quản trị hệ thống & Tổ chức

| UC | Từ | Đến | Actor | Điều kiện |
|---|---|---|---|---|
| UC-ADM-03 | Chờ xác minh | Đã xác minh | Admin hệ thống, Case Manager, Chuyên viên, Legal Expert | Hồ sơ. |

**UC-ADM-03** – Đăng ký tổ chức và xác minh chuyên viên

```mermaid
stateDiagram-v2
  state "Đã xác minh" as s1
  state "Chờ xác minh" as s0
  %% UC-ADM-03
  s0 --> s1
  [*] --> s0
```

## 14. Data Dictionary và Data Requirements

Mô hình **logic** dựa trên nghiệp vụ; không khẳng định kiểu cơ sở dữ liệu. "Độ dài" chỉ có khi quy tắc trường nêu; `—` = CẦN XÁC NHẬN. **Khóa chính/khóa ngoại và quan hệ 1-1/1-n/n-n chưa được BRD xác định**: các trường kiểu UUID/Hash được liệt kê là *ứng viên định danh/khóa tham chiếu* `[ĐX]`, cần SA/Architect xác nhận. **Trường hệ thống** (thời gian tạo, người tạo, thời gian cập nhật): BRD không nêu – CẦN XÁC NHẬN, trừ các thực thể bất biến có mã băm (Evidence Log) và nhật ký.

### AUT – Tài khoản, Onboarding & Bối cảnh việc làm

**Thực thể:** WorkerProfile / EmploymentContext (vùng lưu: Z0 cục bộ; không tự đồng bộ lên đám mây)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Tên hiển thị | F-AUT-001 | Text | 1–100 | Có | Không nêu | — | display_name / TB | 1–100 ký tự; không bắt buộc là tên thật. |
| Ngôn ngữ giao diện | F-AUT-002 | Dropdown | — | Có | Không nêu | — | ui_language / Thấp | Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack). |
| Quốc gia xuất phát | F-AUT-003 | Dropdown | — | Không | Không nêu | — | origin_country / TB | Thuộc danh mục quốc gia (Global master data). User được phép bỏ qua. |
| Quốc gia nơi làm việc | F-AUT-004 | Dropdown | — | Có | Không nêu | — | work_country / TB | Thuộc danh mục quốc gia; quyết định Law Pack áp dụng. |
| Vùng/tỉnh/bang nơi làm việc | F-AUT-005 | Dropdown | — | Không | Không nêu | — | work_region / TB | Thuộc danh mục vùng của quốc gia đã chọn. |
| Ngành/nhóm việc làm | F-AUT-006 | Dropdown | — | Không | Không nêu | — | industry / TB | Thuộc danh mục ngành (Industry Pack). |
| Tình trạng lưu trú/giấy phép lao động | F-AUT-007 | Dropdown | — | Không | Không nêu | — | residence_status / Cao | Thuộc danh mục tư cách của quốc gia; không bắt buộc, user có quyền bỏ qua. |
| Hạn hiệu lực giấy phép | F-AUT-008 | Date | — | Không | Không nêu | — | residence_valid_to / Cao | Định dạng ngày ISO; không nhỏ hơn ngày bắt đầu hiệu lực (nếu có). |
| Đơn vị tiền quê nhà | F-AUT-009 | Dropdown | — | Không | Không nêu | — | currency_home / Thấp | Mã ISO 4217. |
| Đơn vị tiền nơi làm việc | F-AUT-010 | Dropdown | — | Có | Không nêu | — | currency_work / Thấp | Mã ISO 4217. |
| Ngày hiệu lực bối cảnh | F-AUT-011 | Date | — | Có | Không nêu | — | context_effective_from / TB | Không được trùng khoảng với bản ghi bối cảnh khác của cùng người; lưu lịch sử, không ghi đè. |
| Giai đoạn hành trình | F-AUT-012 | Dropdown | — | Có | Không nêu | — | journey_stage / Thấp | Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |
| Phương thức xác thực | F-AUT-013 | Dropdown | — | Có | Không nêu | — | auth_method / Cao | Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). |
| Mã tổ chức của tài khoản | F-AUT-014 | UUID | — | Không | Không nêu | — | org_id / TB | Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh. |
| Ngôn ngữ nơi làm việc | F-AUT-015 | Dropdown | — | Không | Không nêu | — | workplace_language / Thấp | Mã BCP-47 thuộc Language Pack; dùng soạn bản nháp song ngữ; user được bỏ qua. |
| Múi giờ | F-AUT-016 | Dropdown | — | Có | Không nêu | theo thiết bị | timezone / Thấp | Thuộc danh mục múi giờ IANA; ảnh hưởng ca qua nửa đêm và kỳ lương; mặc định theo thiết bị. |
| Kênh nhận thông báo | F-AUT-017 | Dropdown | — | Không | Không nêu | Trong ứng dụng | notification_channel / TB | Trong ứng dụng / Đẩy / Email; Email chỉ khả dụng khi có tài khoản; mặc định Trong ứng dụng; nội dung thông báo luôn trung tính. |

- Ứng viên định danh/tham chiếu `[ĐX]`: F-AUT-014

**Thực thể:** SpecialistProfile (vùng lưu: Z2 máy chủ khu vực)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Trạng thái xác minh tư cách chuyên viên | F-AUT-018 | Dropdown | — | Có | Không nêu | — | specialist_verification_state / TB | Chưa nộp / Chờ xác minh / Cần bổ sung / Đã xác minh / Từ chối / Hết hạn; chỉ Admin được chuyển sang Đã xác minh hoặc Từ chối. |
| Ghi chú xác minh | F-AUT-019 | Text | ≤ 500 | Không | Không nêu | — | verification_note / TB | Bắt buộc khi trạng thái là Cần bổ sung hoặc Từ chối; tối đa 500 ký tự; không chứa dữ liệu hồ sơ ca. |
| Tổ chức đề nghị liên kết | F-AUT-020 | UUID | — | Có | Không nêu | — | applicant_org_id / TB | Phải trỏ tới tổ chức đã đăng ký (F-ADM-003) hoặc kèm yêu cầu đăng ký tổ chức mới. |

- Ứng viên định danh/tham chiếu `[ĐX]`: F-AUT-020

### DSH – Tổng quan, Thông báo & Hành trình

**Thực thể:** Notification / TodoItem (vùng lưu: Z0 (cục bộ); thông báo đẩy dùng nội dung trung tính)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Loại thông báo | F-DSH-001 | Dropdown | — | Có | Không nêu | — | notif_type / Thấp | Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống. |
| Lý do hiển thị | F-DSH-002 | Text | — | Có | Không nêu | — | notif_reason / TB | Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội. |
| Trạng thái thông báo | F-DSH-003 | Dropdown | — | Có | Không nêu | — | notif_status / Thấp | Mới / Đã đọc / Đã xử lý / Đã bỏ qua. |
| Tên việc cần làm | F-DSH-004 | Text | ≤ 200 | Có | Không nêu | — | todo_title / TB | Tối đa 200 ký tự; sinh từ kết quả kiểm tra hoặc do user thêm. |
| Hạn việc | F-DSH-005 | Date | — | Không | Không nêu | — | todo_due / Thấp | Không nhỏ hơn ngày tạo. |
| Tiến độ hồ sơ | F-DSH-006 | Text | — | Không | Không nêu | — | profile_progress / Thấp | Dạng x/y mục; chỉ đọc, hệ thống tính. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

**Thực thể:** SyncState (vùng lưu: Z0 cục bộ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Trạng thái kết nối | F-DSH-007 | Dropdown | — | Có | Không nêu | — | connectivity_state / Thấp | Trực tuyến / Ngoại tuyến / Hạn chế; do Local Core xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến. |
| Thời điểm đồng bộ gần nhất | F-DSH-008 | DateTime | — | Không | Không nêu | — | last_sync_at / Thấp | ISO 8601 UTC; để trống nếu chưa từng đồng bộ. |
| Số thao tác chờ đồng bộ | F-DSH-009 | Number | — | Có | Không nêu | — | pending_sync_count / Thấp | Số nguyên ≥ 0. |
| Nhãn trạng thái dữ liệu | F-DSH-010 | Dropdown | — | Có | Không nêu | — | data_state_badge / Thấp | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0 (logic ba giá trị). |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### CON – Contract DNA

**Thực thể:** Contract / ContractVersion / ContractClause (vùng lưu: Z0 cục bộ; bản gốc giữ nguyên, trích xuất tách riêng)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Mã hợp đồng | F-CON-001 | UUID | — | Có | Có | — | contract_id / Thấp | Hệ thống sinh, duy nhất, bất biến. |
| Tệp hợp đồng (ảnh/PDF) | F-CON-002 | File | — | Có | Không nêu | — | contract_file / Cao | PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên. |
| Số phiên bản hợp đồng/phụ lục | F-CON-003 | Integer | — | Có | Không nêu | — | contract_version_no / TB | Tăng dần theo từng hợp đồng; không ghi đè bản cũ. |
| Bên ký (bên sử dụng lao động) | F-CON-004 | Text | — | Có | Không nêu | — | contract_party / Cao | Trích xuất có nguồn; user xác nhận. |
| Thời hạn hợp đồng | F-CON-005 | Text | — | Có | Không nêu | — | contract_term / TB | Có đơn vị (tháng/năm) hoặc ngày bắt đầu–kết thúc; user xác nhận. |
| Đơn vị lương và mức lương | F-CON-006 | Decimal | — | Có | Không nêu | — | contract_wage_unit / Cao | Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |
| Điều khoản tăng ca (giờ tối đa, hệ số) | F-CON-007 | Text | — | Không | Không nêu | — | contract_overtime_rule / TB | Trích xuất có nguồn; hệ số là số thập phân > 0. |
| Kỳ chốt công & ngày trả lương | F-CON-008 | Text | — | Có | Không nêu | — | contract_pay_cycle / TB | Chốt ngày (1–31) và ngày trả; kỳ lương dùng khoảng nửa mở. |
| Điều khoản khấu trừ | F-CON-009 | Text | — | Không | Không nêu | — | contract_deduction / TB | Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền. |
| Điều khoản nghỉ phép | F-CON-010 | Text | — | Không | Không nêu | — | contract_leave / Thấp | Số ngày/năm. |
| Điều khoản chấm dứt/thông báo trước | F-CON-011 | Text | — | Không | Không nêu | — | contract_termination / TB | Số ngày báo trước. |
| Điều khoản phí/giữ giấy tờ | F-CON-012 | Text | — | Không | Không nêu | — | contract_fee_clause / Cao | Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát. |
| Nguồn điều khoản (trang, dòng) | F-CON-013 | Text | — | Có | Không nêu | — | clause_source_ref / Thấp | Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. |
| Trạng thái xác nhận điều khoản | F-CON-014 | Dropdown | — | Có | Không nêu | — | clause_confirm_status / Thấp | Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính. |
| Loại thay đổi giữa hai phiên bản | F-CON-015 | Dropdown | — | Có | Không nêu | — | clause_diff_type / Thấp | Thêm / Bỏ / Thay đổi / Chưa ghép được. |
| Bản dịch song ngữ | F-CON-016 | Text | — | Không | Không nêu | — | contract_translation / TB | Chỉ hỗ trợ; luôn hiển thị đoạn gốc; bản dịch chưa được chuyên gia xác nhận phải gắn nhãn. |

- Ứng viên định danh/tham chiếu `[ĐX]`: F-CON-001

### LOG – Work Log

**Thực thể:** WorkEvent / WorkPeriodSnapshot (vùng lưu: Z0 cục bộ; ghi ngoại tuyến)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Mã sự kiện làm việc | F-LOG-001 | UUID | — | Có | Có | — | event_id / Thấp | Hệ thống sinh; duy nhất. |
| Loại sự kiện | F-LOG-002 | Dropdown | — | Có | Không nêu | — | event_type / Thấp | Ca làm / Giờ nghỉ / Làm thêm / Nghỉ phép / Sự kiện khác. |
| Thời điểm bắt đầu | F-LOG-003 | DateTime | — | Có | Không nêu | — | event_start / TB | ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm. |
| Thời điểm kết thúc | F-LOG-004 | DateTime | — | Có | Không nêu | — | event_end / TB | Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý. |
| Múi giờ IANA | F-LOG-005 | Text | — | Có | Không nêu | — | event_timezone / Thấp | Giá trị IANA hợp lệ (vd Asia/Tokyo). |
| Thời lượng (giờ) | F-LOG-006 | Decimal | — | Không | Không nêu | — | event_duration / Thấp | Hệ thống tính; chỉ đọc. |
| Mức nguồn | F-LOG-007 | Dropdown | — | Có | Không nêu | — | event_source_level / TB | Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |
| Bằng chứng đính kèm (ảnh bảng chấm công/tin nhắn) | F-LOG-008 | File | — | Không | Không nêu | — | event_attachment / Cao | Ảnh/văn bản; liên kết tới Evidence Vault. |
| Ghi chú sự kiện | F-LOG-009 | Text | ≤ 500 | Không | Không nêu | — | event_note / TB | Tối đa 500 ký tự. |
| Ngày bắt đầu kỳ lương | F-LOG-010 | Date | — | Có | Không nêu | — | period_start / Thấp | Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| Ngày kết thúc kỳ lương | F-LOG-011 | Date | — | Có | Không nêu | — | period_end / Thấp | Lớn hơn ngày bắt đầu. |
| Trạng thái khóa kỳ | F-LOG-012 | Dropdown | — | Có | Không nêu | — | period_lock_status / Thấp | Mở / Đã khóa (snapshot) / Cần tính lại. |
| Lý do hiệu chỉnh | F-LOG-013 | Text | — | Có | Không nêu | — | correction_reason / TB | Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ. |

- Ứng viên định danh/tham chiếu `[ĐX]`: F-LOG-001

### PAY – PayGuard AI

**Thực thể:** Payslip / PaymentReceived / ReconcileRun / Finding (vùng lưu: Z0 cục bộ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Ảnh/PDF phiếu lương | F-PAY-001 | File | — | Có | Không nêu | — | payslip_file / Cao | JPG/PNG/PDF; xử lý trên máy. |
| Kỳ lương của phiếu | F-PAY-002 | Text | — | Có | Không nêu | — | payslip_period / Thấp | Khoảng nửa mở, ví dụ 21/10 → 20/11. |
| Lương cơ bản | F-PAY-003 | Decimal | — | Có | Không nêu | — | payslip_base_pay / Cao | Số thập phân chính xác ≥ 0; có đơn vị tiền. |
| Tiền làm thêm | F-PAY-004 | Decimal | — | Không | Không nêu | — | payslip_overtime_pay / Cao | ≥ 0. |
| Phụ cấp | F-PAY-005 | Decimal | — | Không | Không nêu | — | payslip_allowance / Cao | ≥ 0. |
| Thưởng | F-PAY-006 | Decimal | — | Không | Không nêu | — | payslip_bonus / Cao | ≥ 0. |
| Thuế và bảo hiểm | F-PAY-007 | Decimal | — | Không | Không nêu | — | payslip_tax_insurance / Cao | ≥ 0. |
| Khoản khấu trừ | F-PAY-008 | Decimal | — | Không | Không nêu | — | payslip_deduction / Cao | ≥ 0; ghi rõ loại khấu trừ. |
| Tổng lương gộp | F-PAY-009 | Decimal | — | Có | Không nêu | — | payslip_gross / Cao | Kiểm khép kín số học: gộp − khấu trừ = thực nhận ghi trên phiếu. |
| Thực nhận ghi trên phiếu | F-PAY-010 | Decimal | — | Có | Không nêu | — | payslip_net_stated / Cao | Số thập phân chính xác. |
| Số tiền thực nhận (đã nhận) | F-PAY-011 | Decimal | — | Không | Không nêu | — | payment_received_amount / Cao | Hỗ trợ nhiều khoản thanh toán trong một kỳ; khoản chưa nhận không được coi là 0. |
| Ngày thanh toán | F-PAY-012 | Date | — | Có | Không nêu | — | payment_date / TB | Ngày hợp lệ. |
| Trạng thái hạng mục đối chiếu | F-PAY-013 | Dropdown | — | Có | Không nêu | — | reconcile_item_status / Thấp | Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| Chênh lệch quan sát | F-PAY-014 | Decimal | — | Không | Không nêu | — | reconcile_diff / Cao | Hệ thống tính từ hai nguồn trên cùng cơ sở; không tự kết luận vi phạm. |
| Giả thuyết nguyên nhân | F-PAY-015 | Text | — | Không | Không nêu | — | reconcile_hypothesis / TB | Chọn từ danh mục giả thuyết đã kiểm duyệt (kỳ chốt, ca qua ngày, hoàn ứng, nhiều đợt, lỗi nhận dạng...). |
| Mã băm lần chạy đối chiếu | F-PAY-016 | Hash | — | Có | Không nêu | — | reconcile_run_hash / Thấp | Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. |
| Nội dung câu hỏi nháp | F-PAY-017 | Text | — | Không | Không nêu | — | draft_question / TB | Sinh từ mẫu đã duyệt, không buộc tội; user xem và sửa trước khi gửi. |

- Ứng viên định danh/tham chiếu `[ĐX]`: F-PAY-016

### GRD – GuardProof – Kiểm chứng nhận định

**Thực thể:** Assertion / TraceBundle (vùng lưu: Z0 cục bộ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Mã nhận định | F-GRD-001 | UUID | — | Có | Có | — | assertion_id / Thấp | Duy nhất. |
| Trạng thái nhận định | F-GRD-002 | Dropdown | — | Có | Không nêu | — | assertion_status / Thấp | Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| Tham chiếu chứng cứ | F-GRD-003 | Text | — | Có | Không nêu | — | assertion_evidence_refs / Thấp | Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ. |
| Quy tắc và phiên bản được dẫn | F-GRD-004 | Text | — | Không | Không nêu | — | assertion_rule_ref / Thấp | Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi. |
| Mã băm dấu vết phép tính | F-GRD-005 | Hash | — | Có | Không nêu | — | assertion_trace_hash / Thấp | Chạy lại từ snapshot phải ra cùng mã băm. |
| Dữ liệu thiếu và giới hạn | F-GRD-006 | Text | — | Có | Không nêu | — | assertion_missing_data / Thấp | Bắt buộc nêu trong câu hiển thị. |

- Ứng viên định danh/tham chiếu `[ĐX]`: F-GRD-001, F-GRD-005

### EVI – Evidence Vault & Case Pack

**Thực thể:** EvidenceItem / EvidenceLogCheckpoint / CasePack (vùng lưu: Z0 cục bộ và vault; bản xuất tách khỏi bản gốc)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Mã mục chứng cứ | F-EVI-001 | UUID | — | Có | Có | — | evidence_id / Thấp | Duy nhất. |
| Loại chứng cứ | F-EVI-002 | Dropdown | — | Có | Không nêu | — | evidence_type / Thấp | Hợp đồng / Phiếu lương / Bảng chấm công / Tin nhắn / Biên lai / Khác. |
| Tệp chứng cứ | F-EVI-003 | File | — | Có | Không nêu | — | evidence_file / Cao | Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. |
| Ngày của chứng cứ | F-EVI-004 | Date | — | Có | Không nêu | — | evidence_date / TB | Ngày hợp lệ. |
| Mã băm nội dung | F-EVI-005 | Hash | — | Có | Không nêu | — | evidence_hash / Thấp | Hệ thống sinh sau khi chuẩn hóa nội dung. |
| Vị trí trong chuỗi | F-EVI-006 | Integer | — | Có | Không nêu | — | evidence_chain_index / Thấp | Tăng dần; sửa một mục làm đứt chuỗi. |
| Chữ ký điểm kiểm | F-EVI-007 | Hash | — | Có | Không nêu | — | evidence_checkpoint_sig / Thấp | Ký bằng khóa ký thiết bị. |
| Dấu thời gian ngoài (tùy chọn) | F-EVI-008 | Boolean | — | Không | Không nêu | tắt | evidence_timestamp_ext / Thấp | Mặc định tắt; khi bật chỉ gửi mã băm. |
| Mục được đính chính | F-EVI-009 | UUID | — | Không | Không nêu | — | evidence_correction_of / Thấp | Bắt buộc với bản đính chính; bản đính chính là bản ghi mới. |
| Mã Case Pack | F-EVI-010 | UUID | — | Có | Có | — | casepack_id / Thấp | Duy nhất. |
| Mục được chọn vào gói | F-EVI-011 | Text | — | Có | Không nêu | — | casepack_selected_items / Cao | Chỉ gồm mục user bật; phần còn lại giữ kín bằng cam kết theo trường. |
| Cam kết mã băm theo trường | F-EVI-012 | Hash | — | Có | Không nêu | — | casepack_field_commit / Thấp | Bản che chỉ tiết lộ trường được chọn. |
| Ngôn ngữ Case Pack | F-EVI-013 | Dropdown | — | Có | Không nêu | — | casepack_language / Thấp | Ngôn ngữ user + ngôn ngữ nơi làm việc; bản dịch chưa xác nhận phải gắn nhãn. |

- Ứng viên định danh/tham chiếu `[ĐX]`: F-EVI-001, F-EVI-005, F-EVI-007, F-EVI-009, F-EVI-010, F-EVI-012

### SHR – Chia sẻ & Đồng ý (Consent)

**Thực thể:** Grant / ShareLogEntry (vùng lưu: Z2 (bản mã, grant); nhật ký Z1 cục bộ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Mã grant | F-SHR-001 | UUID | — | Có | Có | — | grant_id / Thấp | Duy nhất. |
| Người nhận (chuyên viên/tổ chức/người thân) | F-SHR-002 | Text | — | Có | Không nêu | — | grant_recipient / TB | Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh. |
| Mục đích chia sẻ | F-SHR-003 | Text | — | Có | Không nêu | — | grant_purpose / TB | Bắt buộc; hiển thị cho người nhận. |
| Hạn truy cập | F-SHR-004 | Date | — | Có | Không nêu | 14 ngày (đã chốt, xem DEC-15) | grant_expiry / Thấp | Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |
| Phạm vi chia sẻ (danh sách trường) | F-SHR-005 | Text | — | Có | Không nêu | — | grant_scope / Cao | Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. |
| Trạng thái grant | F-SHR-006 | Dropdown | — | Có | Không nêu | — | grant_status / Thấp | Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |
| Mã so khớp khóa người nhận | F-SHR-007 | Text | — | Có | Không nêu | — | grant_key_fingerprint / Thấp | Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ. |
| Kết quả gửi | F-SHR-008 | Dropdown | — | Có | Không nêu | — | sharelog_result / Thấp | Đã gửi / Đã thu hồi / Bạn đã hủy. |

- Ứng viên định danh/tham chiếu `[ĐX]`: F-SHR-001

### LEG – Legal Compass

**Thực thể:** LegalQuery / LawPackLocal (vùng lưu: Z0 (tra cứu cục bộ); Law Pack lưu đệm từ Z3)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Câu hỏi tra cứu | F-LEG-001 | Text | — | Có | Không nêu | — | legal_question / TB | Văn bản tự do; không gửi ra ngoài thiết bị. |
| Thời điểm phát sinh sự kiện | F-LEG-002 | Date | — | Không | Không nêu | — | legal_event_date / TB | Dùng để chọn phiên bản quy tắc theo hai trục thời gian. |
| Nhãn pháp lý | F-LEG-003 | Dropdown | — | Có | Không nêu | — | legal_result_label / Thấp | Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ. |
| Nguyên văn và nguồn chính thức | F-LEG-004 | Text | — | Có | Không nêu | — | legal_source_text / Thấp | Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực. |
| Phiên bản Law Pack đã cài | F-LEG-005 | Text | — | Có | Không nêu | — | lawpack_installed_version / Thấp | Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. |
| Trạng thái phạm vi gói | F-LEG-006 | Dropdown | — | Có | Không nêu | — | lawpack_coverage_status / Thấp | Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### AGT – Rights Agent

**Thực thể:** AgentSession / Draft (vùng lưu: Z0 cục bộ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Tin nhắn người dùng | F-AGT-001 | Text | — | Có | Không nêu | — | agent_message / TB | Chỉ truy cập dữ liệu đã cấp quyền; chống chèn lệnh từ tài liệu. |
| Chế độ trả lời | F-AGT-002 | Dropdown | — | Có | Không nêu | — | agent_answer_mode / Thấp | Bật: mô hình chỉ diễn đạt kết quả có cấu trúc; Từ chối khi thiếu nguồn; Chỉ dùng dữ liệu trên máy. |
| Mệnh đề đã kiểm | F-AGT-003 | Text | — | Có | Không nêu | — | agent_proposition / Thấp | Mỗi mệnh đề có trạng thái Đã kiểm hoặc Từ chối kết luận và liên kết căn cứ. |
| Xác nhận hành động (gửi/chia sẻ/xóa) | F-AGT-004 | Boolean | — | Có | Không nêu | — | agent_action_confirm / Thấp | Mỗi hành động cần thao tác xác nhận riêng. |
| Dấu hiệu ép buộc/đe dọa/trả đũa | F-AGT-005 | Boolean | — | Không | Không nêu | — | agent_distress_flag / Cao | Hệ thống đề xuất; user xác nhận; không tự gửi cảnh báo. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### SUP – Support Center & Support Workspace

**Thực thể:** SupportCase / CaseMessage (vùng lưu: Z2 (metadata, bản mã); nội dung chỉ đọc qua grant)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Mã ca | F-SUP-001 | Text | — | Có | Có | — | case_id / Thấp | Dạng #nnnn, duy nhất. |
| Trạng thái ca | F-SUP-002 | Dropdown | — | Có | Không nêu | — | case_status / Thấp | Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| Mức ưu tiên | F-SUP-003 | Dropdown | — | Không | Không nêu | — | case_priority / Thấp | Cao / Trung bình / Thấp (đã chốt, xem DEC-38). |
| Chuyên viên phụ trách | F-SUP-004 | Text | — | Có | Không nêu | — | case_assignee / TB | Thuộc cùng tổ chức, đã xác minh. |
| Quyền đọc đến | F-SUP-005 | Date | — | Có | Không nêu | — | case_read_until / Thấp | Bằng hạn grant; hết hạn thì chỉ còn metadata. |
| Nội dung phản hồi/yêu cầu bổ sung | F-SUP-006 | Text | — | Có | Không nêu | — | case_message_body / TB | Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ dễ hiểu. |
| Mẫu phản hồi | F-SUP-007 | Dropdown | — | Không | Không nêu | — | case_template_id / Thấp | Chọn từ thư viện mẫu đã duyệt. |
| Chuyên gia nhận ca | F-SUP-008 | Text | — | Không | Không nêu | — | case_expert_id / TB | Bắt buộc khi chuyển chuyên gia; có tư cách hành nghề đã xác minh. |
| Lý do đóng ca | F-SUP-009 | Text | — | Có | Không nêu | — | case_close_reason / Thấp | Bắt buộc khi đóng. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

**Thực thể:** SupportDirectoryQuery (vùng lưu: Z0 cục bộ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Quốc gia cần hỗ trợ | F-SUP-010 | Dropdown | — | Có | Không nêu | lấy từ EmploymentContext, user được đổi | support_country / TB | Thuộc danh mục quốc gia; mặc định lấy từ EmploymentContext, user được đổi. |
| Ngôn ngữ cần hỗ trợ | F-SUP-011 | Dropdown | — | Không | Không nêu | — | support_language / Thấp | Mã BCP-47 thuộc Language Pack. |
| Loại hỗ trợ | F-SUP-012 | Dropdown | — | Không | Không nêu | — | support_type / Thấp | Danh mục do Admin quản lý (ví dụ tư vấn pháp lý, hỗ trợ khẩn, tiền lương, chỗ ở). |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

**Thực thể:** SupportChannel (vùng lưu: Z3 công khai)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Thời gian hoạt động của kênh | F-SUP-013 | Text | — | Không | Không nêu | — | channel_hours / Thấp | Hiển thị theo múi giờ của user; do Admin nhập ở danh bạ. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### TWN – Salary Twin

**Thực thể:** Scenario (vùng lưu: Z0 cục bộ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Loại kịch bản | F-TWN-001 | Dropdown | — | Có | Không nêu | — | scenario_type / Thấp | Cơ sở / −10% / Mất làm thêm / Tùy chỉnh / Thuận lợi / Bất lợi. |
| Thu nhập gộp kỳ | F-TWN-002 | Decimal | — | Có | Không nêu | — | scenario_income_gross / Cao | Lấy từ hợp đồng/kỳ đã đối chiếu hoặc user nhập; số thập phân chính xác. |
| Chi phí cố định | F-TWN-003 | Decimal | — | Có | Không nêu | — | scenario_fixed_cost / Cao | ≥ 0. |
| Giờ làm thêm mỗi kỳ | F-TWN-004 | Decimal | — | Không | Không nêu | — | scenario_overtime_hours / Cao | ≥ 0. |
| Tỷ giá quy đổi | F-TWN-005 | Decimal | — | Có | Không nêu | — | scenario_fx_rate / Thấp | > 0; kèm ngày tỷ giá; hiện ví dụ 1 JPY = 170 VND do user/giả định. |
| Ngày tỷ giá | F-TWN-006 | Date | — | Có | Không nêu | — | scenario_fx_date / Thấp | Bắt buộc để hiển thị kết quả quy đổi. |
| Lãi vay giả định | F-TWN-007 | Decimal | — | Không | Không nêu | — | scenario_interest / TB | ≥ 0; nếu thiếu kết quả gắn nhãn ước tính không lãi. |
| Tiền gửi về mỗi kỳ | F-TWN-008 | Decimal | — | Không | Không nêu | — | scenario_remit / Cao | ≥ 0. |
| Tiền dư dự kiến | F-TWN-009 | Decimal | — | Không | Không nêu | — | scenario_surplus / Cao | Hệ thống tính; chỉ đọc. |
| Quốc gia của lời đề nghị việc làm | F-TWN-010 | Dropdown | — | Không | Không nêu | — | offer_country / TB | Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### CST – Cost Ledger

**Thực thể:** CostItem (vùng lưu: Z0 cục bộ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Tên khoản chi | F-CST-001 | Text | 1–200 | Có | Không nêu | — | cost_item_name / TB | 1–200 ký tự. |
| Nhóm chi phí | F-CST-002 | Dropdown | — | Có | Không nêu | — | cost_category / Thấp | Phí đào tạo / Vé máy bay / Khám sức khỏe / Hồ sơ visa / Phí dịch vụ trung gian / Nhà ở sinh hoạt / Khác. |
| Số tiền | F-CST-003 | Decimal | — | Có | Không nêu | — | cost_amount / Cao | > 0; số thập phân chính xác. |
| Đơn vị tiền | F-CST-004 | Dropdown | — | Có | Không nêu | — | cost_currency / Thấp | ISO 4217; không cộng hai loại tiền khi chưa có tỷ giá. |
| Trạng thái khoản chi | F-CST-005 | Dropdown | — | Có | Không nêu | — | cost_status / Thấp | Dự kiến / Đã trả / Hoàn lại. |
| Người chịu phí | F-CST-006 | Dropdown | — | Có | Không nêu | — | cost_payer / TB | Người lao động / Bên sử dụng lao động / Trung gian / Chưa rõ. |
| Biên lai/chứng từ | F-CST-007 | File | — | Không | Không nêu | — | cost_receipt / Cao | Ảnh/PDF; liên kết Evidence Vault. |
| Trạng thái đối chiếu quy tắc phí | F-CST-008 | Dropdown | — | Có | Không nêu | — | cost_rule_status / Thấp | Phù hợp / Cần rà soát / Chưa đủ dữ liệu pháp lý. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### DBT – Debt & Family

**Thực thể:** Loan / FundGoal / FamilyGrant (vùng lưu: Z0 cục bộ; grant gia đình qua cổng đồng ý)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Dư nợ gốc | F-DBT-001 | Decimal | — | Có | Không nêu | — | loan_principal / Cao | > 0. |
| Lãi suất | F-DBT-002 | Decimal | — | Không | Không nêu | — | loan_interest_rate / Cao | ≥ 0; nếu thiếu, ghi chú tính không lãi. |
| Số tiền mỗi kỳ trả | F-DBT-003 | Decimal | — | Có | Không nêu | — | loan_installment / Cao | > 0. |
| Số kỳ còn lại | F-DBT-004 | Integer | — | Có | Không nêu | — | loan_periods / Cao | ≥ 1; lịch trả nợ được kiểm thử độc lập. |
| Bên cho vay/người thân | F-DBT-005 | Text | ≤ 100 | Không | Không nêu | — | loan_lender / Cao | Tối đa 100 ký tự. |
| Mục tiêu gửi về/tích lũy | F-DBT-006 | Text | — | Có | Không nêu | — | remit_goal_name / Cao | Ví dụ Tiền học cho con; Quỹ khẩn cấp. |
| Số tiền mục tiêu | F-DBT-007 | Decimal | — | Có | Không nêu | — | remit_goal_target / Cao | > 0. |
| Số đã tích lũy | F-DBT-008 | Decimal | — | Không | Không nêu | — | remit_goal_saved / Cao | ≥ 0 và ≤ mục tiêu. |
| Người nhận tiền gửi về | F-DBT-009 | Text | ≤ 100 | Không | Không nêu | — | remit_recipient / Cao | Tối đa 100 ký tự; đối tượng người nhận tiền khác với người được cấp quyền xem (đã chốt, xem DEC-22). |
| Liên hệ mời người thân | F-DBT-010 | Text | — | Có | Không nêu | — | family_invite_contact / TB | Email/số điện thoại hoặc mã mời; có phương án không phụ thuộc email. |
| Mục tài chính chia sẻ cho người thân | F-DBT-011 | Dropdown | — | Có | Không nêu | tắt) Ảnh phiếu lương, Nhật ký giờ làm | family_share_items / Cao | Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương, Nhật ký giờ làm. |
| Thời hạn chia sẻ cho người thân | F-DBT-012 | Date | — | Có | Không nêu | 14 ngày | family_share_expiry / Thấp | Mặc định 14 ngày; có thể gia hạn. |
| Khoảng thu nhập kiểm tra áp lực | F-DBT-013 | Decimal | — | Không | Không nêu | — | stress_income_range / Cao | Min ≤ Max; không gán xác suất. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### RAD – Wage Radar

**Thực thể:** RadarConsent / RadarReport / RadarAggregate (vùng lưu: Z2 vùng riêng Radar; không liên kết hồ sơ hỗ trợ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Đồng ý tham gia Wage Radar | F-RAD-001 | Boolean | — | Có | Không nêu | tắt | radar_opt_in / Cao | Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào. |
| Chia sẻ mức lương theo giờ (nhiễu) | F-RAD-002 | Boolean | — | Không | Không nêu | — | radar_share_hourly / Cao | Làm nhiễu trên máy trước khi gửi. |
| Chia sẻ ngành và vùng | F-RAD-003 | Boolean | — | Không | Không nêu | — | radar_share_region_industry / Cao | Chỉ mã vùng và ngành, không tên công ty. |
| Chia sẻ số giờ làm thêm | F-RAD-004 | Boolean | — | Không | Không nêu | tắt | radar_share_overtime / Cao | Mặc định tắt. |
| Chia sẻ loại hợp đồng | F-RAD-005 | Boolean | — | Không | Không nêu | — | radar_share_contract_type / Cao | Chỉ nhóm hợp đồng. |
| Chia sẻ mức thưởng | F-RAD-006 | Boolean | — | Không | Không nêu | tắt | radar_share_bonus / Cao | Mặc định tắt. |
| Chia sẻ thời gian làm việc | F-RAD-007 | Boolean | — | Không | Không nêu | — | radar_share_worktime / Cao | Chỉ khoảng. |
| Chế độ Radar | F-RAD-008 | Dropdown | — | Có | Không nêu | — | radar_mode / Thấp | A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). |
| Ngưỡng nhóm tối thiểu k | F-RAD-009 | Integer | — | Có | Không nêu | — | radar_k_threshold / Thấp | k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| Ngân sách riêng tư ε | F-RAD-010 | Decimal | — | Có | Không nêu | — | radar_epsilon_budget / Thấp | Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |
| Trạng thái ô tổng hợp | F-RAD-011 | Dropdown | — | Có | Không nêu | — | radar_cell_status / Thấp | Hiển thị / Ẩn – dưới ngưỡng. |
| Thời hạn lưu báo cáo | F-RAD-012 | Integer | — | Có | Không nêu | — | radar_retention / Thấp | Ngày; theo chính sách Radar. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### SEC – Bảo mật & Quyền riêng tư (User)

**Thực thể:** AppLock / RecoveryKit / PrivacySetting (vùng lưu: Z0 thiết bị; không ký quỹ khóa ở máy chủ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Khóa ứng dụng | F-SEC-001 | Dropdown | — | Có | Không nêu | khi có dữ liệu nhạy cảm | app_lock_method / Cao | Sinh trắc/PIN/passkey; bật mặc định khi có dữ liệu nhạy cảm. |
| Cụm khôi phục | F-SEC-002 | Text | — | Có | Không nêu | — | recovery_phrase / Cao | Hiển thị một lần; user tự lưu; mất cả thiết bị và cụm thì không khôi phục được (AD-6). |
| Thiết bị tin cậy | F-SEC-003 | Text | — | Không | Không nêu | — | device_registered / TB | Danh sách thiết bị; có thể thêm thiết bị dự phòng. |
| Cài đặt Radar | F-SEC-004 | Boolean | — | Có | Không nêu | — | privacy_radar / Cao | Đồng bộ với đồng ý Radar. |
| Cho phép chia sẻ cho chuyên viên | F-SEC-005 | Boolean | — | Có | Không nêu | — | privacy_share_specialist / Cao | Bật/tắt chung; mỗi lần chia sẻ vẫn cần xác nhận. |
| Gửi báo cáo ẩn danh để cải thiện | F-SEC-006 | Boolean | — | Có | Không nêu | tắt | privacy_anonymous_improve / Cao | Mặc định tắt; nội dung dữ liệu chưa được mô tả trong báo cáo (đã chốt, xem DEC-25). |
| Phạm vi xuất dữ liệu | F-SEC-007 | Dropdown | — | Có | Không nêu | — | export_scope / Cao | Toàn bộ / Theo module. |
| Xác nhận xóa dữ liệu | F-SEC-008 | Boolean | — | Có | Không nêu | — | delete_confirm / Cao | Xóa cục bộ ngay; bản ở Z2 xóa theo chính sách lưu. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### ERR – Employment Rights Reconstruction (nâng cấp)

**Thực thể:** ConstraintModel / Hypothesis / EvidenceQuestion (vùng lưu: Z0 cục bộ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Đơn vị quyền lợi mô phỏng (CU) | F-ERR-001 | Decimal | — | Không | Không nêu | — | rights_unit / Thấp | Chỉ là đơn vị mô phỏng trong minh họa; không quy đổi tiền khi chưa xác định. |
| Cận dưới khoảng quyền lợi | F-ERR-002 | Decimal | — | Không | Không nêu | — | rights_range_min / Cao | Theo giả thuyết và miền đã mô hình hóa; không phải khoảng tin cậy xác suất. |
| Cận trên khoảng quyền lợi | F-ERR-003 | Decimal | — | Không | Không nêu | — | rights_range_max / Cao | ≥ cận dưới. |
| Mã giả thuyết | F-ERR-004 | Text | — | Có | Không nêu | — | hypothesis_id / Thấp | Chọn từ danh mục giả thuyết đã kiểm duyệt. |
| Trạng thái giả thuyết | F-ERR-005 | Dropdown | — | Có | Không nêu | — | hypothesis_status / Thấp | Khả thi / Bị loại / Chưa đủ dữ liệu. |
| Câu hỏi/bằng chứng đề xuất | F-ERR-006 | Text | — | Có | Không nêu | — | evidence_q_text / Thấp | Phải có lý do, dữ liệu cần bổ sung, kịch bản có thể loại trừ và lựa chọn bỏ qua. |
| Mức hữu ích | F-ERR-007 | Dropdown | — | Có | Không nêu | — | evidence_q_utility / Thấp | Cao / Vừa / Thấp (xếp hạng theo mức thu hẹp khoảng, không dùng điểm tổng). |
| Mức nỗ lực | F-ERR-008 | Dropdown | — | Có | Không nêu | — | evidence_q_effort / Thấp | Thấp / Vừa / Cao. |
| Quyết định của người dùng | F-ERR-009 | Dropdown | — | Có | Không nêu | — | evidence_q_decision / Thấp | Làm / Bỏ qua. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### RCN – Rights Continuity Navigator (nâng cấp)

**Thực thể:** TransitionPlan / Scenario (vùng lưu: Z0 cục bộ)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Mục tiêu chuyển tiếp | F-RCN-001 | Dropdown | — | Có | Không nêu | — | rcn_goal / TB | Chuyển việc / Kết thúc hợp đồng / Gia hạn / Trở về. |
| Chân trời tính (ngày) | F-RCN-002 | Integer | — | Có | Không nêu | — | rcn_horizon_days / Thấp | > 0; hữu hạn. |
| Ngày thông báo (mốc 0) | F-RCN-003 | Date | — | Có | Không nêu | — | rcn_notice_day / TB | Mốc tham chiếu của các khoảng thời hạn. |
| Ngày mục tiêu | F-RCN-004 | Integer | — | Không | Không nêu | — | rcn_target_day / TB | Trong chân trời; ví dụ 20. |
| Hạn cuối | F-RCN-005 | Integer | — | Không | Không nêu | — | rcn_deadline_day / TB | Trong chân trời; ví dụ 30. |
| Ngày giấy phép có thể làm | F-RCN-006 | Text | — | Không | Không nêu | — | rcn_permit_days / TB | Danh sách ngày (ví dụ 12, 18, 24); chưa rõ nguồn (đã chốt, xem DEC-39). |
| Nhóm áp dụng (A/B) | F-RCN-007 | Dropdown | — | Không | Không nêu | — | rcn_group / TB | Nếu chưa biết nhóm trả 'Chưa rõ'; không giả định. |
| Trạng thái kết quả | F-RCN-008 | Dropdown | — | Có | Không nêu | — | rcn_result_state / Thấp | Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. |
| Phản ví dụ | F-RCN-009 | Text | — | Không | Không nêu | — | rcn_counterexample / TB | Nêu ràng buộc xung đột; không kết luận pháp lý. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### KNW – Knowledge Admin & Law Pack Studio

**Thực thể:** LegalSource / Rule / LawPack / LawPackVersion (vùng lưu: Z3 registry công khai; soạn ở vùng tri thức)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Mã nguồn luật | F-KNW-001 | Text | — | Có | Có | — | source_id / Thấp | Duy nhất; có đường dẫn nguồn chính thức. |
| Mã thẩm quyền (quốc gia/vùng/hành lang) | F-KNW-002 | Text | — | Có | Không nêu | — | jurisdiction_code / Thấp | Thuộc danh mục Global. |
| Loại gói | F-KNW-003 | Dropdown | — | Có | Không nêu | — | pack_type / Thấp | Country / Regional / Migration Corridor / Industry / International Standards / Language. |
| Mã quy tắc | F-KNW-004 | Text | — | Có | Có | — | rule_id / Thấp | Dạng KHAU_TRU_01; duy nhất trong gói. |
| Nội dung quy tắc (Rule DSL) | F-KNW-005 | Text | — | Có | Không nêu | — | rule_dsl / Thấp | Chỉ dùng toán tử chung của DSL; không nhúng mã tùy ý. |
| Trạng thái quy tắc | F-KNW-006 | Dropdown | — | Có | Không nêu | — | rule_status / Thấp | Đã duyệt / Chờ duyệt / Chưa có quy tắc / Mới / Sửa. |
| Ngày hiệu lực quy tắc | F-KNW-007 | Date | — | Có | Không nêu | — | rule_effective_from / Thấp | Trục thời gian hiệu lực. |
| Ngày ghi nhận vào hệ thống | F-KNW-008 | Date | — | Có | Không nêu | — | rule_recorded_at / Thấp | Trục thời gian ghi nhận; hai chiều thời gian. |
| Phiên bản Law Pack | F-KNW-009 | Text | — | Có | Không nêu | — | pack_version / Thấp | Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản. |
| Trạng thái phiên bản | F-KNW-010 | Dropdown | — | Có | Không nêu | — | pack_status / Thấp | Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. |
| Thứ tự ưu tiên áp dụng | F-KNW-011 | Text | — | Có | Không nêu | — | pack_priority_order / Thấp | Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ. |
| Quyết định rà soát | F-KNW-012 | Dropdown | — | Có | Không nêu | — | review_decision / Thấp | Duyệt / Trả lại; reviewer khác editor. |
| Lý do trả lại | F-KNW-013 | Text | — | Có | Không nêu | — | review_comment / Thấp | Bắt buộc khi trả lại. |
| Chữ ký phát hành | F-KNW-014 | Hash | — | Có | Không nêu | — | pack_signature / Thấp | Chữ ký ngưỡng; kiểm hạn metadata. |

- Ứng viên định danh/tham chiếu `[ĐX]`: F-KNW-014

### IMP – Legal Impact Lab

**Thực thể:** ImpactRun (vùng lưu: Z3/vùng thử nghiệm; dữ liệu tổng hợp)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Phiên bản so sánh (từ) | F-IMP-001 | Text | — | Có | Không nêu | — | impact_from_version / Thấp | Tồn tại trong lịch sử Law Pack. |
| Phiên bản so sánh (đến) | F-IMP-002 | Text | — | Có | Không nêu | — | impact_to_version / Thấp | Khác phiên bản từ. |
| Bộ hồ sơ mẫu tổng hợp | F-IMP-003 | Text | — | Có | Không nêu | — | impact_fixture_set / Thấp | Chỉ dữ liệu tổng hợp (SYNTHETIC DATA). |
| Chuyển nhãn trước → sau | F-IMP-004 | Text | — | Có | Không nêu | — | impact_label_change / Thấp | Ví dụ Phù hợp → Cần hỏi lại. |
| Phản ví dụ được tạo | F-IMP-005 | Text | — | Không | Không nêu | — | impact_counterexample / Thấp | Hồ sơ mẫu có nhãn đổi; cần chuyên viên rà soát. |
| Quyết định phát hành | F-IMP-006 | Dropdown | — | Có | Không nêu | — | impact_release_decision / Thấp | Gửi duyệt / Giữ bản hiện tại. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### AIS – Intelligence Studio – Giám sát AI

**Thực thể:** ModelRegistry / EvalRun (vùng lưu: Vùng AI Studio; dữ liệu tổng hợp)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Mã mô hình | F-AIS-001 | Text | — | Có | Có | — | model_id / Thấp | Duy nhất; ghim phiên bản; kiểm mã băm. |
| Nhiệm vụ mô hình | F-AIS-002 | Dropdown | — | Có | Không nêu | — | model_task / Thấp | Trích xuất điều khoản / Diễn đạt / Trả lời... |
| Trạng thái mô hình | F-AIS-003 | Dropdown | — | Có | Không nêu | — | model_status / Thấp | Đang dùng / Chờ đánh giá / Đã gỡ. |
| Quyền vai trò mô hình ngôn ngữ | F-AIS-004 | Dropdown | — | Có | Không nêu | — | llm_role_permission / Thấp | Cho phép / Không (Diễn đạt lại, Trích xuất = Cho phép; Quyết định nhãn pháp lý, Tự bổ sung dữ kiện thiếu = Không). |
| Chỉ số đánh giá | F-AIS-005 | Text | — | Có | Không nêu | — | eval_metric / Thấp | Tổng hợp; không chứa dữ liệu cá nhân. |
| Cờ dữ liệu tổng hợp | F-AIS-006 | Boolean | — | Có | Không nêu | — | eval_synthetic_flag / Thấp | Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

### ADM – Quản trị hệ thống & Tổ chức

**Thực thể:** Account / Organization / Membership / Permission (vùng lưu: Z2 máy chủ vùng)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Mã tài khoản | F-ADM-001 | UUID | — | Có | Có | — | account_id / TB | Duy nhất. |
| Trạng thái tài khoản | F-ADM-002 | Dropdown | — | Có | Không nêu | — | account_status / Thấp | Hoạt động / Khóa / Chờ xác minh. |
| Tên tổ chức | F-ADM-003 | Text | — | Có | Có | — | org_name / TB | Duy nhất trong danh mục tổ chức. |
| Loại tổ chức | F-ADM-004 | Dropdown | — | Có | Không nêu | — | org_type / Thấp | NGO / Công đoàn độc lập / Trung tâm hỗ trợ pháp lý / Khác. |
| Trạng thái xác minh | F-ADM-005 | Dropdown | — | Có | Không nêu | — | org_verification_status / Thấp | Chờ xác minh / Đã xác minh / Từ chối / Thu hồi. |
| Tư cách hành nghề/chứng nhận chuyên viên | F-ADM-006 | File | — | Không | Không nêu | — | specialist_credential / TB | Bắt buộc với Legal Expert; file PDF/ảnh. |
| Role được gán | F-ADM-007 | Dropdown | — | Có | Không nêu | — | role_assignment / TB | Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |
| Cấu hình chức năng | F-ADM-008 | Text | — | Có | Không nêu | — | feature_flag / Thấp | Khóa cấu hình + giá trị; thay đổi có audit. |
| Gói dịch vụ/thuê bao | F-ADM-009 | Dropdown | — | Không | Không nêu | — | service_plan / Thấp | Gói theo số chuyên viên/dung lượng (chưa có giá chính thức). |
| Nội dung thông báo hệ thống | F-ADM-010 | Text | — | Không | Không nêu | — | announcement_text / Thấp | Không chứa dữ liệu cá nhân. |
| Kênh hỗ trợ đã xác minh (danh bạ) | F-ADM-011 | Text | — | Không | Không nêu | — | directory_channel / Thấp | Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. |

- Ứng viên định danh/tham chiếu `[ĐX]`: F-ADM-001

### AUD – Bảo mật, Kiểm toán & Khóa

**Thực thể:** AuditLog / ConsentPolicy / SigningKey (vùng lưu: Z2 nhật ký không chỉnh sửa được)

| Tên trường | Mã trường | Kiểu dữ liệu | Độ dài | Bắt buộc | Duy nhất | Mặc định | Mô tả (field/độ nhạy cảm) | Quy tắc kiểm tra |
|---|---|---|---|---|---|---|---|---|
| Sự kiện kiểm toán | F-AUD-001 | Text | — | Có | Không nêu | — | audit_event / TB | Ghi mọi truy cập đặc quyền; không sửa/xóa. |
| Người thực hiện | F-AUD-002 | Text | — | Có | Không nêu | — | audit_actor / TB | Mã tài khoản. |
| Thời điểm | F-AUD-003 | DateTime | — | Có | Không nêu | — | audit_timestamp / Thấp | UTC ISO 8601. |
| Chính sách đồng ý | F-AUD-004 | Text | — | Có | Không nêu | — | consent_policy_text / Thấp | Có phiên bản; thay đổi có audit. |
| Thời hạn lưu metadata | F-AUD-005 | Integer | — | Có | Không nêu | — | retention_days / Thấp | > 0; theo chính sách. |
| Mã khóa ký | F-AUD-006 | Text | — | Có | Không nêu | — | key_id / Cao | Khóa gốc TUF offline, chữ ký ngưỡng. |
| Hạn khóa/metadata | F-AUD-007 | Date | — | Có | Không nêu | — | key_expiry / Thấp | Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). |
| Mã sự cố | F-AUD-008 | Text | — | Có | Có | — | incident_id / TB | Duy nhất. |
| Mức độ sự cố | F-AUD-009 | Dropdown | — | Có | Không nêu | — | incident_severity / Thấp | Cao/Trung bình/Thấp. |

- Ứng viên định danh/tham chiếu `[ĐX]`: không có

## 15. Integration và API Requirements

BRD chỉ nêu các thành phần phối hợp, **không** xác định endpoint, HTTP method, request/response schema, mã lỗi, timeout, retry. Các mục đó ghi CẦN XÁC NHẬN. Phần đề xuất kỹ thuật tách riêng.

**15.1 Thành phần/hệ thống phối hợp (theo BRD):**

| Thành phần | UC | Mục đích (theo UC) | Giao tiếp/dữ liệu/lỗi/timeout/retry |
|---|---|---|---|
| Admin | UC-KNW-01 | Quản lý nguồn luật và dữ liệu Global | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Admin tổ chức | UC-SUP-13 | Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Bộ tổng hợp | UC-RAD-03, UC-RAD-04 | Quản trị chính sách Wage Radar; Xem tín hiệu tập thể đã qua chính sách công bố | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Chuyên viên | UC-SUP-02, UC-SUP-04 | Phân công, đặt ưu tiên và chuyển ca; Theo dõi ca và trả lời yêu cầu bổ sung/giải thích | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Cổng Z1, Máy chủ Z2 | UC-RAD-02 | Gửi báo cáo ẩn danh qua Cổng gửi ra | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Cổng đồng ý | UC-DBT-04, UC-DBT-06, UC-EVI-03, UC-SEC-03, UC-SUP-05 | Lập và xuất Case Pack (gói chứng cứ có chọn lọc); Mời người thân và cấp quyền xem theo từng mục; Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm; Người thân c | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Cổng đồng ý Z1 | UC-RAD-01 | Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý) | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Danh bạ kênh hỗ trợ | UC-AGT-03 | Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Dịch vụ thông báo | UC-AUT-04, UC-DSH-02, UC-DSH-03 | Nhận & xử lý thông báo, cảnh báo có lý do; Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo); Xem trạng thái ngoại tuyến, đồng bộ và nhã | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Evidence Log | UC-EVI-02, UC-EVI-04 | Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi; Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ) | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Evidence Vault | UC-CST-01, UC-LOG-02 | Ghi nhận và phân loại chi phí di cư; Đính kèm bằng chứng cho sự kiện giờ làm | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| GuardProof | UC-AIS-01, UC-GRD-01, UC-SUP-06, UC-SUP-08 | Giám sát chất lượng AI và GuardProof; Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói; Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant; Xem căn cứ | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| GuardProof, Law Pack Engine | UC-AGT-01 | Hỏi đáp có kiểm chứng với Rights Agent | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Hàng đợi | UC-SUP-03 | Tiếp nhận ca và phân loại hàng đợi | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Impact Lab | UC-IMP-02, UC-KNW-03, UC-KNW-04 | Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt; Rà soát và phê duyệt/trả lại (hai người duyệt); Xem phản ví dụ và quyết định phát hành | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Intelligence Studio | UC-AIS-02, UC-AIS-03 | Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp; Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Keycloak/OIDC (PKCE), WebAuthn | UC-AUT-02, UC-AUT-05 | Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái; Đăng ký, đăng nhập & quản lý phiên theo role | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Law Pack Engine | UC-CON-04, UC-CST-02, UC-IMP-01, UC-LEG-01, UC-LEG-03, UC-RCN-01, UC-SUP-10, UC-TWN-02 | Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator); So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp; So sánh hợp đồng/lời đề nghị trước kh | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Local Core | UC-AUT-01, UC-AUT-03, UC-AUT-04, UC-CON-02, UC-DBT-01, UC-DSH-01, UC-DSH-03, UC-EVI-01, UC-LOG-01, UC-LOG-03, UC-LOG-04, UC-PAY-04, UC-SEC-01, UC-SEC-02, UC-TWN-01 | Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến); Hiệu chỉnh sự kiện sau khi khóa kỳ; Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổ | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Local Core, GuardProof, Law Pack Engine | UC-PAY-02 | Đối chiếu bốn nguồn theo kỳ lương | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Local Core, Law Pack Engine | UC-CON-03 | So sánh phiên bản hợp đồng/phụ lục theo điều khoản | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| MG-Reconcile, GuardProof | UC-ERR-01 | Dựng lại quyền lợi (Rights Reconstruction) | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Monitoring | UC-ADM-01 | Xem dashboard hệ thống và giám sát vận hành | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Máy chủ Z2 | UC-DBT-05, UC-SEC-04, UC-SHR-02, UC-SUP-01 | Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra; Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập; Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ; Xuấ | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Máy chủ Z2, Cổng đồng ý | UC-SHR-01 | Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE) | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Người dùng | UC-SUP-07, UC-SUP-12 | Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng; Đóng/mở lại ca và báo cáo ca | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| OCR cục bộ | UC-PAY-01 | Nhập phiếu lương và trích xuất thành phần | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| OCR/LLM cục bộ | UC-CON-01 | Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Quản lý ca | UC-SUP-11 | Chuyển ca cho chuyên gia pháp lý và nhận ý kiến | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| RCN | UC-RCN-02, UC-SUP-09 | Rà soát lịch chuyển tiếp và phản ví dụ; Xem lịch thử, phản ví dụ và việc cần làm | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Registry | UC-KNW-05 | Ký và phát hành Law Pack | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Registry Law Pack | UC-LEG-02 | Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Registry danh bạ | UC-SUP-14 | Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Rights Agent | UC-AGT-02, UC-ERR-02, UC-PAY-03 | Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau; Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu; Soạn nháp văn bản song ngữ và | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Rule Builder | UC-KNW-02 | Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian) | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Salary Twin | UC-DBT-02, UC-DBT-03 | Kiểm tra chịu áp lực kế hoạch trả nợ; Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| Z2 | UC-ADM-02, UC-RAD-05 | Quản lý tài khoản người dùng và tổ chức; Tổng hợp và công bố tín hiệu theo ngưỡng | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |
| quản trị tại UC-ADM-07 | UC-SUP-14 | Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ | Phương thức, request/response, mã lỗi, timeout, retry: CẦN XÁC NHẬN |

**15.2 Yêu cầu bảo mật tích hợp đã nêu trong báo cáo `[BRD]`:** xác thực OIDC/PKCE và WebAuthn; kênh TLS 1.3; chia sẻ mã hóa đầu cuối HPKE (RFC 9180, P-256) với AES-256-GCM; gói luật phân phối theo khung TUF, chữ ký ngưỡng; khóa công khai chuyên viên xác minh bằng danh bạ ký và mã so khớp.

**15.3 Quy tắc đồng bộ `[BRD DEC-08]`:** thử lại lùi mũ, giữ hàng chờ, không mất dữ liệu cục bộ; ngoại tuyến vẫn dùng chức năng cục bộ.

**15.4 Đề xuất kỹ thuật `[ĐX]` (chưa phê duyệt):** khóa chống xử lý trùng cho mỗi thao tác gửi ra (idempotency key); ghi nhật ký tích hợp (thời điểm, đích, kết quả) – khớp yêu cầu nhật ký Cổng gửi ra (UC-SHR-02); giá trị timeout/số lần thử lại: CẦN XÁC NHẬN.

## 16. Non-functional Requirements

Mức "có căn cứ" lấy từ báo cáo; ngưỡng số liệu để trống là **CẦN XÁC NHẬN** (không tự đặt SLA).

| Mã | Nhóm | Yêu cầu | Tiêu chí đánh giá | Phương pháp kiểm thử | Căn cứ |
|---|---|---|---|---|---|
| NFR-PER-01 | Performance | Thời gian phản hồi và số người dùng đồng thời | Ngưỡng — (CẦN XÁC NHẬN) | Đo tải theo ngưỡng được duyệt | CẦN XÁC NHẬN |
| NFR-SEC-01 | Security | Dữ liệu người lao động ở lại thiết bị theo mặc định; gửi ra chỉ qua Cổng đồng ý có xem trước, mục đích, người nhận, hạn, thu hồi | Không có đường gửi dữ liệu riêng nào ngoài Cổng đồng ý | Kiểm thử luồng mạng và rà soát mã | BRD NFR-01 |
| NFR-SEC-02 | Security | Mã hóa đầu cuối Case Pack; HPKE RFC 9180 P-256; AES-256-GCM; TLS 1.3; mã khôi phục Argon2id | Bản mã không giải được ở máy chủ | Kiểm thử mật mã, pentest | BRD NFR-02 |
| NFR-SEC-03 | Security | Specialist và Admin dùng MFA chống phishing (AAL2+); tách vai soạn/duyệt/xuất bản; Admin không đọc hồ sơ cá nhân | Không tài khoản nào vượt quyền | Kiểm thử phân quyền theo ma trận | BRD NFR-03 |
| NFR-SEC-04 | Security | Dữ liệu gốc bất biến, đính chính tạo sự kiện mới, chuỗi mã băm | Sửa trực tiếp bản ghi bị từ chối | Kiểm thử toàn vẹn chuỗi | BRD NFR-04 |
| NFR-SEC-05 | Security | Phân phối gói luật theo TUF, chữ ký ngưỡng, chống quay lui phiên bản | Gói sai chữ ký/cũ bị từ chối | Kiểm thử gói giả/cũ | BRD NFR-05 |
| NFR-SEC-06 | Security | Wage Radar: nhóm đủ rộng, giới hạn truy vấn, đáp ứng ngẫu nhiên | Ngưỡng k, ε theo chính sách (DEC-23); giá trị: CẦN XÁC NHẬN | Mô phỏng tấn công nhận diện | BRD NFR-07 |
| NFR-AVL-01 | Availability | Mức sẵn sàng máy chủ, cửa sổ bảo trì | — (CẦN XÁC NHẬN) | Giám sát theo SLA | CẦN XÁC NHẬN |
| NFR-AVL-02 | Availability | Chức năng cục bộ hoạt động khi ngoại tuyến | 100% chức năng Z0 chạy không mạng | Kiểm thử chế độ máy bay | BRD NFR-06 |
| NFR-REL-01 | Reliability | Hàng chờ đồng bộ không mất dữ liệu khi lỗi/ngoại tuyến lâu (DEC-08) | 0 thao tác mất sau khôi phục | Ngắt mạng ngẫu nhiên khi gửi | BRD DEC-08 |
| NFR-REL-02 | Reliability | Kết quả tái lập được: cùng đầu vào, phiên bản quy tắc → cùng đầu ra | Replay khớp 100% | Chạy lại bộ kiểm thử hồi quy | BRD NFR-10 |
| NFR-SCA-01 | Scalability | Mở rộng bộ quy tắc/gói địa phương mà không sửa lõi nghiệp vụ | Thêm gói mới không đổi mã lõi | Thêm gói thử, chạy hồi quy | Báo cáo §3 (mục tiêu phát triển) |
| NFR-SCA-02 | Scalability | Dung lượng/số tổ chức/số ca | — (CẦN XÁC NHẬN) | Kiểm thử tải | CẦN XÁC NHẬN |
| NFR-USA-01 | Usability | RTL, phóng chữ, trình đọc màn hình; trạng thái có chữ và biểu tượng; ngôn ngữ người dùng là chính; đoạn gốc luôn xem được | Đạt chuẩn khả dụng được duyệt (tên chuẩn: CẦN XÁC NHẬN) | Kiểm thử khả dụng và trình đọc màn hình | BRD NFR-08/09 |
| NFR-MNT-01 | Maintainability | Cập nhật Law Pack có phiên bản, hiệu lực, lịch sử; kiểm thử hồi quy cho quy tắc | Mỗi phát hành có bộ hồi quy xanh | Rà soát quy trình phát hành | Báo cáo §11 |
| NFR-CMP-01 | Compatibility | Thiết bị/hệ điều hành/trình duyệt tối thiểu | — (CẦN XÁC NHẬN) | Ma trận tương thích | CẦN XÁC NHẬN |
| NFR-BKP-01 | Backup & Recovery | Sao lưu mã hóa tùy chọn (giai đoạn sau); mất thiết bị + mất mã khôi phục = mất dữ liệu cục bộ, phải cảnh báo rõ | Cảnh báo hiển thị trước khi hoàn tất thiết lập; RPO/RTO: CẦN XÁC NHẬN | Kiểm thử luồng khôi phục | BRD DEC-02 |

## 17. Exception Handling và System Messages

Mã lỗi `ERR-<UC>-En` và thông báo `MSG-<UC>-En` do SA đặt để truy vết `[ĐX]`; **văn bản hiển thị chính thức CẦN XÁC NHẬN**. Xử lý ngoại lệ lấy nguyên từ cột "Exception Flow" của UC.

| Mã lỗi | UC | Điều kiện → xử lý (theo BRD) | Mã thông báo |
|---|---|---|---|
| ERR-AUT-01-E1 | UC-AUT-01 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-AUT-01-E1 |
| ERR-AUT-01-E2 | UC-AUT-01 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-AUT-01-E2 |
| ERR-AUT-02-E1 | UC-AUT-02 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-AUT-02-E1 |
| ERR-AUT-02-E2 | UC-AUT-02 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-AUT-02-E2 |
| ERR-AUT-02-E3 | UC-AUT-02 | Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro. | MSG-AUT-02-E3 |
| ERR-AUT-03-E1 | UC-AUT-03 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-AUT-03-E1 |
| ERR-AUT-03-E2 | UC-AUT-03 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-AUT-03-E2 |
| ERR-AUT-04-E1 | UC-AUT-04 | Kênh Email chọn khi chưa có tài khoản → chặn và giải thích. | MSG-AUT-04-E1 |
| ERR-AUT-04-E2 | UC-AUT-04 | Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường. | MSG-AUT-04-E2 |
| ERR-AUT-05-E1 | UC-AUT-05 | Tổ chức chưa được xác minh → hồ sơ chờ xử lý tổ chức trước. | MSG-AUT-05-E1 |
| ERR-AUT-05-E2 | UC-AUT-05 | Tài liệu không đọc được → yêu cầu tải lại. | MSG-AUT-05-E2 |
| ERR-AUT-05-E3 | UC-AUT-05 | Bị từ chối → hiển thị ghi chú và không cấp quyền. | MSG-AUT-05-E3 |
| ERR-DSH-01-E1 | UC-DSH-01 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-DSH-01-E1 |
| ERR-DSH-01-E2 | UC-DSH-01 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-DSH-01-E2 |
| ERR-DSH-02-E1 | UC-DSH-02 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-DSH-02-E1 |
| ERR-DSH-02-E2 | UC-DSH-02 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-DSH-02-E2 |
| ERR-DSH-03-E1 | UC-DSH-03 | Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ. | MSG-DSH-03-E1 |
| ERR-DSH-03-E2 | UC-DSH-03 | Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu. | MSG-DSH-03-E2 |
| ERR-CON-01-E1 | UC-CON-01 | Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay. | MSG-CON-01-E1 |
| ERR-CON-01-E2 | UC-CON-01 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-CON-01-E2 |
| ERR-CON-01-E3 | UC-CON-01 | Tệp độc hại/vượt tài nguyên → từ chối phân tích, báo lỗi, không thực thi nội dung nhúng. | MSG-CON-01-E3 |
| ERR-CON-02-E1 | UC-CON-02 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-CON-02-E1 |
| ERR-CON-02-E2 | UC-CON-02 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-CON-02-E2 |
| ERR-CON-03-E1 | UC-CON-03 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-CON-03-E1 |
| ERR-CON-03-E2 | UC-CON-03 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-CON-03-E2 |
| ERR-CON-04-E1 | UC-CON-04 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-CON-04-E1 |
| ERR-CON-04-E2 | UC-CON-04 | Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay. | MSG-CON-04-E2 |
| ERR-LOG-01-E1 | UC-LOG-01 | Ca trùng hoặc khoảng thời gian bất hợp lý → cảnh báo, user xác nhận lại. | MSG-LOG-01-E1 |
| ERR-LOG-01-E2 | UC-LOG-01 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-LOG-01-E2 |
| ERR-LOG-02-E1 | UC-LOG-02 | Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay. | MSG-LOG-02-E1 |
| ERR-LOG-02-E2 | UC-LOG-02 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-LOG-02-E2 |
| ERR-LOG-03-E1 | UC-LOG-03 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-LOG-03-E1 |
| ERR-LOG-04-E1 | UC-LOG-04 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-LOG-04-E1 |
| ERR-PAY-01-E1 | UC-PAY-01 | Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay. | MSG-PAY-01-E1 |
| ERR-PAY-01-E2 | UC-PAY-01 | Số học không khép kín → báo lỗi trích xuất để user sửa. | MSG-PAY-01-E2 |
| ERR-PAY-02-E1 | UC-PAY-02 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-PAY-02-E1 |
| ERR-PAY-02-E2 | UC-PAY-02 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-PAY-02-E2 |
| ERR-PAY-02-E3 | UC-PAY-02 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-PAY-02-E3 |
| ERR-PAY-03-E1 | UC-PAY-03 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-PAY-03-E1 |
| ERR-PAY-03-E2 | UC-PAY-03 | Hạng mục thiếu dữ liệu → nháp chỉ nêu câu hỏi xin bổ sung, không khẳng định bị thiếu lương. | MSG-PAY-03-E2 |
| ERR-PAY-04-E1 | UC-PAY-04 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-PAY-04-E1 |
| ERR-GRD-01-E1 | UC-GRD-01 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-GRD-01-E1 |
| ERR-GRD-01-E2 | UC-GRD-01 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-GRD-01-E2 |
| ERR-EVI-01-E1 | UC-EVI-01 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-EVI-01-E1 |
| ERR-EVI-01-E2 | UC-EVI-01 | Tệp độc hại → từ chối. | MSG-EVI-01-E2 |
| ERR-EVI-02-E1 | UC-EVI-02 | Đứt chuỗi → cảnh báo, nêu mục bị thay đổi. | MSG-EVI-02-E1 |
| ERR-EVI-03-E1 | UC-EVI-03 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-EVI-03-E1 |
| ERR-EVI-03-E2 | UC-EVI-03 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-EVI-03-E2 |
| ERR-EVI-04-E1 | UC-EVI-04 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-EVI-04-E1 |
| ERR-EVI-04-E2 | UC-EVI-04 | Mục gốc đã nằm trong Case Pack đang chia sẻ → cảnh báo bản chia sẻ cũ chưa có đính chính. | MSG-EVI-04-E2 |
| ERR-SHR-01-E1 | UC-SHR-01 | Khóa người nhận bị đổi bất ngờ → chặn gửi. | MSG-SHR-01-E1 |
| ERR-SHR-01-E2 | UC-SHR-01 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-SHR-01-E2 |
| ERR-SHR-01-E3 | UC-SHR-01 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SHR-01-E3 |
| ERR-SHR-02-E1 | UC-SHR-02 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-SHR-02-E1 |
| ERR-SHR-02-E2 | UC-SHR-02 | Thu hồi khi mất mạng → hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là đã thu hồi cho đến khi máy chủ xác nhận. | MSG-SHR-02-E2 |
| ERR-LEG-01-E1 | UC-LEG-01 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-LEG-01-E1 |
| ERR-LEG-01-E2 | UC-LEG-01 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-LEG-01-E2 |
| ERR-LEG-02-E1 | UC-LEG-02 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-LEG-02-E1 |
| ERR-LEG-02-E2 | UC-LEG-02 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-LEG-02-E2 |
| ERR-LEG-03-E1 | UC-LEG-03 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-LEG-03-E1 |
| ERR-LEG-03-E2 | UC-LEG-03 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-LEG-03-E2 |
| ERR-AGT-01-E1 | UC-AGT-01 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-AGT-01-E1 |
| ERR-AGT-01-E2 | UC-AGT-01 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-AGT-01-E2 |
| ERR-AGT-01-E3 | UC-AGT-01 | Tài liệu chứa chỉ dẫn độc hại → bỏ qua chỉ dẫn (chống chèn lệnh). | MSG-AGT-01-E3 |
| ERR-AGT-02-E1 | UC-AGT-02 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-AGT-02-E1 |
| ERR-AGT-02-E2 | UC-AGT-02 | Văn bản chứa khẳng định chưa được kiểm chứng → Agent loại hoặc gắn nhãn "chưa kiểm chứng" trước khi cho phép gửi. | MSG-AGT-02-E2 |
| ERR-AGT-03-E1 | UC-AGT-03 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-AGT-03-E1 |
| ERR-SUP-01-E1 | UC-SUP-01 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-SUP-01-E1 |
| ERR-SUP-01-E2 | UC-SUP-01 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-01-E2 |
| ERR-SUP-02-E1 | UC-SUP-02 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-SUP-02-E1 |
| ERR-SUP-03-E1 | UC-SUP-03 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-03-E1 |
| ERR-SUP-03-E2 | UC-SUP-03 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-SUP-03-E2 |
| ERR-SUP-04-E1 | UC-SUP-04 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-04-E1 |
| ERR-SUP-05-E1 | UC-SUP-05 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-05-E1 |
| ERR-SUP-05-E2 | UC-SUP-05 | Cam kết không khớp → cảnh báo, không dùng mục đó làm căn cứ, ghi nhật ký. | MSG-SUP-05-E2 |
| ERR-SUP-06-E1 | UC-SUP-06 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-06-E1 |
| ERR-SUP-06-E2 | UC-SUP-06 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-SUP-06-E2 |
| ERR-SUP-07-E1 | UC-SUP-07 | Checklist chưa đạt → chặn gửi, nêu mục chưa đạt. | MSG-SUP-07-E1 |
| ERR-SUP-07-E2 | UC-SUP-07 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-07-E2 |
| ERR-SUP-08-E1 | UC-SUP-08 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-08-E1 |
| ERR-SUP-08-E2 | UC-SUP-08 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-SUP-08-E2 |
| ERR-SUP-09-E1 | UC-SUP-09 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-09-E1 |
| ERR-SUP-10-E1 | UC-SUP-10 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-SUP-10-E1 |
| ERR-SUP-11-E1 | UC-SUP-11 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-11-E1 |
| ERR-SUP-12-E1 | UC-SUP-12 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-12-E1 |
| ERR-SUP-13-E1 | UC-SUP-13 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-SUP-13-E1 |
| ERR-SUP-14-E1 | UC-SUP-14 | Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ → hiển thị Chưa có dữ liệu, không gợi ý kênh chưa xác minh. | MSG-SUP-14-E1 |
| ERR-SUP-14-E2 | UC-SUP-14 | Danh bạ hết hạn → hiển thị cảnh báo, vẫn cho xem. | MSG-SUP-14-E2 |
| ERR-TWN-01-E1 | UC-TWN-01 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-TWN-01-E1 |
| ERR-TWN-02-E1 | UC-TWN-02 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-TWN-02-E1 |
| ERR-CST-01-E1 | UC-CST-01 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-CST-01-E1 |
| ERR-CST-02-E1 | UC-CST-02 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-CST-02-E1 |
| ERR-DBT-01-E1 | UC-DBT-01 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-DBT-01-E1 |
| ERR-DBT-02-E1 | UC-DBT-02 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-DBT-02-E1 |
| ERR-DBT-03-E1 | UC-DBT-03 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-DBT-03-E1 |
| ERR-DBT-04-E1 | UC-DBT-04 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-DBT-04-E1 |
| ERR-DBT-05-E1 | UC-DBT-05 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-DBT-05-E1 |
| ERR-DBT-06-E1 | UC-DBT-06 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-DBT-06-E1 |
| ERR-RAD-01-E1 | UC-RAD-01 | Chế độ B chưa đủ điều kiện → chặn và giải thích. | MSG-RAD-01-E1 |
| ERR-RAD-01-E2 | UC-RAD-01 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-RAD-01-E2 |
| ERR-RAD-02-E1 | UC-RAD-02 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-RAD-02-E1 |
| ERR-RAD-02-E2 | UC-RAD-02 | Vượt ngân sách ε → không gửi. | MSG-RAD-02-E2 |
| ERR-RAD-03-E1 | UC-RAD-03 | Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. | MSG-RAD-03-E1 |
| ERR-RAD-04-E1 | UC-RAD-04 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-RAD-04-E1 |
| ERR-RAD-05-E1 | UC-RAD-05 | Cạn ngân sách → dừng công bố. | MSG-RAD-05-E1 |
| ERR-SEC-01-E1 | UC-SEC-01 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-SEC-01-E1 |
| ERR-SEC-02-E1 | UC-SEC-02 | Mất cả thiết bị và cụm khôi phục → không thể khôi phục dữ liệu (theo thiết kế riêng tư). | MSG-SEC-02-E1 |
| ERR-SEC-03-E1 | UC-SEC-03 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-SEC-03-E1 |
| ERR-SEC-04-E1 | UC-SEC-04 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-SEC-04-E1 |
| ERR-SEC-04-E2 | UC-SEC-04 | Xung đột với chuỗi băm bất biến → chỉ xóa nội dung, giữ mã băm (đã chốt, xem DEC-26). | MSG-SEC-04-E2 |
| ERR-ERR-01-E1 | UC-ERR-01 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-ERR-01-E1 |
| ERR-ERR-01-E2 | UC-ERR-01 | Hết thời gian giải → 'chưa xác định'. | MSG-ERR-01-E2 |
| ERR-ERR-02-E1 | UC-ERR-02 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-ERR-02-E1 |
| ERR-RCN-01-E1 | UC-RCN-01 | Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. | MSG-RCN-01-E1 |
| ERR-RCN-01-E2 | UC-RCN-01 | Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. | MSG-RCN-01-E2 |
| ERR-RCN-02-E1 | UC-RCN-02 | Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. | MSG-RCN-02-E1 |
| ERR-KNW-01-E1 | UC-KNW-01 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-KNW-01-E1 |
| ERR-KNW-02-E1 | UC-KNW-02 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-KNW-02-E1 |
| ERR-KNW-03-E1 | UC-KNW-03 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-KNW-03-E1 |
| ERR-KNW-04-E1 | UC-KNW-04 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-KNW-04-E1 |
| ERR-KNW-04-E2 | UC-KNW-04 | Reviewer trùng Editor → chặn. | MSG-KNW-04-E2 |
| ERR-KNW-05-E1 | UC-KNW-05 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-KNW-05-E1 |
| ERR-KNW-05-E2 | UC-KNW-05 | Metadata hết hạn → chặn. | MSG-KNW-05-E2 |
| ERR-IMP-01-E1 | UC-IMP-01 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-IMP-01-E1 |
| ERR-IMP-02-E1 | UC-IMP-02 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-IMP-02-E1 |
| ERR-AIS-01-E1 | UC-AIS-01 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-AIS-01-E1 |
| ERR-AIS-02-E1 | UC-AIS-02 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-AIS-02-E1 |
| ERR-AIS-03-E1 | UC-AIS-03 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-AIS-03-E1 |
| ERR-ADM-01-E1 | UC-ADM-01 | Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. | MSG-ADM-01-E1 |
| ERR-ADM-02-E1 | UC-ADM-02 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-ADM-02-E1 |
| ERR-ADM-03-E1 | UC-ADM-03 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-ADM-03-E1 |
| ERR-ADM-04-E1 | UC-ADM-04 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-ADM-04-E1 |
| ERR-ADM-05-E1 | UC-ADM-05 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-ADM-05-E1 |
| ERR-ADM-06-E1 | UC-ADM-06 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-ADM-06-E1 |
| ERR-ADM-07-E1 | UC-ADM-07 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-ADM-07-E1 |
| ERR-AUD-01-E1 | UC-AUD-01 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-AUD-01-E1 |
| ERR-AUD-02-E1 | UC-AUD-02 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-AUD-02-E1 |
| ERR-AUD-03-E1 | UC-AUD-03 | Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing). | MSG-AUD-03-E1 |
| ERR-AUD-04-E1 | UC-AUD-04 | Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập. | MSG-AUD-04-E1 |

**Thông báo chung theo nguyên tắc nền tảng `[BRD]`:** "Chưa đủ dữ liệu" (thiếu dữ liệu ≠ 0); "Permission denied – không lộ nội dung" khi grant hết hạn/bị thu hồi; "Ngoại tuyến – thao tác được xếp hàng" khi cần máy chủ; "Bản dịch chưa được chuyên gia xác nhận" cho bản dịch hỗ trợ.

## 18. Security và Audit Logging

**18.1 Phân quyền theo Role × UC:** xem `02_Ma_tran_Role_UC` và "Phân quyền" từng FR (mục 8). Quy tắc chung: User chỉ dữ liệu của mình (Z0); Specialist chỉ ca/trường trong grant còn hạn; Admin không đọc nội dung hồ sơ cá nhân.

**18.2 Yêu cầu nhật ký có căn cứ trong BRD:**

| UC | Tên | Yêu cầu nhật ký (trích từ mô tả) |
|---|---|---|
| UC-AUT-02 | Đăng ký, đăng nhập & quản lý phiên theo role | mọi truy cập đặc quyền được ghi nhật ký |
| UC-DSH-01 | Xem tổng quan hành trình & việc cần làm | Dashboard hiển thị các giai đoạn hành trình (Trước khi sang → Ký hợp đồng → Đang làm việc → Lương và quyền → Về nước), tiến độ hồ sơ, kỳ lương hiện tại, giờ làm thêm, thực nhận, kết quả đối chiếu theo |
| UC-CON-01 | Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị | Hệ thống lưu bản gốc, tính mã băm và ghi vào Evidence Log |
| UC-LOG-02 | Đính kèm bằng chứng cho sự kiện giờ làm | Ghi vào chuỗi mã băm Evidence Log |
| UC-LOG-03 | Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo | User mở Nhật ký giờ làm |
| UC-PAY-01 | Nhập phiếu lương và trích xuất thành phần | ghi vào Evidence Log |
| UC-PAY-03 | Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu | Hệ thống ghi nhật ký |
| UC-EVI-03 | Lập và xuất Case Pack (gói chứng cứ có chọn lọc) | User chọn từng mục đưa vào gói (kết quả kiểm tra lương, điều khoản, ảnh phiếu gốc, nhật ký giờ), xem trước bản đã che dữ liệu nhạy cảm |
| UC-SHR-01 | Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE) | E3: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-SHR-02 | Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra | User xem nhật ký (thời điểm, nội dung, đích, kết quả), thu hồi grant bất kỳ lúc nào |
| UC-LEG-01 | Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm | Ghi mỗi lần tra cứu vào nhật ký bằng chứng |
| UC-SUP-01 | Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ | E2: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-SUP-03 | Tiếp nhận ca và phân loại hàng đợi | ghi nhật ký tiếp nhận |
| UC-SUP-04 | Phân công, đặt ưu tiên và chuyển ca | mọi chuyển giao ghi nhật ký |
| UC-SUP-05 | Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm | ghi nhật ký mở ca |
| UC-SUP-06 | Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant | E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-SUP-07 | Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng | lịch sử tin nhắn ghi nhật ký |
| UC-SUP-08 | Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói | E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-SUP-09 | Rà soát lịch chuyển tiếp và phản ví dụ | E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-SUP-11 | Chuyển ca cho chuyên gia pháp lý và nhận ý kiến | Ý kiến gắn vào ca, ghi nhật ký |
| UC-SUP-12 | Đóng/mở lại ca và báo cáo ca | E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-SUP-13 | Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức | E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-CST-01 | Ghi nhận và phân loại chi phí di cư | đưa vào Evidence Log |
| UC-DBT-04 | Mời người thân và cấp quyền xem theo từng mục | hợp đồng, nhật ký, vấn đề pháp lý không chia sẻ mặc định |
| UC-DBT-05 | Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập | xem nhật ký (xem 'Kết quả kiểm tra lương', chỉ đọc không tải) |
| UC-DBT-06 | Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ | E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-RAD-02 | Gửi báo cáo ẩn danh qua Cổng gửi ra | mã băm gói ghi vào Nhật ký bằng chứng |
| UC-RAD-04 | Quản trị chính sách Wage Radar | ghi nhật ký audit |
| UC-RAD-05 | Tổng hợp và công bố tín hiệu theo ngưỡng | ghi nhật ký tổng hợp |
| UC-ERR-02 | Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau | mỗi bằng chứng mới tính lại khoảng và ghi nhật ký |
| UC-KNW-01 | Quản lý nguồn luật và dữ liệu Global | E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-IMP-02 | Xem phản ví dụ và quyết định phát hành | E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-AIS-01 | Giám sát chất lượng AI và GuardProof | E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-ADM-01 | Xem dashboard hệ thống và giám sát vận hành | A1: — E1: Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối |
| UC-ADM-03 | Đăng ký tổ chức và xác minh chuyên viên | tạo nhật ký |
| UC-ADM-04 | Phân quyền role và permission | [Security & Audit] Nhật ký/chính sách |
| UC-ADM-06 | Theo dõi hàng đợi và xử lý sự cố vận hành | [Security & Audit] Nhật ký/chính sách |
| UC-AUD-01 | Xem và điều tra nhật ký kiểm toán | Đọc nhật ký không chỉnh sửa được, lọc, cảnh báo bất thường, rà soát định kỳ |
| UC-AUD-02 | Quản lý chính sách đồng ý và bảo mật | Nhật ký/chính sách |
| UC-AUD-03 | Quản lý khóa ký và hạn metadata | [Security & Audit] Nhật ký/chính sách |
| UC-AUD-04 | Xử lý sự cố bảo mật | Nhật ký/chính sách |

**18.3 Chi tiết bản ghi nhật ký** (trường, thời hạn lưu, quyền xem, chống sửa): chỉ nhật ký kiểm toán được nêu "không chỉnh sửa được" (Bảng 26); các nội dung còn lại **CẦN XÁC NHẬN**.

## 19. Traceability Matrix (BRD → SRS)

| FR (BRD) | UC | Mục SRS | BR | Màn hình (§10) | CRUD/Data | Luồng (§13) | Quyết định | Test case (§21) |
|---|---|---|---|---|---|---|---|---|
| FR-AUT-01 | UC-AUT-01 | §8, §9 | BR-AUT-01, BR-AUT-02, BR-AUT-03, BR-AUT-04, BR-AUT-05, BR-AUT-06, BR-AUT-07, BR-AUT-09, BR-AUT-10, BR-AUT-12 | HX01 | §11, §14 | FL-01 | DEC-01 | TC-AUT-01-* |
| FR-AUT-02 | UC-AUT-02 | §8, §9 | BR-AUT-01, BR-AUT-13, BR-AUT-14 | HX01, HX14 | §11, §14 | FL-06 | DEC-02 | TC-AUT-02-* |
| FR-AUT-03 | UC-AUT-03 | §8, §9 | BR-AUT-04, BR-AUT-05, BR-AUT-06, BR-AUT-07, BR-AUT-08, BR-AUT-11, BR-AUT-12 | HX02 | §11, §14 | FL-07 | DEC-03 | TC-AUT-03-* |
| FR-AUT-04 | UC-AUT-04 | §8, §9 | BR-AUT-01, BR-AUT-02, BR-AUT-15, BR-AUT-16, BR-AUT-17 | HX13 | §11, §14 | FL-15 | DEC-04 | TC-AUT-04-* |
| FR-AUT-05 | UC-AUT-05 | §8, §9 | BR-ADM-03, BR-ADM-06, BR-AUT-18, BR-AUT-19, BR-AUT-20 | HX14 | §11, §14 | FL-15 | DEC-05 | TC-AUT-05-* |
| FR-DSH-01 | UC-DSH-01 | §8, §9 | BR-AUT-12, BR-DSH-04, BR-DSH-05, BR-DSH-06, BR-LOG-10, BR-LOG-11, BR-PAY-13, BR-EVI-06 | H01, H25, H26 | §11, §14 | FL-10 | DEC-06 | TC-DSH-01-* |
| FR-DSH-02 | UC-DSH-02 | §8, §9 | BR-DSH-01, BR-DSH-02, BR-DSH-03 | HX03, HX20, HX31 | §11, §14 | FL-01, FL-03, FL-07 | DEC-07 | TC-DSH-02-* |
| FR-DSH-03 | UC-DSH-03 | §8, §9 | BR-DSH-07, BR-DSH-08, BR-DSH-09, BR-DSH-10 | HX31 | §11, §14 | FL-15 | DEC-08 | TC-DSH-03-* |
| FR-CON-01 | UC-CON-01 | §8, §9 | BR-CON-01, BR-CON-02, BR-CON-03, BR-CON-04, BR-CON-05, BR-CON-06, BR-CON-07, BR-CON-08, BR-CON-09, BR-CON-10, BR-CON-11, BR-CON-12, BR-CON-13, BR-CON-14 | H02 | §11, §14 | FL-01 | DEC-09 | TC-CON-01-* |
| FR-CON-02 | UC-CON-02 | §8, §9 | BR-CON-06, BR-CON-07, BR-CON-09, BR-CON-13, BR-CON-14, BR-CON-16 | H02 | §11, §14 | FL-10 | — | TC-CON-02-* |
| FR-CON-03 | UC-CON-03 | §8, §9 | BR-CON-03, BR-CON-13, BR-CON-15 | HX04 | §11, §14 | FL-10 | DEC-10 | TC-CON-03-* |
| FR-CON-04 | UC-CON-04 | §8, §9 | BR-CON-02, BR-CON-06, BR-CON-12, BR-TWN-10 | HX04 | §11, §14 | FL-10 | DEC-18 | TC-CON-04-* |
| FR-LOG-01 | UC-LOG-01 | §8, §9 | BR-LOG-01, BR-LOG-02, BR-LOG-03, BR-LOG-04, BR-LOG-05, BR-LOG-06, BR-LOG-07, BR-LOG-09 | H08 | §11, §14 | FL-01 | DEC-11 | TC-LOG-01-* |
| FR-LOG-02 | UC-LOG-02 | §8, §9 | BR-LOG-07, BR-LOG-08, BR-EVI-03, BR-EVI-05 | H04, H08 | §11, §14 | FL-08 | — | TC-LOG-02-* |
| FR-LOG-03 | UC-LOG-03 | §8, §9 | BR-LOG-06, BR-LOG-07, BR-LOG-10, BR-LOG-11 | H01, H08, H25 | §11, §14 | FL-10 | — | TC-LOG-03-* |
| FR-LOG-04 | UC-LOG-04 | §8, §9 | BR-LOG-03, BR-LOG-04, BR-LOG-12, BR-LOG-13 | HX05 | §11, §14 | FL-10 | DEC-18 | TC-LOG-04-* |
| FR-PAY-01 | UC-PAY-01 | §8, §9 | BR-PAY-01, BR-PAY-02, BR-PAY-03, BR-PAY-04, BR-PAY-05, BR-PAY-06, BR-PAY-07, BR-PAY-08, BR-PAY-09, BR-PAY-10, BR-PAY-11, BR-PAY-12 | H03 | §11, §14 | FL-01 | DEC-12 | TC-PAY-01-* |
| FR-PAY-02 | UC-PAY-02 | §8, §9 | BR-LOG-10, BR-LOG-11, BR-PAY-13, BR-PAY-14, BR-PAY-15, BR-PAY-16 | H01, H03, H25 | §11, §14 | FL-01 | DEC-13 | TC-PAY-02-* |
| FR-PAY-03 | UC-PAY-03 | §8, §9 | BR-PAY-13, BR-PAY-17, BR-AGT-04 | H03 | §11, §14 | FL-10 | — | TC-PAY-03-* |
| FR-PAY-04 | UC-PAY-04 | §8, §9 | BR-LOG-12, BR-PAY-16, BR-GRD-02 | — | §11, §14 | FL-08 | DEC-18 | TC-PAY-04-* |
| FR-GRD-01 | UC-GRD-01 | §8, §9 | BR-GRD-01, BR-GRD-02, BR-GRD-03, BR-GRD-04, BR-GRD-05, BR-GRD-06 | H03, H07, H21 | §11, §14 | FL-01 | DEC-14 | TC-GRD-01-* |
| FR-EVI-01 | UC-EVI-01 | §8, §9 | BR-EVI-01, BR-EVI-02, BR-EVI-03, BR-EVI-04, BR-EVI-05, BR-EVI-06, BR-EVI-07 | H04 | §11, §14 | FL-10 | — | TC-EVI-01-* |
| FR-EVI-02 | UC-EVI-02 | §8, §9 | BR-EVI-05, BR-EVI-06, BR-EVI-07, BR-EVI-08 | H04, H25 | §11, §14 | FL-10 | — | TC-EVI-02-* |
| FR-EVI-03 | UC-EVI-03 | §8, §9 | BR-EVI-10, BR-EVI-11, BR-EVI-12, BR-EVI-13 | H04 | §11, §14 | FL-01, FL-02 | DEC-15 | TC-EVI-03-* |
| FR-EVI-04 | UC-EVI-04 | §8, §9 | BR-LOG-13, BR-EVI-03, BR-EVI-09 | HX11 | §11, §14 | FL-10 | DEC-18, DEC-26 | TC-EVI-04-* |
| FR-SHR-01 | UC-SHR-01 | §8, §9 | BR-SHR-01, BR-SHR-02, BR-SHR-03, BR-SHR-04, BR-SHR-05, BR-SHR-06, BR-SHR-07 | H04, H07, H18 | §11, §14 | FL-01, FL-02 | DEC-15 | TC-SHR-01-* |
| FR-SHR-02 | UC-SHR-02 | §8, §9 | BR-SHR-04, BR-SHR-06, BR-SHR-08 | H18 | §11, §14 | FL-02 | DEC-15 | TC-SHR-02-* |
| FR-LEG-01 | UC-LEG-01 | §8, §9 | BR-LEG-01, BR-LEG-02, BR-LEG-03, BR-LEG-04, BR-LEG-05, BR-LEG-06, BR-KNW-11 | H06 | §11, §14 | FL-12 | DEC-13 | TC-LEG-01-* |
| FR-LEG-02 | UC-LEG-02 | §8, §9 | BR-LEG-05, BR-LEG-06, BR-KNW-14 | H06 | §11, §14 | FL-03 | DEC-17 | TC-LEG-02-* |
| FR-LEG-03 | UC-LEG-03 | §8, §9 | BR-GRD-02, BR-LEG-05 | HX09 | §11, §14 | FL-03 | DEC-18 | TC-LEG-03-* |
| FR-AGT-01 | UC-AGT-01 | §8, §9 | BR-GRD-02, BR-AGT-01, BR-AGT-02, BR-AGT-03 | H07, HX07 | §11, §14 | FL-12 | — | TC-AGT-01-* |
| FR-AGT-02 | UC-AGT-02 | §8, §9 | BR-PAY-17, BR-AGT-04 | H03, H07 | §11, §14 | FL-12 | — | TC-AGT-02-* |
| FR-AGT-03 | UC-AGT-03 | §8, §9 | BR-AGT-05, BR-ADM-11 | HX08 | §11, §14 | FL-12 | DEC-18 | TC-AGT-03-* |
| FR-SUP-01 | UC-SUP-01 | §8, §9 | BR-SHR-01, BR-SUP-01, BR-SUP-02 | H07, HX06 | §11, §14 | FL-01 | DEC-18 | TC-SUP-01-* |
| FR-SUP-02 | UC-SUP-02 | §8, §9 | BR-SUP-02, BR-SUP-06 | H17, HX06 | §11, §14 | FL-01 | DEC-18, DEC-31 | TC-SUP-02-* |
| FR-SUP-03 | UC-SUP-03 | §8, §9 | BR-SUP-01, BR-SUP-02, BR-SUP-04, BR-SUP-05 | H13, H17 | §11, §14 | FL-01 | — | TC-SUP-03-* |
| FR-SUP-04 | UC-SUP-04 | §8, §9 | BR-SUP-02, BR-SUP-03, BR-SUP-04 | HX15 | §11, §14 | FL-01 | DEC-18, DEC-38 | TC-SUP-04-* |
| FR-SUP-05 | UC-SUP-05 | §8, §9 | BR-EVI-12, BR-SHR-05, BR-SUP-05 | H13 | §11, §14 | FL-01, FL-02 | — | TC-SUP-05-* |
| FR-SUP-06 | UC-SUP-06 | §8, §9 | BR-PAY-13, BR-GRD-02, BR-SUP-02 | H13, H21 | §11, §14 | FL-01 | — | TC-SUP-06-* |
| FR-SUP-07 | UC-SUP-07 | §8, §9 | BR-SUP-02, BR-SUP-06, BR-SUP-07 | H17 | §11, §14 | FL-01, FL-07 | DEC-34 | TC-SUP-07-* |
| FR-SUP-08 | UC-SUP-08 | §8, §9 | BR-GRD-02, BR-EVI-07, BR-SUP-09 | H21 | §11, §14 | FL-01 | — | TC-SUP-08-* |
| FR-SUP-09 | UC-SUP-09 | §8, §9 | BR-RCN-08, BR-RCN-09 | H24 | §11, §14 | FL-07 | — | TC-SUP-09-* |
| FR-SUP-10 | UC-SUP-10 | §8, §9 | BR-LEG-01, BR-LEG-04 | H13 | §11, §14 | FL-12 | DEC-18 | TC-SUP-10-* |
| FR-SUP-11 | UC-SUP-11 | §8, §9 | BR-SUP-02, BR-SUP-08, BR-ADM-06 | HX16 | §11, §14 | FL-01 | DEC-18 | TC-SUP-11-* |
| FR-SUP-12 | UC-SUP-12 | §8, §9 | BR-SUP-02, BR-SUP-09 | H21, HX18 | §11, §14 | FL-01 | DEC-41 | TC-SUP-12-* |
| FR-SUP-13 | UC-SUP-13 | §8, §9 | BR-SUP-02, BR-SUP-07, BR-ADM-03 | H13, HX19 | §11, §14 | FL-01 | DEC-18 | TC-SUP-13-* |
| FR-SUP-14 | UC-SUP-14 | §8, §9 | BR-AUT-03, BR-AUT-04, BR-ADM-11, BR-SUP-10, BR-SUP-11, BR-SUP-12, BR-SUP-13 | HX07 | §11, §14 | FL-15 | DEC-19 | TC-SUP-14-* |
| FR-TWN-01 | UC-TWN-01 | §8, §9 | BR-TWN-01, BR-TWN-02, BR-TWN-03, BR-TWN-04, BR-TWN-05, BR-TWN-06, BR-TWN-07, BR-TWN-08, BR-TWN-09 | H05 | §11, §14 | FL-11 | DEC-20 | TC-TWN-01-* |
| FR-TWN-02 | UC-TWN-02 | §8, §9 | BR-CON-06, BR-TWN-02, BR-TWN-10 | HX10 | §11, §14 | FL-11 | DEC-18 | TC-TWN-02-* |
| FR-CST-01 | UC-CST-01 | §8, §9 | BR-CST-01, BR-CST-02, BR-CST-03, BR-CST-04, BR-CST-05, BR-CST-06, BR-CST-07 | H09 | §11, §14 | FL-11 | — | TC-CST-01-* |
| FR-CST-02 | UC-CST-02 | §8, §9 | BR-CST-07, BR-CST-08 | H09 | §11, §14 | FL-11 | DEC-13 | TC-CST-02-* |
| FR-DBT-01 | UC-DBT-01 | §8, §9 | BR-DBT-01, BR-DBT-02, BR-DBT-03, BR-DBT-04, BR-DBT-05 | H10 | §11, §14 | FL-11 | — | TC-DBT-01-* |
| FR-DBT-02 | UC-DBT-02 | §8, §9 | BR-TWN-08, BR-DBT-06, BR-DBT-07, BR-DBT-08, BR-DBT-09 | H10 | §11, §14 | FL-11 | DEC-22 | TC-DBT-02-* |
| FR-DBT-03 | UC-DBT-03 | §8, §9 | BR-TWN-09, BR-DBT-13 | H05, H10 | §11, §14 | FL-11 | DEC-18 | TC-DBT-03-* |
| FR-DBT-04 | UC-DBT-04 | §8, §9 | BR-SHR-06, BR-DBT-10, BR-DBT-11, BR-DBT-12 | H16, H26 | §11, §14 | FL-05 | — | TC-DBT-04-* |
| FR-DBT-05 | UC-DBT-05 | §8, §9 | BR-SHR-06, BR-DBT-12 | H16 | §11, §14 | FL-05 | — | TC-DBT-05-* |
| FR-DBT-06 | UC-DBT-06 | §8, §9 | BR-SHR-04, BR-DBT-11 | HX12 | §11, §14 | FL-05 | DEC-15, DEC-18 | TC-DBT-06-* |
| FR-RAD-01 | UC-RAD-01 | §8, §9 | BR-RAD-01, BR-RAD-02, BR-RAD-03, BR-RAD-04, BR-RAD-05, BR-RAD-06, BR-RAD-07, BR-RAD-08, BR-RAD-09, BR-RAD-10 | H11 | §11, §14 | FL-04 | DEC-23 | TC-RAD-01-* |
| FR-RAD-02 | UC-RAD-02 | §8, §9 | BR-SHR-08, BR-RAD-01, BR-RAD-08, BR-RAD-10, BR-RAD-12 | H11, H18 | §11, §14 | FL-04 | — | TC-RAD-02-* |
| FR-RAD-03 | UC-RAD-03 | §8, §9 | BR-RAD-09, BR-RAD-11 | H12, HX17 | §11, §14 | FL-04 | DEC-18 | TC-RAD-03-* |
| FR-RAD-04 | UC-RAD-04 | §8, §9 | BR-RAD-08, BR-RAD-09, BR-RAD-10, BR-RAD-12 | HX24 | §11, §14 | FL-04 | DEC-18, DEC-32 | TC-RAD-04-* |
| FR-RAD-05 | UC-RAD-05 | §8, §9 | BR-RAD-09, BR-RAD-10, BR-RAD-11 | H12 | §11, §14 | FL-04 | DEC-42 | TC-RAD-05-* |
| FR-SEC-01 | UC-SEC-01 | §8, §9 | BR-AUT-13, BR-SEC-01, BR-SEC-03 | H18, H26, HX13 | §11, §14 | FL-13 | — | TC-SEC-01-* |
| FR-SEC-02 | UC-SEC-02 | §8, §9 | BR-SEC-02, BR-SEC-03 | H18 | §11, §14 | FL-13 | — | TC-SEC-02-* |
| FR-SEC-03 | UC-SEC-03 | §8, §9 | BR-SEC-04, BR-SEC-05, BR-SEC-06 | H18, HX13 | §11, §14 | FL-13 | DEC-25, DEC-30 | TC-SEC-03-* |
| FR-SEC-04 | UC-SEC-04 | §8, §9 | BR-SEC-07, BR-SEC-08 | H18 | §11, §14 | FL-13 | DEC-26 | TC-SEC-04-* |
| FR-ERR-01 | UC-ERR-01 | §8, §9 | BR-ERR-01, BR-ERR-02, BR-ERR-03, BR-ERR-04, BR-ERR-05 | H19 | §11, §14 | FL-08 | DEC-27 | TC-ERR-01-* |
| FR-ERR-02 | UC-ERR-02 | §8, §9 | BR-ERR-06, BR-ERR-07, BR-ERR-08, BR-ERR-09 | H20 | §11, §14 | FL-08 | DEC-28 | TC-ERR-02-* |
| FR-RCN-01 | UC-RCN-01 | §8, §9 | BR-RCN-01, BR-RCN-02, BR-RCN-03, BR-RCN-04, BR-RCN-05, BR-RCN-06, BR-RCN-07, BR-RCN-08 | H23 | §11, §14 | FL-07 | DEC-18, DEC-39 | TC-RCN-01-* |
| FR-RCN-02 | UC-RCN-02 | §8, §9 | BR-RCN-08, BR-RCN-09 | H23 | §11, §14 | FL-07 | — | TC-RCN-02-* |
| FR-KNW-01 | UC-KNW-01 | §8, §9 | BR-KNW-01, BR-KNW-02, BR-KNW-03 | HX23 | §11, §14 | FL-03 | DEC-18 | TC-KNW-01-* |
| FR-KNW-02 | UC-KNW-02 | §8, §9 | BR-KNW-04, BR-KNW-05, BR-KNW-07, BR-KNW-08, BR-KNW-09, BR-KNW-11 | H14 | §11, §14 | FL-03 | — | TC-KNW-02-* |
| FR-KNW-03 | UC-KNW-03 | §8, §9 | BR-KNW-06, BR-KNW-09 | H14 | §11, §14 | FL-03 | — | TC-KNW-03-* |
| FR-KNW-04 | UC-KNW-04 | §8, §9 | BR-KNW-10, BR-KNW-12, BR-KNW-13 | H14, H22, H28 | §11, §14 | FL-03 | — | TC-KNW-04-* |
| FR-KNW-05 | UC-KNW-05 | §8, §9 | BR-KNW-10, BR-KNW-14, BR-AUD-07 | H14 | §11, §14 | FL-03 | DEC-18 | TC-KNW-05-* |
| FR-IMP-01 | UC-IMP-01 | §8, §9 | BR-IMP-01, BR-IMP-02, BR-IMP-03, BR-IMP-04 | H22 | §11, §14 | FL-03 | — | TC-IMP-01-* |
| FR-IMP-02 | UC-IMP-02 | §8, §9 | BR-IMP-05, BR-IMP-06 | H22 | §11, §14 | FL-03 | — | TC-IMP-02-* |
| FR-AIS-01 | UC-AIS-01 | §8, §9 | BR-AIS-05, BR-AIS-06 | H15 | §11, §14 | FL-09 | — | TC-AIS-01-* |
| FR-AIS-02 | UC-AIS-02 | §8, §9 | BR-AIS-01, BR-AIS-02, BR-AIS-03, BR-AIS-04 | H15 | §11, §14 | FL-09 | — | TC-AIS-02-* |
| FR-AIS-03 | UC-AIS-03 | §8, §9 | BR-AIS-05, BR-AIS-06 | H15 | §11, §14 | FL-09 | DEC-18 | TC-AIS-03-* |
| FR-ADM-01 | UC-ADM-01 | §8, §9 | BR-ADM-02, BR-AUD-08, BR-AUD-09 | H15, H27 | §11, §14 | FL-14 | DEC-18 | TC-ADM-01-* |
| FR-ADM-02 | UC-ADM-02 | §8, §9 | BR-ADM-01, BR-ADM-02, BR-ADM-03, BR-ADM-04 | HX21 | §11, §14 | FL-14 | DEC-18 | TC-ADM-02-* |
| FR-ADM-03 | UC-ADM-03 | §8, §9 | BR-ADM-03, BR-ADM-05, BR-ADM-06, BR-ADM-07 | H28, HX14, HX21 | §11, §14 | FL-06, FL-15 | DEC-18 | TC-ADM-03-* |
| FR-ADM-04 | UC-ADM-04 | §8, §9 | BR-ADM-01, BR-ADM-07 | HX22 | §11, §14 | FL-06 | DEC-18, DEC-32 | TC-ADM-04-* |
| FR-ADM-05 | UC-ADM-05 | §8, §9 | BR-ADM-08, BR-ADM-09, BR-ADM-10 | HX26 | §11, §14 | FL-14 | DEC-43 | TC-ADM-05-* |
| FR-ADM-06 | UC-ADM-06 | §8, §9 | BR-AUD-08, BR-AUD-09 | H27, HX27 | §11, §14 | FL-14 | — | TC-ADM-06-* |
| FR-ADM-07 | UC-ADM-07 | §8, §9 | BR-ADM-03, BR-ADM-11 | HX07, HX29 | §11, §14 | FL-14 | DEC-44 | TC-ADM-07-* |
| FR-AUD-01 | UC-AUD-01 | §8, §9 | BR-AUD-01, BR-AUD-02, BR-AUD-03 | H27, H28 | §11, §14 | FL-06, FL-09 | DEC-18 | TC-AUD-01-* |
| FR-AUD-02 | UC-AUD-02 | §8, §9 | BR-AUD-04, BR-AUD-05 | HX25 | §11, §14 | FL-13 | DEC-18 | TC-AUD-02-* |
| FR-AUD-03 | UC-AUD-03 | §8, §9 | BR-AUD-06, BR-AUD-07 | H14, H28, HX30 | §11, §14 | FL-03 | DEC-18 | TC-AUD-03-* |
| FR-AUD-04 | UC-AUD-04 | §8, §9 | BR-AUD-08, BR-AUD-09 | HX28 | §11, §14 | FL-14 | DEC-33, DEC-44 | TC-AUD-04-* |

**GAP → SRS:**

| GAP | UC liên quan | Xử lý trong SRS |
|---|---|---|
| GAP-001 | UC-AUT-01; UC-AUT-02 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung màn hình và luồng khôi phục không phụ thuộc email |
| GAP-002 | UC-AUT-03 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Thiết kế màn hình lịch sử bối cảnh |
| GAP-003 | — | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Thống nhất đánh số và bổ sung 4 hình còn thiếu |
| GAP-004 | UC-ADM-01…07 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung mockup Admin Operations |
| GAP-005 | UC-AUD-01…04 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung mockup |
| GAP-006 | UC-KNW-01 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Thiết kế Law Pack Studio |
| GAP-007 | UC-KNW-05 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung quy trình thu hồi |
| GAP-008 | UC-SUP-01; UC-SUP-02 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung mockup |
| GAP-009 | UC-SUP-04; UC-SUP-10; UC-SUP-11; UC-SUP-13 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung mockup |
| GAP-010 | UC-DBT-06 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Thiết kế màn hình người nhận |
| GAP-011 | UC-EVI-03; UC-SHR-01 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Thiết kế Consent Gateway UI |
| GAP-012 | UC-CON-03; UC-CON-04 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung |
| GAP-013 | UC-LEG-03 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung |
| GAP-014 | UC-AGT-03 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Chấp nhận UC-ADM-07 (Đề xuất) |
| GAP-015 | UC-DSH-02 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Định nghĩa danh mục thông báo |
| GAP-016 | UC-DSH-01 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Mô tả UC tìm kiếm toàn cục |
| GAP-017 | UC-SEC-03 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận mục đích và dữ liệu |
| GAP-018 | UC-ERR-02 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận có làm hay bỏ |
| GAP-019 | UC-LOG-01 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận |
| GAP-020 | UC-LOG-04 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung |
| GAP-021 | UC-PAY-02 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Thống nhất |
| GAP-022 | UC-PAY-01 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung |
| GAP-023 | UC-EVI-04; UC-SEC-04 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận chính sách |
| GAP-024 | UC-SUP-04 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận |
| GAP-025 | UC-SUP-12 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận |
| GAP-026 | UC-DBT-04 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận |
| GAP-027 | UC-RAD-01 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung nội dung giải thích |
| GAP-028 | UC-RAD-04 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung |
| GAP-029 | UC-RCN-01 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận mô hình dữ liệu |
| GAP-030 | UC-DSH-01 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Định nghĩa |
| GAP-031 | UC-TWN-01 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận |
| GAP-032 | UC-CST-02 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận phạm vi |
| GAP-033 | UC-SHR-01; UC-DBT-04 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Thống nhất |
| GAP-034 | UC-EVI-03 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận |
| GAP-035 | UC-SEC-04 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận |
| GAP-036 | UC-AUT-01 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận MVP |
| GAP-037 | — | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận danh sách role |
| GAP-038 | UC-KNW-04 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận |
| GAP-039 | UC-ADM-05 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận có trong MVP |
| GAP-040 | — | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận có làm không |
| GAP-041 | UC-AIS-03 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung |
| GAP-042 | — | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Xác nhận |
| GAP-043 | 33 UC (DSH-01, CON-02/03/04, LOG-03/04, PAY-03, EVI-01/02/04, LEG-01, AGT-01/02/03, SUP-10, TWN, CST, DBT-01/02/03, SEC, ADM-01/02/05/06/07, AUD-02/04) | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Đã bổ sung FL-10…FL-14 (suy luận từ UC hiện có, không thêm UC mới); PO/BA xác nhận trình tự bước |
| GAP-044 | FL-01…FL-09 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Đã điền từ luồng ngoại lệ E1 của UC đầu tiên trong bước (ghi mã UC nguồn); BA cần bổ sung nhánh ngoại lệ riêng của luồng nếu khác UC |
| GAP-045 | Xem 08_Ra_soat_Menu (MNX-01…MNX-31) | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Bổ sung màn hình theo 08_Ra_soat_Menu phần B; xác nhận từng mục |
| GAP-046 | UC-ADM-04; UC-AUD-03; UC-ADM-05 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Thiết kế 3 màn hình, nối vào UC-ADM-04, UC-AUD-03, UC-ADM-05 |
| GAP-047 | H25–H28 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Đã thêm H25–H28 vào 05_Lien_ket_Mockup; PO xác nhận bộ màn hình chính thức |
| GAP-048 | UC-AUT-04; UC-AUT-05; UC-DSH-03; UC-SUP-14 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Đã bổ sung 4 UC; phạm vi chốt tại DEC-01, 04, 05, 07, 08, 19 |
| GAP-049 | HX01–HX31 | Đã phản ánh qua FR/màn hình HX tương ứng; hướng chốt: Thiết kế UI/UX các màn hình HX theo thứ tự ưu tiên (Cao trước) |

## 20. Open Issues và Assumptions

**20.1 Vấn đề phát hiện khi chuyển BRD → SRS (cần làm rõ):**

| Mã | Vấn đề | Người xử lý |
|---|---|---|
| SI-01 | BRD chưa xác định khóa chính/khóa ngoại và quan hệ dữ liệu | Architect/SA xác nhận mô hình logic |
| SI-02 | 67 trường Text không có độ dài tối đa trong BRD | Chủ đầu tư/SA đặt độ dài |
| SI-03 | BRD không phân biệt "xem danh sách" và "xem chi tiết", không nêu phân trang/sắp xếp/lọc | UI/UX và SA xác nhận |
| SI-04 | Xóa mềm hay cứng chưa xác định (trừ xóa dữ liệu người dùng: giữ mã băm) | SA xác nhận |
| SI-05 | Xử lý thay đổi đồng thời chưa nêu | SA xác nhận |
| SI-06 | Không có endpoint/API/lỗi/timeout cho tích hợp | Architect xác nhận |
| SI-07 | Không có thiết kế cho 31 màn hình HX; mockup 29 bảng vs 24 hình báo cáo (GAP-047) | UI/UX thiết kế |
| SI-08 | NFR hiệu năng, sẵn sàng, sao lưu RPO/RTO, tương thích chưa có số liệu | Chủ đầu tư |
| SI-09 | 14 quyết định "Mặc định BA (cấu hình được)" chưa được chủ đầu tư nghiệm thu (xem BRD mục 16) | Chủ đầu tư |
| SI-10 | Không có UC nhập hàng loạt (Import) nào trong BRD | Chủ đầu tư xác nhận có cần không |

**20.2 Danh sách thao tác còn thiếu theo CRUD** (xem dòng "Không có UC hỗ trợ" ở mục 11) cần xác nhận có chủ đích hay bổ sung.

**20.3 Assumptions:** (1) ngôn ngữ giao diện theo Language Pack; (2) chức năng nâng cấp H19–H24 thuộc giai đoạn 2; (3) ba role hệ thống như Bảng 4 báo cáo; (4) văn bản thông báo là đề xuất; (5) mọi giá trị "Mặc định BA" có thể cấu hình.

## 21. Tiêu chí nghiệm thu và kiểm thử

Mỗi FR có tối thiểu các test case: **TC-xxx-01** luồng chính, **TC-xxx-Ax** mỗi luồng thay thế, **TC-xxx-Ex** mỗi ngoại lệ, **TC-xxx-Vn** kiểm tra từng trường (hợp lệ/không hợp lệ/thiếu), **TC-xxx-P** phân quyền (đúng role được, sai role bị từ chối). Mô tả theo Given/When/Then; dữ liệu giá trị biên chi tiết lấy từ quy tắc trường ở mục 8/12.

### FR-AUT-01 – Onboarding & thiết lập hồ sơ ban đầu

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AUT-01-01 | Luồng chính | Given Cài đặt ứng dụng/truy cập web; chưa có hồ sơ. | When thực hiện đủ các bước luồng chính | Then Hồ sơ cục bộ và bối cảnh việc làm đầu tiên được tạo, dữ liệu nằm trên thiết bị. |
| TC-AUT-01-A1 | Luồng thay thế | Given Cài đặt ứng dụng/truy cập web; chưa có hồ sơ. | When Bỏ qua trường tùy chọn | Then hồ sơ vẫn tạo; các chức năng cần trường đó hiển thị 'chưa đủ dữ liệu'. |
| TC-AUT-01-A2 | Luồng thay thế | Given Cài đặt ứng dụng/truy cập web; chưa có hồ sơ. | When Người chuẩn bị di cư chưa có nơi làm việc | Then chọn quốc gia dự kiến, đánh dấu giai đoạn 'Trước khi sang'. |
| TC-AUT-01-E1 | Ngoại lệ | Given Cài đặt ứng dụng/truy cập web; chưa có hồ sơ. | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-AUT-01-E2 | Ngoại lệ | Given Cài đặt ứng dụng/truy cập web; chưa có hồ sơ. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-AUT-01-V1 | Trường F-AUT-001 | Given nhập Tên hiển thị | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: 1–100 ký tự; không bắt buộc là tên thật. |
| TC-AUT-01-V2 | Trường F-AUT-002 | Given nhập Ngôn ngữ giao diện | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack). |
| TC-AUT-01-V3 | Trường F-AUT-003 | Given nhập Quốc gia xuất phát | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục quốc gia (Global master data). User được phép bỏ qua. |
| TC-AUT-01-V4 | Trường F-AUT-004 | Given nhập Quốc gia nơi làm việc | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục quốc gia; quyết định Law Pack áp dụng. |
| TC-AUT-01-V5 | Trường F-AUT-005 | Given nhập Vùng/tỉnh/bang nơi làm việc | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục vùng của quốc gia đã chọn. |
| TC-AUT-01-V6 | Trường F-AUT-006 | Given nhập Ngành/nhóm việc làm | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục ngành (Industry Pack). |
| TC-AUT-01-V7 | Trường F-AUT-007 | Given nhập Tình trạng lưu trú/giấy phép lao động | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục tư cách của quốc gia; không bắt buộc, user có quyền bỏ qua. |
| TC-AUT-01-V8 | Trường F-AUT-009 | Given nhập Đơn vị tiền quê nhà | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mã ISO 4217. |
| TC-AUT-01-V9 | Trường F-AUT-010 | Given nhập Đơn vị tiền nơi làm việc | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mã ISO 4217. |
| TC-AUT-01-V10 | Trường F-AUT-012 | Given nhập Giai đoạn hành trình | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |
| TC-AUT-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AUT-02 – Đăng ký, đăng nhập & quản lý phiên theo role

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AUT-02-01 | Luồng chính | Given Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03). | When thực hiện đủ các bước luồng chính | Then Phiên hợp lệ theo role; mọi truy cập đặc quyền được ghi nhật ký. |
| TC-AUT-02-A1 | Luồng thay thế | Given Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03). | When User không có email ổn định | Then dùng phương án khôi phục không phụ thuộc email (đã chốt, xem DEC-02). |
| TC-AUT-02-A2 | Luồng thay thế | Given Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03). | When Người thân đăng nhập bằng tài khoản User qua lời mời (UC-DBT-06). | Then Người thân đăng nhập bằng tài khoản User qua lời mời (UC-DBT-06). |
| TC-AUT-02-E1 | Ngoại lệ | Given Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03). | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-AUT-02-E2 | Ngoại lệ | Given Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03). | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-AUT-02-E3 | Ngoại lệ | Given Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp (UC-ADM-03). | When Mất passkey và mã khôi phục | Then không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro. |
| TC-AUT-02-V1 | Trường F-AUT-013 | Given nhập Phương thức xác thực | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). |
| TC-AUT-02-V2 | Trường F-AUT-014 | Given nhập Mã tổ chức của tài khoản | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh. |
| TC-AUT-02-V3 | Trường F-AUT-001 | Given nhập Tên hiển thị | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: 1–100 ký tự; không bắt buộc là tên thật. |
| TC-AUT-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AUT-03 – Quản lý bối cảnh việc làm (EmploymentContext) theo thời gian

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AUT-03-01 | Luồng chính | Given Hồ sơ đã tạo (UC-AUT-01). | When thực hiện đủ các bước luồng chính | Then Bối cảnh mới có hiệu lực, lịch sử được giữ. |
| TC-AUT-03-A1 | Luồng thay thế | Given Hồ sơ đã tạo (UC-AUT-01). | When Sửa nhầm bối cảnh | Then tạo bản đính chính, không xóa lịch sử. |
| TC-AUT-03-E1 | Ngoại lệ | Given Hồ sơ đã tạo (UC-AUT-01). | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-AUT-03-E2 | Ngoại lệ | Given Hồ sơ đã tạo (UC-AUT-01). | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-AUT-03-V1 | Trường F-AUT-004 | Given nhập Quốc gia nơi làm việc | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục quốc gia; quyết định Law Pack áp dụng. |
| TC-AUT-03-V2 | Trường F-AUT-005 | Given nhập Vùng/tỉnh/bang nơi làm việc | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục vùng của quốc gia đã chọn. |
| TC-AUT-03-V3 | Trường F-AUT-006 | Given nhập Ngành/nhóm việc làm | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục ngành (Industry Pack). |
| TC-AUT-03-V4 | Trường F-AUT-007 | Given nhập Tình trạng lưu trú/giấy phép lao động | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục tư cách của quốc gia; không bắt buộc, user có quyền bỏ qua. |
| TC-AUT-03-V5 | Trường F-AUT-008 | Given nhập Hạn hiệu lực giấy phép | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Định dạng ngày ISO; không nhỏ hơn ngày bắt đầu hiệu lực (nếu có). |
| TC-AUT-03-V6 | Trường F-AUT-011 | Given nhập Ngày hiệu lực bối cảnh | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Không được trùng khoảng với bản ghi bối cảnh khác của cùng người; lưu lịch sử, không ghi đè. |
| TC-AUT-03-V7 | Trường F-AUT-012 | Given nhập Giai đoạn hành trình | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |
| TC-AUT-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AUT-04 – Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AUT-04-01 | Luồng chính | Given Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02). | When thực hiện đủ các bước luồng chính | Then Cài đặt mới có hiệu lực; kết quả phụ thuộc múi giờ được đánh dấu stale. |
| TC-AUT-04-A1 | Luồng thay thế | Given Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02). | When Ngôn ngữ chưa có Language Pack | Then dùng ngôn ngữ dự phòng và hiển thị nhãn bản dịch chưa được chuyên gia xác nhận. |
| TC-AUT-04-A2 | Luồng thay thế | Given Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02). | When Người dùng không có tài khoản máy chủ | Then mọi thay đổi chỉ lưu cục bộ. |
| TC-AUT-04-E1 | Ngoại lệ | Given Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02). | When Kênh Email chọn khi chưa có tài khoản | Then chặn và giải thích. |
| TC-AUT-04-E2 | Ngoại lệ | Given Đã có hồ sơ cục bộ (UC-AUT-01) hoặc đã đăng nhập (UC-AUT-02). | When Múi giờ không hợp lệ | Then giữ giá trị cũ, báo lỗi tại trường. |
| TC-AUT-04-V1 | Trường F-AUT-001 | Given nhập Tên hiển thị | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: 1–100 ký tự; không bắt buộc là tên thật. |
| TC-AUT-04-V2 | Trường F-AUT-002 | Given nhập Ngôn ngữ giao diện | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack). |
| TC-AUT-04-V3 | Trường F-AUT-015 | Given nhập Ngôn ngữ nơi làm việc | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mã BCP-47 thuộc Language Pack; dùng soạn bản nháp song ngữ; user được bỏ qua. |
| TC-AUT-04-V4 | Trường F-AUT-016 | Given nhập Múi giờ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục múi giờ IANA; ảnh hưởng ca qua nửa đêm và kỳ lương; mặc định theo thiết bị. |
| TC-AUT-04-V5 | Trường F-AUT-017 | Given nhập Kênh nhận thông báo | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trong ứng dụng / Đẩy / Email; Email chỉ khả dụng khi có tài khoản; mặc định Trong ứng dụng; nội dung thông báo luôn trun |
| TC-AUT-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AUT-05 – Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AUT-05-01 | Luồng chính | Given Đã đăng ký tài khoản (UC-AUT-02). | When thực hiện đủ các bước luồng chính | Then Hồ sơ xác minh được ghi nhận; trạng thái cập nhật. |
| TC-AUT-05-A1 | Luồng thay thế | Given Đã đăng ký tài khoản (UC-AUT-02). | When Admin yêu cầu bổ sung | Then trạng thái Cần bổ sung; chuyên viên nộp lại. |
| TC-AUT-05-A2 | Luồng thay thế | Given Đã đăng ký tài khoản (UC-AUT-02). | When Hồ sơ hết hạn | Then trạng thái Hết hạn; chặn nhận ca mới, ca đang mở giữ chế độ chỉ đọc đến khi gia hạn. |
| TC-AUT-05-E1 | Ngoại lệ | Given Đã đăng ký tài khoản (UC-AUT-02). | When Tổ chức chưa được xác minh | Then hồ sơ chờ xử lý tổ chức trước. |
| TC-AUT-05-E2 | Ngoại lệ | Given Đã đăng ký tài khoản (UC-AUT-02). | When Tài liệu không đọc được | Then yêu cầu tải lại. |
| TC-AUT-05-E3 | Ngoại lệ | Given Đã đăng ký tài khoản (UC-AUT-02). | When Bị từ chối | Then hiển thị ghi chú và không cấp quyền. |
| TC-AUT-05-V1 | Trường F-AUT-020 | Given nhập Tổ chức đề nghị liên kết | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phải trỏ tới tổ chức đã đăng ký (F-ADM-003) hoặc kèm yêu cầu đăng ký tổ chức mới. |
| TC-AUT-05-V2 | Trường F-ADM-003 | Given nhập Tên tổ chức | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất trong danh mục tổ chức. |
| TC-AUT-05-V3 | Trường F-ADM-006 | Given nhập Tư cách hành nghề/chứng nhận chuyên viên | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc với Legal Expert; file PDF/ảnh. |
| TC-AUT-05-V4 | Trường F-ADM-007 | Given nhập Role được gán | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |
| TC-AUT-05-V5 | Trường F-AUT-018 | Given nhập Trạng thái xác minh tư cách chuyên viên | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chưa nộp / Chờ xác minh / Cần bổ sung / Đã xác minh / Từ chối / Hết hạn; chỉ Admin được chuyển sang Đã xác minh hoặc Từ  |
| TC-AUT-05-V6 | Trường F-AUT-019 | Given nhập Ghi chú xác minh | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc khi trạng thái là Cần bổ sung hoặc Từ chối; tối đa 500 ký tự; không chứa dữ liệu hồ sơ ca. |
| TC-AUT-05-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-DSH-01 – Xem tổng quan hành trình & việc cần làm

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-DSH-01-01 | Luồng chính | Given Đã có hồ sơ; dữ liệu càng đầy đủ kết quả càng đầy đủ. | When thực hiện đủ các bước luồng chính | Then Không đổi dữ liệu nghiệp vụ. |
| TC-DSH-01-A1 | Luồng thay thế | Given Đã có hồ sơ; dữ liệu càng đầy đủ kết quả càng đầy đủ. | When Chưa có dữ liệu | Then hiển thị trạng thái empty kèm hướng dẫn thêm dữ liệu. |
| TC-DSH-01-E1 | Ngoại lệ | Given Đã có hồ sơ; dữ liệu càng đầy đủ kết quả càng đầy đủ. | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-DSH-01-E2 | Ngoại lệ | Given Đã có hồ sơ; dữ liệu càng đầy đủ kết quả càng đầy đủ. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-DSH-01-V1 | Trường F-DSH-006 | Given nhập Tiến độ hồ sơ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Dạng x/y mục; chỉ đọc, hệ thống tính. |
| TC-DSH-01-V2 | Trường F-DSH-004 | Given nhập Tên việc cần làm | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tối đa 200 ký tự; sinh từ kết quả kiểm tra hoặc do user thêm. |
| TC-DSH-01-V3 | Trường F-DSH-005 | Given nhập Hạn việc | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Không nhỏ hơn ngày tạo. |
| TC-DSH-01-V4 | Trường F-AUT-012 | Given nhập Giai đoạn hành trình | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước. |
| TC-DSH-01-V5 | Trường F-PAY-013 | Given nhập Trạng thái hạng mục đối chiếu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| TC-DSH-01-V6 | Trường F-LOG-010 | Given nhập Ngày bắt đầu kỳ lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| TC-DSH-01-V7 | Trường F-LOG-011 | Given nhập Ngày kết thúc kỳ lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Lớn hơn ngày bắt đầu. |
| TC-DSH-01-V8 | Trường F-EVI-006 | Given nhập Vị trí trong chuỗi | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tăng dần; sửa một mục làm đứt chuỗi. |
| TC-DSH-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-DSH-02 – Nhận & xử lý thông báo, cảnh báo có lý do

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-DSH-02-01 | Luồng chính | Given Sự kiện kích hoạt thuộc phạm vi quyền của người nhận. | When thực hiện đủ các bước luồng chính | Then Thông báo được ghi nhận trạng thái. |
| TC-DSH-02-A1 | Luồng thay thế | Given Sự kiện kích hoạt thuộc phạm vi quyền của người nhận. | When Người dùng tắt thông báo đẩy | Then chỉ hiển thị trong ứng dụng. |
| TC-DSH-02-E1 | Ngoại lệ | Given Sự kiện kích hoạt thuộc phạm vi quyền của người nhận. | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-DSH-02-E2 | Ngoại lệ | Given Sự kiện kích hoạt thuộc phạm vi quyền của người nhận. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-DSH-02-V1 | Trường F-DSH-001 | Given nhập Loại thông báo | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống. |
| TC-DSH-02-V2 | Trường F-DSH-002 | Given nhập Lý do hiển thị | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội. |
| TC-DSH-02-V3 | Trường F-DSH-003 | Given nhập Trạng thái thông báo | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mới / Đã đọc / Đã xử lý / Đã bỏ qua. |
| TC-DSH-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-DSH-03 – Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-DSH-03-01 | Luồng chính | Given Ứng dụng đang chạy. | When thực hiện đủ các bước luồng chính | Then Trạng thái hiển thị đúng; không đổi dữ liệu nghiệp vụ. |
| TC-DSH-03-A1 | Luồng thay thế | Given Ứng dụng đang chạy. | When Người dùng không có tài khoản máy chủ | Then ẩn phần đồng bộ, chỉ hiện trạng thái cục bộ. |
| TC-DSH-03-E1 | Ngoại lệ | Given Ứng dụng đang chạy. | When Đồng bộ lỗi nhiều lần | Then giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ. |
| TC-DSH-03-E2 | Ngoại lệ | Given Ứng dụng đang chạy. | When Quyền chia sẻ hết hạn khi ngoại tuyến | Then ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu. |
| TC-DSH-03-V1 | Trường F-DSH-007 | Given nhập Trạng thái kết nối | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trực tuyến / Ngoại tuyến / Hạn chế; do Local Core xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến. |
| TC-DSH-03-V2 | Trường F-DSH-008 | Given nhập Thời điểm đồng bộ gần nhất | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ISO 8601 UTC; để trống nếu chưa từng đồng bộ. |
| TC-DSH-03-V3 | Trường F-DSH-009 | Given nhập Số thao tác chờ đồng bộ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Số nguyên ≥ 0. |
| TC-DSH-03-V4 | Trường F-DSH-010 | Given nhập Nhãn trạng thái dữ liệu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0 (logic ba gi |
| TC-DSH-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-CON-01 – Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-CON-01-01 | Luồng chính | Given Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết. | When thực hiện đủ các bước luồng chính | Then Hợp đồng và điều khoản trích xuất được lưu cục bộ, chưa tin cậy cho tới khi xác nhận. |
| TC-CON-01-A1 | Luồng thay thế | Given Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết. | When Điều khoản không tìm thấy (ví dụ phí môi giới) | Then trạng thái 'Chưa đủ dữ liệu', không điểm tổng. |
| TC-CON-01-A2 | Luồng thay thế | Given Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết. | When Điều khoản giữ giấy tờ | Then gắn cờ cần rà soát (UC-LEG-01). |
| TC-CON-01-E1 | Ngoại lệ | Given Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết. | When Chữ viết/ngôn ngữ chưa được OCR hỗ trợ | Then trạng thái 'unsupported script', chuyển sang nhập tay. |
| TC-CON-01-E2 | Ngoại lệ | Given Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-CON-01-E3 | Ngoại lệ | Given Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết. | When Tệp độc hại/vượt tài nguyên | Then từ chối phân tích, báo lỗi, không thực thi nội dung nhúng. |
| TC-CON-01-V1 | Trường F-CON-001 | Given nhập Mã hợp đồng | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống sinh, duy nhất, bất biến. |
| TC-CON-01-V2 | Trường F-CON-002 | Given nhập Tệp hợp đồng (ảnh/PDF) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên. |
| TC-CON-01-V3 | Trường F-CON-003 | Given nhập Số phiên bản hợp đồng/phụ lục | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tăng dần theo từng hợp đồng; không ghi đè bản cũ. |
| TC-CON-01-V4 | Trường F-CON-004 | Given nhập Bên ký (bên sử dụng lao động) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trích xuất có nguồn; user xác nhận. |
| TC-CON-01-V5 | Trường F-CON-005 | Given nhập Thời hạn hợp đồng | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Có đơn vị (tháng/năm) hoặc ngày bắt đầu–kết thúc; user xác nhận. |
| TC-CON-01-V6 | Trường F-CON-006 | Given nhập Đơn vị lương và mức lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |
| TC-CON-01-V7 | Trường F-CON-007 | Given nhập Điều khoản tăng ca (giờ tối đa, hệ số) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trích xuất có nguồn; hệ số là số thập phân > 0. |
| TC-CON-01-V8 | Trường F-CON-008 | Given nhập Kỳ chốt công & ngày trả lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chốt ngày (1–31) và ngày trả; kỳ lương dùng khoảng nửa mở. |
| TC-CON-01-V9 | Trường F-CON-009 | Given nhập Điều khoản khấu trừ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền. |
| TC-CON-01-V10 | Trường F-CON-010 | Given nhập Điều khoản nghỉ phép | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Số ngày/năm. |
| TC-CON-01-V11 | Trường F-CON-011 | Given nhập Điều khoản chấm dứt/thông báo trước | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Số ngày báo trước. |
| TC-CON-01-V12 | Trường F-CON-012 | Given nhập Điều khoản phí/giữ giấy tờ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát. |
| TC-CON-01-V13 | Trường F-CON-013 | Given nhập Nguồn điều khoản (trang, dòng) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. |
| TC-CON-01-V14 | Trường F-CON-014 | Given nhập Trạng thái xác nhận điều khoản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính. |
| TC-CON-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-CON-02 – Xác nhận/sửa trường điều khoản và đối chiếu bản gốc

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-CON-02-01 | Luồng chính | Given Hợp đồng đã trích (UC-CON-01). | When thực hiện đủ các bước luồng chính | Then Điều khoản chuyển 'Đã xác nhận' có thể dùng trong PayGuard/Salary Twin. |
| TC-CON-02-A1 | Luồng thay thế | Given Hợp đồng đã trích (UC-CON-01). | When User không đồng ý với bản dịch | Then chỉ dựa vào bản gốc; bản dịch chưa được chuyên gia xác nhận có nhãn riêng. |
| TC-CON-02-E1 | Ngoại lệ | Given Hợp đồng đã trích (UC-CON-01). | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-CON-02-E2 | Ngoại lệ | Given Hợp đồng đã trích (UC-CON-01). | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-CON-02-V1 | Trường F-CON-014 | Given nhập Trạng thái xác nhận điều khoản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính. |
| TC-CON-02-V2 | Trường F-CON-013 | Given nhập Nguồn điều khoản (trang, dòng) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. |
| TC-CON-02-V3 | Trường F-CON-016 | Given nhập Bản dịch song ngữ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ hỗ trợ; luôn hiển thị đoạn gốc; bản dịch chưa được chuyên gia xác nhận phải gắn nhãn. |
| TC-CON-02-V4 | Trường F-CON-006 | Given nhập Đơn vị lương và mức lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |
| TC-CON-02-V5 | Trường F-CON-007 | Given nhập Điều khoản tăng ca (giờ tối đa, hệ số) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trích xuất có nguồn; hệ số là số thập phân > 0. |
| TC-CON-02-V6 | Trường F-CON-009 | Given nhập Điều khoản khấu trừ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền. |
| TC-CON-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-CON-03 – So sánh phiên bản hợp đồng/phụ lục theo điều khoản

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-CON-03-01 | Luồng chính | Given Có ít nhất hai phiên bản hợp đồng. | When thực hiện đủ các bước luồng chính | Then Kết quả so sánh được lưu kèm phiên bản. |
| TC-CON-03-A1 | Luồng thay thế | Given Có ít nhất hai phiên bản hợp đồng. | When Điều khoản không ghép được | Then nhãn 'Chưa ghép được', để user chọn thủ công. |
| TC-CON-03-E1 | Ngoại lệ | Given Có ít nhất hai phiên bản hợp đồng. | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-CON-03-E2 | Ngoại lệ | Given Có ít nhất hai phiên bản hợp đồng. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-CON-03-V1 | Trường F-CON-003 | Given nhập Số phiên bản hợp đồng/phụ lục | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tăng dần theo từng hợp đồng; không ghi đè bản cũ. |
| TC-CON-03-V2 | Trường F-CON-015 | Given nhập Loại thay đổi giữa hai phiên bản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thêm / Bỏ / Thay đổi / Chưa ghép được. |
| TC-CON-03-V3 | Trường F-CON-013 | Given nhập Nguồn điều khoản (trang, dòng) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc. |
| TC-CON-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-CON-04 – So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-CON-04-01 | Luồng chính | Given Có dự thảo hợp đồng/lời đề nghị. | When thực hiện đủ các bước luồng chính | Then Danh sách điểm cần làm rõ trước khi ký. |
| TC-CON-04-A1 | Luồng thay thế | Given Có dự thảo hợp đồng/lời đề nghị. | When Dự thảo thiếu điều khoản quan trọng | Then liệt kê 'Chưa đủ dữ liệu'. |
| TC-CON-04-E1 | Ngoại lệ | Given Có dự thảo hợp đồng/lời đề nghị. | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-CON-04-E2 | Ngoại lệ | Given Có dự thảo hợp đồng/lời đề nghị. | When Chữ viết/ngôn ngữ chưa được OCR hỗ trợ | Then trạng thái 'unsupported script', chuyển sang nhập tay. |
| TC-CON-04-V1 | Trường F-CON-002 | Given nhập Tệp hợp đồng (ảnh/PDF) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên. |
| TC-CON-04-V2 | Trường F-CON-006 | Given nhập Đơn vị lương và mức lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |
| TC-CON-04-V3 | Trường F-CON-012 | Given nhập Điều khoản phí/giữ giấy tờ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát. |
| TC-CON-04-V4 | Trường F-TWN-010 | Given nhập Quốc gia của lời đề nghị việc làm | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết. |
| TC-CON-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-LOG-01 – Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-LOG-01-01 | Luồng chính | Given Có hồ sơ và kỳ lương xác định. | When thực hiện đủ các bước luồng chính | Then Sự kiện được lưu; tổng giờ kỳ cập nhật. |
| TC-LOG-01-A1 | Luồng thay thế | Given Có hồ sơ và kỳ lương xác định. | When Ghi ngoại tuyến | Then lưu cục bộ, không cần mạng. |
| TC-LOG-01-A2 | Luồng thay thế | Given Có hồ sơ và kỳ lương xác định. | When Ca qua nửa đêm | Then tự cắt theo kỳ nửa mở. |
| TC-LOG-01-E1 | Ngoại lệ | Given Có hồ sơ và kỳ lương xác định. | When Ca trùng hoặc khoảng thời gian bất hợp lý | Then cảnh báo, user xác nhận lại. |
| TC-LOG-01-E2 | Ngoại lệ | Given Có hồ sơ và kỳ lương xác định. | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-LOG-01-V1 | Trường F-LOG-001 | Given nhập Mã sự kiện làm việc | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống sinh; duy nhất. |
| TC-LOG-01-V2 | Trường F-LOG-002 | Given nhập Loại sự kiện | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ca làm / Giờ nghỉ / Làm thêm / Nghỉ phép / Sự kiện khác. |
| TC-LOG-01-V3 | Trường F-LOG-003 | Given nhập Thời điểm bắt đầu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm. |
| TC-LOG-01-V4 | Trường F-LOG-004 | Given nhập Thời điểm kết thúc | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý. |
| TC-LOG-01-V5 | Trường F-LOG-005 | Given nhập Múi giờ IANA | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Giá trị IANA hợp lệ (vd Asia/Tokyo). |
| TC-LOG-01-V6 | Trường F-LOG-006 | Given nhập Thời lượng (giờ) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống tính; chỉ đọc. |
| TC-LOG-01-V7 | Trường F-LOG-007 | Given nhập Mức nguồn | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |
| TC-LOG-01-V8 | Trường F-LOG-009 | Given nhập Ghi chú sự kiện | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tối đa 500 ký tự. |
| TC-LOG-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-LOG-02 – Đính kèm bằng chứng cho sự kiện giờ làm

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-LOG-02-01 | Luồng chính | Given Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp. | When thực hiện đủ các bước luồng chính | Then Bằng chứng gắn vào sự kiện. |
| TC-LOG-02-A1 | Luồng thay thế | Given Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp. | When Tin nhắn dán không có ngày | Then hệ thống yêu cầu user bổ sung ngày trước khi lưu. |
| TC-LOG-02-A2 | Luồng thay thế | Given Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp. | When Một bằng chứng dùng cho nhiều sự kiện | Then user chọn nhiều ngày để liên kết. |
| TC-LOG-02-A3 | Luồng thay thế | Given Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp. | When User bỏ qua bằng chứng | Then sự kiện giữ mức nguồn "tự khai". |
| TC-LOG-02-E1 | Ngoại lệ | Given Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp. | When Chữ viết/ngôn ngữ chưa được OCR hỗ trợ | Then trạng thái 'unsupported script', chuyển sang nhập tay. |
| TC-LOG-02-E2 | Ngoại lệ | Given Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-LOG-02-V1 | Trường F-LOG-008 | Given nhập Bằng chứng đính kèm (ảnh bảng chấm công/tin nhắn) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ảnh/văn bản; liên kết tới Evidence Vault. |
| TC-LOG-02-V2 | Trường F-EVI-003 | Given nhập Tệp chứng cứ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. |
| TC-LOG-02-V3 | Trường F-EVI-005 | Given nhập Mã băm nội dung | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống sinh sau khi chuẩn hóa nội dung. |
| TC-LOG-02-V4 | Trường F-LOG-007 | Given nhập Mức nguồn | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |
| TC-LOG-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-LOG-03 – Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-LOG-03-01 | Luồng chính | Given Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm. | When thực hiện đủ các bước luồng chính | Then Không đổi dữ liệu. |
| TC-LOG-03-A1 | Luồng thay thế | Given Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm. | When Giờ ngoài kỳ | Then đẩy sang kỳ kế tiếp và đánh dấu. |
| TC-LOG-03-A2 | Luồng thay thế | Given Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm. | When Chưa nhập phiếu lương | Then chỉ hiển thị tổng giờ, không hiển thị chênh lệch. |
| TC-LOG-03-A3 | Luồng thay thế | Given Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm. | When Có ngày thiếu dữ liệu | Then hiển thị "Chưa đủ dữ liệu", không coi là 0 giờ. |
| TC-LOG-03-E1 | Ngoại lệ | Given Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-LOG-03-V1 | Trường F-LOG-010 | Given nhập Ngày bắt đầu kỳ lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| TC-LOG-03-V2 | Trường F-LOG-011 | Given nhập Ngày kết thúc kỳ lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Lớn hơn ngày bắt đầu. |
| TC-LOG-03-V3 | Trường F-LOG-006 | Given nhập Thời lượng (giờ) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống tính; chỉ đọc. |
| TC-LOG-03-V4 | Trường F-LOG-007 | Given nhập Mức nguồn | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức. |
| TC-LOG-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-LOG-04 – Hiệu chỉnh sự kiện sau khi khóa kỳ

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-LOG-04-01 | Luồng chính | Given Kỳ đã khóa. | When thực hiện đủ các bước luồng chính | Then Bản hiệu chỉnh được lưu; kết quả cũ còn nguyên. |
| TC-LOG-04-A1 | Luồng thay thế | Given Kỳ đã khóa. | When User hủy hiệu chỉnh | Then không thay đổi. |
| TC-LOG-04-E1 | Ngoại lệ | Given Kỳ đã khóa. | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-LOG-04-V1 | Trường F-LOG-013 | Given nhập Lý do hiệu chỉnh | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ. |
| TC-LOG-04-V2 | Trường F-LOG-012 | Given nhập Trạng thái khóa kỳ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mở / Đã khóa (snapshot) / Cần tính lại. |
| TC-LOG-04-V3 | Trường F-LOG-003 | Given nhập Thời điểm bắt đầu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm. |
| TC-LOG-04-V4 | Trường F-LOG-004 | Given nhập Thời điểm kết thúc | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý. |
| TC-LOG-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-PAY-01 – Nhập phiếu lương và trích xuất thành phần

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-PAY-01-01 | Luồng chính | Given Đã chọn kỳ lương; Local Core đã sẵn sàng OCR. | When thực hiện đủ các bước luồng chính | Then Phiếu lương đã xác nhận. |
| TC-PAY-01-A1 | Luồng thay thế | Given Đã chọn kỳ lương; Local Core đã sẵn sàng OCR. | When Nhiều khoản thanh toán trong kỳ | Then nhập nhiều khoản và cộng theo loại. |
| TC-PAY-01-A2 | Luồng thay thế | Given Đã chọn kỳ lương; Local Core đã sẵn sàng OCR. | When OCR sai | Then user sửa từng thành phần thủ công. |
| TC-PAY-01-A3 | Luồng thay thế | Given Đã chọn kỳ lương; Local Core đã sẵn sàng OCR. | When Phiếu bằng ngôn ngữ khác | Then OCR theo ngôn ngữ đã chọn, thành phần nào không nhận diện được để trống và đánh dấu. |
| TC-PAY-01-E1 | Ngoại lệ | Given Đã chọn kỳ lương; Local Core đã sẵn sàng OCR. | When Chữ viết/ngôn ngữ chưa được OCR hỗ trợ | Then trạng thái 'unsupported script', chuyển sang nhập tay. |
| TC-PAY-01-E2 | Ngoại lệ | Given Đã chọn kỳ lương; Local Core đã sẵn sàng OCR. | When Số học không khép kín | Then báo lỗi trích xuất để user sửa. |
| TC-PAY-01-V1 | Trường F-PAY-001 | Given nhập Ảnh/PDF phiếu lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: JPG/PNG/PDF; xử lý trên máy. |
| TC-PAY-01-V2 | Trường F-PAY-002 | Given nhập Kỳ lương của phiếu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Khoảng nửa mở, ví dụ 21/10 → 20/11. |
| TC-PAY-01-V3 | Trường F-PAY-003 | Given nhập Lương cơ bản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Số thập phân chính xác ≥ 0; có đơn vị tiền. |
| TC-PAY-01-V4 | Trường F-PAY-004 | Given nhập Tiền làm thêm | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0. |
| TC-PAY-01-V5 | Trường F-PAY-005 | Given nhập Phụ cấp | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0. |
| TC-PAY-01-V6 | Trường F-PAY-006 | Given nhập Thưởng | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0. |
| TC-PAY-01-V7 | Trường F-PAY-007 | Given nhập Thuế và bảo hiểm | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0. |
| TC-PAY-01-V8 | Trường F-PAY-008 | Given nhập Khoản khấu trừ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0; ghi rõ loại khấu trừ. |
| TC-PAY-01-V9 | Trường F-PAY-009 | Given nhập Tổng lương gộp | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Kiểm khép kín số học: gộp − khấu trừ = thực nhận ghi trên phiếu. |
| TC-PAY-01-V10 | Trường F-PAY-010 | Given nhập Thực nhận ghi trên phiếu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Số thập phân chính xác. |
| TC-PAY-01-V11 | Trường F-PAY-011 | Given nhập Số tiền thực nhận (đã nhận) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hỗ trợ nhiều khoản thanh toán trong một kỳ; khoản chưa nhận không được coi là 0. |
| TC-PAY-01-V12 | Trường F-PAY-012 | Given nhập Ngày thanh toán | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ngày hợp lệ. |
| TC-PAY-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-PAY-02 – Đối chiếu bốn nguồn theo kỳ lương

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-PAY-02-01 | Luồng chính | Given Có hợp đồng đã xác nhận, giờ làm kỳ và phiếu lương. | When thực hiện đủ các bước luồng chính | Then Kết quả đối chiếu được lưu kèm trace. |
| TC-PAY-02-A1 | Luồng thay thế | Given Có hợp đồng đã xác nhận, giờ làm kỳ và phiếu lương. | When Input đổi | Then tạo lần chạy mới, giữ lần cũ. |
| TC-PAY-02-E1 | Ngoại lệ | Given Có hợp đồng đã xác nhận, giờ làm kỳ và phiếu lương. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-PAY-02-E2 | Ngoại lệ | Given Có hợp đồng đã xác nhận, giờ làm kỳ và phiếu lương. | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-PAY-02-E3 | Ngoại lệ | Given Có hợp đồng đã xác nhận, giờ làm kỳ và phiếu lương. | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-PAY-02-V1 | Trường F-PAY-013 | Given nhập Trạng thái hạng mục đối chiếu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| TC-PAY-02-V2 | Trường F-PAY-014 | Given nhập Chênh lệch quan sát | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống tính từ hai nguồn trên cùng cơ sở; không tự kết luận vi phạm. |
| TC-PAY-02-V3 | Trường F-PAY-015 | Given nhập Giả thuyết nguyên nhân | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chọn từ danh mục giả thuyết đã kiểm duyệt (kỳ chốt, ca qua ngày, hoàn ứng, nhiều đợt, lỗi nhận dạng...). |
| TC-PAY-02-V4 | Trường F-PAY-016 | Given nhập Mã băm lần chạy đối chiếu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. |
| TC-PAY-02-V5 | Trường F-LOG-010 | Given nhập Ngày bắt đầu kỳ lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc. |
| TC-PAY-02-V6 | Trường F-LOG-011 | Given nhập Ngày kết thúc kỳ lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Lớn hơn ngày bắt đầu. |
| TC-PAY-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-PAY-03 – Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-PAY-03-01 | Luồng chính | Given Có hạng mục 'Lệch cần làm rõ'. | When thực hiện đủ các bước luồng chính | Then Nháp được lưu hoặc gửi theo xác nhận. |
| TC-PAY-03-A1 | Luồng thay thế | Given Có hạng mục 'Lệch cần làm rõ'. | When User không gửi | Then lưu nháp trong hồ sơ. |
| TC-PAY-03-A2 | Luồng thay thế | Given Có hạng mục 'Lệch cần làm rõ'. | When Chọn ngôn ngữ khác | Then hệ thống sinh lại bản nháp song ngữ. |
| TC-PAY-03-E1 | Ngoại lệ | Given Có hạng mục 'Lệch cần làm rõ'. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-PAY-03-E2 | Ngoại lệ | Given Có hạng mục 'Lệch cần làm rõ'. | When Hạng mục thiếu dữ liệu | Then nháp chỉ nêu câu hỏi xin bổ sung, không khẳng định bị thiếu lương. |
| TC-PAY-03-V1 | Trường F-PAY-017 | Given nhập Nội dung câu hỏi nháp | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Sinh từ mẫu đã duyệt, không buộc tội; user xem và sửa trước khi gửi. |
| TC-PAY-03-V2 | Trường F-PAY-013 | Given nhập Trạng thái hạng mục đối chiếu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| TC-PAY-03-V3 | Trường F-AGT-004 | Given nhập Xác nhận hành động (gửi/chia sẻ/xóa) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mỗi hành động cần thao tác xác nhận riêng. |
| TC-PAY-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-PAY-04 – Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-PAY-04-01 | Luồng chính | Given Có kết quả đối chiếu. | When thực hiện đủ các bước luồng chính | Then Có lần chạy mới, bản cũ còn. |
| TC-PAY-04-A1 | Luồng thay thế | Given Có kết quả đối chiếu. | When User bỏ qua | Then giữ stale. |
| TC-PAY-04-E1 | Ngoại lệ | Given Có kết quả đối chiếu. | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-PAY-04-V1 | Trường F-LOG-012 | Given nhập Trạng thái khóa kỳ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mở / Đã khóa (snapshot) / Cần tính lại. |
| TC-PAY-04-V2 | Trường F-PAY-016 | Given nhập Mã băm lần chạy đối chiếu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính. |
| TC-PAY-04-V3 | Trường F-GRD-002 | Given nhập Trạng thái nhận định | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| TC-PAY-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-GRD-01 – Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-GRD-01-01 | Luồng chính | Given Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc. | When thực hiện đủ các bước luồng chính | Then Không đổi dữ liệu. |
| TC-GRD-01-A1 | Luồng thay thế | Given Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc. | When Không tái lập được | Then hiển thị mức kiểm chứng từng phần. |
| TC-GRD-01-E1 | Ngoại lệ | Given Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-GRD-01-E2 | Ngoại lệ | Given Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc. | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-GRD-01-V1 | Trường F-GRD-001 | Given nhập Mã nhận định | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất. |
| TC-GRD-01-V2 | Trường F-GRD-002 | Given nhập Trạng thái nhận định | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| TC-GRD-01-V3 | Trường F-GRD-003 | Given nhập Tham chiếu chứng cứ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ. |
| TC-GRD-01-V4 | Trường F-GRD-004 | Given nhập Quy tắc và phiên bản được dẫn | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi. |
| TC-GRD-01-V5 | Trường F-GRD-005 | Given nhập Mã băm dấu vết phép tính | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chạy lại từ snapshot phải ra cùng mã băm. |
| TC-GRD-01-V6 | Trường F-GRD-006 | Given nhập Dữ liệu thiếu và giới hạn | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc nêu trong câu hiển thị. |
| TC-GRD-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-EVI-01 – Thêm chứng cứ vào kho và ghi vào chuỗi mã băm

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-EVI-01-01 | Luồng chính | Given Đã có hồ sơ. | When thực hiện đủ các bước luồng chính | Then Mục chứng cứ nằm trong chuỗi. |
| TC-EVI-01-A1 | Luồng thay thế | Given Đã có hồ sơ. | When Thêm từ các module khác (hợp đồng, phiếu lương) | Then tự động. |
| TC-EVI-01-E1 | Ngoại lệ | Given Đã có hồ sơ. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-EVI-01-E2 | Ngoại lệ | Given Đã có hồ sơ. | When Tệp độc hại | Then từ chối. |
| TC-EVI-01-V1 | Trường F-EVI-001 | Given nhập Mã mục chứng cứ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất. |
| TC-EVI-01-V2 | Trường F-EVI-002 | Given nhập Loại chứng cứ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hợp đồng / Phiếu lương / Bảng chấm công / Tin nhắn / Biên lai / Khác. |
| TC-EVI-01-V3 | Trường F-EVI-003 | Given nhập Tệp chứng cứ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. |
| TC-EVI-01-V4 | Trường F-EVI-004 | Given nhập Ngày của chứng cứ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ngày hợp lệ. |
| TC-EVI-01-V5 | Trường F-EVI-005 | Given nhập Mã băm nội dung | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống sinh sau khi chuẩn hóa nội dung. |
| TC-EVI-01-V6 | Trường F-EVI-006 | Given nhập Vị trí trong chuỗi | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tăng dần; sửa một mục làm đứt chuỗi. |
| TC-EVI-01-V7 | Trường F-EVI-007 | Given nhập Chữ ký điểm kiểm | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ký bằng khóa ký thiết bị. |
| TC-EVI-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-EVI-02 – Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-EVI-02-01 | Luồng chính | Given Có ít nhất một mục chứng cứ trong Evidence Log. | When thực hiện đủ các bước luồng chính | Then Kết quả kiểm chứng được ghi nhận. |
| TC-EVI-02-A1 | Luồng thay thế | Given Có ít nhất một mục chứng cứ trong Evidence Log. | When Chọn bật dấu thời gian ngoài | Then gửi mã băm (không gửi nội dung) qua Z1 tới dịch vụ dấu thời gian. |
| TC-EVI-02-A2 | Luồng thay thế | Given Có ít nhất một mục chứng cứ trong Evidence Log. | When Lọc theo loại chứng cứ/kỳ lương. | Then Lọc theo loại chứng cứ/kỳ lương. |
| TC-EVI-02-E1 | Ngoại lệ | Given Có ít nhất một mục chứng cứ trong Evidence Log. | When Đứt chuỗi | Then cảnh báo, nêu mục bị thay đổi. |
| TC-EVI-02-V1 | Trường F-EVI-006 | Given nhập Vị trí trong chuỗi | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tăng dần; sửa một mục làm đứt chuỗi. |
| TC-EVI-02-V2 | Trường F-EVI-005 | Given nhập Mã băm nội dung | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống sinh sau khi chuẩn hóa nội dung. |
| TC-EVI-02-V3 | Trường F-EVI-007 | Given nhập Chữ ký điểm kiểm | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ký bằng khóa ký thiết bị. |
| TC-EVI-02-V4 | Trường F-EVI-008 | Given nhập Dấu thời gian ngoài (tùy chọn) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mặc định tắt; khi bật chỉ gửi mã băm. |
| TC-EVI-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-EVI-03 – Lập và xuất Case Pack (gói chứng cứ có chọn lọc)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-EVI-03-01 | Luồng chính | Given Có nhận định hoặc chứng cứ cần đóng gói. | When thực hiện đủ các bước luồng chính | Then Case Pack được tạo. |
| TC-EVI-03-A1 | Luồng thay thế | Given Có nhận định hoặc chứng cứ cần đóng gói. | When Thiếu dữ liệu để chạy lại | Then người nhận chỉ xác minh phần đủ căn cứ, phần còn lại nhãn "Chưa đủ dữ liệu". |
| TC-EVI-03-A2 | Luồng thay thế | Given Có nhận định hoặc chứng cứ cần đóng gói. | When User chỉ xuất tệp cục bộ, không chia sẻ | Then ghi nhật ký xuất, không qua Z1. |
| TC-EVI-03-E1 | Ngoại lệ | Given Có nhận định hoặc chứng cứ cần đóng gói. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-EVI-03-E2 | Ngoại lệ | Given Có nhận định hoặc chứng cứ cần đóng gói. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-EVI-03-V1 | Trường F-EVI-010 | Given nhập Mã Case Pack | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất. |
| TC-EVI-03-V2 | Trường F-EVI-011 | Given nhập Mục được chọn vào gói | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ gồm mục user bật; phần còn lại giữ kín bằng cam kết theo trường. |
| TC-EVI-03-V3 | Trường F-EVI-012 | Given nhập Cam kết mã băm theo trường | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bản che chỉ tiết lộ trường được chọn. |
| TC-EVI-03-V4 | Trường F-EVI-013 | Given nhập Ngôn ngữ Case Pack | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ngôn ngữ user + ngôn ngữ nơi làm việc; bản dịch chưa xác nhận phải gắn nhãn. |
| TC-EVI-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-EVI-04 – Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-EVI-04-01 | Luồng chính | Given Có mục chứng cứ cần đính chính. | When thực hiện đủ các bước luồng chính | Then Bản đính chính lưu. |
| TC-EVI-04-A1 | Luồng thay thế | Given Có mục chứng cứ cần đính chính. | When User muốn xóa hẳn dữ liệu | Then chuyển UC-SEC-04 (đã chốt, xem DEC-26). |
| TC-EVI-04-A2 | Luồng thay thế | Given Có mục chứng cứ cần đính chính. | When Đính chính nhiều mục | Then tạo từng bản ghi bổ sung riêng. |
| TC-EVI-04-E1 | Ngoại lệ | Given Có mục chứng cứ cần đính chính. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-EVI-04-E2 | Ngoại lệ | Given Có mục chứng cứ cần đính chính. | When Mục gốc đã nằm trong Case Pack đang chia sẻ | Then cảnh báo bản chia sẻ cũ chưa có đính chính. |
| TC-EVI-04-V1 | Trường F-EVI-009 | Given nhập Mục được đính chính | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc với bản đính chính; bản đính chính là bản ghi mới. |
| TC-EVI-04-V2 | Trường F-EVI-003 | Given nhập Tệp chứng cứ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật. |
| TC-EVI-04-V3 | Trường F-LOG-013 | Given nhập Lý do hiệu chỉnh | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ. |
| TC-EVI-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SHR-01 – Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SHR-01-01 | Luồng chính | Given Có Case Pack; tổ chức đã xác minh. | When thực hiện đủ các bước luồng chính | Then Grant hiệu lực; người nhận thấy ca. |
| TC-SHR-01-A1 | Luồng thay thế | Given Có Case Pack; tổ chức đã xác minh. | When Rủi ro cao | Then đối chiếu mã khóa người nhận qua kênh khác. |
| TC-SHR-01-A2 | Luồng thay thế | Given Có Case Pack; tổ chức đã xác minh. | When User chọn thời hạn khác mặc định | Then hệ thống cảnh báo nếu vượt mức tối đa. |
| TC-SHR-01-A3 | Luồng thay thế | Given Có Case Pack; tổ chức đã xác minh. | When Gửi lại cho người nhận khác | Then tạo grant mới, không dùng lại grant cũ. |
| TC-SHR-01-E1 | Ngoại lệ | Given Có Case Pack; tổ chức đã xác minh. | When Khóa người nhận bị đổi bất ngờ | Then chặn gửi. |
| TC-SHR-01-E2 | Ngoại lệ | Given Có Case Pack; tổ chức đã xác minh. | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-SHR-01-E3 | Ngoại lệ | Given Có Case Pack; tổ chức đã xác minh. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SHR-01-V1 | Trường F-SHR-001 | Given nhập Mã grant | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất. |
| TC-SHR-01-V2 | Trường F-SHR-002 | Given nhập Người nhận (chuyên viên/tổ chức/người thân) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh. |
| TC-SHR-01-V3 | Trường F-SHR-003 | Given nhập Mục đích chia sẻ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc; hiển thị cho người nhận. |
| TC-SHR-01-V4 | Trường F-SHR-004 | Given nhập Hạn truy cập | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |
| TC-SHR-01-V5 | Trường F-SHR-005 | Given nhập Phạm vi chia sẻ (danh sách trường) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. |
| TC-SHR-01-V6 | Trường F-SHR-007 | Given nhập Mã so khớp khóa người nhận | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ. |
| TC-SHR-01-V7 | Trường F-SHR-006 | Given nhập Trạng thái grant | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |
| TC-SHR-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SHR-02 – Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SHR-02-01 | Luồng chính | Given Có ít nhất một grant đang hoạt động hoặc đã hết hạn. | When thực hiện đủ các bước luồng chính | Then Grant cập nhật. |
| TC-SHR-02-A1 | Luồng thay thế | Given Có ít nhất một grant đang hoạt động hoặc đã hết hạn. | When Gia hạn cần user đồng ý lại và xem lại phạm vi. | Then Gia hạn cần user đồng ý lại và xem lại phạm vi. |
| TC-SHR-02-A2 | Luồng thay thế | Given Có ít nhất một grant đang hoạt động hoặc đã hết hạn. | When Thu hồi hàng loạt | Then thu hồi tất cả grant của một người nhận. |
| TC-SHR-02-E1 | Ngoại lệ | Given Có ít nhất một grant đang hoạt động hoặc đã hết hạn. | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-SHR-02-E2 | Ngoại lệ | Given Có ít nhất một grant đang hoạt động hoặc đã hết hạn. | When Thu hồi khi mất mạng | Then hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là đã thu hồi cho đến khi máy chủ xác nhận. |
| TC-SHR-02-V1 | Trường F-SHR-006 | Given nhập Trạng thái grant | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |
| TC-SHR-02-V2 | Trường F-SHR-008 | Given nhập Kết quả gửi | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đã gửi / Đã thu hồi / Bạn đã hủy. |
| TC-SHR-02-V3 | Trường F-SHR-004 | Given nhập Hạn truy cập | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |
| TC-SHR-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-LEG-01 – Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-LEG-01-01 | Luồng chính | Given Đã có bối cảnh; Law Pack của phạm vi (nếu có). | When thực hiện đủ các bước luồng chính | Then Kết quả tra cứu được ghi nhật ký. |
| TC-LEG-01-A1 | Luồng thay thế | Given Đã có bối cảnh; Law Pack của phạm vi (nếu có). | When Thiếu dữ liệu loại hợp đồng | Then nhãn 'Chưa rõ', nêu dữ liệu cần bổ sung. |
| TC-LEG-01-E1 | Ngoại lệ | Given Đã có bối cảnh; Law Pack của phạm vi (nếu có). | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-LEG-01-E2 | Ngoại lệ | Given Đã có bối cảnh; Law Pack của phạm vi (nếu có). | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-LEG-01-V1 | Trường F-LEG-001 | Given nhập Câu hỏi tra cứu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Văn bản tự do; không gửi ra ngoài thiết bị. |
| TC-LEG-01-V2 | Trường F-LEG-002 | Given nhập Thời điểm phát sinh sự kiện | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Dùng để chọn phiên bản quy tắc theo hai trục thời gian. |
| TC-LEG-01-V3 | Trường F-LEG-003 | Given nhập Nhãn pháp lý | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ. |
| TC-LEG-01-V4 | Trường F-LEG-004 | Given nhập Nguyên văn và nguồn chính thức | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực. |
| TC-LEG-01-V5 | Trường F-LEG-005 | Given nhập Phiên bản Law Pack đã cài | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. |
| TC-LEG-01-V6 | Trường F-LEG-006 | Given nhập Trạng thái phạm vi gói | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu. |
| TC-LEG-01-V7 | Trường F-KNW-011 | Given nhập Thứ tự ưu tiên áp dụng | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ. |
| TC-LEG-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-LEG-02 – Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-LEG-02-01 | Luồng chính | Given Có kết nối mạng. | When thực hiện đủ các bước luồng chính | Then Gói mới có hiệu lực cục bộ. |
| TC-LEG-02-A1 | Luồng thay thế | Given Có kết nối mạng. | When Tải gói không đủ dung lượng | Then hoãn và nhắc lại. |
| TC-LEG-02-A2 | Luồng thay thế | Given Có kết nối mạng. | When User đổi phạm vi | Then kiểm tra gói của phạm vi mới. |
| TC-LEG-02-E1 | Ngoại lệ | Given Có kết nối mạng. | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-LEG-02-E2 | Ngoại lệ | Given Có kết nối mạng. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-LEG-02-V1 | Trường F-LEG-005 | Given nhập Phiên bản Law Pack đã cài | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. |
| TC-LEG-02-V2 | Trường F-LEG-006 | Given nhập Trạng thái phạm vi gói | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu. |
| TC-LEG-02-V3 | Trường F-KNW-014 | Given nhập Chữ ký phát hành | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chữ ký ngưỡng; kiểm hạn metadata. |
| TC-LEG-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-LEG-03 – Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-LEG-03-01 | Luồng chính | Given Đã cài Law Pack mới. | When thực hiện đủ các bước luồng chính | Then Nhận định cũ giữ, nhận định mới có thể tạo. |
| TC-LEG-03-A1 | Luồng thay thế | Given Đã cài Law Pack mới. | When Không ảnh hưởng | Then thông báo "không đổi". |
| TC-LEG-03-A2 | Luồng thay thế | Given Đã cài Law Pack mới. | When Một phần bị ảnh hưởng | Then hiển thị phần đổi và đề nghị tính lại. |
| TC-LEG-03-E1 | Ngoại lệ | Given Đã cài Law Pack mới. | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-LEG-03-E2 | Ngoại lệ | Given Đã cài Law Pack mới. | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-LEG-03-V1 | Trường F-LEG-005 | Given nhập Phiên bản Law Pack đã cài | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản. |
| TC-LEG-03-V2 | Trường F-GRD-002 | Given nhập Trạng thái nhận định | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| TC-LEG-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AGT-01 – Hỏi đáp có kiểm chứng với Rights Agent

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AGT-01-01 | Luồng chính | Given Có dữ liệu liên quan. | When thực hiện đủ các bước luồng chính | Then Phiên hội thoại lưu cục bộ. |
| TC-AGT-01-A1 | Luồng thay thế | Given Có dữ liệu liên quan. | When Giọng nói không nhận dạng được | Then nhập tay. |
| TC-AGT-01-E1 | Ngoại lệ | Given Có dữ liệu liên quan. | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-AGT-01-E2 | Ngoại lệ | Given Có dữ liệu liên quan. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-AGT-01-E3 | Ngoại lệ | Given Có dữ liệu liên quan. | When Tài liệu chứa chỉ dẫn độc hại | Then bỏ qua chỉ dẫn (chống chèn lệnh). |
| TC-AGT-01-V1 | Trường F-AGT-001 | Given nhập Tin nhắn người dùng | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ truy cập dữ liệu đã cấp quyền; chống chèn lệnh từ tài liệu. |
| TC-AGT-01-V2 | Trường F-AGT-002 | Given nhập Chế độ trả lời | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bật: mô hình chỉ diễn đạt kết quả có cấu trúc; Từ chối khi thiếu nguồn; Chỉ dùng dữ liệu trên máy. |
| TC-AGT-01-V3 | Trường F-AGT-003 | Given nhập Mệnh đề đã kiểm | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mỗi mệnh đề có trạng thái Đã kiểm hoặc Từ chối kết luận và liên kết căn cứ. |
| TC-AGT-01-V4 | Trường F-GRD-002 | Given nhập Trạng thái nhận định | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| TC-AGT-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AGT-02 – Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AGT-02-01 | Luồng chính | Given Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi. | When thực hiện đủ các bước luồng chính | Then Nháp hoặc hành động đã thực hiện. |
| TC-AGT-02-A1 | Luồng thay thế | Given Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi. | When User hủy | Then lưu nháp. |
| TC-AGT-02-A2 | Luồng thay thế | Given Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi. | When User chỉ sao chép | Then không ghi nhận gửi. |
| TC-AGT-02-E1 | Ngoại lệ | Given Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-AGT-02-E2 | Ngoại lệ | Given Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi. | When Văn bản chứa khẳng định chưa được kiểm chứng | Then Agent loại hoặc gắn nhãn "chưa kiểm chứng" trước khi cho phép gửi. |
| TC-AGT-02-V1 | Trường F-AGT-004 | Given nhập Xác nhận hành động (gửi/chia sẻ/xóa) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mỗi hành động cần thao tác xác nhận riêng. |
| TC-AGT-02-V2 | Trường F-PAY-017 | Given nhập Nội dung câu hỏi nháp | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Sinh từ mẫu đã duyệt, không buộc tội; user xem và sửa trước khi gửi. |
| TC-AGT-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AGT-03 – Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AGT-03-01 | Luồng chính | Given Cuộc hội thoại chứa dấu hiệu ép buộc, đe dọa hoặc trả đũa; đã có danh bạ kênh hỗ trợ đã xác minh (UC-ADM-07). | When thực hiện đủ các bước luồng chính | Then User được biết kênh an toàn. |
| TC-AGT-03-A1 | Luồng thay thế | Given Cuộc hội thoại chứa dấu hiệu ép buộc, đe dọa hoặc trả đũa; đã có danh bạ kênh hỗ trợ đã xác minh (UC-ADM-07). | When User không muốn liên hệ | Then ghi nhận lựa chọn, không ép buộc. |
| TC-AGT-03-A2 | Luồng thay thế | Given Cuộc hội thoại chứa dấu hiệu ép buộc, đe dọa hoặc trả đũa; đã có danh bạ kênh hỗ trợ đã xác minh (UC-ADM-07). | When User muốn chuyển ca | Then UC-SUP-01. |
| TC-AGT-03-E1 | Ngoại lệ | Given Cuộc hội thoại chứa dấu hiệu ép buộc, đe dọa hoặc trả đũa; đã có danh bạ kênh hỗ trợ đã xác minh (UC-ADM-07). | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-AGT-03-V1 | Trường F-AGT-005 | Given nhập Dấu hiệu ép buộc/đe dọa/trả đũa | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống đề xuất; user xác nhận; không tự gửi cảnh báo. |
| TC-AGT-03-V2 | Trường F-ADM-011 | Given nhập Kênh hỗ trợ đã xác minh (danh bạ) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. |
| TC-AGT-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-01 – Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-01-01 | Luồng chính | Given User có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh. | When thực hiện đủ các bước luồng chính | Then Ca mới trong hàng đợi. |
| TC-SUP-01-A1 | Luồng thay thế | Given User có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh. | When Gửi từ Rights Agent ("Chuyển cho chuyên viên") | Then mô tả được điền sẵn, user xác nhận. |
| TC-SUP-01-A2 | Luồng thay thế | Given User có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh. | When Chưa có gói chia sẻ | Then user chỉ gửi mô tả, ca ghi "chưa có hồ sơ đính kèm". |
| TC-SUP-01-E1 | Ngoại lệ | Given User có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh. | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-SUP-01-E2 | Ngoại lệ | Given User có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-01-V1 | Trường F-SUP-001 | Given nhập Mã ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Dạng #nnnn, duy nhất. |
| TC-SUP-01-V2 | Trường F-SUP-002 | Given nhập Trạng thái ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| TC-SUP-01-V3 | Trường F-SHR-001 | Given nhập Mã grant | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất. |
| TC-SUP-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-02 – Theo dõi ca và trả lời yêu cầu bổ sung/giải thích

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-02-01 | Luồng chính | Given Ca đang mở; user nhận được yêu cầu bổ sung hoặc giải thích. | When thực hiện đủ các bước luồng chính | Then Phản hồi ghi nhận. |
| TC-SUP-02-A1 | Luồng thay thế | Given Ca đang mở; user nhận được yêu cầu bổ sung hoặc giải thích. | When User thu hồi grant | Then ca chuyển chỉ đọc metadata, chuyên viên không còn xem được nội dung. |
| TC-SUP-02-A2 | Luồng thay thế | Given Ca đang mở; user nhận được yêu cầu bổ sung hoặc giải thích. | When User không trả lời | Then ca giữ Chờ người dùng; nhắc theo quy tắc (đã chốt, xem DEC-31). |
| TC-SUP-02-E1 | Ngoại lệ | Given Ca đang mở; user nhận được yêu cầu bổ sung hoặc giải thích. | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-SUP-02-V1 | Trường F-SUP-002 | Given nhập Trạng thái ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| TC-SUP-02-V2 | Trường F-SUP-006 | Given nhập Nội dung phản hồi/yêu cầu bổ sung | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ dễ hiểu. |
| TC-SUP-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-03 – Tiếp nhận ca và phân loại hàng đợi

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-03-01 | Luồng chính | Given Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ. | When thực hiện đủ các bước luồng chính | Then Ca gán cho chuyên viên. |
| TC-SUP-03-A1 | Luồng thay thế | Given Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ. | When Ca cần tư cách hành nghề | Then chuyển UC-SUP-11. |
| TC-SUP-03-A2 | Luồng thay thế | Given Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ. | When Ca đã có người nhận | Then hiển thị người đang phụ trách, không cho nhận trùng. |
| TC-SUP-03-E1 | Ngoại lệ | Given Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-03-E2 | Ngoại lệ | Given Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-SUP-03-V1 | Trường F-SUP-001 | Given nhập Mã ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Dạng #nnnn, duy nhất. |
| TC-SUP-03-V2 | Trường F-SUP-002 | Given nhập Trạng thái ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| TC-SUP-03-V3 | Trường F-SUP-004 | Given nhập Chuyên viên phụ trách | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc cùng tổ chức, đã xác minh. |
| TC-SUP-03-V4 | Trường F-SUP-005 | Given nhập Quyền đọc đến | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bằng hạn grant; hết hạn thì chỉ còn metadata. |
| TC-SUP-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-04 – Phân công, đặt ưu tiên và chuyển ca

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-04-01 | Luồng chính | Given Quản lý ca có quyền trong tổ chức; ca đang mở. | When thực hiện đủ các bước luồng chính | Then Ca được phân công. |
| TC-SUP-04-A1 | Luồng thay thế | Given Quản lý ca có quyền trong tổ chức; ca đang mở. | When Chuyển sang tổ chức khác | Then cần grant mới của user, ca hiện tại chuyển chỉ đọc. |
| TC-SUP-04-A2 | Luồng thay thế | Given Quản lý ca có quyền trong tổ chức; ca đang mở. | When Người nhận mới không có quyền với phạm vi grant | Then chặn và báo lý do. |
| TC-SUP-04-E1 | Ngoại lệ | Given Quản lý ca có quyền trong tổ chức; ca đang mở. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-04-V1 | Trường F-SUP-004 | Given nhập Chuyên viên phụ trách | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc cùng tổ chức, đã xác minh. |
| TC-SUP-04-V2 | Trường F-SUP-003 | Given nhập Mức ưu tiên | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Cao / Trung bình / Thấp (đã chốt, xem DEC-38). |
| TC-SUP-04-V3 | Trường F-SUP-002 | Given nhập Trạng thái ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| TC-SUP-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-05 – Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-05-01 | Luồng chính | Given Grant còn hạn; chuyên viên đã nhận ca. | When thực hiện đủ các bước luồng chính | Then Ca đã đọc; audit ghi lại. |
| TC-SUP-05-A1 | Luồng thay thế | Given Grant còn hạn; chuyên viên đã nhận ca. | When Trường user giữ kín | Then chỉ xác minh cam kết mã băm, không xem nội dung. |
| TC-SUP-05-A2 | Luồng thay thế | Given Grant còn hạn; chuyên viên đã nhận ca. | When Gói đã được thay bằng gói mới | Then mở phiên bản mới nhất và giữ lịch sử. |
| TC-SUP-05-E1 | Ngoại lệ | Given Grant còn hạn; chuyên viên đã nhận ca. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-05-E2 | Ngoại lệ | Given Grant còn hạn; chuyên viên đã nhận ca. | When Cam kết không khớp | Then cảnh báo, không dùng mục đó làm căn cứ, ghi nhật ký. |
| TC-SUP-05-V1 | Trường F-SUP-005 | Given nhập Quyền đọc đến | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bằng hạn grant; hết hạn thì chỉ còn metadata. |
| TC-SUP-05-V2 | Trường F-EVI-012 | Given nhập Cam kết mã băm theo trường | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bản che chỉ tiết lộ trường được chọn. |
| TC-SUP-05-V3 | Trường F-SHR-005 | Given nhập Phạm vi chia sẻ (danh sách trường) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định. |
| TC-SUP-05-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-06 – Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-06-01 | Luồng chính | Given Đã mở ca; dữ liệu nằm trong phạm vi grant. | When thực hiện đủ các bước luồng chính | Then Nhận xét ca. |
| TC-SUP-06-A1 | Luồng thay thế | Given Đã mở ca; dữ liệu nằm trong phạm vi grant. | When Thiếu dữ liệu | Then yêu cầu bổ sung thay vì kết luận. |
| TC-SUP-06-A2 | Luồng thay thế | Given Đã mở ca; dữ liệu nằm trong phạm vi grant. | When Hạng mục ngoài phạm vi grant | Then hệ thống không hiển thị và ghi nhận cần grant mới. |
| TC-SUP-06-E1 | Ngoại lệ | Given Đã mở ca; dữ liệu nằm trong phạm vi grant. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-06-E2 | Ngoại lệ | Given Đã mở ca; dữ liệu nằm trong phạm vi grant. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-SUP-06-V1 | Trường F-PAY-013 | Given nhập Trạng thái hạng mục đối chiếu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu. |
| TC-SUP-06-V2 | Trường F-GRD-002 | Given nhập Trạng thái nhận định | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| TC-SUP-06-V3 | Trường F-SUP-002 | Given nhập Trạng thái ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| TC-SUP-06-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-07 – Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-07-01 | Luồng chính | Given Chuyên viên đã rà soát; ca đang Đang xử lý. | When thực hiện đủ các bước luồng chính | Then Phản hồi đã gửi, có nhật ký. |
| TC-SUP-07-A1 | Luồng thay thế | Given Chuyên viên đã rà soát; ca đang Đang xử lý. | When Lưu nháp để gửi sau. | Then Lưu nháp để gửi sau. |
| TC-SUP-07-A2 | Luồng thay thế | Given Chuyên viên đã rà soát; ca đang Đang xử lý. | When Quản lý ca duyệt trước khi gửi với ca nhạy cảm (đã chốt, xem DEC-34). | Then Quản lý ca duyệt trước khi gửi với ca nhạy cảm (đã chốt, xem DEC-34). |
| TC-SUP-07-E1 | Ngoại lệ | Given Chuyên viên đã rà soát; ca đang Đang xử lý. | When Checklist chưa đạt | Then chặn gửi, nêu mục chưa đạt. |
| TC-SUP-07-E2 | Ngoại lệ | Given Chuyên viên đã rà soát; ca đang Đang xử lý. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-07-V1 | Trường F-SUP-006 | Given nhập Nội dung phản hồi/yêu cầu bổ sung | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ dễ hiểu. |
| TC-SUP-07-V2 | Trường F-SUP-007 | Given nhập Mẫu phản hồi | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chọn từ thư viện mẫu đã duyệt. |
| TC-SUP-07-V3 | Trường F-SUP-002 | Given nhập Trạng thái ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| TC-SUP-07-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-08 – Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-08-01 | Luồng chính | Given Đã rà soát; có kết quả cần chứng minh. | When thực hiện đủ các bước luồng chính | Then Gói kiểm chứng. |
| TC-SUP-08-A1 | Luồng thay thế | Given Đã rà soát; có kết quả cần chứng minh. | When Mệnh đề không đủ nguồn | Then Từ chối. |
| TC-SUP-08-A2 | Luồng thay thế | Given Đã rà soát; có kết quả cần chứng minh. | When Chuyên gia pháp lý ký xác nhận thêm (UC-SUP-11). | Then Chuyên gia pháp lý ký xác nhận thêm (UC-SUP-11). |
| TC-SUP-08-E1 | Ngoại lệ | Given Đã rà soát; có kết quả cần chứng minh. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-08-E2 | Ngoại lệ | Given Đã rà soát; có kết quả cần chứng minh. | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-SUP-08-V1 | Trường F-GRD-002 | Given nhập Trạng thái nhận định | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale. |
| TC-SUP-08-V2 | Trường F-EVI-007 | Given nhập Chữ ký điểm kiểm | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ký bằng khóa ký thiết bị. |
| TC-SUP-08-V3 | Trường F-SUP-009 | Given nhập Lý do đóng ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc khi đóng. |
| TC-SUP-08-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-09 – Rà soát lịch chuyển tiếp và phản ví dụ

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-09-01 | Luồng chính | Given Có kế hoạch RCN được chia sẻ trong grant. | When thực hiện đủ các bước luồng chính | Then Giải thích gửi user. |
| TC-SUP-09-A1 | Luồng thay thế | Given Có kế hoạch RCN được chia sẻ trong grant. | When Lưu nháp. | Then Lưu nháp. |
| TC-SUP-09-A2 | Luồng thay thế | Given Có kế hoạch RCN được chia sẻ trong grant. | When Chuyển chuyên gia nếu cần ý kiến pháp lý. | Then Chuyển chuyên gia nếu cần ý kiến pháp lý. |
| TC-SUP-09-E1 | Ngoại lệ | Given Có kế hoạch RCN được chia sẻ trong grant. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-09-V1 | Trường F-RCN-008 | Given nhập Trạng thái kết quả | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. |
| TC-SUP-09-V2 | Trường F-RCN-009 | Given nhập Phản ví dụ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Nêu ràng buộc xung đột; không kết luận pháp lý. |
| TC-SUP-09-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-10 – Tra cứu luật theo phạm vi và Kho phản ví dụ

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-10-01 | Luồng chính | Given Đã đăng nhập; tổ chức được cấp quyền tra cứu. | When thực hiện đủ các bước luồng chính | Then Kết quả tra cứu. |
| TC-SUP-10-A1 | Luồng thay thế | Given Đã đăng nhập; tổ chức được cấp quyền tra cứu. | When Ngoài phạm vi chuyên môn | Then chuyển chuyên gia. |
| TC-SUP-10-A2 | Luồng thay thế | Given Đã đăng nhập; tổ chức được cấp quyền tra cứu. | When Không có kết quả | Then nêu "chưa có dữ liệu phạm vi này". |
| TC-SUP-10-E1 | Ngoại lệ | Given Đã đăng nhập; tổ chức được cấp quyền tra cứu. | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-SUP-10-V1 | Trường F-LEG-001 | Given nhập Câu hỏi tra cứu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Văn bản tự do; không gửi ra ngoài thiết bị. |
| TC-SUP-10-V2 | Trường F-LEG-004 | Given nhập Nguyên văn và nguồn chính thức | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực. |
| TC-SUP-10-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-11 – Chuyển ca cho chuyên gia pháp lý và nhận ý kiến

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-11-01 | Luồng chính | Given Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép. | When thực hiện đủ các bước luồng chính | Then Ý kiến chuyên gia. |
| TC-SUP-11-A1 | Luồng thay thế | Given Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép. | When Chuyên gia từ chối | Then chuyển chuyên gia khác. |
| TC-SUP-11-A2 | Luồng thay thế | Given Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép. | When Cần grant mở rộng | Then yêu cầu user cấp thêm (UC-SUP-02). |
| TC-SUP-11-E1 | Ngoại lệ | Given Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-11-V1 | Trường F-SUP-008 | Given nhập Chuyên gia nhận ca | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc khi chuyển chuyên gia; có tư cách hành nghề đã xác minh. |
| TC-SUP-11-V2 | Trường F-SUP-002 | Given nhập Trạng thái ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| TC-SUP-11-V3 | Trường F-ADM-006 | Given nhập Tư cách hành nghề/chứng nhận chuyên viên | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc với Legal Expert; file PDF/ảnh. |
| TC-SUP-11-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-12 – Đóng/mở lại ca và báo cáo ca

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-12-01 | Luồng chính | Given Ca đã xử lý và phản hồi user; checklist đóng ca đạt. | When thực hiện đủ các bước luồng chính | Then Ca đóng. |
| TC-SUP-12-A1 | Luồng thay thế | Given Ca đã xử lý và phản hồi user; checklist đóng ca đạt. | When Mở lại ca cần grant mới của user. | Then Mở lại ca cần grant mới của user. |
| TC-SUP-12-A2 | Luồng thay thế | Given Ca đã xử lý và phản hồi user; checklist đóng ca đạt. | When Quản lý trả lại | Then chuyên viên bổ sung. |
| TC-SUP-12-E1 | Ngoại lệ | Given Ca đã xử lý và phản hồi user; checklist đóng ca đạt. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-12-V1 | Trường F-SUP-009 | Given nhập Lý do đóng ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc khi đóng. |
| TC-SUP-12-V2 | Trường F-SUP-002 | Given nhập Trạng thái ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| TC-SUP-12-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-13 – Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-13-01 | Luồng chính | Given Quản lý được ủy quyền; dữ liệu chỉ ở dạng tổng hợp/metadata. | When thực hiện đủ các bước luồng chính | Then Báo cáo. |
| TC-SUP-13-A1 | Luồng thay thế | Given Quản lý được ủy quyền; dữ liệu chỉ ở dạng tổng hợp/metadata. | When Ngoài phạm vi tổ chức | Then từ chối. |
| TC-SUP-13-A2 | Luồng thay thế | Given Quản lý được ủy quyền; dữ liệu chỉ ở dạng tổng hợp/metadata. | When Báo cáo cho nhà tài trợ chưa có đặc tả | Then xem Gap. |
| TC-SUP-13-E1 | Ngoại lệ | Given Quản lý được ủy quyền; dữ liệu chỉ ở dạng tổng hợp/metadata. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-SUP-13-V1 | Trường F-SUP-007 | Given nhập Mẫu phản hồi | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chọn từ thư viện mẫu đã duyệt. |
| TC-SUP-13-V2 | Trường F-ADM-003 | Given nhập Tên tổ chức | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất trong danh mục tổ chức. |
| TC-SUP-13-V3 | Trường F-SUP-002 | Given nhập Trạng thái ca | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng. |
| TC-SUP-13-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SUP-14 – Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SUP-14-01 | Luồng chính | Given Có bối cảnh việc làm hoặc user tự chọn quốc gia. | When thực hiện đủ các bước luồng chính | Then Không đổi dữ liệu nghiệp vụ. |
| TC-SUP-14-A1 | Luồng thay thế | Given Có bối cảnh việc làm hoặc user tự chọn quốc gia. | When Có dấu hiệu ép buộc/đe dọa | Then hiển thị ngay hướng dẫn an toàn (UC-AGT-03) trước danh sách. |
| TC-SUP-14-A2 | Luồng thay thế | Given Có bối cảnh việc làm hoặc user tự chọn quốc gia. | When Ngoại tuyến | Then dùng bản danh bạ đã lưu cục bộ, ghi rõ ngày cập nhật. |
| TC-SUP-14-E1 | Ngoại lệ | Given Có bối cảnh việc làm hoặc user tự chọn quốc gia. | When Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ | Then hiển thị Chưa có dữ liệu, không gợi ý kênh chưa xác minh. |
| TC-SUP-14-E2 | Ngoại lệ | Given Có bối cảnh việc làm hoặc user tự chọn quốc gia. | When Danh bạ hết hạn | Then hiển thị cảnh báo, vẫn cho xem. |
| TC-SUP-14-V1 | Trường F-SUP-010 | Given nhập Quốc gia cần hỗ trợ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục quốc gia; mặc định lấy từ EmploymentContext, user được đổi. |
| TC-SUP-14-V2 | Trường F-SUP-011 | Given nhập Ngôn ngữ cần hỗ trợ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mã BCP-47 thuộc Language Pack. |
| TC-SUP-14-V3 | Trường F-SUP-012 | Given nhập Loại hỗ trợ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Danh mục do Admin quản lý (ví dụ tư vấn pháp lý, hỗ trợ khẩn, tiền lương, chỗ ở). |
| TC-SUP-14-V4 | Trường F-ADM-011 | Given nhập Kênh hỗ trợ đã xác minh (danh bạ) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. |
| TC-SUP-14-V5 | Trường F-SUP-013 | Given nhập Thời gian hoạt động của kênh | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hiển thị theo múi giờ của user; do Admin nhập ở danh bạ. |
| TC-SUP-14-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-TWN-01 – Mô phỏng kịch bản thu nhập – chi phí

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-TWN-01-01 | Luồng chính | Given Có dữ liệu thu nhập và chi phí tối thiểu. | When thực hiện đủ các bước luồng chính | Then Kịch bản lưu. |
| TC-TWN-01-A1 | Luồng thay thế | Given Có dữ liệu thu nhập và chi phí tối thiểu. | When Thiếu lãi vay | Then nhãn "ước tính không lãi". |
| TC-TWN-01-A2 | Luồng thay thế | Given Có dữ liệu thu nhập và chi phí tối thiểu. | When Thiếu tỷ giá | Then không quy đổi, hiển thị riêng từng loại tiền. |
| TC-TWN-01-E1 | Ngoại lệ | Given Có dữ liệu thu nhập và chi phí tối thiểu. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-TWN-01-V1 | Trường F-TWN-001 | Given nhập Loại kịch bản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Cơ sở / −10% / Mất làm thêm / Tùy chỉnh / Thuận lợi / Bất lợi. |
| TC-TWN-01-V2 | Trường F-TWN-002 | Given nhập Thu nhập gộp kỳ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Lấy từ hợp đồng/kỳ đã đối chiếu hoặc user nhập; số thập phân chính xác. |
| TC-TWN-01-V3 | Trường F-TWN-003 | Given nhập Chi phí cố định | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0. |
| TC-TWN-01-V4 | Trường F-TWN-004 | Given nhập Giờ làm thêm mỗi kỳ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0. |
| TC-TWN-01-V5 | Trường F-TWN-005 | Given nhập Tỷ giá quy đổi | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: > 0; kèm ngày tỷ giá; hiện ví dụ 1 JPY = 170 VND do user/giả định. |
| TC-TWN-01-V6 | Trường F-TWN-006 | Given nhập Ngày tỷ giá | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc để hiển thị kết quả quy đổi. |
| TC-TWN-01-V7 | Trường F-TWN-007 | Given nhập Lãi vay giả định | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0; nếu thiếu kết quả gắn nhãn ước tính không lãi. |
| TC-TWN-01-V8 | Trường F-TWN-008 | Given nhập Tiền gửi về mỗi kỳ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0. |
| TC-TWN-01-V9 | Trường F-TWN-009 | Given nhập Tiền dư dự kiến | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống tính; chỉ đọc. |
| TC-TWN-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-TWN-02 – So sánh lời đề nghị việc làm nhiều quốc gia

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-TWN-02-01 | Luồng chính | Given Có ít nhất hai lời đề nghị. | When thực hiện đủ các bước luồng chính | Then So sánh lưu. |
| TC-TWN-02-A1 | Luồng thay thế | Given Có ít nhất hai lời đề nghị. | When Thiếu Law Pack một quốc gia | Then nêu giới hạn, không kết luận. |
| TC-TWN-02-A2 | Luồng thay thế | Given Có ít nhất hai lời đề nghị. | When Khác tiền tệ | Then quy đổi theo tỷ giá user nhập. |
| TC-TWN-02-E1 | Ngoại lệ | Given Có ít nhất hai lời đề nghị. | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-TWN-02-V1 | Trường F-TWN-010 | Given nhập Quốc gia của lời đề nghị việc làm | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết. |
| TC-TWN-02-V2 | Trường F-TWN-002 | Given nhập Thu nhập gộp kỳ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Lấy từ hợp đồng/kỳ đã đối chiếu hoặc user nhập; số thập phân chính xác. |
| TC-TWN-02-V3 | Trường F-CON-006 | Given nhập Đơn vị lương và mức lương | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động. |
| TC-TWN-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-CST-01 – Ghi nhận và phân loại chi phí di cư

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-CST-01-01 | Luồng chính | Given Có hồ sơ và ngữ cảnh việc làm. | When thực hiện đủ các bước luồng chính | Then Khoản chi lưu. |
| TC-CST-01-A1 | Luồng thay thế | Given Có hồ sơ và ngữ cảnh việc làm. | When Không cộng hai loại tiền khi chưa có tỷ giá. | Then Không cộng hai loại tiền khi chưa có tỷ giá. |
| TC-CST-01-A2 | Luồng thay thế | Given Có hồ sơ và ngữ cảnh việc làm. | When Khoản đã hoàn | Then ghi nhận khoản hoàn liên kết. |
| TC-CST-01-E1 | Ngoại lệ | Given Có hồ sơ và ngữ cảnh việc làm. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-CST-01-V1 | Trường F-CST-001 | Given nhập Tên khoản chi | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: 1–200 ký tự. |
| TC-CST-01-V2 | Trường F-CST-002 | Given nhập Nhóm chi phí | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phí đào tạo / Vé máy bay / Khám sức khỏe / Hồ sơ visa / Phí dịch vụ trung gian / Nhà ở sinh hoạt / Khác. |
| TC-CST-01-V3 | Trường F-CST-003 | Given nhập Số tiền | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: > 0; số thập phân chính xác. |
| TC-CST-01-V4 | Trường F-CST-004 | Given nhập Đơn vị tiền | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: ISO 4217; không cộng hai loại tiền khi chưa có tỷ giá. |
| TC-CST-01-V5 | Trường F-CST-005 | Given nhập Trạng thái khoản chi | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Dự kiến / Đã trả / Hoàn lại. |
| TC-CST-01-V6 | Trường F-CST-006 | Given nhập Người chịu phí | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Người lao động / Bên sử dụng lao động / Trung gian / Chưa rõ. |
| TC-CST-01-V7 | Trường F-CST-007 | Given nhập Biên lai/chứng từ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ảnh/PDF; liên kết Evidence Vault. |
| TC-CST-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-CST-02 – Đối chiếu khoản phí với hợp đồng và quy tắc hành lang

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-CST-02-01 | Luồng chính | Given Có khoản chi và Law Pack/hợp đồng liên quan. | When thực hiện đủ các bước luồng chính | Then Trạng thái đối chiếu. |
| TC-CST-02-A1 | Luồng thay thế | Given Có khoản chi và Law Pack/hợp đồng liên quan. | When Không có quy tắc | Then "Chưa đủ dữ liệu". |
| TC-CST-02-A2 | Luồng thay thế | Given Có khoản chi và Law Pack/hợp đồng liên quan. | When Hợp đồng chưa nhập | Then gợi ý nhập hợp đồng (UC-CON-01). |
| TC-CST-02-E1 | Ngoại lệ | Given Có khoản chi và Law Pack/hợp đồng liên quan. | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-CST-02-V1 | Trường F-CST-008 | Given nhập Trạng thái đối chiếu quy tắc phí | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phù hợp / Cần rà soát / Chưa đủ dữ liệu pháp lý. |
| TC-CST-02-V2 | Trường F-CST-007 | Given nhập Biên lai/chứng từ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ảnh/PDF; liên kết Evidence Vault. |
| TC-CST-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-DBT-01 – Quản lý sổ khoản vay và lịch trả nợ

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-DBT-01-01 | Luồng chính | Given Có hồ sơ. | When thực hiện đủ các bước luồng chính | Then Lịch trả lưu. |
| TC-DBT-01-A1 | Luồng thay thế | Given Có hồ sơ. | When Thiếu lãi | Then ghi chú "không lãi". |
| TC-DBT-01-A2 | Luồng thay thế | Given Có hồ sơ. | When Trả trước hạn | Then tính lại lịch. |
| TC-DBT-01-E1 | Ngoại lệ | Given Có hồ sơ. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-DBT-01-V1 | Trường F-DBT-001 | Given nhập Dư nợ gốc | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: > 0. |
| TC-DBT-01-V2 | Trường F-DBT-002 | Given nhập Lãi suất | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0; nếu thiếu, ghi chú tính không lãi. |
| TC-DBT-01-V3 | Trường F-DBT-003 | Given nhập Số tiền mỗi kỳ trả | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: > 0. |
| TC-DBT-01-V4 | Trường F-DBT-004 | Given nhập Số kỳ còn lại | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 1; lịch trả nợ được kiểm thử độc lập. |
| TC-DBT-01-V5 | Trường F-DBT-005 | Given nhập Bên cho vay/người thân | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tối đa 100 ký tự. |
| TC-DBT-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-DBT-02 – Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-DBT-02-01 | Luồng chính | Given Có thông tin thu nhập. | When thực hiện đủ các bước luồng chính | Then Kế hoạch lưu. |
| TC-DBT-02-A1 | Luồng thay thế | Given Có thông tin thu nhập. | When Hệ thống không cung cấp dịch vụ chuyển tiền; chỉ lập kế hoạch. | Then Hệ thống không cung cấp dịch vụ chuyển tiền; chỉ lập kế hoạch. |
| TC-DBT-02-A2 | Luồng thay thế | Given Có thông tin thu nhập. | When Thu nhập thiếu | Then "Chưa đủ dữ liệu". |
| TC-DBT-02-E1 | Ngoại lệ | Given Có thông tin thu nhập. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-DBT-02-V1 | Trường F-DBT-006 | Given nhập Mục tiêu gửi về/tích lũy | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ví dụ Tiền học cho con; Quỹ khẩn cấp. |
| TC-DBT-02-V2 | Trường F-DBT-007 | Given nhập Số tiền mục tiêu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: > 0. |
| TC-DBT-02-V3 | Trường F-DBT-008 | Given nhập Số đã tích lũy | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0 và ≤ mục tiêu. |
| TC-DBT-02-V4 | Trường F-DBT-009 | Given nhập Người nhận tiền gửi về | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tối đa 100 ký tự; đối tượng người nhận tiền khác với người được cấp quyền xem (đã chốt, xem DEC-22). |
| TC-DBT-02-V5 | Trường F-TWN-008 | Given nhập Tiền gửi về mỗi kỳ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ 0. |
| TC-DBT-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-DBT-03 – Kiểm tra chịu áp lực kế hoạch trả nợ

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-DBT-03-01 | Luồng chính | Given Có khoản vay. | When thực hiện đủ các bước luồng chính | Then Kết quả kiểm tra. |
| TC-DBT-03-A1 | Luồng thay thế | Given Có khoản vay. | When Khoảng min>max | Then báo lỗi. |
| TC-DBT-03-E1 | Ngoại lệ | Given Có khoản vay. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-DBT-03-V1 | Trường F-DBT-013 | Given nhập Khoảng thu nhập kiểm tra áp lực | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Min ≤ Max; không gán xác suất. |
| TC-DBT-03-V2 | Trường F-TWN-009 | Given nhập Tiền dư dự kiến | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hệ thống tính; chỉ đọc. |
| TC-DBT-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-DBT-04 – Mời người thân và cấp quyền xem theo từng mục

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-DBT-04-01 | Luồng chính | Given Có dữ liệu để chia sẻ; user đã có tài khoản. | When thực hiện đủ các bước luồng chính | Then Grant gia đình. |
| TC-DBT-04-A1 | Luồng thay thế | Given Có dữ liệu để chia sẻ; user đã có tài khoản. | When Người thân chưa có ứng dụng | Then tạo mã mời. |
| TC-DBT-04-A2 | Luồng thay thế | Given Có dữ liệu để chia sẻ; user đã có tài khoản. | When Mặc định thời hạn khác nhau trong báo cáo | Then xem Gap. |
| TC-DBT-04-E1 | Ngoại lệ | Given Có dữ liệu để chia sẻ; user đã có tài khoản. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-DBT-04-V1 | Trường F-DBT-010 | Given nhập Liên hệ mời người thân | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Email/số điện thoại hoặc mã mời; có phương án không phụ thuộc email. |
| TC-DBT-04-V2 | Trường F-DBT-011 | Given nhập Mục tài chính chia sẻ cho người thân | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương |
| TC-DBT-04-V3 | Trường F-DBT-012 | Given nhập Thời hạn chia sẻ cho người thân | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mặc định 14 ngày; có thể gia hạn. |
| TC-DBT-04-V4 | Trường F-SHR-006 | Given nhập Trạng thái grant | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |
| TC-DBT-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-DBT-05 – Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-DBT-05-01 | Luồng chính | Given Đã có grant người thân. | When thực hiện đủ các bước luồng chính | Then Quyền cập nhật. |
| TC-DBT-05-A1 | Luồng thay thế | Given Đã có grant người thân. | When Thu hồi tất cả. | Then Thu hồi tất cả. |
| TC-DBT-05-E1 | Ngoại lệ | Given Đã có grant người thân. | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-DBT-05-V1 | Trường F-SHR-006 | Given nhập Trạng thái grant | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy. |
| TC-DBT-05-V2 | Trường F-DBT-012 | Given nhập Thời hạn chia sẻ cho người thân | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mặc định 14 ngày; có thể gia hạn. |
| TC-DBT-05-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-DBT-06 – Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-DBT-06-01 | Luồng chính | Given Người thân nhận được lời mời còn hạn. | When thực hiện đủ các bước luồng chính | Then Xem dữ liệu. |
| TC-DBT-06-A1 | Luồng thay thế | Given Người thân nhận được lời mời còn hạn. | When Từ chối lời mời. | Then Từ chối lời mời. |
| TC-DBT-06-A2 | Luồng thay thế | Given Người thân nhận được lời mời còn hạn. | When Hết hạn | Then mời lại. |
| TC-DBT-06-E1 | Ngoại lệ | Given Người thân nhận được lời mời còn hạn. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-DBT-06-V1 | Trường F-DBT-011 | Given nhập Mục tài chính chia sẻ cho người thân | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh phiếu lương |
| TC-DBT-06-V2 | Trường F-SHR-004 | Given nhập Hạn truy cập | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi user đồng ý. |
| TC-DBT-06-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-RAD-01 – Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-RAD-01-01 | Luồng chính | Given Đã có kết quả đối chiếu hợp lệ. | When thực hiện đủ các bước luồng chính | Then Đồng ý được lưu; mọi gói gửi đều qua UC-RAD-02. |
| TC-RAD-01-A1 | Luồng thay thế | Given Đã có kết quả đối chiếu hợp lệ. | When Bấm 'Thu hồi đồng ý' | Then dừng gửi từ kỳ kế tiếp; dữ liệu đã tổng hợp không rút lại được từng cá nhân (cần nêu rõ cho user). |
| TC-RAD-01-A2 | Luồng thay thế | Given Đã có kết quả đối chiếu hợp lệ. | When Tắt từng trường | Then hiệu lực từ kỳ kế tiếp. |
| TC-RAD-01-E1 | Ngoại lệ | Given Đã có kết quả đối chiếu hợp lệ. | When Chế độ B chưa đủ điều kiện | Then chặn và giải thích. |
| TC-RAD-01-E2 | Ngoại lệ | Given Đã có kết quả đối chiếu hợp lệ. | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-RAD-01-V1 | Trường F-RAD-001 | Given nhập Đồng ý tham gia Wage Radar | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào. |
| TC-RAD-01-V2 | Trường F-RAD-002 | Given nhập Chia sẻ mức lương theo giờ (nhiễu) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Làm nhiễu trên máy trước khi gửi. |
| TC-RAD-01-V3 | Trường F-RAD-003 | Given nhập Chia sẻ ngành và vùng | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ mã vùng và ngành, không tên công ty. |
| TC-RAD-01-V4 | Trường F-RAD-004 | Given nhập Chia sẻ số giờ làm thêm | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mặc định tắt. |
| TC-RAD-01-V5 | Trường F-RAD-005 | Given nhập Chia sẻ loại hợp đồng | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ nhóm hợp đồng. |
| TC-RAD-01-V6 | Trường F-RAD-006 | Given nhập Chia sẻ mức thưởng | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mặc định tắt. |
| TC-RAD-01-V7 | Trường F-RAD-007 | Given nhập Chia sẻ thời gian làm việc | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ khoảng. |
| TC-RAD-01-V8 | Trường F-RAD-008 | Given nhập Chế độ Radar | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). |
| TC-RAD-01-V9 | Trường F-RAD-009 | Given nhập Ngưỡng nhóm tối thiểu k | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| TC-RAD-01-V10 | Trường F-RAD-010 | Given nhập Ngân sách riêng tư ε | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |
| TC-RAD-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-RAD-02 – Gửi báo cáo ẩn danh qua Cổng gửi ra

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-RAD-02-01 | Luồng chính | Given Đồng ý còn hiệu lực; kết quả đủ điều kiện tham gia. | When thực hiện đủ các bước luồng chính | Then Báo cáo được Z2 lưu theo thời hạn. |
| TC-RAD-02-A1 | Luồng thay thế | Given Đồng ý còn hiệu lực; kết quả đủ điều kiện tham gia. | When Rút đồng ý trước kỳ | Then bỏ qua. |
| TC-RAD-02-E1 | Ngoại lệ | Given Đồng ý còn hiệu lực; kết quả đủ điều kiện tham gia. | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-RAD-02-E2 | Ngoại lệ | Given Đồng ý còn hiệu lực; kết quả đủ điều kiện tham gia. | When Vượt ngân sách ε | Then không gửi. |
| TC-RAD-02-V1 | Trường F-RAD-001 | Given nhập Đồng ý tham gia Wage Radar | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào. |
| TC-RAD-02-V2 | Trường F-RAD-008 | Given nhập Chế độ Radar | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). |
| TC-RAD-02-V3 | Trường F-RAD-010 | Given nhập Ngân sách riêng tư ε | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |
| TC-RAD-02-V4 | Trường F-RAD-012 | Given nhập Thời hạn lưu báo cáo | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ngày; theo chính sách Radar. |
| TC-RAD-02-V5 | Trường F-SHR-008 | Given nhập Kết quả gửi | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đã gửi / Đã thu hồi / Bạn đã hủy. |
| TC-RAD-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-RAD-03 – Xem tín hiệu tập thể đã qua chính sách công bố

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-RAD-03-01 | Luồng chính | Given Radar có dữ liệu đủ điều kiện. | When thực hiện đủ các bước luồng chính | Then Không đổi dữ liệu. |
| TC-RAD-03-A1 | Luồng thay thế | Given Radar có dữ liệu đủ điều kiện. | When Dữ liệu mô phỏng | Then gắn nhãn 'Mô phỏng'. |
| TC-RAD-03-A2 | Luồng thay thế | Given Radar có dữ liệu đủ điều kiện. | When Ô dưới ngưỡng k | Then hiển thị "ẩn – dưới ngưỡng". |
| TC-RAD-03-E1 | Ngoại lệ | Given Radar có dữ liệu đủ điều kiện. | When Mất mạng | Then chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả. |
| TC-RAD-03-V1 | Trường F-RAD-011 | Given nhập Trạng thái ô tổng hợp | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hiển thị / Ẩn – dưới ngưỡng. |
| TC-RAD-03-V2 | Trường F-RAD-009 | Given nhập Ngưỡng nhóm tối thiểu k | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| TC-RAD-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-RAD-04 – Quản trị chính sách Wage Radar

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-RAD-04-01 | Luồng chính | Given Được cấp quyền. | When thực hiện đủ các bước luồng chính | Then Chính sách mới. |
| TC-RAD-04-A1 | Luồng thay thế | Given Được cấp quyền. | When Giảm k dưới ngưỡng an toàn | Then chặn. |
| TC-RAD-04-A2 | Luồng thay thế | Given Được cấp quyền. | When Chế độ B (bị chặn trong báo cáo) | Then không cho bật. |
| TC-RAD-04-E1 | Ngoại lệ | Given Được cấp quyền. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-RAD-04-V1 | Trường F-RAD-009 | Given nhập Ngưỡng nhóm tối thiểu k | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| TC-RAD-04-V2 | Trường F-RAD-010 | Given nhập Ngân sách riêng tư ε | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |
| TC-RAD-04-V3 | Trường F-RAD-012 | Given nhập Thời hạn lưu báo cáo | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ngày; theo chính sách Radar. |
| TC-RAD-04-V4 | Trường F-RAD-008 | Given nhập Chế độ Radar | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn). |
| TC-RAD-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-RAD-05 – Tổng hợp và công bố tín hiệu theo ngưỡng

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-RAD-05-01 | Luồng chính | Given Báo cáo đủ. | When thực hiện đủ các bước luồng chính | Then Ô công bố. |
| TC-RAD-05-A1 | Luồng thay thế | Given Báo cáo đủ. | When Ô dưới ngưỡng ẩn. | Then Ô dưới ngưỡng ẩn. |
| TC-RAD-05-E1 | Ngoại lệ | Given Báo cáo đủ. | When Cạn ngân sách | Then dừng công bố. |
| TC-RAD-05-V1 | Trường F-RAD-011 | Given nhập Trạng thái ô tổng hợp | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hiển thị / Ẩn – dưới ngưỡng. |
| TC-RAD-05-V2 | Trường F-RAD-009 | Given nhập Ngưỡng nhóm tối thiểu k | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn. |
| TC-RAD-05-V3 | Trường F-RAD-010 | Given nhập Ngân sách riêng tư ε | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý). |
| TC-RAD-05-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SEC-01 – Thiết lập khóa ứng dụng, khóa truy cập và thiết bị

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SEC-01-01 | Luồng chính | Given Đã hoàn tất onboarding; thiết bị hỗ trợ phương thức khóa. | When thực hiện đủ các bước luồng chính | Then Khóa bật. |
| TC-SEC-01-A1 | Luồng thay thế | Given Đã hoàn tất onboarding; thiết bị hỗ trợ phương thức khóa. | When Thêm thiết bị mới | Then xác thực từ thiết bị cũ. |
| TC-SEC-01-A2 | Luồng thay thế | Given Đã hoàn tất onboarding; thiết bị hỗ trợ phương thức khóa. | When Quên khóa | Then dùng cụm khôi phục (UC-SEC-02). |
| TC-SEC-01-E1 | Ngoại lệ | Given Đã hoàn tất onboarding; thiết bị hỗ trợ phương thức khóa. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-SEC-01-V1 | Trường F-SEC-001 | Given nhập Khóa ứng dụng | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Sinh trắc/PIN/passkey; bật mặc định khi có dữ liệu nhạy cảm. |
| TC-SEC-01-V2 | Trường F-SEC-003 | Given nhập Thiết bị tin cậy | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Danh sách thiết bị; có thể thêm thiết bị dự phòng. |
| TC-SEC-01-V3 | Trường F-AUT-013 | Given nhập Phương thức xác thực | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+). |
| TC-SEC-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SEC-02 – Tạo, lưu và kiểm tra cụm khôi phục

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SEC-02-01 | Luồng chính | Given Đã thiết lập khóa. | When thực hiện đủ các bước luồng chính | Then Cụm khôi phục đã ghi. |
| TC-SEC-02-A1 | Luồng thay thế | Given Đã thiết lập khóa. | When Thêm thiết bị dự phòng thay cho cụm khôi phục. | Then Thêm thiết bị dự phòng thay cho cụm khôi phục. |
| TC-SEC-02-A2 | Luồng thay thế | Given Đã thiết lập khóa. | When User bỏ qua | Then hiển thị cảnh báo mất dữ liệu nếu mất thiết bị. |
| TC-SEC-02-E1 | Ngoại lệ | Given Đã thiết lập khóa. | When Mất cả thiết bị và cụm khôi phục | Then không thể khôi phục dữ liệu (theo thiết kế riêng tư). |
| TC-SEC-02-V1 | Trường F-SEC-002 | Given nhập Cụm khôi phục | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hiển thị một lần; user tự lưu; mất cả thiết bị và cụm thì không khôi phục được (AD-6). |
| TC-SEC-02-V2 | Trường F-SEC-003 | Given nhập Thiết bị tin cậy | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Danh sách thiết bị; có thể thêm thiết bị dự phòng. |
| TC-SEC-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SEC-03 – Quản lý quyền riêng tư và đồng ý

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SEC-03-01 | Luồng chính | Given Đã có hồ sơ. | When thực hiện đủ các bước luồng chính | Then Cài đặt lưu. |
| TC-SEC-03-A1 | Luồng thay thế | Given Đã có hồ sơ. | When Rút đồng ý | Then dừng gửi ngay; dữ liệu đã gửi không thể thu hồi theo thiết kế ẩn danh (đã chốt, xem DEC-30). |
| TC-SEC-03-A2 | Luồng thay thế | Given Đã có hồ sơ. | When Tự động chụp (Hình 20) xung đột nguyên tắc riêng tư | Then xem Gap. |
| TC-SEC-03-E1 | Ngoại lệ | Given Đã có hồ sơ. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-SEC-03-V1 | Trường F-SEC-004 | Given nhập Cài đặt Radar | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đồng bộ với đồng ý Radar. |
| TC-SEC-03-V2 | Trường F-SEC-005 | Given nhập Cho phép chia sẻ cho chuyên viên | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bật/tắt chung; mỗi lần chia sẻ vẫn cần xác nhận. |
| TC-SEC-03-V3 | Trường F-SEC-006 | Given nhập Gửi báo cáo ẩn danh để cải thiện | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mặc định tắt; nội dung dữ liệu chưa được mô tả trong báo cáo (đã chốt, xem DEC-25). |
| TC-SEC-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-SEC-04 – Xuất toàn bộ dữ liệu và xóa dữ liệu

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-SEC-04-01 | Luồng chính | Given Xác thực lại. | When thực hiện đủ các bước luồng chính | Then Dữ liệu xuất/xóa. |
| TC-SEC-04-A1 | Luồng thay thế | Given Xác thực lại. | When Hủy trước khi xác nhận | Then không đổi gì. |
| TC-SEC-04-A2 | Luồng thay thế | Given Xác thực lại. | When Xóa tài khoản máy chủ nhưng giữ dữ liệu cục bộ. | Then Xóa tài khoản máy chủ nhưng giữ dữ liệu cục bộ. |
| TC-SEC-04-E1 | Ngoại lệ | Given Xác thực lại. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-SEC-04-E2 | Ngoại lệ | Given Xác thực lại. | When Xung đột với chuỗi băm bất biến | Then chỉ xóa nội dung, giữ mã băm (đã chốt, xem DEC-26). |
| TC-SEC-04-V1 | Trường F-SEC-007 | Given nhập Phạm vi xuất dữ liệu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Toàn bộ / Theo module. |
| TC-SEC-04-V2 | Trường F-SEC-008 | Given nhập Xác nhận xóa dữ liệu | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Xóa cục bộ ngay; bản ở Z2 xóa theo chính sách lưu. |
| TC-SEC-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-ERR-01 – Dựng lại quyền lợi (Rights Reconstruction)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-ERR-01-01 | Luồng chính | Given Có kết quả đối chiếu. | When thực hiện đủ các bước luồng chính | Then Kết quả lưu. |
| TC-ERR-01-A1 | Luồng thay thế | Given Có kết quả đối chiếu. | When Không có nghiệm | Then nêu ràng buộc mâu thuẫn. |
| TC-ERR-01-E1 | Ngoại lệ | Given Có kết quả đối chiếu. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-ERR-01-E2 | Ngoại lệ | Given Có kết quả đối chiếu. | When Hết thời gian giải | Then 'chưa xác định'. |
| TC-ERR-01-V1 | Trường F-ERR-001 | Given nhập Đơn vị quyền lợi mô phỏng (CU) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ là đơn vị mô phỏng trong minh họa; không quy đổi tiền khi chưa xác định. |
| TC-ERR-01-V2 | Trường F-ERR-002 | Given nhập Cận dưới khoảng quyền lợi | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Theo giả thuyết và miền đã mô hình hóa; không phải khoảng tin cậy xác suất. |
| TC-ERR-01-V3 | Trường F-ERR-003 | Given nhập Cận trên khoảng quyền lợi | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: ≥ cận dưới. |
| TC-ERR-01-V4 | Trường F-ERR-004 | Given nhập Mã giả thuyết | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chọn từ danh mục giả thuyết đã kiểm duyệt. |
| TC-ERR-01-V5 | Trường F-ERR-005 | Given nhập Trạng thái giả thuyết | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Khả thi / Bị loại / Chưa đủ dữ liệu. |
| TC-ERR-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-ERR-02 – Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-ERR-02-01 | Luồng chính | Given Có kết quả ERR. | When thực hiện đủ các bước luồng chính | Then Khoảng cập nhật. |
| TC-ERR-02-A1 | Luồng thay thế | Given Có kết quả ERR. | When Không còn câu hỏi an toàn | Then dừng. |
| TC-ERR-02-E1 | Ngoại lệ | Given Có kết quả ERR. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-ERR-02-V1 | Trường F-ERR-006 | Given nhập Câu hỏi/bằng chứng đề xuất | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Phải có lý do, dữ liệu cần bổ sung, kịch bản có thể loại trừ và lựa chọn bỏ qua. |
| TC-ERR-02-V2 | Trường F-ERR-007 | Given nhập Mức hữu ích | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Cao / Vừa / Thấp (xếp hạng theo mức thu hẹp khoảng, không dùng điểm tổng). |
| TC-ERR-02-V3 | Trường F-ERR-008 | Given nhập Mức nỗ lực | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thấp / Vừa / Cao. |
| TC-ERR-02-V4 | Trường F-ERR-009 | Given nhập Quyết định của người dùng | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Làm / Bỏ qua. |
| TC-ERR-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-RCN-01 – Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-RCN-01-01 | Luồng chính | Given Có bối cảnh và quy tắc. | When thực hiện đủ các bước luồng chính | Then Kế hoạch lưu. |
| TC-RCN-01-A1 | Luồng thay thế | Given Có bối cảnh và quy tắc. | When Thiếu nhóm áp dụng | Then Chưa rõ. |
| TC-RCN-01-E1 | Ngoại lệ | Given Có bối cảnh và quy tắc. | When Quốc gia/hành lang chưa có Law Pack được duyệt | Then trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác. |
| TC-RCN-01-E2 | Ngoại lệ | Given Có bối cảnh và quy tắc. | When Thiếu dữ liệu bắt buộc | Then trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0. |
| TC-RCN-01-V1 | Trường F-RCN-001 | Given nhập Mục tiêu chuyển tiếp | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chuyển việc / Kết thúc hợp đồng / Gia hạn / Trở về. |
| TC-RCN-01-V2 | Trường F-RCN-002 | Given nhập Chân trời tính (ngày) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: > 0; hữu hạn. |
| TC-RCN-01-V3 | Trường F-RCN-003 | Given nhập Ngày thông báo (mốc 0) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mốc tham chiếu của các khoảng thời hạn. |
| TC-RCN-01-V4 | Trường F-RCN-004 | Given nhập Ngày mục tiêu | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trong chân trời; ví dụ 20. |
| TC-RCN-01-V5 | Trường F-RCN-005 | Given nhập Hạn cuối | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trong chân trời; ví dụ 30. |
| TC-RCN-01-V6 | Trường F-RCN-006 | Given nhập Ngày giấy phép có thể làm | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Danh sách ngày (ví dụ 12, 18, 24); chưa rõ nguồn (đã chốt, xem DEC-39). |
| TC-RCN-01-V7 | Trường F-RCN-007 | Given nhập Nhóm áp dụng (A/B) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Nếu chưa biết nhóm trả 'Chưa rõ'; không giả định. |
| TC-RCN-01-V8 | Trường F-RCN-008 | Given nhập Trạng thái kết quả | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. |
| TC-RCN-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-RCN-02 – Xem lịch thử, phản ví dụ và việc cần làm

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-RCN-02-01 | Luồng chính | Given Có kết quả. | When thực hiện đủ các bước luồng chính | Then Nhắc hạn. |
| TC-RCN-02-A1 | Luồng thay thế | Given Có kết quả. | When Chưa có kết quả | Then hướng dẫn lập kế hoạch (UC-RCN-01). |
| TC-RCN-02-A2 | Luồng thay thế | Given Có kết quả. | When User đặt nhắc hạn | Then tạo thông báo cục bộ. |
| TC-RCN-02-E1 | Ngoại lệ | Given Có kết quả. | When Đầu vào hoặc Law Pack đã đổi sau lần chạy | Then kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại. |
| TC-RCN-02-V1 | Trường F-RCN-009 | Given nhập Phản ví dụ | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Nêu ràng buộc xung đột; không kết luận pháp lý. |
| TC-RCN-02-V2 | Trường F-RCN-008 | Given nhập Trạng thái kết quả | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác định. |
| TC-RCN-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-KNW-01 – Quản lý nguồn luật và dữ liệu Global

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-KNW-01-01 | Luồng chính | Given Editor có quyền tri thức; danh mục thẩm quyền đã khai báo. | When thực hiện đủ các bước luồng chính | Then Danh mục cập nhật. |
| TC-KNW-01-A1 | Luồng thay thế | Given Editor có quyền tri thức; danh mục thẩm quyền đã khai báo. | When Nguồn trùng | Then từ chối và gợi ý bản có sẵn. |
| TC-KNW-01-A2 | Luồng thay thế | Given Editor có quyền tri thức; danh mục thẩm quyền đã khai báo. | When Nguồn mất hiệu lực | Then đánh dấu ngừng dùng. |
| TC-KNW-01-E1 | Ngoại lệ | Given Editor có quyền tri thức; danh mục thẩm quyền đã khai báo. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-KNW-01-V1 | Trường F-KNW-001 | Given nhập Mã nguồn luật | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất; có đường dẫn nguồn chính thức. |
| TC-KNW-01-V2 | Trường F-KNW-002 | Given nhập Mã thẩm quyền (quốc gia/vùng/hành lang) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Thuộc danh mục Global. |
| TC-KNW-01-V3 | Trường F-KNW-003 | Given nhập Loại gói | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Country / Regional / Migration Corridor / Industry / International Standards / Language. |
| TC-KNW-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-KNW-02 – Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-KNW-02-01 | Luồng chính | Given Có nguồn luật. | When thực hiện đủ các bước luồng chính | Then Bản nháp. |
| TC-KNW-02-A1 | Luồng thay thế | Given Có nguồn luật. | When Quy tắc vượt DSL | Then quy trình thay đổi DSL. |
| TC-KNW-02-E1 | Ngoại lệ | Given Có nguồn luật. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-KNW-02-V1 | Trường F-KNW-004 | Given nhập Mã quy tắc | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Dạng KHAU_TRU_01; duy nhất trong gói. |
| TC-KNW-02-V2 | Trường F-KNW-005 | Given nhập Nội dung quy tắc (Rule DSL) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ dùng toán tử chung của DSL; không nhúng mã tùy ý. |
| TC-KNW-02-V3 | Trường F-KNW-007 | Given nhập Ngày hiệu lực quy tắc | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trục thời gian hiệu lực. |
| TC-KNW-02-V4 | Trường F-KNW-008 | Given nhập Ngày ghi nhận vào hệ thống | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trục thời gian ghi nhận; hai chiều thời gian. |
| TC-KNW-02-V5 | Trường F-KNW-009 | Given nhập Phiên bản Law Pack | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản. |
| TC-KNW-02-V6 | Trường F-KNW-011 | Given nhập Thứ tự ưu tiên áp dụng | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ. |
| TC-KNW-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-KNW-03 – Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-KNW-03-01 | Luồng chính | Given Có bản nháp. | When thực hiện đủ các bước luồng chính | Then Sẵn sàng duyệt. |
| TC-KNW-03-A1 | Luồng thay thế | Given Có bản nháp. | When Không đạt | Then sửa. |
| TC-KNW-03-E1 | Ngoại lệ | Given Có bản nháp. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-KNW-03-V1 | Trường F-KNW-006 | Given nhập Trạng thái quy tắc | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đã duyệt / Chờ duyệt / Chưa có quy tắc / Mới / Sửa. |
| TC-KNW-03-V2 | Trường F-KNW-009 | Given nhập Phiên bản Law Pack | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản. |
| TC-KNW-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-KNW-04 – Rà soát và phê duyệt/trả lại (hai người duyệt)

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-KNW-04-01 | Luồng chính | Given Đã gửi duyệt. | When thực hiện đủ các bước luồng chính | Then Đủ hai duyệt. |
| TC-KNW-04-A1 | Luồng thay thế | Given Đã gửi duyệt. | When Trả lại | Then Editor sửa. |
| TC-KNW-04-E1 | Ngoại lệ | Given Đã gửi duyệt. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-KNW-04-E2 | Ngoại lệ | Given Đã gửi duyệt. | When Reviewer trùng Editor | Then chặn. |
| TC-KNW-04-V1 | Trường F-KNW-012 | Given nhập Quyết định rà soát | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duyệt / Trả lại; reviewer khác editor. |
| TC-KNW-04-V2 | Trường F-KNW-013 | Given nhập Lý do trả lại | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc khi trả lại. |
| TC-KNW-04-V3 | Trường F-KNW-010 | Given nhập Trạng thái phiên bản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. |
| TC-KNW-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-KNW-05 – Ký và phát hành Law Pack

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-KNW-05-01 | Luồng chính | Given Đủ duyệt. | When thực hiện đủ các bước luồng chính | Then Phiên bản mới. |
| TC-KNW-05-A1 | Luồng thay thế | Given Đủ duyệt. | When Thu hồi bản đã phát hành | Then phát hành bản thay thế. |
| TC-KNW-05-E1 | Ngoại lệ | Given Đủ duyệt. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-KNW-05-E2 | Ngoại lệ | Given Đủ duyệt. | When Metadata hết hạn | Then chặn. |
| TC-KNW-05-V1 | Trường F-KNW-014 | Given nhập Chữ ký phát hành | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chữ ký ngưỡng; kiểm hạn metadata. |
| TC-KNW-05-V2 | Trường F-KNW-010 | Given nhập Trạng thái phiên bản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi. |
| TC-KNW-05-V3 | Trường F-AUD-007 | Given nhập Hạn khóa/metadata | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). |
| TC-KNW-05-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-IMP-01 – So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-IMP-01-01 | Luồng chính | Given Có hai phiên bản. | When thực hiện đủ các bước luồng chính | Then Kết quả. |
| TC-IMP-01-A1 | Luồng thay thế | Given Có hai phiên bản. | When Không có thay đổi | Then báo "không tác động". |
| TC-IMP-01-E1 | Ngoại lệ | Given Có hai phiên bản. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-IMP-01-V1 | Trường F-IMP-001 | Given nhập Phiên bản so sánh (từ) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tồn tại trong lịch sử Law Pack. |
| TC-IMP-01-V2 | Trường F-IMP-002 | Given nhập Phiên bản so sánh (đến) | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Khác phiên bản từ. |
| TC-IMP-01-V3 | Trường F-IMP-003 | Given nhập Bộ hồ sơ mẫu tổng hợp | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chỉ dữ liệu tổng hợp (SYNTHETIC DATA). |
| TC-IMP-01-V4 | Trường F-IMP-004 | Given nhập Chuyển nhãn trước → sau | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ví dụ Phù hợp → Cần hỏi lại. |
| TC-IMP-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-IMP-02 – Xem phản ví dụ và quyết định phát hành

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-IMP-02-01 | Luồng chính | Given Có kết quả. | When thực hiện đủ các bước luồng chính | Then Quyết định. |
| TC-IMP-02-A1 | Luồng thay thế | Given Có kết quả. | When Giữ bản cũ. | Then Giữ bản cũ. |
| TC-IMP-02-E1 | Ngoại lệ | Given Có kết quả. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-IMP-02-V1 | Trường F-IMP-005 | Given nhập Phản ví dụ được tạo | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hồ sơ mẫu có nhãn đổi; cần chuyên viên rà soát. |
| TC-IMP-02-V2 | Trường F-IMP-006 | Given nhập Quyết định phát hành | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Gửi duyệt / Giữ bản hiện tại. |
| TC-IMP-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AIS-01 – Giám sát chất lượng AI và GuardProof

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AIS-01-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Báo cáo. |
| TC-AIS-01-A1 | Luồng thay thế | Given Quyền. | When Cảnh báo nghiêm trọng | Then tạm ngừng mô hình (UC-AIS-02). |
| TC-AIS-01-E1 | Ngoại lệ | Given Quyền. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-AIS-01-V1 | Trường F-AIS-005 | Given nhập Chỉ số đánh giá | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tổng hợp; không chứa dữ liệu cá nhân. |
| TC-AIS-01-V2 | Trường F-AIS-006 | Given nhập Cờ dữ liệu tổng hợp | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng. |
| TC-AIS-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AIS-02 – Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AIS-02-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Mô hình cập nhật. |
| TC-AIS-02-A1 | Luồng thay thế | Given Quyền. | When Gỡ mô hình khỏi danh mục. | Then Gỡ mô hình khỏi danh mục. |
| TC-AIS-02-A2 | Luồng thay thế | Given Quyền. | When Quay lại mô hình trước khi đánh giá không đạt. | Then Quay lại mô hình trước khi đánh giá không đạt. |
| TC-AIS-02-E1 | Ngoại lệ | Given Quyền. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-AIS-02-V1 | Trường F-AIS-001 | Given nhập Mã mô hình | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất; ghim phiên bản; kiểm mã băm. |
| TC-AIS-02-V2 | Trường F-AIS-002 | Given nhập Nhiệm vụ mô hình | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Trích xuất điều khoản / Diễn đạt / Trả lời... |
| TC-AIS-02-V3 | Trường F-AIS-003 | Given nhập Trạng thái mô hình | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Đang dùng / Chờ đánh giá / Đã gỡ. |
| TC-AIS-02-V4 | Trường F-AIS-004 | Given nhập Quyền vai trò mô hình ngôn ngữ | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Cho phép / Không (Diễn đạt lại, Trích xuất = Cho phép; Quyết định nhãn pháp lý, Tự bổ sung dữ kiện thiếu = Không). |
| TC-AIS-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AIS-03 – Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AIS-03-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Kết quả. |
| TC-AIS-03-A1 | Luồng thay thế | Given Quyền. | When — | Then — |
| TC-AIS-03-E1 | Ngoại lệ | Given Quyền. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-AIS-03-V1 | Trường F-AIS-005 | Given nhập Chỉ số đánh giá | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tổng hợp; không chứa dữ liệu cá nhân. |
| TC-AIS-03-V2 | Trường F-AIS-006 | Given nhập Cờ dữ liệu tổng hợp | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng. |
| TC-AIS-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-ADM-01 – Xem dashboard hệ thống và giám sát vận hành

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-ADM-01-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Sự cố xử lý. |
| TC-ADM-01-A1 | Luồng thay thế | Given Quyền. | When — | Then — |
| TC-ADM-01-E1 | Ngoại lệ | Given Quyền. | When Không đủ quyền / grant hết hạn hoặc bị thu hồi | Then hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối. |
| TC-ADM-01-V1 | Trường F-ADM-002 | Given nhập Trạng thái tài khoản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hoạt động / Khóa / Chờ xác minh. |
| TC-ADM-01-V2 | Trường F-AUD-008 | Given nhập Mã sự cố | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất. |
| TC-ADM-01-V3 | Trường F-AUD-009 | Given nhập Mức độ sự cố | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Cao/Trung bình/Thấp. |
| TC-ADM-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-ADM-02 – Quản lý tài khoản người dùng và tổ chức

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-ADM-02-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Danh mục cập nhật. |
| TC-ADM-02-A1 | Luồng thay thế | Given Quyền. | When — | Then — |
| TC-ADM-02-E1 | Ngoại lệ | Given Quyền. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-ADM-02-V1 | Trường F-ADM-001 | Given nhập Mã tài khoản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất. |
| TC-ADM-02-V2 | Trường F-ADM-002 | Given nhập Trạng thái tài khoản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Hoạt động / Khóa / Chờ xác minh. |
| TC-ADM-02-V3 | Trường F-ADM-003 | Given nhập Tên tổ chức | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất trong danh mục tổ chức. |
| TC-ADM-02-V4 | Trường F-ADM-004 | Given nhập Loại tổ chức | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: NGO / Công đoàn độc lập / Trung tâm hỗ trợ pháp lý / Khác. |
| TC-ADM-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-ADM-03 – Đăng ký tổ chức và xác minh chuyên viên

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-ADM-03-01 | Luồng chính | Given Hồ sơ. | When thực hiện đủ các bước luồng chính | Then Tài khoản kích hoạt. |
| TC-ADM-03-A1 | Luồng thay thế | Given Hồ sơ. | When Từ chối | Then nộp lại. |
| TC-ADM-03-A2 | Luồng thay thế | Given Hồ sơ. | When Bổ sung hồ sơ | Then quay lại bước kiểm tra. |
| TC-ADM-03-E1 | Ngoại lệ | Given Hồ sơ. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-ADM-03-V1 | Trường F-ADM-003 | Given nhập Tên tổ chức | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất trong danh mục tổ chức. |
| TC-ADM-03-V2 | Trường F-ADM-005 | Given nhập Trạng thái xác minh | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Chờ xác minh / Đã xác minh / Từ chối / Thu hồi. |
| TC-ADM-03-V3 | Trường F-ADM-006 | Given nhập Tư cách hành nghề/chứng nhận chuyên viên | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Bắt buộc với Legal Expert; file PDF/ảnh. |
| TC-ADM-03-V4 | Trường F-ADM-007 | Given nhập Role được gán | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |
| TC-ADM-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-ADM-04 – Phân quyền role và permission

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-ADM-04-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Role cập nhật. |
| TC-ADM-04-A1 | Luồng thay thế | Given Quyền. | When — | Then — |
| TC-ADM-04-E1 | Ngoại lệ | Given Quyền. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-ADM-04-V1 | Trường F-ADM-007 | Given nhập Role được gán | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Tập role theo mục 4; không tự đăng ký quyền chuyên viên/quản trị. |
| TC-ADM-04-V2 | Trường F-ADM-001 | Given nhập Mã tài khoản | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất. |
| TC-ADM-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-ADM-05 – Cấu hình chức năng, gói dịch vụ và thông báo hệ thống

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-ADM-05-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Cấu hình áp dụng. |
| TC-ADM-05-A1 | Luồng thay thế | Given Quyền. | When Hoàn tác về cấu hình trước. | Then Hoàn tác về cấu hình trước. |
| TC-ADM-05-E1 | Ngoại lệ | Given Quyền. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-ADM-05-V1 | Trường F-ADM-008 | Given nhập Cấu hình chức năng | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Khóa cấu hình + giá trị; thay đổi có audit. |
| TC-ADM-05-V2 | Trường F-ADM-009 | Given nhập Gói dịch vụ/thuê bao | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Gói theo số chuyên viên/dung lượng (chưa có giá chính thức). |
| TC-ADM-05-V3 | Trường F-ADM-010 | Given nhập Nội dung thông báo hệ thống | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Không chứa dữ liệu cá nhân. |
| TC-ADM-05-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-ADM-06 – Theo dõi hàng đợi và xử lý sự cố vận hành

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-ADM-06-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Sự cố đóng. |
| TC-ADM-06-A1 | Luồng thay thế | Given Quyền. | When Sự cố liên quan bảo mật | Then chuyển UC-AUD-04. |
| TC-ADM-06-E1 | Ngoại lệ | Given Quyền. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-ADM-06-V1 | Trường F-AUD-008 | Given nhập Mã sự cố | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất. |
| TC-ADM-06-V2 | Trường F-AUD-009 | Given nhập Mức độ sự cố | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Cao/Trung bình/Thấp. |
| TC-ADM-06-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-ADM-07 – Quản lý danh bạ kênh hỗ trợ và tổ chức đã xác minh

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-ADM-07-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Danh bạ. |
| TC-ADM-07-A1 | Luồng thay thế | Given Quyền. | When Kênh không còn hoạt động | Then ngừng công bố. |
| TC-ADM-07-E1 | Ngoại lệ | Given Quyền. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-ADM-07-V1 | Trường F-ADM-011 | Given nhập Kênh hỗ trợ đã xác minh (danh bạ) | When giá trị hợp lệ / không hợp lệ | Then chấp nhận hợp lệ; từ chối theo quy tắc: Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent. |
| TC-ADM-07-V2 | Trường F-ADM-003 | Given nhập Tên tổ chức | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất trong danh mục tổ chức. |
| TC-ADM-07-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AUD-01 – Xem và điều tra nhật ký kiểm toán

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AUD-01-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Báo cáo. |
| TC-AUD-01-A1 | Luồng thay thế | Given Quyền. | When Phát hiện bất thường | Then mở sự cố bảo mật (UC-AUD-04). |
| TC-AUD-01-E1 | Ngoại lệ | Given Quyền. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-AUD-01-V1 | Trường F-AUD-001 | Given nhập Sự kiện kiểm toán | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Ghi mọi truy cập đặc quyền; không sửa/xóa. |
| TC-AUD-01-V2 | Trường F-AUD-002 | Given nhập Người thực hiện | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Mã tài khoản. |
| TC-AUD-01-V3 | Trường F-AUD-003 | Given nhập Thời điểm | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: UTC ISO 8601. |
| TC-AUD-01-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AUD-02 – Quản lý chính sách đồng ý và bảo mật

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AUD-02-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Chính sách mới. |
| TC-AUD-02-A1 | Luồng thay thế | Given Quyền. | When Hoàn tác về phiên bản trước. | Then Hoàn tác về phiên bản trước. |
| TC-AUD-02-E1 | Ngoại lệ | Given Quyền. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-AUD-02-V1 | Trường F-AUD-004 | Given nhập Chính sách đồng ý | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Có phiên bản; thay đổi có audit. |
| TC-AUD-02-V2 | Trường F-AUD-005 | Given nhập Thời hạn lưu metadata | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: > 0; theo chính sách. |
| TC-AUD-02-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AUD-03 – Quản lý khóa ký và hạn metadata

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AUD-03-01 | Luồng chính | Given Quyền. | When thực hiện đủ các bước luồng chính | Then Khóa mới. |
| TC-AUD-03-A1 | Luồng thay thế | Given Quyền. | When Khóa nghi bị lộ | Then thu hồi khẩn cấp (UC-AUD-04). |
| TC-AUD-03-E1 | Ngoại lệ | Given Quyền. | When Phiên hết hạn hoặc thao tác nhạy cảm | Then yêu cầu xác thực lại (MFA chống phishing). |
| TC-AUD-03-V1 | Trường F-AUD-006 | Given nhập Mã khóa ký | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Khóa gốc TUF offline, chữ ký ngưỡng. |
| TC-AUD-03-V2 | Trường F-AUD-007 | Given nhập Hạn khóa/metadata | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày). |
| TC-AUD-03-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### FR-AUD-04 – Xử lý sự cố bảo mật

| Mã TC | Loại | Given | When | Then |
|---|---|---|---|---|
| TC-AUD-04-01 | Luồng chính | Given Có sự cố. | When thực hiện đủ các bước luồng chính | Then Sự cố đóng. |
| TC-AUD-04-A1 | Luồng thay thế | Given Có sự cố. | When Sự cố ảnh hưởng dữ liệu người dùng | Then thông báo người dùng (đã chốt, xem DEC-33). |
| TC-AUD-04-E1 | Ngoại lệ | Given Có sự cố. | When Lỗi hệ thống | Then hiển thị 'error/retry', không mất dữ liệu đã nhập. |
| TC-AUD-04-V1 | Trường F-AUD-008 | Given nhập Mã sự cố | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Duy nhất. |
| TC-AUD-04-V2 | Trường F-AUD-009 | Given nhập Mức độ sự cố | When giá trị hợp lệ / không hợp lệ / để trống | Then chấp nhận hợp lệ; từ chối theo quy tắc: Cao/Trung bình/Thấp. |
| TC-AUD-04-P | Phân quyền | Given người dùng đúng/sai role hoặc grant hết hạn | When truy cập chức năng | Then đúng role được thực hiện; sai role/grant hết hạn bị từ chối, không lộ nội dung |

### 21.X Đánh giá chất lượng yêu cầu (Correct, Complete, Consistent, Unambiguous, Feasible, Verifiable, Traceable)

✔ = đạt theo kiểm tra tự động; ⚠ = cần rà soát (Complete: thiếu luồng thay thế/ngoại lệ hoặc trường; Unambiguous: văn bản còn "chưa rõ/CẦN XÁC NHẬN"). **Correct/Feasible** chỉ có thể xác nhận bởi chủ đầu tư/Architect, nên ✔ ở hai cột này là *giả định chưa được xác nhận*.

| FR | Correct | Complete | Consistent | Unambiguous | Feasible | Verifiable | Traceable |
|---|---|---|---|---|---|---|---|
| FR-AUT-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AUT-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AUT-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AUT-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AUT-05 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-DSH-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-DSH-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-DSH-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-CON-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-CON-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-CON-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-CON-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-LOG-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-LOG-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-LOG-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-LOG-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-PAY-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-PAY-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-PAY-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-PAY-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-GRD-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-EVI-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-EVI-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-EVI-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-EVI-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SHR-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SHR-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-LEG-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-LEG-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-LEG-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AGT-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AGT-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AGT-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-05 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-06 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-07 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-08 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-09 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-10 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-11 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-12 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-13 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SUP-14 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-TWN-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-TWN-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-CST-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-CST-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-DBT-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-DBT-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-DBT-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-DBT-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-DBT-05 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-DBT-06 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-RAD-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-RAD-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-RAD-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-RAD-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-RAD-05 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SEC-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SEC-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-SEC-03 | ✔ | ✔ | ✔ | ⚠ | ✔ | ✔ | ✔ |
| FR-SEC-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-ERR-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-ERR-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-RCN-01 | ✔ | ✔ | ✔ | ⚠ | ✔ | ✔ | ✔ |
| FR-RCN-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-KNW-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-KNW-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-KNW-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-KNW-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-KNW-05 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-IMP-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-IMP-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AIS-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AIS-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AIS-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-ADM-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-ADM-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-ADM-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-ADM-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-ADM-05 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-ADM-06 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-ADM-07 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AUD-01 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AUD-02 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AUD-03 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |
| FR-AUD-04 | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ | ✔ |

**Kết quả kiểm định chéo:** 91/91 FR từ BRD đều có trong SRS (mục 8, 9, 19); 834 test case; 2 FR cần rà soát (⚠). Không có FR nào trong SRS thiếu nguồn BRD (FR sinh 1–1 từ UC). Mọi thông tin chưa có căn cứ đã được đánh dấu `—`/CẦN XÁC NHẬN và tổng hợp ở mục 20.

## 22. Đặc tả giao diện trang chủ, xác thực và bản mẫu tương tác

Mục bổ trợ mục 10. Mã UIR kế thừa từ BRD mục 19. Mô tả từng màn: `MO_TA_GIAO_DIEN.md`.

### 22.1 Yêu cầu chức năng giao diện

| Mã | Tên | Mô tả hệ thống | UIR | UC |
|---|---|---|---|---|
| FR-UI-01 | Hiển thị trang chủ | Trang công khai tải không cần đăng nhập; gồm 13 phần theo thứ tự ở tài liệu giao diện mục 8; menu dính khi cuộn; liên kết neo cuộn mượt | UIR-01, 02 | UC-AUT-01 |
| FR-UI-02 | Chân trang | Hiện 4 cột liên kết, ô nhận tin, mạng xã hội, khung hỗ trợ khẩn cấp, miễn trừ | UIR-01, 18 | — |
| FR-UI-03 | Đăng nhập | Nhận email hoặc số điện thoại và mật khẩu; kiểm tra phía client trước, phía server sau; thành công vào ứng dụng đúng vai trò | UIR-04, 05 | UC-AUT-02 |
| FR-UI-04 | Đăng ký nhiều bước | 4 bước; mỗi bước lưu tạm; quay lại không mất dữ liệu; bước 3 bỏ qua được | UIR-03, 05 | UC-AUT-01, 02 |
| FR-UI-05 | Mã xác minh | 6 chữ số, hiệu lực 10 phút `[ĐX]`, gửi lại sau 60 giây `[ĐX]`, đổi liên hệ | UIR-03 | UC-AUT-02 |
| FR-UI-06 | Khôi phục tài khoản | Quên mật khẩu 3 bước; khôi phục bằng 12 từ; Passkey | UIR-04 | UC-AUT-02, 04, 05 |
| FR-UI-07 | Luồng mở app lần đầu | Khởi động, 4 trang giới thiệu có bỏ qua, ngôn ngữ, tài khoản, PIN 6 số, sinh trắc học, quyền | UIR-06, 07 | UC-AUT-01, UC-SEC-01 |
| FR-UI-08 | Khóa ứng dụng | Màn khóa bằng PIN hoặc sinh trắc học khi mở lại | UIR-06 | UC-SEC-01 |
| FR-UI-09 | Menu và điều hướng | Menu theo vai trò, thu gọn, thông báo, tìm kiếm, ngôn ngữ, tài khoản; Đăng xuất về trang chủ | UIR-08 | Toàn bộ |
| FR-UI-10 | Phản hồi người dùng | Lỗi, trống, tải, thiếu dữ liệu theo UIR-14; thông báo ngắn tự tắt | UIR-05, 14 | Toàn bộ |
| FR-UI-11 | Màn theo bước của UC | Mỗi UC có màn bước, thay thế, ngoại lệ, hoàn tất, giữ dữ liệu khi lỗi | UIR-13 | 91 UC |
| FR-UI-12 | Hộp thoại xác nhận | Hộp thoại nêu hậu quả; Esc hoặc nhấn nền đóng; trả tiêu điểm về nút gọi | UIR-12, 15 | UC-SHR, UC-ADM |
| FR-UI-13 | Đa ngôn ngữ | Đổi ngôn ngữ không mất ngữ cảnh; chữ dài không tràn | UIR-07 | — |
| FR-UI-14 | Đáp ứng kích thước | Điểm ngắt 1100 px và 700 px; app 390 px; không cuộn ngang | UIR-10 | — |

### 22.2 Kiểm tra dữ liệu nhập (xác thực)

| Trường | Luật | Thông báo |
|---|---|---|
| Email hoặc số điện thoại | Bắt buộc; đúng định dạng email hoặc số quốc tế | "Nhập email hoặc số điện thoại của bạn." |
| Mật khẩu (đăng nhập) | Bắt buộc | "Mật khẩu chưa đúng. Kiểm tra lại hoặc chọn Quên mật khẩu." |
| Mật khẩu (tạo mới) | ≥ 10 ký tự; hiện độ mạnh | "Mật khẩu cần ít nhất 10 ký tự." |
| Điều khoản | Phải đồng ý | "Bạn cần đồng ý với điều khoản để tiếp tục." |
| Mã 6 số | Đủ 6 chữ số | "Nhập đủ 6 chữ số của mã." |
| Quốc gia nơi làm việc | Bắt buộc khi không bỏ qua | "Chọn quốc gia nơi làm việc để dùng đúng gói luật." |
| Mã đặt lại | 6 chữ số | "Mã gồm 6 chữ số." |
| Cụm từ khôi phục | 12 từ | "Cụm từ khôi phục gồm 12 từ." |

Lưu ý: văn bản chính thức **CẦN XÁC NHẬN**; ngưỡng ≥ 10 ký tự và thời hạn mã là mặc định BA. Giới hạn số lần đăng nhập sai và khóa tạm: **CẦN XÁC NHẬN** (không tự đặt).

### 22.3 Bản mẫu tương tác (không phải hệ thống thật)

- Tài khoản mẫu `nguoi.lao.dong@demo.vn`, `chuyen.vien@demo.vn`, `quan.tri@demo.vn` với mật khẩu mẫu chỉ dùng để chạy bản mẫu; **không** được đưa vào hệ thống thật.
- Dữ liệu, số liệu, tên người, quốc gia, trạng thái luật trong bản mẫu là **dữ liệu minh họa**.
- Nút chưa có trang đích (chân trang, cửa hàng ứng dụng, Google) chỉ hiện thông báo.

### 22.4 Tiêu chí nghiệm thu giao diện

| Mã | Điều kiện | Cách kiểm | UIR |
|---|---|---|---|
| AC-UI-01 | Trang chủ hiển thị đủ 13 phần và chân trang với 4 cột liên kết | Đối chiếu danh sách mục 8 | UIR-01 |
| AC-UI-02 | Từ trang chủ đi tới đăng nhập, đăng ký, trở lại trang chủ không lỗi | Chạy luồng | UIR-02 |
| AC-UI-03 | Đăng ký đủ 4 bước; quay lại giữ dữ liệu; bỏ qua bước 3 được | Kịch bản | UIR-03 |
| AC-UI-04 | Mỗi lỗi nhập ở mục 22.2 hiện đúng thông báo và không xóa dữ liệu đã nhập | Kiểm từng trường | UIR-05 |
| AC-UI-05 | Mọi nút trong bản mẫu phản hồi (chuyển màn, mở hộp thoại hoặc thông báo) | Bấm toàn bộ | UIR-16 |
| AC-UI-06 | Menu thu gọn và mở lại giữ màn hiện tại | Kiểm | UIR-08 |
| AC-UI-07 | Ở 1440, 1180, 760, 390 px không có cuộn ngang, không chồng chữ | Đổi kích thước | UIR-10 |
| AC-UI-08 | Giao diện cuối không hiện mã màn hình hoặc nhãn "bản dùng thử" | Rà soát chữ | UIR-09 |
| AC-UI-09 | Mỗi UC có đủ màn bước, thay thế, ngoại lệ, hoàn tất đúng số trong mục 11 của tài liệu giao diện | Đếm | UIR-13 |
| AC-UI-10 | Bàn phím: duyệt hết landing và biểu mẫu xác thực, có viền tiêu điểm | Kiểm tay | UIR-15 |
| AC-UI-11 | Đăng xuất từ menu tài khoản đưa về trang chủ | Kịch bản | UIR-16 |
| AC-UI-12 | Biểu đồ khi thiếu dữ liệu hiện "Chưa đủ dữ liệu" thay vì 0 | Dữ liệu rỗng | UIR-14 |

### 22.5 Truy vết UIR → FR-UI → AC-UI

| UIR | FR-UI | AC-UI |
|---|---|---|
| UIR-01 | FR-UI-01, 02 | AC-UI-01 |
| UIR-02 | FR-UI-01 | AC-UI-02 |
| UIR-03 | FR-UI-04, 05 | AC-UI-03 |
| UIR-04 | FR-UI-03, 06 | AC-UI-04 |
| UIR-05 | FR-UI-03, 04, 10 | AC-UI-04 |
| UIR-06 | FR-UI-07, 08 | AC-UI-05 |
| UIR-07 | FR-UI-07, 13 | AC-UI-07 |
| UIR-08 | FR-UI-09 | AC-UI-06 |
| UIR-09 | FR-UI-09 | AC-UI-08 |
| UIR-10 | FR-UI-14 | AC-UI-07 |
| UIR-12 | FR-UI-12 | AC-UI-05 |
| UIR-13 | FR-UI-11 | AC-UI-09 |
| UIR-14 | FR-UI-10 | AC-UI-12 |
| UIR-15 | FR-UI-12 | AC-UI-10 |
| UIR-16 | FR-UI-09 | AC-UI-05, AC-UI-11 |

### 22.6 Yêu cầu phi chức năng giao diện

| Mã | Yêu cầu | Trạng thái |
|---|---|---|
| NFR-UI-01 | Màn đầu hiển thị nội dung chính ≤ 2,5 s trên 4G trung bình | CẦN XÁC NHẬN |
| NFR-UI-02 | Tương phản ≥ 4,5:1 chữ thường, ≥ 3:1 chữ lớn | Đề xuất |
| NFR-UI-03 | Vùng chạm ≥ 44×44 px trên app | Đề xuất |
| NFR-UI-04 | Tôn trọng cài đặt giảm chuyển động của hệ điều hành | Đề xuất |
| NFR-UI-05 | Trình duyệt hỗ trợ: bản mới nhất và liền trước của Chrome, Safari, Edge, Firefox | CẦN XÁC NHẬN |
