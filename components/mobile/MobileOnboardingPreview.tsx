'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  Bell,
  Camera,
  CheckCircle2,
  Delete,
  FileImage,
  Fingerprint,
  FolderLock,
  Globe,
  HeartHandshake,
  Home,
  LayoutGrid,
  Plus,
  Scale,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { LANGUAGES } from '@/lib/seed-data';
import type { SupportedLang } from '@/lib/types';

interface MobileOnboardingPreviewProps {
  open: boolean;
  onClose: () => void;
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onEnterWorkspace: () => void;
}

const INTRO_SLIDES = [
  {
    icon: FolderLock,
    title: 'Giữ bằng chứng ở một nơi',
    desc: 'Mọi ảnh hợp đồng, phiếu lương và tin nhắn tăng ca được niêm phong SHA-256 trên máy bạn.',
  },
  {
    icon: Wallet,
    title: 'Kiểm tra lương trong vài giây',
    desc: 'Đối chiếu 4 nguồn tự động, tính đúng ca đêm xuyên nửa đêm và không đoán thay số thiếu.',
  },
  {
    icon: Scale,
    title: 'Luật rõ ràng, có nguồn',
    desc: 'Chỉ dùng gói luật đã duyệt hai người theo quốc gia và ngày hiệu lực.',
  },
  {
    icon: HeartHandshake,
    title: 'Có người đồng hành khi cần',
    desc: 'Chia sẻ gói bằng chứng đã che tên thật cho chuyên viên trong 14 ngày, thu hồi 1 chạm.',
  },
];

type MobileStep =
  | 'splash'
  | 'intro'
  | 'language'
  | 'pin'
  | 'biometrics'
  | 'permissions'
  | 'home';

export function MobileOnboardingPreview({
  open,
  onClose,
  lang,
  onLangChange,
  onEnterWorkspace,
}: MobileOnboardingPreviewProps) {
  const [step, setStep] = useState<MobileStep>('splash');
  const [introIdx, setIntroIdx] = useState(0);
  const [pin, setPin] = useState('');
  const [perms, setPerms] = useState({
    notifications: true,
    camera: false,
    files: true,
  });
  const [quickAddOpen, setQuickAddOpen] = useState(false);

  if (!open) return null;

  const pushDigit = (d: string) => {
    if (pin.length >= 6) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 6) {
      setTimeout(() => setStep('biometrics'), 180);
    }
  };

  const ActiveIntroIcon = INTRO_SLIDES[introIdx].icon;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B3656]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Trải nghiệm ứng dụng di động MigrantGuard AI"
    >
      <div className="relative flex flex-col items-center gap-3">
        <div className="w-[390px] max-w-[94vw] flex items-center justify-between text-white text-xs px-1">
          <span className="font-semibold">Khung ứng dụng di động · 390×844</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng khung xem trước di động"
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25"
          >
            <X size={14} />
            <span>Đóng</span>
          </button>
        </div>

        {/* Phone viewport */}
        <div className="w-[390px] max-w-[94vw] h-[740px] max-h-[84vh] rounded-[40px] bg-[#F3F6FC] border-[6px] border-[#2B3656] shadow-2xl overflow-hidden flex flex-col relative">
          {/* Status bar */}
          <div className="h-9 px-6 bg-[#2B3656] text-white text-[11px] font-mono flex items-center justify-between shrink-0">
            <span>09:41</span>
            <span className="text-[#99BEE0]">MigrantGuard · Z0</span>
          </div>

          <div className="flex-1 overflow-y-auto relative">
            <AnimatePresence mode="wait">
              {step === 'splash' && (
                <motion.div
                  key="splash"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full bg-gradient-to-b from-[#2B3656] via-[#343F5C] to-[#46567F] mg-guilloche text-white p-8 flex flex-col items-center justify-between text-center"
                >
                  <div className="pt-12 space-y-4 flex flex-col items-center">
                    <div className="h-20 w-20 rounded-3xl bg-white/15 border border-white/20 flex items-center justify-center mg-animate-float">
                      <ShieldCheck size={40} className="text-[#E8BCC8]" />
                    </div>
                    <BrandMark inverted size="lg" />
                    <p className="text-sm text-white/80 max-w-[260px]">
                      Biết rõ quyền lao động của bạn, có bằng chứng đi kèm.
                    </p>
                  </div>
                  <div className="w-full space-y-3 pb-4">
                    <button
                      type="button"
                      onClick={() => setStep('intro')}
                      className="w-full h-12 rounded-2xl bg-white text-[#2B3656] font-semibold text-sm"
                    >
                      Bắt đầu khám phá
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep('home')}
                      className="w-full text-xs text-[#99BEE0] font-semibold"
                    >
                      Bỏ qua vào màn hình chính
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'intro' && (
                <motion.div
                  key={`intro-${introIdx}`}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  className="h-full p-6 flex flex-col justify-between bg-white"
                >
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => setStep('language')}
                      className="text-xs font-semibold text-[#5B84BF]"
                    >
                      Bỏ qua
                    </button>
                  </div>

                  <div className="text-center space-y-4 px-3">
                    <div className="mx-auto h-20 w-20 rounded-3xl bg-[#EFF4FE] text-[#5B84BF] flex items-center justify-center">
                      <ActiveIntroIcon size={36} />
                    </div>
                    <h3 className="font-display text-2xl font-extrabold text-[#2B3656]">
                      {INTRO_SLIDES[introIdx].title}
                    </h3>
                    <p className="text-sm text-[#6B7794] leading-relaxed">
                      {INTRO_SLIDES[introIdx].desc}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-center gap-2">
                      {INTRO_SLIDES.map((_, i) => (
                        <span
                          key={i}
                          className={`h-2 rounded-full transition-all ${
                            i === introIdx ? 'w-6 bg-[#2B3656]' : 'w-2 bg-[#D5DDEE]'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        if (introIdx < INTRO_SLIDES.length - 1) {
                          setIntroIdx((i) => i + 1);
                        } else {
                          setStep('language');
                        }
                      }}
                      className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
                    >
                      {introIdx < INTRO_SLIDES.length - 1 ? 'Tiếp theo' : 'Chọn ngôn ngữ'}
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'language' && (
                <motion.div
                  key="lang"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 space-y-4 bg-white min-h-full flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-[#5B84BF]">
                      <Globe size={18} />
                      <span className="text-xs font-semibold">8 ngôn ngữ hỗ trợ</span>
                    </div>
                    <h3 className="font-display text-2xl font-extrabold text-[#2B3656]">
                      Chọn ngôn ngữ của bạn
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      {LANGUAGES.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => onLangChange(l.code)}
                          className={`p-3 rounded-2xl border text-left text-xs font-semibold transition ${
                            lang === l.code
                              ? 'bg-[#2B3656] text-white border-[#2B3656]'
                              : 'bg-[#F8FAFE] text-[#2B3656] border-[#E2E8F4]'
                          }`}
                        >
                          {l.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPin('');
                      setStep('pin');
                    }}
                    className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
                  >
                    Tiếp tục · Đặt mã PIN
                  </button>
                </motion.div>
              )}

              {step === 'pin' && (
                <motion.div
                  key="pin"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-6 bg-white min-h-full flex flex-col justify-between"
                >
                  <div className="text-center space-y-3">
                    <button
                      type="button"
                      onClick={() => setStep('language')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#6B7794] float-left"
                    >
                      <ArrowLeft size={14} /> Quay lại
                    </button>
                    <div className="clear-both pt-2">
                      <h3 className="font-display text-xl font-extrabold text-[#2B3656]">
                        Tạo mã PIN khóa ứng dụng
                      </h3>
                      <p className="text-xs text-[#6B7794] mt-1">
                        Nhập 6 chữ số để bảo vệ kho bằng chứng trên máy.
                      </p>
                    </div>
                    <div className="flex justify-center gap-3 py-4">
                      {[0, 1, 2, 3, 4, 5].map((i) => (
                        <span
                          key={i}
                          className={`h-3.5 w-3.5 rounded-full border ${
                            i < pin.length
                              ? 'bg-[#2B3656] border-[#2B3656]'
                              : 'bg-white border-[#99BEE0]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => pushDigit(d)}
                        className="h-14 rounded-2xl bg-[#F3F6FC] text-[#2B3656] font-display text-xl font-bold hover:bg-[#EFF4FE] active:scale-95 transition"
                      >
                        {d}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setStep('biometrics')}
                      aria-label="Bỏ qua PIN dùng sinh trắc học"
                      className="h-14 rounded-2xl bg-[#EFF4FE] text-[#5B84BF] flex items-center justify-center"
                    >
                      <Fingerprint size={20} />
                    </button>
                    <button
                      type="button"
                      onClick={() => pushDigit('0')}
                      className="h-14 rounded-2xl bg-[#F3F6FC] text-[#2B3656] font-display text-xl font-bold hover:bg-[#EFF4FE]"
                    >
                      0
                    </button>
                    <button
                      type="button"
                      onClick={() => setPin((p) => p.slice(0, -1))}
                      aria-label="Xóa chữ số PIN"
                      className="h-14 rounded-2xl bg-[#F3F6FC] text-[#6B7794] flex items-center justify-center"
                    >
                      <Delete size={18} />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'biometrics' && (
                <motion.div
                  key="bio"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-6 bg-white min-h-full flex flex-col justify-between text-center"
                >
                  <div className="pt-12 space-y-4">
                    <div className="mx-auto h-16 w-16 rounded-3xl bg-[#EFF4FE] text-[#5B84BF] flex items-center justify-center">
                      <Fingerprint size={32} />
                    </div>
                    <h3 className="font-display text-2xl font-extrabold text-[#2B3656]">
                      Mở khóa bằng vân tay hoặc khuôn mặt?
                    </h3>
                    <p className="text-sm text-[#6B7794]">
                      Giúp mở nhanh kho bằng chứng khi cần mà vẫn giữ dữ liệu riêng tư trên máy.
                    </p>
                  </div>
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setStep('permissions')}
                      className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
                    >
                      Bật vân tay hoặc khuôn mặt
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep('permissions')}
                      className="w-full h-11 rounded-2xl border border-[#D5DDEE] text-[#2B3656] text-xs font-semibold"
                    >
                      Không, dùng mã PIN
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 'permissions' && (
                <motion.div
                  key="perms"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-6 bg-white min-h-full flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <h3 className="font-display text-2xl font-extrabold text-[#2B3656]">
                      Quyền truy cập thiết bị
                    </h3>
                    <p className="text-xs text-[#6B7794]">
                      Mỗi quyền đều giải thích rõ mục đích. Từ chối bất kỳ quyền nào vẫn không chặn
                      việc dùng ứng dụng.
                    </p>

                    {[
                      {
                        key: 'notifications' as const,
                        icon: Bell,
                        title: 'Thông báo nhắc ghi giờ',
                        desc: 'Nhắc kiểm tra bảng lương và hạn quyền chia sẻ sắp hết.',
                      },
                      {
                        key: 'camera' as const,
                        icon: Camera,
                        title: 'Máy ảnh (chỉ khi bạn bấm chụp)',
                        desc: 'Chụp ảnh phiếu lương hoặc hợp đồng. Không bao giờ tự chụp ngầm.',
                      },
                      {
                        key: 'files' as const,
                        icon: FileImage,
                        title: 'Tệp và ảnh',
                        desc: 'Chọn ảnh có sẵn trên máy để niêm phong vào kho bằng chứng.',
                      },
                    ].map((p) => {
                      const Icon = p.icon;
                      const enabled = perms[p.key];
                      return (
                        <div
                          key={p.key}
                          className="p-3.5 rounded-2xl border border-[#E2E8F4] flex items-center justify-between gap-3"
                        >
                          <div className="flex items-start gap-3">
                            <Icon size={18} className="text-[#5B84BF] mt-0.5 shrink-0" />
                            <div>
                              <p className="text-xs font-bold text-[#2B3656]">{p.title}</p>
                              <p className="text-[11px] text-[#6B7794] mt-0.5">{p.desc}</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            role="switch"
                            aria-checked={enabled}
                            aria-label={p.title}
                            onClick={() =>
                              setPerms((prev) => ({ ...prev, [p.key]: !prev[p.key] }))
                            }
                            className={`w-11 h-6 rounded-full p-0.5 transition shrink-0 ${
                              enabled ? 'bg-[#5DBB9C]' : 'bg-[#D5DDEE]'
                            }`}
                          >
                            <span
                              className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                                enabled ? 'translate-x-5' : 'translate-x-0'
                              }`}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('home')}
                    className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
                  >
                    Vào ứng dụng
                  </button>
                </motion.div>
              )}

              {step === 'home' && (
                <motion.div
                  key="home"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 space-y-4 pb-24"
                >
                  <div className="rounded-3xl bg-gradient-to-br from-[#2B3656] to-[#46567F] text-white p-5 space-y-2">
                    <p className="text-xs text-[#99BEE0]">Tổng quan kỳ 11/2026 · Đài Loan</p>
                    <p className="font-display text-2xl font-extrabold tabular-nums">
                      −1.240.000 ₫
                    </p>
                    <p className="text-xs text-white/80">
                      Phát hiện 2 điểm chênh lệch cần đối chiếu (15h tăng ca + khấu trừ chỗ ở).
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E2E8F4] p-4 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#2B3656]">Kho bằng chứng cục bộ</span>
                      <span className="text-[#25775C] font-semibold inline-flex items-center gap-1">
                        <CheckCircle2 size={13} /> 3/3 hợp lệ
                      </span>
                    </div>
                    <p className="text-xs text-[#6B7794]">
                      Ảnh phiếu lương T11, tin nhắn tổ trưởng ca đêm, hợp đồng gốc trang 1–3.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterWorkspace();
                    }}
                    className="w-full h-12 rounded-2xl bg-[#5B84BF] text-white font-semibold text-sm"
                  >
                    Mở đầy đủ trên giao diện Web
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Add bottom sheet */}
            {quickAddOpen && step === 'home' && (
              <div className="absolute inset-0 bg-[#2B3656]/50 flex items-end z-20">
                <div className="w-full bg-white rounded-t-3xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-bold text-base">Thêm nhanh</h4>
                    <button
                      type="button"
                      onClick={() => setQuickAddOpen(false)}
                      aria-label="Đóng thêm nhanh"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  {[
                    'Ghi giờ làm ca hôm nay',
                    'Thêm hợp đồng hoặc phiếu lương',
                    'Lưu ảnh bằng chứng SHA-256',
                    'Hỏi trợ lý quyền lợi',
                  ].map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => {
                        setQuickAddOpen(false);
                        onClose();
                        onEnterWorkspace();
                      }}
                      className="w-full text-left px-4 py-3 rounded-2xl bg-[#F8FAFE] hover:bg-[#EFF4FE] text-sm font-medium text-[#2B3656]"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Mobile 4-Tab Bar + Center Quick Add (visible on Home step) */}
          {step === 'home' && (
            <div className="h-16 bg-white border-t border-[#E2E8F4] px-3 flex items-center justify-around shrink-0">
              <button type="button" className="flex flex-col items-center text-[10px] font-semibold text-[#2B3656]">
                <Home size={18} />
                <span>Tổng quan</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEnterWorkspace();
                }}
                className="flex flex-col items-center text-[10px] font-medium text-[#6B7794]"
              >
                <Wallet size={18} />
                <span>Lương</span>
              </button>
              <button
                type="button"
                onClick={() => setQuickAddOpen(true)}
                aria-label="Thêm nhanh"
                className="-mt-6 h-12 w-12 rounded-2xl bg-[#2B3656] text-white shadow-lg flex items-center justify-center"
              >
                <Plus size={22} />
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEnterWorkspace();
                }}
                className="flex flex-col items-center text-[10px] font-medium text-[#6B7794]"
              >
                <FolderLock size={18} />
                <span>Bằng chứng</span>
              </button>
              <button
                type="button"
                onClick={() => setStep('splash')}
                className="flex flex-col items-center text-[10px] font-medium text-[#6B7794]"
              >
                <LayoutGrid size={18} />
                <span>Xem lại</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
