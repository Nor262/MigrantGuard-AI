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
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserCheck,
  Wallet,
} from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';
import { BrandMark } from '@/components/ui/BrandMark';
import {
  AccountReadyIllustration,
  CorridorGlobeIllustration,
  HeroShieldIllustration,
  JurisdictionLawIllustration,
  MobileAppIllustration,
  PayrollCheckIllustration,
  PrivacyLockIllustration,
  SpecialistSupportIllustration,
} from '@/components/ui/Illustrations';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { LANGUAGES } from '@/lib/i18n';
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

const CORRIDOR_CODES = ['TW', 'KR', 'JP', 'MY', 'SG', 'SA', 'DE', 'AU', 'VN', 'ID', 'TH', 'PH'] as const;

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
  const { t, countryLabel } = useI18n();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);

  const lawCoverageItems = [
    {
      code: 'TW',
      status: 'approved' as const,
      statusLabel: t('statusApproved'),
      version: `${t('covVersionPrefix')} 2026.11`,
      note: t('covNoteTW'),
    },
    {
      code: 'KR',
      status: 'approved' as const,
      statusLabel: t('statusApproved'),
      version: `${t('covVersionPrefix')} 2026.11`,
      note: t('covNoteKR'),
    },
    {
      code: 'MY',
      status: 'approved' as const,
      statusLabel: t('statusApproved'),
      version: `${t('covVersionPrefix')} 2026.11`,
      note: t('covNoteMY'),
    },
    {
      code: 'JP',
      status: 'pending' as const,
      statusLabel: t('statusPending'),
      version: '2026.12-draft',
      note: t('covNoteJP'),
    },
    {
      code: 'SG',
      status: 'pending' as const,
      statusLabel: t('statusPending'),
      version: '2026.12-draft',
      note: t('covNoteSG'),
    },
    {
      code: 'SA',
      status: 'unsupported' as const,
      statusLabel: t('statusUnsupported'),
      version: t('covUnreleased'),
      note: t('covNoteSA'),
    },
  ];

  const faqItems = [
    { q: t('faq1Q'), a: t('faq1A') },
    { q: t('faq2Q'), a: t('faq2A') },
    { q: t('faq3Q'), a: t('faq3A') },
    { q: t('faq4Q'), a: t('faq4A') },
    { q: t('faq5Q'), a: t('faq5A') },
    { q: t('faq6Q'), a: t('faq6A') },
  ];

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.trim())) {
      onNotify(t('newsletterInvalid'), 'warn');
      return;
    }
    setNewsletterDone(true);
    setNewsletterEmail('');
    onNotify(t('newsletterSuccess'), 'ok');
  };

  return (
    <div className="min-h-screen bg-[#F3F6FC] text-[#2B3656] overflow-x-clip">
      {/* Section 0: Sticky 3-Zone Top Bar with 8-Language Picker */}
      <header className="sticky top-0 z-40 bg-[#F3F6FC]/92 backdrop-blur-md border-b border-[#E2E8F4]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-5">
          <BrandMark onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />

          <nav
            aria-label={t('navFeatures')}
            className="hidden xl:flex items-center gap-6 text-sm font-medium text-[#46567F]"
          >
            <a href="#features" className="hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0">
              {t('navFeatures')}
            </a>
            <a href="#how-it-works" className="hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0">
              {t('navHow')}
            </a>
            <a href="#law-coverage" className="hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0">
              {t('navCov')}
            </a>
            <a href="#privacy" className="hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0">
              {t('navPriv')}
            </a>
            <a href="#faq" className="hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0">
              {t('navFaq')}
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 min-w-0">
            <label className="inline-flex items-center gap-1.5 h-9 px-2 sm:px-2.5 rounded-xl bg-white border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] shadow-xs hover:border-[#5B84BF] transition-colors">
              <Globe size={14} className="text-[#5B84BF] shrink-0" aria-hidden="true" />
              <span className="sr-only">{t('selectLanguage')}</span>
              <select
                data-testid="header-lang-select"
                aria-label={t('selectLanguage')}
                value={lang}
                onChange={(e) => onLangChange(e.target.value as SupportedLang)}
                className="bg-transparent font-semibold text-[#2B3656] focus:outline-none cursor-pointer w-[96px] sm:w-auto sm:max-w-[152px] min-w-0 truncate"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden md:inline-flex px-3 py-2 text-sm font-semibold text-[#2B3656] hover:text-[#5B84BF] transition-colors whitespace-nowrap shrink-0"
            >
              {t('login')}
            </button>
            <button
              type="button"
              onClick={onStartSignup}
              aria-label={t('startFree')}
              className="inline-flex items-center justify-center gap-1.5 h-9 w-9 sm:h-auto sm:w-auto sm:px-4 sm:py-2.5 rounded-xl sm:rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white text-xs sm:text-sm font-semibold mg-btn-shadow hover:opacity-95 active:scale-[0.98] transition whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline">{t('startFree')}</span>
              <ArrowRight size={15} className="shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main className="mg-wave-canvas">
        {/* Section 1: Hero */}
        <section className="relative overflow-hidden pt-10 pb-14 sm:pt-16 sm:pb-22">
          <div
            className="pointer-events-none absolute -top-24 right-0 h-96 w-96 rounded-full bg-[#99BEE0]/25 blur-3xl"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute bottom-0 -left-16 h-80 w-80 rounded-full bg-[#E8BCC8]/28 blur-3xl"
            aria-hidden="true"
          />

          <div className="max-w-[1280px] mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6 min-w-0"
            >
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold text-[#46567F]">
                <span className="px-2 py-0.5 rounded-md bg-[#E8BCC8]/40 text-[#2B3656] font-bold">
                  {t('heroPillNew')}
                </span>
                <span className="break-words">{t('heroPillText')}</span>
              </div>

              <h1
                className="font-display font-extrabold text-[#2B3656] tracking-[-0.03em] leading-[1.12] break-words"
                style={{ fontSize: 'clamp(2.1rem, 4.1vw, 3.65rem)', textWrap: 'balance' }}
              >
                {t('heroHeadline')}
              </h1>

              <p className="text-base sm:text-lg text-[#46567F] leading-relaxed max-w-xl break-words">
                {t('heroSubhead')}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenLocalWorker}
                  className="inline-flex items-center justify-center gap-2 px-5 sm:px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white text-sm sm:text-base font-semibold mg-btn-shadow hover:opacity-95 active:scale-[0.98] transition"
                >
                  <span>{t('heroCtaPrimary')}</span>
                  <ArrowRight size={17} className="shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center justify-center px-5 py-3.5 rounded-2xl bg-white border border-[#D5DDEE] text-[#2B3656] text-sm sm:text-base font-semibold hover:bg-[#EFF4FE] active:scale-[0.98] transition"
                >
                  {t('heroCtaSecondary')}
                </button>
                <button
                  type="button"
                  onClick={onOpenMobilePreview}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3.5 rounded-2xl text-[#46567F] hover:text-[#2B3656] hover:bg-white/80 text-sm font-semibold transition"
                >
                  <Smartphone size={16} className="shrink-0" aria-hidden="true" />
                  <span>{t('openMobilePreview')}</span>
                </button>
              </div>

              <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#6B7794]">
                <span>{t('heroMeta1')}</span>
                <span aria-hidden="true">·</span>
                <span>{t('heroMeta2')}</span>
                <span aria-hidden="true">·</span>
                <span>{t('heroMeta3')}</span>
              </div>
            </motion.div>

            {/* Hero Right Visual Stage: Navy Guilloche Payroll Card + Editorial Shield Art */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 min-w-0"
            >
              <div className="relative rounded-[32px] bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#46567F] mg-guilloche p-5 sm:p-7 text-white shadow-[0_28px_60px_-24px_rgba(43,54,86,0.55)]">
                <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/15">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#99BEE0] break-words">
                      {t('heroCardSub')}
                    </p>
                    <h2 className="font-display text-lg sm:text-xl font-bold mt-1 break-words">
                      {t('heroCardTitle')}
                    </h2>
                    <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E8BCC8]">
                      <ShieldCheck size={15} aria-hidden="true" />
                      <span>{t('heroCardLocal')}</span>
                    </span>
                  </div>
                  <div className="hidden sm:flex h-24 w-28 rounded-2xl bg-white/95 p-1.5 items-center justify-center shrink-0 shadow-md">
                    <HeroShieldIllustration className="w-full h-full" />
                  </div>
                </div>

                {/* Primary discrepancy readout */}
                <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-white/10 p-3.5 sm:p-4 border border-white/10 min-w-0">
                    <p className="text-xs text-[#D9EBFB] break-words">{t('heroExpected')}</p>
                    <p className="font-display text-lg font-extrabold mt-1 tabular-nums whitespace-nowrap">
                      8.420.000 ₫
                    </p>
                    <p className="text-[11px] text-white/75 mt-1 break-words">
                      {t('heroExpectedHint')}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3.5 sm:p-4 border border-white/10 min-w-0">
                    <p className="text-xs text-[#D9EBFB] break-words">{t('heroReceived')}</p>
                    <p className="font-display text-lg font-extrabold mt-1 tabular-nums whitespace-nowrap">
                      7.180.000 ₫
                    </p>
                    <p className="text-[11px] text-white/75 mt-1 break-words">
                      {t('heroReceivedHint')}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FDECEF] text-[#9B2C3F] p-3.5 sm:p-4 min-w-0">
                    <p className="text-xs font-semibold break-words">{t('heroDiff')}</p>
                    <p className="font-display text-lg font-extrabold mt-1 tabular-nums whitespace-nowrap">
                      −1.240.000 ₫
                    </p>
                    <p className="text-[11px] font-medium mt-1 break-words">{t('heroDiffHint')}</p>
                  </div>
                </div>

                {/* Floating Evidence & Contract Summary Rows */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="mg-animate-float rounded-2xl bg-white/95 text-[#2B3656] p-4 shadow-lg min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B7794]">
                      <span className="truncate">{t('heroVaultLabel')}</span>
                      <span className="font-mono text-[#25775C] font-semibold shrink-0">SHA-256</span>
                    </div>
                    <p className="font-semibold text-sm mt-1 break-words">{t('heroVaultTitle')}</p>
                    <p className="text-xs text-[#6B7794] mt-1 break-words">{t('heroVaultSub')}</p>
                  </div>
                  <div className="mg-animate-float-delayed rounded-2xl bg-white/95 text-[#2B3656] p-4 shadow-lg min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#6B7794]">
                      <span className="truncate">{t('heroContractLabel')}</span>
                      <span className="text-[#9A6A12] font-semibold shrink-0">
                        {t('heroContractWarn')}
                      </span>
                    </div>
                    <p className="font-semibold text-sm mt-1 break-words">
                      {t('heroContractTitle')}
                    </p>
                    <p className="text-xs text-[#6B7794] mt-1 break-words">{t('heroContractSub')}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Section 2: Localized Marquee Country Strip */}
        <section
          aria-label={t('covEyebrow')}
          className="border-y border-[#E2E8F4] bg-white/75 py-4 overflow-hidden"
        >
          <div className="flex w-max mg-animate-marquee gap-10 text-sm font-semibold text-[#46567F]">
            {[...CORRIDOR_CODES, ...CORRIDOR_CODES].map((code, idx) => (
              <span key={`${code}-${idx}`} className="inline-flex items-center gap-3 shrink-0">
                <span>{countryLabel(code)}</span>
                <span className="text-[#99BEE0]" aria-hidden="true">
                  ·
                </span>
              </span>
            ))}
          </div>
        </section>

        {/* Section 3: 4 Core Trust Metrics Strip */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white rounded-3xl border border-[#E2E8F4] divide-y sm:divide-y-0 sm:divide-x divide-[#E2E8F4] mg-card-shadow">
            {[
              { value: t('metric1Val'), label: t('metric1Desc') },
              { value: t('metric2Val'), label: t('metric2Desc') },
              { value: t('metric3Val'), label: t('metric3Desc') },
              { value: t('metric4Val'), label: t('metric4Desc') },
            ].map((item) => (
              <div key={item.value} className="p-6 min-w-0">
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B3656] break-words">
                  {item.value}
                </p>
                <p className="text-xs sm:text-sm text-[#6B7794] mt-1.5 leading-relaxed break-words">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 4: Asymmetric 12-Col Editorial Bento Features Grid with Pastel SVG Art */}
        <section id="features" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#5B84BF]">{t('featuresEyebrow')}</p>
            <h2
              className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#2B3656] mt-2 break-words"
              style={{ textWrap: 'balance' }}
            >
              {t('featuresTitle')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-5">
            {/* 1. PayGuard AI (7 cols) */}
            <div className="md:col-span-6 lg:col-span-7 bg-white rounded-[28px] border border-[#E2E8F4] p-6 sm:p-7 mg-card-shadow hover:-translate-y-1 transition-transform flex flex-col justify-between gap-5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-7 space-y-3 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                      <Wallet size={21} aria-hidden="true" />
                    </div>
                    <span className="text-xs font-semibold text-[#9B2C3F]">{t('feat1Tag')}</span>
                  </div>
                  <h3 className="font-display text-xl font-bold break-words">{t('feat1Title')}</h3>
                  <p className="text-sm text-[#6B7794] leading-relaxed break-words">
                    {t('feat1Desc')}
                  </p>
                </div>
                <div className="sm:col-span-5 rounded-2xl bg-[#EFF4FE]/75 border border-[#E2E8F4] p-3 flex items-center justify-center">
                  <PayrollCheckIllustration className="w-full max-w-[200px] h-auto" />
                </div>
              </div>
              <div className="pt-4 border-t border-[#E2E8F4] grid grid-cols-3 gap-3 text-sm tabular-nums">
                <div className="min-w-0">
                  <span className="text-xs text-[#6B7794] block truncate">{t('feat1Col1')}</span>
                  <strong className="font-display text-base sm:text-lg text-[#2B3656] whitespace-nowrap">
                    8.420.000 ₫
                  </strong>
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-[#6B7794] block truncate">{t('feat1Col2')}</span>
                  <strong className="font-display text-base sm:text-lg text-[#5B84BF] whitespace-nowrap">
                    7.180.000 ₫
                  </strong>
                </div>
                <div className="min-w-0">
                  <span className="text-xs text-[#6B7794] block truncate">{t('feat1Col3')}</span>
                  <strong className="font-display text-base sm:text-lg text-[#9B2C3F] whitespace-nowrap">
                    −1.240.000 ₫
                  </strong>
                </div>
              </div>
            </div>

            {/* 2. Legal Compass (5 cols) */}
            <div className="md:col-span-6 lg:col-span-5 bg-white rounded-[28px] border border-[#E2E8F4] p-6 sm:p-7 mg-card-shadow hover:-translate-y-1 transition-transform flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF] shrink-0">
                    <Scale size={21} aria-hidden="true" />
                  </div>
                  <div className="h-16 w-24 rounded-2xl bg-[#F5F2FA] border border-[#DBD4E6]/70 p-1 flex items-center justify-center shrink-0">
                    <JurisdictionLawIllustration className="w-full h-full" />
                  </div>
                </div>
                <h3 className="font-display text-xl font-bold break-words">{t('feat2Title')}</h3>
                <p className="text-sm text-[#6B7794] leading-relaxed break-words">{t('feat2Desc')}</p>
              </div>
              <div className="pt-4 border-t border-[#E2E8F4] text-xs text-[#46567F] space-y-1.5">
                <p className="break-words">{t('feat2Line1')}</p>
                <p className="break-words">{t('feat2Line2')}</p>
              </div>
            </div>

            {/* 3. Evidence Vault (4 cols) */}
            <div className="md:col-span-3 lg:col-span-4 bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow hover:-translate-y-1 transition-transform flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="rounded-2xl bg-[#EFF4FE]/70 border border-[#E2E8F4] p-3 flex items-center justify-center h-36">
                  <PrivacyLockIllustration className="h-28 w-auto" />
                </div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#5B84BF]">
                  <Lock size={15} aria-hidden="true" />
                  <span>SHA-256</span>
                </div>
                <h3 className="font-display text-xl font-bold break-words">{t('feat3Title')}</h3>
                <p className="text-sm text-[#6B7794] leading-relaxed break-words">{t('feat3Desc')}</p>
              </div>
              <div className="pt-3 border-t border-[#E2E8F4] text-xs font-mono text-[#46567F] flex items-center justify-between gap-2">
                <span className="truncate">{t('feat3Meta')}</span>
                <span className="text-[#25775C] shrink-0">{t('feat3Locked')}</span>
              </div>
            </div>

            {/* 4. Specialist Support (4 cols) */}
            <div className="md:col-span-3 lg:col-span-4 bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow hover:-translate-y-1 transition-transform flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="rounded-2xl bg-[#FDECEF]/65 border border-[#E8BCC8]/60 p-3 flex items-center justify-center h-36">
                  <SpecialistSupportIllustration className="h-28 w-auto" />
                </div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#9B2C3F]">
                  <HeartHandshake size={15} aria-hidden="true" />
                  <span>6/6</span>
                </div>
                <h3 className="font-display text-xl font-bold break-words">{t('feat4Title')}</h3>
                <p className="text-sm text-[#6B7794] leading-relaxed break-words">{t('feat4Desc')}</p>
              </div>
              <div className="pt-3 border-t border-[#E2E8F4] text-xs text-[#46567F] break-words">
                {t('feat4Meta')}
              </div>
            </div>

            {/* 5. Privacy Dark Card (4 cols) */}
            <div className="md:col-span-6 lg:col-span-4 rounded-[28px] bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#46567F] mg-guilloche text-white p-6 shadow-lg hover:-translate-y-1 transition-transform flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="rounded-2xl bg-white/95 p-3 flex items-center justify-center h-36">
                  <HeroShieldIllustration className="h-28 w-auto" />
                </div>
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#E8BCC8]">
                  <HardDrive size={15} aria-hidden="true" />
                  <span>Z0 Local-First</span>
                </div>
                <h3 className="font-display text-xl font-bold break-words">{t('feat5Title')}</h3>
                <p className="text-sm text-white/80 leading-relaxed break-words">{t('feat5Desc')}</p>
              </div>
              <div className="pt-3 border-t border-white/15 text-xs text-[#99BEE0] break-words">
                {t('feat5Meta')}
              </div>
            </div>

            {/* 6. 8 Languages (5 cols) */}
            <div className="md:col-span-3 lg:col-span-5 bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow hover:-translate-y-1 transition-transform flex items-center gap-4">
              <div className="flex-1 space-y-2.5 min-w-0">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                  <Globe size={19} aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-bold break-words">{t('feat6Title')}</h3>
                <p className="text-sm text-[#6B7794] leading-relaxed break-words">{t('feat6Desc')}</p>
              </div>
              <div className="hidden sm:flex h-28 w-28 rounded-2xl bg-[#EFF4FE]/75 border border-[#E2E8F4] p-2 items-center justify-center shrink-0">
                <CorridorGlobeIllustration className="w-full h-full" />
              </div>
            </div>

            {/* 7. Contract DNA (7 cols) */}
            <div className="md:col-span-3 lg:col-span-7 bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow hover:-translate-y-1 transition-transform">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                  <FileSearch size={20} aria-hidden="true" />
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                  <StatusLabel tone="ok" label={t('statusRead')} />
                  <StatusLabel tone="warn" label={t('statusNeedsQuestion')} />
                  <StatusLabel tone="neutral" label={t('statusInsufficient')} />
                </div>
              </div>
              <h3 className="font-display text-xl font-bold mt-4 break-words">{t('feat7Title')}</h3>
              <p className="text-sm text-[#6B7794] mt-2 leading-relaxed break-words">
                {t('feat7Desc')}
              </p>
            </div>
          </div>
        </section>

        {/* Section 5: 3 Steps with Rotated Editorial Number Badges */}
        <section id="how-it-works" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="bg-white rounded-[32px] border border-[#E2E8F4] mg-card-shadow overflow-hidden">
            <div className="px-6 sm:px-10 pt-8 pb-6 border-b border-[#E2E8F4]">
              <p className="text-xs font-semibold text-[#5B84BF]">{t('howEyebrow')}</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B3656] mt-1 break-words">
                {t('howTitle')}
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#E2E8F4]">
              {[
                {
                  num: '01',
                  tilt: '-rotate-3 bg-[#EFF4FE] text-[#2B3656]',
                  title: t('step1Title'),
                  desc: t('step1Desc'),
                },
                {
                  num: '02',
                  tilt: 'rotate-2 bg-[#F5F2FA] text-[#2B3656]',
                  title: t('step2Title'),
                  desc: t('step2Desc'),
                },
                {
                  num: '03',
                  tilt: '-rotate-2 bg-[#FDECEF] text-[#9B2C3F]',
                  title: t('step3Title'),
                  desc: t('step3Desc'),
                },
              ].map((step) => (
                <div key={step.num} className="p-6 sm:p-8 space-y-4">
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl font-display text-xl font-extrabold shadow-xs ${step.tilt}`}
                    >
                      {step.num}
                    </span>
                    <span className="hidden md:block flex-1 border-t border-dashed border-[#D5DDEE]" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#2B3656] break-words">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#6B7794] leading-relaxed break-words">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 6: 6-Country Law Coverage */}
        <section id="law-coverage" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 space-y-3">
              <p className="text-xs font-semibold text-[#5B84BF]">{t('covEyebrow')}</p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-[#2B3656] break-words">
                {t('covTitle')}
              </h2>
              <p className="text-sm text-[#6B7794] leading-relaxed break-words">{t('covDesc')}</p>
            </div>
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {lawCoverageItems.map((c) => (
                <div
                  key={c.code}
                  className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow hover:-translate-y-1 transition-transform flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-bold text-[#2B3656] break-words">
                        {countryLabel(c.code)}
                      </h3>
                      <span className="font-mono text-xs text-[#6B7794] shrink-0">{c.code}</span>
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
                    <p className="text-xs text-[#6B7794] mt-3 leading-relaxed break-words">{c.note}</p>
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
          <div className="rounded-[36px] bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#46567F] mg-guilloche text-white p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-xl">
            <div className="lg:col-span-5 space-y-5">
              <p className="text-xs font-semibold text-[#E8BCC8]">{t('privEyebrow')}</p>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight break-words">
                {t('privTitle')}
              </h2>
              <ul className="space-y-2.5 text-sm text-white/85">
                {[t('privBullet1'), t('privBullet2'), t('privBullet3')].map((line) => (
                  <li key={line} className="flex items-start gap-2.5">
                    <CheckCircle2 size={17} className="text-[#5DBB9C] mt-0.5 shrink-0" />
                    <span className="break-words">{line}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={onStartSignup}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-[#E8BCC8] text-[#2B3656] font-semibold text-sm hover:opacity-95 transition"
              >
                <span>{t('privCta')}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[
                { title: t('zone0Title'), sub: t('zone0Sub'), desc: t('zone0Desc') },
                { title: t('zone1Title'), sub: t('zone1Sub'), desc: t('zone1Desc') },
                { title: t('zone2Title'), sub: t('zone2Sub'), desc: t('zone2Desc') },
                { title: t('zone3Title'), sub: t('zone3Sub'), desc: t('zone3Desc') },
              ].map((z) => (
                <div
                  key={z.sub}
                  className="rounded-3xl bg-white/10 border border-white/15 p-5 space-y-2"
                >
                  <p className="text-xs font-semibold text-[#99BEE0]">{z.sub}</p>
                  <h3 className="font-display text-lg font-bold break-words">{z.title}</h3>
                  <p className="text-xs text-white/80 leading-relaxed break-words">{z.desc}</p>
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
                <h3 className="font-display text-2xl font-bold break-words">{t('roleSpecTitle')}</h3>
                <p className="text-sm text-[#6B7794] leading-relaxed break-words">
                  {t('roleSpecDesc')}
                </p>
                <ul className="text-sm text-[#343F5C] space-y-1.5 pt-1">
                  <li>· {t('roleSpecB1')}</li>
                  <li>· {t('roleSpecB2')}</li>
                  <li>· {t('roleSpecB3')}</li>
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPrivilegedAuth('specialist')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-[#D5DDEE] bg-white text-sm font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                >
                  <span>{t('roleSpecBtn')}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-7 mg-card-shadow flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#EFF4FE] text-[#5B84BF]">
                  <Building2 size={20} aria-hidden="true" />
                </div>
                <h3 className="font-display text-2xl font-bold break-words">
                  {t('roleAdminTitle')}
                </h3>
                <p className="text-sm text-[#6B7794] leading-relaxed break-words">
                  {t('roleAdminDesc')}
                </p>
                <ul className="text-sm text-[#343F5C] space-y-1.5 pt-1">
                  <li>· {t('roleAdminB1')}</li>
                  <li>· {t('roleAdminB2')}</li>
                  <li>· {t('roleAdminB3')}</li>
                </ul>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => onOpenPrivilegedAuth('admin')}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl border border-[#D5DDEE] bg-white text-sm font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                >
                  <span>{t('roleAdminBtn')}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Section 9: Illustrative Scenarios */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#5B84BF]">{t('scenEyebrow')}</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#2B3656] mt-1 break-words">
                {t('scenTitle')}
              </h2>
            </div>
            <p className="text-xs font-medium text-[#6B7794]">{t('scenDisclaimer')}</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              { quote: t('scen1Quote'), meta: t('scen1Meta') },
              { quote: t('scen2Quote'), meta: t('scen2Meta') },
              { quote: t('scen3Quote'), meta: t('scen3Meta') },
            ].map((item) => (
              <div
                key={item.meta}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col justify-between gap-4"
              >
                <p className="text-sm text-[#343F5C] leading-relaxed break-words">{item.quote}</p>
                <p className="text-xs font-semibold text-[#6B7794] pt-3 border-t border-[#E2E8F4] break-words">
                  {item.meta}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Section 10: Mobile App Showcase with Editorial Illustration */}
        <section className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12">
          <div className="rounded-[32px] bg-[#2B3656] mg-guilloche text-white p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8 space-y-4">
              <p className="text-xs font-semibold text-[#99BEE0]">{t('mobileShowcaseEyebrow')}</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold break-words">
                {t('mobileShowcaseTitle')}
              </h2>
              <p className="text-sm text-white/80 leading-relaxed max-w-xl break-words">
                {t('mobileShowcaseDesc')}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onOpenMobilePreview}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-white text-[#2B3656] text-sm font-semibold hover:bg-[#EFF4FE] transition"
                >
                  <Smartphone size={16} aria-hidden="true" />
                  <span>{t('mobileShowcaseBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNotify(t('mobileStoreToast'), 'info')}
                  className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white/10 border border-white/20 text-white text-sm font-semibold hover:bg-white/15 transition"
                >
                  <span>App Store / Google Play</span>
                </button>
              </div>
            </div>
            <div className="lg:col-span-4 flex justify-center">
              <div className="rounded-3xl bg-white/95 p-4 shadow-xl w-full max-w-[240px]">
                <MobileAppIllustration className="w-full h-auto" />
              </div>
            </div>
          </div>
        </section>

        {/* Section 11: FAQ Accordion */}
        <section id="faq" className="max-w-[920px] mx-auto px-5 sm:px-8 py-12 space-y-6">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold text-[#5B84BF]">{t('faqEyebrow')}</p>
            <h2 className="font-display text-3xl font-extrabold text-[#2B3656] break-words">
              {t('faqTitle')}
            </h2>
          </div>
          <div className="bg-white rounded-3xl border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow overflow-hidden">
            {faqItems.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-[#F8FAFE] transition-colors"
                  >
                    <span className="font-semibold text-sm sm:text-base text-[#2B3656] break-words">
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
                    <div className="px-6 pb-5 text-sm text-[#46567F] leading-relaxed break-words">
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
          <div className="rounded-[36px] bg-gradient-to-r from-[#DBD4E6] via-[#E8BCC8] to-[#99BEE0] p-7 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="hidden sm:flex h-24 w-28 rounded-3xl bg-white/90 p-2 items-center justify-center shrink-0 shadow-sm">
                <AccountReadyIllustration className="w-full h-full" />
              </div>
              <div className="space-y-2 max-w-xl">
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#2B3656] tracking-tight break-words">
                  {t('finalCtaTitle')}
                </h2>
                <p className="text-sm sm:text-base text-[#343F5C] break-words">
                  {t('finalCtaDesc')}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onStartSignup}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#2B3656] text-white text-sm font-semibold mg-btn-shadow hover:opacity-95 transition"
              >
                <span>{t('finalCtaBtn')}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenLogin}
                className="inline-flex items-center px-5 py-3.5 rounded-2xl bg-white text-[#2B3656] text-sm font-semibold hover:bg-[#EFF4FE] transition"
              >
                <span>{t('login')}</span>
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Section 13: Quiet Footer + Emergency Banner + Synced Language Picker */}
      <footer className="mt-12 bg-white border-t border-[#E2E8F4]">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 py-12 space-y-10">
          <div className="rounded-2xl bg-[#FDECEF] border border-[#E8BCC8] px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <ShieldAlert size={20} className="text-[#9B2C3F] mt-0.5 shrink-0" />
              <p className="text-sm text-[#9B2C3F] break-words">
                <strong>{t('emergencyTitle')}</strong> {t('emergencyDesc')}
              </p>
            </div>
            <a
              href="tel:1955"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#9B2C3F] text-white text-xs font-semibold whitespace-nowrap shrink-0 hover:opacity-90"
            >
              <PhoneCall size={14} aria-hidden="true" />
              <span>{t('call1955')}</span>
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <BrandMark />
              <p className="text-sm text-[#6B7794] leading-relaxed max-w-sm break-words">
                {t('footerDesc')}
              </p>
              <form onSubmit={handleNewsletter} className="flex flex-wrap sm:flex-nowrap items-center gap-2 max-w-sm">
                <label htmlFor="mg-newsletter" className="sr-only">
                  {t('newsletterPlaceholder')}
                </label>
                <input
                  id="mg-newsletter"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={t('newsletterPlaceholder')}
                  className="flex-1 min-w-[180px] h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm focus:outline-none focus:border-[#5B84BF]"
                />
                <button
                  type="submit"
                  className="h-11 px-4 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  {newsletterDone ? t('newsletterDone') : t('newsletterBtn')}
                </button>
              </form>
            </div>

            {[
              {
                heading: t('footerCol1'),
                links: [
                  t('footerLinkPay'),
                  t('footerLinkContract'),
                  t('footerLinkVault'),
                  t('footerLinkLaw'),
                  t('footerLinkSpec'),
                ],
              },
              {
                heading: t('footerCol2'),
                links: [
                  t('footerLinkGuide'),
                  t('footerLinkRights'),
                  t('footerLinkHrDraft'),
                  t('footerLinkEmergency'),
                ],
              },
              {
                heading: t('footerCol3'),
                links: [
                  t('footerLinkZones'),
                  t('footerLinkTerms'),
                  t('footerLinkPrivacy'),
                  t('footerLinkDisclaimer'),
                ],
              },
            ].map((col) => (
              <div key={col.heading} className="space-y-3">
                <h3 className="text-xs font-bold text-[#2B3656]">{col.heading}</h3>
                <ul className="space-y-2 text-sm text-[#6B7794]">
                  {col.links.map((label) => (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() => onNotify(t('footerLinkToast', { label }), 'info')}
                        className="hover:text-[#2B3656] transition-colors text-left break-words"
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
            <p className="break-words">{t('footerCopyright')}</p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F8FAFE] border border-[#E2E8F4]">
              <Sparkles size={13} className="text-[#5B84BF] shrink-0" aria-hidden="true" />
              <select
                data-testid="footer-lang-select"
                aria-label={t('selectLanguage')}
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
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
