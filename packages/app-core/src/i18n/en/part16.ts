export const PART16: Record<string, string> = {
  'Ca cần tư cách hành nghề → chuyển .': 'Case needs a professional licence → transfer to.',
  'Ca đã có người nhận → hiển thị người đang phụ trách, không cho nhận trùng.':
    'Case already taken → show who holds it; it cannot be taken twice.',
  'Ca gán cho chuyên viên': 'Case assigned to a specialist',
  'Ca được tiếp nhận, gán người phụ trách.': 'The case is accepted and assigned.',
  'Mới Đang xem': 'New Being viewed',
  'Phân công, đặt ưu tiên và chuyển ca': 'Assign, set priority and transfer cases',
  'Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm':
    'Open a case, read the shared pack and verify hash commitments',
  'Quản lý chọn ca trong hàng đợi.': 'The manager picks a case in the queue.',
  'Trước khi bắt đầu: Quản lý ca có quyền trong tổ chức; ca đang mở':
    'Before you start: the case manager has rights in the organisation; the case is open',
  'Chuyển sang tổ chức khác → cần grant mới của user, ca hiện tại chuyển…':
    'Transfer to another organisation → needs a new grant from the user, the current case becomes…',
  'Người nhận mới không có quyền với phạm vi grant → chặn và báo lý do':
    'New owner has no rights for the grant scope → blocked with the reason',
  'Chọn người xử lý trong tổ chức (đang hoạt động, đủ tư cách).':
    'Choose an owner in the organisation (active and qualified).',
  'Đặt mức ưu tiên và ghi chú.': 'Set priority and a note.',
  'Mức ưu tiên': 'Priority level',
  'Cao / Trung bình / Thấp (đã chốt, xem DEC-38)': 'High / Medium / Low (decided, see DEC-38)',
  'Lưu; hệ thống kiểm tra grant còn hiệu lực với người nhận mới.':
    'Save; the system checks the grant is valid for the new owner.',
  'Thông báo người nhận và ghi nhật ký phân công.': 'Notify the owner and log the assignment.',
  'Chuyển sang tổ chức khác → cần grant mới của user, ca hiện tại chuyển chỉ đọc.':
    'Transfer to another organisation → needs a new grant from the user; the current case becomes read only.',
  'Người nhận mới không có quyền với phạm vi grant → chặn và báo lý do.':
    'New owner has no rights for the grant scope → blocked with the reason.',
  'Ca được phân công': 'Case assigned',
  'Ca được phân công; lịch sử chuyển ca.': 'Assigned case; transfer history.',
  'Đang xem Đang xử lý': 'Being viewed In progress',
  'Chuyển ca cho chuyên gia pháp lý và nhận ý kiến':
    'Refer the case to a legal expert and receive an opinion',
  'Chuyên viên mở ca đang phụ trách.': 'The specialist opens a case they hold.',
  'Trước khi bắt đầu: Grant còn hạn; chuyên viên đã nhận ca':
    'Before you start: the grant is valid; the specialist has taken the case',
  'Trường bạn giữ kín → chỉ xác minh cam kết mã băm, không xem nội dung':
    'Field you keep hidden → only its hash commitment is verified, content not viewed',
  'Gói đã được thay bằng gói mới → mở phiên bản mới nhất và giữ lịch sử':
    'Pack replaced by a new one → open the latest version and keep history',
  'Cam kết không khớp → cảnh báo, không dùng mục đó làm căn cứ, ghi nhật…':
    'Commitment mismatch → warn, do not rely on that item, log…',
  'Hệ thống giải mã gói bằng khóa của chuyên viên (Z2).':
    "The system decrypts the pack with the specialist's key (Z2).",
  'Hiển thị các mục được chia sẻ với nhãn Khớp/Lệch/Chưa đủ dữ liệu.':
    'Show shared items labelled Matches/Mismatch/Not enough data.',
  'Hệ thống xác minh cam kết mã băm của từng mục.': "The system verifies each item's hash commitment.",
  'Chuyên viên đánh dấu mục cần rà soát; ghi nhật ký mở ca.':
    'The specialist flags items to review; opening the case is logged.',
  'Trường bạn giữ kín → chỉ xác minh cam kết mã băm, không xem nội dung.':
    'Field you keep hidden → only its hash commitment is verified, content not viewed.',
  'Gói đã được thay bằng gói mới → mở phiên bản mới nhất và giữ lịch sử.':
    'Pack replaced by a new one → open the latest version and keep history.',
  'Cam kết không khớp → cảnh báo, không dùng mục đó làm căn cứ, ghi nhật ký.':
    'Commitment mismatch → warn, do not rely on that item, log it.',
  'Ca đã đọc; audit ghi lại': 'Case read; recorded in the audit',
  'Hồ sơ ca đã giải mã trong phạm vi grant; danh sách mục cần rà soát.':
    'Case records decrypted within the grant scope; list of items to review.',
  'Đang xem': 'Being viewed',
  'Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant':
    'Review contract, pay and evidence within the grant scope',
  'Chọn loại rà soát (hợp đồng, lương, chi phí, chứng cứ).':
    'Choose the review type (contract, pay, costs, evidence).',
  'Trước khi bắt đầu: Đã mở ca; dữ liệu nằm trong phạm vi grant':
    'Before you start: the case is open; data is within the grant scope',
  'Thiếu dữ liệu → yêu cầu bổ sung thay vì kết luận': 'Missing data → ask for it instead of concluding',
  'Hạng mục ngoài phạm vi grant → hệ thống không hiển thị và ghi nhận…':
    'Item outside the grant scope → the system hides it and records…',
  'Xem kết quả đối chiếu do hệ thống đã tính trên máy người dùng.':
    "View the check results the system calculated on the user's device.",
  'Mở căn cứ của từng hạng mục.': 'Open the basis of each item.',
  'Ghi nhận xét và đánh dấu hạng mục cần hỏi thêm.': 'Comment and flag items to ask about.',
  'Quyết định: yêu cầu bổ sung, chuyển chuyên gia hoặc lập hồ sơ kiểm chứng.':
    'Decide: ask for more, refer to an expert, or build verifiable records.',
  'Thiếu dữ liệu → yêu cầu bổ sung thay vì kết luận.': 'Missing data → ask for it instead of concluding.',
  'Hạng mục ngoài phạm vi grant → hệ thống không hiển thị và ghi nhận cần grant mới.':
    'Item outside the grant scope → the system hides it and notes that a new grant is needed.',
  'Nhận xét ca': 'Case comments',
  'Ghi chú rà soát; quyết định bước tiếp theo.': 'Review notes; decide the next step.',
  'Đang xử lý': 'In progress',
  'Chuyên viên chọn mẫu phản hồi phù hợp.': 'The specialist picks a suitable reply template.',
  'Trước khi bắt đầu: Chuyên viên đã rà soát; ca đang Đang xử lý':
    'Before you start: the specialist has reviewed; the case is In progress',
  'Mẫu phản hồi': 'Reply template',
  'Chọn từ thư viện mẫu đã duyệt': 'Chosen from the approved template library',
  'Lưu nháp để gửi sau': 'Save a draft to send later',
  'Quản lý ca duyệt trước khi gửi với ca nhạy cảm (đã chốt, xem DEC-34)':
    'A case manager approves before sending for sensitive cases (decided, see DEC-34)',
  'Checklist chưa đạt → chặn gửi, nêu mục chưa đạt': 'Checklist not met → sending blocked, unmet items named',
  'Soạn nội dung, nêu rõ mục cần bổ sung và lý do.': 'Write the content, stating what is needed and why.',
  'Hệ thống chạy checklist an toàn (không cam kết kết quả pháp lý, không yêu cầu dữ liệu ngoài phạm vi grant).':
    'The system runs the safety checklist (no promised legal outcome, no request for data outside the grant).',
  'Gửi tới bạn qua kênh trong ứng dụng.': 'Sent to you through the in-app channel.',
  'Ca chuyển Chờ người dùng; bạn nhận thông báo.': 'The case becomes Waiting for user; you are notified.',
  'Lưu nháp để gửi sau.': 'Save a draft to send later.',
  'Quản lý ca duyệt trước khi gửi với ca nhạy cảm (đã chốt, xem DEC-34).':
    'A case manager approves before sending for sensitive cases (decided, see DEC-34).',
  'Checklist chưa đạt → chặn gửi, nêu mục chưa đạt.':
    'Checklist not met → sending blocked, unmet items named.',
  'Phản hồi đã gửi, có nhật ký': 'The reply is sent and logged',
  'Tin nhắn đã gửi; ca ở trạng thái Chờ người dùng.': 'Message sent; the case is Waiting for user.',
  'Đang xử lý Chờ người dùng': 'In progress Waiting for user',
  'Mở Hồ sơ kiểm chứng của ca.': "Open the case's verifiable records.",
  'Trước khi bắt đầu: Đã rà soát; có kết quả cần chứng minh':
    'Before you start: reviewed; there is a result to prove',
  'Mệnh đề không đủ nguồn → Từ chối': 'Claim without enough sources → Refused',
  'Chuyên gia pháp lý ký xác nhận thêm': 'A legal expert co-signs',
  'Xem từng mệnh đề cùng căn cứ và mức kiểm chứng.': 'View each claim with its basis and verification level.',
  'Bấm "Xác minh lại" để chạy lại trên dữ liệu được chia sẻ.':
    'Press "Verify again" to re-run on the shared data.',
  'Lý do đóng ca': 'Reason for closing',
  'Bắt buộc khi đóng': 'Required when closing',
  'Loại bỏ hoặc gắn nhãn mệnh đề không đủ nguồn.': 'Remove or label claims without enough sources.',
  'Xuất gói kiểm chứng; chuyển sang đóng ca khi đủ.':
    'Export the verification pack; move to closing when complete.',
  'Mệnh đề không đủ nguồn → Từ chối.': 'Claim without enough sources → Refused.',
  'Chuyên gia pháp lý ký xác nhận thêm.': 'A legal expert co-signs.',
  'Gói kiểm chứng': 'Verification pack',
  'Hồ sơ kiểm chứng và gói xuất.': 'Verifiable records and export pack.',
  'Toàn vẹn / Từ chối / Chưa đủ dữ liệu': 'Intact / Refused / Not enough data',
  'Đóng/mở lại ca và báo cáo ca': 'Close or reopen cases and report on them',
  'Rà soát lịch chuyển tiếp và phản ví dụ': 'Review the transition schedule and counterexamples',
  'Chuyên viên mở Rà soát lịch.': 'The specialist opens Schedule review.',
  'Trước khi bắt đầu: Có kế hoạch RCN được chia sẻ trong grant':
    'Before you start: an RCN plan is shared in the grant',
  'Lưu nháp': 'Save draft',
  'Chuyển chuyên gia nếu cần ý kiến pháp lý': 'Refer to an expert if a legal opinion is needed',
  'Xem trạng thái từng ngày của từng kịch bản.': 'View the status of each day in each scenario.',
  'Thêm kịch bản/phản ví dụ nếu cần.': 'Add scenarios or counterexamples if needed.',
  'Soạn giải thích cho user.': 'Write an explanation for the user.',
  'Gửi cùng lịch và phản ví dụ đính kèm.': 'Send it with the schedule and counterexamples.',
  'Lưu nháp.': 'Save draft.',
  'Chuyển chuyên gia nếu cần ý kiến pháp lý.': 'Refer to an expert if a legal opinion is needed.',
  'Giải thích gửi user': 'Explanation to the user',
  'Phản hồi rà soát lịch gửi user.': 'Schedule review reply to the user.',
  'Tra cứu luật theo phạm vi và Kho phản ví dụ': 'Scoped law lookup and counterexample library',
  'Chọn Tra cứu luật.': 'Choose Law lookup.',
  'Trước khi bắt đầu: Đã đăng nhập; tổ chức được cấp quyền tra cứu':
    'Before you start: signed in; the organisation may look up',
  'Ngoài phạm vi chuyên môn → chuyển chuyên gia': 'Outside your expertise → refer to an expert',
  'Không có kết quả → nêu "chưa có dữ liệu phạm vi này"': 'No result → state "no data for this scope yet"',
  'Chọn phạm vi và nhập câu tra cứu.': 'Choose the scope and enter the query.',
  'Hệ thống trả kết quả từ gói luật đã duyệt và Kho phản ví dụ.':
    'The system returns results from approved law packs and the counterexample library.',
  'Xem căn cứ và phiên bản áp dụng.': 'View the basis and applicable version.',
  'Lưu kết quả vào ghi chú ca.': 'Save the result to the case notes.',
  'Ngoài phạm vi chuyên môn → chuyển chuyên gia.': 'Outside your expertise → refer to an expert.',
  'Không có kết quả → nêu "chưa có dữ liệu phạm vi này".': 'No result → state "no data for this scope yet".',
  'Kết quả tra cứu': 'Lookup result',
  'Kết quả tra cứu kèm phiên bản; ghi chú ca.': 'Lookup result with version; case note.',
  'Chuyên viên chọn "Chuyển chuyên gia" và nêu câu hỏi.':
    'The specialist chooses "Refer to expert" and states the question.',
  'Trước khi bắt đầu: Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép':
    'Before you start: the case needs a professional licence; the expert belongs to a verified organisation; the grant allows it',
  'Chuyên gia từ chối → chuyển chuyên gia khác': 'Expert declines → refer to another',
  'Cần grant mở rộng → yêu cầu bạn cấp thêm': 'Wider grant needed → ask you to add it',
  'Chuyên gia nhận ca và xem gói trong phạm vi grant.':
    'The expert takes the case and views the pack within the grant.',
  'Chuyên gia nhận ca': 'Expert taking the case',
  'Bắt buộc khi chuyển chuyên gia; có tư cách hành nghề đã xác minh':
    'Required when referring; with a verified professional licence',
  'Chuyên gia cho ý kiến, có thể yêu cầu bổ sung.': 'The expert gives an opinion and may ask for more.',
  'Ý kiến gắn vào ca, ghi nhật ký.': 'The opinion is attached to the case and logged.',
  'Chuyên viên dùng ý kiến để phản hồi user.': 'The specialist uses the opinion to reply to the user.',
  'Chuyên gia từ chối → chuyển chuyên gia khác.': 'Expert declines → refer to another.',
  'Cần grant mở rộng → yêu cầu bạn cấp thêm.': 'Wider grant needed → ask you to add it.',
  'Ý kiến chuyên gia': 'Expert opinion',
  'Ý kiến chuyên gia gắn với ca.': 'Expert opinion attached to the case.',
  'Đang xử lý Đã chuyển Có ý kiến': 'In progress Referred Opinion received',
  'Chuyên viên đề nghị đóng ca với lý do.': 'The specialist proposes closing the case with a reason.',
  'Trước khi bắt đầu: Ca đã xử lý và phản hồi user; checklist đóng ca đạt':
    'Before you start: the case is handled and answered; the closing checklist is met',
  'Mở lại ca cần grant mới của user': 'Reopening needs a new grant from the user',
  'Quản lý trả lại → chuyên viên bổ sung': 'Manager sends it back → the specialist adds more',
  'Quản lý ca xem lại kết quả và checklist.': 'The case manager reviews the result and checklist.',
  'Quản lý phê duyệt hoặc trả lại.': 'The manager approves or sends back.',
  'Ca chuyển Đã đóng; grant hết hiệu lực theo cấu hình.':
    'The case becomes Closed; the grant ends as configured.',
  'Báo cáo ca cập nhật; thông báo user.': 'The case report is updated; the user is notified.',
  'Mở lại ca cần grant mới của user.': 'Reopening needs a new grant from the user.',
  'Quản lý trả lại → chuyên viên bổ sung.': 'Manager sends it back → the specialist adds more.',
  'Ca đóng': 'Case closed',
  'Ca đã đóng và báo cáo ca.': 'Closed case and case report.',
  'Đã xong Đã đóng': 'Done Closed',
  'Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức':
    'Summary reports, reply templates and team management',
  'Chọn loại báo cáo ca.': 'Choose the case report type.',
  'Trước khi bắt đầu: Quản lý được ủy quyền; dữ liệu chỉ ở dạng tổng hợp/metadata':
    'Before you start: the manager is authorised; data is aggregate or metadata only',
  'Ngoài phạm vi tổ chức → từ chối': 'Outside the organisation → refused',
  'Báo cáo cho nhà tài trợ chưa có đặc tả → xem Gap': 'Funder report not yet specified → see Gap',
  'Chọn kỳ và bộ lọc.': 'Choose the period and filters.',
  'Xem hoặc xuất báo cáo (không có nội dung hồ sơ cá nhân).':
    'View or export the report (no personal record content).',
  'Quản lý mẫu phản hồi (thêm/sửa/ngừng dùng).': 'Manage reply templates (add/edit/retire).',
  'Quản lý nhóm/thành viên của tổ chức.': "Manage the organisation's teams and members.",
  'Ngoài phạm vi tổ chức → từ chối.': 'Outside the organisation → refused.',
  'Báo cáo cho nhà tài trợ chưa có đặc tả → xem Gap.': 'Funder report not yet specified → see Gap.',
  'Báo cáo': 'Reports',
  'Báo cáo tổng hợp; mẫu và nhóm cập nhật.': 'Summary report; templates and teams updated.',
  'Quản lý tài khoản người dùng và tổ chức': 'Manage user and organisation accounts',
  'Chọn tài khoản hoặc tổ chức.': 'Choose an account or organisation.',
  'Mã tài khoản': 'Account code',
  'Trạng thái tài khoản': 'Account status',
  'Hoạt động / Khóa / Chờ xác minh': 'Active / Locked / Awaiting verification',
  'Thêm mới hoặc sửa thông tin.': 'Add or edit information.',
  'Loại tổ chức': 'Organisation type',
  'NGO / Công đoàn độc lập / Trung tâm hỗ trợ pháp lý / Khác':
    'NGO / Independent union / Legal aid centre / Other',
  'Gán membership và trạng thái.': 'Set membership and status.',
  'Xác thực nhiều lớp cho thao tác nhạy cảm.': 'Multi-factor authentication for sensitive actions.',
  'Lưu; ghi audit.': 'Save; write the audit log.',
  'Danh mục cập nhật': 'Directory updated',
  'Tài khoản.': 'Account.',
  'Hoạt động/Khóa': 'Active/Locked',
  'Tổ chức hoặc chuyên viên nộp hồ sơ.': 'The organisation or specialist submits a file.',
  'Từ chối → nộp lại': 'Rejected → resubmit',
  'Bổ sung hồ sơ → quay lại bước kiểm tra': 'Documents added → back to the checking step',
  'Admin kiểm tra giấy tờ.': 'Admin checks the documents.',
  'Admin phê duyệt hoặc từ chối kèm lý do.': 'Admin approves or rejects with a reason.',
  'Gán role (Specialist/Manager/Legal Expert).': 'Assign a role (Specialist/Manager/Legal Expert).',
  'Thông báo kết quả; tạo nhật ký.': 'Report the result; write the log.',
  'Trạng thái xác minh': 'Verification status',
  'Chờ xác minh / Đã xác minh / Từ chối / Thu hồi': 'Awaiting / Verified / Rejected / Revoked',
  'Từ chối → nộp lại.': 'Rejected → resubmit.',
  'Bổ sung hồ sơ → quay lại bước kiểm tra.': 'Documents added → back to the checking step.',
  'Tài khoản kích hoạt': 'Account activated',
  'Kết quả xác minh.': 'Verification result.',
  'Chờ xác minh Đã xác minh': 'Awaiting verification Verified',
};
