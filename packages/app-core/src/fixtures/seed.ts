import { hashSecret } from '../auth.js';
import type { Row, Values } from '../model.js';
import type { Db } from '../store.js';

const rows = (name: string, list: Values[]): Row[] =>
  list.map((values, index) => ({ id: `${name}-${list.length - index}`, ...values }));

const table = (name: string, keys: string, lines: (string | number | boolean | null)[][]): Row[] => {
  const columns = keys.split(' ');
  return rows(
    name,
    lines.map((line) => Object.fromEntries(columns.map((key, i) => [key, line[i] ?? null]))),
  );
};

const two = (n: number) => String(n).padStart(2, '0');

function shifts(): Row[] {
  const list: (string | null)[][] = [];
  const ends = ['17:00', '17:30', '19:00', '19:30', '17:00', '18:00'];
  for (let day = 24; day >= 1; day -= 1) {
    if (day % 7 === 6) continue;
    list.push([
      `${two(day)}/11/2026`,
      '08:00',
      ends[day % ends.length]!,
      day % 9 === 3 ? 'Ca đêm' : '',
      'Đã ghi',
    ]);
  }
  return table('shifts', 'date start end note state', list);
}

function evidence(): Row[] {
  const kinds = ['Phiếu lương', 'Ảnh', 'Tin nhắn', 'Hợp đồng'];
  const names = ['Phiếu lương', 'Ảnh bảng chấm công', 'Tin nhắn chủ nhà', 'Trang hợp đồng'];
  return table(
    'evidence',
    'name kind date hash state',
    Array.from({ length: 24 }, (_, i) => {
      const day = 30 - i;
      return [
        `${names[i % 4]} ${two(day)}/11`,
        kinds[i % 4]!,
        `${two(day)}/11/2026`,
        hashSecret('evidence', String(i)).slice(0, 8),
        i === 2 ? 'Có đính chính' : 'Đã niêm phong',
      ];
    }),
  );
}

export function seed(): Db {
  return {
    users: [],
    session: [],
    settings: [
      {
        id: 'settings',
        displayName: 'Nguyễn Thị Lan',
        uiLanguage: 'Tiếng Việt',
        workLanguage: 'Tiếng Anh',
        recordCurrency: 'USD',
        currency: 'USD',
        timezone: 'GMT+8',
        channel: 'Trong ứng dụng',
        notifyPay: true,
        notifyShare: true,
        notifyLaw: true,
        radarWage: true,
        radarLate: true,
        radarHousing: false,
        shareDefault: true,
        sharePreview: true,
        anonReports: false,
        phase: 'Đang làm việc',
        recoveryCreated: '25/11/2026',
        remit: 600,
      },
    ],
    contexts: table('contexts', 'country region industry residence from to state', [
      ['Nước A', 'Vùng 1', 'Sản xuất', 'Giấy phép lao động', '03/2025', '', 'Đang áp dụng'],
      ['Quê nhà', '', '', '', '01/2023', '02/2025', 'Đã kết thúc'],
    ]),
    contracts: [{ id: 'contract', base: 1200, hourly: 7.5, otText: 'Hệ số 1,5', housing: 'Có', months: 24 }],
    documents: table('documents', 'name kind date state', [
      ['Hợp đồng lao động', 'Hợp đồng', '03/2025', 'Đã đọc'],
      ['Phụ lục 1', 'Phụ lục', '06/2026', 'Đã đọc'],
      ['Phiếu lương T10', 'Phiếu lương', '10/2026', 'Cần xác nhận số liệu'],
    ]),
    payslips: table('payslips', 'period base otHours otPay housing meal locked', [
      ['Tháng 11/2026', 1200, 15, 112, 260, 50, false],
      ['Tháng 10/2026', 1200, 12, 135, 180, 50, true],
      ['Tháng 9/2026', 1200, 8, 90, 180, 50, true],
    ]),
    shifts: shifts(),
    corrections: table('corrections', 'event before after reason date', [
      ['12/11 ca đêm', '10,5 giờ', '10 giờ', 'Ghi nhầm giờ nghỉ', '02/12/2026'],
    ]),
    evidence: evidence(),
    amendments: table('amendments', 'item field value reason date', [
      ['Tin nhắn chủ nhà 28/11', 'Ngày nhận', '27/11', 'Ghi nhầm ngày', '01/12/2026'],
    ]),
    expenses: table('expenses', 'date name kind amount', [
      ['10/11/2026', 'Ăn uống', 'Sinh hoạt', 160],
      ['08/11/2026', 'Gửi về nhà', 'Gửi tiền', 600],
      ['05/11/2026', 'Tiền thuê chỗ ở', 'Chỗ ở', 210],
      ['04/11/2026', 'Vé xe tháng', 'Đi lại', 45],
      ['02/11/2026', 'Phí dịch vụ', 'Phí dịch vụ', 30],
    ]),
    loans: table('loans', 'name remaining monthly note', [
      ['Phí tuyển dụng', 1600, 100, 'Còn 16 tháng'],
      ['Vay gia đình', 800, 0, 'Không lãi'],
    ]),
    offers: table('offers', 'name country base recruit housing pack', [
      ['Đề nghị A', 'Nước A', 1200, null, 'Công ty lo', 'Đủ gói đã duyệt'],
      ['Đề nghị B', 'Nước B', 1450, 800, 'Tự thuê', 'Đủ gói đã duyệt'],
      ['Đề nghị C', 'Nước C', 1100, 300, 'Công ty lo', 'Chưa có gói'],
    ]),
    scenario: [
      { id: 'scenario', base: 1200, otHours: 15, hourly: 7.5, housing: null, debt: 1600, remit: 600 },
    ],
    grants: table('grants', 'who item until state', [
      ['Tổ chức hỗ trợ A', 'Gói hồ sơ ca #214', '28/12/2026', 'Đang hiệu lực'],
      ['Nguyễn Văn Hùng (anh)', 'Nợ còn lại', '15/01/2027', 'Đang hiệu lực'],
      ['Nguyễn Văn Hùng (anh)', 'Kế hoạch gửi tiền', '15/01/2027', 'Đang hiệu lực'],
    ]),
    invites: table('invites', 'from items until state', [['Nguyễn Thị Lan', 3, '15/01/2027', 'Chờ trả lời']]),
    myCases: table('myCases', 'code topic state note', [
      ['#214', 'Khấu trừ chỗ ở', 'Chờ bạn', 'Chờ bạn bổ sung'],
      ['#198', 'Phiếu lương thiếu', 'Đã phản hồi', 'Chuyên viên đã trả lời'],
      ['#176', 'Hợp đồng', 'Đã đóng', 'Đã đóng'],
    ]),
    caseMessages: table('caseMessages', 'code from text at', [
      ['#214', 'me', 'Em đã gửi trang 3 hợp đồng.', '11/12/2026'],
      ['#214', 'them', 'Chị gửi giúp ảnh phiếu lương tháng 10 và trang 3 của hợp đồng nhé.', '11/12/2026'],
    ]),
    chat: table('chat', 'from text source', [
      [
        'them',
        'Theo quy tắc làm thêm giờ của Nước A, giờ làm thêm tính hệ số 1,5. Phiếu lương của bạn đang tính 1,0 nên có thể đang thiếu tiền.',
        'Điều 98 · gói quy tắc 2026.11',
      ],
      ['me', 'Phiếu lương tháng này thiếu tiền làm thêm giờ, tôi nên làm gì?', ''],
    ]).reverse(),
    notifications: table('notifications', 'role title sub at group read go', [
      [
        'worker',
        'Kỳ lương tháng 11 lệch 1 khoản',
        'Vì sao bạn thấy: kết quả kiểm tra lương có khoản chưa khớp',
        '09:12',
        'Cần làm',
        false,
        'kiem-tra-luong',
      ],
      [
        'worker',
        'Quyền xem của chuyên viên còn 3 ngày',
        'Vì sao: bạn đã chia sẻ gói hồ sơ cho Tổ chức hỗ trợ A',
        'Hôm qua',
        'Hạn quyền chia sẻ',
        false,
        'chia-se-gia-dinh',
      ],
      [
        'worker',
        'Gói luật đã cập nhật 2026.11',
        'Vì sao: có quy tắc mới ảnh hưởng hợp đồng của bạn',
        '12/12',
        'Gói luật',
        false,
        'luat-doi',
      ],
      [
        'worker',
        'Chuyên viên cần thêm ảnh phiếu lương',
        'Vì sao: ca hỗ trợ #214 đang chờ bạn',
        '11/12',
        'Hỗ trợ',
        false,
        'ca-ho-tro',
      ],
      [
        'specialist',
        'Ca mới #221 được giao cho bạn',
        'Ưu tiên cao · quyền đọc còn 3 ngày',
        '08:40',
        'Ca mới',
        false,
        'khong-gian-ho-tro',
      ],
      [
        'specialist',
        'Quyền đọc ca #214 còn 12 ngày',
        'Người dùng có thể gia hạn hoặc thu hồi',
        'Hôm qua',
        'Quyền đọc',
        false,
        'ho-so-kiem-chung',
      ],
      [
        'specialist',
        'Người dùng đã bổ sung phiếu lương',
        'Ca #214',
        '11/12',
        'Cần bổ sung',
        true,
        'ung-dung-chuyen-vien',
      ],
      [
        'operator',
        'Sự cố SC-014 đang điều tra',
        'Đăng nhập thất bại nhiều lần',
        '08:40',
        'Cảnh báo',
        false,
        'su-co-bao-mat',
      ],
      [
        'operator',
        'Metadata registry còn 6 ngày',
        'Cần gia hạn',
        'Hôm qua',
        'Cảnh báo',
        false,
        'khoa-va-chu-ky',
      ],
    ]),
    activity: table('activity', 'area text at', [
      ['pay', 'Thêm phiếu lương T11', '30/11/2026'],
      ['log', 'Ghi giờ 12/11', '12/11/2026'],
    ]),
    devices: table('devices', 'name last current', [
      ['Điện thoại này', 'Hôm nay', true],
      ['Trình duyệt máy tính', '08/12/2026', false],
    ]),
    law: table('law', 'country topic keywords answer source', [
      [
        'Nước A',
        'Giữ hộ chiếu',
        'hộ chiếu giấy tờ giữ passport',
        'Người sử dụng lao động không được giữ giấy tờ tùy thân của người lao động.',
        'Điều 12, Bộ luật lao động A · gói 2026.11',
      ],
      [
        'Nước A',
        'Trả lương đúng hạn',
        'lương chậm trả đúng hạn',
        'Lương phải được trả đúng hạn đã ghi trong hợp đồng.',
        'Điều 15, Bộ luật lao động A · gói 2026.11',
      ],
      [
        'Nước A',
        'Làm thêm giờ',
        'làm thêm giờ tăng ca hệ số',
        'Giờ làm thêm được tính hệ số 1,5 so với giờ thường.',
        'Điều 98, Bộ luật lao động A · gói 2026.11',
      ],
      [
        'Nước A',
        'Hợp đồng',
        'hợp đồng bản sao ngôn ngữ ký',
        'Bạn được nhận bản hợp đồng bằng ngôn ngữ bạn hiểu.',
        'Điều 8, Bộ luật lao động A · gói 2026.11',
      ],
    ]),
    channels: table('channels', 'name country language kind hours contact state', [
      [
        'Tổ chức hỗ trợ lao động A',
        'Nước A',
        'Tiếng Việt, tiếng Anh',
        'Tiền lương',
        '09:00–17:00',
        '+0000000001',
        'Đã xác minh',
      ],
      ['Hội cộng đồng B', 'Nước A', 'Tiếng Việt', 'Đời sống', 'Thứ 7, CN', '+0000000002', 'Đã xác minh'],
      ['Văn phòng luật C', 'Nước B', 'Tiếng Anh', 'Pháp lý', '10:00–16:00', '+0000000003', 'Chờ xác minh'],
    ]),
    radar: table('radar', 'segment signal trend count', [
      ['Sản xuất · Vùng 1 · Q4', 'Chậm trả lương', 'Tăng nhẹ', 34],
      ['Xây dựng · Vùng 2 · Q4', 'Khấu trừ chỗ ở', 'Cao', 27],
      ['Dịch vụ · Vùng 1 · Q4', 'Phí tuyển dụng', 'Chưa rõ', 9],
    ]),
    verification: [
      {
        id: 'verification',
        org: 'Tổ chức hỗ trợ lao động A',
        group: 'Chuyên viên hỗ trợ',
        file: 'chung-nhan-hanh-nghe.pdf',
        expires: '30/06/2027',
        state: 'Chưa nộp',
      },
    ],
    cases: table('cases', 'code topic priority owner days state question grantedItems', [
      [
        '#221',
        'Khấu trừ chỗ ở',
        'Cao',
        '',
        3,
        'Đang xử lý',
        'Khấu trừ chỗ ở 18% lương có phù hợp quy tắc không?',
        'Hợp đồng trang 3, Kiểm tra lương T11',
      ],
      [
        '#219',
        'Phiếu lương thiếu',
        'Trung bình',
        'Khoa',
        12,
        'Chờ xác minh',
        'Chủ không đưa phiếu lương tháng 10.',
        'Phiếu lương T11',
      ],
      [
        '#214',
        'Hợp đồng phụ lục',
        'Trung bình',
        'Mai',
        12,
        'Đang xử lý',
        'Phụ lục mới bỏ hệ số làm thêm.',
        'Hợp đồng, Phiếu lương T10 T11, Kiểm tra lương',
      ],
      [
        '#209',
        'Giờ làm thêm',
        'Thấp',
        'Khoa',
        20,
        'Đang xử lý',
        'Giờ làm thêm chưa được tính.',
        'Nhật ký giờ làm',
      ],
      [
        '#205',
        'Phí tuyển dụng',
        'Trung bình',
        'Dũng',
        7,
        'Đã trả lời',
        'Ai chịu phí tuyển dụng?',
        'Biên nhận phí',
      ],
      ['#198', 'Phiếu lương thiếu', 'Thấp', 'Khoa', 0, 'Đã đóng', 'Thiếu phiếu lương.', ''],
      ['#176', 'Hợp đồng', 'Thấp', 'Mai', 0, 'Đã đóng', 'Hỏi về hợp đồng.', ''],
      [
        '#170',
        'Giờ làm thêm',
        'Trung bình',
        'Khoa',
        5,
        'Đã mở lại',
        'Tính lại giờ làm thêm.',
        'Nhật ký giờ làm',
      ],
    ]),
    transfers: table('transfers', 'code from to reason date', [
      ['#209', 'Mai', 'Khoa', 'Mai nghỉ phép', '10/12/2026'],
    ]),
    opinions: table('opinions', 'code text state', [
      ['#205', 'Phí tuyển dụng do bên tuyển dụng chịu theo quy tắc đã duyệt.', 'Đã gửi'],
    ]),
    notes: table('notes', 'code text at', []),
    members: table('members', 'name email group open', [
      ['Khoa', 'khoa.tran@demo.test', 'Chuyên viên', 9],
      ['Mai', 'mai.pham@demo.test', 'Case Manager', 7],
      ['Dũng', 'dung.do@demo.test', 'Legal Expert', 4],
    ]),
    applicants: table('applicants', 'name org group state expires note', [
      ['Trần Minh Khoa', 'Tổ chức hỗ trợ lao động A', 'Chuyên viên', 'Chờ xác minh', '30/06/2027', ''],
      ['Phạm Mai', 'Hội cộng đồng B', 'Case Manager', 'Cần bổ sung', '12/05/2027', ''],
      ['Đỗ Dũng', 'Văn phòng luật C', 'Legal Expert', 'Hết hạn', '01/10/2026', ''],
    ]),
    roleChanges: table('roleChanges', 'user role by state', [
      ['Phạm Mai', 'Knowledge Reviewer', 'Lê Quang Huy (khác)', 'Chờ duyệt'],
    ]),
    countries: table('countries', 'country pack language ocr state', [
      ['Nước A', '2026.11', 'Tiếng Anh, Việt', 'Đủ', 'Đã duyệt'],
      ['Nước B', '2026.12-rc1', 'Tiếng Anh', 'Một phần', 'Đang kiểm thử'],
      ['Nước C', '', '', 'Chưa có', 'Chưa có gói'],
    ]),
    sources: table('sources', 'name kind year url', [
      ['Bộ luật lao động A', 'Luật', '2019', 'https://example.test/luat-a'],
      ['Nghị định khấu trừ A', 'Văn bản dưới luật', '2024', 'https://example.test/nghi-dinh-a'],
    ]),
    rules: table('rules', 'code name version state value status', [
      ['OT_01', 'Làm thêm giờ', '2.3', 'Đang dùng', 1.5, 'Đang dùng'],
      ['KHAU_TRU_01', 'Khấu trừ chỗ ở', '1.4', 'Chờ duyệt', 15, 'Chờ duyệt'],
      ['NGHI_PHEP_01', 'Nghỉ phép', '1.0', 'Bản nháp', 12, 'Bản nháp'],
    ]),
    releases: table('releases', 'code change affected state', [
      ['OT_01', 'Thêm nghỉ bù', '~1.200 (ước tính)', 'Chờ duyệt'],
      ['KHAU_TRU_01', 'Đổi mức tối đa', '~800 (ước tính)', 'Đang mô phỏng'],
    ]),
    radarPolicy: [
      {
        id: 'radarPolicy',
        k: 20,
        epsilon: 'Theo chính sách đã duyệt',
        cycle: 'Hằng quý',
        groups: 'Ngành × vùng × kỳ',
        state: 'Đang áp dụng',
      },
    ],
    policies: table('policies', 'name version effective state', [
      ['Đồng ý chia sẻ hồ sơ', '3.1', '01/11/2026', 'Đang áp dụng'],
      ['Đồng ý tham gia Ra-đa', '2.0', '01/11/2026', 'Đang áp dụng'],
      ['Đồng ý chia sẻ hồ sơ', '3.2', '01/01/2027', 'Chờ duyệt'],
    ]),
    features: table('features', 'name basic org phase', [
      ['Support Workspace', false, true, 'MVP'],
      ['Dựng lại quyền lợi', false, false, 'Nâng cấp'],
      ['Legal Impact Lab', false, false, 'Nâng cấp'],
      ['Ra-đa lương', true, true, 'MVP'],
    ]),
    templates: table('templates', 'name languages state', [
      ['Nhắc kỳ lương', '6 bản dịch', 'Đang dùng'],
      ['Quyền sắp hết hạn', '6 bản dịch', 'Đang dùng'],
    ]),
    opsQueue: table('opsQueue', 'name kind level due owner state', [
      ['Gói luật 2026.12-rc1 chờ duyệt', 'Tri thức', 'Trung bình', 'Hôm nay', 'Huy', 'Đang xử lý'],
      ['Hồ sơ xác minh quá 3 ngày', 'Xác minh', 'Cao', 'Hôm nay', '', 'Chờ'],
      ['Khóa metadata còn 6 ngày', 'Khóa ký', 'Thấp', 'Thứ 6', 'Security', 'Chờ'],
    ]),
    incidents: [{ id: 'SC-014', step: 1 }],
    accountLocks: [],
    lawRules: [],
    incidentLog: table('incidentLog', 'text at by', [
      ['Bắt đầu điều tra', '14/12 09:05', 'Huy'],
      ['Tiếp nhận', '14/12 08:40', 'Security'],
    ]),
    keys: table('keys', 'name use expires state', [
      ['signer-1', 'Chữ ký gói luật', '14/02/2027', 'Đang dùng'],
      ['signer-2', 'Chữ ký gói luật', '14/02/2027', 'Đang dùng'],
      ['meta-root', 'Metadata registry', '21/12/2026', 'Sắp hết hạn'],
    ]),
    aiFlags: table('aiFlags', 'question reason rule state', [
      ['Làm thêm giờ ngày lễ', 'Trích sai điều', 'OT_01', 'Đang rà soát'],
      ['Giữ giấy tờ', 'Thiếu nguồn', '', 'Chờ'],
    ]),
    flowRuns: [],
  };
}
