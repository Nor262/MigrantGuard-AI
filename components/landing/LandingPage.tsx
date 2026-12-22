'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileSearch,
  Globe,
  HardDrive,
  HeartHandshake,
  Lock,
  PhoneCall,
  Scale,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { LANGUAGES, UI_DICT } from '@/lib/seed-data';
import type { SupportedLang } from '@/lib/types';

interface LandingPageProps {
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onStartSignup: () => void;
  onOpenLogin: () => void;
  onOpenLocalWorker: () => void;
  onOpenPrivilegedAuth: (role: 'specialist' | 'admin') => void;
  onOpenMobilePreview: () => void;
  onNotify: (text: string, tone?: 'ok' | 'info' | 'warn') => void;
}

const COUNTRIES_MARQUEE = [
  'Đài Loan',
  'Hàn Quốc',
  'Nhật Bản',
  'Malaysia',
  'Singapore',
  'Ả Rập Xê Út',
  'Đức',
  'Úc',
  'Việt Nam',
  'Indonesia',
  'Thái Lan',
  'Philippines',
];

const LAW_COVERAGE_ITEMS = [
  {
    code: 'TW',
    name: 'Đài Loan',
    status: 'approved' as const,
    statusLabel: 'Đã duyệt',
    version: 'Phiên bản 2026.11',
    note: 'LSA Điều 24 (tăng ca), trần khấu trừ chỗ ở, cấm giữ hộ chiếu.',
  },
  {
    code: 'KR',
    name: 'Hàn Quốc',
    status: 'approved' as const,
    statusLabel: 'Đã duyệt',
    version: 'Phiên bản 2026.11',
    note: 'Đạo luật Lao động EPS, phụ cấp ca đêm 22:00–06:00, lương tối thiểu 2026.',
  },
  {
    code: 'MY',
    name: 'Malaysia',
    status: 'approved' as const,
    statusLabel: 'Đã duyệt',
    version: 'Phiên bản 2026.11',
    note: 'Employment Act 1955 sửa đổi, hệ số tăng ca ngày thường & ngày lễ.',
  },
  {
    code: 'JP',
    name: 'Nhật Bản',
    status: 'pending' as const,
    statusLabel: 'Thiếu duyệt',
    version: '2026.12-draft',
    note: 'Đang chờ đủ chữ ký duyệt 2 người và kiểm thử hồi quy dữ liệu tổng hợp.',
  },
  {
    code: 'SG',
    name: 'Singapore',
    status: 'pending' as const,
    statusLabel: 'Thiếu duyệt',
    version: '2026.12-draft',
    note: 'Đang hoàn thiện quy tắc khấu trừ chỗ ở và thời gian nghỉ theo MOM.',
  },
  {
    code: 'SA',
    name: 'Ả Rập Xê Út',
    status: 'unsupported' as const,
    statusLabel: 'Chưa có dữ liệu',
    version: 'Chưa phát hành',
    note: 'Hệ thống giữ trạng thái chưa có gói luật, tuyệt đối không lấy luật nước khác thay thế.',
  },
];

const FAQ_ITEMS = [
  {
    q: 'Dữ liệu hợp đồng và phiếu lương của tôi được lưu ở đâu?',
    a: 'Mặc định 100% hợp đồng, nhật ký giờ làm, phiếu lương và bằng chứng nằm trên thiết bị của bạn (vùng cục bộ). Không có tài liệu nào rời khỏi máy nếu bạn chưa chủ động mở Cổng đồng ý và xác nhận từng mục được che hay chia sẻ.',
  },
  {
    q: 'Tôi có cần tạo tài khoản hay đóng phí để kiểm tra lương không?',
    a: 'Không. Bạn có thể chọn "Dùng chỉ trên máy" để đối chiếu lương 4 nguồn, niêm phong bằng chứng SHA-256 và tra cứu gói luật đã duyệt hoàn toàn miễn phí và dùng được ngay cả khi mất mạng.',
  },
  {
    q: 'Nếu thiếu một dòng số liệu trên phiếu lương thì hệ thống xử lý thế nào?',
    a: 'MigrantGuard AI áp dụng logic ba giá trị: mọi mục thiếu hoặc chưa xác nhận luôn hiển thị rõ "Chưa đủ dữ liệu" thay vì tự điền số 0 gây hiểu nhầm.',
  },
  {
    q: 'Quản trị viên hệ thống có đọc được hợp đồng hay tin nhắn hỗ trợ của tôi không?',
    a: 'Không. Kiến trúc tách biệt vai trò nghiêm ngặt ngăn hoàn toàn Quản trị hệ thống truy cập dữ liệu cá nhân hay nội dung ca hỗ trợ. Ngay cả chuyên viên hỗ trợ cũng chỉ xem được gói bằng chứng đã che thông tin trong thời hạn bạn cấp (mặc định 14 ngày) và mất quyền ngay khi bạn bấm Thu hồi.',
  },
  {
    q: 'MigrantGuard AI có phải là văn phòng luật sư không?',
    a: 'Không. Nền tảng cung cấp công cụ đối chiếu số học chính xác, tra cứu điều luật đã kiểm duyệt có nguồn/ngày hiệu lực và mẫu trao đổi lịch sự. Thông tin chỉ mang tính tham khảo, không thay thế tư vấn pháp lý chính thức.',
  },
  {
    q: 'Khi bị giữ hộ chiếu hoặc gặp tình huống nguy hiểm thì làm gì?',
    a: 'Hãy ưu tiên an toàn cá nhân và gọi ngay đường dây nóng khẩn cấp tại nơi bạn đang ở (ví dụ 1955 tại Đài Loan hoặc 1644-0644 tại Hàn Quốc). Trợ lý quyền lợi cũng tự nhận diện dấu hiệu khẩn cấp để hiển thị danh bạ hỗ trợ đã xác minh.',
  },
];

export function LandingPage({
  lang,
  onLangChange,
  onStartSignup,
  onOpenLogin,
  onOpenLocalWorker,
  onOpenPrivilegedAuth,
  onOpenMobilePreview,
  onNotify,
}: LandingPageProps) {
  const t = UI_DICT[lang];
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      onNotify('Nhập địa chỉ email hợp lệ để nhận thông báo cập nhật gói luật.', 'warn');
      return;
    }
    setNewsletterDone(true);
    setNewsletterEmail('');
    onNotify('Đã đăng ký nhận thông báo khi gói luật mới được duyệt.', 'ok');
  };

  return (
    <div className="min-h-screen bg-[#F3F6FC] text-[#2B3656]">
      {/* Section 0: Sticky 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 bg-[#F3F6FC]/90 backdrop-blur-md border-b border-[#E2E8F4]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-8">
          <BrandMark
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          />

          <nav
            aria-label="Điều hướng chính"
            className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#46567F]"
          >
            <a
              href="#features"
              className="hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0"
            >
              {t.navFeatures}
            </a>
            <a
              href="#how-it-works"
              className="hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0"
            >
              {t.navHow}
            </a>
            <a
              href="#law-coverage"
              className="hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0"
            >
              {t.navCov}
            </a>
            <a
              href="#privacy"
              className="hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0"
            >
              {t.navPriv}
            </a>
            <a
              href="#faq"
              className="hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0"
            >
              {t.navFaq}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden sm:inline-flex px-3.5 py-2 text-sm font-semibold text-[#2B3656] hover:text-[#5B84BF] transition-colors whitespace-nowrap shrink-0"
            >
              {t.login}
            </button>
            <button
              type="button"
              onClick={onStartSignup}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white text-xs sm:text-sm font-semibold mg-btn-shadow hover:opacity-95 active:scale-[0.98] transition whitespace-nowrap shrink-0"
            >
              <span>{t.startFree}</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Section 1: Hero */}
        <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-24">
          <div
            className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[#99BEE0]/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute bottom-0 -left-16 h-80 w-80 rounded-full bg-[#E8BCC8]/25 blur-3xl"
            aria-hidden="true"
          />

          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#46567F]">
                <span className="text-[#5B84BF]">{t.heroPillNew}</span>
                <span aria-hidden="true">·</span>
                <span>{t.heroPillText}</span>
                <span aria-hidden="true">·</span>
                <label className="inline-flex items-center gap-1.5">
                  <Globe size={14} className="text-[#5B84BF]" aria-hidden="true" />
                  <span className="sr-only">Chọn ngôn ngữ</span>
                  <select
                    aria-label="Chọn ngôn ngữ giao diện"
                    value={lang}
                    onChange={(e) => onLangChange(e.target.value as SupportedLang)}
                    className="bg-transparent font-semibold text-[#2B3656] focus:outline-none cursor-pointer"
                  >
                    {LANGUAGES.map((l) => (
                      <option key={l.code} value={l.code}>
                        {l.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <h1
                className="font-display font-extrabold text-[#2B3656] tracking-[-0.035em] leading-[1.05]"
                style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)', textWrap: 'balance' }}
              >
                Biết rõ quyền lao động của bạn, có bằng chứng đi kèm
              </h1>

              <p className="text-base sm:text-lg text-[#46567F] leading-relaxed max-w-xl">
                Đối chiếu bảng lương theo 4 nguồn độc lập, niêm phong bằng chứng bằng chuỗi
                SHA-256 trên chính máy của bạn và tra cứu gói luật đã kiểm duyệt theo quốc gia.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenLocalWorker}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white text-sm sm:text-base font-semibold mg-btn-shadow hover:opacity-95 active:scale-[0.98] transition whitespace-nowrap shrink-0"
                >
                  <span>{t.heroCtaPrimary}</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center justify-center px-5 py-3.5 rounded-2xl bg-white border border-[#D5DDEE] text-[#2B3656] text-sm sm:text-base font-semibold hover:bg-[#EFF4FE] active:scale-[0.98] transition whitespace-nowrap shrink-0"
                >
                  {t.heroCtaSecondary}
                </button>
                <button
                  type="button"
                  onClick={onOpenMobilePreview}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl text-[#46567F] hover:text-[#2B3656] hover:bg-white/70 text-sm font-semibold transition whitespace-nowrap shrink-0"
                >
                  <Smartphone size={16} aria-hidden="true" />
                  <span>Xem bản ứng dụng</span>
                </button>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-3 text-xs text-[#6B7794]">
                <span>Dùng được bằng 8 ngôn ngữ</span>
                <span aria-hidden="true">·</span>
                <span>Không cần tài khoản để bắt đầu</span>
                <span aria-hidden="true">·</span>
                <span>Hoạt động ngay cả khi ngoại tuyến</span>
              </div>
            </motion.div>

            {/* Hero Right Visual Card: Realistic 4-Source Payroll Check & Sealed Evidence */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-[32px] bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#46567F] mg-guilloche p-6 sm:p-8 text-white shadow-[0_28px_60px_-24px_rgba(43,54,86,0.55)]">
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/15">
                  <div>
                    <p className="text-xs font-medium text-[#99BEE0]">
                      Đối chiếu 4 nguồn · Kỳ lương 11/2026
                    </p>
                    <h2 className="font-display text-xl font-bold mt-1">
                      Hồ sơ mẫu · Đào Viên, Đài Loan
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8BCC8]">
                    <ShieldCheck size={16} aria-hidden="true" />
                    <span>Lưu cục bộ</span>
                  </span>
                </div>

                {/* Primary discrepancy readout */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                    <p className="text-xs text-[#D9EBFB]">Phải trả dự tính</p>
                    <p className="font-display text-lg xl:text-[19px] font-extrabold mt-1 tabular-nums whitespace-nowrap">
                      8.420.000 ₫
                    </p>
                    <p className="text-[11px] text-white/70 mt-1">Hợp đồng + 38h tăng ca</p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-4 border border-white/10">
                    <p className="text-xs text-[#D9EBFB]">Đã thực nhận</p>
                    <p className="font-display text-lg xl:text-[19px] font-extrabold mt-1 tabular-nums whitespace-nowrap">
                      7.180.000 ₫
                    </p>
                    <p className="text-[11px] text-white/70 mt-1">Khớp sao kê 05/12</p>
                  </div>
                  <div className="rounded-2xl bg-[#FDECEF] text-[#9B2C3F] p-4">
                    <p className="text-xs font-semibold">Chênh lệch phát hiện</p>
                    <p className="font-display text-lg xl:text-[19px] font-extrabold mt-1 tabular-nums whitespace-nowrap">
                      −1.240.000 ₫
                    </p>
                    <p className="text-[11px] font-medium mt-1">LSA Điều 24 & Điều 21</p>
                  </div>
                </div>

                {/* Floating Evidence & Contract Summary Rows */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="mg-animate-float rounded-2xl bg-white/95 text-[#2B3656] p-4 shadow-lg">
                    <div className="flex items-center justify-between text-xs text-[#6B7794]">
                      <span>Kho bằng chứng</span>
                      <span className="font-mono text-[#25775C] font-semibold">SHA-256</span>
                    </div>
                    <p className="font-semibold text-sm mt-1">
                      Bằng chứng đã niêm phong · 03/12
                    </p>
                    <p className="text-xs text-[#6B7794] mt-1">
                      3 mục liên kết chuỗi · Chưa rời khỏi thiết bị
                    </p>
                  </div>
                  <div className="mg-animate-float-delayed rounded-2xl bg-white/95 text-[#2B3656] p-4 shadow-lg">
                    <div className="flex items-center justify-between text-xs text-[#6B7794]">
                      <span>Hồ sơ hợp đồng</span>
                      <span className="text-[#9A6A12] font-semibold">2 điều cần hỏi</span>
                    </div>
                    <p className="font-semibold text-sm mt-1">
                      14 điều khoản đã tách rõ nguồn
                    </p>
                    <p className="text-xs text-[#6B7794] mt-1">
                      Phát hiện phụ lục bỏ hệ số 1.50×
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Section 2: Marquee Country Strip */}
        <section
          aria-label="Các hành lang lao động phổ biến"
          className="border-y border-[#E2E8F4] bg-white/70 py-4 overflow-hidden"
        >
          <div className="flex w-max mg-animate-marquee gap-10 text-sm font-semibold text-[#46567F]">
            {[...COUNTRIES_MARQUEE, ...COUNTRIES_MARQUEE].map((country, idx) => (
              <span key={`${country}-${idx}`} className="inline-flex items-center gap-3 shrink-0">
                <span>{country}</span>
                <span className="text-[#99BEE0]" aria-hidden="true">
                  ·
                </span>
              </span>
            ))}
          </div>
        </section>

        {/* Section 3: 4 Core Trust Metrics Strip */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-3xl border border-[#E2E8F4] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F4] mg-card-shadow">
            {[
              { value: 'Miễn phí', label: 'Cho mọi người lao động di cư' },
              { value: '8 ngôn ngữ', label: 'Việt, Anh, Indo, Thái, Tagalog, Myanmar, Khmer, Nepal' },
              { value: 'Ngoại tuyến', label: 'Tính lương & niêm phong bằng chứng không cần mạng' },
              { value: 'Mã hóa', label: 'Chuỗi băm SHA-256 & chia sẻ có hạn 14 ngày' },
            ].map((item) => (
              <div key={item.value} className="p-6">
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B3656]">
                  {item.value}
                </p>
                <p className="text-xs sm:text-sm text-[#6B7794] mt-1.5 leading-relaxed">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Asymmetric 12-Col Bento Features Grid */}
        <section id="features" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#5B84BF]">Tính năng cốt lõi</p>
            <h2
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#2B3656] mt-2"
              style={{ textWrap: 'balance' }}
            >
              Mọi công cụ để bạn tự kiểm chứng tiền lương và bảo vệ hồ sơ
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
            {/* 1. PayGuard AI (7 cols) */}
            <div className="md:col-span-6 lg:col-span-7 bg-white rounded-[28px] border border-[#E2E8F4] p-6 sm:p-7 mg-card-shadow hover:-translate-y-1 transition-transform">
              <div className="flex items-center justify-between gap-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                  <Wallet size={21} aria-hidden="true" />
                </div>
                <span className="text-xs font-semibold text-[#9B2C3F]">Chênh lệch −1.240.000 ₫</span>
              </div>
              <h3 className="font-display text-xl font-bold mt-4">
                Kiểm tra lương 4 nguồn độc lập
              </h3>
              <p className="text-sm text-[#6B7794] mt-2 leading-relaxed">
                Đối chiếu Hợp đồng, Nhật ký giờ làm (kể cả ca đêm xuyên nửa đêm), Phiếu lương và
                Sao kê chuyển khoản bằng số nguyên chính xác — thiếu số nào ghi rõ &ldquo;Chưa đủ dữ liệu&rdquo;.
              </p>
              <div className="mt-5 pt-4 border-t border-[#E2E8F4] grid grid-cols-3 gap-4 text-sm tabular-nums">
                <div>
                  <span className="text-xs text-[#6B7794] block">Phải trả</span>
                  <strong className="font-display text-lg text-[#2B3656]">8.420.000 ₫</strong>
                </div>
                <div>
                  <span className="text-xs text-[#6B7794] block">Đã nhận</span>
                  <strong className="font-display text-lg text-[#5B84BF]">7.180.000 ₫</strong>
                </div>
                <div>
                  <span className="text-xs text-[#6B7794] block">Chênh lệch</span>
                  <strong className="font-display text-lg text-[#9B2C3F]">−1.240.000 ₫</strong>
                </div>
              </div>
            </div>

            {/* 2. Legal Compass (5 cols) */}
            <div className="md:col-span-6 lg:col-span-5 bg-white rounded-[28px] border border-[#E2E8F4] p-6 sm:p-7 mg-card-shadow hover:-translate-y-1 transition-transform">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                <Scale size={21} aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold mt-4">
                Luật rõ ràng theo nơi và ngày hiệu lực
              </h3>
              <p className="text-sm text-[#6B7794] mt-2 leading-relaxed">
                Tra cứu quy định tăng ca, khấu trừ ăn ở và giữ hộ chiếu kèm nguồn luật chính thức.
                Quốc gia chưa có gói luật duyệt hai bước sẽ không bao giờ bị suy đoán thay thế.
              </p>
              <div className="mt-5 pt-4 border-t border-[#E2E8F4] text-xs text-[#46567F] space-y-1.5">
                <p>LSA Đài Loan Điều 24 · Hiệu lực 01/01/2026</p>
                <p>Đạo luật Lao động Hàn Quốc Điều 56 · Hiệu lực 01/01/2026</p>
              </div>
            </div>

            {/* 3. Evidence Vault (4 cols) */}
            <div className="md:col-span-3 lg:col-span-4 bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow hover:-translate-y-1 transition-transform">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                <Lock size={20} aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold mt-4">Kho bằng chứng niêm phong</h3>
              <p className="text-sm text-[#6B7794] mt-2 leading-relaxed">
                Gắn dấu thời gian và mã băm SHA-256 theo chuỗi. Đính chính thêm mục mới, xóa nội
                dung nhạy cảm kiểu bia mộ vẫn giữ nguyên tính toàn vẹn chuỗi.
              </p>
              <div className="mt-4 pt-3 border-t border-[#E2E8F4] text-xs font-mono text-[#46567F] flex items-center justify-between">
                <span>03/12 · Phiếu lương</span>
                <span className="text-[#25775C]">Đã khóa</span>
              </div>
            </div>

            {/* 4. Specialist Support (4 cols) */}
            <div className="md:col-span-3 lg:col-span-4 bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow hover:-translate-y-1 transition-transform">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FDECEF] text-[#9B2C3F]">
                <HeartHandshake size={20} aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold mt-4">Chuyên viên đồng hành</h3>
              <p className="text-sm text-[#6B7794] mt-2 leading-relaxed">
                Gửi gói bằng chứng đã che họ tên và số hộ chiếu tới tổ chức hỗ trợ đã xác minh.
                Mọi phản hồi đều qua danh mục 6 kiểm tra an toàn.
              </p>
              <div className="mt-4 pt-3 border-t border-[#E2E8F4] text-xs text-[#46567F]">
                Hạn chia sẻ mặc định 14 ngày · Thu hồi ngay lập tức
              </div>
            </div>

            {/* 5. Privacy Dark Card (4 cols) */}
            <div className="md:col-span-6 lg:col-span-4 rounded-[28px] bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#46567F] mg-guilloche text-white p-6 shadow-lg hover:-translate-y-1 transition-transform">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-[#E8BCC8]">
                <HardDrive size={20} aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold mt-4">Riêng tư mặc định trên máy</h3>
              <p className="text-sm text-white/80 mt-2 leading-relaxed">
                Hợp đồng và bằng chứng nằm ở thiết bị của bạn. Ngay cả quản trị viên hệ thống cũng
                bị chặn tuyệt đối không được xem hồ sơ cá nhân.
              </p>
              <div className="mt-4 pt-3 border-t border-white/15 text-xs text-[#99BEE0]">
                Cổng đồng ý có xem trước · Ra-đa lương thêm nhiễu cục bộ
              </div>
            </div>

            {/* 6. 8 Languages (5 cols) */}
            <div className="md:col-span-3 lg:col-span-5 bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow hover:-translate-y-1 transition-transform">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                <Globe size={20} aria-hidden="true" />
              </div>
              <h3 className="font-display text-xl font-bold mt-4">
                8 ngôn ngữ và mẫu trao đổi song ngữ
              </h3>
              <p className="text-sm text-[#6B7794] mt-2 leading-relaxed">
                Giao diện hỗ trợ 8 ngôn ngữ cộng đồng di cư kèm mẫu thư hỏi bộ phận Nhân sự lịch
                sự bằng tiếng Việt và tiếng Anh / ngôn ngữ sở tại.
              </p>
            </div>

            {/* 7. Contract DNA (7 cols) */}
            <div className="md:col-span-3 lg:col-span-7 bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow hover:-translate-y-1 transition-transform">
              <div className="flex items-center justify-between gap-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                  <FileSearch size={20} aria-hidden="true" />
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold">
                  <StatusLabel tone="ok" label="Đã đọc" />
                  <StatusLabel tone="warn" label="Cần hỏi lại" />
                  <StatusLabel tone="neutral" label="Chưa đủ dữ liệu" />
                </div>
              </div>
              <h3 className="font-display text-xl font-bold mt-4">
                Đọc hợp đồng và so sánh phụ lục trước khi ký
              </h3>
              <p className="text-sm text-[#6B7794] mt-2 leading-relaxed">
                Tách từng điều khoản đơn giá, làm thêm, khấu trừ chỗ ở và nghỉ phép kèm vị trí
                trang/dòng. Tự đánh dấu thay đổi bất lợi khi chủ sử dụng đưa phụ lục mới.
              </p>
            </div>
          </div>
        </section>

        {/* Section 5: 3 Steps */}
        <section id="how-it-works" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="bg-white rounded-[32px] border border-[#E2E8F4] mg-card-shadow overflow-hidden">
            <div className="px-6 sm:px-10 pt-8 pb-6 border-b border-[#E2E8F4]">
              <p className="text-xs font-semibold text-[#5B84BF]">Cách hoạt động</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B3656] mt-1">
                Ba bước đơn giản từ ghi chép hàng ngày đến đối thoại có bằng chứng
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F4]">
              {[
                {
                  num: '01',
                  title: 'Ghi lại trên máy',
                  desc: 'Lưu hợp đồng, giờ vào/ra (kể cả ca đêm), phiếu lương và ảnh chuyển khoản ngay trong kho cục bộ được niêm phong SHA-256.',
                },
                {
                  num: '02',
                  title: 'Đối chiếu rõ nguồn',
                  desc: 'Hệ thống kiểm tra số học 4 nguồn theo gói luật đã duyệt của quốc gia bạn đang làm việc và giải thích từng dòng lệch.',
                },
                {
                  num: '03',
                  title: 'Hành động an toàn',
                  desc: 'Dùng mẫu câu hỏi song ngữ lịch sự cho Nhân sự hoặc chia sẻ gói bằng chứng đã che thông tin với chuyên viên trong 14 ngày.',
                },
              ].map((step) => (
                <div key={step.num} className="p-6 sm:p-8 space-y-3">
                  <span className="font-display text-3xl font-extrabold text-[#99BEE0]">
                    {step.num}.
                  </span>
                  <h3 className="font-display text-xl font-bold text-[#2B3656]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#6B7794] leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 6: 6-Country Law Coverage */}
        <section id="law-coverage" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold text-[#5B84BF]">Phạm vi gói luật</p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#2B3656]">
                Minh bạch quốc gia nào đã duyệt, quốc gia nào chưa có dữ liệu
              </h2>
              <p className="text-sm text-[#6B7794] leading-relaxed">
                Mỗi gói luật phải qua kiểm thử hồi quy và chữ ký duyệt hai người độc lập trước khi
                được áp dụng. Khi chưa có gói luật duyệt, hệ thống nói rõ thay vì suy đoán.
              </p>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {LAW_COVERAGE_ITEMS.map((c) => (
                <div
                  key={c.code}
                  className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow hover:-translate-y-1 transition-transform flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[#2B3656]">
                        {c.name}
                      </h3>
                      <span className="font-mono text-xs text-[#6B7794]">{c.code}</span>
                    </div>
                    <div className="mt-2">
                      <StatusLabel
                        tone={
                          c.status === 'approved'
                            ? 'ok'
                            : c.status === 'pending'
                            ? 'warn'
                            : 'neutral'
                        }
                        label={c.statusLabel}
                      />
                    </div>
                    <p className="text-xs text-[#6B7794] mt-3 leading-relaxed">{c.note}</p>
                  </div>
                  <p className="text-[11px] font-mono text-[#6B7794] pt-2 border-t border-[#E2E8F4]">
                    {c.version}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 7: Data Belongs to You (Dark Trust Zone Section) */}
        <section id="privacy" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="rounded-[36px] bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#46567F] mg-guilloche text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xl">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold text-[#E8BCC8]">Kiến trúc 4 vùng dữ liệu</p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                Dữ liệu thuộc về bạn — không gửi ngầm, thu hồi bất cứ lúc nào
              </h2>
              <ul className="space-y-2.5 text-sm text-white/85">
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="text-[#5DBB9C] mt-0.5 shrink-0" />
                  <span>Mặc định lưu hoàn toàn trên thiết bị của người lao động.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="text-[#5DBB9C] mt-0.5 shrink-0" />
                  <span>Chia sẻ qua Cổng đồng ý có chọn trường che và hạn mặc định 14 ngày.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle2 size={17} className="text-[#5DBB9C] mt-0.5 shrink-0" />
                  <span>Quản trị viên chỉ thấy thống kê vận hành và gói luật, không xem ca cá nhân.</span>
                </li>
              </ul>
              <button
                type="button"
                onClick={onStartSignup}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#E8BCC8] text-[#2B3656] font-semibold text-sm hover:opacity-95 transition"
              >
                <span>Tạo hồ sơ riêng tư</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                {
                  title: 'Trên máy của bạn',
                  sub: 'Vùng cục bộ',
                  desc: 'Hợp đồng, nhật ký giờ làm, phiếu lương, sổ chi phí và chuỗi bằng chứng SHA-256.',
                },
                {
                  title: 'Chia sẻ có hạn',
                  sub: 'Cổng đồng ý',
                  desc: 'Chỉ gửi đúng các mục bạn chọn sau khi che danh tính; thu hồi 1 chạm khóa quyền lập tức.',
                },
                {
                  title: 'Ẩn danh có nhiễu',
                  sub: 'Ra-đa lương',
                  desc: 'Thêm nhiễu cục bộ trên thiết bị trước khi gửi; nhóm ít hơn k người tự động ẩn hoàn toàn.',
                },
                {
                  title: 'Có dấu vết kiểm toán',
                  sub: 'Minh bạch hệ thống',
                  desc: 'Mọi truy cập ca, duyệt gói luật 2 người và từ chối trái phép đều ghi nhật ký chỉ đọc.',
                },
              ].map((z) => (
                <div
                  key={z.title}
                  className="rounded-3xl bg-white/10 border border-white/15 p-5 space-y-2"
                >
                  <p className="text-xs font-semibold text-[#99BEE0]">{z.sub}</p>
                  <h3 className="font-display text-lg font-bold">{z.title}</h3>
                  <p className="text-xs text-white/80 leading-relaxed">{z.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 8: Other Two Roles (Specialist & Admin) */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-7 mg-card-shadow flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                  <UserCheck size={20} aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold">
                  Dành cho Chuyên viên hỗ trợ &amp; Tổ chức xã hội
                </h3>
                <p className="text-sm text-[#6B7794] leading-relaxed">
                  Tiếp nhận ca có quyền chia sẻ hợp lệ, kiểm chứng mã băm bằng chứng, rà soát mốc
                  chuyển chủ và phản hồi an toàn qua danh mục 6 điểm kiểm tra.
                </p>
                <ul className="text-sm text-[#343F5C] space-y-1.5 pt-1">
                  <li>· Tự động khóa truy cập ngay khi người lao động thu hồi quyền</li>
                  <li>· Kiểm chứng cam kết SHA-256 mà không cần lộ giấy tờ gốc</li>
                  <li>· Chuyển tuyến chuyên gia pháp lý cho tình huống phức tạp</li>
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPrivilegedAuth('specialist')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-[#D5DDEE] bg-white text-sm font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                >
                  <span>Cổng Chuyên viên hỗ trợ</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-7 mg-card-shadow flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                  <Building2 size={20} aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold">
                  Dành cho Quản trị tri thức &amp; Vận hành hệ thống
                </h3>
                <p className="text-sm text-[#6B7794] leading-relaxed">
                  Quản trị gói luật với quy trình duyệt 2 người bắt buộc, mô phỏng tác động pháp lý
                  trên dữ liệu tổng hợp, cấu hình sàn k-ẩn danh và theo dõi nhật ký kiểm toán.
                </p>
                <ul className="text-sm text-[#343F5C] space-y-1.5 pt-1">
                  <li>· Chặn tự duyệt gói luật do chính mình soạn thảo</li>
                  <li>· Tuyệt đối không truy cập hồ sơ cá nhân người lao động</li>
                  <li>· Xác minh tổ chức hỗ trợ và quản lý khóa ký phát hành</li>
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPrivilegedAuth('admin')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-[#D5DDEE] bg-white text-sm font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                >
                  <span>Cổng Quản trị hệ thống</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 9: Illustrative Scenarios (Explicitly Labeled) */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#5B84BF]">Tình huống thực tế thường gặp</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B3656] mt-1">
                Cách công cụ hỗ trợ trong từng giai đoạn đi làm xa nhà
              </h2>
            </div>
            <p className="text-xs font-medium text-[#6B7794]">
              Ví dụ minh họa, không phải lời chứng thực thật
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                quote:
                  '“Tôi chụp phiếu lương và đối chiếu với 38 giờ tăng ca đã ghi mỗi tối. Bảng tính chỉ rõ khoản khấu trừ ký túc xá vượt trần hợp đồng nên tôi gửi câu hỏi lịch sự cho Nhân sự và được giải thích lại ngay.”',
                meta: 'Tình huống mẫu · Công nhân điện tử tại Đài Loan',
              },
              {
                quote:
                  '“Trước khi ký phụ lục mới, tôi đưa vào mục So sánh phụ lục và thấy hệ số làm thêm giờ bị đổi thành thỏa thuận nội bộ. Tôi lưu bằng chứng và hỏi chuyên viên mà không phải lộ tên thật.”',
                meta: 'Tình huống mẫu · Lao động cơ khí tại Hàn Quốc',
              },
              {
                quote:
                  '“Vợ ở quê chỉ cần xem lịch gửi tiền và khoản nợ còn lại. Tôi mở quyền chia sẻ gia đình chỉ đọc mục tài chính trong 14 ngày, còn hợp đồng vẫn giữ riêng trên máy.”',
                meta: 'Tình huống mẫu · Chia sẻ gia đình có giới hạn',
              },
            ].map((item) => (
              <div
                key={item.meta}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-[#343F5C] leading-relaxed">{item.quote}</p>
                <p className="text-xs font-semibold text-[#6B7794] pt-3 border-t border-[#E2E8F4]">
                  {item.meta}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 10: Mobile App Showcase */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="rounded-[32px] bg-[#2B3656] mg-guilloche text-white p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold text-[#99BEE0]">Ứng dụng di động ngoại tuyến</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                Ghi giờ làm và niêm phong ảnh ngay tại nhà máy
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                Khóa PIN 6 chữ số, sinh trắc học trên thiết bị và giải thích rõ từng quyền hệ điều
                hành — từ chối quyền vẫn dùng được đầy đủ tính năng.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenMobilePreview}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-[#2B3656] text-sm font-semibold hover:bg-[#EFF4FE] transition"
              >
                <Smartphone size={16} aria-hidden="true" />
                <span>Mở trải nghiệm di động</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onNotify('Ứng dụng hỗ trợ cài đặt trực tiếp trên trình duyệt di động (App Store & Google Play sẽ cập nhật sau khi phát hành chính thức).', 'info')
                }
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition"
              >
                <span>App Store / Google Play</span>
              </button>
            </div>
          </div>
        </section>

        {/* Section 11: FAQ Accordion */}
        <section id="faq" className="max-w-[920px] mx-auto px-5 sm:px-8 py-12 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold text-[#5B84BF]">Câu hỏi thường gặp</p>
            <h2 className="font-display text-3xl font-extrabold text-[#2B3656]">
              Giải đáp minh bạch trước khi bạn bắt đầu
            </h2>
          </div>
          <div className="bg-white rounded-3xl border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow overflow-hidden">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFE] transition-colors"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#2B3656]">
                      {item.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`text-[#5B84BF] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-[#46567F] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 12: Final CTA Banner */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="rounded-[36px] bg-gradient-to-r from-[#DBD4E6] via-[#E8BCC8] to-[#99BEE0] p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#2B3656] tracking-tight">
                Bắt đầu bảo vệ bảng lương và bằng chứng ngay hôm nay
              </h2>
              <p className="text-sm sm:text-base text-[#343F5C]">
                Miễn phí cho người lao động, không yêu cầu tải giấy tờ lên máy chủ.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onStartSignup}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#2B3656] text-white text-sm font-semibold mg-btn-shadow hover:opacity-95 transition"
              >
                <span>Tạo hồ sơ miễn phí</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center px-5 py-3.5 rounded-2xl bg-white text-[#2B3656] text-sm font-semibold hover:bg-[#EFF4FE] transition"
              >
                <span>{t.login}</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Section 13: Quiet Footer + Emergency Banner + Legal Disclaimer */}
      <footer className="mt-12 bg-white border-t border-[#E2E8F4]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 space-y-10">
          {/* Emergency Helpline Banner */}
          <div className="rounded-2xl bg-[#FDECEF] border border-[#E8BCC8] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldAlert size={20} className="text-[#9B2C3F] mt-0.5 shrink-0" />
              <p className="text-sm text-[#9B2C3F]">
                <strong>Cần giúp đỡ khẩn cấp?</strong> Nếu bạn đang gặp nguy hiểm, bị giữ hộ chiếu
                hoặc bị đe dọa, hãy gọi ngay đường dây nóng bảo vệ lao động tại nơi bạn đang ở
                (Đài Loan: 1955 · Hàn Quốc: 1644-0644) trước khi xử lý hồ sơ trên ứng dụng.
              </p>
            </div>
            <a
              href="tel:1955"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#9B2C3F] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:opacity-90"
            >
              <PhoneCall size={14} aria-hidden="true" />
              <span>Gọi 1955</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <BrandMark />
              <p className="text-sm text-[#6B7794] leading-relaxed max-w-sm">
                Nền tảng trí tuệ quyền lao động xuyên biên giới, ưu tiên lưu cục bộ và đối chiếu
                bằng chứng minh bạch cho người lao động di cư.
              </p>
              <form onSubmit={handleNewsletter} className="flex items-center gap-2 max-w-sm">
                <label htmlFor="mg-newsletter" className="sr-only">
                  Email nhận thông báo cập nhật gói luật
                </label>
                <input
                  id="mg-newsletter"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Email nhận thông báo gói luật mới"
                  className="flex-1 h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                />
                <button
                  type="submit"
                  className="h-11 px-4 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  {newsletterDone ? 'Đã đăng ký' : 'Đăng ký'}
                </button>
              </form>
            </div>

            {[
              {
                heading: 'Sản phẩm',
                links: ['Kiểm tra lương', 'Đọc hợp đồng', 'Kho bằng chứng', 'Luật theo nơi', 'Chuyên viên hỗ trợ'],
              },
              {
                heading: 'Tài nguyên',
                links: ['Hướng dẫn bắt đầu', 'Quyền người lao động', 'Mẫu hỏi Nhân sự', 'Danh bạ khẩn cấp'],
              },
              {
                heading: 'Minh bạch & Pháp lý',
                links: ['Nguyên tắc dữ liệu Z0–Z3', 'Điều khoản sử dụng', 'Chính sách quyền riêng tư', 'Tuyên bố miễn trừ'],
              },
            ].map((col) => (
              <div key={col.heading} className="space-y-3">
                <h3 className="text-xs font-bold text-[#2B3656]">{col.heading}</h3>
                <ul className="space-y-2 text-sm text-[#6B7794]">
                  {col.links.map((label) => (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() =>
                          onNotify(`Mở mục "${label}" trực tiếp trong không gian làm việc MigrantGuard AI.`, 'info')
                        }
                        className="hover:text-[#2B3656] transition-colors text-left"
                      >
                        {label}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-[#E2E8F4] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#6B7794]">
            <p>© 2026 MigrantGuard AI · Thông tin chỉ mang tính tham khảo, không thay thế tư vấn pháp lý.</p>
            <div className="inline-flex items-center gap-2">
              <Sparkles size={13} className="text-[#5B84BF]" aria-hidden="true" />
              <select
                aria-label="Ngôn ngữ chân trang"
                value={lang}
                onChange={(e) => onLangChange(e.target.value as SupportedLang)}
                className="bg-transparent font-medium text-[#2B3656] focus:outline-none"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
