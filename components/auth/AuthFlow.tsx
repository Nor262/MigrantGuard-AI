'use client';

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Cloud,
  Eye,
  EyeOff,
  Fingerprint,
  Globe,
  HardDrive,
  Info,
  KeyRound,
  Lock,
  Mail,
  Shield,
  UserCheck,
  Users,
} from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';
import { BrandMark } from '@/components/ui/BrandMark';
import {
  AccountReadyIllustration,
  AccountVerifyIllustration,
  CorridorGlobeIllustration,
  HeroShieldIllustration,
  MobileAppIllustration,
  PrivacyLockIllustration,
  SpecialistSupportIllustration,
} from '@/components/ui/Illustrations';
import { LANGUAGES } from '@/lib/i18n';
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
  onLangChange?: (lang: SupportedLang) => void;
  onBackLanding: () => void;
  onEnterLocalOnly: (profile: Partial<AuthUser>) => void;
  onAuthenticated: (user: AuthUser, token: string) => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

export function AuthFlow({
  initialMode = 'login',
  initialPrivilegedRole = 'specialist',
  lang,
  onLangChange,
  onBackLanding,
  onEnterLocalOnly,
  onAuthenticated,
  onNotify,
}: AuthFlowProps) {
  const { t, setLang, countryLabel } = useI18n();
  const handleLangChange = (next: SupportedLang) => {
    setLang(next);
    onLangChange?.(next);
  };

  const [mode, setMode] = useState<AuthScreenMode>(initialMode);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberDevice, setRememberDevice] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [otpDigits, setOtpDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [otpHint, setOtpHint] = useState<string | null>(null);
  const [generatedPhrase, setGeneratedPhrase] = useState<string | null>(null);
  const [pendingSession, setPendingSession] = useState<{ user: AuthUser; token: string } | null>(null);

  const [countryCode, setCountryCode] = useState('TW');
  const [currency, setCurrency] = useState('VND');
  const [stage, setStage] = useState<JourneyStage>('working');
  const [dataMode, setDataMode] = useState<DataMode>('local_only');

  const [forgotContact, setForgotContact] = useState('');
  const [forgotRecoveryPhrase, setForgotRecoveryPhrase] = useState('');
  const [forgotNewPw, setForgotNewPw] = useState('');
  const [recoveryContact, setRecoveryContact] = useState('');
  const [recoveryPhrase, setRecoveryPhrase] = useState('');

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
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const strength = getPasswordStrength(password);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!contact.trim()) {
      setError(t('errContactRequired'));
      return;
    }
    if (password.length < 6) {
      setError(t('errPwWrong'));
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
        setError(data.error ?? t('errPwWrong'));
        return;
      }
      onAuthenticated(data.user, data.token);
    } catch {
      setError(t('errServerOffline'));
    } finally {
      setBusy(false);
    }
  };

  const handleSignupStep1 = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const localCheck = validateSignupInput({ contact, password, acceptedTerms });
    if (!localCheck.valid) {
      setError(localCheck.error ?? t('errContactRequired'));
      return;
    }
    setBusy(true);
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'signup',
          displayName: displayName || t('authTabWorker'),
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
        setError(data.error ?? t('errServerOffline'));
        return;
      }
      setPendingSession({ user: data.user, token: data.token });
      if (data.otpPreviewCode) setOtpHint(String(data.otpPreviewCode));
      if (data.recoveryPhrase) setGeneratedPhrase(String(data.recoveryPhrase));
      setMode('signup_2');
    } catch {
      setError(t('errServerOffline'));
    } finally {
      setBusy(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const code = otpDigits.join('');
    if (!/^\d{6}$/.test(code)) {
      setError(t('errOtp6'));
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
        setError(data.error ?? t('errOtp6'));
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
        displayName: displayName || `${t('authTabWorker')} (Z0)`,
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
      setError(isClaimFlow ? t('errPrivMin10') : t('errPrivMin8'));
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
        setError(data.error ?? t('errPwWrong'));
        return;
      }
      if (data.privilegedStatus) setPrivStatus(data.privilegedStatus);
      onNotify(
        isClaimFlow
          ? t('authPrivClaimTitle', {
              role: privRole === 'admin' ? t('authRoleAdmin') : t('authRoleSpec'),
            })
          : t('login'),
        'ok'
      );
      onAuthenticated(data.user, data.token);
    } catch {
      setError(t('errServerOffline'));
    } finally {
      setBusy(false);
    }
  };

  const handlePasskeyWorker = () => {
    setError(null);
    onNotify(t('toastLocalOpened'), 'info');
    onEnterLocalOnly({
      displayName: `${t('authTabWorker')} (Z0)`,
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
      setError(t('errContactRequired'));
      return;
    }
    const words = recoveryPhrase.trim().split(/\s+/).filter(Boolean);
    if (words.length !== 12) {
      setError(t('err12Words'));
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
        setError(data.error ?? t('err12Words'));
        return;
      }
      onAuthenticated(data.user, data.token);
    } finally {
      setBusy(false);
    }
  };

  const currentPrivStatus = privStatus[privRole];
  const isPrivClaimMode = !currentPrivStatus.configuredByEnv && !currentPrivStatus.claimed;
  const activePrivRoleLabel = privRole === 'admin' ? t('authRoleAdmin') : t('authRoleSpec');

  const getSideContent = () => {
    const cls = 'w-[260px] max-w-full h-auto mx-auto mg-animate-float drop-shadow-[0_18px_28px_rgba(12,18,38,.28)]';
    switch (mode) {
      case 'login':
        return {
          art: <PrivacyLockIllustration className={cls} />,
          title: t('authSideLoginT'),
          desc: t('authSideLoginD'),
          dots: { total: 3, active: 0 },
        };
      case 'signup_1':
        return {
          art: <HeroShieldIllustration className={cls} />,
          title: t('authSideReg1T'),
          desc: t('authSideReg1D'),
          dots: { total: 4, active: 0 },
        };
      case 'signup_2':
        return {
          art: <AccountVerifyIllustration className={cls} />,
          title: t('authSideReg2T'),
          desc: t('authSideReg2D'),
          dots: { total: 4, active: 1 },
        };
      case 'signup_3':
        return {
          art: <CorridorGlobeIllustration className={cls} />,
          title: t('authSideReg3T'),
          desc: t('authSideReg3D'),
          dots: { total: 4, active: 2 },
        };
      case 'signup_4':
        return {
          art: <MobileAppIllustration className={cls} />,
          title: t('authSideReg4T'),
          desc: t('authSideReg4D'),
          dots: { total: 4, active: 3 },
        };
      case 'signup_done':
        return {
          art: <HeroShieldIllustration className={cls} />,
          title: t('authSideDoneT'),
          desc: t('authSideDoneD'),
          dots: null,
        };
      case 'forgot_1':
        return {
          art: <AccountVerifyIllustration className={cls} />,
          title: t('authSideFg1T'),
          desc: t('authSideFg1D'),
          dots: { total: 3, active: 0 },
        };
      case 'forgot_2':
        return {
          art: <PrivacyLockIllustration className={cls} />,
          title: t('authSideFg2T'),
          desc: t('authSideFg2D'),
          dots: { total: 3, active: 1 },
        };
      case 'forgot_3':
        return {
          art: <HeroShieldIllustration className={cls} />,
          title: t('authSideFg3T'),
          desc: t('authSideFg3D'),
          dots: { total: 3, active: 2 },
        };
      case 'recover':
        return {
          art: <AccountVerifyIllustration className={cls} />,
          title: t('authSideRecT'),
          desc: t('authSideRecD'),
          dots: { total: 3, active: 0 },
        };
      case 'passkey':
        return {
          art: <PrivacyLockIllustration className={cls} />,
          title: t('authSidePkT'),
          desc: t('authSidePkD'),
          dots: { total: 3, active: 0 },
        };
      case 'privileged':
      default:
        return {
          art: <SpecialistSupportIllustration className={cls} />,
          title: t('authSideTitle'),
          desc: t('authSideDesc'),
          dots: null,
        };
    }
  };

  const side = getSideContent();

  const renderStepProgress = (step: number, total = 4) => (
    <div
      className={`grid gap-2 ${total === 4 ? 'grid-cols-4' : 'grid-cols-3'}`}
      aria-label={`${step}/${total}`}
    >
      {Array.from({ length: total }).map((_, idx) => (
        <span
          key={idx}
          className={`h-1.5 rounded-full transition-all ${
            idx < step
              ? 'bg-gradient-to-r from-[#5B84BF] to-[#D98BA6]'
              : 'bg-[#E4EAF5]'
          }`}
        />
      ))}
    </div>
  );

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-white">
      {/* Left Split Visual Column (.al + .card2) matching design reference */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#5470A8] mg-guilloche text-white p-10 relative overflow-hidden">
        <BrandMark inverted onClick={onBackLanding} />

        <div className="rounded-[38px] bg-white/10 border border-white/[0.18] backdrop-blur-md p-8 space-y-5 shadow-[0_24px_56px_-18px_rgba(12,18,38,.38)] text-center">
          <div className="px-2 pt-1 flex items-center justify-center">
            {side.art}
          </div>
          <div className="space-y-2.5">
            <h2 className="font-display text-2xl font-extrabold leading-snug tracking-[-0.02em] break-words">
              {side.title}
            </h2>
            <p className="text-sm text-white/80 leading-relaxed break-words">
              {side.desc}
            </p>
          </div>
          {side.dots ? (
            <div className="flex items-center justify-center gap-2 pt-2" aria-hidden="true">
              {Array.from({ length: side.dots.total }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-2 rounded-full transition-all ${
                    idx === side.dots?.active
                      ? 'w-7 bg-[#F3C6D3]'
                      : 'w-2 bg-white/30'
                  }`}
                />
              ))}
            </div>
          ) : (
            <div className="space-y-1.5 pt-3 border-t border-white/15 text-xs text-[#D9EBFB] text-left">
              <p>· {t('authSideB1')}</p>
              <p>· {t('authSideB2')}</p>
              <p>· {t('authSideB3')}</p>
            </div>
          )}
        </div>

        <p className="text-xs text-white/65">{t('authSideFoot')}</p>
      </aside>

      {/* Right Split Form Column */}
      <section className="lg:col-span-7 flex flex-col justify-center items-center px-5 py-8 sm:px-10">
        <div className="w-full max-w-[460px] space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <button
              type="button"
              onClick={onBackLanding}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#46567F] hover:text-[#2B3656] transition-colors"
            >
              <ArrowLeft size={16} aria-hidden="true" />
              <span>{t('authBackHome')}</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              <label className="inline-flex items-center gap-1 h-8 px-2 rounded-xl bg-[#F3F6FC] border border-[#E2E8F4] text-xs font-semibold text-[#2B3656]">
                <Globe size={13} className="text-[#5B84BF] shrink-0" aria-hidden="true" />
                <span className="sr-only">{t('selectLanguage')}</span>
                <select
                  aria-label={t('selectLanguage')}
                  value={lang}
                  onChange={(e) => handleLangChange(e.target.value as SupportedLang)}
                  className="bg-transparent text-xs font-semibold text-[#2B3656] focus:outline-none cursor-pointer max-w-[100px]"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.label}
                    </option>
                  ))}
                </select>
              </label>

              <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F3F6FC] border border-[#E2E8F4]">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('login');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    mode !== 'privileged'
                      ? 'bg-white text-[#2B3656] shadow-sm'
                      : 'text-[#6B7794] hover:text-[#2B3656]'
                  }`}
                >
                  {t('authTabWorker')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('privileged');
                  }}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                    mode === 'privileged'
                      ? 'bg-white text-[#2B3656] shadow-sm'
                      : 'text-[#6B7794] hover:text-[#2B3656]'
                  }`}
                >
                  {t('authTabPrivileged')}
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FDECEF] border border-[#E8BCC8] px-4 py-3 text-sm text-[#9B2C3F] flex items-start gap-2.5"
            >
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              <span className="break-words">{error}</span>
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
                <h1 className="font-display text-3xl font-extrabold text-[#2B3656]">
                  {t('authLoginTitle')}
                </h1>
                <p className="text-sm text-[#6B7794] mt-1">{t('authLoginSub')}</p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-contact" className="text-xs font-semibold text-[#343F5C]">
                  {t('authContactLabel')}
                </label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7794]" />
                  <input
                    id="login-contact"
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder={t('authContactPlaceholder')}
                    className="w-full h-12 pl-10 pr-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF] focus:ring-4 focus:ring-[#99BEE0]/25"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-pw" className="text-xs font-semibold text-[#343F5C]">
                  {t('authPasswordLabel')}
                </label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B7794]" />
                  <input
                    id="login-pw"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('authPasswordPlaceholder')}
                    className="w-full h-12 pl-10 pr-12 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF] focus:ring-4 focus:ring-[#99BEE0]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? t('authHidePw') : t('authShowPw')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#6B7794] hover:text-[#2B3656]"
                  >
                    {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <label className="inline-flex items-center gap-2 text-[#46567F] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberDevice}
                    onChange={(e) => setRememberDevice(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#2B3656]"
                  />
                  <span>{t('authRemember')}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('forgot_1');
                  }}
                  className="font-semibold text-[#5B84BF] hover:underline"
                >
                  {t('authForgotLink')}
                </button>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mg-btn-primary w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow hover:opacity-95 disabled:opacity-50 transition"
              >
                {busy ? t('authVerifying') : t('login')}
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('passkey');
                  }}
                  className="h-11 px-3 rounded-2xl border border-[#D5DDEE] bg-white text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] inline-flex items-center justify-center gap-1.5"
                >
                  <Fingerprint size={15} className="shrink-0" />
                  <span className="truncate">{t('authUsePasskey')}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onEnterLocalOnly({
                      displayName: 'Lan (Z0)',
                      countryCode: 'TW',
                      currency: 'VND',
                      stage: 'working',
                      dataMode: 'local_only',
                      language: lang,
                    })
                  }
                  className="h-11 px-3 rounded-2xl border border-[#D5DDEE] bg-[#EFF4FE] text-xs font-semibold text-[#2B3656] hover:bg-[#D9EBFB] inline-flex items-center justify-center gap-1.5"
                >
                  <HardDrive size={15} className="shrink-0" />
                  <span className="truncate">{t('authUseLocalOnly')}</span>
                </button>
              </div>

              <p className="text-center text-sm text-[#6B7794] pt-2">
                {t('authNoAccount')}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('signup_1');
                  }}
                  className="font-semibold text-[#5B84BF] hover:underline"
                >
                  {t('authSignupFree')}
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
              {renderStepProgress(1, 4)}
              <div>
                <p className="text-xs font-semibold text-[#5B84BF]">{t('authStep1Badge')}</p>
                <h1 className="font-display text-3xl font-extrabold text-[#2B3656] mt-1">
                  {t('authStep1Title')}
                </h1>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="su-name" className="text-xs font-semibold text-[#343F5C]">
                  {t('authDisplayNameLabel')}
                </label>
                <input
                  id="su-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={t('authDisplayNamePlaceholder')}
                  className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="su-contact" className="text-xs font-semibold text-[#343F5C]">
                  {t('authContactLabel')}
                </label>
                <input
                  id="su-contact"
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={t('authContactPlaceholder')}
                  className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="su-pw" className="text-xs font-semibold text-[#343F5C]">
                  {t('authPwMin10')}
                </label>
                <div className="relative">
                  <input
                    id="su-pw"
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t('authPwMin10Placeholder')}
                    className="w-full h-12 pl-4 pr-12 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? t('authHidePw') : t('authShowPw')}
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
                  <span className="font-mono font-semibold text-[#46567F]">{strength.score}/4</span>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#46567F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded accent-[#2B3656] shrink-0"
                />
                <span className="break-words">{t('authTermsAgree')}</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="mg-btn-primary w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow hover:opacity-95 disabled:opacity-50"
              >
                {busy ? t('authCreating') : t('continueBtn')}
              </button>

              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('signup_3');
                }}
                className="w-full h-11 rounded-2xl border border-[#D5DDEE] bg-[#EFF4FE] text-xs font-semibold text-[#2B3656] hover:bg-[#D9EBFB]"
              >
                {t('authLocalNoAccount')}
              </button>

              <p className="text-center text-sm text-[#6B7794]">
                {t('authHaveAccount')}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setMode('login');
                  }}
                  className="font-semibold text-[#5B84BF] hover:underline"
                >
                  {t('login')}
                </button>
              </p>
            </motion.form>
          )}

          {/* SIGNUP STEP 2/4: OTP */}
          {mode === 'signup_2' && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              {renderStepProgress(2, 4)}
              <div>
                <p className="text-xs font-semibold text-[#5B84BF]">{t('authStep2Badge')}</p>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656] mt-1">
                  {t('authStep2Title')}
                </h1>
                <p className="text-xs text-[#6B7794] mt-1">
                  {t('authStep2Sent', { contact })}
                </p>
                {otpHint && (
                  <p className="mt-2 text-xs font-mono text-[#25775C] bg-[#DDF3EA] px-3 py-1.5 rounded-xl inline-block">
                    {t('authOtpPreview', { code: otpHint })}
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
                    aria-label={`OTP ${idx + 1}`}
                    value={digit}
                    onChange={(e) => handleOtpInput(idx, e.target.value)}
                    className="h-14 text-center font-display text-2xl font-bold rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] focus:outline-none focus:border-[#5B84BF]"
                  />
                ))}
              </div>

              <button
                type="submit"
                disabled={busy}
                className="mg-btn-primary w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow"
              >
                {t('authVerifyBtn')}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#5B84BF] font-semibold">
                <button type="button" onClick={() => setMode('signup_1')} className="hover:underline">
                  {t('authChangeContact')}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (otpHint) setOtpDigits(otpHint.split(''));
                  }}
                  className="hover:underline"
                >
                  {t('authQuickFillOtp')}
                </button>
              </div>
            </form>
          )}

          {/* SIGNUP STEP 3/4: Work Context */}
          {mode === 'signup_3' && (
            <div className="space-y-4">
              {renderStepProgress(3, 4)}
              <div>
                <p className="text-xs font-semibold text-[#5B84BF]">{t('authStep3Badge')}</p>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656] mt-1">
                  {t('authStep3Title')}
                </h1>
                <p className="text-xs text-[#6B7794] mt-1">{t('authStep3Sub')}</p>
              </div>

              {/* 8-Language chips matching design reference Step 3 (.chs) */}
              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#343F5C] block">
                  {t('selectLanguage')}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {LANGUAGES.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => handleLangChange(l.code)}
                      className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                        lang === l.code
                          ? 'bg-[#2B3656] text-white border-[#2B3656] shadow-sm'
                          : 'bg-[#F8FAFE] text-[#46567F] border-[#D5DDEE] hover:bg-[#EFF4FE]'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="su-country" className="text-xs font-semibold text-[#343F5C]">
                  {t('authCountryLabel')}
                </label>
                <select
                  id="su-country"
                  value={countryCode}
                  onChange={(e) => setCountryCode(e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                >
                  <option value="TW">{`${countryLabel('TW')} (${t('statusApproved')})`}</option>
                  <option value="KR">{`${countryLabel('KR')} (${t('statusApproved')})`}</option>
                  <option value="MY">{`${countryLabel('MY')} (${t('statusApproved')})`}</option>
                  <option value="JP">{`${countryLabel('JP')} (${t('statusPendingReview')})`}</option>
                  <option value="SG">{`${countryLabel('SG')} (${t('statusPendingReview')})`}</option>
                  <option value="SA">{`${countryLabel('SA')} (${t('statusUnsupported')})`}</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="su-currency" className="text-xs font-semibold text-[#343F5C]">
                  {t('authCurrencyLabel')}
                </label>
                <select
                  id="su-currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                >
                  <option value="VND">VND (₫)</option>
                  <option value="TWD">TWD (NT$)</option>
                  <option value="KRW">KRW (₩)</option>
                  <option value="JPY">JPY (¥)</option>
                  <option value="MYR">MYR (RM)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <span className="text-xs font-semibold text-[#343F5C] block">
                  {t('authStageLabel')}
                </span>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ['pre_departure', t('stagePreDeparture')],
                      ['contract_signing', t('stageContractSigning')],
                      ['working', t('stageWorking')],
                      ['wage_and_rights', t('stageWageRights')],
                      ['returning', t('stageReturning')],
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

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setMode('signup_4')}
                  className="mg-btn-primary flex-1 min-w-[140px] h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow"
                >
                  {t('continueBtn')}
                </button>
                <button
                  type="button"
                  onClick={() => setMode('signup_4')}
                  className="px-4 h-12 rounded-2xl border border-[#D5DDEE] text-xs font-semibold text-[#46567F] hover:bg-[#EFF4FE] transition"
                >
                  {t('authSkipStep')}
                </button>
              </div>
            </div>
          )}

          {/* SIGNUP STEP 4/4: Data Mode */}
          {mode === 'signup_4' && (
            <div className="space-y-4">
              {renderStepProgress(4, 4)}
              <div>
                <p className="text-xs font-semibold text-[#5B84BF]">{t('authStep4Badge')}</p>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656] mt-1">
                  {t('authStep4Title')}
                </h1>
              </div>

              <div className="space-y-2.5">
                {(
                  [
                    ['local_only', t('modeLocalTitle'), t('modeLocalDesc'), HardDrive, 'bg-[#E3EEFB] text-[#5B84BF]'],
                    ['with_specialist', t('modeSpecTitle'), t('modeSpecDesc'), Users, 'bg-[#E3F5EE] text-[#25775C]'],
                    ['multi_device', t('modeSyncTitle'), t('modeSyncDesc'), Cloud, 'bg-[#EFE9F7] text-[#6B5B95]'],
                  ] as const
                ).map(([val, title, desc, Icon, iconStyle]) => {
                  const selected = dataMode === val;
                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDataMode(val)}
                      className={`w-full text-left p-4 rounded-2xl border transition flex items-start gap-3.5 ${
                        selected
                          ? 'border-[#5B84BF] bg-[#EFF4FE] ring-2 ring-[#99BEE0]/30'
                          : 'border-[#E2E8F4] bg-white hover:bg-[#F8FAFE]'
                      }`}
                    >
                      <span
                        className={`h-10 w-10 rounded-xl shrink-0 inline-flex items-center justify-center ${iconStyle}`}
                      >
                        <Icon size={18} aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-sm text-[#2B3656] break-words">{title}</p>
                        <p className="text-xs text-[#6B7794] mt-1 break-words leading-relaxed">{desc}</p>
                      </div>
                      <span
                        className={`h-5 w-5 rounded-full border shrink-0 mt-0.5 inline-flex items-center justify-center ${
                          selected
                            ? 'bg-[#2B3656] border-[#2B3656] text-white'
                            : 'border-[#CBD5E8] bg-white'
                        }`}
                      >
                        {selected && <Check size={12} aria-hidden="true" />}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-2xl bg-[#F3F6FC] border border-[#E2E8F4] px-4 py-3 text-xs text-[#46567F] flex items-start gap-2.5">
                <Info size={15} className="text-[#5B84BF] shrink-0 mt-0.5" aria-hidden="true" />
                <span className="leading-relaxed break-words">{t('authLockNextHint')}</span>
              </div>

              <button
                type="button"
                onClick={() => setMode('signup_done')}
                className="mg-btn-primary w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow"
              >
                {t('authFinishBtn')}
              </button>
            </div>
          )}

          {/* SIGNUP DONE */}
          {mode === 'signup_done' && (
            <div className="space-y-5 text-center py-2">
              <AccountReadyIllustration className="w-44 h-auto mx-auto mg-animate-float" />
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                  {t('authDoneTitle')}
                </h1>
                <p className="text-sm text-[#6B7794] mt-1">{t('authDoneDesc')}</p>
              </div>
              {generatedPhrase && (
                <div className="rounded-2xl bg-[#FCEBCF]/60 border border-[#E7B24C]/50 p-4 text-left space-y-1.5">
                  <p className="text-xs font-semibold text-[#9A6A12]">{t('authPhraseLabel')}</p>
                  <p
                    data-testid="recovery-phrase-box"
                    className="font-mono text-xs text-[#2B3656] break-words select-all"
                  >
                    {generatedPhrase}
                  </p>
                </div>
              )}
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleFinishSignup}
                  className="mg-btn-primary w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow"
                >
                  {t('authEnterWorkspace')}
                </button>
                <button
                  type="button"
                  onClick={onBackLanding}
                  className="w-full h-11 rounded-2xl border border-[#D5DDEE] bg-white text-xs font-semibold text-[#46567F] hover:bg-[#EFF4FE] transition"
                >
                  {t('authReturnHome')}
                </button>
              </div>
            </div>
          )}

          {/* FORGOT PASSWORD 1-3 */}
          {mode === 'forgot_1' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                if (!forgotContact.trim()) {
                  setError(t('errContactRequired'));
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
                    setError(data.error ?? t('errServerOffline'));
                    return;
                  }
                  setMode('forgot_2');
                } finally {
                  setBusy(false);
                }
              }}
              className="space-y-4"
            >
              <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                {t('authForgot1Title')}
              </h1>
              <input
                type="text"
                value={forgotContact}
                onChange={(e) => setForgotContact(e.target.value)}
                placeholder={t('authForgot1Placeholder')}
                className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm disabled:opacity-50"
              >
                {busy ? t('authSendingCode') : t('continueBtn')}
              </button>
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  setMode('recover');
                }}
                className="w-full text-xs font-semibold text-[#5B84BF] hover:underline"
              >
                {t('authUse12Words')}
              </button>
            </form>
          )}

          {mode === 'forgot_2' && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setError(null);
                const words = forgotRecoveryPhrase.trim().split(/\s+/).filter(Boolean);
                if (words.length !== 12) {
                  setError(t('err12Words'));
                  return;
                }
                setBusy(true);
                try {
                  const res = await fetch('/api/auth', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      action: 'reset-password',
                      contact: forgotContact,
                      recoveryPhrase: forgotRecoveryPhrase,
                      newPassword: forgotNewPw,
                    }),
                  });
                  const data = await res.json();
                  if (!res.ok) {
                    setError(data.error ?? t('err12Words'));
                    return;
                  }
                  setMode('forgot_3');
                } catch {
                  setError(t('errServerOffline'));
                } finally {
                  setBusy(false);
                }
              }}
              className="space-y-4"
            >
              <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                {t('authForgot2Title')}
              </h1>
              <p className="text-xs text-[#46567F] bg-[#EFF4FE] border border-[#99BEE0] px-3.5 py-2.5 rounded-2xl leading-relaxed">
                {t('authForgotSafeHint')}
              </p>
              <textarea
                rows={3}
                value={forgotRecoveryPhrase}
                onChange={(e) => setForgotRecoveryPhrase(e.target.value)}
                placeholder={t('authRecoverPhrasePh')}
                className="w-full p-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
              />
              <input
                type="password"
                value={forgotNewPw}
                onChange={(e) => setForgotNewPw(e.target.value)}
                placeholder={t('authNewPwPlaceholder')}
                className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm disabled:opacity-50"
              >
                {busy ? t('authVerifying') : t('authChangePwBtn')}
              </button>
            </form>
          )}

          {mode === 'forgot_3' && (
            <div className="space-y-4 text-center py-2">
              <AccountReadyIllustration className="w-40 h-auto mx-auto mg-animate-float" />
              <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                {t('authForgot3Title')}
              </h1>
              <p className="text-sm text-[#6B7794]">{t('authForgot3Desc')}</p>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="mg-btn-primary w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow"
              >
                {t('authBackLogin')}
              </button>
            </div>
          )}

          {/* RECOVERY PHRASE */}
          {mode === 'recover' && (
            <form onSubmit={handleRecoverySubmit} className="space-y-4">
              <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                {t('authRecoverTitle')}
              </h1>
              <p className="text-xs text-[#9A6A12] bg-[#FCEBCF] rounded-2xl px-4 py-3">
                {t('authRecoverWarn')}
              </p>
              <input
                type="text"
                value={recoveryContact}
                onChange={(e) => setRecoveryContact(e.target.value)}
                placeholder={t('authRecoverContactPh')}
                className="w-full h-12 px-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
              />
              <textarea
                rows={3}
                value={recoveryPhrase}
                onChange={(e) => setRecoveryPhrase(e.target.value)}
                placeholder={t('authRecoverPhrasePh')}
                className="w-full p-4 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
              />
              <button
                type="submit"
                disabled={busy}
                className="mg-btn-primary w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow"
              >
                {t('authRecoverBtn')}
              </button>
            </form>
          )}

          {/* PASSKEY */}
          {mode === 'passkey' && (
            <div className="space-y-5 text-center py-2">
              <AccountVerifyIllustration className="w-44 h-auto mx-auto mg-animate-float" />
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                  {t('authPasskeyTitle')}
                </h1>
                <p className="text-sm text-[#6B7794] mt-1">{t('authPasskeyDesc')}</p>
              </div>
              <button
                type="button"
                onClick={handlePasskeyWorker}
                disabled={busy}
                className="mg-btn-primary w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow"
              >
                {busy ? t('authVerifying') : t('authPasskeyBtn')}
              </button>
              <button
                type="button"
                onClick={() => setMode('login')}
                className="text-xs font-semibold text-[#5B84BF] hover:underline"
              >
                {t('authUsePwInstead')}
              </button>
            </div>
          )}

          {/* PRIVILEGED ROLE CLAIM / LOGIN */}
          {mode === 'privileged' && (
            <form onSubmit={handlePrivilegedSubmit} className="space-y-4">
              <div>
                <h1 className="font-display text-2xl font-extrabold text-[#2B3656]">
                  {t('authPrivTitle')}
                </h1>
                <p className="text-xs text-[#6B7794] mt-1">{t('authPrivDesc')}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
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
                  <p className="font-semibold text-sm mt-1.5 break-words">{t('authRoleSpec')}</p>
                  <p className="text-[11px] text-[#6B7794] break-words">{t('authRoleSpecSub')}</p>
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
                  <p className="font-semibold text-sm mt-1.5 break-words">{t('authRoleAdmin')}</p>
                  <p className="text-[11px] text-[#6B7794] break-words">{t('authRoleAdminSub')}</p>
                </button>
              </div>

              <div className="rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] p-4 text-xs text-[#46567F] space-y-1">
                {isPrivClaimMode ? (
                  <>
                    <p className="font-semibold text-[#2B3656]">
                      {t('authPrivClaimTitle', { role: activePrivRoleLabel })}
                    </p>
                    <p>{t('authPrivClaimDesc')}</p>
                  </>
                ) : (
                  <>
                    <p className="font-semibold text-[#2B3656]">
                      {t('authPrivLoginTitle', { role: activePrivRoleLabel })}
                    </p>
                    <p>{t('authPrivLoginDesc')}</p>
                  </>
                )}
              </div>

              <div className="space-y-1.5">
                <label htmlFor="priv-pass" className="text-xs font-semibold text-[#343F5C]">
                  {isPrivClaimMode ? t('authPrivNewPwLabel') : t('authPrivPassLabel')}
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
                    placeholder={t('authPrivPassPh')}
                    className="w-full h-12 pl-10 pr-12 rounded-2xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((v) => !v)}
                    aria-label={showPw ? t('authHidePw') : t('authShowPw')}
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
                  ? t('authVerifying')
                  : isPrivClaimMode
                  ? t('authPrivClaimBtn')
                  : t('authPrivLoginBtn')}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}
