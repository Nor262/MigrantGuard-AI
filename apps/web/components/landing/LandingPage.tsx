'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronRight,
  FileText,
  Globe,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';
import { BrandMark } from '@/components/ui/BrandMark';
import {
  CorridorGlobeIllustration,
  HeroShieldIllustration,
  JurisdictionLawIllustration,
  MobileAppIllustration,
  PayrollCheckIllustration,
  PrivacyLockIllustration,
  SpecialistSupportIllustration,
} from '@/components/ui/Illustrations';
import { LANGUAGES } from '@migrantguard/i18n';
import type { SupportedLang } from '@/lib/types';

interface LandingPageProps {
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onStartSignup: () => void;
  onOpenLogin: () => void;
  onOpenLocalWorker: () => void;
  onOpenPrivilegedAuth: (role: 'specialist' | 'admin') => void;
  onNotify: (text: string, tone?: 'ok' | 'info' | 'warn') => void;
}

const CORRIDOR_CODES = ['TW', 'KR', 'JP', 'MY', 'SG', 'SA', 'DE', 'TH', 'AU', 'VN'] as const;

export function LandingPage({
  lang,
  onLangChange,
  onStartSignup,
  onOpenLogin,
  onOpenLocalWorker,
  onOpenPrivilegedAuth,
  onNotify,
}: LandingPageProps) {
  const { t, countryLabel } = useI18n();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterDone, setNewsletterDone] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const activeLangLabel = LANGUAGES.find((l) => l.code === lang)?.label ?? 'Tiếng Việt';

  useEffect(() => {
    if (!langMenuOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [langMenuOpen]);

  const lawCoverageItems = [
    { code: 'TW', status: 'approved' as const, label: t('statusApproved') },
    { code: 'KR', status: 'approved' as const, label: t('statusApproved') },
    { code: 'JP', status: 'pending' as const, label: t('statusPending') },
    { code: 'MY', status: 'approved' as const, label: t('statusApproved') },
    { code: 'SG', status: 'pending' as const, label: t('statusPending') },
    { code: 'SA', status: 'unsupported' as const, label: t('statusUnsupported') },
  ];

  const faqItems = [
    { q: t('faq2Q'), a: t('faq2A') },
    { q: t('faq5Q'), a: t('faq5A') },
    { q: t('faq3Q'), a: t('faq3A') },
    { q: t('faq1Q'), a: t('faq1A') },
    { q: t('faq4Q'), a: t('faq4A') },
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
    <div className="min-h-screen bg-[#F3F6FC] text-[#26304D] overflow-x-clip">
      {/* === STICKY TOP BAR (.nav) === */}
      <header className="sticky top-0 z-40 bg-[#F3F6FC]/82 backdrop-blur-xl border-b border-[#2B3656]/[0.06]">
        <div className="max-w-[1360px] mx-auto px-3.5 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-2">
          <div className="shrink-0">
            <BrandMark onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} />
          </div>

          <nav
            aria-label={t('navFeatures')}
            className="hidden lg:flex items-center gap-0.5 text-[13.5px] font-semibold text-[#46567F] min-w-0"
          >
            <a
              href="#features"
              className="px-3 py-2 rounded-xl hover:bg-white hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0"
            >
              {t('navFeatures')}
            </a>
            <a
              href="#how-it-works"
              className="px-3 py-2 rounded-xl hover:bg-white hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0"
            >
              {t('navHow')}
            </a>
            <a
              href="#law-coverage"
              className="px-3 py-2 rounded-xl hover:bg-white hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0"
            >
              {t('navCov')}
            </a>
            <a
              href="#privacy"
              className="px-3 py-2 rounded-xl hover:bg-white hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0"
            >
              {t('navPriv')}
            </a>
            <a
              href="#faq"
              className="px-3 py-2 rounded-xl hover:bg-white hover:text-[#2B3656] transition-colors whitespace-nowrap shrink-0"
            >
              {t('navFaq')}
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0 min-w-0">
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                data-testid="header-lang-select"
                aria-label={t('selectLanguage')}
                aria-expanded={langMenuOpen}
                aria-haspopup="listbox"
                onClick={() => setLangMenuOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl text-[13px] font-semibold text-[#46567F] hover:bg-white hover:text-[#2B3656] transition-colors whitespace-nowrap"
              >
                <Globe size={15} className="text-[#46567F] shrink-0" aria-hidden="true" />
                <span className="max-w-[92px] sm:max-w-[128px] truncate">{activeLangLabel}</span>
              </button>
              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label={t('selectLanguage')}
                  className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-[#E2E8F4] shadow-[0_20px_40px_-18px_rgba(43,54,86,0.35)] p-1.5 z-50"
                >
                  {LANGUAGES.map((l) => {
                    const active = l.code === lang;
                    return (
                      <button
                        key={l.code}
                        type="button"
                        role="option"
                        aria-selected={active}
                        onClick={() => {
                          onLangChange(l.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-[13px] flex items-center justify-between gap-2 transition ${
                          active
                            ? 'bg-[#EFF4FE] text-[#2B3656] font-bold'
                            : 'text-[#46567F] font-medium hover:bg-[#F3F6FC] hover:text-[#2B3656]'
                        }`}
                      >
                        <span className="truncate">{l.label}</span>
                        {active && <Check size={14} className="text-[#5B84BF] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden md:inline-flex items-center justify-center min-h-[40px] px-4 rounded-[14px] bg-white text-[#2B3656] text-[13.5px] font-bold shadow-[inset_0_0_0_1.5px_#D5DDEE] hover:bg-[#EFF4FE] active:scale-[0.97] transition whitespace-nowrap shrink-0"
            >
              {t('login')}
            </button>

            <button
              type="button"
              onClick={onStartSignup}
              aria-label={t('startFree')}
              className="mg-btn-primary inline-flex items-center justify-center gap-2 h-9 w-9 sm:h-auto sm:w-auto sm:min-h-[40px] sm:px-4 rounded-xl sm:rounded-[14px] text-[13.5px] font-bold whitespace-nowrap shrink-0"
            >
              <span className="hidden sm:inline">{t('startFree')}</span>
              <ArrowRight size={15} className="shrink-0 sm:hidden" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* === HERO SECTION (.hero + .hbg + .stage + .gc2) === */}
        <section className="relative overflow-hidden">
          {/* Drifting Pastel Blurred Orbs (.hbg) */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-[760px] overflow-hidden z-0"
            aria-hidden="true"
          >
            <div className="mg-animate-drift absolute -left-[120px] -top-[60px] w-[520px] h-[520px] rounded-full bg-[#DBD4E6] blur-[70px] opacity-75" />
            <div className="mg-animate-drift-2 absolute -right-[80px] top-[40px] w-[460px] h-[460px] rounded-full bg-[#99BEE0] blur-[70px] opacity-55" />
            <div className="mg-animate-drift-3 absolute left-[38%] top-[360px] w-[340px] h-[340px] rounded-full bg-[#E8BCC8] blur-[70px] opacity-50" />
          </div>

          <div className="relative z-10 max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-10 pb-16 sm:pt-16 lg:pt-[70px] lg:pb-[84px] grid grid-cols-1 lg:grid-cols-[1.05fr_1fr] gap-10 lg:gap-12 items-center">
            {/* Left Copy Column */}
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="min-w-0"
            >
              <div className="inline-flex items-center gap-2 py-1.5 pl-2 pr-3.5 rounded-full bg-white/80 shadow-[0_0_0_1px_rgba(43,54,86,0.08)] text-[12.5px] font-semibold text-[#46567F] max-w-full">
                <span className="bg-[#2B3656] text-white rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0">
                  {t('heroPillNew')}
                </span>
                <span className="truncate">{t('heroPillText')}</span>
              </div>

              <h1
                className="font-display font-extrabold text-[#26304D] tracking-[-0.035em] leading-[1.04] mt-5 mb-[18px] max-w-[640px] break-words"
                style={{ fontSize: 'clamp(2.35rem, 4.4vw, 4rem)', textWrap: 'balance' }}
              >
                {t('heroHeadlineBefore')}
                <em className="mg-h1-accent">{t('heroHeadlineAccent')}</em>
                {t('heroHeadlineAfter')}
              </h1>

              <p className="text-[16px] sm:text-[17px] leading-[1.6] text-[#46567F] max-w-[520px]">
                {t('heroSubhead')}
              </p>

              <div className="flex flex-wrap items-center gap-3 mt-7">
                <button
                  type="button"
                  onClick={onStartSignup}
                  className="mg-btn-primary inline-flex items-center justify-center gap-2 min-h-[54px] px-7 rounded-[16px] text-[15.5px] font-bold"
                >
                  <span>{t('heroCtaPrimary')}</span>
                  <ChevronRight size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center justify-center min-h-[54px] px-7 rounded-[16px] bg-white text-[#2B3656] text-[15.5px] font-bold shadow-[inset_0_0_0_1.5px_#D5DDEE] hover:bg-[#EFF4FE] active:scale-[0.97] transition"
                >
                  {t('heroCtaSecondary')}
                </button>
              </div>

              {/* Proof Row with 4 Overlapping Avatar Circles (.proof .avs) — clicking opens local worker workspace directly */}
              <button
                type="button"
                onClick={onOpenLocalWorker}
                className="group flex flex-wrap items-center gap-3.5 mt-7 text-[13px] text-[#46567F] text-left hover:text-[#2B3656] transition-colors"
              >
                <div className="flex items-center shrink-0" aria-hidden="true">
                  <span className="w-[34px] h-[34px] rounded-full border-[2.5px] border-white bg-[#5B84BF] text-white text-xs font-bold inline-flex items-center justify-center">
                    H
                  </span>
                  <span className="-ml-2.5 w-[34px] h-[34px] rounded-full border-[2.5px] border-white bg-[#D98BA6] text-white text-xs font-bold inline-flex items-center justify-center">
                    M
                  </span>
                  <span className="-ml-2.5 w-[34px] h-[34px] rounded-full border-[2.5px] border-white bg-[#9A8FD0] text-white text-xs font-bold inline-flex items-center justify-center">
                    R
                  </span>
                  <span className="-ml-2.5 w-[34px] h-[34px] rounded-full border-[2.5px] border-white bg-[#5DBB9C] text-white text-xs font-bold inline-flex items-center justify-center">
                    T
                  </span>
                </div>
                <span className="group-hover:underline underline-offset-4">{t('heroProofLine')}</span>
              </button>
            </motion.div>

            {/* Right Hero Vector Stage — true 1:1 square canvas with 3 symmetrically anchored floating cards */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="relative flex flex-col items-center justify-center md:px-10 lg:px-12 py-2 sm:py-4"
            >
              {/* True 1:1 Square Stage Anchor */}
              <div
                data-testid="hero-square-card"
                className="relative w-full max-w-[400px] sm:max-w-[432px] aspect-square mx-auto"
              >
                {/* Main White Rounded Square Vector Card — exact 1:1 square */}
                <div
                  data-testid="hero-stage-surface"
                  className="mg-stage-card relative flex items-center justify-center p-8 sm:p-10"
                >
                  <HeroShieldIllustration className="w-[78%] max-w-[328px] h-auto mg-animate-float" />
                </div>

                {/* Desktop / Tablet Floating Glass Cards — matched to reference geometry */}
                {/* Card 1: Upper-left overlapping left edge right above the pink star */}
                <button
                  type="button"
                  onClick={onOpenLocalWorker}
                  className="hidden md:flex mg-glass-float mg-animate-float-card absolute -left-[15%] top-[6.5%] z-20 py-3 pl-3.5 pr-5 items-center gap-3 text-left hover:scale-[1.02] transition-transform w-max max-w-[340px]"
                >
                  <span className="w-10 h-10 rounded-[13px] bg-[#FDECEF] text-[#C2546E] inline-flex items-center justify-center shrink-0">
                    <Wallet size={19} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-[13px] text-[#26304D] leading-snug whitespace-nowrap">
                      {t('heroFloat1Title')}
                    </div>
                    <div className="text-[11.5px] text-[#6B7794] mt-0.5 leading-tight whitespace-nowrap">
                      {t('heroFloat1Sub')}
                    </div>
                  </div>
                </button>

                {/* Card 2: Middle-right overlapping right half of shield & right square edge */}
                <button
                  type="button"
                  onClick={onOpenLocalWorker}
                  className="hidden md:flex mg-glass-float mg-animate-float-delayed absolute -right-[10%] top-[41.5%] z-20 py-3 pl-3.5 pr-5 items-center gap-3 text-left hover:scale-[1.02] transition-transform w-max max-w-[330px]"
                >
                  <span className="w-10 h-10 rounded-[13px] bg-[#E3F5EE] text-[#2F8A6D] inline-flex items-center justify-center shrink-0">
                    <ShieldCheck size={19} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-[13px] text-[#26304D] leading-snug whitespace-nowrap">
                      {t('heroFloat2Title')}
                    </div>
                    <div className="text-[11.5px] text-[#6B7794] mt-0.5 leading-tight whitespace-nowrap">
                      {t('heroFloat2Sub')}
                    </div>
                  </div>
                </button>

                {/* Card 3: Bottom-left straddling bottom-left corner below the golden coin */}
                <button
                  type="button"
                  onClick={onOpenLocalWorker}
                  className="hidden md:flex mg-glass-float mg-animate-float-delayed-2 absolute -left-[4%] -bottom-[5%] z-20 py-3 pl-3.5 pr-5 items-center gap-3 text-left hover:scale-[1.02] transition-transform w-max max-w-[350px]"
                >
                  <span className="w-10 h-10 rounded-[13px] bg-[#E6EEFB] text-[#3F6AAE] inline-flex items-center justify-center shrink-0">
                    <FileText size={19} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-[13px] text-[#26304D] leading-snug whitespace-nowrap">
                      {t('heroFloat3Title')}
                    </div>
                    <div className="text-[11.5px] text-[#6B7794] mt-0.5 leading-tight whitespace-nowrap">
                      {t('heroFloat3Sub')}
                    </div>
                  </div>
                </button>
              </div>

              {/* Mobile Stacked Cards (< md) so narrow viewports never clip overhanging cards */}
              <div className="mt-4 w-full max-w-[432px] grid grid-cols-1 sm:grid-cols-3 gap-2.5 md:hidden">
                <button
                  type="button"
                  onClick={onOpenLocalWorker}
                  className="mg-glass-float p-3.5 flex items-center gap-3 text-left"
                >
                  <span className="w-9 h-9 rounded-[12px] bg-[#FDECEF] text-[#C2546E] inline-flex items-center justify-center shrink-0">
                    <Wallet size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-[13px] text-[#26304D] leading-snug">
                      {t('heroFloat1Title')}
                    </div>
                    <div className="text-[11.5px] text-[#6B7794] mt-0.5">{t('heroFloat1Sub')}</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={onOpenLocalWorker}
                  className="mg-glass-float p-3.5 flex items-center gap-3 text-left"
                >
                  <span className="w-9 h-9 rounded-[12px] bg-[#E3F5EE] text-[#2F8A6D] inline-flex items-center justify-center shrink-0">
                    <ShieldCheck size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-[13px] text-[#26304D] leading-snug">
                      {t('heroFloat2Title')}
                    </div>
                    <div className="text-[11.5px] text-[#6B7794] mt-0.5">{t('heroFloat2Sub')}</div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={onOpenLocalWorker}
                  className="mg-glass-float p-3.5 flex items-center gap-3 text-left"
                >
                  <span className="w-9 h-9 rounded-[12px] bg-[#E6EEFB] text-[#3F6AAE] inline-flex items-center justify-center shrink-0">
                    <FileText size={18} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <div className="font-bold text-[13px] text-[#26304D] leading-snug">
                      {t('heroFloat3Title')}
                    </div>
                    <div className="text-[11.5px] text-[#6B7794] mt-0.5">{t('heroFloat3Sub')}</div>
                  </div>
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* === CORRIDOR MARQUEE (.strip) — seamless dual-track infinite loop across wide viewports === */}
        <section
          aria-label={t('navCov')}
          data-testid="corridor-marquee"
          className="mg-strip-mask overflow-hidden py-5 mt-1 w-full"
        >
          <div className="flex w-max mg-animate-marquee">
            {[0, 1].map((trackIdx) => (
              <div
                key={trackIdx}
                aria-hidden={trackIdx === 1}
                className="flex items-center gap-3.5 pr-3.5 shrink-0"
              >
                {[...CORRIDOR_CODES, ...CORRIDOR_CODES].map((code, idx) => (
                  <span
                    key={`${trackIdx}-${code}-${idx}`}
                    className="px-5 py-3 bg-white rounded-full font-semibold text-sm text-[#46567F] shadow-[0_0_0_1px_#E2E8F4] whitespace-nowrap shrink-0"
                  >
                    {countryLabel(code)}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        {/* === 4-COLUMN WHITE STAT BAR (.statbar) === */}
        <section className="max-w-[1224px] mx-auto px-5 sm:px-8 lg:px-0 mt-7">
          <div className="grid grid-cols-2 lg:grid-cols-4 bg-white rounded-[32px] shadow-[0_0_0_1px_rgba(43,54,86,0.06),0_20px_40px_-28px_rgba(43,54,86,0.4)] overflow-hidden divide-y sm:divide-y-0 divide-[#E8EDF6]">
            {[
              { val: t('metric1Val'), desc: t('metric1Desc') },
              { val: t('metric2Val'), desc: t('metric2Desc') },
              { val: t('metric3Val'), desc: t('metric3Desc') },
              { val: t('metric4Val'), desc: t('metric4Desc') },
            ].map((item, idx) => (
              <div
                key={item.val}
                className={`px-6 py-6 sm:px-7 flex flex-col gap-1 ${
                  idx > 0 ? 'lg:border-l border-[#E8EDF6]' : ''
                } ${idx % 2 === 1 ? 'border-l border-[#E8EDF6] lg:border-l' : ''}`}
              >
                <b className="font-display text-[24px] sm:text-[26px] font-extrabold tracking-[-0.02em] text-[#26304D]">
                  {item.val}
                </b>
                <span className="text-[13px] text-[#6B7794] leading-snug">{item.desc}</span>
              </div>
            ))}
          </div>
        </section>

        {/* === 12-COLUMN PASTEL BENTO GRID (.bento) === */}
        <section id="features" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-[90px]">
          <h2 className="font-display font-extrabold text-[32px] sm:text-[44px] leading-[1.06] tracking-[-0.03em] text-[#26304D] max-w-[720px]">
            {t('featuresTitle')}
          </h2>
          <p className="text-[16px] leading-[1.6] text-[#46567F] max-w-[600px] mt-3.5">
            {t('featuresSub')}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 mt-11">
            {/* Bento 1 (c7): Kiểm tra lương (#EFE9F7) */}
            <div className="lg:col-span-7 rounded-[34px] bg-[#EFE9F7] p-7 sm:p-[30px] shadow-[0_0_0_1px_rgba(43,54,86,0.05)] hover:-translate-y-1 hover:shadow-[0_26px_44px_-28px_rgba(43,54,86,0.45)] transition-all duration-200 flex flex-col md:flex-row items-stretch md:items-center gap-5">
              <div className="flex-1 min-w-0 flex flex-col gap-2.5">
                <h3 className="font-display text-[23px] font-extrabold tracking-[-0.02em] text-[#26304D]">
                  {t('feat1Title')}
                </h3>
                <p className="text-[14.5px] leading-[1.6] text-[#5A6784]">{t('feat1Desc')}</p>

                <div className="bg-white rounded-[20px] p-4 flex flex-col gap-2.5 mt-2 shadow-[0_10px_24px_-16px_rgba(43,54,86,0.4)]">
                  <div className="flex items-center justify-between gap-2 text-[13px] text-[#46567F]">
                    <span>{t('feat1Col1')}</span>
                    <b className="font-display text-[15px] text-[#2B3656] whitespace-nowrap tabular-nums">
                      8.420.000 ₫
                    </b>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[13px] text-[#46567F]">
                    <span>{t('feat1Col2')}</span>
                    <b className="font-display text-[15px] text-[#2B3656] whitespace-nowrap tabular-nums">
                      7.180.000 ₫
                    </b>
                  </div>
                  <div className="flex h-[9px] rounded-full overflow-hidden bg-[#E8EDF6]">
                    <span className="bg-[#5B84BF]" style={{ width: '85%' }} />
                    <span className="bg-[#E8BCC8]" style={{ width: '15%' }} />
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[13px] text-[#46567F]">
                    <span>{t('feat1Col3')}</span>
                    <b className="font-display text-[15px] text-[#C2546E] whitespace-nowrap tabular-nums">
                      −1.240.000 ₫
                    </b>
                  </div>
                </div>
              </div>
              <div className="w-full md:w-[205px] shrink-0 flex justify-center">
                <PayrollCheckIllustration className="w-[190px] md:w-full h-auto" />
              </div>
            </div>

            {/* Bento 2 (c5): Luật theo từng nơi (#E3EEFB) */}
            <div className="lg:col-span-5 rounded-[34px] bg-[#E3EEFB] p-7 sm:p-[30px] shadow-[0_0_0_1px_rgba(43,54,86,0.05)] hover:-translate-y-1 hover:shadow-[0_26px_44px_-28px_rgba(43,54,86,0.45)] transition-all duration-200 flex flex-col sm:flex-row lg:flex-row items-center gap-4">
              <div className="flex-1 min-w-0 flex flex-col gap-2.5">
                <h3 className="font-display text-[23px] font-extrabold tracking-[-0.02em] text-[#26304D]">
                  {t('feat2Title')}
                </h3>
                <p className="text-[14.5px] leading-[1.6] text-[#5A6784]">{t('feat2Desc')}</p>
              </div>
              <div className="w-[170px] shrink-0 flex justify-center">
                <JurisdictionLawIllustration className="w-full h-auto" />
              </div>
            </div>

            {/* Bento 3 (c4): Kho bằng chứng (#FBE9EF) */}
            <div className="lg:col-span-4 rounded-[34px] bg-[#FBE9EF] p-7 sm:p-[30px] shadow-[0_0_0_1px_rgba(43,54,86,0.05)] hover:-translate-y-1 hover:shadow-[0_26px_44px_-28px_rgba(43,54,86,0.45)] transition-all duration-200 flex flex-col gap-3">
              <h3 className="font-display text-[23px] font-extrabold tracking-[-0.02em] text-[#26304D]">
                {t('feat3Title')}
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#5A6784]">{t('feat3Desc')}</p>
              <div className="flex flex-col gap-3 mt-2">
                {[
                  { date: '03/12', text: t('bentoTl1Text') },
                  { date: '05/12', text: t('bentoTl2Text') },
                  { date: '11/12', text: t('bentoTl3Text') },
                ].map((ev) => (
                  <div key={ev.date} className="grid grid-cols-[14px_1fr] gap-x-2.5 items-start text-[12.5px]">
                    <span className="mt-1 w-2.5 h-2.5 rounded-full bg-[#D98BA6] shadow-[0_0_0_4px_rgba(217,139,166,0.25)]" />
                    <div>
                      <b className="block text-[#26304D] font-bold">{ev.date}</b>
                      <span className="text-[#6B7794]">{ev.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bento 4 (c4): Chuyên viên đồng hành (#E3F5EE) */}
            <div className="lg:col-span-4 rounded-[34px] bg-[#E3F5EE] p-7 sm:p-[30px] shadow-[0_0_0_1px_rgba(43,54,86,0.05)] hover:-translate-y-1 hover:shadow-[0_26px_44px_-28px_rgba(43,54,86,0.45)] transition-all duration-200 flex flex-col gap-2.5">
              <h3 className="font-display text-[23px] font-extrabold tracking-[-0.02em] text-[#26304D]">
                {t('feat4Title')}
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#5A6784]">{t('feat4Desc')}</p>
              <div className="mt-auto pt-3 flex justify-center">
                <SpecialistSupportIllustration className="w-[180px] max-w-full h-auto" />
              </div>
            </div>

            {/* Bento 5 (c4): Riêng tư từ đầu (#2B3656 Dark Navy) */}
            <div className="lg:col-span-4 rounded-[34px] bg-[#2B3656] text-white p-7 sm:p-[30px] shadow-[0_0_0_1px_rgba(43,54,86,0.08)] hover:-translate-y-1 hover:shadow-[0_26px_44px_-28px_rgba(43,54,86,0.55)] transition-all duration-200 flex flex-col gap-2.5">
              <h3 className="font-display text-[23px] font-extrabold tracking-[-0.02em] text-white">
                {t('feat5Title')}
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#C7D0EE]">{t('feat5Desc')}</p>
              <div className="mt-auto pt-3 flex justify-center">
                <PrivacyLockIllustration className="w-[180px] max-w-full h-auto" />
              </div>
            </div>

            {/* Bento 6 (c5): Nhiều ngôn ngữ (#E3EEFB — interactive 8-language switcher chips!) */}
            <div className="lg:col-span-5 rounded-[34px] bg-[#E3EEFB] p-7 sm:p-[30px] shadow-[0_0_0_1px_rgba(43,54,86,0.05)] hover:-translate-y-1 hover:shadow-[0_26px_44px_-28px_rgba(43,54,86,0.45)] transition-all duration-200 flex flex-col gap-3">
              <h3 className="font-display text-[23px] font-extrabold tracking-[-0.02em] text-[#26304D]">
                {t('feat6Title')}
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#5A6784]">{t('feat6Desc')}</p>
              <div className="flex flex-wrap gap-2 mt-2">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => onLangChange(l.code)}
                    className={`rounded-full px-3.5 py-2 text-[12.5px] transition-all ${
                      lang === l.code
                        ? 'bg-white text-[#2B3656] font-bold shadow-[0_0_0_1.5px_#5B84BF,0_6px_14px_-8px_rgba(43,54,86,0.35)]'
                        : 'bg-white text-[#46567F] font-semibold hover:bg-[#F8FAFE] hover:text-[#2B3656]'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bento 7 (c7): Đọc hợp đồng (#F3EEFA) */}
            <div className="lg:col-span-7 rounded-[34px] bg-[#F3EEFA] p-7 sm:p-[30px] shadow-[0_0_0_1px_rgba(43,54,86,0.05)] hover:-translate-y-1 hover:shadow-[0_26px_44px_-28px_rgba(43,54,86,0.45)] transition-all duration-200 flex flex-col md:flex-row items-center gap-5">
              <div className="flex-1 min-w-0 flex flex-col gap-2.5">
                <h3 className="font-display text-[23px] font-extrabold tracking-[-0.02em] text-[#26304D]">
                  {t('feat7Title')}
                </h3>
                <p className="text-[14.5px] leading-[1.6] text-[#5A6784]">{t('feat7Desc')}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-[#DDF3EA] text-[#25775C]">
                    {t('bentoContractC1')}
                  </span>
                  <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-[#FCEBCF] text-[#9A6A12]">
                    {t('bentoContractC2')}
                  </span>
                  <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-[#E8EDF6] text-[#46567F]">
                    {t('bentoContractC3')}
                  </span>
                </div>
              </div>
              <div className="w-[195px] shrink-0 flex justify-center">
                <MobileAppIllustration className="w-full h-auto" />
              </div>
            </div>
          </div>
        </section>

        {/* === HOW IT WORKS (.hbox — 3-column unified white box with giant numerals & SVGs) === */}
        <section id="how-it-works" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-[90px]">
          <h2 className="font-display font-extrabold text-[32px] sm:text-[44px] leading-[1.06] tracking-[-0.03em] text-[#26304D] max-w-[720px]">
            {t('howRefTitle')}
          </h2>
          <p className="text-[16px] leading-[1.6] text-[#46567F] max-w-[600px] mt-3.5">
            {t('howRefSub')}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 mt-11 bg-white rounded-[38px] shadow-[0_0_0_1px_rgba(43,54,86,0.06),0_24px_48px_-30px_rgba(43,54,86,0.4)] overflow-hidden divide-y lg:divide-y-0 lg:divide-x divide-[#E8EDF6]">
            {[
              {
                num: '1',
                title: t('step1Title'),
                desc: t('step1Desc'),
                visual: <MobileAppIllustration className="w-[204px] max-w-full h-auto" />,
              },
              {
                num: '2',
                title: t('step2Title'),
                desc: t('step2Desc'),
                visual: <JurisdictionLawIllustration className="w-[204px] max-w-full h-auto" />,
              },
              {
                num: '3',
                title: t('step3Title'),
                desc: t('step3Desc'),
                visual: <SpecialistSupportIllustration className="w-[204px] max-w-full h-auto" />,
              },
            ].map((step) => (
              <div key={step.num} className="relative p-7 sm:p-8 flex flex-col gap-2">
                <span
                  aria-hidden="true"
                  className="pointer-events-none select-none absolute right-6 top-3.5 font-display font-extrabold text-[68px] leading-none text-[#EEF2FA]"
                >
                  {step.num}
                </span>
                <div className="relative z-10 min-h-[170px] flex items-center justify-center">
                  {step.visual}
                </div>
                <h3 className="font-display text-[22px] font-extrabold text-[#26304D] mt-2">
                  {step.title}
                </h3>
                <p className="text-[14.5px] leading-[1.6] text-[#5A6784]">{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* === LAW COVERAGE BY JURISDICTION (.covg) === */}
        <section id="law-coverage" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-[90px]">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-4">
            <div className="rounded-[36px] bg-[#E3EEFB] p-8 sm:p-9 flex flex-col gap-3">
              <h2 className="font-display font-extrabold text-[30px] sm:text-[38px] leading-[1.08] tracking-[-0.03em] text-[#26304D]">
                {t('covTitle')}
              </h2>
              <p className="text-[15.5px] leading-[1.6] text-[#46567F]">{t('covDesc')}</p>
              <div className="flex flex-wrap gap-2 mt-1">
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-[#DDF3EA] text-[#25775C]">
                  {t('statusApproved')}
                </span>
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-[#FCEBCF] text-[#9A6A12]">
                  {t('statusPending')}
                </span>
                <span className="inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold bg-[#E8EDF6] text-[#6B7794]">
                  {t('statusUnsupported')}
                </span>
              </div>
              <div className="mt-2 flex justify-center">
                <CorridorGlobeIllustration className="w-full max-w-[260px] h-auto" />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {lawCoverageItems.map((c) => (
                <div
                  key={c.code}
                  className="bg-white rounded-[28px] p-6 flex flex-col justify-between gap-5 shadow-[0_0_0_1px_rgba(43,54,86,0.06)] hover:-translate-y-1 transition-transform"
                >
                  <b className="font-display text-[21px] font-extrabold text-[#26304D]">
                    {countryLabel(c.code)}
                  </b>
                  <span
                    className={`inline-flex items-center px-3 py-1.5 rounded-full text-xs font-bold w-fit ${
                      c.status === 'approved'
                        ? 'bg-[#DDF3EA] text-[#25775C]'
                        : c.status === 'pending'
                        ? 'bg-[#FCEBCF] text-[#9A6A12]'
                        : 'bg-[#E8EDF6] text-[#6B7794]'
                    }`}
                  >
                    {c.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* === DARK PRIVACY ARCHITECTURE BANNER (.dk) === */}
        <section id="privacy" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-[100px]">
          <div className="mg-guilloche rounded-[40px] sm:rounded-[46px] bg-gradient-to-br from-[#2B3656] via-[#343F5C] to-[#4A5A8C] text-white p-8 sm:p-14 lg:p-[64px] grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
            <div>
              <h2 className="font-display font-extrabold text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.03em] text-white">
                {t('privTitle')}
              </h2>
              <p className="text-[16px] leading-[1.6] text-[#C7D0EE] mt-3.5 max-w-[520px]">
                {t('privEyebrow')}
              </p>

              <div className="flex flex-col gap-3.5 mt-7">
                {[t('privBullet1'), t('privBullet2'), t('privBullet3')].map((pt) => (
                  <div key={pt} className="flex items-start gap-3.5 text-[14.5px] leading-[1.55] text-[#E3E9FA]">
                    <span className="w-[26px] h-[26px] rounded-[9px] bg-[#E8BCC8]/25 text-[#F3C6D3] inline-flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={14} strokeWidth={2.4} aria-hidden="true" />
                    </span>
                    <span>{pt}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8">
                <button
                  type="button"
                  onClick={onStartSignup}
                  className="inline-flex items-center justify-center min-h-[48px] px-6 rounded-[14px] bg-gradient-to-br from-[#E8BCC8] to-[#D9A0B4] text-[#2B3656] font-bold text-sm hover:opacity-95 active:scale-[0.97] transition"
                >
                  {t('privCta')}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {[
                { title: t('zone0Title'), desc: t('zone0Desc') },
                { title: t('zone1Title'), desc: t('zone1Desc') },
                { title: t('zone2Title'), desc: t('zone2Desc') },
                { title: t('zone3Title'), desc: t('zone3Desc') },
              ].map((z) => (
                <div
                  key={z.title}
                  className="bg-white/[0.09] border border-white/[0.14] rounded-[24px] p-5 backdrop-blur-sm"
                >
                  <b className="block font-display text-[24px] sm:text-[26px] font-extrabold text-[#F3C6D3] leading-tight">
                    {z.title}
                  </b>
                  <span className="block text-[13px] text-[#C7D0EE] leading-relaxed mt-2">
                    {z.desc}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* === DUO ROLE CARDS (.duo — Specialist & Admin Portals) === */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-[90px]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="rounded-[34px] bg-[#E3F5EE] p-8 sm:p-9 shadow-[0_0_0_1px_rgba(43,54,86,0.05)] flex flex-col gap-3">
              <h3 className="font-display text-[24px] font-extrabold text-[#26304D]">
                {t('roleSpecTitle')}
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#5A6784]">{t('roleSpecDesc')}</p>
              <ul className="space-y-2.5 my-2 text-[14.5px] text-[#33406A]">
                {[t('roleSpecB1'), t('roleSpecB2'), t('roleSpecB3')].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-1.5 w-3 h-3 rounded-[5px] bg-[#2B3656]/85 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-2">
                <button
                  type="button"
                  onClick={() => onOpenPrivilegedAuth('specialist')}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[14px] bg-white text-[#2B3656] text-sm font-bold shadow-[inset_0_0_0_1.5px_#D5DDEE] hover:bg-[#EFF4FE] transition"
                >
                  {t('roleSpecBtn')}
                </button>
              </div>
            </div>

            <div className="rounded-[34px] bg-[#FBE9EF] p-8 sm:p-9 shadow-[0_0_0_1px_rgba(43,54,86,0.05)] flex flex-col gap-3">
              <h3 className="font-display text-[24px] font-extrabold text-[#26304D]">
                {t('roleAdminTitle')}
              </h3>
              <p className="text-[14.5px] leading-[1.6] text-[#5A6784]">{t('roleAdminDesc')}</p>
              <ul className="space-y-2.5 my-2 text-[14.5px] text-[#33406A]">
                {[t('roleAdminB1'), t('roleAdminB2'), t('roleAdminB3')].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span className="mt-1.5 w-3 h-3 rounded-[5px] bg-[#2B3656]/85 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-2">
                <button
                  type="button"
                  onClick={() => onOpenPrivilegedAuth('admin')}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[14px] bg-white text-[#2B3656] text-sm font-bold shadow-[inset_0_0_0_1.5px_#D5DDEE] hover:bg-[#EFF4FE] transition"
                >
                  {t('roleAdminBtn')}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* === ILLUSTRATIVE STORIES (.stg) === */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-[90px]">
          <h2 className="font-display font-extrabold text-[32px] sm:text-[44px] leading-[1.06] tracking-[-0.03em] text-[#26304D]">
            {t('scenTitle')}
          </h2>
          <p className="text-[15.5px] leading-[1.6] text-[#46567F] mt-2.5">
            {t('scenDisclaimer')}
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-10">
            {[
              { initial: 'L', bg: '#5B84BF', quote: t('scen1Quote'), meta: t('scen1Meta') },
              { initial: 'H', bg: '#D98BA6', quote: t('scen2Quote'), meta: t('scen2Meta') },
              { initial: 'M', bg: '#9A8FD0', quote: t('scen3Quote'), meta: t('scen3Meta') },
            ].map((s) => (
              <div
                key={s.initial}
                className="bg-white rounded-[32px] p-7 sm:p-[30px] shadow-[0_0_0_1px_rgba(43,54,86,0.06)] flex flex-col justify-between gap-6"
              >
                <p className="font-display text-[18px] leading-[1.45] tracking-[-0.01em] text-[#26304D]">
                  {s.quote}
                </p>
                <div className="flex items-center gap-3">
                  <span
                    className="w-[42px] h-[42px] rounded-full text-white font-bold inline-flex items-center justify-center shrink-0"
                    style={{ backgroundColor: s.bg }}
                  >
                    {s.initial}
                  </span>
                  <div className="text-[13px] text-[#6B7794] leading-snug">{s.meta}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* === MOBILE APP BANNER (.appb) === */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-[90px]">
          <div className="mg-guilloche rounded-[40px] bg-gradient-to-br from-[#343F5C] to-[#5470A8] p-8 sm:p-14 grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-8 items-center">
            <div>
              <h2 className="font-display font-extrabold text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.03em] text-white">
                {t('mobileShowcaseTitle')}
              </h2>
              <p className="text-[16px] leading-[1.6] text-[#C7D0EE] mt-3.5 max-w-[540px]">
                {t('mobileShowcaseDesc')}
              </p>
              <div className="flex flex-wrap gap-3 mt-7">
                <button
                  type="button"
                  onClick={onStartSignup}
                  className="inline-flex flex-col items-start bg-black text-white border border-white/30 rounded-[16px] px-5 py-2.5 min-w-[164px] hover:bg-black/85 transition"
                >
                  <small className="text-[10.5px] opacity-80">{t('mobileDownloadOn')}</small>
                  <b className="text-[17px] leading-tight">App Store</b>
                </button>
                <button
                  type="button"
                  onClick={onStartSignup}
                  className="inline-flex flex-col items-start bg-black text-white border border-white/30 rounded-[16px] px-5 py-2.5 min-w-[164px] hover:bg-black/85 transition"
                >
                  <small className="text-[10.5px] opacity-80">{t('mobileDownloadOn')}</small>
                  <b className="text-[17px] leading-tight">Google Play</b>
                </button>
                <button
                  type="button"
                  onClick={onOpenLocalWorker}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-[16px] bg-white/15 border border-white/25 text-white text-sm font-semibold hover:bg-white/25 transition"
                >
                  <ArrowRight size={16} aria-hidden="true" />
                  <span>{t('heroCtaPrimary')}</span>
                </button>
              </div>
            </div>
            <div className="flex justify-center">
              <MobileAppIllustration className="w-full max-w-[300px] h-auto mg-animate-float" />
            </div>
          </div>
        </section>

        {/* === 2-COLUMN FAQ (.faqg) === */}
        <section id="faq" className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-[90px]">
          <div className="grid grid-cols-1 lg:grid-cols-[0.8fr_1.4fr] gap-10 lg:gap-12 items-start">
            <div>
              <h2 className="font-display font-extrabold text-[32px] sm:text-[42px] leading-[1.08] tracking-[-0.03em] text-[#26304D]">
                {t('faqEyebrow')}
              </h2>
              <p className="text-[15.5px] leading-[1.6] text-[#46567F] mt-3">
                {t('faqRefSub')}
              </p>
              <div className="mt-5">
                <button
                  type="button"
                  onClick={onOpenLocalWorker}
                  className="inline-flex items-center justify-center min-h-[44px] px-5 rounded-[14px] bg-white text-[#2B3656] text-sm font-bold shadow-[inset_0_0_0_1.5px_#D5DDEE] hover:bg-[#EFF4FE] transition"
                >
                  {t('faqContactSupport')}
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              {faqItems.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="bg-white rounded-[22px] shadow-[0_0_0_1px_rgba(43,54,86,0.07)] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      className="w-full text-left px-6 py-5 text-[16px] font-bold text-[#26304D] flex items-center justify-between gap-4"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        size={18}
                        className={`shrink-0 text-[#5B84BF] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-[14.5px] leading-[1.65] text-[#5A6784]">
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* === FINAL GRADIENT CTA BANNER (.ctab) === */}
        <section className="max-w-[1320px] mx-auto px-5 sm:px-8 lg:px-12 pt-20 sm:pt-[100px]">
          <div className="rounded-[40px] sm:rounded-[46px] bg-gradient-to-br from-[#DBD4E6] via-[#E8BCC8] to-[#99BEE0] p-8 sm:p-14 lg:p-16 flex flex-col lg:flex-row items-center gap-8 lg:gap-10 overflow-hidden">
            <div className="flex-1 text-center lg:text-left">
              <h2 className="font-display font-extrabold text-[30px] sm:text-[42px] leading-[1.08] tracking-[-0.03em] text-[#26304D]">
                {t('finalCtaTitle')}
              </h2>
              <p className="text-[16px] leading-[1.6] text-[#46567F] mt-3 max-w-[560px] mx-auto lg:mx-0">
                {t('finalCtaDesc')}
              </p>
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 mt-7">
                <button
                  type="button"
                  onClick={onStartSignup}
                  className="mg-btn-primary inline-flex items-center justify-center gap-2 min-h-[54px] px-7 rounded-[16px] text-[15.5px] font-bold"
                >
                  <span>{t('finalCtaBtn')}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="inline-flex items-center justify-center min-h-[54px] px-7 rounded-[16px] bg-white text-[#2B3656] text-[15.5px] font-bold shadow-[inset_0_0_0_1.5px_#D5DDEE] hover:bg-[#EFF4FE] transition"
                >
                  {t('login')}
                </button>
              </div>
            </div>
            <div className="w-[240px] sm:w-[260px] shrink-0">
              <HeroShieldIllustration className="w-full h-auto mg-animate-float" />
            </div>
          </div>
        </section>
      </main>

      {/* === 5-COLUMN DARK NAVY FOOTER (.foot2) === */}
      <footer className="mt-[90px] bg-[#2B3656] text-[#C7D0EE] pt-14 pb-8 px-5 sm:px-10 lg:px-12">
        <div className="max-w-[1224px] mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.6fr_repeat(4,1fr)] gap-9">
            {/* Brand + Newsletter + Socials */}
            <div>
              <BrandMark inverted />
              <p className="mt-3.5 mb-4 text-[13.5px] leading-[1.65] max-w-[340px]">
                {t('footerDesc')}
              </p>
              <form onSubmit={handleNewsletter} className="flex gap-2 max-w-[340px]">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder={t('newsletterPlaceholder')}
                  aria-label={t('newsletterPlaceholder')}
                  className="flex-1 min-w-0 h-[46px] rounded-[14px] border border-white/20 bg-white/[0.08] px-3.5 text-[13.5px] text-white placeholder:text-[#8E9BC0] focus:outline-none focus:border-[#E8BCC8]"
                />
                <button
                  type="submit"
                  className="rounded-[14px] bg-[#E8BCC8] text-[#2B3656] font-bold text-sm px-4 hover:opacity-95 transition whitespace-nowrap"
                >
                  {newsletterDone ? t('newsletterDone') : t('newsletterBtn')}
                </button>
              </form>
              <div className="flex gap-2.5 mt-4">
                {(['F', 'Z', 'Y', 'T'] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => onNotify(t('footerLinkToast', { label: ch }), 'info')}
                    className="w-10 h-10 rounded-[13px] border border-white/20 bg-white/[0.06] text-white font-bold text-sm hover:bg-white/[0.16] transition"
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            {/* Col 1: Sản phẩm */}
            <div className="flex flex-col gap-0.5">
              <b className="text-white text-sm mb-2.5">{t('footerCol1')}</b>
              {[
                { label: t('footerLinkPay'), action: onOpenLocalWorker },
                { label: t('footerLinkContract'), action: onOpenLocalWorker },
                { label: t('footerLinkVault'), action: onOpenLocalWorker },
                { label: t('footerLinkLaw'), action: onOpenLocalWorker },
                { label: t('footerLinkSpec'), action: () => onOpenPrivilegedAuth('specialist') },
              ].map((lnk) => (
                <button
                  key={lnk.label}
                  type="button"
                  onClick={lnk.action}
                  className="text-left text-[13.5px] text-[#C7D0EE] py-1.5 hover:text-white transition-colors"
                >
                  {lnk.label}
                </button>
              ))}
            </div>

            {/* Col 2: Tài nguyên */}
            <div className="flex flex-col gap-0.5">
              <b className="text-white text-sm mb-2.5">{t('footerCol2')}</b>
              {[
                { label: t('footerLinkGuide'), action: onStartSignup },
                { label: t('footerLinkRights'), action: onOpenLocalWorker },
                { label: t('footerLinkHrDraft'), action: onOpenLocalWorker },
                { label: t('footerLinkEmergency'), action: onOpenLocalWorker },
                { label: t('footerLinkChangelog'), action: () => onNotify(t('footerLinkToast', { label: t('footerLinkChangelog') }), 'info') },
              ].map((lnk) => (
                <button
                  key={lnk.label}
                  type="button"
                  onClick={lnk.action}
                  className="text-left text-[13.5px] text-[#C7D0EE] py-1.5 hover:text-white transition-colors"
                >
                  {lnk.label}
                </button>
              ))}
            </div>

            {/* Col 3: Về chúng tôi */}
            <div className="flex flex-col gap-0.5">
              <b className="text-white text-sm mb-2.5">{t('footerColAbout')}</b>
              {[
                { label: t('footerLinkMission'), action: () => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' }) },
                { label: t('footerLinkZones'), action: () => document.getElementById('privacy')?.scrollIntoView({ behavior: 'smooth' }) },
                { label: t('footerLinkPartners'), action: () => onOpenPrivilegedAuth('specialist') },
                { label: t('footerLinkContact'), action: onOpenLocalWorker },
              ].map((lnk) => (
                <button
                  key={lnk.label}
                  type="button"
                  onClick={lnk.action}
                  className="text-left text-[13.5px] text-[#C7D0EE] py-1.5 hover:text-white transition-colors"
                >
                  {lnk.label}
                </button>
              ))}
            </div>

            {/* Col 4: Pháp lý */}
            <div className="flex flex-col gap-0.5">
              <b className="text-white text-sm mb-2.5">{t('footerColLegal')}</b>
              {[
                { label: t('footerLinkTerms'), action: () => onNotify(t('footerLinkToast', { label: t('footerLinkTerms') }), 'info') },
                { label: t('footerLinkPrivacy'), action: () => document.getElementById('privacy')?.scrollIntoView({ behavior: 'smooth' }) },
                { label: t('footerLinkCookie'), action: () => onNotify(t('footerLinkToast', { label: t('footerLinkCookie') }), 'info') },
                { label: t('footerLinkDisclaimer'), action: () => onNotify(t('footerLinkToast', { label: t('footerLinkDisclaimer') }), 'info') },
                { label: t('footerLinkTransparency'), action: () => onOpenPrivilegedAuth('admin') },
              ].map((lnk) => (
                <button
                  key={lnk.label}
                  type="button"
                  onClick={lnk.action}
                  className="text-left text-[13.5px] text-[#C7D0EE] py-1.5 hover:text-white transition-colors"
                >
                  {lnk.label}
                </button>
              ))}
            </div>
          </div>

          {/* Emergency Rose Notice (.fmid) */}
          <div className="mt-11 px-6 py-5 rounded-[22px] bg-[#E8BCC8]/[0.14] border border-[#E8BCC8]/30 flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 text-[13.5px] leading-[1.55]">
            <b className="text-[#F3C6D3] whitespace-nowrap">{t('emergencyTitle')}</b>
            <span>{t('emergencyDesc')}</span>
          </div>

          {/* Bottom Bar (.fbot) with synced 8-Language Selector */}
          <div className="mt-6 pt-5 border-t border-white/[0.12] flex flex-wrap items-center gap-4 text-[12.5px]">
            <span>{t('footerCopyright')}</span>
            <span className="flex-1" />
            <label className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 px-3 py-2 text-white text-[12.5px]">
              <Globe size={15} className="shrink-0" aria-hidden="true" />
              <span className="sr-only">{t('selectLanguage')}</span>
              <select
                data-testid="footer-lang-select"
                aria-label={t('selectLanguage')}
                value={lang}
                onChange={(e) => onLangChange(e.target.value as SupportedLang)}
                className="bg-[#2B3656] text-white font-semibold focus:outline-none cursor-pointer"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </footer>
    </div>
  );
}
