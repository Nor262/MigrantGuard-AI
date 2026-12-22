'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Fingerprint,
  HardDrive,
  KeyRound,
  Lock,
  Mail,
  Shield,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';
import { getPasswordStrength, validateSignupInput } from '@/lib/security';
import type { AuthUser, DataMode, JourneyStage, SupportedLang } from '@/lib/types';

export type AuthScreenMode =
  | 'login'
  | 'signup_1'
  | 'signup_2'
  | 'signup_3'
  | 'signup_4'
  | 'signup_done'
  | 'forgot_1'
  | 'forgot_2'
  | 'forgot_3'
  | 'recover'
  | 'passkey'
  | 'privileged';

interface PrivilegedRoleStatus {
  admin: { configuredByEnv: boolean; claimed: boolean };
  specialist: { configuredByEnv: boolean; claimed: boolean };
}

interface AuthFlowProps {
  initialMode?: AuthScreenMode;
  initialPrivilegedRole?: 'specialist' | 'admin';
  lang: SupportedLang;
  onBackLanding: () => void;
  onEnterLocalOnly: (profile: Partial<AuthUser>) => void;
  onAuthenticated: (user: AuthUser, token: string) => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

export function AuthFlow({
  initialMode = 'login',
  initialPrivilegedRole = 'specialist',
  lang,
  onBackLanding,
  onEnterLocalOnly,
  onAuthenticated,
  onNotify,
}: AuthFlowProps) {
  const [mode, setMode] = useState<AuthScreenMode>(initialMode);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Preserved form inputs across errors (MO_TA_GIAO_DIEN §9)
  const [displayName, setDisplayName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // OTP & Recovery
  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpHint, setOtpHint] = useState<string | null>(null);
  const [generatedPhrase, setGeneratedPhrase] = useState<string | null>(null);
  const [pendingSession, setPendingSession] = useState<{ user: AuthUser; token: string } | null>(null);

  // Work context (Step 3/4)
  const [countryCode, setCountryCode] = useState('TW');
  const [currency, setCurrency] = useState('VND');
  const [stage, setStage] = useState<JourneyStage>('working');
  const [dataMode, setDataMode] = useState<DataMode>('local_only');

  // Forgot password & Recovery phrase
  const [forgotContact, setForgotContact] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotOtpHint, setForgotOtpHint] = useState<string | null>(null);
  const [forgotNewPw, setForgotNewPw] = useState('');
  const [recoveryContact, setRecoveryContact] = useState('');
  const [recoveryPhrase, setRecoveryPhrase] = useState('');

  // Specialist / Admin Server Claim or Login
  const [privRole, setPrivRole] = useState<'specialist' | 'admin'>(initialPrivilegedRole);
  const [privPasscode, setPrivPasscode] = useState('');
  const [privStatus, setPrivStatus] = useState<PrivilegedRoleStatus>({
    admin: { configuredByEnv: false, claimed: false },
    specialist: { configuredByEnv: false, claimed: false },
  });

  useEffect(() => {
    let active = true;
    fetch('/api/auth')
      .then((r) => r.json())
      .then((data) => {
        if (active && data?.privilegedStatus) {
          setPrivStatus(data.privilegedStatus);
        }
      })
      .catch(() => {
        // Ignore offline check
      });
    return () => {
      active = false;
    };
  }, []);

  const strength = getPasswordStrength(password);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!contact.trim()) {
      setError('Nhập email hoặc số điện thoại của bạn.');
      return;
    }
    if (password.length < 6) {
      setError('Mật khẩu chưa đúng. Kiểm tra lại hoặc chọn Quên mật khẩu.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', contact, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Đăng nhập không thành công.');
        return;
      }
      onAuthenticated(data.user, data.token);
    } catch {
      setError('Không kết nối được máy chủ. Bạn vẫn có thể chọn Dùng chỉ trên máy.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignupStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const localCheck = validateSignupInput({ contact, password, acceptedTerms });
    if (!localCheck.valid) {
      setError(localCheck.error ?? 'Kiểm tra lại thông tin đăng ký.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'signup',
          displayName: displayName || 'Người lao động',
          contact,
          password,
          acceptedTerms,
          countryCode,
          currency,
          stage,
          dataMode,
          language: lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Không thể tạo tài khoản.');
        return;
      }
      setPendingSession({ user: data.user, token: data.token });
      if (data.otpPreviewCode) {
        setOtpHint(String(data.otpPreviewCode));
      }
      if (data.recoveryPhrase) {
        setGeneratedPhrase(String(data.recoveryPhrase));
      }
      setMode('signup_2');
    } catch {
      setError('Lỗi mạng khi tạo tài khoản. Bạn có thể chọn Dùng chỉ trên máy.');
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const code = otpDigits.join('');
    if (!/^\d{6}$/.test(code)) {
      setError('Nhập đủ 6 chữ số của mã.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify-otp', contact, code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Mã xác minh chưa đúng.');
        return;
      }
      setMode('signup_3');
    } finally {
      setBusy(false);
    }
  };

  const handleOtpInput = (idx: number, val: string) => {
    const clean = val.replace(/\D/g, '');
    if (clean.length === 6) {
      setOtpDigits(clean.split(''));
      return;
    }
    const next = [...otpDigits];
    next[idx] = clean.slice(-1);
    setOtpDigits(next);
  };

  const handleFinishSignup = () => {
    if (pendingSession) {
      onAuthenticated(
        {
          ...pendingSession.user,
          countryCode,
          currency,
          stage,
          dataMode,
          language: lang,
        },
        pendingSession.token
      );
    } else {
      onEnterLocalOnly({
        displayName: displayName || 'Người lao động (Cục bộ)',
        countryCode,
        currency,
        stage,
        dataMode: 'local_only',
        language: lang,
      });
    }
  };

  const handlePrivilegedSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const currentStatus = privStatus[privRole];
    const isClaimFlow = !currentStatus.configuredByEnv && !currentStatus.claimed;

    if (privPasscode.length < (isClaimFlow ? 10 : 8)) {
      setError(
        isClaimFlow
          ? 'Mật khẩu thiết lập lần đầu cần tối thiểu 10 ký tự.'
          : 'Nhập mã truy cập đã thiết lập (tối thiểu 8 ký tự).'
      );
      return;
    }

    setBusy(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: isClaimFlow ? 'claim-privileged' : 'privileged-login',
          role: privRole,
          passcode: privPasscode,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Xác thực vai trò không thành công.');
        return;
      }
      if (data.privilegedStatus) setPrivStatus(data.privilegedStatus);
      onNotify(
        isClaimFlow
          ? `Đã thiết lập khóa bảo mật và mở không gian ${privRole === 'admin' ? 'Quản trị hệ thống' : 'Chuyên viên hỗ trợ'}.`
          : 'Đăng nhập thành công.',
        'ok'
      );
      onAuthenticated(data.user, data.token);
    } catch {
      setError('Không thể kết nối máy chủ xác thực.');
    } finally {
      setBusy(false);
    }
  };

  const handlePasskeyWorker = () => {
    setError(null);
    onNotify('Mở không gian cục bộ trên thiết bị này mà không gửi dữ liệu lên máy chủ.', 'info');
    onEnterLocalOnly({
      displayName: 'Người lao động (Cục bộ)',
      countryCode: 'TW',
      currency: 'VND',
      stage: 'working',
      dataMode: 'local_only',
      language: lang,
    });
  };

  const handleRecoverySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!recoveryContact.trim()) {
      setError('Nhập email hoặc số điện thoại gắn với hồ sơ của bạn.');
      return;
    }
    const words = recoveryPhrase.trim().split(/\s+/).filter(Boolean);
    if (words.length !== 12) {
      setError('Cụm từ khôi phục gồm 12 từ.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'recover-phrase',
          contact: recoveryContact,
          phrase: recoveryPhrase,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? 'Khôi phục không thành công.');
        return;
      }
      onAuthenticated(data.user, data.token);
    } finally {
      setBusy(false);
    }
  };

  const currentPrivStatus = privStatus[privRole];
  const isPrivClaimMode = !currentPrivStatus.configuredByEnv && !currentPrivStatus.claimed;

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Split Visual Column (Hidden on <=1100px per MO_TA_GIAO_DIEN §9.1) */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#46567F] mg-guilloche text-white p-10">
        <BrandMark inverted onClick={onBackLanding} />

        <div className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur-md p-7 space-y-5">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8BCC8]/20 text-[#E8BCC8]">
            <ShieldCheck size={24} aria-hidden="true" />
          </div>
          <h2 className="font-display text-2xl font-extrabold leading-snug">
            Hồ sơ lao động nằm trên máy của bạn trước tiên
          </h2>
          <p className="text-sm text-white/80 leading-relaxed">
            Bạn có thể dùng chế độ cục bộ mà không cần tạo tài khoản, hoặc tạo tài khoản bảo vệ
            bằng mật khẩu và cụm từ khôi phục để chia sẻ có hạn 14 ngày khi cần chuyên viên hỗ trợ.
          </p>
          <div className="space-y-2 pt-2 border-t border-white/15 text-xs text-[#D9EBFB]">
            <p>· Tự đăng ký luôn cấp quyền người lao động an toàn</p>
            <p>· Không lưu phiên đăng nhập trong bộ nhớ trình duyệt dễ bị đánh cắp</p>
            <p>· Chuyên viên &amp; Quản trị xác thực riêng biệt với khóa máy chủ</p>
          </div>
        </div>

        <p className="text-xs text-white/60">
          MigrantGuard AI · Thông tin tham khảo, không thay thế tư vấn pháp lý.
        </p>
      </aside>

      {/* Right Split Form Column */}
      <section className="lg:col-span-7 flex flex-col justify-center items-center px-5 py-8 sm:px-10">
        <div className="w-full max-w-[440px] space-y-6">
          <div className="flex items-center justify-between gap-4">
            <button
              type="button"
              onClick={onBackLanding}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#46567F] hover:text-[#2B3656] transition-colors"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>Trang chủ</span>
            </button>

            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F3F6FC] border border-[#E2E8F4]">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('login');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  mode !== 'privileged'
                    ? 'bg-white text-[#2B3656] shadow-sm'
                    : 'text-[#6B7794] hover:text-[#2B3656]'
                }`}
              >
                Người lao động
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('privileged');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                  mode === 'privileged'
                    ? 'bg-white text-[#2B3656] shadow-sm'
                    : 'text-[#6B7794] hover:text-[#2B3656]'
                }`}
              >
                Chuyên viên / Quản trị
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FDECEF] border border-[#E8BCC8] px-4 py-3 text-sm text-[#9B2C3F] flex items-start gap-2.5"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* LOGIN */}
          {mode === 'login' && (
            <motion.form
              key="login"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleLogin}
              className="space-y-4"
            >
              <div>
                <h1 className="font-display text-3xl font-extrabold text-[#2B3656]">Đăng nhập</h1>
                <p className="text-sm text-[#6B7794] mt-1">
                  Mở không gian đối chiếu lương và kho bằng chứng của bạn.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-contact" className="text-xs font-semibold text-[#343F5C]">
                  Email hoặc số điện thoại
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7794]" />
                  <input
                    id="login-contact"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="lan@example.com hoặc +84..."
                    className="w-full h-13 pl-10 pr-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF] focus:ring-4 focus:ring-[#99BEE0]/25"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-pw" className="text-xs font-semibold text-[#343F5C]">
                  Mật khẩu
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7794]" />
                  <input
                    id="login-pw"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập mật khẩu của bạn"
                    className="w-full h-13 pl-10 pr-12 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF] focus:ring-4 focus:ring-[#99BEE0]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7794] hover:text-[#2B3656]"
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[#46567F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#2B3656]"
                  />
                  <span>Ghi nhớ trên thiết bị này</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('forgot_1');
                  }}
                  className="font-semibold text-[#5B84BF] hover:underline"
                >
                  Quên mật khẩu?
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-13 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow hover:opacity-95 disabled:opacity-50 transition"
              >
                {busy ? 'Đang xác thực...' : 'Đăng nhập'}
              </button>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('passkey');
                  }}
                  className="h-11 rounded-2xl border border-[#D5DDEE] bg-white text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] inline-flex items-center justify-center gap-1.5"
                >
                  <Fingerprint size={15} />
                  <span>Dùng khóa Passkey</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onEnterLocalOnly({
                      displayName: 'Chị Lan (Cục bộ)',
                      countryCode: 'TW',
                      currency: 'VND',
                      stage: 'working',
                      dataMode: 'local_only',
                      language: lang,
                    })
                  }
                  className="h-11 rounded-2xl border border-[#D5DDEE] bg-[#EFF4FE] text-xs font-semibold text-[#2B3656] hover:bg-[#D9EBFB] inline-flex items-center justify-center gap-1.5"
                >
                  <HardDrive size={15} />
                  <span>Dùng chỉ trên máy</span>
                </button>
              </div>

              <p className="text-center text-sm text-[#6B7794] pt-2">
                Chưa có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('signup_1');
                  }}
                  className="font-semibold text-[#5B84BF] hover:underline"
                >
                  Đăng ký miễn phí
                </button>
              </p>
            </motion.form>
          )}

          {/* SIGNUP STEP 1/4 */}
          {mode === 'signup_1' && (
            <motion.form
              key="signup_1"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handleSignupStep1}
              className="space-y-4"
            >
              <div>
                <p className="text-xs font-semibold text-[#5B84BF]">Bước 1 / 4 · Tạo tài khoản</p>
                <h1 className="font-display text-3xl font-extrabold text-[#2B3656] mt-1">
                  Tạo hồ sơ người lao động
                </h1>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="su-name" className="text-xs font-semibold text-[#343F5C]">
                  Tên hiển thị (không bắt buộc — nên dùng biệt danh)
                </label>
                <input
                  id="su-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ví dụ: Chị Lan, Minh T."
                  className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="su-contact" className="text-xs font-semibold text-[#343F5C]">
                  Email hoặc số điện thoại
                </label>
                <input
                  id="su-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="ten@example.com hoặc +84912345678"
                  className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="su-pw" className="text-xs font-semibold text-[#343F5C]">
                  Mật khẩu (tối thiểu 10 ký tự)
                </label>
                <div className="relative">
                  <input
                    id="su-pw"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Nhập tối thiểu 10 ký tự"
                    className="w-full h-12 pl-4 pr-12 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7794]"
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <div className="flex items-center justify-between text-xs pt-1">
                  <div className="flex gap-1.5 flex-1 mr-3">
                    {[1, 2, 3, 4].map((bar) => (
                      <div
                        key={bar}
                        className={`h-1.5 flex-1 rounded-full ${
                          strength.score >= bar
                            ? strength.score >= 3
                              ? 'bg-[#5DBB9C]'
                              : 'bg-[#E7B24C]'
                            : 'bg-[#E2E8F4]'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-semibold text-[#46567F]">{strength.label}</span>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#46567F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#2B3656]"
                />
                <span>
                  Tôi hiểu dữ liệu mặc định lưu trên thiết bị và thông tin trên MigrantGuard AI chỉ
                  mang tính tham khảo, không thay thế tư vấn pháp lý.
                </span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow hover:opacity-95 disabled:opacity-50"
              >
                {busy ? 'Đang tạo tài khoản...' : 'Tiếp tục'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('signup_3');
                }}
                className="w-full h-11 rounded-2xl border border-[#D5DDEE] bg-[#EFF4FE] text-xs font-semibold text-[#2B3656] hover:bg-[#D9EBFB]"
              >
                Dùng chỉ trên máy (không cần tài khoản)
              </button>

              <p className="text-center text-sm text-[#6B7794]">
                Đã có tài khoản?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('login');
                  }}
                  className="font-semibold text-[#5B84BF] hover:underline"
                >
                  Đăng nhập
                </button>
              </p>
            </motion.form>
          )}

          {/* SIGNUP STEP 2/4: OTP */}
          {mode === 'signup_2' && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div>
                <p className="text-xs font-semibold text-[#5B84BF]">Bước 2 / 4 · Mã xác minh</p>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656] mt-1">
                  Nhập mã xác minh 6 chữ số
                </h1>
                <p className="text-xs text-[#6B7794] mt-1">
                  Đã gửi tới {contact}. Mã có hiệu lực trong 10 phút.
                </p>
                {otpHint && (
                  <p className="mt-2 text-xs font-mono text-[#25775C] bg-[#DDF3EA] px-3 py-1.5 rounded-xl inline-block">
                    Mã xác minh phiên hiện tại: {otpHint}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-6 gap-2">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    aria-label={`Chữ số ${idx + 1}`}
                    value={digit}
                    onChange={(e) => handleOtpInput(idx, e.target.value)}
                    className="h-14 text-center font-display text-2xl font-bold rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] focus:outline-none focus:border-[#5B84BF]"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
              >
                Xác minh
              </button>

              <div className="flex items-center justify-between text-xs text-[#5B84BF] font-semibold">
                <button
                  type="button"
                  onClick={() => setMode('signup_1')}
                  className="hover:underline"
                >
                  Đổi email hoặc số điện thoại
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (otpHint) setOtpDigits(otpHint.split(''));
                  }}
                  className="hover:underline"
                >
                  Điền nhanh mã phiên
                </button>
              </div>
            </form>
          )}

          {/* SIGNUP STEP 3/4: Work Context */}
          {mode === 'signup_3' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#5B84BF]">Bước 3 / 4 · Nơi làm việc</p>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656] mt-1">
                  Bạn đang làm việc ở đâu?
                </h1>
                <p className="text-xs text-[#6B7794] mt-1">
                  Giúp chọn đúng gói luật đã duyệt. Bạn có thể bỏ qua bước này.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="su-country" className="text-xs font-semibold text-[#343F5C]">
                  Quốc gia nơi làm việc
                </label>
                <select
                  id="su-country"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                >
                  <option value="TW">Đài Loan (Gói luật đã duyệt)</option>
                  <option value="KR">Hàn Quốc (Gói luật đã duyệt)</option>
                  <option value="MY">Malaysia (Gói luật đã duyệt)</option>
                  <option value="JP">Nhật Bản (Đang chờ duyệt)</option>
                  <option value="SG">Singapore (Đang chờ duyệt)</option>
                  <option value="SA">Ả Rập Xê Út (Chưa có dữ liệu)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="su-currency" className="text-xs font-semibold text-[#343F5C]">
                  Tiền tệ hiển thị
                </label>
                <select
                  id="su-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                >
                  <option value="VND">VND (₫)</option>
                  <option value="TWD">TWD (Đài tệ)</option>
                  <option value="KRW">KRW (Won)</option>
                  <option value="JPY">JPY (Yên)</option>
                  <option value="MYR">MYR (Ringgit)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#343F5C] block">
                  Giai đoạn hành trình
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['pre_departure', 'Trước khi sang'],
                      ['contract_signing', 'Ký hợp đồng'],
                      ['working', 'Đang làm việc'],
                      ['wage_and_rights', 'Lương và quyền'],
                      ['returning', 'Về nước'],
                    ] as const
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setStage(val)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                        stage === val
                          ? 'bg-[#2B3656] text-white border-[#2B3656]'
                          : 'bg-white text-[#46567F] border-[#D5DDEE] hover:bg-[#EFF4FE]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('signup_4')}
                  className="flex-1 h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
                >
                  Tiếp tục
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup_4')}
                  className="px-4 h-12 rounded-2xl border border-[#D5DDEE] text-xs font-semibold text-[#46567F]"
                >
                  Bỏ qua bước này
                </button>
              </div>
            </div>
          )}

          {/* SIGNUP STEP 4/4: Data Mode */}
          {mode === 'signup_4' && (
            <div className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#5B84BF]">Bước 4 / 4 · Cách lưu dữ liệu</p>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656] mt-1">
                  Chọn mức độ riêng tư ban đầu
                </h1>
              </div>

              <div className="space-y-2.5">
                {(
                  [
                    [
                      'local_only',
                      'Chỉ trên thiết bị này (Khuyến nghị)',
                      'Dữ liệu nằm hoàn toàn trên máy, không đồng bộ lên máy chủ.',
                    ],
                    [
                      'with_specialist',
                      'Có chuyên viên hỗ trợ khi cần',
                      'Vẫn lưu trên máy, chỉ gửi gói bằng chứng đã che khi bạn cấp quyền 14 ngày.',
                    ],
                    [
                      'multi_device',
                      'Đồng bộ nhiều thiết bị có mã hóa',
                      'Sao lưu mã hóa đầu cuối để khôi phục khi đổi điện thoại.',
                    ],
                  ] as const
                ).map(([val, title, desc]) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDataMode(val)}
                    className={`w-full text-left p-4 rounded-2xl border transition ${
                      dataMode === val
                        ? 'border-[#5B84BF] bg-[#EFF4FE]'
                        : 'border-[#E2E8F4] bg-white hover:bg-[#F8FAFE]'
                    }`}
                  >
                    <p className="font-semibold text-sm text-[#2B3656]">{title}</p>
                    <p className="text-xs text-[#6B7794] mt-1">{desc}</p>
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setMode('signup_done')}
                className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
              >
                Hoàn tất
              </button>
            </div>
          )}

          {/* SIGNUP DONE */}
          {mode === 'signup_done' && (
            <div className="space-y-5 text-center py-4">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#DDF3EA] text-[#25775C]">
                <CheckCircle2 size={28} />
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                  Hồ sơ của bạn đã sẵn sàng
                </h1>
                <p className="text-sm text-[#6B7794] mt-1">
                  Dữ liệu mặc định lưu an toàn trên thiết bị. Bạn có thể thay đổi chế độ bất cứ lúc
                  nào trong Cài đặt.
                </p>
              </div>
              {generatedPhrase && (
                <div className="rounded-2xl bg-[#FCEBCF]/60 border border-[#E7B24C]/50 p-4 text-left space-y-1.5">
                  <p className="text-xs font-semibold text-[#9A6A12]">
                    Cụm từ khôi phục 12 từ (hãy ghi lại, chỉ hiển thị một lần):
                  </p>
                  <p className="font-mono text-xs text-[#2B3656] break-words select-all">
                    {generatedPhrase}
                  </p>
                </div>
              )}
              <button
                type="button"
                onClick={handleFinishSignup}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow"
              >
                Vào không gian làm việc
              </button>
            </div>
          )}

          {/* FORGOT PASSWORD 1-3 */}
          {mode === 'forgot_1' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                if (!forgotContact.trim()) {
                  setError('Nhập email hoặc số điện thoại đã đăng ký.');
                  return;
                }
                setBusy(true);
                try {
                  const res = await fetch('/api/auth', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action: 'request-reset', contact: forgotContact }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setError(data.error ?? 'Không gửi được mã đặt lại.');
                    return;
                  }
                  setForgotOtpHint(data.resetOtpPreview ? String(data.resetOtpPreview) : null);
                  setMode('forgot_2');
                } finally {
                  setBusy(false);
                }
              }}
              className="space-y-4"
            >
              <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                Quên mật khẩu (1/3)
              </h1>
              <input
                type="text"
                value={forgotContact}
                onChange={(e) => setForgotContact(e.target.value)}
                placeholder="Email hoặc số điện thoại đã đăng ký"
                className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm disabled:opacity-50"
              >
                {busy ? 'Đang gửi mã...' : 'Gửi mã'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('recover');
                }}
                className="w-full text-xs font-semibold text-[#5B84BF] hover:underline"
              >
                Dùng cụm từ khôi phục 12 từ
              </button>
            </form>
          )}

          {mode === 'forgot_2' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                const res = await fetch('/api/auth', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    action: 'reset-password',
                    contact: forgotContact,
                    code: forgotOtp,
                    newPassword: forgotNewPw,
                  }),
                });
                const data = await res.json();
                if (!res.ok) {
                  setError(data.error ?? 'Không đổi được mật khẩu.');
                  return;
                }
                setMode('forgot_3');
              }}
              className="space-y-4"
            >
              <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                Đặt mật khẩu mới (2/3)
              </h1>
              {forgotOtpHint && (
                <p className="text-xs font-mono text-[#25775C] bg-[#DDF3EA] px-3 py-1.5 rounded-xl">
                  Mã xác minh đặt lại phiên hiện tại: {forgotOtpHint}
                </p>
              )}
              <input
                type="text"
                value={forgotOtp}
                onChange={(e) => setForgotOtp(e.target.value)}
                placeholder="Mã xác minh 6 chữ số"
                className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
              />
              <input
                type="password"
                value={forgotNewPw}
                onChange={(e) => setForgotNewPw(e.target.value)}
                placeholder="Mật khẩu mới (tối thiểu 10 ký tự)"
                className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <button
                type="submit"
                className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
              >
                Đổi mật khẩu
              </button>
            </form>
          )}

          {mode === 'forgot_3' && (
            <div className="space-y-4 text-center">
              <CheckCircle2 size={32} className="mx-auto text-[#25775C]" />
              <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                Đã cập nhật mật khẩu
              </h1>
              <p className="text-sm text-[#6B7794]">
                Các thiết bị đăng nhập trước đó đã được đăng xuất để đảm bảo an toàn.
              </p>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
              >
                Quay lại đăng nhập
              </button>
            </div>
          )}

          {/* RECOVERY PHRASE */}
          {mode === 'recover' && (
            <form onSubmit={handleRecoverySubmit} className="space-y-4">
              <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                Khôi phục bằng 12 từ
              </h1>
              <p className="text-xs text-[#9A6A12] bg-[#FCEBCF] rounded-2xl px-4 py-3">
                Không bao giờ chia sẻ cụm từ khôi phục cho bất kỳ ai, kể cả chuyên viên hay quản
                trị viên.
              </p>
              <input
                type="text"
                value={recoveryContact}
                onChange={(e) => setRecoveryContact(e.target.value)}
                placeholder="Email hoặc số điện thoại gắn với hồ sơ"
                className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <textarea
                rows={3}
                value={recoveryPhrase}
                onChange={(e) => setRecoveryPhrase(e.target.value)}
                placeholder="Nhập đủ 12 từ cách nhau bởi dấu cách..."
                className="w-full p-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
              >
                Khôi phục hồ sơ
              </button>
            </form>
          )}

          {/* PASSKEY */}
          {mode === 'passkey' && (
            <div className="space-y-5 text-center">
              <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                <Fingerprint size={28} />
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                  Đăng nhập bằng khóa Passkey
                </h1>
                <p className="text-sm text-[#6B7794] mt-1">
                  Xác thực nhanh bằng vân tay, khuôn mặt hoặc khóa bảo mật trên thiết bị cho tài
                  khoản người lao động.
                </p>
              </div>
              <button
                type="button"
                onClick={handlePasskeyWorker}
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
              >
                {busy ? 'Đang xác nhận...' : 'Xác nhận trên thiết bị'}
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-xs font-semibold text-[#5B84BF] hover:underline"
              >
                Dùng mật khẩu thay thế
              </button>
            </div>
          )}

          {/* PRIVILEGED ROLE CLAIM / LOGIN (Specialist & Admin) */}
          {mode === 'privileged' && (
            <form onSubmit={handlePrivilegedSubmit} className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                  Cổng Chuyên viên &amp; Quản trị
                </h1>
                <p className="text-xs text-[#6B7794] mt-1">
                  Tách biệt hoàn toàn với tài khoản người lao động. Mật khẩu được băm scrypt và xác
                  thực trên máy chủ.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setPrivRole('specialist');
                  }}
                  className={`p-3 rounded-2xl border text-left transition ${
                    privRole === 'specialist'
                      ? 'border-[#5B84BF] bg-[#EFF4FE]'
                      : 'border-[#E2E8F4] bg-white'
                  }`}
                >
                  <UserCheck size={17} className="text-[#5B84BF]" />
                  <p className="font-semibold text-sm mt-1.5">Chuyên viên hỗ trợ</p>
                  <p className="text-[11px] text-[#6B7794]">Xử lý ca có quyền chia sẻ</p>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setPrivRole('admin');
                  }}
                  className={`p-3 rounded-2xl border text-left transition ${
                    privRole === 'admin'
                      ? 'border-[#5B84BF] bg-[#EFF4FE]'
                      : 'border-[#E2E8F4] bg-white'
                  }`}
                >
                  <Shield size={17} className="text-[#5B84BF]" />
                  <p className="font-semibold text-sm mt-1.5">Quản trị hệ thống</p>
                  <p className="text-[11px] text-[#6B7794]">Gói luật &amp; kiểm toán Z3</p>
                </button>
              </div>

              <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-4 text-xs text-[#46567F] space-y-1">
                {isPrivClaimMode ? (
                  <>
                    <p className="font-semibold text-[#2B3656]">
                      Thiết lập mật khẩu lần đầu cho{' '}
                      {privRole === 'admin' ? 'Quản trị hệ thống' : 'Chuyên viên hỗ trợ'}
                    </p>
                    <p>
                      Môi trường hiện chưa cấu hình mã truy cập cố định. Hãy đặt một mật khẩu tối
                      thiểu 10 ký tự để khóa thiết lập một lần cho phiên máy chủ này.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-[#2B3656]">
                      Đăng nhập{' '}
                      {privRole === 'admin' ? 'Quản trị hệ thống' : 'Chuyên viên hỗ trợ'}
                    </p>
                    <p>
                      Nhập mã truy cập đã thiết lập (hoặc mã trong biến môi trường cấu hình).
                    </p>
                  </>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="priv-pass" className="text-xs font-semibold text-[#343F5C]">
                  {isPrivClaimMode
                    ? 'Tạo mật khẩu mới (tối thiểu 10 ký tự)'
                    : 'Mật khẩu / Mã truy cập vai trò'}
                </label>
                <div className="relative">
                  <KeyRound
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7794]"
                  />
                  <input
                    id="priv-pass"
                    type={showPw ? 'text' : 'password'}
                    value={privPasscode}
                    onChange={(e) => setPrivPasscode(e.target.value)}
                    placeholder="Nhập mật khẩu bảo vệ..."
                    className="w-full h-12 pl-10 pr-12 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7794]"
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow disabled:opacity-50"
              >
                {busy
                  ? 'Đang xác thực...'
                  : isPrivClaimMode
                  ? 'Thiết lập mật khẩu & vào không gian'
                  : 'Đăng nhập vai trò'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
