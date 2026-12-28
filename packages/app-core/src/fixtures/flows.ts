// Flow content taken from the design boards of 24/12/2026. Edit freely; it is no longer generated.
import type { FlowDef } from '../flow.js';
import type { Role } from '../model.js';

export const FLOWS: Record<Role, FlowDef[]> = {
  worker: [
    {
      code: 'UC-AUT-01',
      title: 'Onboarding & thiết lập hồ sơ ban đầu',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở ứng dụng, chọn ngôn ngữ giao diện.',
          notes: ['Trước khi bắt đầu: Cài đặt ứng dụng/truy cập web; chưa có hồ sơ'],
          fields: [
            {
              key: 'f0',
              label: 'Ngôn ngữ giao diện',
              required: true,
              hint: 'Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack)',
            },
            {
              key: 'f1',
              label: 'Tên hiển thị',
              required: true,
              hint: '1–100 ký tự; không bắt buộc là tên thật',
            },
            {
              key: 'f2',
              label: 'Tình trạng lưu trú/giấy phép lao động',
              hint: 'Thuộc danh mục tư cách của quốc gia; không bắt buộc, bạn có quyền bỏ qua',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Bỏ qua trường tùy chọn → hồ sơ vẫn tạo; các chức năng cần trường đó…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Người chuẩn bị di cư chưa có nơi làm việc → chọn quốc gia dự kiến,…',
              to: 'A2',
            },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn nơi làm việc (quốc gia/vùng) và tiền tệ; các trường khác có thể bỏ qua.',
          fields: [
            {
              key: 'f0',
              label: 'Quốc gia xuất phát',
              hint: 'Thuộc danh mục quốc gia (Global master data). Bạn được phép bỏ qua',
            },
            {
              key: 'f1',
              label: 'Quốc gia nơi làm việc',
              required: true,
              hint: 'Thuộc danh mục quốc gia; quyết định Law Pack áp dụng',
            },
            {
              key: 'f2',
              label: 'Vùng/tỉnh/bang nơi làm việc',
              hint: 'Thuộc danh mục vùng của quốc gia đã chọn',
            },
            { key: 'f3', label: 'Ngành/nhóm việc làm', hint: 'Thuộc danh mục ngành (Industry Pack)' },
            { key: 'f4', label: 'Đơn vị tiền nơi làm việc', required: true, hint: 'Mã ISO 4217' },
            { key: 'f5', label: 'Đơn vị tiền quê nhà', hint: 'Mã ISO 4217' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question:
            'Hệ thống kiểm tra trạng thái gói tri thức của phạm vi đã chọn và hiển thị độ phủ (đã có / thiếu duyệt / chưa có dữ liệu).',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Bạn chọn chế độ: chỉ cục bộ hoặc đăng ký tài khoản để dùng hỗ trợ/chia sẻ.',
          fields: [
            {
              key: 'f0',
              label: 'Giai đoạn hành trình',
              required: true,
              hint: 'Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question:
            'Hệ thống tạo hồ sơ, EmploymentContext đầu tiên và chuyển tới (khóa ứng dụng) rồi Tổng quan.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            "Bỏ qua trường tùy chọn → hồ sơ vẫn tạo; các chức năng cần trường đó hiển thị 'chưa đủ dữ liệu'.",
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            "Người chuẩn bị di cư chưa có nơi làm việc → chọn quốc gia dự kiến, đánh dấu giai đoạn 'Trước khi sang'.",
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Hồ sơ cục bộ và bối cảnh việc làm đầu tiên được tạo, dữ liệu nằm trên thiết bị',
            'Kết quả',
            'Hồ sơ người lao động; EmploymentContext #1.',
            'Chưa có Đã tạo',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký, đăng nhập & quản lý phiên theo role', screen: 'UC-AUT-02_s1' },
            { label: 'Quản lý bối cảnh việc làm theo thời gian', screen: 'UC-AUT-03_s1' },
            { label: 'Thiết lập khóa ứng dụng, khóa truy cập và thiết bị', screen: 'UC-SEC-01_s1' },
            {
              label: 'Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)',
              screen: 'UC-AUT-04_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-AUT-02',
      title: 'Đăng ký, đăng nhập & quản lý phiên theo role',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn chọn đăng ký/đăng nhập; chọn passkey hoặc khóa bảo mật.',
          notes: [
            'Trước khi bắt đầu: Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp',
          ],
          fields: [
            {
              key: 'f0',
              label: 'Mã tổ chức của tài khoản',
              hint: 'Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Bạn không có email ổn định → dùng phương án khôi phục không phụ…',
              to: 'A1',
            },
            { kind: 'Thay thế', text: 'Người thân đăng nhập bằng tài khoản Bạn qua lời mời', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
            {
              kind: 'Lỗi',
              text: 'Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ…',
              to: 'E3',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống xác thực theo OIDC (mã ủy quyền + PKCE), gán role và phạm vi.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Với Specialist/Admin: yêu cầu MFA chống phishing, thiết lập phiên ngắn.',
          fields: [
            {
              key: 'f0',
              label: 'Tên hiển thị',
              required: true,
              hint: '1–100 ký tự; không bắt buộc là tên thật',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống mở workspace theo role (User/Specialist/Admin) trên Web hoặc App.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Thao tác nhạy cảm (chia sẻ, xuất, phát hành, quản trị) yêu cầu xác thực lại.',
          fields: [
            {
              key: 'f0',
              label: 'Phương thức xác thực',
              required: true,
              hint: 'Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Bạn không có email ổn định → dùng phương án khôi phục không phụ thuộc email (đã chốt, xem DEC-02).',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Người thân đăng nhập bằng tài khoản Bạn qua lời mời.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E3: {
          id: 'E3',
          notes: [
            'Lỗi cần xử lý',
            'Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro.',
            'Cách xử lý · E3',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Phiên hợp lệ theo role; mọi truy cập đặc quyền được ghi nhật ký',
            'Kết quả',
            'Phiên đăng nhập; token theo role.',
            'Chưa xác thực Đã xác thực Hết hạn',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Thiết lập khóa ứng dụng, khóa truy cập và thiết bị', screen: 'UC-SEC-01_s1' },
            { label: 'Tạo, lưu và kiểm tra cụm khôi phục', screen: 'UC-SEC-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AUT-03',
      title: 'Quản lý bối cảnh việc làm theo thời gian',
      steps: {
        s1: {
          id: 's1',
          question: "Bạn chọn 'Thêm/sửa bối cảnh'.",
          notes: ['Trước khi bắt đầu: Hồ sơ đã tạo'],
          fields: [
            {
              key: 'f0',
              label: 'Quốc gia nơi làm việc',
              required: true,
              hint: 'Thuộc danh mục quốc gia; quyết định Law Pack áp dụng',
            },
            {
              key: 'f1',
              label: 'Vùng/tỉnh/bang nơi làm việc',
              hint: 'Thuộc danh mục vùng của quốc gia đã chọn',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Sửa nhầm bối cảnh → tạo bản đính chính, không xóa lịch sử', to: 'A1' },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Nhập các trường bối cảnh mới và ngày hiệu lực.',
          fields: [
            {
              key: 'f0',
              label: 'Hạn hiệu lực giấy phép',
              hint: 'Định dạng ngày ISO; không nhỏ hơn ngày bắt đầu hiệu lực (nếu có)',
            },
            {
              key: 'f1',
              label: 'Ngày hiệu lực bối cảnh',
              required: true,
              hint: 'Không được trùng khoảng với bản ghi bối cảnh khác của cùng người; lưu lịch sử, không ghi đè',
            },
            { key: 'f2', label: 'Ngành/nhóm việc làm', hint: 'Thuộc danh mục ngành (Industry Pack)' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống kiểm tra không chồng khoảng hiệu lực và gói tri thức của phạm vi mới.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Lưu bối cảnh mới; bối cảnh cũ đóng khoảng hiệu lực.',
          fields: [
            {
              key: 'f0',
              label: 'Tình trạng lưu trú/giấy phép lao động',
              hint: 'Thuộc danh mục tư cách của quốc gia; không bắt buộc, bạn có quyền bỏ qua',
            },
            {
              key: 'f1',
              label: 'Giai đoạn hành trình',
              required: true,
              hint: 'Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hệ thống đánh dấu các kết quả phụ thuộc bối cảnh cũ là stale.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Sửa nhầm bối cảnh → tạo bản đính chính, không xóa lịch sử.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Bối cảnh mới có hiệu lực, lịch sử được giữ',
            'Kết quả',
            'EmploymentContext mới; danh sách kết quả cần tính lại.',
            'Hiệu lực Đóng khoảng hiệu lực',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            {
              label: 'Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi',
              screen: 'UC-PAY-04_s1',
            },
            {
              label: 'Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)',
              screen: 'UC-RCN-01_s1',
            },
            { label: 'Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm', screen: 'UC-LEG-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AUT-04',
      title: 'Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)',
      steps: {
        s1: {
          id: 's1',
          question: 'Người dùng mở Cài đặt tài khoản.',
          notes: ['Trước khi bắt đầu: Đã có hồ sơ cục bộ hoặc đã đăng nhập'],
          fields: [
            {
              key: 'f0',
              label: 'Tên hiển thị',
              required: true,
              hint: '1–100 ký tự; không bắt buộc là tên thật',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ',
              to: 'A2',
            },
            { kind: 'Lỗi', text: 'Kênh Email chọn khi chưa có tài khoản → chặn và giải thích', to: 'E1' },
            { kind: 'Lỗi', text: 'Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường', to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống hiển thị giá trị hiện tại của từng trường.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Người dùng sửa một hoặc nhiều trường.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống kiểm tra giá trị theo danh mục (Language Pack, múi giờ).',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu cục bộ; nếu đổi múi giờ thì đánh dấu stale các kết quả phụ thuộc kỳ/ca.',
          fields: [
            {
              key: 'f0',
              label: 'Múi giờ',
              required: true,
              hint: 'Thuộc danh mục múi giờ IANA; ảnh hưởng ca qua nửa đêm và kỳ lương; mặc định theo thiết bị',
            },
            {
              key: 'f1',
              label: 'Kênh nhận thông báo',
              hint: 'Trong ứng dụng / Đẩy / Email; Email chỉ khả dụng khi có tài khoản; mặc định Trong ứng dụng; nội dung thông…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Tiếp tục', to: 's6' },
          ],
        },
        s6: {
          id: 's6',
          question: 'Giao diện đổi ngôn ngữ ngay.',
          fields: [
            {
              key: 'f0',
              label: 'Ngôn ngữ giao diện',
              required: true,
              hint: 'Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack)',
            },
            {
              key: 'f1',
              label: 'Ngôn ngữ nơi làm việc',
              hint: 'Mã BCP-47 thuộc Language Pack; dùng soạn bản nháp song ngữ; bạn được bỏ qua',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's5' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị nhãn bản dịch chưa được chuyên gia xác nhận.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's6' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's6' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Kênh Email chọn khi chưa có tài khoản → chặn và giải thích.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Cài đặt mới có hiệu lực; kết quả phụ thuộc múi giờ được đánh dấu stale',
            'Kết quả',
            'Hồ sơ cài đặt tài khoản đã cập nhật.',
            'Đã lưu Có hiệu lực',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            { label: 'Thiết lập khóa ứng dụng, khóa truy cập và thiết bị', screen: 'UC-SEC-01_s1' },
            { label: 'Nhận & xử lý thông báo, cảnh báo có lý do', screen: 'UC-DSH-02_s1' },
            {
              label: 'Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)',
              screen: 'UC-LOG-01_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-DSH-01',
      title: 'Xem tổng quan hành trình & việc cần làm',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn mở Tổng quan.',
          notes: [
            'Trước khi bắt đầu: Đã có hồ sơ; dữ liệu càng đầy đủ kết quả càng đầy đủ',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Chưa có dữ liệu → hiển thị trạng thái empty kèm hướng dẫn thêm dữ liệu',
              to: 'A1',
            },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống tổng hợp dữ liệu cục bộ (không gửi ra ngoài).',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question:
            'Hiển thị thẻ tiến độ, kỳ lương, giờ làm thêm, thực nhận và danh sách kết quả đối chiếu theo trạng thái.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái hạng mục đối chiếu',
              required: true,
              hint: 'Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu',
            },
            { key: 'f1', label: 'Ngày kết thúc kỳ lương', required: true, hint: 'Lớn hơn ngày bắt đầu' },
            { key: 'f2', label: 'Tiến độ hồ sơ', hint: 'Dạng x/y mục; chỉ đọc, hệ thống tính' },
            {
              key: 'f3',
              label: 'Giai đoạn hành trình',
              required: true,
              hint: 'Trước khi sang / Ký hợp đồng / Đang làm việc / Lương và quyền / Về nước',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question:
            "Hiển thị 'Việc nên làm' sinh từ kết quả kiểm tra (bổ sung ảnh chấm công, soạn câu hỏi nhân sự, cập nhật kế hoạch gửi tiền).",
          fields: [
            {
              key: 'f0',
              label: 'Tên việc cần làm',
              required: true,
              hint: 'Tối đa 200 ký tự; sinh từ kết quả kiểm tra hoặc do bạn thêm',
            },
            { key: 'f1', label: 'Hạn việc', hint: 'Không nhỏ hơn ngày tạo' },
            {
              key: 'f2',
              label: 'Ngày bắt đầu kỳ lương',
              required: true,
              hint: 'Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Bạn chọn một mục để đi tới màn hình chi tiết.',
          fields: [
            {
              key: 'f0',
              label: 'Vị trí trong chuỗi',
              required: true,
              hint: 'Tăng dần; sửa một mục làm đứt chuỗi',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Chưa có dữ liệu → hiển thị trạng thái empty kèm hướng dẫn thêm dữ liệu.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Không đổi dữ liệu nghiệp vụ',
            'Kết quả',
            'Bảng tổng quan, danh sách việc cần làm.',
            'Hiển thị theo trạng thái từng thẻ',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
            { label: 'Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo', screen: 'UC-LOG-03_s1' },
            { label: 'Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi', screen: 'UC-EVI-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-DSH-02',
      title: 'Nhận & xử lý thông báo, cảnh báo có lý do',
      steps: {
        s1: {
          id: 's1',
          question: 'Một sự kiện nghiệp vụ xảy ra.',
          notes: [
            'Trước khi bắt đầu: Sự kiện kích hoạt thuộc phạm vi quyền của người nhận',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng',
              to: 'A1',
            },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống tạo thông báo với nội dung trung tính và lý do.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Dịch vụ thông báo gửi tới thiết bị/Web của đúng role.',
          fields: [
            {
              key: 'f0',
              label: 'Loại thông báo',
              required: true,
              hint: 'Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống',
            },
            {
              key: 'f1',
              label: 'Trạng thái thông báo',
              required: true,
              hint: 'Mới / Đã đọc / Đã xử lý / Đã bỏ qua',
            },
            {
              key: 'f2',
              label: 'Lý do hiển thị',
              required: true,
              hint: 'Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Người nhận mở thông báo, hệ thống điều hướng tới màn hình xử lý.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Người nhận đánh dấu đã xử lý hoặc bỏ qua.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Thông báo được ghi nhận trạng thái',
            'Kết quả',
            'Thông báo, huy hiệu.',
            'Mới Đã đọc Đã xử lý / Đã bỏ qua',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Theo dõi ca và trả lời yêu cầu bổ sung/giải thích', screen: 'UC-SUP-02_s1' },
            { label: 'Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi', screen: 'UC-LEG-03_s1' },
            {
              label: 'Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu',
              screen: 'UC-DSH-03_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-DSH-03',
      title: 'Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu',
      steps: {
        s1: {
          id: 's1',
          question: 'Hệ thống theo dõi kết nối và hàng đợi.',
          notes: ['Trước khi bắt đầu: Ứng dụng đang chạy'],
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện…',
              to: 'A1',
            },
            {
              kind: 'Lỗi',
              text: 'Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hiển thị dải trạng thái ở đầu màn hình.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái kết nối',
              required: true,
              hint: 'Trực tuyến / Ngoại tuyến / Hạn chế; do ứng dụng xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Người dùng mở chi tiết để xem thao tác chờ và lý do của nhãn trạng thái.',
          fields: [
            { key: 'f0', label: 'Số thao tác chờ đồng bộ', required: true, hint: 'Số nguyên ≥ 0' },
            {
              key: 'f1',
              label: 'Nhãn trạng thái dữ liệu',
              required: true,
              hint: 'Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Khi có mạng lại, hệ thống đồng bộ theo thứ tự và cập nhật nhãn.',
          fields: [
            {
              key: 'f0',
              label: 'Thời điểm đồng bộ gần nhất',
              hint: 'ISO 8601 UTC; để trống nếu chưa từng đồng bộ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện trạng thái cục bộ.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's4' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's4' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's4' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Trạng thái hiển thị đúng; không đổi dữ liệu nghiệp vụ',
            'Kết quả',
            'Dải trạng thái và chi tiết hàng chờ.',
            'Trực tuyến / Ngoại tuyến / Hạn chế',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Xem tổng quan hành trình & việc cần làm', screen: 'UC-DSH-01_s1' },
            { label: 'Nhận & xử lý thông báo, cảnh báo có lý do', screen: 'UC-DSH-02_s1' },
            {
              label: 'Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)',
              screen: 'UC-SHR-01_s1',
            },
            { label: 'Theo dõi ca và trả lời yêu cầu bổ sung/giải thích', screen: 'UC-SUP-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-CON-01',
      title: 'Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị',
      steps: {
        s1: {
          id: 's1',
          question: "Bạn chọn 'Tải hợp đồng' (Web: nhập tệp; App: chụp).",
          notes: ['Trước khi bắt đầu: Đã có hồ sơ; thiết bị đã cài mô hình/gói ngôn ngữ cần thiết'],
          fields: [
            { key: 'f0', label: 'Mã hợp đồng', required: true, hint: 'Hệ thống sinh, duy nhất, bất biến' },
            {
              key: 'f1',
              label: 'Tệp hợp đồng (ảnh/PDF)',
              required: true,
              hint: 'PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên',
              type: 'file',
            },
            {
              key: 'f2',
              label: 'Số phiên bản hợp đồng/phụ lục',
              required: true,
              hint: 'Tăng dần theo từng hợp đồng; không ghi đè bản cũ',
            },
            {
              key: 'f3',
              label: 'Thời hạn hợp đồng',
              required: true,
              hint: 'Có đơn vị (tháng/năm) hoặc ngày bắt đầu–kết thúc; bạn xác nhận',
            },
            {
              key: 'f4',
              label: 'Bên ký (bên sử dụng lao động)',
              required: true,
              hint: 'Trích xuất có nguồn; bạn xác nhận',
            },
            {
              key: 'f5',
              label: 'Đơn vị lương và mức lương',
              required: true,
              hint: 'Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động',
            },
            {
              key: 'f6',
              label: 'Kỳ chốt công & ngày trả lương',
              required: true,
              hint: 'Chốt ngày (1–31) và ngày trả; kỳ lương dùng khoảng nửa mở',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: "Điều khoản không tìm thấy (ví dụ phí môi giới) → trạng thái 'Chưa đủ…",
              to: 'A1',
            },
            { kind: 'Thay thế', text: 'Điều khoản giữ giấy tờ → gắn cờ cần rà soát', to: 'A2' },
            {
              kind: 'Lỗi',
              text: "Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported…",
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
            {
              kind: 'Lỗi',
              text: 'Tệp độc hại/vượt tài nguyên → từ chối phân tích, báo lỗi, không thực…',
              to: 'E3',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống lưu bản gốc, tính mã băm và ghi vào Evidence Log.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'OCR + trích xuất điều khoản trên máy, gắn trang/dòng nguồn.',
          fields: [
            {
              key: 'f0',
              label: 'Điều khoản tăng ca (giờ tối đa, hệ số)',
              hint: 'Trích xuất có nguồn; hệ số là số thập phân > 0',
            },
            {
              key: 'f1',
              label: 'Điều khoản khấu trừ',
              hint: 'Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền',
            },
            { key: 'f2', label: 'Điều khoản nghỉ phép', hint: 'Số ngày/năm' },
            { key: 'f3', label: 'Điều khoản chấm dứt/thông báo trước', hint: 'Số ngày báo trước' },
            {
              key: 'f4',
              label: 'Điều khoản phí/giữ giấy tờ',
              hint: 'Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát',
            },
            {
              key: 'f5',
              label: 'Nguồn điều khoản (trang, dòng)',
              required: true,
              hint: 'Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc',
            },
            {
              key: 'f6',
              label: 'Trạng thái xác nhận điều khoản',
              required: true,
              hint: 'Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống phân loại từng điều khoản: Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hiển thị bảng điều khoản và số liệu tổng (đã chốt, xem DEC-09).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            "Điều khoản không tìm thấy (ví dụ phí môi giới) → trạng thái 'Chưa đủ dữ liệu', không điểm tổng.",
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Điều khoản giữ giấy tờ → gắn cờ cần rà soát.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E3: {
          id: 'E3',
          notes: [
            'Lỗi cần xử lý',
            'Tệp độc hại/vượt tài nguyên → từ chối phân tích, báo lỗi, không thực thi nội dung nhúng.',
            'Cách xử lý · E3',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Hợp đồng và điều khoản trích xuất được lưu cục bộ, chưa tin cậy cho tới khi xác nhận',
            'Kết quả',
            'Bảng điều khoản; bản gốc bất biến.',
            'Chưa trích Đã trích (chờ xác nhận)',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            { label: 'Xác nhận/sửa trường điều khoản và đối chiếu bản gốc', screen: 'UC-CON-02_s1' },
            { label: 'Thêm chứng cứ vào kho và ghi vào chuỗi mã băm', screen: 'UC-EVI-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-CON-02',
      title: 'Xác nhận/sửa trường điều khoản và đối chiếu bản gốc',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn chọn điều khoản trong bảng.',
          notes: ['Trước khi bắt đầu: Hợp đồng đã trích'],
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái xác nhận điều khoản',
              required: true,
              hint: 'Đã xác nhận / Cần bạn xác nhận / Chưa đủ dữ liệu. Trường chưa xác nhận không được dùng trong phép tính',
            },
            {
              key: 'f1',
              label: 'Nguồn điều khoản (trang, dòng)',
              required: true,
              hint: 'Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc',
            },
            {
              key: 'f2',
              label: 'Điều khoản tăng ca (giờ tối đa, hệ số)',
              hint: 'Trích xuất có nguồn; hệ số là số thập phân > 0',
            },
            {
              key: 'f3',
              label: 'Điều khoản khấu trừ',
              hint: 'Trích xuất có nguồn; mỗi khoản có mức và đơn vị tiền',
            },
            {
              key: 'f4',
              label: 'Bản dịch song ngữ',
              hint: 'Chỉ hỗ trợ; luôn hiển thị đoạn gốc; bản dịch chưa được chuyên gia xác nhận phải gắn nhãn',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Bạn không đồng ý với bản dịch → chỉ dựa vào bản gốc; bản dịch chưa…',
              to: 'A1',
            },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống hiển thị bản gốc trang/dòng và bản dịch hỗ trợ.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Bạn bấm Xác nhận hoặc Sửa giá trị.',
          fields: [
            {
              key: 'f0',
              label: 'Đơn vị lương và mức lương',
              required: true,
              hint: 'Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống cập nhật trạng thái và đánh dấu kết quả phụ thuộc là stale.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Cập nhật số liệu tổng quan (đã xác nhận/cần xác nhận).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Bạn không đồng ý với bản dịch → chỉ dựa vào bản gốc; bản dịch chưa được chuyên gia xác nhận có nhãn riêng.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            "Điều khoản chuyển 'Đã xác nhận' có thể dùng trong PayGuard/Salary Twin",
            'Kết quả',
            'Điều khoản đã xác nhận.',
            'Cần bạn xác nhận Đã xác nhận (hoặc sửa)',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị', screen: 'UC-CON-01_s1' },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
            { label: 'Mô phỏng kịch bản thu nhập – chi phí', screen: 'UC-TWN-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-CON-03',
      title: 'So sánh phiên bản hợp đồng/phụ lục theo điều khoản',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn chọn hai phiên bản để so sánh.',
          notes: ['Trước khi bắt đầu: Có ít nhất hai phiên bản hợp đồng'],
          fields: [
            {
              key: 'f0',
              label: 'Số phiên bản hợp đồng/phụ lục',
              required: true,
              hint: 'Tăng dần theo từng hợp đồng; không ghi đè bản cũ',
            },
            {
              key: 'f1',
              label: 'Loại thay đổi giữa hai phiên bản',
              required: true,
              hint: 'Thêm / Bỏ / Thay đổi / Chưa ghép được',
            },
            {
              key: 'f2',
              label: 'Nguồn điều khoản (trang, dòng)',
              required: true,
              hint: 'Mọi trường trích xuất phải trỏ về trang/dòng của bản gốc',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: "Điều khoản không ghép được → nhãn 'Chưa ghép được', để bạn chọn thủ…",
              to: 'A1',
            },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống ghép điều khoản theo thực thể.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Phân loại thay đổi và đối chiếu quy tắc hiệu lực theo thời điểm.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị danh sách thay đổi kèm kỳ/khoản bị ảnh hưởng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Bạn có thể chuyển thay đổi vào Case Pack hoặc hỏi Rights Agent.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            "Điều khoản không ghép được → nhãn 'Chưa ghép được', để bạn chọn thủ công.",
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kết quả so sánh được lưu kèm phiên bản',
            'Kết quả',
            'Danh sách thay đổi điều khoản.',
            'Thêm / Bỏ / Thay đổi / Chưa ghép được',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Xác nhận/sửa trường điều khoản và đối chiếu bản gốc', screen: 'UC-CON-02_s1' },
            { label: 'Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm', screen: 'UC-LEG-01_s1' },
            {
              label: 'Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi',
              screen: 'UC-PAY-04_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-CON-04',
      title: 'So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng)',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn tải dự thảo.',
          notes: ['Trước khi bắt đầu: Có dự thảo hợp đồng/lời đề nghị'],
          fields: [
            {
              key: 'f0',
              label: 'Tệp hợp đồng (ảnh/PDF)',
              required: true,
              hint: 'PDF/JPG/PNG; giới hạn dung lượng theo cấu hình; phải đọc được bởi bộ phân tích có giới hạn tài nguyên',
              type: 'file',
            },
            {
              key: 'f1',
              label: 'Đơn vị lương và mức lương',
              required: true,
              hint: 'Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: "Dự thảo thiếu điều khoản quan trọng → liệt kê 'Chưa đủ dữ liệu'",
              to: 'A1',
            },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
            {
              kind: 'Lỗi',
              text: "Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported…",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống trích điều khoản.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'So sánh với quy tắc và với phương án khác.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị điểm cần làm rõ trước khi ký, không kết luận hợp pháp/vô hiệu.',
          fields: [
            {
              key: 'f0',
              label: 'Điều khoản phí/giữ giấy tờ',
              hint: 'Điều khoản giữ giấy tờ phải bị gắn cờ cần rà soát',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Bạn lưu hoặc đưa sang Salary Twin.',
          fields: [
            {
              key: 'f0',
              label: 'Quốc gia của lời đề nghị việc làm',
              hint: 'Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            "Dự thảo thiếu điều khoản quan trọng → liệt kê 'Chưa đủ dữ liệu'.",
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Danh sách điểm cần làm rõ trước khi ký',
            'Kết quả',
            'Báo cáo so sánh trước ký.',
            'Dự thảo Đã so sánh',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tải/chụp hợp đồng và trích xuất điều khoản trên thiết bị', screen: 'UC-CON-01_s1' },
            { label: 'So sánh lời đề nghị việc làm nhiều quốc gia', screen: 'UC-TWN-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-LOG-01',
      title: 'Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)',
      steps: {
        s1: {
          id: 's1',
          question: "Bạn bấm 'Thêm giờ'.",
          notes: ['Trước khi bắt đầu: Có hồ sơ và kỳ lương xác định'],
          fields: [
            { key: 'f0', label: 'Mã sự kiện làm việc', required: true, hint: 'Hệ thống sinh; duy nhất' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Ghi ngoại tuyến → lưu cục bộ, không cần mạng', to: 'A1' },
            { kind: 'Thay thế', text: 'Ca qua nửa đêm → tự cắt theo kỳ nửa mở', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Ca trùng hoặc khoảng thời gian bất hợp lý → cảnh báo, bạn xác nhận…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Nhập ngày, giờ bắt đầu–kết thúc, loại sự kiện.',
          fields: [
            {
              key: 'f0',
              label: 'Loại sự kiện',
              required: true,
              hint: 'Ca làm / Giờ nghỉ / Làm thêm / Nghỉ phép / Sự kiện khác',
            },
            {
              key: 'f1',
              label: 'Thời điểm bắt đầu',
              required: true,
              hint: 'ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm',
            },
            {
              key: 'f2',
              label: 'Thời điểm kết thúc',
              required: true,
              hint: 'Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý',
            },
            { key: 'f3', label: 'Múi giờ IANA', required: true, hint: 'Giá trị IANA hợp lệ (vd Asia/Tokyo)' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống chuẩn hóa múi giờ, tính thời lượng và kiểm tra trùng/bất hợp lý.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Lưu sự kiện với mức nguồn; hiển thị trên lịch.',
          fields: [
            {
              key: 'f0',
              label: 'Mức nguồn',
              required: true,
              hint: 'Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức',
            },
            { key: 'f1', label: 'Thời lượng (giờ)', hint: 'Hệ thống tính; chỉ đọc' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Cập nhật tổng giờ kỳ và đánh dấu kết quả đối chiếu liên quan (nếu có) là stale.',
          fields: [{ key: 'f0', label: 'Ghi chú sự kiện', hint: 'Tối đa 500 ký tự' }],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Ghi ngoại tuyến → lưu cục bộ, không cần mạng.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Ca qua nửa đêm → tự cắt theo kỳ nửa mở.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Ca trùng hoặc khoảng thời gian bất hợp lý → cảnh báo, bạn xác nhận lại.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Sự kiện được lưu; tổng giờ kỳ cập nhật',
            'Kết quả',
            'Sự kiện làm việc.',
            'Tự khai Đã xác nhận Được bên độc lập xác nhận',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            { label: 'Đính kèm bằng chứng cho sự kiện giờ làm', screen: 'UC-LOG-02_s1' },
            { label: 'Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo', screen: 'UC-LOG-03_s1' },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-LOG-02',
      title: 'Đính kèm bằng chứng cho sự kiện giờ làm',
      steps: {
        s1: {
          id: 's1',
          question: "Từ màn hình ghi nhận, chọn 'Chụp bảng chấm công' hoặc 'Dán tin nhắn'.",
          notes: [
            'Trước khi bắt đầu: Đã có sự kiện giờ làm hoặc kỳ lương đang mở; thiết bị cấp quyền camera/thư viện ảnh nếu chụp',
          ],
          fields: [
            {
              key: 'f0',
              label: 'Bằng chứng đính kèm (ảnh bảng chấm công/tin nhắn)',
              hint: 'Ảnh/văn bản; liên kết tới Evidence Vault',
              type: 'file',
            },
            {
              key: 'f1',
              label: 'Tệp chứng cứ',
              required: true,
              hint: 'Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật',
              type: 'file',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Tin nhắn dán không có ngày → hệ thống yêu cầu bạn bổ sung ngày trước…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Một bằng chứng dùng cho nhiều sự kiện → bạn chọn nhiều ngày để liên…',
              to: 'A2',
            },
            { kind: 'Thay thế', text: 'Bạn bỏ qua bằng chứng → sự kiện giữ mức nguồn "tự khai"', to: 'A3' },
            {
              kind: 'Lỗi',
              text: "Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported…",
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống lưu tệp, chuẩn hóa nội dung, tính mã băm.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Ghi vào chuỗi mã băm Evidence Log.',
          fields: [
            {
              key: 'f0',
              label: 'Mã băm nội dung',
              required: true,
              hint: 'Hệ thống sinh sau khi chuẩn hóa nội dung',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Liên kết với sự kiện; cập nhật mức nguồn.',
          fields: [
            {
              key: 'f0',
              label: 'Mức nguồn',
              required: true,
              hint: 'Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hiển thị số giờ có bằng chứng kèm (ví dụ 18/24 giờ – minh họa).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Tin nhắn dán không có ngày → hệ thống yêu cầu bạn bổ sung ngày trước khi lưu.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Một bằng chứng dùng cho nhiều sự kiện → bạn chọn nhiều ngày để liên kết.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A3: {
          id: 'A3',
          notes: [
            'Trường hợp thay thế',
            'Bạn bỏ qua bằng chứng → sự kiện giữ mức nguồn "tự khai".',
            'Luồng thay thế · A3',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Bằng chứng gắn vào sự kiện',
            'Kết quả',
            'Mục chứng cứ đã liên kết với sự kiện; tỷ lệ giờ có bằng chứng của kỳ.',
            'Chưa có bằng chứng Có bằng chứng',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)',
              screen: 'UC-LOG-01_s1',
            },
            { label: 'Thêm chứng cứ vào kho và ghi vào chuỗi mã băm', screen: 'UC-EVI-01_s1' },
            {
              label: 'Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau',
              screen: 'UC-ERR-02_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-LOG-03',
      title: 'Xem lịch giờ làm, tổng hợp theo tuần/kỳ và cảnh báo',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn mở Nhật ký giờ làm.',
          notes: [
            'Trước khi bắt đầu: Có ít nhất một sự kiện giờ làm; đã xác định kỳ lương trong ngữ cảnh việc làm',
          ],
          fields: [
            {
              key: 'f0',
              label: 'Ngày bắt đầu kỳ lương',
              required: true,
              hint: 'Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Giờ ngoài kỳ → đẩy sang kỳ kế tiếp và đánh dấu', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Chưa nhập phiếu lương → chỉ hiển thị tổng giờ, không hiển thị chênh…',
              to: 'A2',
            },
            {
              kind: 'Thay thế',
              text: 'Có ngày thiếu dữ liệu → hiển thị "Chưa đủ dữ liệu", không coi là 0 giờ',
              to: 'A3',
            },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn chế độ Tháng hoặc Kỳ lương.',
          fields: [
            { key: 'f0', label: 'Ngày kết thúc kỳ lương', required: true, hint: 'Lớn hơn ngày bắt đầu' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống tổng hợp giờ theo ngày/tuần/kỳ (kỳ nửa mở).',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị chênh so với phiếu lương nếu đã nhập phiếu.',
          fields: [{ key: 'f0', label: 'Thời lượng (giờ)', hint: 'Hệ thống tính; chỉ đọc' }],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Bạn chọn một ngày để xem/sửa sự kiện.',
          fields: [
            {
              key: 'f0',
              label: 'Mức nguồn',
              required: true,
              hint: 'Tự khai / Đã được người dùng xác nhận / Được bên độc lập xác nhận. Không đánh đồng các mức',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Giờ ngoài kỳ → đẩy sang kỳ kế tiếp và đánh dấu.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Chưa nhập phiếu lương → chỉ hiển thị tổng giờ, không hiển thị chênh lệch.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A3: {
          id: 'A3',
          notes: [
            'Trường hợp thay thế',
            'Có ngày thiếu dữ liệu → hiển thị "Chưa đủ dữ liệu", không coi là 0 giờ.',
            'Luồng thay thế · A3',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Không đổi dữ liệu',
            'Kết quả',
            'Lịch giờ làm; tổng hợp ngày/tuần/kỳ; cảnh báo chênh so với phiếu lương.',
            'Kỳ mở Kỳ đã chốt (theo kỳ lương)',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)',
              screen: 'UC-LOG-01_s1',
            },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-LOG-04',
      title: 'Hiệu chỉnh sự kiện sau khi khóa kỳ',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn chọn sự kiện trong kỳ đã khóa.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái khóa kỳ',
              required: true,
              hint: 'Mở / Đã khóa (snapshot) / Cần tính lại',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Bạn hủy hiệu chỉnh → không thay đổi', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống yêu cầu nhập lý do hiệu chỉnh.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Tạo sự kiện hiệu chỉnh mới (không sửa bản cũ).',
          fields: [
            {
              key: 'f0',
              label: 'Lý do hiệu chỉnh',
              required: true,
              hint: 'Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ',
            },
            {
              key: 'f1',
              label: 'Thời điểm bắt đầu',
              required: true,
              hint: 'ISO 8601 kèm múi giờ IANA nơi làm việc; cho phép ca qua nửa đêm',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: "Kỳ chuyển 'Cần tính lại'; kết quả cũ đánh dấu stale và giữ nguyên.",
          fields: [
            {
              key: 'f0',
              label: 'Thời điểm kết thúc',
              required: true,
              hint: 'Phải sau thời điểm bắt đầu; cảnh báo ca trùng hoặc khoảng bất hợp lý',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Bạn chạy lại đối chiếu.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Bạn hủy hiệu chỉnh → không thay đổi.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Bản hiệu chỉnh được lưu; kết quả cũ còn nguyên',
            'Kết quả',
            'Sự kiện hiệu chỉnh.',
            'Đã khóa Cần tính lại',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi',
              screen: 'UC-PAY-04_s1',
            },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-PAY-01',
      title: 'Nhập phiếu lương và trích xuất thành phần',
      steps: {
        s1: {
          id: 's1',
          question: "Bạn chọn 'Tải phiếu lương'.",
          notes: ['Trước khi bắt đầu: Đã chọn kỳ lương; ứng dụng đã sẵn sàng OCR'],
          fields: [
            {
              key: 'f0',
              label: 'Ảnh/PDF phiếu lương',
              required: true,
              hint: 'JPG/PNG/PDF; xử lý trên máy',
              type: 'file',
            },
            {
              key: 'f1',
              label: 'Kỳ lương của phiếu',
              required: true,
              hint: 'Khoảng nửa mở, ví dụ 21/10 → 20/11',
            },
            {
              key: 'f2',
              label: 'Lương cơ bản',
              required: true,
              hint: 'Số thập phân chính xác ≥ 0; có đơn vị tiền',
            },
            { key: 'f3', label: 'Tiền làm thêm', hint: '≥ 0' },
            { key: 'f4', label: 'Phụ cấp', hint: '≥ 0' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Nhiều khoản thanh toán trong kỳ → nhập nhiều khoản và cộng theo loại',
              to: 'A1',
            },
            { kind: 'Thay thế', text: 'OCR sai → bạn sửa từng thành phần thủ công', to: 'A2' },
            {
              kind: 'Thay thế',
              text: 'Phiếu bằng ngôn ngữ khác → OCR theo ngôn ngữ đã chọn, thành phần nào…',
              to: 'A3',
            },
            {
              kind: 'Lỗi',
              text: "Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported…",
              to: 'E1',
            },
            { kind: 'Lỗi', text: 'Số học không khép kín → báo lỗi trích xuất để bạn sửa', to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống OCR cục bộ và trích thành phần.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Bạn xác nhận hoặc sửa từng thành phần.',
          fields: [
            { key: 'f0', label: 'Thưởng', hint: '≥ 0' },
            { key: 'f1', label: 'Thuế và bảo hiểm', hint: '≥ 0' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Kiểm khép kín số học (gộp − khấu trừ = thực nhận).',
          fields: [
            { key: 'f0', label: 'Khoản khấu trừ', hint: '≥ 0; ghi rõ loại khấu trừ' },
            { key: 'f1', label: 'Thực nhận ghi trên phiếu', required: true, hint: 'Số thập phân chính xác' },
            {
              key: 'f2',
              label: 'Số tiền thực nhận (đã nhận)',
              hint: 'Hỗ trợ nhiều khoản thanh toán trong một kỳ; khoản chưa nhận không được coi là 0',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu phiếu; ghi vào Evidence Log; chuyển sang đối chiếu.',
          fields: [
            {
              key: 'f0',
              label: 'Tổng lương gộp',
              required: true,
              hint: 'Kiểm khép kín số học: gộp − khấu trừ = thực nhận ghi trên phiếu',
            },
            { key: 'f1', label: 'Ngày thanh toán', required: true, hint: 'Ngày hợp lệ' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Nhiều khoản thanh toán trong kỳ → nhập nhiều khoản và cộng theo loại.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'OCR sai → bạn sửa từng thành phần thủ công.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A3: {
          id: 'A3',
          notes: [
            'Trường hợp thay thế',
            'Phiếu bằng ngôn ngữ khác → OCR theo ngôn ngữ đã chọn, thành phần nào không nhận diện được để trống và đánh dấu.',
            'Luồng thay thế · A3',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Chữ viết/ngôn ngữ chưa được OCR hỗ trợ → trạng thái 'unsupported script', chuyển sang nhập tay.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Số học không khép kín → báo lỗi trích xuất để bạn sửa.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Phiếu lương đã xác nhận',
            'Kết quả',
            'Phiếu lương có cấu trúc (gộp, khấu trừ, thực nhận); mục trong Evidence Log.',
            'Đã nhập',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
            { label: 'Thêm chứng cứ vào kho và ghi vào chuỗi mã băm', screen: 'UC-EVI-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-PAY-02',
      title: 'Đối chiếu bốn nguồn theo kỳ lương',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn chọn kỳ lương.',
          notes: ['Trước khi bắt đầu: Có hợp đồng đã xác nhận, giờ làm kỳ và phiếu lương'],
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái hạng mục đối chiếu',
              required: true,
              hint: 'Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu',
            },
            {
              key: 'f1',
              label: 'Giả thuyết nguyên nhân',
              hint: 'Chọn từ danh mục giả thuyết đã kiểm duyệt (kỳ chốt, ca qua ngày, hoàn ứng, nhiều đợt, lỗi nhận dạng...)',
            },
            {
              key: 'f2',
              label: 'Mã băm lần chạy đối chiếu',
              required: true,
              hint: 'Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Input đổi → tạo lần chạy mới, giữ lần cũ', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E2' },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E3',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống chạy tám bước đối chiếu.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hiển thị bảng từng dòng: tính từ bằng chứng / trên phiếu / chênh lệch / nhãn.',
          fields: [
            {
              key: 'f0',
              label: 'Chênh lệch quan sát',
              hint: 'Hệ thống tính từ hai nguồn trên cùng cơ sở; không tự kết luận vi phạm',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: "Hiển thị 'Mệnh đề đã kiểm', bước tiếp theo và câu hỏi gợi ý.",
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi kết quả với mã băm đầu vào, phiên bản gói và bộ tính.',
          fields: [
            {
              key: 'f0',
              label: 'Ngày bắt đầu kỳ lương',
              required: true,
              hint: 'Kỳ nửa mở [start, end) tính theo múi giờ nơi làm việc',
            },
            { key: 'f1', label: 'Ngày kết thúc kỳ lương', required: true, hint: 'Lớn hơn ngày bắt đầu' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Input đổi → tạo lần chạy mới, giữ lần cũ.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E3: {
          id: 'E3',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E3',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kết quả đối chiếu được lưu kèm trace',
            'Kết quả',
            'Bảng đối chiếu.',
            'Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Xác nhận/sửa trường điều khoản và đối chiếu bản gốc', screen: 'UC-CON-02_s1' },
            {
              label: 'Ghi nhận ca làm, giờ nghỉ, làm thêm và nghỉ phép (ngoại tuyến)',
              screen: 'UC-LOG-01_s1',
            },
            { label: 'Nhập phiếu lương và trích xuất thành phần', screen: 'UC-PAY-01_s1' },
            { label: "Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')", screen: 'UC-GRD-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-PAY-03',
      title: 'Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn mở kết quả có lệch.',
          notes: ["Trước khi bắt đầu: Có hạng mục 'Lệch cần làm rõ'", 'Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Bạn không gửi → lưu nháp trong hồ sơ', to: 'A1' },
            { kind: 'Thay thế', text: 'Chọn ngôn ngữ khác → hệ thống sinh lại bản nháp song ngữ', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Hạng mục thiếu dữ liệu → nháp chỉ nêu câu hỏi xin bổ sung, không…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống sinh nháp từ mẫu.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Bạn chỉnh sửa nếu muốn.',
          fields: [
            {
              key: 'f0',
              label: 'Nội dung câu hỏi nháp',
              hint: 'Sinh từ mẫu đã duyệt, không buộc tội; bạn xem và sửa trước khi gửi',
            },
            {
              key: 'f1',
              label: 'Trạng thái hạng mục đối chiếu',
              required: true,
              hint: 'Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Bạn chọn Sao chép hoặc Gửi bản nháp (qua/.',
          fields: [
            {
              key: 'f0',
              label: 'Xác nhận hành động (gửi/chia sẻ/xóa)',
              required: true,
              hint: 'Mỗi hành động cần thao tác xác nhận riêng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hệ thống ghi nhật ký.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Bạn không gửi → lưu nháp trong hồ sơ.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Chọn ngôn ngữ khác → hệ thống sinh lại bản nháp song ngữ.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Hạng mục thiếu dữ liệu → nháp chỉ nêu câu hỏi xin bổ sung, không khẳng định bị thiếu lương.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Nháp được lưu hoặc gửi theo xác nhận',
            'Kết quả',
            'Bản nháp câu hỏi giải trình (song ngữ) và danh sách bước tiếp theo.',
            'Nháp Đã sao chép/Đã gửi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
            {
              label: 'Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động',
              screen: 'UC-AGT-02_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-PAY-04',
      title: 'Khóa kỳ đối chiếu (snapshot) và tính lại khi dữ liệu thay đổi',
      steps: {
        s1: {
          id: 's1',
          question: 'Hệ thống phát hiện đầu vào đổi.',
          notes: ['Trước khi bắt đầu: Có kết quả đối chiếu'],
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Bạn bỏ qua → giữ stale', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Đánh dấu kết quả liên quan stale.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Thông báo user.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Bạn chạy lại; hệ thống tạo lần chạy mới.',
          fields: [
            {
              key: 'f0',
              label: 'Mã băm lần chạy đối chiếu',
              required: true,
              hint: 'Hệ thống sinh; gồm hash đầu vào + phiên bản gói + phiên bản bộ tính',
            },
            {
              key: 'f1',
              label: 'Trạng thái khóa kỳ',
              required: true,
              hint: 'Mở / Đã khóa (snapshot) / Cần tính lại',
            },
            {
              key: 'f2',
              label: 'Trạng thái nhận định',
              required: true,
              hint: 'Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Bản cũ vẫn xem được.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Bạn bỏ qua → giữ stale.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Có lần chạy mới, bản cũ còn',
            'Kết quả',
            'Lần chạy mới.',
            'Đã khóa Cần tính lại Đã tính lại',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
            { label: 'Hiệu chỉnh sự kiện sau khi khóa kỳ', screen: 'UC-LOG-04_s1' },
            { label: 'Quản lý bối cảnh việc làm theo thời gian', screen: 'UC-AUT-03_s1' },
            { label: 'Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi', screen: 'UC-LEG-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-GRD-01',
      title: "Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')",
      steps: {
        s1: {
          id: 's1',
          question: "Chọn 'Vì sao?'.",
          notes: [
            'Trước khi bắt đầu: Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc',
          ],
          fields: [
            { key: 'f0', label: 'Mã nhận định', required: true, hint: 'Duy nhất' },
            {
              key: 'f1',
              label: 'Trạng thái nhận định',
              required: true,
              hint: 'Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale',
            },
            {
              key: 'f2',
              label: 'Tham chiếu chứng cứ',
              required: true,
              hint: 'Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không tái lập được → hiển thị mức kiểm chứng từng phần', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống hiển thị nguồn, quy tắc, phép tính, dữ liệu thiếu và giới hạn.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Cho phép mở từng căn cứ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị mức kiểm chứng đã đạt.',
          fields: [
            {
              key: 'f0',
              label: 'Quy tắc và phiên bản được dẫn',
              hint: 'Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi',
            },
            {
              key: 'f1',
              label: 'Mã băm dấu vết phép tính',
              required: true,
              hint: 'Chạy lại từ snapshot phải ra cùng mã băm',
            },
            {
              key: 'f2',
              label: 'Dữ liệu thiếu và giới hạn',
              required: true,
              hint: 'Bắt buộc nêu trong câu hiển thị',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Có thể đưa vào Case Pack.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Không tái lập được → hiển thị mức kiểm chứng từng phần.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Không đổi dữ liệu',
            'Kết quả',
            'Gói căn cứ: nguồn, quy tắc, phép tính, dữ liệu thiếu, giới hạn, mức kiểm chứng.',
            'Đạt / Từ chối / Chưa đủ dữ liệu / Stale',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
            { label: 'Lập và xuất Case Pack (gói chứng cứ có chọn lọc)', screen: 'UC-EVI-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-EVI-01',
      title: 'Thêm chứng cứ vào kho và ghi vào chuỗi mã băm',
      steps: {
        s1: {
          id: 's1',
          question: "Bạn bấm 'Thêm bằng chứng'.",
          fields: [
            { key: 'f0', label: 'Mã mục chứng cứ', required: true, hint: 'Duy nhất' },
            {
              key: 'f1',
              label: 'Loại chứng cứ',
              required: true,
              hint: 'Hợp đồng / Phiếu lương / Bảng chấm công / Tin nhắn / Biên lai / Khác',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Thêm từ các module khác (hợp đồng, phiếu lương) → tự động', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E1',
            },
            { kind: 'Lỗi', text: 'Tệp độc hại → từ chối', to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn loại, tệp, ngày.',
          fields: [
            {
              key: 'f0',
              label: 'Tệp chứng cứ',
              required: true,
              hint: 'Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật',
              type: 'file',
            },
            { key: 'f1', label: 'Ngày của chứng cứ', required: true, hint: 'Ngày hợp lệ' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống mã hóa, chuẩn hóa, tính mã băm.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Nối vào chuỗi và ký điểm kiểm.',
          fields: [
            { key: 'f0', label: 'Chữ ký điểm kiểm', required: true, hint: 'Ký bằng khóa ký thiết bị' },
            {
              key: 'f1',
              label: 'Mã băm nội dung',
              required: true,
              hint: 'Hệ thống sinh sau khi chuẩn hóa nội dung',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: "Hiển thị mục mới 'Trong chuỗi'.",
          fields: [
            {
              key: 'f0',
              label: 'Vị trí trong chuỗi',
              required: true,
              hint: 'Tăng dần; sửa một mục làm đứt chuỗi',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Thêm từ các module khác (hợp đồng, phiếu lương) → tự động.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Tệp độc hại → từ chối.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Mục chứng cứ nằm trong chuỗi',
            'Kết quả',
            'Mục chứng cứ; điểm kiểm mới.',
            'Trong chuỗi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            { label: 'Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi', screen: 'UC-EVI-02_s1' },
            { label: 'Lập và xuất Case Pack (gói chứng cứ có chọn lọc)', screen: 'UC-EVI-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-EVI-02',
      title: 'Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn mở Kho bằng chứng.',
          notes: ['Trước khi bắt đầu: Có ít nhất một mục chứng cứ trong Evidence Log'],
          fields: [
            {
              key: 'f0',
              label: 'Vị trí trong chuỗi',
              required: true,
              hint: 'Tăng dần; sửa một mục làm đứt chuỗi',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Chọn bật dấu thời gian ngoài → gửi mã băm (không gửi nội dung) qua Z1…',
              to: 'A1',
            },
            { kind: 'Thay thế', text: 'Lọc theo loại chứng cứ/kỳ lương', to: 'A2' },
            { kind: 'Lỗi', text: 'Đứt chuỗi → cảnh báo, nêu mục bị thay đổi', to: 'E1' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống hiển thị danh sách và chuỗi mã băm.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Bạn bấm Kiểm chứng.',
          fields: [
            { key: 'f0', label: 'Chữ ký điểm kiểm', required: true, hint: 'Ký bằng khóa ký thiết bị' },
            {
              key: 'f1',
              label: 'Mã băm nội dung',
              required: true,
              hint: 'Hệ thống sinh sau khi chuẩn hóa nội dung',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống tính lại và so với điểm kiểm đã ký.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hiển thị Toàn vẹn / Đứt chuỗi.',
          fields: [
            {
              key: 'f0',
              label: 'Dấu thời gian ngoài (tùy chọn)',
              hint: 'Mặc định tắt; khi bật chỉ gửi mã băm',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Chọn bật dấu thời gian ngoài → gửi mã băm (không gửi nội dung) qua Z1 tới dịch vụ dấu thời gian.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Lọc theo loại chứng cứ/kỳ lương.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Đứt chuỗi → cảnh báo, nêu mục bị thay đổi.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kết quả kiểm chứng được ghi nhận',
            'Kết quả',
            'Báo cáo toàn vẹn chuỗi; danh sách mục chứng cứ theo thời gian.',
            'Toàn vẹn / Đứt chuỗi / Chưa kiểm',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Thêm chứng cứ vào kho và ghi vào chuỗi mã băm', screen: 'UC-EVI-01_s1' },
            { label: 'Lập và xuất Case Pack (gói chứng cứ có chọn lọc)', screen: 'UC-EVI-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-EVI-03',
      title: 'Lập và xuất Case Pack (gói chứng cứ có chọn lọc)',
      steps: {
        s1: {
          id: 's1',
          question: "Bạn bấm 'Xuất gói'.",
          notes: [
            'Trước khi bắt đầu: Có nhận định hoặc chứng cứ cần đóng gói',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Thiếu dữ liệu để chạy lại → người nhận chỉ xác minh phần đủ căn cứ,…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Bạn chỉ xuất tệp cục bộ, không chia sẻ → ghi nhật ký xuất, không qua…',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Bật/tắt từng mục để chia sẻ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống tạo bản xem trước đã che.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Bạn xác nhận → xuất hoặc chuyển.',
          fields: [
            { key: 'f0', label: 'Mã Case Pack', required: true, hint: 'Duy nhất' },
            {
              key: 'f1',
              label: 'Mục được chọn vào gói',
              required: true,
              hint: 'Chỉ gồm mục bạn bật; phần còn lại giữ kín bằng cam kết theo trường',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi nhật ký tại Z1.',
          fields: [
            {
              key: 'f0',
              label: 'Cam kết mã băm theo trường',
              required: true,
              hint: 'Bản che chỉ tiết lộ trường được chọn',
            },
            {
              key: 'f1',
              label: 'Ngôn ngữ Case Pack',
              required: true,
              hint: 'Ngôn ngữ bạn + ngôn ngữ nơi làm việc; bản dịch chưa xác nhận phải gắn nhãn',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Thiếu dữ liệu để chạy lại → người nhận chỉ xác minh phần đủ căn cứ, phần còn lại nhãn "Chưa đủ dữ liệu".',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Bạn chỉ xuất tệp cục bộ, không chia sẻ → ghi nhật ký xuất, không qua Z1.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Case Pack được tạo',
            'Kết quả',
            'Case Pack (tệp hoặc gói chuẩn bị chia sẻ) kèm cam kết mã băm.',
            'Soạn Đã xuất',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Xem dòng thời gian chứng cứ và kiểm tra toàn vẹn chuỗi', screen: 'UC-EVI-02_s1' },
            { label: "Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')", screen: 'UC-GRD-01_s1' },
            {
              label: 'Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)',
              screen: 'UC-SHR-01_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-EVI-04',
      title: 'Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ)',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn mục.',
          notes: ['Trước khi bắt đầu: Có mục chứng cứ cần đính chính'],
          fields: [
            {
              key: 'f0',
              label: 'Tệp chứng cứ',
              required: true,
              hint: 'Ảnh/PDF/văn bản; người dùng phải có quyền lưu giữ; hệ thống không yêu cầu ghi âm bí mật',
              type: 'file',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Bạn muốn xóa hẳn dữ liệu → chuyển (đã chốt, xem DEC-26)', to: 'A1' },
            { kind: 'Thay thế', text: 'Đính chính nhiều mục → tạo từng bản ghi bổ sung riêng', to: 'A2' },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Mục gốc đã nằm trong Case Pack đang chia sẻ → cảnh báo bản chia sẻ cũ…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: "Chọn 'Đính chính'.",
          fields: [
            {
              key: 'f0',
              label: 'Mục được đính chính',
              hint: 'Bắt buộc với bản đính chính; bản đính chính là bản ghi mới',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Nhập nội dung/lý do.',
          fields: [
            {
              key: 'f0',
              label: 'Lý do hiệu chỉnh',
              required: true,
              hint: 'Bắt buộc khi hiệu chỉnh sự kiện thuộc kỳ đã khóa; tạo sự kiện mới, không sửa bản ghi cũ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Tạo mục mới nối chuỗi.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hiển thị liên kết gốc–đính chính.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Bạn muốn xóa hẳn dữ liệu → chuyển (đã chốt, xem DEC-26).',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Đính chính nhiều mục → tạo từng bản ghi bổ sung riêng.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Mục gốc đã nằm trong Case Pack đang chia sẻ → cảnh báo bản chia sẻ cũ chưa có đính chính.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Bản đính chính lưu',
            'Kết quả',
            'Bản ghi đính chính nối chuỗi, liên kết với bản gốc.',
            'Gốc Có đính chính',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Thêm chứng cứ vào kho và ghi vào chuỗi mã băm', screen: 'UC-EVI-01_s1' },
            { label: 'Xuất toàn bộ dữ liệu và xóa dữ liệu', screen: 'UC-SEC-04_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SHR-01',
      title: 'Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)',
      steps: {
        s1: {
          id: 's1',
          question: "Chọn 'Chọn gói chia sẻ'.",
          notes: ['Trước khi bắt đầu: Có Case Pack; tổ chức đã xác minh'],
          fields: [
            { key: 'f0', label: 'Mã grant', required: true, hint: 'Duy nhất' },
            {
              key: 'f1',
              label: 'Mục đích chia sẻ',
              required: true,
              hint: 'Bắt buộc; hiển thị cho người nhận',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Rủi ro cao → đối chiếu mã khóa người nhận qua kênh khác', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Bạn chọn thời hạn khác mặc định → hệ thống cảnh báo nếu vượt mức tối…',
              to: 'A2',
            },
            {
              kind: 'Thay thế',
              text: 'Gửi lại cho người nhận khác → tạo grant mới, không dùng lại grant cũ',
              to: 'A3',
            },
            { kind: 'Lỗi', text: 'Khóa người nhận bị đổi bất ngờ → chặn gửi', to: 'E1' },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E2',
            },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E3',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn người nhận và phạm vi.',
          fields: [
            {
              key: 'f0',
              label: 'Người nhận (chuyên viên/tổ chức/người thân)',
              required: true,
              hint: 'Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh',
            },
            {
              key: 'f1',
              label: 'Hạn truy cập',
              required: true,
              hint: 'Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi bạn đồng ý',
            },
            {
              key: 'f2',
              label: 'Phạm vi chia sẻ (danh sách trường)',
              required: true,
              hint: 'Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem trước bản đã che.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Đối chiếu mã khóa người nhận.',
          fields: [
            {
              key: 'f0',
              label: 'Mã so khớp khóa người nhận',
              required: true,
              hint: 'Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Xác nhận → mã hóa và gửi.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái grant',
              required: true,
              hint: 'Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Rủi ro cao → đối chiếu mã khóa người nhận qua kênh khác.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Bạn chọn thời hạn khác mặc định → hệ thống cảnh báo nếu vượt mức tối đa.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A3: {
          id: 'A3',
          notes: [
            'Trường hợp thay thế',
            'Gửi lại cho người nhận khác → tạo grant mới, không dùng lại grant cũ.',
            'Luồng thay thế · A3',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Khóa người nhận bị đổi bất ngờ → chặn gửi.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E3: {
          id: 'E3',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E3',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Grant hiệu lực; người nhận thấy ca',
            'Kết quả',
            'Grant (phạm vi, hạn); bản mã gửi qua Cổng đồng ý; mục nhật ký Cổng.',
            'Đang chia sẻ',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Lập và xuất Case Pack (gói chứng cứ có chọn lọc)', screen: 'UC-EVI-03_s1' },
            { label: 'Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra', screen: 'UC-SHR-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SHR-02',
      title: 'Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Bảo mật và chia sẻ.',
          notes: [
            'Trước khi bắt đầu: Có ít nhất một grant đang hoạt động hoặc đã hết hạn',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Gia hạn cần bạn đồng ý lại và xem lại phạm vi', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Thu hồi hàng loạt → thu hồi tất cả grant của một người nhận',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Thu hồi khi mất mạng → hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem nhật ký.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái grant',
              required: true,
              hint: 'Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Chọn grant → Thu hồi hoặc Gia hạn.',
          fields: [
            { key: 'f0', label: 'Kết quả gửi', required: true, hint: 'Đã gửi / Đã thu hồi / Bạn đã hủy' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Máy chủ cập nhật.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi nhật ký.',
          fields: [
            {
              key: 'f0',
              label: 'Hạn truy cập',
              required: true,
              hint: 'Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi bạn đồng ý',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Gia hạn cần bạn đồng ý lại và xem lại phạm vi.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Thu hồi hàng loạt → thu hồi tất cả grant của một người nhận.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Thu hồi khi mất mạng → hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là đã thu hồi cho đến khi máy chủ xác nhận.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Grant cập nhật',
            'Kết quả',
            'Grant cập nhật; nhật ký Cổng gửi ra.',
            'Đang chia sẻ Hết hạn / Đã thu hồi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)',
              screen: 'UC-SHR-01_s1',
            },
            { label: 'Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập', screen: 'UC-DBT-05_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-LEG-01',
      title: 'Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn nhập câu hỏi (ví dụ khấu trừ ký túc xá).',
          notes: ['Trước khi bắt đầu: Đã có bối cảnh; Law Pack của phạm vi (nếu có)'],
          fields: [
            {
              key: 'f0',
              label: 'Thời điểm phát sinh sự kiện',
              hint: 'Dùng để chọn phiên bản quy tắc theo hai trục thời gian',
            },
            {
              key: 'f1',
              label: 'Nhãn pháp lý',
              required: true,
              hint: 'Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ',
            },
            {
              key: 'f2',
              label: 'Nguyên văn và nguồn chính thức',
              required: true,
              hint: 'Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: "Thiếu dữ liệu loại hợp đồng → nhãn 'Chưa rõ', nêu dữ liệu cần bổ sung",
              to: 'A1',
            },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống xác định phạm vi và phiên bản quy tắc hiệu lực theo thời điểm.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Trả kết quả theo quy tắc kèm nhãn, nguồn và điều kiện.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị thứ tự ưu tiên và dòng thời gian hai chiều.',
          fields: [
            {
              key: 'f0',
              label: 'Thứ tự ưu tiên áp dụng',
              required: true,
              hint: 'Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi mỗi lần tra cứu vào nhật ký bằng chứng; có thể hỏi tiếp Rights Agent.',
          fields: [
            {
              key: 'f0',
              label: 'Câu hỏi tra cứu',
              required: true,
              hint: 'Văn bản tự do; không gửi ra ngoài thiết bị',
            },
            {
              key: 'f1',
              label: 'Phiên bản Law Pack đã cài',
              required: true,
              hint: 'Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản',
            },
            {
              key: 'f2',
              label: 'Trạng thái phạm vi gói',
              required: true,
              hint: 'Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            "Thiếu dữ liệu loại hợp đồng → nhãn 'Chưa rõ', nêu dữ liệu cần bổ sung.",
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kết quả tra cứu được ghi nhật ký',
            'Kết quả',
            'Danh sách kết quả theo quy tắc.',
            'Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            { label: "Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')", screen: 'UC-GRD-01_s1' },
            { label: 'Hỏi đáp có kiểm chứng với Rights Agent', screen: 'UC-AGT-01_s1' },
            { label: 'Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ', screen: 'UC-LEG-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-LEG-02',
      title: 'Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ',
      steps: {
        s1: {
          id: 's1',
          question: 'Ứng dụng kiểm tra metadata registry.',
          notes: ['Trước khi bắt đầu: Có kết nối mạng'],
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Tải gói không đủ dung lượng → hoãn và nhắc lại', to: 'A1' },
            { kind: 'Thay thế', text: 'Bạn đổi phạm vi → kiểm tra gói của phạm vi mới', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Tải gói mới và xác minh chữ ký/hạn.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái phạm vi gói',
              required: true,
              hint: 'Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Cài và chuyển phiên bản; gói cũ lưu trữ.',
          fields: [
            {
              key: 'f0',
              label: 'Phiên bản Law Pack đã cài',
              required: true,
              hint: 'Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản',
            },
            {
              key: 'f1',
              label: 'Chữ ký phát hành',
              required: true,
              hint: 'Chữ ký ngưỡng; kiểm hạn metadata',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Đánh dấu kết quả phụ thuộc là stale.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Thông báo user.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Tải gói không đủ dung lượng → hoãn và nhắc lại.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Bạn đổi phạm vi → kiểm tra gói của phạm vi mới.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Gói mới có hiệu lực cục bộ',
            'Kết quả',
            'Phiên bản Law Pack đã cài; báo cáo độ phủ phạm vi; danh sách kết quả bị stale.',
            'Cũ Mới',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi', screen: 'UC-LEG-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-LEG-03',
      title: 'Xem tác động khi luật/hợp đồng thay đổi lên hồ sơ của tôi',
      steps: {
        s1: {
          id: 's1',
          question: 'Hệ thống so sánh phiên bản.',
          notes: ['Trước khi bắt đầu: Đã cài Law Pack mới'],
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không ảnh hưởng → thông báo "không đổi"', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Một phần bị ảnh hưởng → hiển thị phần đổi và đề nghị tính lại',
              to: 'A2',
            },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xác định nhận định bị ảnh hưởng.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái nhận định',
              required: true,
              hint: 'Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Gắn nhãn thay đổi.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gửi thông báo.',
          fields: [
            {
              key: 'f0',
              label: 'Phiên bản Law Pack đã cài',
              required: true,
              hint: 'Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Bạn xem chi tiết và có thể hỏi Rights Agent.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Không ảnh hưởng → thông báo "không đổi".', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Một phần bị ảnh hưởng → hiển thị phần đổi và đề nghị tính lại.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Nhận định cũ giữ, nhận định mới có thể tạo',
            'Kết quả',
            'Danh sách nhận định bị ảnh hưởng, nhãn thay đổi, đề nghị hành động.',
            'Bị ảnh hưởng / Không đổi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Cập nhật Law Pack trên thiết bị và kiểm tra độ phủ', screen: 'UC-LEG-02_s1' },
            { label: 'Nhận & xử lý thông báo, cảnh báo có lý do', screen: 'UC-DSH-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AGT-01',
      title: 'Hỏi đáp có kiểm chứng với Rights Agent',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn nhập câu hỏi.',
          notes: ['Trước khi bắt đầu: Có dữ liệu liên quan'],
          fields: [
            {
              key: 'f0',
              label: 'Chế độ trả lời',
              required: true,
              hint: 'Bật: mô hình chỉ diễn đạt kết quả có cấu trúc; Từ chối khi thiếu nguồn; Chỉ dùng dữ liệu trên máy',
            },
            {
              key: 'f1',
              label: 'Mệnh đề đã kiểm',
              required: true,
              hint: 'Mỗi mệnh đề có trạng thái Đã kiểm hoặc Từ chối kết luận và liên kết căn cứ',
            },
            {
              key: 'f2',
              label: 'Trạng thái nhận định',
              required: true,
              hint: 'Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Giọng nói không nhận dạng được → nhập tay', to: 'A1' },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E2',
            },
            {
              kind: 'Lỗi',
              text: 'Tài liệu chứa chỉ dẫn độc hại → bỏ qua chỉ dẫn (chống chèn lệnh)',
              to: 'E3',
            },
          ],
        },
        s2: {
          id: 's2',
          question:
            'Agent chọn quy trình có kiểm soát (hiểu hợp đồng/kiểm kỳ lương/tra cứu quyền/xác định chứng cứ thiếu).',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Công cụ tính và GuardProof kiểm chứng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Agent diễn đạt bằng mẫu đã duyệt và nêu mệnh đề đã kiểm.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Nếu thiếu dữ liệu: hỏi đúng thông tin cần và đề nghị chuyển chuyên viên.',
          fields: [
            {
              key: 'f0',
              label: 'Tin nhắn người dùng',
              required: true,
              hint: 'Chỉ truy cập dữ liệu đã cấp quyền; chống chèn lệnh từ tài liệu',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Giọng nói không nhận dạng được → nhập tay.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E3: {
          id: 'E3',
          notes: [
            'Lỗi cần xử lý',
            'Tài liệu chứa chỉ dẫn độc hại → bỏ qua chỉ dẫn (chống chèn lệnh).',
            'Cách xử lý · E3',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Phiên hội thoại lưu cục bộ',
            'Kết quả',
            'Câu trả lời + mệnh đề đã kiểm.',
            'Đã kiểm / Từ chối kết luận',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm', screen: 'UC-LEG-01_s1' },
            {
              label: 'Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động',
              screen: 'UC-AGT-02_s1',
            },
            { label: 'Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ', screen: 'UC-SUP-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AGT-02',
      title: 'Soạn nháp văn bản song ngữ và xác nhận trước khi thực hiện hành động',
      steps: {
        s1: {
          id: 's1',
          question: "Chọn 'Soạn nháp'.",
          notes: ['Trước khi bắt đầu: Có kết quả hoặc ngữ cảnh để soạn; Agent không tự gửi'],
          fields: [
            {
              key: 'f0',
              label: 'Nội dung câu hỏi nháp',
              hint: 'Sinh từ mẫu đã duyệt, không buộc tội; bạn xem và sửa trước khi gửi',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Bạn hủy → lưu nháp', to: 'A1' },
            { kind: 'Thay thế', text: 'Bạn chỉ sao chép → không ghi nhận gửi', to: 'A2' },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Văn bản chứa khẳng định chưa được kiểm chứng → Agent loại hoặc gắn…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Agent sinh nháp song ngữ.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Bạn sửa.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Bạn xác nhận hành động.',
          fields: [
            {
              key: 'f0',
              label: 'Xác nhận hành động (gửi/chia sẻ/xóa)',
              required: true,
              hint: 'Mỗi hành động cần thao tác xác nhận riêng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Thực hiện (sao chép/gửi qua/.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Bạn hủy → lưu nháp.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Bạn chỉ sao chép → không ghi nhận gửi.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Văn bản chứa khẳng định chưa được kiểm chứng → Agent loại hoặc gắn nhãn "chưa kiểm chứng" trước khi cho phép gửi.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Nháp hoặc hành động đã thực hiện',
            'Kết quả',
            'Bản nháp song ngữ; hành động bạn đã xác nhận.',
            'Nháp Đã gửi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Hỏi đáp có kiểm chứng với Rights Agent', screen: 'UC-AGT-01_s1' },
            {
              label: 'Soạn câu hỏi giải trình và bước tiếp theo từ kết quả đối chiếu',
              screen: 'UC-PAY-03_s1',
            },
            { label: 'Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ', screen: 'UC-SUP-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AGT-03',
      title: 'Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn',
      steps: {
        s1: {
          id: 's1',
          question: 'Agent nhận diện dấu hiệu.',
          notes: [
            'Trước khi bắt đầu: Cuộc hội thoại chứa dấu hiệu ép buộc, đe dọa hoặc trả đũa; đã có danh bạ kênh hỗ trợ đã xác minh',
          ],
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Bạn không muốn liên hệ → ghi nhận lựa chọn, không ép buộc', to: 'A1' },
            { kind: 'Thay thế', text: 'Bạn muốn chuyển ca →', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hiển thị thông điệp an toàn.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Đưa kênh hỗ trợ đã xác minh.',
          fields: [
            {
              key: 'f0',
              label: 'Kênh hỗ trợ đã xác minh (danh bạ)',
              hint: 'Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Bạn chọn liên hệ hoặc bỏ qua.',
          fields: [
            {
              key: 'f0',
              label: 'Dấu hiệu ép buộc/đe dọa/trả đũa',
              hint: 'Hệ thống đề xuất; bạn xác nhận; không tự gửi cảnh báo',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Có thể chuyển.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Bạn không muốn liên hệ → ghi nhận lựa chọn, không ép buộc.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Bạn muốn chuyển ca → .', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Bạn được biết kênh an toàn',
            'Kết quả',
            'Thông điệp an toàn; danh sách kênh hỗ trợ đã xác minh theo vùng.',
            '—',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Hỏi đáp có kiểm chứng với Rights Agent', screen: 'UC-AGT-01_s1' },
            { label: 'Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ', screen: 'UC-SUP-01_s1' },
            {
              label: 'Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ',
              screen: 'UC-SUP-14_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-01',
      title: 'Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn mở Hỗ trợ và chọn "Tạo yêu cầu".',
          notes: ['Trước khi bắt đầu: Bạn có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh'],
          fields: [{ key: 'f0', label: 'Mã ca', required: true, hint: 'Dạng #nnnn, duy nhất' }],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Gửi từ Rights Agent ("Chuyển cho chuyên viên") → mô tả được điền sẵn,…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Chưa có gói chia sẻ → bạn chỉ gửi mô tả, ca ghi "chưa có hồ sơ đính…',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Nhập mô tả vấn đề bằng ngôn ngữ của mình.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Chọn hoặc tạo gói chia sẻ và xem trước bản đã che.',
          fields: [{ key: 'f0', label: 'Mã grant', required: true, hint: 'Duy nhất' }],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xác nhận gửi; hệ thống mã hóa và gửi qua Cổng đồng ý.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hệ thống tạo ca ở trạng thái Mới, vào hàng đợi và thông báo cho bạn mã ca.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Gửi từ Rights Agent ("Chuyển cho chuyên viên") → mô tả được điền sẵn, bạn xác nhận.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Chưa có gói chia sẻ → bạn chỉ gửi mô tả, ca ghi "chưa có hồ sơ đính kèm".',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Ca mới trong hàng đợi',
            'Kết quả',
            'Ca hỗ trợ (mã ca) ở trạng thái Mới; grant gắn với ca.',
            'Mới',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)',
              screen: 'UC-SHR-01_s1',
            },
            {
              label: 'Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ',
              screen: 'UC-SUP-14_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-02',
      title: 'Theo dõi ca và trả lời yêu cầu bổ sung/giải thích',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn nhận thông báo có phản hồi trên ca.',
          notes: ['Trước khi bắt đầu: Ca đang mở; bạn nhận được yêu cầu bổ sung hoặc giải thích'],
          fields: [
            {
              key: 'f0',
              label: 'Nội dung phản hồi/yêu cầu bổ sung',
              required: true,
              hint: 'Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ…',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Bạn thu hồi grant → ca chuyển chỉ đọc metadata, chuyên viên không…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Bạn không trả lời → ca giữ Chờ người dùng; nhắc theo quy tắc (đã…',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Mở ca và đọc yêu cầu/giải thích của chuyên viên.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question:
            'Trả lời bằng văn bản hoặc chọn thêm mục chứng cứ để chia sẻ (qua grant hiện có hoặc grant mới).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gửi phản hồi; hệ thống đổi trạng thái ca sang Đã phản hồi.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hệ thống thông báo chuyên viên phụ trách.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Bạn thu hồi grant → ca chuyển chỉ đọc metadata, chuyên viên không còn xem được nội dung.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Bạn không trả lời → ca giữ Chờ người dùng; nhắc theo quy tắc (đã chốt, xem DEC-31).',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Phản hồi ghi nhận',
            'Kết quả',
            'Tin nhắn/tài liệu phản hồi; trạng thái ca cập nhật.',
            'Chờ người dùng Đã phản hồi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ', screen: 'UC-SUP-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-14',
      title: 'Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ',
      steps: {
        s1: {
          id: 's1',
          question: 'Người dùng mở Tìm kênh hỗ trợ.',
          notes: ['Trước khi bắt đầu: Có bối cảnh việc làm hoặc bạn tự chọn quốc gia'],
          fields: [
            { key: 'f0', label: 'Ngôn ngữ cần hỗ trợ', hint: 'Mã BCP-47 thuộc Language Pack' },
            {
              key: 'f1',
              label: 'Kênh hỗ trợ đã xác minh (danh bạ)',
              hint: 'Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Có dấu hiệu ép buộc/đe dọa → hiển thị ngay hướng dẫn an toàn trước…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Ngoại tuyến → dùng bản danh bạ đã lưu cục bộ, ghi rõ ngày cập nhật',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ → hiển thị Chưa có dữ…',
              to: 'E1',
            },
            { kind: 'Lỗi', text: 'Danh bạ hết hạn → hiển thị cảnh báo, vẫn cho xem', to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question:
            'Hệ thống điền sẵn quốc gia từ bối cảnh việc làm; người dùng chọn ngôn ngữ và loại hỗ trợ.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống tra danh bạ đã xác minh và hiển thị kết quả.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Người dùng xem chi tiết kênh và chọn Chuẩn bị với Rights Agent hoặc Gửi yêu cầu.',
          fields: [
            {
              key: 'f0',
              label: 'Quốc gia cần hỗ trợ',
              required: true,
              hint: 'Thuộc danh mục quốc gia; mặc định lấy từ EmploymentContext, bạn được đổi',
            },
            {
              key: 'f1',
              label: 'Loại hỗ trợ',
              hint: 'Danh mục do Admin quản lý (ví dụ tư vấn pháp lý, hỗ trợ khẩn, tiền lương, chỗ ở)',
            },
            {
              key: 'f2',
              label: 'Thời gian hoạt động của kênh',
              hint: 'Hiển thị theo múi giờ của user; do Admin nhập ở danh bạ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Có dấu hiệu ép buộc/đe dọa → hiển thị ngay hướng dẫn an toàn trước danh sách.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's4' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Ngoại tuyến → dùng bản danh bạ đã lưu cục bộ, ghi rõ ngày cập nhật.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's4' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ → hiển thị Chưa có dữ liệu, không gợi ý kênh chưa xác minh.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's4' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Danh bạ hết hạn → hiển thị cảnh báo, vẫn cho xem.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's4' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Không đổi dữ liệu nghiệp vụ',
            'Kết quả',
            'Danh sách kênh/tổ chức hỗ trợ đã xác minh.',
            'Không có trạng thái riêng',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Quản lý bối cảnh việc làm theo thời gian', screen: 'UC-AUT-03_s1' },
            { label: 'Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ', screen: 'UC-SUP-01_s1' },
            { label: 'Hỏi đáp có kiểm chứng với Rights Agent', screen: 'UC-AGT-01_s1' },
            {
              label: 'Nhận diện dấu hiệu ép buộc/đe dọa/trả đũa và hướng dẫn an toàn',
              screen: 'UC-AGT-03_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-TWN-01',
      title: 'Mô phỏng kịch bản thu nhập – chi phí',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn hoặc tạo kịch bản.',
          notes: ['Trước khi bắt đầu: Có dữ liệu thu nhập và chi phí tối thiểu'],
          fields: [
            {
              key: 'f0',
              label: 'Loại kịch bản',
              required: true,
              hint: 'Cơ sở / −10% / Mất làm thêm / Tùy chỉnh / Thuận lợi / Bất lợi',
            },
            {
              key: 'f1',
              label: 'Thu nhập gộp kỳ',
              required: true,
              hint: 'Lấy từ hợp đồng/kỳ đã đối chiếu hoặc bạn nhập; số thập phân chính xác',
            },
            {
              key: 'f2',
              label: 'Tỷ giá quy đổi',
              required: true,
              hint: '> 0; kèm ngày tỷ giá; hiện ví dụ 1 JPY = 170 VND do user/giả định',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Thiếu lãi vay → nhãn "ước tính không lãi"', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Thiếu tỷ giá → không quy đổi, hiển thị riêng từng loại tiền',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Điều chỉnh giả định (giờ làm thêm, tỷ giá, gửi về, chi phí).',
          fields: [
            { key: 'f0', label: 'Chi phí cố định', required: true, hint: '≥ 0' },
            { key: 'f1', label: 'Giờ làm thêm mỗi kỳ', hint: '≥ 0' },
            { key: 'f2', label: 'Ngày tỷ giá', required: true, hint: 'Bắt buộc để hiển thị kết quả quy đổi' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống tính bằng số thập phân chính xác, không làm tròn trung gian.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị tiền còn lại và cơ cấu thu chi, ghi rõ giả định.',
          fields: [
            {
              key: 'f0',
              label: 'Lãi vay giả định',
              hint: '≥ 0; nếu thiếu kết quả gắn nhãn ước tính không lãi',
            },
            { key: 'f1', label: 'Tiền gửi về mỗi kỳ', hint: '≥ 0' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu kịch bản để so sánh.',
          fields: [{ key: 'f0', label: 'Tiền dư dự kiến', hint: 'Hệ thống tính; chỉ đọc' }],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Thiếu lãi vay → nhãn "ước tính không lãi".', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Thiếu tỷ giá → không quy đổi, hiển thị riêng từng loại tiền.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kịch bản lưu',
            'Kết quả',
            'Kết quả mô phỏng và giả định kèm theo.',
            '—',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Xác nhận/sửa trường điều khoản và đối chiếu bản gốc', screen: 'UC-CON-02_s1' },
            { label: 'Kiểm tra chịu áp lực kế hoạch trả nợ', screen: 'UC-DBT-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-TWN-02',
      title: 'So sánh lời đề nghị việc làm nhiều quốc gia',
      steps: {
        s1: {
          id: 's1',
          question: 'Thêm từng lời đề nghị với quốc gia và điều kiện.',
          notes: ['Trước khi bắt đầu: Có ít nhất hai lời đề nghị'],
          fields: [
            {
              key: 'f0',
              label: 'Quốc gia của lời đề nghị việc làm',
              hint: 'Dùng khi so sánh nhiều quốc gia; hiển thị điều kiện pháp lý và dữ liệu chưa biết',
            },
            {
              key: 'f1',
              label: 'Đơn vị lương và mức lương',
              required: true,
              hint: 'Số thập phân chính xác; kèm đơn vị tiền ISO 4217; không dùng số thực dấu phẩy động',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Thiếu Law Pack một quốc gia → nêu giới hạn, không kết luận',
              to: 'A1',
            },
            { kind: 'Thay thế', text: 'Khác tiền tệ → quy đổi theo tỷ giá bạn nhập', to: 'A2' },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống nạp quy tắc theo Law Pack từng quốc gia.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Tính thu nhập dự kiến sau chi phí.',
          fields: [
            {
              key: 'f0',
              label: 'Thu nhập gộp kỳ',
              required: true,
              hint: 'Lấy từ hợp đồng/kỳ đã đối chiếu hoặc bạn nhập; số thập phân chính xác',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị khác biệt và điểm chưa đủ dữ liệu.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu so sánh.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Thiếu Law Pack một quốc gia → nêu giới hạn, không kết luận.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Khác tiền tệ → quy đổi theo tỷ giá bạn nhập.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'So sánh lưu',
            'Kết quả',
            'Bảng so sánh các lời đề nghị.',
            '—',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Mô phỏng kịch bản thu nhập – chi phí', screen: 'UC-TWN-01_s1' },
            { label: 'So sánh hợp đồng/lời đề nghị trước khi ký (chế độ mô phỏng)', screen: 'UC-CON-04_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-CST-01',
      title: 'Ghi nhận và phân loại chi phí di cư',
      steps: {
        s1: {
          id: 's1',
          question: 'Bấm "Thêm khoản".',
          notes: ['Trước khi bắt đầu: Có hồ sơ và ngữ cảnh việc làm'],
          fields: [
            { key: 'f0', label: 'Tên khoản chi', required: true, hint: '1–200 ký tự' },
            {
              key: 'f1',
              label: 'Nhóm chi phí',
              required: true,
              hint: 'Phí đào tạo / Vé máy bay / Khám sức khỏe / Hồ sơ visa / Phí dịch vụ trung gian / Nhà ở sinh hoạt / Khác',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không cộng hai loại tiền khi chưa có tỷ giá', to: 'A1' },
            { kind: 'Thay thế', text: 'Khoản đã hoàn → ghi nhận khoản hoàn liên kết', to: 'A2' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Nhập loại, số tiền, tiền tệ, ngày, bên nhận.',
          fields: [
            { key: 'f0', label: 'Số tiền', required: true, hint: '> 0; số thập phân chính xác' },
            {
              key: 'f1',
              label: 'Đơn vị tiền',
              required: true,
              hint: 'ISO 4217; không cộng hai loại tiền khi chưa có tỷ giá',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Đính biên lai (ảnh) nếu có; đưa vào Evidence Log.',
          fields: [
            { key: 'f0', label: 'Biên lai/chứng từ', hint: 'Ảnh/PDF; liên kết Evidence Vault', type: 'file' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Chọn trạng thái Dự kiến/Đã trả/Hoàn lại.',
          fields: [
            { key: 'f0', label: 'Trạng thái khoản chi', required: true, hint: 'Dự kiến / Đã trả / Hoàn lại' },
            {
              key: 'f1',
              label: 'Người chịu phí',
              required: true,
              hint: 'Người lao động / Bên sử dụng lao động / Trung gian / Chưa rõ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hệ thống cập nhật tổng theo từng loại tiền.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Không cộng hai loại tiền khi chưa có tỷ giá.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Khoản đã hoàn → ghi nhận khoản hoàn liên kết.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Khoản chi lưu',
            'Kết quả',
            'Sổ chi phí cập nhật.',
            'Dự kiến / Đã trả / Hoàn lại',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            { label: 'Đối chiếu khoản phí với hợp đồng và quy tắc hành lang', screen: 'UC-CST-02_s1' },
            { label: 'Mô phỏng kịch bản thu nhập – chi phí', screen: 'UC-TWN-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-CST-02',
      title: 'Đối chiếu khoản phí với hợp đồng và quy tắc hành lang',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn khoản chi cần đối chiếu.',
          notes: ['Trước khi bắt đầu: Có khoản chi và Law Pack/hợp đồng liên quan'],
          fields: [
            { key: 'f0', label: 'Biên lai/chứng từ', hint: 'Ảnh/PDF; liên kết Evidence Vault', type: 'file' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không có quy tắc → "Chưa đủ dữ liệu"', to: 'A1' },
            { kind: 'Thay thế', text: 'Hợp đồng chưa nhập → gợi ý nhập hợp đồng', to: 'A2' },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống tìm quy tắc về phí theo phạm vi.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Đối chiếu với hợp đồng và quy tắc (không kết luận hợp pháp).',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái đối chiếu quy tắc phí',
              required: true,
              hint: 'Phù hợp / Cần rà soát / Chưa đủ dữ liệu pháp lý',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị trạng thái và mục "Cần bổ sung".',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Cho phép hỏi Rights Agent hoặc chuyển hỗ trợ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Không có quy tắc → "Chưa đủ dữ liệu".', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Hợp đồng chưa nhập → gợi ý nhập hợp đồng.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Trạng thái đối chiếu',
            'Kết quả',
            'Kết quả đối chiếu phí và danh sách cần bổ sung.',
            'Phù hợp/Cần rà soát/Chưa đủ dữ liệu',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Ghi nhận và phân loại chi phí di cư', screen: 'UC-CST-01_s1' },
            { label: 'Hỏi đáp có kiểm chứng với Rights Agent', screen: 'UC-AGT-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-DBT-01',
      title: 'Quản lý sổ khoản vay và lịch trả nợ',
      steps: {
        s1: {
          id: 's1',
          question: 'Thêm khoản vay.',
          fields: [{ key: 'f0', label: 'Dư nợ gốc', required: true, hint: '> 0' }],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Thiếu lãi → ghi chú "không lãi"', to: 'A1' },
            { kind: 'Thay thế', text: 'Trả trước hạn → tính lại lịch', to: 'A2' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Nhập số gốc, lãi suất, kỳ hạn, ngày trả.',
          fields: [
            { key: 'f0', label: 'Lãi suất', hint: '≥ 0; nếu thiếu, ghi chú tính không lãi' },
            { key: 'f1', label: 'Số tiền mỗi kỳ trả', required: true, hint: '> 0' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống tính lịch trả nợ.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị dư nợ và kỳ tới.',
          fields: [
            {
              key: 'f0',
              label: 'Số kỳ còn lại',
              required: true,
              hint: '≥ 1; lịch trả nợ được kiểm thử độc lập',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu và nhắc hạn (nếu bật).',
          fields: [{ key: 'f0', label: 'Bên cho vay/người thân', hint: 'Tối đa 100 ký tự' }],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Thiếu lãi → ghi chú "không lãi".', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Trả trước hạn → tính lại lịch.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Lịch trả lưu', 'Kết quả', 'Lịch trả nợ.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            { label: 'Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu', screen: 'UC-DBT-02_s1' },
            { label: 'Kiểm tra chịu áp lực kế hoạch trả nợ', screen: 'UC-DBT-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-DBT-02',
      title: 'Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu',
      steps: {
        s1: {
          id: 's1',
          question: 'Thêm mục tiêu (gửi về, quỹ dự phòng, tiết kiệm).',
          notes: ['Trước khi bắt đầu: Có thông tin thu nhập'],
          fields: [
            {
              key: 'f0',
              label: 'Mục tiêu gửi về/tích lũy',
              required: true,
              hint: 'Ví dụ Tiền học cho con; Quỹ khẩn cấp',
            },
            { key: 'f1', label: 'Số đã tích lũy', hint: '≥ 0 và ≤ mục tiêu' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Hệ thống không cung cấp dịch vụ chuyển tiền; chỉ lập kế hoạch',
              to: 'A1',
            },
            { kind: 'Thay thế', text: 'Thu nhập thiếu → "Chưa đủ dữ liệu"', to: 'A2' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn người nhận (nếu có).',
          fields: [
            {
              key: 'f0',
              label: 'Người nhận tiền gửi về',
              hint: 'Tối đa 100 ký tự; đối tượng người nhận tiền khác với người được cấp quyền xem (đã chốt, xem DEC-22)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Phân bổ từ thu nhập.',
          fields: [{ key: 'f0', label: 'Tiền gửi về mỗi kỳ', hint: '≥ 0' }],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Lưu kế hoạch.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hiển thị tiến độ so với mục tiêu.',
          fields: [{ key: 'f0', label: 'Số tiền mục tiêu', required: true, hint: '> 0' }],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Hệ thống không cung cấp dịch vụ chuyển tiền; chỉ lập kế hoạch.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Thu nhập thiếu → "Chưa đủ dữ liệu".', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Kế hoạch lưu', 'Kết quả', 'Kế hoạch và tiến độ.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Quản lý sổ khoản vay và lịch trả nợ', screen: 'UC-DBT-01_s1' },
            { label: 'Mời người thân và cấp quyền xem theo từng mục', screen: 'UC-DBT-04_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-DBT-03',
      title: 'Kiểm tra chịu áp lực kế hoạch trả nợ',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn kiểm tra áp lực.',
          fields: [
            { key: 'f0', label: 'Khoảng thu nhập kiểm tra áp lực', hint: 'Min ≤ Max; không gán xác suất' },
            { key: 'f1', label: 'Tiền dư dự kiến', hint: 'Hệ thống tính; chỉ đọc' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Khoảng min>max → báo lỗi', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Nhập khoảng thu nhập min–max.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống chạy các kịch bản trong khoảng.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị kịch bản không đủ trả.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu kết quả.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Khoảng min>max → báo lỗi.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Kết quả kiểm tra', 'Kết quả', 'Kết quả chịu áp lực.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Quản lý sổ khoản vay và lịch trả nợ', screen: 'UC-DBT-01_s1' },
            { label: 'Mô phỏng kịch bản thu nhập – chi phí', screen: 'UC-TWN-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-DBT-04',
      title: 'Mời người thân và cấp quyền xem theo từng mục',
      steps: {
        s1: {
          id: 's1',
          question: 'Bấm "Mời người thân".',
          notes: ['Trước khi bắt đầu: Có dữ liệu để chia sẻ; bạn đã có tài khoản'],
          fields: [
            {
              key: 'f0',
              label: 'Liên hệ mời người thân',
              required: true,
              hint: 'Email/số điện thoại hoặc mã mời; có phương án không phụ thuộc email',
            },
            {
              key: 'f1',
              label: 'Mục tài chính chia sẻ cho người thân',
              required: true,
              hint: 'Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh…',
            },
            {
              key: 'f2',
              label: 'Thời hạn chia sẻ cho người thân',
              required: true,
              hint: 'Mặc định 14 ngày; có thể gia hạn',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Người thân chưa có ứng dụng → tạo mã mời', to: 'A1' },
            { kind: 'Thay thế', text: 'Mặc định thời hạn khác nhau trong báo cáo → xem Gap', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn các mục được xem (từng mục).',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái grant',
              required: true,
              hint: 'Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Đặt thời hạn.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xem trước dữ liệu người thân sẽ thấy.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Gửi lời mời; tạo grant.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Người thân chưa có ứng dụng → tạo mã mời.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Mặc định thời hạn khác nhau trong báo cáo → xem Gap.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Grant gia đình',
            'Kết quả',
            'Lời mời và grant cho người thân.',
            'Đang chia sẻ',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Lập kế hoạch gửi tiền về, quỹ dự phòng và mục tiêu', screen: 'UC-DBT-02_s1' },
            { label: 'Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ', screen: 'UC-DBT-06_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-DBT-05',
      title: 'Gia hạn/thu hồi quyền người thân và xem nhật ký truy cập',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn người thân.',
          notes: ['Trước khi bắt đầu: Đã có grant người thân'],
          fields: [
            {
              key: 'f0',
              label: 'Thời hạn chia sẻ cho người thân',
              required: true,
              hint: 'Mặc định 14 ngày; có thể gia hạn',
            },
            {
              key: 'f1',
              label: 'Trạng thái grant',
              required: true,
              hint: 'Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Thu hồi tất cả', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem nhật ký truy cập.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Chọn Gia hạn hoặc Thu hồi.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xác nhận.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Cập nhật grant và ghi nhật ký.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Thu hồi tất cả.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Quyền cập nhật',
            'Kết quả',
            'Grant cập nhật; nhật ký truy cập.',
            'Đang chia sẻ Đã thu hồi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Mời người thân và cấp quyền xem theo từng mục', screen: 'UC-DBT-04_s1' },
            { label: 'Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra', screen: 'UC-SHR-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-DBT-06',
      title: 'Người thân chấp nhận lời mời và xem dữ liệu được chia sẻ',
      steps: {
        s1: {
          id: 's1',
          question: 'Nhận lời mời.',
          notes: [
            'Trước khi bắt đầu: Người thân nhận được lời mời còn hạn',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Từ chối lời mời', to: 'A1' },
            { kind: 'Thay thế', text: 'Hết hạn → mời lại', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xác thực danh tính người thân.',
          fields: [
            {
              key: 'f0',
              label: 'Mục tài chính chia sẻ cho người thân',
              required: true,
              hint: 'Chọn nhiều: Hợp đồng đã trích / Kết quả kiểm tra lương / Kế hoạch gửi tiền / Nợ còn lại / (mặc định tắt) Ảnh…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Chấp nhận lời mời.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xem dữ liệu chỉ đọc trong phạm vi.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Quyền hết hạn thì mất truy cập.',
          fields: [
            {
              key: 'f0',
              label: 'Hạn truy cập',
              required: true,
              hint: 'Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi bạn đồng ý',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Từ chối lời mời.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Hết hạn → mời lại.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Xem dữ liệu', 'Kết quả', 'Dữ liệu chỉ đọc.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Mời người thân và cấp quyền xem theo từng mục', screen: 'UC-DBT-04_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-RAD-01',
      title: 'Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý)',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn mở Ra-đa lương – quyền tham gia.',
          notes: ['Trước khi bắt đầu: Đã có kết quả đối chiếu hợp lệ'],
          fields: [
            {
              key: 'f0',
              label: 'Đồng ý tham gia Wage Radar',
              required: true,
              hint: 'Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: "Bấm 'Thu hồi đồng ý' → dừng gửi từ kỳ kế tiếp; dữ liệu đã tổng hợp…",
              to: 'A1',
            },
            { kind: 'Thay thế', text: 'Tắt từng trường → hiệu lực từ kỳ kế tiếp', to: 'A2' },
            { kind: 'Lỗi', text: 'Chế độ B chưa đủ điều kiện → chặn và giải thích', to: 'E1' },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Đọc giải thích dữ liệu đóng góp, không gửi dữ liệu thô.',
          fields: [
            {
              key: 'f0',
              label: 'Chia sẻ mức lương theo giờ (nhiễu)',
              hint: 'Làm nhiễu trên máy trước khi gửi',
            },
            { key: 'f1', label: 'Chia sẻ ngành và vùng', hint: 'Chỉ mã vùng và ngành, không tên công ty' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: "Bật từng nhóm thông tin; xem 'Gói sẽ gửi (xem trước)'.",
          fields: [
            { key: 'f0', label: 'Chia sẻ số giờ làm thêm', hint: 'Mặc định tắt' },
            { key: 'f1', label: 'Chia sẻ mức thưởng', hint: 'Mặc định tắt' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Chọn chế độ (A đang dùng; B bị chặn).',
          fields: [
            { key: 'f0', label: 'Chia sẻ thời gian làm việc', hint: 'Chỉ khoảng' },
            {
              key: 'f1',
              label: 'Chế độ Radar',
              required: true,
              hint: 'A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: "Bấm 'Bật chia sẻ'; hệ thống ghi lịch sử đồng ý.",
          fields: [
            { key: 'f0', label: 'Chia sẻ loại hợp đồng', hint: 'Chỉ nhóm hợp đồng' },
            {
              key: 'f1',
              label: 'Ngưỡng nhóm tối thiểu k',
              required: true,
              hint: 'k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn',
            },
            {
              key: 'f2',
              label: 'Ngân sách riêng tư ε',
              required: true,
              hint: 'Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            "Bấm 'Thu hồi đồng ý' → dừng gửi từ kỳ kế tiếp; dữ liệu đã tổng hợp không rút lại được từng cá nhân (cần nêu rõ cho user).",
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Tắt từng trường → hiệu lực từ kỳ kế tiếp.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Chế độ B chưa đủ điều kiện → chặn và giải thích.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Đồng ý được lưu; mọi gói gửi đều qua',
            'Kết quả',
            'Cấu hình đồng ý; lịch sử đồng ý.',
            'Tắt Bật; Bật Đã thu hồi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
            { label: 'Gửi báo cáo ẩn danh qua Cổng gửi ra', screen: 'UC-RAD-02_s1' },
            { label: 'Quản lý quyền riêng tư và đồng ý', screen: 'UC-SEC-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-RAD-02',
      title: 'Gửi báo cáo ẩn danh qua Cổng gửi ra',
      steps: {
        s1: {
          id: 's1',
          question: 'Đến kỳ gửi.',
          notes: ['Trước khi bắt đầu: Đồng ý còn hiệu lực; kết quả đủ điều kiện tham gia'],
          fields: [
            {
              key: 'f0',
              label: 'Đồng ý tham gia Wage Radar',
              required: true,
              hint: 'Mặc định tắt; đồng ý riêng, có thể rút bất kỳ lúc nào',
            },
            {
              key: 'f1',
              label: 'Chế độ Radar',
              required: true,
              hint: 'A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn)',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Rút đồng ý trước kỳ → bỏ qua', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
            { kind: 'Lỗi', text: 'Vượt ngân sách ε → không gửi', to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống lọc bản ghi.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Làm nhiễu trên máy.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gửi qua Z1.',
          fields: [
            { key: 'f0', label: 'Kết quả gửi', required: true, hint: 'Đã gửi / Đã thu hồi / Bạn đã hủy' },
            {
              key: 'f1',
              label: 'Ngân sách riêng tư ε',
              required: true,
              hint: 'Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi nhật ký.',
          fields: [
            { key: 'f0', label: 'Thời hạn lưu báo cáo', required: true, hint: 'Ngày; theo chính sách Radar' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Rút đồng ý trước kỳ → bỏ qua.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Vượt ngân sách ε → không gửi.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Báo cáo được Z2 lưu theo thời hạn',
            'Kết quả',
            'Báo cáo Radar.',
            'Đã gửi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý)',
              screen: 'UC-RAD-01_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-RAD-03',
      title: 'Xem tín hiệu tập thể đã qua chính sách công bố',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Ra-đa lương – tín hiệu tập thể.',
          notes: ['Trước khi bắt đầu: Radar có dữ liệu đủ điều kiện'],
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái ô tổng hợp',
              required: true,
              hint: 'Hiển thị / Ẩn – dưới ngưỡng',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: "Dữ liệu mô phỏng → gắn nhãn 'Mô phỏng'", to: 'A1' },
            { kind: 'Thay thế', text: 'Ô dưới ngưỡng k → hiển thị "ẩn – dưới ngưỡng"', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống tải các ô đã công bố.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hiển thị khoảng và cỡ mẫu.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Ẩn ô n<k.',
          fields: [
            {
              key: 'f0',
              label: 'Ngưỡng nhóm tối thiểu k',
              required: true,
              hint: 'k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hiển thị so sánh cục bộ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', "Dữ liệu mô phỏng → gắn nhãn 'Mô phỏng'.", 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Ô dưới ngưỡng k → hiển thị "ẩn – dưới ngưỡng".',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Không đổi dữ liệu',
            'Kết quả',
            'Bảng tín hiệu.',
            'Hiển thị / Ẩn – dưới ngưỡng',
            'Bước tiếp theo',
          ],
          buttons: [{ label: 'Làm lại từ đầu', to: 's1' }],
        },
      },
    },
    {
      code: 'UC-SEC-01',
      title: 'Thiết lập khóa ứng dụng, khóa truy cập và thiết bị',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Bảo mật.',
          notes: [
            'Trước khi bắt đầu: Đã hoàn tất onboarding; thiết bị hỗ trợ phương thức khóa',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Thêm thiết bị mới → xác thực từ thiết bị cũ', to: 'A1' },
            { kind: 'Thay thế', text: 'Quên khóa → dùng cụm khôi phục', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn phương thức khóa ứng dụng.',
          fields: [
            {
              key: 'f0',
              label: 'Khóa ứng dụng',
              required: true,
              hint: 'Sinh trắc/PIN/passkey; bật mặc định khi có dữ liệu nhạy cảm',
            },
            {
              key: 'f1',
              label: 'Phương thức xác thực',
              required: true,
              hint: 'Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+)',
            },
            {
              key: 'f2',
              label: 'Thiết bị tin cậy',
              hint: 'Danh sách thiết bị; có thể thêm thiết bị dự phòng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xác thực lại để xác nhận.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Thêm hoặc gỡ thiết bị.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu; ghi lịch sử bảo mật cục bộ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Thêm thiết bị mới → xác thực từ thiết bị cũ.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Quên khóa → dùng cụm khôi phục.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Khóa bật',
            'Kết quả',
            'Cài đặt khóa và danh sách thiết bị.',
            '—',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Onboarding & thiết lập hồ sơ ban đầu', screen: 'UC-AUT-01_s1' },
            { label: 'Tạo, lưu và kiểm tra cụm khôi phục', screen: 'UC-SEC-02_s1' },
            {
              label: 'Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)',
              screen: 'UC-AUT-04_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-SEC-02',
      title: 'Tạo, lưu và kiểm tra cụm khôi phục',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Khôi phục.',
          notes: ['Trước khi bắt đầu: Đã thiết lập khóa'],
          fields: [
            {
              key: 'f0',
              label: 'Cụm khôi phục',
              required: true,
              hint: 'Hiển thị một lần; bạn tự lưu; mất cả thiết bị và cụm thì không khôi phục được (AD-6)',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Thêm thiết bị dự phòng thay cho cụm khôi phục', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Bạn bỏ qua → hiển thị cảnh báo mất dữ liệu nếu mất thiết bị',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Mất cả thiết bị và cụm khôi phục → không thể khôi phục dữ liệu (theo…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống hiển thị cụm khôi phục một lần.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Bạn xác nhận đã lưu an toàn.',
          fields: [
            {
              key: 'f0',
              label: 'Thiết bị tin cậy',
              hint: 'Danh sách thiết bị; có thể thêm thiết bị dự phòng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống kiểm tra bằng cách yêu cầu nhập lại một phần.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Nhắc thêm thiết bị dự phòng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Thêm thiết bị dự phòng thay cho cụm khôi phục.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Bạn bỏ qua → hiển thị cảnh báo mất dữ liệu nếu mất thiết bị.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Mất cả thiết bị và cụm khôi phục → không thể khôi phục dữ liệu (theo thiết kế riêng tư).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Cụm khôi phục đã ghi',
            'Kết quả',
            'Trạng thái khôi phục (Chưa lưu/Đã ghi/Đã kiểm tra).',
            'Chưa lưu Đã ghi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Thiết lập khóa ứng dụng, khóa truy cập và thiết bị', screen: 'UC-SEC-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SEC-03',
      title: 'Quản lý quyền riêng tư và đồng ý',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Quyền riêng tư.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Rút đồng ý → dừng gửi ngay; dữ liệu đã gửi không thể thu hồi theo…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Tự động chụp (Hình 20) xung đột nguyên tắc riêng tư → xem Gap',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem trạng thái từng quyền đồng ý.',
          fields: [{ key: 'f0', label: 'Cài đặt Radar', required: true, hint: 'Đồng bộ với đồng ý Radar' }],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Bật/tắt và đọc mô tả hệ quả.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xác nhận thay đổi.',
          fields: [
            {
              key: 'f0',
              label: 'Cho phép chia sẻ cho chuyên viên',
              required: true,
              hint: 'Bật/tắt chung; mỗi lần chia sẻ vẫn cần xác nhận',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu; ghi lịch sử đồng ý.',
          fields: [
            {
              key: 'f0',
              label: 'Gửi báo cáo ẩn danh để cải thiện',
              required: true,
              hint: 'Mặc định tắt; nội dung dữ liệu chưa được mô tả trong báo cáo (đã chốt, xem DEC-25)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Rút đồng ý → dừng gửi ngay; dữ liệu đã gửi không thể thu hồi theo thiết kế ẩn danh (đã chốt, xem DEC-30).',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Tự động chụp (Hình 20) xung đột nguyên tắc riêng tư → xem Gap.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Cài đặt lưu', 'Kết quả', 'Cài đặt đồng ý và lịch sử.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký, đăng nhập & quản lý phiên theo role', screen: 'UC-AUT-02_s1' },
            {
              label: 'Cấu hình quyền tham gia Wage Radar (đồng ý riêng, chọn trường, rút đồng ý)',
              screen: 'UC-RAD-01_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-SEC-04',
      title: 'Xuất toàn bộ dữ liệu và xóa dữ liệu',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn Xuất hoặc Xóa dữ liệu.',
          fields: [
            { key: 'f0', label: 'Phạm vi xuất dữ liệu', required: true, hint: 'Toàn bộ / Theo module' },
            {
              key: 'f1',
              label: 'Xác nhận xóa dữ liệu',
              required: true,
              hint: 'Xóa cục bộ ngay; bản ở Z2 xóa theo chính sách lưu',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Hủy trước khi xác nhận → không đổi gì', to: 'A1' },
            { kind: 'Thay thế', text: 'Xóa tài khoản máy chủ nhưng giữ dữ liệu cục bộ', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Xung đột với chuỗi băm bất biến → chỉ xóa nội dung, giữ mã băm (đã…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn phạm vi.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xác thực lại.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xác nhận hệ quả; thực hiện.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Thông báo kết quả; xóa cục bộ gắn dấu tombstone.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Hủy trước khi xác nhận → không đổi gì.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Xóa tài khoản máy chủ nhưng giữ dữ liệu cục bộ.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Xung đột với chuỗi băm bất biến → chỉ xóa nội dung, giữ mã băm (đã chốt, xem DEC-26).',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Dữ liệu xuất/xóa',
            'Kết quả',
            'Tệp xuất hoặc xác nhận đã xóa.',
            '—',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Thiết lập khóa ứng dụng, khóa truy cập và thiết bị', screen: 'UC-SEC-01_s1' },
            { label: 'Đính chính chứng cứ (bản ghi bổ sung, không sửa bản cũ)', screen: 'UC-EVI-04_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-ERR-01',
      title: 'Dựng lại quyền lợi (Rights Reconstruction)',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Dựng lại quyền lợi.',
          notes: ['Trước khi bắt đầu: Có kết quả đối chiếu'],
          fields: [
            {
              key: 'f0',
              label: 'Đơn vị quyền lợi mô phỏng (CU)',
              hint: 'Chỉ là đơn vị mô phỏng trong minh họa; không quy đổi tiền khi chưa xác định',
            },
            {
              key: 'f1',
              label: 'Cận dưới khoảng quyền lợi',
              hint: 'Theo giả thuyết và miền đã mô hình hóa; không phải khoảng tin cậy xác suất',
            },
            { key: 'f2', label: 'Cận trên khoảng quyền lợi', hint: '≥ cận dưới' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không có nghiệm → nêu ràng buộc mâu thuẫn', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
            { kind: 'Lỗi', text: "Hết thời gian giải → 'chưa xác định'", to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống dựng đồ thị.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Sinh và kiểm tra giả thuyết.',
          fields: [
            {
              key: 'f0',
              label: 'Mã giả thuyết',
              required: true,
              hint: 'Chọn từ danh mục giả thuyết đã kiểm duyệt',
            },
            {
              key: 'f1',
              label: 'Trạng thái giả thuyết',
              required: true,
              hint: 'Khả thi / Bị loại / Chưa đủ dữ liệu',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị khoảng và bảng giả thuyết.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hiển thị điều thu hẹp khoảng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Không có nghiệm → nêu ràng buộc mâu thuẫn.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Hết thời gian giải → 'chưa xác định'.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kết quả lưu',
            'Kết quả',
            'Khoảng quyền lợi.',
            'Khả thi/Bị loại',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đối chiếu bốn nguồn theo kỳ lương', screen: 'UC-PAY-02_s1' },
            {
              label: 'Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau',
              screen: 'UC-ERR-02_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-ERR-02',
      title: 'Active Evidence – gợi ý bằng chứng tiếp theo và so sánh trước/sau',
      steps: {
        s1: {
          id: 's1',
          question: 'Xem đề xuất bằng chứng tiếp theo.',
          notes: ['Trước khi bắt đầu: Có kết quả ERR'],
          fields: [
            {
              key: 'f0',
              label: 'Câu hỏi/bằng chứng đề xuất',
              required: true,
              hint: 'Phải có lý do, dữ liệu cần bổ sung, kịch bản có thể loại trừ và lựa chọn bỏ qua',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không còn câu hỏi an toàn → dừng', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn Làm hoặc Bỏ qua cho từng đề xuất.',
          fields: [
            {
              key: 'f0',
              label: 'Mức hữu ích',
              required: true,
              hint: 'Cao / Vừa / Thấp (xếp hạng theo mức thu hẹp khoảng, không dùng điểm tổng)',
            },
            { key: 'f1', label: 'Mức nỗ lực', required: true, hint: 'Thấp / Vừa / Cao' },
            { key: 'f2', label: 'Quyết định của người dùng', required: true, hint: 'Làm / Bỏ qua' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Thu thập bằng chứng/.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống tái tính khoảng quyền lợi.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hiển thị so sánh trước/sau.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Không còn câu hỏi an toàn → dừng.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Khoảng cập nhật', 'Kết quả', 'Trước/sau.', 'Làm/Bỏ qua', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Dựng lại quyền lợi (Rights Reconstruction)', screen: 'UC-ERR-01_s1' },
            { label: 'Đính kèm bằng chứng cho sự kiện giờ làm', screen: 'UC-LOG-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-RCN-01',
      title: 'Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn mục tiêu.',
          notes: ['Trước khi bắt đầu: Có bối cảnh và quy tắc'],
          fields: [
            {
              key: 'f0',
              label: 'Mục tiêu chuyển tiếp',
              required: true,
              hint: 'Chuyển việc / Kết thúc hợp đồng / Gia hạn / Trở về',
            },
            { key: 'f1', label: 'Ngày mục tiêu', hint: 'Trong chân trời; ví dụ 20' },
            { key: 'f2', label: 'Chân trời tính (ngày)', required: true, hint: '> 0; hữu hạn' },
            {
              key: 'f3',
              label: 'Ngày thông báo (mốc 0)',
              required: true,
              hint: 'Mốc tham chiếu của các khoảng thời hạn',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Thiếu nhóm áp dụng → Chưa rõ', to: 'A1' },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Nhập mốc.',
          fields: [
            { key: 'f0', label: 'Hạn cuối', hint: 'Trong chân trời; ví dụ 30' },
            {
              key: 'f1',
              label: 'Ngày giấy phép có thể làm',
              hint: 'Danh sách ngày (ví dụ 12, 18, 24); chưa rõ nguồn (đã chốt, xem DEC-39)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống kiểm tra.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị trục thời gian và nhãn.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu kịch bản.',
          fields: [
            {
              key: 'f0',
              label: 'Nhóm áp dụng (A/B)',
              hint: "Nếu chưa biết nhóm trả 'Chưa rõ'; không giả định",
            },
            {
              key: 'f1',
              label: 'Trạng thái kết quả',
              required: true,
              hint: 'Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Thiếu nhóm áp dụng → Chưa rõ.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kế hoạch lưu',
            'Kết quả',
            'Kịch bản.',
            'Vững / Có điều kiện / Bị loại / Không khả thi / Chưa xác định',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Quản lý bối cảnh việc làm theo thời gian', screen: 'UC-AUT-03_s1' },
            { label: 'Xem lịch thử, phản ví dụ và việc cần làm', screen: 'UC-RCN-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-RCN-02',
      title: 'Xem lịch thử, phản ví dụ và việc cần làm',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở kết quả.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái kết quả',
              required: true,
              hint: 'Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác…',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Chưa có kết quả → hướng dẫn lập kế hoạch', to: 'A1' },
            { kind: 'Thay thế', text: 'Bạn đặt nhắc hạn → tạo thông báo cục bộ', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem trạng thái theo ngày.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem phản ví dụ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Đặt nhắc hạn.',
          fields: [
            { key: 'f0', label: 'Phản ví dụ', hint: 'Nêu ràng buộc xung đột; không kết luận pháp lý' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Gửi chuyên viên.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Chưa có kết quả → hướng dẫn lập kế hoạch.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Bạn đặt nhắc hạn → tạo thông báo cục bộ.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Nhắc hạn', 'Kết quả', 'Danh sách việc.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)',
              screen: 'UC-RCN-01_s1',
            },
            { label: 'Nhận & xử lý thông báo, cảnh báo có lý do', screen: 'UC-DSH-02_s1' },
          ],
        },
      },
    },
  ],
  specialist: [
    {
      code: 'UC-AUT-02',
      title: 'Đăng ký, đăng nhập & quản lý phiên theo role',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn chọn đăng ký/đăng nhập; chọn passkey hoặc khóa bảo mật.',
          notes: [
            'Trước khi bắt đầu: Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp',
          ],
          fields: [
            {
              key: 'f0',
              label: 'Mã tổ chức của tài khoản',
              hint: 'Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Bạn không có email ổn định → dùng phương án khôi phục không phụ…',
              to: 'A1',
            },
            { kind: 'Thay thế', text: 'Người thân đăng nhập bằng tài khoản Bạn qua lời mời', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
            {
              kind: 'Lỗi',
              text: 'Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ…',
              to: 'E3',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống xác thực theo OIDC (mã ủy quyền + PKCE), gán role và phạm vi.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Với Specialist/Admin: yêu cầu MFA chống phishing, thiết lập phiên ngắn.',
          fields: [
            {
              key: 'f0',
              label: 'Tên hiển thị',
              required: true,
              hint: '1–100 ký tự; không bắt buộc là tên thật',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống mở workspace theo role (User/Specialist/Admin) trên Web hoặc App.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Thao tác nhạy cảm (chia sẻ, xuất, phát hành, quản trị) yêu cầu xác thực lại.',
          fields: [
            {
              key: 'f0',
              label: 'Phương thức xác thực',
              required: true,
              hint: 'Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Bạn không có email ổn định → dùng phương án khôi phục không phụ thuộc email (đã chốt, xem DEC-02).',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Người thân đăng nhập bằng tài khoản Bạn qua lời mời.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E3: {
          id: 'E3',
          notes: [
            'Lỗi cần xử lý',
            'Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro.',
            'Cách xử lý · E3',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Phiên hợp lệ theo role; mọi truy cập đặc quyền được ghi nhật ký',
            'Kết quả',
            'Phiên đăng nhập; token theo role.',
            'Chưa xác thực Đã xác thực Hết hạn',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký tổ chức và xác minh chuyên viên', screen: 'UC-ADM-03_s1' },
            {
              label: 'Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái',
              screen: 'UC-AUT-05_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-AUT-04',
      title: 'Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)',
      steps: {
        s1: {
          id: 's1',
          question: 'Người dùng mở Cài đặt tài khoản.',
          notes: ['Trước khi bắt đầu: Đã có hồ sơ cục bộ hoặc đã đăng nhập'],
          fields: [
            {
              key: 'f0',
              label: 'Tên hiển thị',
              required: true,
              hint: '1–100 ký tự; không bắt buộc là tên thật',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ',
              to: 'A2',
            },
            { kind: 'Lỗi', text: 'Kênh Email chọn khi chưa có tài khoản → chặn và giải thích', to: 'E1' },
            { kind: 'Lỗi', text: 'Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường', to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống hiển thị giá trị hiện tại của từng trường.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Người dùng sửa một hoặc nhiều trường.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống kiểm tra giá trị theo danh mục (Language Pack, múi giờ).',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu cục bộ; nếu đổi múi giờ thì đánh dấu stale các kết quả phụ thuộc kỳ/ca.',
          fields: [
            {
              key: 'f0',
              label: 'Múi giờ',
              required: true,
              hint: 'Thuộc danh mục múi giờ IANA; ảnh hưởng ca qua nửa đêm và kỳ lương; mặc định theo thiết bị',
            },
            {
              key: 'f1',
              label: 'Kênh nhận thông báo',
              hint: 'Trong ứng dụng / Đẩy / Email; Email chỉ khả dụng khi có tài khoản; mặc định Trong ứng dụng; nội dung thông…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Tiếp tục', to: 's6' },
          ],
        },
        s6: {
          id: 's6',
          question: 'Giao diện đổi ngôn ngữ ngay.',
          fields: [
            {
              key: 'f0',
              label: 'Ngôn ngữ giao diện',
              required: true,
              hint: 'Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack)',
            },
            {
              key: 'f1',
              label: 'Ngôn ngữ nơi làm việc',
              hint: 'Mã BCP-47 thuộc Language Pack; dùng soạn bản nháp song ngữ; bạn được bỏ qua',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's5' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị nhãn bản dịch chưa được chuyên gia xác nhận.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's6' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's6' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Kênh Email chọn khi chưa có tài khoản → chặn và giải thích.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Cài đặt mới có hiệu lực; kết quả phụ thuộc múi giờ được đánh dấu stale',
            'Kết quả',
            'Hồ sơ cài đặt tài khoản đã cập nhật.',
            'Đã lưu Có hiệu lực',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Nhận & xử lý thông báo, cảnh báo có lý do', screen: 'UC-DSH-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AUT-05',
      title: 'Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái',
      steps: {
        s1: {
          id: 's1',
          question: 'Chuyên viên mở màn hình Xác minh tư cách.',
          notes: ['Trước khi bắt đầu: Đã đăng ký tài khoản'],
          fields: [
            {
              key: 'f0',
              label: 'Tư cách hành nghề/chứng nhận chuyên viên',
              hint: 'Bắt buộc với Legal Expert; file PDF/ảnh',
              type: 'file',
            },
            {
              key: 'f1',
              label: 'Trạng thái xác minh tư cách chuyên viên',
              required: true,
              hint: 'Chưa nộp / Chờ xác minh / Cần bổ sung / Đã xác minh / Từ chối / Hết hạn; chỉ Admin được chuyển sang Đã xác…',
            },
            {
              key: 'f2',
              label: 'Ghi chú xác minh',
              hint: 'Bắt buộc khi trạng thái là Cần bổ sung hoặc Từ chối; tối đa 500 ký tự; không chứa dữ liệu hồ sơ ca',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Admin yêu cầu bổ sung → trạng thái Cần bổ sung; chuyên viên nộp lại',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Hồ sơ hết hạn → trạng thái Hết hạn; chặn nhận ca mới, ca đang mở giữ…',
              to: 'A2',
            },
            { kind: 'Lỗi', text: 'Tổ chức chưa được xác minh → hồ sơ chờ xử lý tổ chức trước', to: 'E1' },
            { kind: 'Lỗi', text: 'Tài liệu không đọc được → yêu cầu tải lại', to: 'E2' },
            { kind: 'Lỗi', text: 'Bị từ chối → hiển thị ghi chú và không cấp quyền', to: 'E3' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn tổ chức hoặc đề nghị đăng ký tổ chức mới.',
          fields: [
            {
              key: 'f0',
              label: 'Tổ chức đề nghị liên kết',
              required: true,
              hint: 'Phải trỏ tới tổ chức đã đăng ký (F-ADM-003) hoặc kèm yêu cầu đăng ký tổ chức mới',
            },
            { key: 'f1', label: 'Tên tổ chức', required: true, hint: 'Duy nhất trong danh mục tổ chức' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Tải chứng nhận tư cách và chọn nhóm quyền đề nghị.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gửi hồ sơ; trạng thái chuyển Chờ xác minh.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Admin xử lý ở; hệ thống thông báo kết quả.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Tiếp tục', to: 's6' },
          ],
        },
        s6: {
          id: 's6',
          question: 'Khi Đã xác minh, chuyên viên được truy cập Support Workspace theo nhóm quyền được gán.',
          fields: [
            {
              key: 'f0',
              label: 'Role được gán',
              required: true,
              hint: 'Tập role ở Sheet 01; không tự đăng ký quyền chuyên viên/quản trị',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's5' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Admin yêu cầu bổ sung → trạng thái Cần bổ sung; chuyên viên nộp lại.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's6' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Hồ sơ hết hạn → trạng thái Hết hạn; chặn nhận ca mới, ca đang mở giữ chế độ chỉ đọc đến khi gia hạn.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's6' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Tổ chức chưa được xác minh → hồ sơ chờ xử lý tổ chức trước.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Tài liệu không đọc được → yêu cầu tải lại.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        E3: {
          id: 'E3',
          notes: [
            'Lỗi cần xử lý',
            'Bị từ chối → hiển thị ghi chú và không cấp quyền.',
            'Cách xử lý · E3',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Hồ sơ xác minh được ghi nhận; trạng thái cập nhật',
            'Kết quả',
            'Trạng thái xác minh tư cách chuyên viên.',
            'Chưa nộp Chờ xác minh Cần bổ sung / Đã xác minh / Từ chối Hết hạn',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký, đăng nhập & quản lý phiên theo role', screen: 'UC-AUT-02_s1' },
            { label: 'Đăng ký tổ chức và xác minh chuyên viên', screen: 'UC-ADM-03_s1' },
            { label: 'Tiếp nhận ca và phân loại hàng đợi', screen: 'UC-SUP-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-DSH-02',
      title: 'Nhận & xử lý thông báo, cảnh báo có lý do',
      steps: {
        s1: {
          id: 's1',
          question: 'Một sự kiện nghiệp vụ xảy ra.',
          notes: [
            'Trước khi bắt đầu: Sự kiện kích hoạt thuộc phạm vi quyền của người nhận',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng',
              to: 'A1',
            },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống tạo thông báo với nội dung trung tính và lý do.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Dịch vụ thông báo gửi tới thiết bị/Web của đúng role.',
          fields: [
            {
              key: 'f0',
              label: 'Loại thông báo',
              required: true,
              hint: 'Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống',
            },
            {
              key: 'f1',
              label: 'Trạng thái thông báo',
              required: true,
              hint: 'Mới / Đã đọc / Đã xử lý / Đã bỏ qua',
            },
            {
              key: 'f2',
              label: 'Lý do hiển thị',
              required: true,
              hint: 'Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Người nhận mở thông báo, hệ thống điều hướng tới màn hình xử lý.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Người nhận đánh dấu đã xử lý hoặc bỏ qua.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Thông báo được ghi nhận trạng thái',
            'Kết quả',
            'Thông báo, huy hiệu.',
            'Mới Đã đọc Đã xử lý / Đã bỏ qua',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Theo dõi ca và trả lời yêu cầu bổ sung/giải thích', screen: 'UC-SUP-02_s1' },
            {
              label: 'Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu',
              screen: 'UC-DSH-03_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-DSH-03',
      title: 'Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu',
      steps: {
        s1: {
          id: 's1',
          question: 'Hệ thống theo dõi kết nối và hàng đợi.',
          notes: ['Trước khi bắt đầu: Ứng dụng đang chạy'],
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện…',
              to: 'A1',
            },
            {
              kind: 'Lỗi',
              text: 'Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hiển thị dải trạng thái ở đầu màn hình.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái kết nối',
              required: true,
              hint: 'Trực tuyến / Ngoại tuyến / Hạn chế; do ứng dụng xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Người dùng mở chi tiết để xem thao tác chờ và lý do của nhãn trạng thái.',
          fields: [
            { key: 'f0', label: 'Số thao tác chờ đồng bộ', required: true, hint: 'Số nguyên ≥ 0' },
            {
              key: 'f1',
              label: 'Nhãn trạng thái dữ liệu',
              required: true,
              hint: 'Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Khi có mạng lại, hệ thống đồng bộ theo thứ tự và cập nhật nhãn.',
          fields: [
            {
              key: 'f0',
              label: 'Thời điểm đồng bộ gần nhất',
              hint: 'ISO 8601 UTC; để trống nếu chưa từng đồng bộ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện trạng thái cục bộ.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's4' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's4' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's4' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Trạng thái hiển thị đúng; không đổi dữ liệu nghiệp vụ',
            'Kết quả',
            'Dải trạng thái và chi tiết hàng chờ.',
            'Trực tuyến / Ngoại tuyến / Hạn chế',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Nhận & xử lý thông báo, cảnh báo có lý do', screen: 'UC-DSH-02_s1' },
            {
              label: 'Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)',
              screen: 'UC-SHR-01_s1',
            },
            { label: 'Theo dõi ca và trả lời yêu cầu bổ sung/giải thích', screen: 'UC-SUP-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-GRD-01',
      title: "Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')",
      steps: {
        s1: {
          id: 's1',
          question: "Chọn 'Vì sao?'.",
          notes: [
            'Trước khi bắt đầu: Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc',
          ],
          fields: [
            { key: 'f0', label: 'Mã nhận định', required: true, hint: 'Duy nhất' },
            {
              key: 'f1',
              label: 'Trạng thái nhận định',
              required: true,
              hint: 'Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale',
            },
            {
              key: 'f2',
              label: 'Tham chiếu chứng cứ',
              required: true,
              hint: 'Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không tái lập được → hiển thị mức kiểm chứng từng phần', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống hiển thị nguồn, quy tắc, phép tính, dữ liệu thiếu và giới hạn.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Cho phép mở từng căn cứ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị mức kiểm chứng đã đạt.',
          fields: [
            {
              key: 'f0',
              label: 'Quy tắc và phiên bản được dẫn',
              hint: 'Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi',
            },
            {
              key: 'f1',
              label: 'Mã băm dấu vết phép tính',
              required: true,
              hint: 'Chạy lại từ snapshot phải ra cùng mã băm',
            },
            {
              key: 'f2',
              label: 'Dữ liệu thiếu và giới hạn',
              required: true,
              hint: 'Bắt buộc nêu trong câu hiển thị',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Có thể đưa vào Case Pack.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Không tái lập được → hiển thị mức kiểm chứng từng phần.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Không đổi dữ liệu',
            'Kết quả',
            'Gói căn cứ: nguồn, quy tắc, phép tính, dữ liệu thiếu, giới hạn, mức kiểm chứng.',
            'Đạt / Từ chối / Chưa đủ dữ liệu / Stale',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói', screen: 'UC-SUP-08_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SHR-01',
      title: 'Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)',
      steps: {
        s1: {
          id: 's1',
          question: "Chọn 'Chọn gói chia sẻ'.",
          notes: ['Trước khi bắt đầu: Có Case Pack; tổ chức đã xác minh'],
          fields: [
            { key: 'f0', label: 'Mã grant', required: true, hint: 'Duy nhất' },
            {
              key: 'f1',
              label: 'Mục đích chia sẻ',
              required: true,
              hint: 'Bắt buộc; hiển thị cho người nhận',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Rủi ro cao → đối chiếu mã khóa người nhận qua kênh khác', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Bạn chọn thời hạn khác mặc định → hệ thống cảnh báo nếu vượt mức tối…',
              to: 'A2',
            },
            {
              kind: 'Thay thế',
              text: 'Gửi lại cho người nhận khác → tạo grant mới, không dùng lại grant cũ',
              to: 'A3',
            },
            { kind: 'Lỗi', text: 'Khóa người nhận bị đổi bất ngờ → chặn gửi', to: 'E1' },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E2',
            },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E3',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn người nhận và phạm vi.',
          fields: [
            {
              key: 'f0',
              label: 'Người nhận (chuyên viên/tổ chức/người thân)',
              required: true,
              hint: 'Phải thuộc tổ chức đã xác minh hoặc người thân được mời; khóa công khai đã xác minh',
            },
            {
              key: 'f1',
              label: 'Hạn truy cập',
              required: true,
              hint: 'Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi bạn đồng ý',
            },
            {
              key: 'f2',
              label: 'Phạm vi chia sẻ (danh sách trường)',
              required: true,
              hint: 'Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem trước bản đã che.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Đối chiếu mã khóa người nhận.',
          fields: [
            {
              key: 'f0',
              label: 'Mã so khớp khóa người nhận',
              required: true,
              hint: 'Hiển thị để đối chiếu qua kênh khác; chặn thay đổi khóa bất ngờ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Xác nhận → mã hóa và gửi.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái grant',
              required: true,
              hint: 'Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Rủi ro cao → đối chiếu mã khóa người nhận qua kênh khác.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Bạn chọn thời hạn khác mặc định → hệ thống cảnh báo nếu vượt mức tối đa.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A3: {
          id: 'A3',
          notes: [
            'Trường hợp thay thế',
            'Gửi lại cho người nhận khác → tạo grant mới, không dùng lại grant cũ.',
            'Luồng thay thế · A3',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Khóa người nhận bị đổi bất ngờ → chặn gửi.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E3: {
          id: 'E3',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E3',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Grant hiệu lực; người nhận thấy ca',
            'Kết quả',
            'Grant (phạm vi, hạn); bản mã gửi qua Cổng đồng ý; mục nhật ký Cổng.',
            'Đang chia sẻ',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tiếp nhận ca và phân loại hàng đợi', screen: 'UC-SUP-03_s1' },
            { label: 'Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra', screen: 'UC-SHR-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SHR-02',
      title: 'Gia hạn/thu hồi grant và xem nhật ký Cổng gửi ra',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Bảo mật và chia sẻ.',
          notes: [
            'Trước khi bắt đầu: Có ít nhất một grant đang hoạt động hoặc đã hết hạn',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Gia hạn cần bạn đồng ý lại và xem lại phạm vi', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Thu hồi hàng loạt → thu hồi tất cả grant của một người nhận',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Thu hồi khi mất mạng → hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem nhật ký.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái grant',
              required: true,
              hint: 'Đang chia sẻ / Hết hạn / Đã thu hồi / Bạn đã hủy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Chọn grant → Thu hồi hoặc Gia hạn.',
          fields: [
            { key: 'f0', label: 'Kết quả gửi', required: true, hint: 'Đã gửi / Đã thu hồi / Bạn đã hủy' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Máy chủ cập nhật.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi nhật ký.',
          fields: [
            {
              key: 'f0',
              label: 'Hạn truy cập',
              required: true,
              hint: 'Trong tương lai; mặc định 14 ngày (đã chốt, xem DEC-15); chỉ gia hạn khi bạn đồng ý',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Gia hạn cần bạn đồng ý lại và xem lại phạm vi.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Thu hồi hàng loạt → thu hồi tất cả grant của một người nhận.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Thu hồi khi mất mạng → hàng đợi, hiển thị "chờ đồng bộ"; chưa coi là đã thu hồi cho đến khi máy chủ xác nhận.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Grant cập nhật',
            'Kết quả',
            'Grant cập nhật; nhật ký Cổng gửi ra.',
            'Đang chia sẻ Hết hạn / Đã thu hồi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)',
              screen: 'UC-SHR-01_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-LEG-01',
      title: 'Tra cứu quy định áp dụng theo ngữ cảnh và thời điểm',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn nhập câu hỏi (ví dụ khấu trừ ký túc xá).',
          notes: ['Trước khi bắt đầu: Đã có bối cảnh; Law Pack của phạm vi (nếu có)'],
          fields: [
            {
              key: 'f0',
              label: 'Thời điểm phát sinh sự kiện',
              hint: 'Dùng để chọn phiên bản quy tắc theo hai trục thời gian',
            },
            {
              key: 'f1',
              label: 'Nhãn pháp lý',
              required: true,
              hint: 'Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ',
            },
            {
              key: 'f2',
              label: 'Nguyên văn và nguồn chính thức',
              required: true,
              hint: 'Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: "Thiếu dữ liệu loại hợp đồng → nhãn 'Chưa rõ', nêu dữ liệu cần bổ sung",
              to: 'A1',
            },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống xác định phạm vi và phiên bản quy tắc hiệu lực theo thời điểm.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Trả kết quả theo quy tắc kèm nhãn, nguồn và điều kiện.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị thứ tự ưu tiên và dòng thời gian hai chiều.',
          fields: [
            {
              key: 'f0',
              label: 'Thứ tự ưu tiên áp dụng',
              required: true,
              hint: 'Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi mỗi lần tra cứu vào nhật ký bằng chứng; có thể hỏi tiếp Rights Agent.',
          fields: [
            {
              key: 'f0',
              label: 'Câu hỏi tra cứu',
              required: true,
              hint: 'Văn bản tự do; không gửi ra ngoài thiết bị',
            },
            {
              key: 'f1',
              label: 'Phiên bản Law Pack đã cài',
              required: true,
              hint: 'Chỉ cài gói có chữ ký hợp lệ, không lùi phiên bản',
            },
            {
              key: 'f2',
              label: 'Trạng thái phạm vi gói',
              required: true,
              hint: 'Đã có dữ liệu và quy tắc được duyệt / Có dữ liệu nhưng thiếu duyệt / Chưa có dữ liệu',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            "Thiếu dữ liệu loại hợp đồng → nhãn 'Chưa rõ', nêu dữ liệu cần bổ sung.",
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kết quả tra cứu được ghi nhật ký',
            'Kết quả',
            'Danh sách kết quả theo quy tắc.',
            'Phù hợp / Cần hỏi lại / Cần rà soát / Chưa có quy tắc / Chưa rõ',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: "Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')", screen: 'UC-GRD-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-01',
      title: 'Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn mở Hỗ trợ và chọn "Tạo yêu cầu".',
          notes: ['Trước khi bắt đầu: Bạn có Case Pack hoặc grant còn hạn; tổ chức nhận đã xác minh'],
          fields: [{ key: 'f0', label: 'Mã ca', required: true, hint: 'Dạng #nnnn, duy nhất' }],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Gửi từ Rights Agent ("Chuyển cho chuyên viên") → mô tả được điền sẵn,…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Chưa có gói chia sẻ → bạn chỉ gửi mô tả, ca ghi "chưa có hồ sơ đính…',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Nhập mô tả vấn đề bằng ngôn ngữ của mình.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Chọn hoặc tạo gói chia sẻ và xem trước bản đã che.',
          fields: [{ key: 'f0', label: 'Mã grant', required: true, hint: 'Duy nhất' }],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xác nhận gửi; hệ thống mã hóa và gửi qua Cổng đồng ý.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hệ thống tạo ca ở trạng thái Mới, vào hàng đợi và thông báo cho bạn mã ca.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Gửi từ Rights Agent ("Chuyển cho chuyên viên") → mô tả được điền sẵn, bạn xác nhận.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Chưa có gói chia sẻ → bạn chỉ gửi mô tả, ca ghi "chưa có hồ sơ đính kèm".',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Ca mới trong hàng đợi',
            'Kết quả',
            'Ca hỗ trợ (mã ca) ở trạng thái Mới; grant gắn với ca.',
            'Mới',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Chia sẻ Case Pack cho chuyên viên/tổ chức qua Cổng đồng ý (E2EE)',
              screen: 'UC-SHR-01_s1',
            },
            { label: 'Tiếp nhận ca và phân loại hàng đợi', screen: 'UC-SUP-03_s1' },
            {
              label: 'Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ',
              screen: 'UC-SUP-14_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-02',
      title: 'Theo dõi ca và trả lời yêu cầu bổ sung/giải thích',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn nhận thông báo có phản hồi trên ca.',
          notes: ['Trước khi bắt đầu: Ca đang mở; bạn nhận được yêu cầu bổ sung hoặc giải thích'],
          fields: [
            {
              key: 'f0',
              label: 'Nội dung phản hồi/yêu cầu bổ sung',
              required: true,
              hint: 'Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ…',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Bạn thu hồi grant → ca chuyển chỉ đọc metadata, chuyên viên không…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Bạn không trả lời → ca giữ Chờ người dùng; nhắc theo quy tắc (đã…',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Mở ca và đọc yêu cầu/giải thích của chuyên viên.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question:
            'Trả lời bằng văn bản hoặc chọn thêm mục chứng cứ để chia sẻ (qua grant hiện có hoặc grant mới).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gửi phản hồi; hệ thống đổi trạng thái ca sang Đã phản hồi.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hệ thống thông báo chuyên viên phụ trách.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Bạn thu hồi grant → ca chuyển chỉ đọc metadata, chuyên viên không còn xem được nội dung.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Bạn không trả lời → ca giữ Chờ người dùng; nhắc theo quy tắc (đã chốt, xem DEC-31).',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Phản hồi ghi nhận',
            'Kết quả',
            'Tin nhắn/tài liệu phản hồi; trạng thái ca cập nhật.',
            'Chờ người dùng Đã phản hồi',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ', screen: 'UC-SUP-01_s1' },
            { label: 'Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng', screen: 'UC-SUP-07_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-03',
      title: 'Tiếp nhận ca và phân loại hàng đợi',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Hàng đợi ca, hệ thống chỉ hiển thị ca trong tổ chức và quyền của người dùng.',
          notes: [
            'Trước khi bắt đầu: Chuyên viên/quản lý đã đăng nhập, xác minh nhiều lớp, thuộc tổ chức đã xác minh; ca có grant hợp lệ',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Ca cần tư cách hành nghề → chuyển', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Ca đã có người nhận → hiển thị người đang phụ trách, không cho nhận…',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Lọc/sắp xếp theo trạng thái, ưu tiên, thời hạn grant.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Chọn một ca để xem tóm tắt (metadata, loại vấn đề, hạn grant).',
          fields: [
            { key: 'f0', label: 'Mã ca', required: true, hint: 'Dạng #nnnn, duy nhất' },
            {
              key: 'f1',
              label: 'Chuyên viên phụ trách',
              required: true,
              hint: 'Thuộc cùng tổ chức, đã xác minh',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Bấm "Nhận ca" (hoặc quản lý giám sát chỉ xem).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ca chuyển sang Đang xem; ghi nhật ký tiếp nhận.',
          fields: [
            {
              key: 'f0',
              label: 'Quyền đọc đến',
              required: true,
              hint: 'Bằng hạn grant; hết hạn thì chỉ còn metadata',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Ca cần tư cách hành nghề → chuyển .', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Ca đã có người nhận → hiển thị người đang phụ trách, không cho nhận trùng.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Ca gán cho chuyên viên',
            'Kết quả',
            'Ca được tiếp nhận, gán người phụ trách.',
            'Mới Đang xem',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ', screen: 'UC-SUP-01_s1' },
            { label: 'Phân công, đặt ưu tiên và chuyển ca', screen: 'UC-SUP-04_s1' },
            { label: 'Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm', screen: 'UC-SUP-05_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-04',
      title: 'Phân công, đặt ưu tiên và chuyển ca',
      steps: {
        s1: {
          id: 's1',
          question: 'Quản lý chọn ca trong hàng đợi.',
          notes: ['Trước khi bắt đầu: Quản lý ca có quyền trong tổ chức; ca đang mở'],
          fields: [
            {
              key: 'f0',
              label: 'Chuyên viên phụ trách',
              required: true,
              hint: 'Thuộc cùng tổ chức, đã xác minh',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Chuyển sang tổ chức khác → cần grant mới của user, ca hiện tại chuyển…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Người nhận mới không có quyền với phạm vi grant → chặn và báo lý do',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn người xử lý trong tổ chức (đang hoạt động, đủ tư cách).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Đặt mức ưu tiên và ghi chú.',
          fields: [
            { key: 'f0', label: 'Mức ưu tiên', hint: 'Cao / Trung bình / Thấp (đã chốt, xem DEC-38)' },
            {
              key: 'f1',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Lưu; hệ thống kiểm tra grant còn hiệu lực với người nhận mới.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Thông báo người nhận và ghi nhật ký phân công.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Chuyển sang tổ chức khác → cần grant mới của user, ca hiện tại chuyển chỉ đọc.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Người nhận mới không có quyền với phạm vi grant → chặn và báo lý do.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Ca được phân công',
            'Kết quả',
            'Ca được phân công; lịch sử chuyển ca.',
            'Đang xem Đang xử lý',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tiếp nhận ca và phân loại hàng đợi', screen: 'UC-SUP-03_s1' },
            { label: 'Chuyển ca cho chuyên gia pháp lý và nhận ý kiến', screen: 'UC-SUP-11_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-05',
      title: 'Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm',
      steps: {
        s1: {
          id: 's1',
          question: 'Chuyên viên mở ca đang phụ trách.',
          notes: [
            'Trước khi bắt đầu: Grant còn hạn; chuyên viên đã nhận ca',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Trường bạn giữ kín → chỉ xác minh cam kết mã băm, không xem nội dung',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Gói đã được thay bằng gói mới → mở phiên bản mới nhất và giữ lịch sử',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Cam kết không khớp → cảnh báo, không dùng mục đó làm căn cứ, ghi nhật…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống giải mã gói bằng khóa của chuyên viên (Z2).',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hiển thị các mục được chia sẻ với nhãn Khớp/Lệch/Chưa đủ dữ liệu.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống xác minh cam kết mã băm của từng mục.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Chuyên viên đánh dấu mục cần rà soát; ghi nhật ký mở ca.',
          fields: [
            {
              key: 'f0',
              label: 'Quyền đọc đến',
              required: true,
              hint: 'Bằng hạn grant; hết hạn thì chỉ còn metadata',
            },
            {
              key: 'f1',
              label: 'Cam kết mã băm theo trường',
              required: true,
              hint: 'Bản che chỉ tiết lộ trường được chọn',
            },
            {
              key: 'f2',
              label: 'Phạm vi chia sẻ (danh sách trường)',
              required: true,
              hint: 'Chỉ thuộc danh sách trường cho phép; không chuyển tiếp mặc định',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Trường bạn giữ kín → chỉ xác minh cam kết mã băm, không xem nội dung.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Gói đã được thay bằng gói mới → mở phiên bản mới nhất và giữ lịch sử.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Cam kết không khớp → cảnh báo, không dùng mục đó làm căn cứ, ghi nhật ký.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Ca đã đọc; audit ghi lại',
            'Kết quả',
            'Hồ sơ ca đã giải mã trong phạm vi grant; danh sách mục cần rà soát.',
            'Đang xem',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tiếp nhận ca và phân loại hàng đợi', screen: 'UC-SUP-03_s1' },
            { label: 'Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant', screen: 'UC-SUP-06_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-06',
      title: 'Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn loại rà soát (hợp đồng, lương, chi phí, chứng cứ).',
          notes: ['Trước khi bắt đầu: Đã mở ca; dữ liệu nằm trong phạm vi grant'],
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái nhận định',
              required: true,
              hint: 'Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Thiếu dữ liệu → yêu cầu bổ sung thay vì kết luận', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Hạng mục ngoài phạm vi grant → hệ thống không hiển thị và ghi nhận…',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem kết quả đối chiếu do hệ thống đã tính trên máy người dùng.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái hạng mục đối chiếu',
              required: true,
              hint: 'Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Mở căn cứ của từng hạng mục.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Ghi nhận xét và đánh dấu hạng mục cần hỏi thêm.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Quyết định: yêu cầu bổ sung, chuyển chuyên gia hoặc lập hồ sơ kiểm chứng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Thiếu dữ liệu → yêu cầu bổ sung thay vì kết luận.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Hạng mục ngoài phạm vi grant → hệ thống không hiển thị và ghi nhận cần grant mới.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Nhận xét ca',
            'Kết quả',
            'Ghi chú rà soát; quyết định bước tiếp theo.',
            'Đang xử lý',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Mở ca, đọc gói chia sẻ và xác minh cam kết mã băm', screen: 'UC-SUP-05_s1' },
            { label: 'Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng', screen: 'UC-SUP-07_s1' },
            { label: 'Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói', screen: 'UC-SUP-08_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-07',
      title: 'Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng',
      steps: {
        s1: {
          id: 's1',
          question: 'Chuyên viên chọn mẫu phản hồi phù hợp.',
          notes: ['Trước khi bắt đầu: Chuyên viên đã rà soát; ca đang Đang xử lý'],
          fields: [
            { key: 'f0', label: 'Mẫu phản hồi', hint: 'Chọn từ thư viện mẫu đã duyệt' },
            {
              key: 'f1',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Lưu nháp để gửi sau', to: 'A1' },
            {
              kind: 'Thay thế',
              text: 'Quản lý ca duyệt trước khi gửi với ca nhạy cảm (đã chốt, xem DEC-34)',
              to: 'A2',
            },
            { kind: 'Lỗi', text: 'Checklist chưa đạt → chặn gửi, nêu mục chưa đạt', to: 'E1' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Soạn nội dung, nêu rõ mục cần bổ sung và lý do.',
          fields: [
            {
              key: 'f0',
              label: 'Nội dung phản hồi/yêu cầu bổ sung',
              required: true,
              hint: 'Phải qua checklist: không kết luận vi phạm, đã dẫn nguồn trong gói, không nêu dữ liệu ngoài phạm vi, ngôn ngữ…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question:
            'Hệ thống chạy checklist an toàn (không cam kết kết quả pháp lý, không yêu cầu dữ liệu ngoài phạm vi grant).',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gửi tới bạn qua kênh trong ứng dụng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ca chuyển Chờ người dùng; bạn nhận thông báo.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Lưu nháp để gửi sau.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Quản lý ca duyệt trước khi gửi với ca nhạy cảm (đã chốt, xem DEC-34).',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Checklist chưa đạt → chặn gửi, nêu mục chưa đạt.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Phản hồi đã gửi, có nhật ký',
            'Kết quả',
            'Tin nhắn đã gửi; ca ở trạng thái Chờ người dùng.',
            'Đang xử lý Chờ người dùng',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant', screen: 'UC-SUP-06_s1' },
            { label: 'Theo dõi ca và trả lời yêu cầu bổ sung/giải thích', screen: 'UC-SUP-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-08',
      title: 'Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Hồ sơ kiểm chứng của ca.',
          notes: ['Trước khi bắt đầu: Đã rà soát; có kết quả cần chứng minh'],
          fields: [
            { key: 'f0', label: 'Chữ ký điểm kiểm', required: true, hint: 'Ký bằng khóa ký thiết bị' },
            {
              key: 'f1',
              label: 'Trạng thái nhận định',
              required: true,
              hint: 'Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Mệnh đề không đủ nguồn → Từ chối', to: 'A1' },
            { kind: 'Thay thế', text: 'Chuyên gia pháp lý ký xác nhận thêm', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem từng mệnh đề cùng căn cứ và mức kiểm chứng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Bấm "Xác minh lại" để chạy lại trên dữ liệu được chia sẻ.',
          fields: [{ key: 'f0', label: 'Lý do đóng ca', required: true, hint: 'Bắt buộc khi đóng' }],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Loại bỏ hoặc gắn nhãn mệnh đề không đủ nguồn.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Xuất gói kiểm chứng; chuyển sang đóng ca khi đủ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Mệnh đề không đủ nguồn → Từ chối.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Chuyên gia pháp lý ký xác nhận thêm.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Gói kiểm chứng',
            'Kết quả',
            'Hồ sơ kiểm chứng và gói xuất.',
            'Toàn vẹn / Từ chối / Chưa đủ dữ liệu',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant', screen: 'UC-SUP-06_s1' },
            { label: 'Đóng/mở lại ca và báo cáo ca', screen: 'UC-SUP-12_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-09',
      title: 'Rà soát lịch chuyển tiếp và phản ví dụ',
      steps: {
        s1: {
          id: 's1',
          question: 'Chuyên viên mở Rà soát lịch.',
          notes: [
            'Trước khi bắt đầu: Có kế hoạch RCN được chia sẻ trong grant',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Lưu nháp', to: 'A1' },
            { kind: 'Thay thế', text: 'Chuyển chuyên gia nếu cần ý kiến pháp lý', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem trạng thái từng ngày của từng kịch bản.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái kết quả',
              required: true,
              hint: 'Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Thêm kịch bản/phản ví dụ nếu cần.',
          fields: [
            { key: 'f0', label: 'Phản ví dụ', hint: 'Nêu ràng buộc xung đột; không kết luận pháp lý' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Soạn giải thích cho user.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Gửi cùng lịch và phản ví dụ đính kèm.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Lưu nháp.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Chuyển chuyên gia nếu cần ý kiến pháp lý.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Giải thích gửi user',
            'Kết quả',
            'Phản hồi rà soát lịch gửi user.',
            '—',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)',
              screen: 'UC-RCN-01_s1',
            },
            { label: 'Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng', screen: 'UC-SUP-07_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-10',
      title: 'Tra cứu luật theo phạm vi và Kho phản ví dụ',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn Tra cứu luật.',
          notes: ['Trước khi bắt đầu: Đã đăng nhập; tổ chức được cấp quyền tra cứu'],
          fields: [
            {
              key: 'f0',
              label: 'Nguyên văn và nguồn chính thức',
              required: true,
              hint: 'Phải trích đúng đoạn nguồn; có phiên bản và hiệu lực',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Ngoài phạm vi chuyên môn → chuyển chuyên gia', to: 'A1' },
            { kind: 'Thay thế', text: 'Không có kết quả → nêu "chưa có dữ liệu phạm vi này"', to: 'A2' },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn phạm vi và nhập câu tra cứu.',
          fields: [
            {
              key: 'f0',
              label: 'Câu hỏi tra cứu',
              required: true,
              hint: 'Văn bản tự do; không gửi ra ngoài thiết bị',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống trả kết quả từ gói luật đã duyệt và Kho phản ví dụ.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xem căn cứ và phiên bản áp dụng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu kết quả vào ghi chú ca.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Ngoài phạm vi chuyên môn → chuyển chuyên gia.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Không có kết quả → nêu "chưa có dữ liệu phạm vi này".',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kết quả tra cứu',
            'Kết quả',
            'Kết quả tra cứu kèm phiên bản; ghi chú ca.',
            '—',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tiếp nhận ca và phân loại hàng đợi', screen: 'UC-SUP-03_s1' },
            { label: 'Chuyển ca cho chuyên gia pháp lý và nhận ý kiến', screen: 'UC-SUP-11_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-11',
      title: 'Chuyển ca cho chuyên gia pháp lý và nhận ý kiến',
      steps: {
        s1: {
          id: 's1',
          question: 'Chuyên viên chọn "Chuyển chuyên gia" và nêu câu hỏi.',
          notes: [
            'Trước khi bắt đầu: Ca cần tư cách hành nghề; chuyên gia thuộc tổ chức đã xác minh; grant cho phép',
          ],
          fields: [
            {
              key: 'f0',
              label: 'Tư cách hành nghề/chứng nhận chuyên viên',
              hint: 'Bắt buộc với Legal Expert; file PDF/ảnh',
              type: 'file',
            },
            {
              key: 'f1',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Chuyên gia từ chối → chuyển chuyên gia khác', to: 'A1' },
            { kind: 'Thay thế', text: 'Cần grant mở rộng → yêu cầu bạn cấp thêm', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chuyên gia nhận ca và xem gói trong phạm vi grant.',
          fields: [
            {
              key: 'f0',
              label: 'Chuyên gia nhận ca',
              hint: 'Bắt buộc khi chuyển chuyên gia; có tư cách hành nghề đã xác minh',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Chuyên gia cho ý kiến, có thể yêu cầu bổ sung.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Ý kiến gắn vào ca, ghi nhật ký.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Chuyên viên dùng ý kiến để phản hồi user.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Chuyên gia từ chối → chuyển chuyên gia khác.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Cần grant mở rộng → yêu cầu bạn cấp thêm.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Ý kiến chuyên gia',
            'Kết quả',
            'Ý kiến chuyên gia gắn với ca.',
            'Đang xử lý Đã chuyển Có ý kiến',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Rà soát hợp đồng, lương, chứng cứ trong phạm vi grant', screen: 'UC-SUP-06_s1' },
            { label: 'Soạn và gửi phản hồi/yêu cầu bổ sung cho người dùng', screen: 'UC-SUP-07_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-12',
      title: 'Đóng/mở lại ca và báo cáo ca',
      steps: {
        s1: {
          id: 's1',
          question: 'Chuyên viên đề nghị đóng ca với lý do.',
          notes: [
            'Trước khi bắt đầu: Ca đã xử lý và phản hồi user; checklist đóng ca đạt',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Mở lại ca cần grant mới của user', to: 'A1' },
            { kind: 'Thay thế', text: 'Quản lý trả lại → chuyên viên bổ sung', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Quản lý ca xem lại kết quả và checklist.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Quản lý phê duyệt hoặc trả lại.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Ca chuyển Đã đóng; grant hết hiệu lực theo cấu hình.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Báo cáo ca cập nhật; thông báo user.',
          fields: [
            { key: 'f0', label: 'Lý do đóng ca', required: true, hint: 'Bắt buộc khi đóng' },
            {
              key: 'f1',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Mở lại ca cần grant mới của user.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Quản lý trả lại → chuyên viên bổ sung.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Ca đóng',
            'Kết quả',
            'Ca đã đóng và báo cáo ca.',
            'Đã xong Đã đóng',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Lập hồ sơ kiểm chứng (Verifiable Case Desk) và xuất gói', screen: 'UC-SUP-08_s1' },
            { label: 'Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức', screen: 'UC-SUP-13_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-13',
      title: 'Báo cáo tổng hợp, mẫu phản hồi và quản lý nhóm tổ chức',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn loại báo cáo ca.',
          notes: ['Trước khi bắt đầu: Quản lý được ủy quyền; dữ liệu chỉ ở dạng tổng hợp/metadata'],
          fields: [
            { key: 'f0', label: 'Tên tổ chức', required: true, hint: 'Duy nhất trong danh mục tổ chức' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Ngoài phạm vi tổ chức → từ chối', to: 'A1' },
            { kind: 'Thay thế', text: 'Báo cáo cho nhà tài trợ chưa có đặc tả → xem Gap', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn kỳ và bộ lọc.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái ca',
              required: true,
              hint: 'Mới / Đang xem / Đang xử lý / Chờ người dùng / Đã phản hồi / Đã xong / Đã đóng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem hoặc xuất báo cáo (không có nội dung hồ sơ cá nhân).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Quản lý mẫu phản hồi (thêm/sửa/ngừng dùng).',
          fields: [{ key: 'f0', label: 'Mẫu phản hồi', hint: 'Chọn từ thư viện mẫu đã duyệt' }],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Quản lý nhóm/thành viên của tổ chức.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Ngoài phạm vi tổ chức → từ chối.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Báo cáo cho nhà tài trợ chưa có đặc tả → xem Gap.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Báo cáo',
            'Kết quả',
            'Báo cáo tổng hợp; mẫu và nhóm cập nhật.',
            '—',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đóng/mở lại ca và báo cáo ca', screen: 'UC-SUP-12_s1' },
            { label: 'Quản lý tài khoản người dùng và tổ chức', screen: 'UC-ADM-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-SUP-14',
      title: 'Tìm kênh hỗ trợ và tổ chức đã xác minh theo quốc gia, ngôn ngữ',
      steps: {
        s1: {
          id: 's1',
          question: 'Người dùng mở Tìm kênh hỗ trợ.',
          notes: ['Trước khi bắt đầu: Có bối cảnh việc làm hoặc bạn tự chọn quốc gia'],
          fields: [
            { key: 'f0', label: 'Ngôn ngữ cần hỗ trợ', hint: 'Mã BCP-47 thuộc Language Pack' },
            {
              key: 'f1',
              label: 'Kênh hỗ trợ đã xác minh (danh bạ)',
              hint: 'Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Có dấu hiệu ép buộc/đe dọa → hiển thị ngay hướng dẫn an toàn trước…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Ngoại tuyến → dùng bản danh bạ đã lưu cục bộ, ghi rõ ngày cập nhật',
              to: 'A2',
            },
            {
              kind: 'Lỗi',
              text: 'Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ → hiển thị Chưa có dữ…',
              to: 'E1',
            },
            { kind: 'Lỗi', text: 'Danh bạ hết hạn → hiển thị cảnh báo, vẫn cho xem', to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question:
            'Hệ thống điền sẵn quốc gia từ bối cảnh việc làm; người dùng chọn ngôn ngữ và loại hỗ trợ.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống tra danh bạ đã xác minh và hiển thị kết quả.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Người dùng xem chi tiết kênh và chọn Chuẩn bị với Rights Agent hoặc Gửi yêu cầu.',
          fields: [
            {
              key: 'f0',
              label: 'Quốc gia cần hỗ trợ',
              required: true,
              hint: 'Thuộc danh mục quốc gia; mặc định lấy từ EmploymentContext, bạn được đổi',
            },
            {
              key: 'f1',
              label: 'Loại hỗ trợ',
              hint: 'Danh mục do Admin quản lý (ví dụ tư vấn pháp lý, hỗ trợ khẩn, tiền lương, chỗ ở)',
            },
            {
              key: 'f2',
              label: 'Thời gian hoạt động của kênh',
              hint: 'Hiển thị theo múi giờ của user; do Admin nhập ở danh bạ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Có dấu hiệu ép buộc/đe dọa → hiển thị ngay hướng dẫn an toàn trước danh sách.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's4' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Ngoại tuyến → dùng bản danh bạ đã lưu cục bộ, ghi rõ ngày cập nhật.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's4' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Chưa có kênh đã xác minh cho quốc gia/ngôn ngữ → hiển thị Chưa có dữ liệu, không gợi ý kênh chưa xác minh.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's4' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Danh bạ hết hạn → hiển thị cảnh báo, vẫn cho xem.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's4' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Không đổi dữ liệu nghiệp vụ',
            'Kết quả',
            'Danh sách kênh/tổ chức hỗ trợ đã xác minh.',
            'Không có trạng thái riêng',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Tạo yêu cầu hỗ trợ và gửi hồ sơ qua gói chia sẻ', screen: 'UC-SUP-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-RAD-03',
      title: 'Xem tín hiệu tập thể đã qua chính sách công bố',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Ra-đa lương – tín hiệu tập thể.',
          notes: ['Trước khi bắt đầu: Radar có dữ liệu đủ điều kiện'],
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái ô tổng hợp',
              required: true,
              hint: 'Hiển thị / Ẩn – dưới ngưỡng',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: "Dữ liệu mô phỏng → gắn nhãn 'Mô phỏng'", to: 'A1' },
            { kind: 'Thay thế', text: 'Ô dưới ngưỡng k → hiển thị "ẩn – dưới ngưỡng"', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống tải các ô đã công bố.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hiển thị khoảng và cỡ mẫu.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Ẩn ô n<k.',
          fields: [
            {
              key: 'f0',
              label: 'Ngưỡng nhóm tối thiểu k',
              required: true,
              hint: 'k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hiển thị so sánh cục bộ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', "Dữ liệu mô phỏng → gắn nhãn 'Mô phỏng'.", 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Ô dưới ngưỡng k → hiển thị "ẩn – dưới ngưỡng".',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Không đổi dữ liệu',
            'Kết quả',
            'Bảng tín hiệu.',
            'Hiển thị / Ẩn – dưới ngưỡng',
            'Bước tiếp theo',
          ],
          buttons: [{ label: 'Làm lại từ đầu', to: 's1' }],
        },
      },
    },
    {
      code: 'UC-ERR-01',
      title: 'Dựng lại quyền lợi (Rights Reconstruction)',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Dựng lại quyền lợi.',
          notes: ['Trước khi bắt đầu: Có kết quả đối chiếu'],
          fields: [
            {
              key: 'f0',
              label: 'Đơn vị quyền lợi mô phỏng (CU)',
              hint: 'Chỉ là đơn vị mô phỏng trong minh họa; không quy đổi tiền khi chưa xác định',
            },
            {
              key: 'f1',
              label: 'Cận dưới khoảng quyền lợi',
              hint: 'Theo giả thuyết và miền đã mô hình hóa; không phải khoảng tin cậy xác suất',
            },
            { key: 'f2', label: 'Cận trên khoảng quyền lợi', hint: '≥ cận dưới' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không có nghiệm → nêu ràng buộc mâu thuẫn', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
            { kind: 'Lỗi', text: "Hết thời gian giải → 'chưa xác định'", to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống dựng đồ thị.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Sinh và kiểm tra giả thuyết.',
          fields: [
            {
              key: 'f0',
              label: 'Mã giả thuyết',
              required: true,
              hint: 'Chọn từ danh mục giả thuyết đã kiểm duyệt',
            },
            {
              key: 'f1',
              label: 'Trạng thái giả thuyết',
              required: true,
              hint: 'Khả thi / Bị loại / Chưa đủ dữ liệu',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị khoảng và bảng giả thuyết.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Hiển thị điều thu hẹp khoảng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Không có nghiệm → nêu ràng buộc mâu thuẫn.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Hết thời gian giải → 'chưa xác định'.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kết quả lưu',
            'Kết quả',
            'Khoảng quyền lợi.',
            'Khả thi/Bị loại',
            'Bước tiếp theo',
          ],
          buttons: [{ label: 'Làm lại từ đầu', to: 's1' }],
        },
      },
    },
    {
      code: 'UC-RCN-01',
      title: 'Lập và kiểm tra kế hoạch chuyển tiếp (Rights Continuity Navigator)',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn mục tiêu.',
          notes: ['Trước khi bắt đầu: Có bối cảnh và quy tắc'],
          fields: [
            {
              key: 'f0',
              label: 'Mục tiêu chuyển tiếp',
              required: true,
              hint: 'Chuyển việc / Kết thúc hợp đồng / Gia hạn / Trở về',
            },
            { key: 'f1', label: 'Ngày mục tiêu', hint: 'Trong chân trời; ví dụ 20' },
            { key: 'f2', label: 'Chân trời tính (ngày)', required: true, hint: '> 0; hữu hạn' },
            {
              key: 'f3',
              label: 'Ngày thông báo (mốc 0)',
              required: true,
              hint: 'Mốc tham chiếu của các khoảng thời hạn',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Thiếu nhóm áp dụng → Chưa rõ', to: 'A1' },
            { kind: 'Lỗi', text: 'Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái…', to: 'E1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Nhập mốc.',
          fields: [
            { key: 'f0', label: 'Hạn cuối', hint: 'Trong chân trời; ví dụ 30' },
            {
              key: 'f1',
              label: 'Ngày giấy phép có thể làm',
              hint: 'Danh sách ngày (ví dụ 12, 18, 24); chưa rõ nguồn (đã chốt, xem DEC-39)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống kiểm tra.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị trục thời gian và nhãn.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu kịch bản.',
          fields: [
            {
              key: 'f0',
              label: 'Nhóm áp dụng (A/B)',
              hint: "Nếu chưa biết nhóm trả 'Chưa rõ'; không giả định",
            },
            {
              key: 'f1',
              label: 'Trạng thái kết quả',
              required: true,
              hint: 'Vững trong mô hình / Có điều kiện / Bị loại trong mô hình / Không có lịch khả thi trong mô hình / Chưa xác…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Thiếu nhóm áp dụng → Chưa rõ.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Quốc gia/hành lang chưa có Law Pack được duyệt → trạng thái 'unsupported jurisdiction'; vô hiệu hóa phép tính phụ thuộc pháp luật, không thay bằng luật nước khác.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Kế hoạch lưu',
            'Kết quả',
            'Kịch bản.',
            'Vững / Có điều kiện / Bị loại / Không khả thi / Chưa xác định',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Rà soát lịch chuyển tiếp và phản ví dụ', screen: 'UC-SUP-09_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-ADM-02',
      title: 'Quản lý tài khoản người dùng và tổ chức',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn tài khoản hoặc tổ chức.',
          fields: [
            { key: 'f0', label: 'Mã tài khoản', required: true, hint: 'Duy nhất' },
            {
              key: 'f1',
              label: 'Trạng thái tài khoản',
              required: true,
              hint: 'Hoạt động / Khóa / Chờ xác minh',
            },
            { key: 'f2', label: 'Tên tổ chức', required: true, hint: 'Duy nhất trong danh mục tổ chức' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Thêm mới hoặc sửa thông tin.',
          fields: [
            {
              key: 'f0',
              label: 'Loại tổ chức',
              required: true,
              hint: 'NGO / Công đoàn độc lập / Trung tâm hỗ trợ pháp lý / Khác',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Gán membership và trạng thái.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xác thực nhiều lớp cho thao tác nhạy cảm.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu; ghi audit.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', '—', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Danh mục cập nhật',
            'Kết quả',
            'Tài khoản.',
            'Hoạt động/Khóa',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký tổ chức và xác minh chuyên viên', screen: 'UC-ADM-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-ADM-03',
      title: 'Đăng ký tổ chức và xác minh chuyên viên',
      steps: {
        s1: {
          id: 's1',
          question: 'Tổ chức hoặc chuyên viên nộp hồ sơ.',
          fields: [
            {
              key: 'f0',
              label: 'Tư cách hành nghề/chứng nhận chuyên viên',
              hint: 'Bắt buộc với Legal Expert; file PDF/ảnh',
              type: 'file',
            },
            { key: 'f1', label: 'Tên tổ chức', required: true, hint: 'Duy nhất trong danh mục tổ chức' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Từ chối → nộp lại', to: 'A1' },
            { kind: 'Thay thế', text: 'Bổ sung hồ sơ → quay lại bước kiểm tra', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Admin kiểm tra giấy tờ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Admin phê duyệt hoặc từ chối kèm lý do.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gán role (Specialist/Manager/Legal Expert).',
          fields: [
            {
              key: 'f0',
              label: 'Role được gán',
              required: true,
              hint: 'Tập role ở Sheet 01; không tự đăng ký quyền chuyên viên/quản trị',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Thông báo kết quả; tạo nhật ký.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái xác minh',
              required: true,
              hint: 'Chờ xác minh / Đã xác minh / Từ chối / Thu hồi',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Từ chối → nộp lại.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Bổ sung hồ sơ → quay lại bước kiểm tra.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Tài khoản kích hoạt',
            'Kết quả',
            'Kết quả xác minh.',
            'Chờ xác minh Đã xác minh',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái',
              screen: 'UC-AUT-05_s1',
            },
          ],
        },
      },
    },
  ],
  operator: [
    {
      code: 'UC-AUT-02',
      title: 'Đăng ký, đăng nhập & quản lý phiên theo role',
      steps: {
        s1: {
          id: 's1',
          question: 'Bạn chọn đăng ký/đăng nhập; chọn passkey hoặc khóa bảo mật.',
          notes: [
            'Trước khi bắt đầu: Có thiết bị hỗ trợ passkey/khóa bảo mật; với role chuyên viên/quản trị: tài khoản đã được cấp',
          ],
          fields: [
            {
              key: 'f0',
              label: 'Mã tổ chức của tài khoản',
              hint: 'Bắt buộc với Specialist/Manager/Expert; tồn tại trong danh mục tổ chức đã xác minh',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Bạn không có email ổn định → dùng phương án khôi phục không phụ…',
              to: 'A1',
            },
            { kind: 'Thay thế', text: 'Người thân đăng nhập bằng tài khoản Bạn qua lời mời', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
            {
              kind: 'Lỗi',
              text: 'Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ…',
              to: 'E3',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống xác thực theo OIDC (mã ủy quyền + PKCE), gán role và phạm vi.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Với Specialist/Admin: yêu cầu MFA chống phishing, thiết lập phiên ngắn.',
          fields: [
            {
              key: 'f0',
              label: 'Tên hiển thị',
              required: true,
              hint: '1–100 ký tự; không bắt buộc là tên thật',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống mở workspace theo role (User/Specialist/Admin) trên Web hoặc App.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Thao tác nhạy cảm (chia sẻ, xuất, phát hành, quản trị) yêu cầu xác thực lại.',
          fields: [
            {
              key: 'f0',
              label: 'Phương thức xác thực',
              required: true,
              hint: 'Passkey / Khóa bảo mật / Khóa ứng dụng cục bộ; Specialist & Admin bắt buộc MFA chống phishing (AAL2+)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Bạn không có email ổn định → dùng phương án khôi phục không phụ thuộc email (đã chốt, xem DEC-02).',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Người thân đăng nhập bằng tài khoản Bạn qua lời mời.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E3: {
          id: 'E3',
          notes: [
            'Lỗi cần xử lý',
            'Mất passkey và mã khôi phục → không khôi phục được dữ liệu cục bộ (không có khóa ký quỹ, AD-6); hiển thị rõ rủi ro.',
            'Cách xử lý · E3',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Phiên hợp lệ theo role; mọi truy cập đặc quyền được ghi nhật ký',
            'Kết quả',
            'Phiên đăng nhập; token theo role.',
            'Chưa xác thực Đã xác thực Hết hạn',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký tổ chức và xác minh chuyên viên', screen: 'UC-ADM-03_s1' },
            {
              label: 'Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái',
              screen: 'UC-AUT-05_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-AUT-04',
      title: 'Quản lý hồ sơ cá nhân và cài đặt tài khoản (ngôn ngữ, múi giờ, thông báo)',
      steps: {
        s1: {
          id: 's1',
          question: 'Người dùng mở Cài đặt tài khoản.',
          notes: ['Trước khi bắt đầu: Đã có hồ sơ cục bộ hoặc đã đăng nhập'],
          fields: [
            {
              key: 'f0',
              label: 'Tên hiển thị',
              required: true,
              hint: '1–100 ký tự; không bắt buộc là tên thật',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị…',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ',
              to: 'A2',
            },
            { kind: 'Lỗi', text: 'Kênh Email chọn khi chưa có tài khoản → chặn và giải thích', to: 'E1' },
            { kind: 'Lỗi', text: 'Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường', to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống hiển thị giá trị hiện tại của từng trường.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Người dùng sửa một hoặc nhiều trường.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống kiểm tra giá trị theo danh mục (Language Pack, múi giờ).',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu cục bộ; nếu đổi múi giờ thì đánh dấu stale các kết quả phụ thuộc kỳ/ca.',
          fields: [
            {
              key: 'f0',
              label: 'Múi giờ',
              required: true,
              hint: 'Thuộc danh mục múi giờ IANA; ảnh hưởng ca qua nửa đêm và kỳ lương; mặc định theo thiết bị',
            },
            {
              key: 'f1',
              label: 'Kênh nhận thông báo',
              hint: 'Trong ứng dụng / Đẩy / Email; Email chỉ khả dụng khi có tài khoản; mặc định Trong ứng dụng; nội dung thông…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Tiếp tục', to: 's6' },
          ],
        },
        s6: {
          id: 's6',
          question: 'Giao diện đổi ngôn ngữ ngay.',
          fields: [
            {
              key: 'f0',
              label: 'Ngôn ngữ giao diện',
              required: true,
              hint: 'Mã BCP-47 thuộc danh mục ngôn ngữ đã hỗ trợ (Language Pack)',
            },
            {
              key: 'f1',
              label: 'Ngôn ngữ nơi làm việc',
              hint: 'Mã BCP-47 thuộc Language Pack; dùng soạn bản nháp song ngữ; bạn được bỏ qua',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's5' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Ngôn ngữ chưa có Language Pack → dùng ngôn ngữ dự phòng và hiển thị nhãn bản dịch chưa được chuyên gia xác nhận.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's6' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Người dùng không có tài khoản máy chủ → mọi thay đổi chỉ lưu cục bộ.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's6' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Kênh Email chọn khi chưa có tài khoản → chặn và giải thích.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Múi giờ không hợp lệ → giữ giá trị cũ, báo lỗi tại trường.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Cài đặt mới có hiệu lực; kết quả phụ thuộc múi giờ được đánh dấu stale',
            'Kết quả',
            'Hồ sơ cài đặt tài khoản đã cập nhật.',
            'Đã lưu Có hiệu lực',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Nhận & xử lý thông báo, cảnh báo có lý do', screen: 'UC-DSH-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AUT-05',
      title: 'Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái',
      steps: {
        s1: {
          id: 's1',
          question: 'Chuyên viên mở màn hình Xác minh tư cách.',
          notes: ['Trước khi bắt đầu: Đã đăng ký tài khoản'],
          fields: [
            {
              key: 'f0',
              label: 'Tư cách hành nghề/chứng nhận chuyên viên',
              hint: 'Bắt buộc với Legal Expert; file PDF/ảnh',
              type: 'file',
            },
            {
              key: 'f1',
              label: 'Trạng thái xác minh tư cách chuyên viên',
              required: true,
              hint: 'Chưa nộp / Chờ xác minh / Cần bổ sung / Đã xác minh / Từ chối / Hết hạn; chỉ Admin được chuyển sang Đã xác…',
            },
            {
              key: 'f2',
              label: 'Ghi chú xác minh',
              hint: 'Bắt buộc khi trạng thái là Cần bổ sung hoặc Từ chối; tối đa 500 ký tự; không chứa dữ liệu hồ sơ ca',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Admin yêu cầu bổ sung → trạng thái Cần bổ sung; chuyên viên nộp lại',
              to: 'A1',
            },
            {
              kind: 'Thay thế',
              text: 'Hồ sơ hết hạn → trạng thái Hết hạn; chặn nhận ca mới, ca đang mở giữ…',
              to: 'A2',
            },
            { kind: 'Lỗi', text: 'Tổ chức chưa được xác minh → hồ sơ chờ xử lý tổ chức trước', to: 'E1' },
            { kind: 'Lỗi', text: 'Tài liệu không đọc được → yêu cầu tải lại', to: 'E2' },
            { kind: 'Lỗi', text: 'Bị từ chối → hiển thị ghi chú và không cấp quyền', to: 'E3' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn tổ chức hoặc đề nghị đăng ký tổ chức mới.',
          fields: [
            {
              key: 'f0',
              label: 'Tổ chức đề nghị liên kết',
              required: true,
              hint: 'Phải trỏ tới tổ chức đã đăng ký (F-ADM-003) hoặc kèm yêu cầu đăng ký tổ chức mới',
            },
            { key: 'f1', label: 'Tên tổ chức', required: true, hint: 'Duy nhất trong danh mục tổ chức' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Tải chứng nhận tư cách và chọn nhóm quyền đề nghị.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gửi hồ sơ; trạng thái chuyển Chờ xác minh.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Admin xử lý ở; hệ thống thông báo kết quả.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Tiếp tục', to: 's6' },
          ],
        },
        s6: {
          id: 's6',
          question: 'Khi Đã xác minh, chuyên viên được truy cập Support Workspace theo nhóm quyền được gán.',
          fields: [
            {
              key: 'f0',
              label: 'Role được gán',
              required: true,
              hint: 'Tập role ở Sheet 01; không tự đăng ký quyền chuyên viên/quản trị',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's5' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Admin yêu cầu bổ sung → trạng thái Cần bổ sung; chuyên viên nộp lại.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's6' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Hồ sơ hết hạn → trạng thái Hết hạn; chặn nhận ca mới, ca đang mở giữ chế độ chỉ đọc đến khi gia hạn.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's6' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Tổ chức chưa được xác minh → hồ sơ chờ xử lý tổ chức trước.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Tài liệu không đọc được → yêu cầu tải lại.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        E3: {
          id: 'E3',
          notes: [
            'Lỗi cần xử lý',
            'Bị từ chối → hiển thị ghi chú và không cấp quyền.',
            'Cách xử lý · E3',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's6' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Hồ sơ xác minh được ghi nhận; trạng thái cập nhật',
            'Kết quả',
            'Trạng thái xác minh tư cách chuyên viên.',
            'Chưa nộp Chờ xác minh Cần bổ sung / Đã xác minh / Từ chối Hết hạn',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký, đăng nhập & quản lý phiên theo role', screen: 'UC-AUT-02_s1' },
            { label: 'Đăng ký tổ chức và xác minh chuyên viên', screen: 'UC-ADM-03_s1' },
            { label: 'Phân quyền role và permission', screen: 'UC-ADM-04_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-DSH-02',
      title: 'Nhận & xử lý thông báo, cảnh báo có lý do',
      steps: {
        s1: {
          id: 's1',
          question: 'Một sự kiện nghiệp vụ xảy ra.',
          notes: [
            'Trước khi bắt đầu: Sự kiện kích hoạt thuộc phạm vi quyền của người nhận',
            'Xem lại thông tin rồi chọn Tiếp tục.',
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng',
              to: 'A1',
            },
            {
              kind: 'Lỗi',
              text: 'Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống tạo thông báo với nội dung trung tính và lý do.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Dịch vụ thông báo gửi tới thiết bị/Web của đúng role.',
          fields: [
            {
              key: 'f0',
              label: 'Loại thông báo',
              required: true,
              hint: 'Cảnh báo lệch / Việc cần làm / Hết hạn grant / Thay đổi Law Pack / Phản hồi chuyên viên / Sự cố hệ thống',
            },
            {
              key: 'f1',
              label: 'Trạng thái thông báo',
              required: true,
              hint: 'Mới / Đã đọc / Đã xử lý / Đã bỏ qua',
            },
            {
              key: 'f2',
              label: 'Lý do hiển thị',
              required: true,
              hint: 'Mọi cảnh báo phải có lý do và liên kết tới căn cứ; không dùng ngôn ngữ buộc tội',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Người nhận mở thông báo, hệ thống điều hướng tới màn hình xử lý.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Người nhận đánh dấu đã xử lý hoặc bỏ qua.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Người dùng tắt thông báo đẩy → chỉ hiển thị trong ứng dụng.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Mất mạng → chức năng cục bộ vẫn chạy; thao tác cần máy chủ được báo 'offline' hoặc xếp hàng chờ, không giả kết quả.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Thông báo được ghi nhận trạng thái',
            'Kết quả',
            'Thông báo, huy hiệu.',
            'Mới Đã đọc Đã xử lý / Đã bỏ qua',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Cấu hình chức năng, gói dịch vụ và thông báo hệ thống', screen: 'UC-ADM-05_s1' },
            {
              label: 'Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu',
              screen: 'UC-DSH-03_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-DSH-03',
      title: 'Xem trạng thái ngoại tuyến, đồng bộ và nhãn trạng thái dữ liệu',
      steps: {
        s1: {
          id: 's1',
          question: 'Hệ thống theo dõi kết nối và hàng đợi.',
          notes: ['Trước khi bắt đầu: Ứng dụng đang chạy'],
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện…',
              to: 'A1',
            },
            {
              kind: 'Lỗi',
              text: 'Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ…',
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hiển thị dải trạng thái ở đầu màn hình.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái kết nối',
              required: true,
              hint: 'Trực tuyến / Ngoại tuyến / Hạn chế; do ứng dụng xác định; chức năng cục bộ vẫn chạy khi ngoại tuyến',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Người dùng mở chi tiết để xem thao tác chờ và lý do của nhãn trạng thái.',
          fields: [
            { key: 'f0', label: 'Số thao tác chờ đồng bộ', required: true, hint: 'Số nguyên ≥ 0' },
            {
              key: 'f1',
              label: 'Nhãn trạng thái dữ liệu',
              required: true,
              hint: 'Khớp / Lệch cần làm rõ / Chưa đủ dữ liệu / Stale / Hết hạn quyền; Chưa đủ dữ liệu không được hiển thị như 0…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Khi có mạng lại, hệ thống đồng bộ theo thứ tự và cập nhật nhãn.',
          fields: [
            {
              key: 'f0',
              label: 'Thời điểm đồng bộ gần nhất',
              hint: 'ISO 8601 UTC; để trống nếu chưa từng đồng bộ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Người dùng không có tài khoản máy chủ → ẩn phần đồng bộ, chỉ hiện trạng thái cục bộ.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's4' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Đồng bộ lỗi nhiều lần → giữ hàng chờ, báo người dùng, không mất dữ liệu cục bộ.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's4' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Quyền chia sẻ hết hạn khi ngoại tuyến → ghi nhận khi có mạng, chuyên viên chỉ còn siêu dữ liệu.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's4' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Trạng thái hiển thị đúng; không đổi dữ liệu nghiệp vụ',
            'Kết quả',
            'Dải trạng thái và chi tiết hàng chờ.',
            'Trực tuyến / Ngoại tuyến / Hạn chế',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Nhận & xử lý thông báo, cảnh báo có lý do', screen: 'UC-DSH-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-GRD-01',
      title: "Xem căn cứ, phép tính và dấu vết kiểm chứng (nút 'Vì sao?')",
      steps: {
        s1: {
          id: 's1',
          question: "Chọn 'Vì sao?'.",
          notes: [
            'Trước khi bắt đầu: Kết quả hoặc nhận định đã được hệ thống tạo; người xem có quyền với dữ liệu gốc',
          ],
          fields: [
            { key: 'f0', label: 'Mã nhận định', required: true, hint: 'Duy nhất' },
            {
              key: 'f1',
              label: 'Trạng thái nhận định',
              required: true,
              hint: 'Đạt / Từ chối (thiếu nguồn) / Chưa đủ dữ liệu / Stale',
            },
            {
              key: 'f2',
              label: 'Tham chiếu chứng cứ',
              required: true,
              hint: 'Mọi tham chiếu phải tồn tại trong snapshot và thuộc đúng kỳ',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không tái lập được → hiển thị mức kiểm chứng từng phần', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá…",
              to: 'E1',
            },
            {
              kind: 'Lỗi',
              text: 'Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu…',
              to: 'E2',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Hệ thống hiển thị nguồn, quy tắc, phép tính, dữ liệu thiếu và giới hạn.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Cho phép mở từng căn cứ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hiển thị mức kiểm chứng đã đạt.',
          fields: [
            {
              key: 'f0',
              label: 'Quy tắc và phiên bản được dẫn',
              hint: 'Quy tắc có hiệu lực tại thời điểm sự kiện và thỏa phạm vi',
            },
            {
              key: 'f1',
              label: 'Mã băm dấu vết phép tính',
              required: true,
              hint: 'Chạy lại từ snapshot phải ra cùng mã băm',
            },
            {
              key: 'f2',
              label: 'Dữ liệu thiếu và giới hạn',
              required: true,
              hint: 'Bắt buộc nêu trong câu hiển thị',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Có thể đưa vào Case Pack.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Không tái lập được → hiển thị mức kiểm chứng từng phần.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Thiếu dữ liệu bắt buộc → trả 'Chưa đủ dữ liệu' (logic ba trị); giá trị rỗng không bao giờ được hiểu là 0.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            "Đầu vào hoặc Law Pack đã đổi sau lần chạy → kết quả cũ đánh dấu 'stale', giữ bản cũ và yêu cầu chạy lại.",
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Không đổi dữ liệu',
            'Kết quả',
            'Gói căn cứ: nguồn, quy tắc, phép tính, dữ liệu thiếu, giới hạn, mức kiểm chứng.',
            'Đạt / Từ chối / Chưa đủ dữ liệu / Stale',
            'Bước tiếp theo',
          ],
          buttons: [{ label: 'Làm lại từ đầu', to: 's1' }],
        },
      },
    },
    {
      code: 'UC-RAD-04',
      title: 'Quản trị chính sách Wage Radar',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở chính sách Wage Radar.',
          notes: ['Trước khi bắt đầu: Được cấp quyền', 'Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Giảm k dưới ngưỡng an toàn → chặn', to: 'A1' },
            { kind: 'Thay thế', text: 'Chế độ B (bị chặn trong báo cáo) → không cho bật', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chỉnh tham số (k, ε, chu kỳ, nhóm được công bố).',
          fields: [
            {
              key: 'f0',
              label: 'Ngưỡng nhóm tối thiểu k',
              required: true,
              hint: 'k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn',
            },
            {
              key: 'f1',
              label: 'Ngân sách riêng tư ε',
              required: true,
              hint: 'Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Mô phỏng tác động trên dữ liệu tổng hợp.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gửi phê duyệt theo quy định tách vai (đã chốt, xem DEC-32).',
          fields: [
            { key: 'f0', label: 'Thời hạn lưu báo cáo', required: true, hint: 'Ngày; theo chính sách Radar' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Sau khi xác nhận → áp dụng; ghi nhật ký audit.',
          fields: [
            {
              key: 'f0',
              label: 'Chế độ Radar',
              required: true,
              hint: 'A (riêng tư vi phân cục bộ) / B (tổng hợp đa bên – đang chặn)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Giảm k dưới ngưỡng an toàn → chặn.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Chế độ B (bị chặn trong báo cáo) → không cho bật.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Chính sách mới', 'Kết quả', 'Chính sách.', 'Nháp Hiệu lực', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Quản lý chính sách đồng ý và bảo mật', screen: 'UC-AUD-02_s1' },
            { label: 'Tổng hợp và công bố tín hiệu theo ngưỡng', screen: 'UC-RAD-05_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-RAD-05',
      title: 'Tổng hợp và công bố tín hiệu theo ngưỡng',
      steps: {
        s1: {
          id: 's1',
          question: 'Nhận báo cáo qua Cổng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Ô dưới ngưỡng ẩn', to: 'A1' },
            { kind: 'Lỗi', text: 'Cạn ngân sách → dừng công bố', to: 'E1' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Loại bản trùng/không hợp lệ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Cộng dồn theo ô (ngành, vùng, kỳ).',
          fields: [
            {
              key: 'f0',
              label: 'Ngưỡng nhóm tối thiểu k',
              required: true,
              hint: 'k ≥ 20 (giá trị minh họa); ô dưới ngưỡng bị ẩn',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Áp ngưỡng k và ngân sách ε.',
          fields: [
            {
              key: 'f0',
              label: 'Ngân sách riêng tư ε',
              required: true,
              hint: 'Theo chính sách; cộng dồn theo thời gian (vd 1.0 mỗi quý)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Công bố ô đủ điều kiện; ghi nhật ký tổng hợp.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái ô tổng hợp',
              required: true,
              hint: 'Hiển thị / Ẩn – dưới ngưỡng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Ô dưới ngưỡng ẩn.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Cạn ngân sách → dừng công bố.',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Ô công bố', 'Kết quả', 'Tín hiệu.', 'Hiển thị/Ẩn', 'Bước tiếp theo'],
          buttons: [{ label: 'Làm lại từ đầu', to: 's1' }],
        },
      },
    },
    {
      code: 'UC-KNW-01',
      title: 'Quản lý nguồn luật và dữ liệu Global',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn danh mục nguồn.',
          notes: ['Trước khi bắt đầu: Editor có quyền tri thức; danh mục thẩm quyền đã khai báo'],
          fields: [
            {
              key: 'f0',
              label: 'Mã nguồn luật',
              required: true,
              hint: 'Duy nhất; có đường dẫn nguồn chính thức',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Nguồn trùng → từ chối và gợi ý bản có sẵn', to: 'A1' },
            { kind: 'Thay thế', text: 'Nguồn mất hiệu lực → đánh dấu ngừng dùng', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Thêm hoặc sửa nguồn.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Gán thẩm quyền và phạm vi.',
          fields: [
            {
              key: 'f0',
              label: 'Mã thẩm quyền (quốc gia/vùng/hành lang)',
              required: true,
              hint: 'Thuộc danh mục Global',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Lưu nháp.',
          fields: [
            {
              key: 'f0',
              label: 'Loại gói',
              required: true,
              hint: 'Country / Regional / Migration Corridor / Industry / International Standards / Language',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi audit; Reviewer thấy khi duyệt bản kế tiếp.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Nguồn trùng → từ chối và gợi ý bản có sẵn.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Nguồn mất hiệu lực → đánh dấu ngừng dùng.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Danh mục cập nhật', 'Kết quả', 'Danh mục.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Quản lý chính sách đồng ý và bảo mật', screen: 'UC-AUD-02_s1' },
            { label: 'Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian)', screen: 'UC-KNW-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-KNW-02',
      title: 'Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian)',
      steps: {
        s1: {
          id: 's1',
          question: 'Tạo phiên bản Law Pack mới.',
          notes: ['Trước khi bắt đầu: Có nguồn luật'],
          fields: [
            {
              key: 'f0',
              label: 'Phiên bản Law Pack',
              required: true,
              hint: 'Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản',
            },
            {
              key: 'f1',
              label: 'Thứ tự ưu tiên áp dụng',
              required: true,
              hint: 'Luật nhà nước → Quy định ngành/địa phương → Hợp đồng cá nhân → Hướng dẫn nội bộ',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Quy tắc vượt DSL → quy trình thay đổi DSL', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Soạn quy tắc theo Rule DSL gắn nguồn luật.',
          fields: [
            { key: 'f0', label: 'Mã quy tắc', required: true, hint: 'Dạng KHAU_TRU_01; duy nhất trong gói' },
            {
              key: 'f1',
              label: 'Nội dung quy tắc (Rule DSL)',
              required: true,
              hint: 'Chỉ dùng toán tử chung của DSL; không nhúng mã tùy ý',
            },
            { key: 'f2', label: 'Ngày hiệu lực quy tắc', required: true, hint: 'Trục thời gian hiệu lực' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Đặt hiệu lực (thời điểm có hiệu lực, thời điểm ghi nhận).',
          fields: [
            {
              key: 'f0',
              label: 'Ngày ghi nhận vào hệ thống',
              required: true,
              hint: 'Trục thời gian ghi nhận; hai chiều thời gian',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Hệ thống kiểm tra cú pháp và xung đột.',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu nháp.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Quy tắc vượt DSL → quy trình thay đổi DSL.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Bản nháp', 'Kết quả', 'Phiên bản.', 'Soạn', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Quản lý nguồn luật và dữ liệu Global', screen: 'UC-KNW-01_s1' },
            { label: 'Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt', screen: 'UC-KNW-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-KNW-03',
      title: 'Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt',
      steps: {
        s1: {
          id: 's1',
          question: 'Chạy kiểm tra cú pháp và xung đột.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không đạt → sửa', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chạy bộ test hồi quy.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem kết quả; sửa lỗi.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái quy tắc',
              required: true,
              hint: 'Đã duyệt / Chờ duyệt / Chưa có quy tắc / Mới / Sửa',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Chạy So sánh tác động.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Gửi duyệt khi đạt.',
          fields: [
            {
              key: 'f0',
              label: 'Phiên bản Law Pack',
              required: true,
              hint: 'Dạng 2026.11 hoặc 2026.12-rc1; không lùi phiên bản',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Không đạt → sửa.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Sẵn sàng duyệt', 'Kết quả', 'Kết quả kiểm tra.', 'Đạt', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian)', screen: 'UC-KNW-02_s1' },
            { label: 'So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp', screen: 'UC-IMP-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-KNW-04',
      title: 'Rà soát và phê duyệt/trả lại (hai người duyệt)',
      steps: {
        s1: {
          id: 's1',
          question: 'Reviewer mở bản chờ duyệt.',
          fields: [
            {
              key: 'f0',
              label: 'Quyết định rà soát',
              required: true,
              hint: 'Duyệt / Trả lại; reviewer khác editor',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Trả lại → Editor sửa', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
            { kind: 'Lỗi', text: 'Reviewer trùng Editor → chặn', to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem thay đổi so với bản trước.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem báo cáo tác động.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái phiên bản',
              required: true,
              hint: 'Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Duyệt hoặc Trả lại kèm lý do.',
          fields: [{ key: 'f0', label: 'Lý do trả lại', required: true, hint: 'Bắt buộc khi trả lại' }],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Đủ số người duyệt → chuyển Publisher.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Trả lại → Editor sửa.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Reviewer trùng Editor → chặn.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Đủ hai duyệt',
            'Kết quả',
            'Quyết định.',
            'Chờ duyệt Đã duyệt',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Kiểm tra quy tắc và chạy hồi quy trước khi gửi duyệt', screen: 'UC-KNW-03_s1' },
            { label: 'Xem phản ví dụ và quyết định phát hành', screen: 'UC-IMP-02_s1' },
            { label: 'Ký và phát hành Law Pack', screen: 'UC-KNW-05_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-KNW-05',
      title: 'Ký và phát hành Law Pack',
      steps: {
        s1: {
          id: 's1',
          question: 'Publisher chọn bản đã duyệt.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái phiên bản',
              required: true,
              hint: 'Đang áp dụng / Lưu trữ / Chờ duyệt / Đã thu hồi',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Thu hồi bản đã phát hành → phát hành bản thay thế', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
            { kind: 'Lỗi', text: 'Metadata hết hạn → chặn', to: 'E2' },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xác thực nhiều lớp và ký bằng khóa.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Phát hành lên Registry (Z3).',
          fields: [
            {
              key: 'f0',
              label: 'Chữ ký phát hành',
              required: true,
              hint: 'Chữ ký ngưỡng; kiểm hạn metadata',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Thiết bị tải về theo.',
          fields: [
            {
              key: 'f0',
              label: 'Hạn khóa/metadata',
              required: true,
              hint: 'Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Theo dõi tỷ lệ cài và ghi audit.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Thu hồi bản đã phát hành → phát hành bản thay thế.',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        E2: {
          id: 'E2',
          notes: [
            'Lỗi cần xử lý',
            'Metadata hết hạn → chặn.',
            'Cách xử lý · E2',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Phiên bản mới',
            'Kết quả',
            'Law Pack.',
            'Đã duyệt Đang áp dụng',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Rà soát và phê duyệt/trả lại (hai người duyệt)', screen: 'UC-KNW-04_s1' },
            { label: 'Quản lý khóa ký và hạn metadata', screen: 'UC-AUD-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-IMP-01',
      title: 'So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn hai phiên bản cần so sánh.',
          notes: ['Trước khi bắt đầu: Có hai phiên bản'],
          fields: [
            {
              key: 'f0',
              label: 'Phiên bản so sánh (từ)',
              required: true,
              hint: 'Tồn tại trong lịch sử Law Pack',
            },
            { key: 'f1', label: 'Phiên bản so sánh (đến)', required: true, hint: 'Khác phiên bản từ' },
            {
              key: 'f2',
              label: 'Chuyển nhãn trước → sau',
              required: true,
              hint: 'Ví dụ Phù hợp → Cần hỏi lại',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Không có thay đổi → báo "không tác động"', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chạy lại bộ hồ sơ mẫu tổng hợp.',
          fields: [
            {
              key: 'f0',
              label: 'Bộ hồ sơ mẫu tổng hợp',
              required: true,
              hint: 'Chỉ dữ liệu tổng hợp (SYNTHETIC DATA)',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem danh sách kết quả thay đổi.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xem phân bố tác động theo nhóm.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Gửi báo cáo cho Reviewer.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Không có thay đổi → báo "không tác động".', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Kết quả', 'Báo cáo tác động.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Soạn quy tắc và tạo phiên bản Law Pack (hai chiều thời gian)', screen: 'UC-KNW-02_s1' },
            { label: 'Xem phản ví dụ và quyết định phát hành', screen: 'UC-IMP-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-IMP-02',
      title: 'Xem phản ví dụ và quyết định phát hành',
      steps: {
        s1: {
          id: 's1',
          question: 'Xem phản ví dụ sinh ra.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Giữ bản cũ', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Đánh giá mức chấp nhận.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Quyết định phát hành hoặc giữ bản cũ.',
          fields: [
            {
              key: 'f0',
              label: 'Quyết định phát hành',
              required: true,
              hint: 'Gửi duyệt / Giữ bản hiện tại',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gửi quyết định.',
          fields: [
            {
              key: 'f0',
              label: 'Phản ví dụ được tạo',
              hint: 'Hồ sơ mẫu có nhãn đổi; cần chuyên viên rà soát',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi nhận và thông báo.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Giữ bản cũ.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Quyết định', 'Kết quả', 'Quyết định phát hành.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'So sánh hai phiên bản quy tắc trên hồ sơ mẫu tổng hợp', screen: 'UC-IMP-01_s1' },
            { label: 'Rà soát và phê duyệt/trả lại (hai người duyệt)', screen: 'UC-KNW-04_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AIS-01',
      title: 'Giám sát chất lượng AI và GuardProof',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở Giám sát AI.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Cảnh báo nghiêm trọng → tạm ngừng mô hình', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem chỉ số chất lượng và tỷ lệ GuardProof từ chối.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem cảnh báo suy giảm.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Điều tra trace trên dữ liệu tổng hợp.',
          fields: [
            {
              key: 'f0',
              label: 'Cờ dữ liệu tổng hợp',
              required: true,
              hint: 'Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi chú và gửi đề xuất.',
          fields: [
            {
              key: 'f0',
              label: 'Chỉ số đánh giá',
              required: true,
              hint: 'Tổng hợp; không chứa dữ liệu cá nhân',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Cảnh báo nghiêm trọng → tạm ngừng mô hình.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Báo cáo', 'Kết quả', 'Dashboard.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Quản lý chính sách đồng ý và bảo mật', screen: 'UC-AUD-02_s1' },
            { label: 'Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ', screen: 'UC-AIS-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AIS-02',
      title: 'Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn mô hình.',
          fields: [
            { key: 'f0', label: 'Mã mô hình', required: true, hint: 'Duy nhất; ghim phiên bản; kiểm mã băm' },
            {
              key: 'f1',
              label: 'Nhiệm vụ mô hình',
              required: true,
              hint: 'Trích xuất điều khoản / Diễn đạt / Trả lời',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Gỡ mô hình khỏi danh mục', to: 'A1' },
            { kind: 'Thay thế', text: 'Quay lại mô hình trước khi đánh giá không đạt', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Đăng ký.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái mô hình',
              required: true,
              hint: 'Đang dùng / Chờ đánh giá / Đã gỡ',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Đánh giá.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Đưa vào dùng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi audit.',
          fields: [
            {
              key: 'f0',
              label: 'Quyền vai trò mô hình ngôn ngữ',
              required: true,
              hint: 'Cho phép / Không (Diễn đạt lại, Trích xuất = Cho phép; Quyết định nhãn pháp lý, Tự bổ sung dữ kiện thiếu =…',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Gỡ mô hình khỏi danh mục.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: [
            'Trường hợp thay thế',
            'Quay lại mô hình trước khi đánh giá không đạt.',
            'Luồng thay thế · A2',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Mô hình cập nhật',
            'Kết quả',
            'Danh mục mô hình.',
            'Chờ đánh giá Đang dùng',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            {
              label: 'Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp',
              screen: 'UC-AIS-03_s1',
            },
            { label: 'Xem và điều tra nhật ký kiểm toán', screen: 'UC-AUD-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AIS-03',
      title: 'Chạy benchmark, trace và mô phỏng Radar trên dữ liệu tổng hợp',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn bộ test và mô hình.',
          fields: [
            {
              key: 'f0',
              label: 'Chỉ số đánh giá',
              required: true,
              hint: 'Tổng hợp; không chứa dữ liệu cá nhân',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chạy benchmark trên fixture tổng hợp.',
          fields: [
            {
              key: 'f0',
              label: 'Cờ dữ liệu tổng hợp',
              required: true,
              hint: 'Luôn hiển thị biểu ngữ SYNTHETIC DATA khi mô phỏng',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem trace từng ca.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'So sánh với lần trước.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu báo cáo.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', '—', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Kết quả', 'Báo cáo benchmark.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Quản lý mô hình đã đăng ký và vai trò của mô hình ngôn ngữ', screen: 'UC-AIS-02_s1' },
            { label: 'Giám sát chất lượng AI và GuardProof', screen: 'UC-AIS-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-ADM-01',
      title: 'Xem dashboard hệ thống và giám sát vận hành',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở dashboard vận hành.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Lỗi',
              text: 'Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem chỉ số sức khỏe dịch vụ, hàng đợi, lỗi.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem các cảnh báo đang mở.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Chọn sự cố để xem chi tiết.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái tài khoản',
              required: true,
              hint: 'Hoạt động / Khóa / Chờ xác minh',
            },
            { key: 'f1', label: 'Mã sự cố', required: true, hint: 'Duy nhất' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi chú và đóng cảnh báo đã xử lý.',
          fields: [{ key: 'f0', label: 'Mức độ sự cố', required: true, hint: 'Cao/Trung bình/Thấp' }],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', '—', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Không đủ quyền / grant hết hạn hoặc bị thu hồi → hiển thị trạng thái 'permission denied', không lộ nội dung, ghi nhật ký truy cập bị từ chối.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Sự cố xử lý',
            'Kết quả',
            'Dashboard vận hành (không chứa nội dung hồ sơ cá nhân).',
            '—',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký, đăng nhập & quản lý phiên theo role', screen: 'UC-AUT-02_s1' },
            { label: 'Theo dõi hàng đợi và xử lý sự cố vận hành', screen: 'UC-ADM-06_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-ADM-02',
      title: 'Quản lý tài khoản người dùng và tổ chức',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn tài khoản hoặc tổ chức.',
          fields: [
            { key: 'f0', label: 'Mã tài khoản', required: true, hint: 'Duy nhất' },
            {
              key: 'f1',
              label: 'Trạng thái tài khoản',
              required: true,
              hint: 'Hoạt động / Khóa / Chờ xác minh',
            },
            { key: 'f2', label: 'Tên tổ chức', required: true, hint: 'Duy nhất trong danh mục tổ chức' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Thêm mới hoặc sửa thông tin.',
          fields: [
            {
              key: 'f0',
              label: 'Loại tổ chức',
              required: true,
              hint: 'NGO / Công đoàn độc lập / Trung tâm hỗ trợ pháp lý / Khác',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Gán membership và trạng thái.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xác thực nhiều lớp cho thao tác nhạy cảm.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu; ghi audit.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', '—', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Danh mục cập nhật',
            'Kết quả',
            'Tài khoản.',
            'Hoạt động/Khóa',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký tổ chức và xác minh chuyên viên', screen: 'UC-ADM-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-ADM-03',
      title: 'Đăng ký tổ chức và xác minh chuyên viên',
      steps: {
        s1: {
          id: 's1',
          question: 'Tổ chức hoặc chuyên viên nộp hồ sơ.',
          fields: [
            {
              key: 'f0',
              label: 'Tư cách hành nghề/chứng nhận chuyên viên',
              hint: 'Bắt buộc với Legal Expert; file PDF/ảnh',
              type: 'file',
            },
            { key: 'f1', label: 'Tên tổ chức', required: true, hint: 'Duy nhất trong danh mục tổ chức' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Từ chối → nộp lại', to: 'A1' },
            { kind: 'Thay thế', text: 'Bổ sung hồ sơ → quay lại bước kiểm tra', to: 'A2' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Admin kiểm tra giấy tờ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Admin phê duyệt hoặc từ chối kèm lý do.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Gán role (Specialist/Manager/Legal Expert).',
          fields: [
            {
              key: 'f0',
              label: 'Role được gán',
              required: true,
              hint: 'Tập role ở Sheet 01; không tự đăng ký quyền chuyên viên/quản trị',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Thông báo kết quả; tạo nhật ký.',
          fields: [
            {
              key: 'f0',
              label: 'Trạng thái xác minh',
              required: true,
              hint: 'Chờ xác minh / Đã xác minh / Từ chối / Thu hồi',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Từ chối → nộp lại.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        A2: {
          id: 'A2',
          notes: ['Trường hợp thay thế', 'Bổ sung hồ sơ → quay lại bước kiểm tra.', 'Luồng thay thế · A2'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: [
            'Hoàn tất',
            'Tài khoản kích hoạt',
            'Kết quả',
            'Kết quả xác minh.',
            'Chờ xác minh Đã xác minh',
            'Bước tiếp theo',
          ],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Phân quyền role và permission', screen: 'UC-ADM-04_s1' },
            {
              label: 'Nộp hồ sơ xác minh tư cách chuyên viên/tổ chức và theo dõi trạng thái',
              screen: 'UC-AUT-05_s1',
            },
          ],
        },
      },
    },
    {
      code: 'UC-ADM-04',
      title: 'Phân quyền role và permission',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn tài khoản.',
          fields: [{ key: 'f0', label: 'Mã tài khoản', required: true, hint: 'Duy nhất' }],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Chọn role/permission cần gán hoặc gỡ.',
          fields: [
            {
              key: 'f0',
              label: 'Role được gán',
              required: true,
              hint: 'Tập role ở Sheet 01; không tự đăng ký quyền chuyên viên/quản trị',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Hệ thống kiểm tra tách vai (người soạn ≠ người duyệt; Admin không đọc hồ sơ cá nhân).',
          items: [
            {
              title: 'Hệ thống đang xử lý',
              sub: 'Chờ vài giây, dữ liệu của bạn không bị mất nếu có lỗi.',
              chip: 'Đang chạy',
            },
          ],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Security & Audit Admin phê duyệt thay đổi phân quyền nhạy cảm (đã chốt, xem DEC-32).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lưu; ghi audit.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', '—', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Role cập nhật', 'Kết quả', 'Phân quyền.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký tổ chức và xác minh chuyên viên', screen: 'UC-ADM-03_s1' },
            { label: 'Xem và điều tra nhật ký kiểm toán', screen: 'UC-AUD-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-ADM-05',
      title: 'Cấu hình chức năng, gói dịch vụ và thông báo hệ thống',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn nhóm cấu hình (chức năng, gói dịch vụ, thông báo hệ thống).',
          fields: [
            {
              key: 'f0',
              label: 'Cấu hình chức năng',
              required: true,
              hint: 'Khóa cấu hình + giá trị; thay đổi có audit',
            },
            {
              key: 'f1',
              label: 'Gói dịch vụ/thuê bao',
              hint: 'Gói theo số chuyên viên/dung lượng (chưa có giá chính thức)',
            },
            { key: 'f2', label: 'Nội dung thông báo hệ thống', hint: 'Không chứa dữ liệu cá nhân' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Hoàn tác về cấu hình trước', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Sửa giá trị.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem trước ảnh hưởng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xác thực và lưu.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi audit; áp dụng theo thời gian đặt.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Hoàn tác về cấu hình trước.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Cấu hình áp dụng', 'Kết quả', 'Cấu hình.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Nhận & xử lý thông báo, cảnh báo có lý do', screen: 'UC-DSH-02_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-ADM-06',
      title: 'Theo dõi hàng đợi và xử lý sự cố vận hành',
      steps: {
        s1: {
          id: 's1',
          question: 'Nhận cảnh báo hàng đợi/sự cố.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Sự cố liên quan bảo mật → chuyển', to: 'A1' },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xem chi tiết và mức độ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xử lý (thử lại, tạm dừng, chuyển hàng đợi).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xác nhận hệ thống ổn định, đóng sự cố.',
          fields: [
            { key: 'f0', label: 'Mã sự cố', required: true, hint: 'Duy nhất' },
            { key: 'f1', label: 'Mức độ sự cố', required: true, hint: 'Cao/Trung bình/Thấp' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Lập báo cáo sự cố.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Sự cố liên quan bảo mật → chuyển .', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Sự cố đóng', 'Kết quả', 'Báo cáo sự cố.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Xem dashboard hệ thống và giám sát vận hành', screen: 'UC-ADM-01_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-ADM-07',
      title: 'Quản lý danh bạ kênh hỗ trợ và tổ chức đã xác minh',
      steps: {
        s1: {
          id: 's1',
          question: 'Thêm kênh hỗ trợ/tổ chức vào danh bạ.',
          fields: [
            {
              key: 'f0',
              label: 'Kênh hỗ trợ đã xác minh (danh bạ)',
              hint: 'Liên kết tổ chức đã xác minh; hiển thị cho Rights Agent',
            },
            { key: 'f1', label: 'Tên tổ chức', required: true, hint: 'Duy nhất trong danh mục tổ chức' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Kênh không còn hoạt động → ngừng công bố', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Xác minh thông tin và vùng phục vụ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Công bố cho người dùng.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Định kỳ rà soát, cập nhật.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi audit.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Kênh không còn hoạt động → ngừng công bố.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Danh bạ', 'Kết quả', 'Danh bạ.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Đăng ký tổ chức và xác minh chuyên viên', screen: 'UC-ADM-03_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AUD-01',
      title: 'Xem và điều tra nhật ký kiểm toán',
      steps: {
        s1: {
          id: 's1',
          question: 'Mở nhật ký kiểm toán.',
          fields: [
            {
              key: 'f0',
              label: 'Sự kiện kiểm toán',
              required: true,
              hint: 'Ghi mọi truy cập đặc quyền; không sửa/xóa',
            },
            { key: 'f1', label: 'Người thực hiện', required: true, hint: 'Mã tài khoản' },
            { key: 'f2', label: 'Thời điểm', required: true, hint: 'UTC ISO 8601' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Phát hiện bất thường → mở sự cố bảo mật', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Lọc theo người dùng, sự kiện, thời gian.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Xem chi tiết (không lộ nội dung hồ sơ cá nhân).',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Đánh dấu sự kiện cần điều tra.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Xuất báo cáo kiểm toán.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Phát hiện bất thường → mở sự cố bảo mật.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Báo cáo', 'Kết quả', 'Nhật ký.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Xử lý sự cố bảo mật', screen: 'UC-AUD-04_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AUD-02',
      title: 'Quản lý chính sách đồng ý và bảo mật',
      steps: {
        s1: {
          id: 's1',
          question: 'Chọn chính sách đồng ý/bảo mật.',
          fields: [
            {
              key: 'f0',
              label: 'Chính sách đồng ý',
              required: true,
              hint: 'Có phiên bản; thay đổi có audit',
            },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Hoàn tác về phiên bản trước', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Sửa nội dung, thời hạn mặc định.',
          fields: [
            { key: 'f0', label: 'Thời hạn lưu metadata', required: true, hint: '> 0; theo chính sách' },
          ],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Trình phê duyệt theo quy định.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Áp dụng và thông báo.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi audit.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Hoàn tác về phiên bản trước.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Chính sách mới', 'Kết quả', 'Chính sách.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Quản trị chính sách Wage Radar', screen: 'UC-RAD-04_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AUD-03',
      title: 'Quản lý khóa ký và hạn metadata',
      steps: {
        s1: {
          id: 's1',
          question: 'Xem danh sách khóa ký và hạn metadata.',
          fields: [
            {
              key: 'f0',
              label: 'Hạn khóa/metadata',
              required: true,
              hint: 'Cảnh báo trước khi hết hạn (ví dụ còn 6 ngày)',
            },
            { key: 'f1', label: 'Mã khóa ký', required: true, hint: 'Khóa gốc TUF offline, chữ ký ngưỡng' },
          ],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            { kind: 'Thay thế', text: 'Khóa nghi bị lộ → thu hồi khẩn cấp', to: 'A1' },
            {
              kind: 'Lỗi',
              text: 'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA…',
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Nhận cảnh báo sắp hết hạn.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Thực hiện xoay khóa/gia hạn metadata.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Xác nhận bản mới được Registry công bố.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Ghi audit.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: ['Trường hợp thay thế', 'Khóa nghi bị lộ → thu hồi khẩn cấp.', 'Luồng thay thế · A1'],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            'Phiên hết hạn hoặc thao tác nhạy cảm → yêu cầu xác thực lại (MFA chống phishing).',
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Khóa mới', 'Kết quả', 'Khóa.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Ký và phát hành Law Pack', screen: 'UC-KNW-05_s1' },
          ],
        },
      },
    },
    {
      code: 'UC-AUD-04',
      title: 'Xử lý sự cố bảo mật',
      steps: {
        s1: {
          id: 's1',
          question: 'Nhận báo cáo/cảnh báo sự cố bảo mật.',
          fields: [{ key: 'f0', label: 'Mã sự cố', required: true, hint: 'Duy nhất' }],
          buttons: [{ label: 'Tiếp tục', to: 's2' }],
          alts: [
            {
              kind: 'Thay thế',
              text: 'Sự cố ảnh hưởng dữ liệu người dùng → thông báo người dùng (đã chốt,…',
              to: 'A1',
            },
            {
              kind: 'Lỗi',
              text: "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập",
              to: 'E1',
            },
          ],
        },
        s2: {
          id: 's2',
          question: 'Phân loại mức độ.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's1' },
            { label: 'Tiếp tục', to: 's3' },
          ],
        },
        s3: {
          id: 's3',
          question: 'Khoanh vùng và xử lý.',
          fields: [{ key: 'f0', label: 'Mức độ sự cố', required: true, hint: 'Cao/Trung bình/Thấp' }],
          buttons: [
            { label: 'Quay lại', to: 's2' },
            { label: 'Tiếp tục', to: 's4' },
          ],
        },
        s4: {
          id: 's4',
          question: 'Thông báo bên liên quan theo quy định.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's3' },
            { label: 'Tiếp tục', to: 's5' },
          ],
        },
        s5: {
          id: 's5',
          question: 'Đóng sự cố và lập báo cáo.',
          notes: ['Xem lại thông tin rồi chọn Tiếp tục.'],
          buttons: [
            { label: 'Quay lại', to: 's4' },
            { label: 'Hoàn tất', to: 'done' },
          ],
        },
        A1: {
          id: 'A1',
          notes: [
            'Trường hợp thay thế',
            'Sự cố ảnh hưởng dữ liệu người dùng → thông báo người dùng (đã chốt, xem DEC-33).',
            'Luồng thay thế · A1',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Tiếp tục theo luồng này', to: 's5' },
          ],
        },
        E1: {
          id: 'E1',
          notes: [
            'Lỗi cần xử lý',
            "Lỗi hệ thống → hiển thị 'error/retry', không mất dữ liệu đã nhập.",
            'Cách xử lý · E1',
            'Dữ liệu đã nhập được giữ lại.',
          ],
          buttons: [
            { label: 'Về bước 1', to: 's1' },
            { label: 'Thử lại', to: 's5' },
          ],
        },
        done: {
          id: 'done',
          notes: ['Hoàn tất', 'Sự cố đóng', 'Kết quả', 'Báo cáo.', '—', 'Bước tiếp theo'],
          buttons: [
            { label: 'Làm lại từ đầu', to: 's1' },
            { label: 'Xem và điều tra nhật ký kiểm toán', screen: 'UC-AUD-01_s1' },
          ],
        },
      },
    },
  ],
};
