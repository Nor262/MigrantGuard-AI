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
import { LANGUAGES } from '@/lib/i18n';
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
