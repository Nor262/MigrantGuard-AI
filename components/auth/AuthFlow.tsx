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
