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
  Home,
  LayoutGrid,
  Plus,
  Wallet,
  X,
} from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';
import { BrandMark } from '@/components/ui/BrandMark';
import {
  HeroShieldIllustration,
  JurisdictionLawIllustration,
  PayrollCheckIllustration,
  PrivacyLockIllustration,
  SpecialistSupportIllustration,
} from '@/components/ui/Illustrations';
import { LANGUAGES } from '@/lib/i18n';
import type { SupportedLang } from '@/lib/types';

interface MobileOnboardingPreviewProps {
  open: boolean;
  onClose: () => void;
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onEnterWorkspace: () => void;
}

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
  const { t } = useI18n();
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

  const introSlides = [
    {
      art: <PrivacyLockIllustration className="w-[154px] max-w-full h-auto" />,
      title: t('mobSlide1Title'),
      desc: t('mobSlide1Desc'),
    },
    {
      art: <PayrollCheckIllustration className="w-[154px] max-w-full h-auto" />,
      title: t('mobSlide2Title'),
      desc: t('mobSlide2Desc'),
    },
    {
      art: <JurisdictionLawIllustration className="w-[154px] max-w-full h-auto" />,
      title: t('mobSlide3Title'),
      desc: t('mobSlide3Desc'),
    },
    {
      art: <SpecialistSupportIllustration className="w-[154px] max-w-full h-auto" />,
      title: t('mobSlide4Title'),
      desc: t('mobSlide4Desc'),
    },
  ];

  const pushDigit = (d: string) => {
    if (pin.length >= 6) return;
    const next = pin + d;
    setPin(next);
    if (next.length === 6) {
      setTimeout(() => setStep('biometrics'), 180);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2B3656]/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={t('mobilePreviewTitle')}
    >
      <div className="relative flex flex-col items-center gap-3">
        <div className="w-[390px] max-w-[94vw] flex items-center justify-between text-white text-xs px-1">
          <span className="font-semibold truncate">{t('mobilePreviewTitle')}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('close')}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/15 hover:bg-white/25 shrink-0"
          >
            <X size={14} />
            <span>{t('close')}</span>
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
                  <div className="pt-8 space-y-4 flex flex-col items-center">
                    <div className="rounded-3xl bg-white/95 p-3 shadow-lg mg-animate-float">
                      <HeroShieldIllustration className="w-[136px] max-w-full h-auto" />
                    </div>
                    <BrandMark inverted size="lg" />
                    <p className="text-sm text-white/85 max-w-[260px] break-words">
                      {t('brandTagline')}
                    </p>
                  </div>
                  <div className="w-full space-y-3 pb-4">
                    <button
                      type="button"
                      onClick={() => setStep('intro')}
                      className="w-full h-12 rounded-2xl bg-white text-[#2B3656] font-semibold text-sm hover:bg-[#EFF4FE] transition"
                    >
                      {t('mobStartExplore')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep('home')}
                      className="w-full text-xs text-[#99BEE0] font-semibold"
                    >
                      {t('mobSkipHome')}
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
                      {t('skip')}
                    </button>
                  </div>

                  <div className="text-center space-y-4 px-2">
                    <div className="mx-auto rounded-3xl bg-[#EFF4FE]/80 border border-[#E2E8F4] p-4 flex items-center justify-center max-w-[220px]">
                      {introSlides[introIdx].art}
                    </div>
                    <h3 className="font-display text-2xl font-extrabold text-[#2B3656] break-words">
                      {introSlides[introIdx].title}
                    </h3>
                    <p className="text-sm text-[#6B7794] leading-relaxed break-words">
                      {introSlides[introIdx].desc}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="flex justify-center gap-2">
                      {introSlides.map((_, i) => (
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
                        if (introIdx < introSlides.length - 1) {
                          setIntroIdx((i) => i + 1);
                        } else {
                          setStep('language');
                        }
                      }}
                      className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
                    >
                      {introIdx < introSlides.length - 1 ? t('mobNext') : t('mobChooseLang')}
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
                      <span className="text-xs font-semibold">{t('mob8Langs')}</span>
                    </div>
                    <h3 className="font-display text-2xl font-extrabold text-[#2B3656]">
                      {t('mobChooseYourLang')}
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
                    {t('mobContinuePin')}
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
                      <ArrowLeft size={14} /> {t('back')}
                    </button>
                    <div className="clear-both pt-2">
                      <h3 className="font-display text-xl font-extrabold text-[#2B3656]">
                        {t('mobPinTitle')}
                      </h3>
                      <p className="text-xs text-[#6B7794] mt-1">{t('mobPinDesc')}</p>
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
                      aria-label={t('mobBioEnable')}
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
                      aria-label={t('back')}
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
                      {t('mobBioTitle')}
                    </h3>
                    <p className="text-sm text-[#6B7794]">{t('mobBioDesc')}</p>
                  </div>
                  <div className="space-y-2.5">
                    <button
                      type="button"
                      onClick={() => setStep('permissions')}
                      className="w-full h-12 rounded-2xl bg-[#2B3656] text-white font-semibold text-sm"
                    >
                      {t('mobBioEnable')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep('permissions')}
                      className="w-full h-11 rounded-2xl border border-[#D5DDEE] text-[#2B3656] text-xs font-semibold"
                    >
                      {t('mobBioNoPin')}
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
                      {t('mobPermTitle')}
                    </h3>
                    <p className="text-xs text-[#6B7794]">{t('mobPermDesc')}</p>

                    {[
                      {
                        key: 'notifications' as const,
                        icon: Bell,
                        title: t('mobPermNotifTitle'),
                        desc: t('mobPermNotifDesc'),
                      },
                      {
                        key: 'camera' as const,
                        icon: Camera,
                        title: t('mobPermCamTitle'),
                        desc: t('mobPermCamDesc'),
                      },
                      {
                        key: 'files' as const,
                        icon: FileImage,
                        title: t('mobPermFilesTitle'),
                        desc: t('mobPermFilesDesc'),
                      },
                    ].map((p) => {
                      const Icon = p.icon;
                      const enabled = perms[p.key];
                      return (
                        <div
                          key={p.key}
                          className="p-3.5 rounded-2xl border border-[#E2E8F4] flex items-center justify-between gap-3"
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <Icon size={18} className="text-[#5B84BF] mt-0.5 shrink-0" />
                            <div className="min-w-0">
                              <p className="text-xs font-bold text-[#2B3656] break-words">{p.title}</p>
                              <p className="text-[11px] text-[#6B7794] mt-0.5 break-words">{p.desc}</p>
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
                    {t('mobEnterApp')}
                  </button>
                </motion.div>
              )}

              {step === 'home' && (
                <motion.div
                  key="home"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-4 space-y-4 pb-28 mg-wave-canvas min-h-full"
                >
                  <div className="rounded-3xl mg-kpi-hero mg-guilloche text-white p-5 space-y-2 shadow-lg">
                    <p className="text-xs text-[#D9EBFB]">{t('mobHomePeriod')}</p>
                    <p className="font-display text-2xl font-extrabold tabular-nums">−1.240.000 ₫</p>
                    <p className="text-xs text-white/85 break-words">{t('mobHomeDiffNote')}</p>
                  </div>

                  <div className="bg-white rounded-2xl border border-[#E2E8F4] p-4 space-y-2 mg-card-shadow">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span className="font-bold text-[#2B3656]">{t('mobVaultLocal')}</span>
                      <span className="text-[#25775C] font-semibold inline-flex items-center gap-1 shrink-0">
                        <CheckCircle2 size={13} /> {t('mobVaultValid')}
                      </span>
                    </div>
                    <p className="text-xs text-[#6B7794] break-words">{t('mobVaultItems')}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onEnterWorkspace();
                    }}
                    className="w-full h-12 rounded-2xl bg-gradient-to-r from-[#2B3656] to-[#46598C] text-white font-semibold text-sm mg-btn-shadow"
                  >
                    {t('mobOpenFullWeb')}
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Add bottom sheet */}
            {quickAddOpen && step === 'home' && (
              <div className="absolute inset-0 bg-[#2B3656]/50 flex items-end z-20">
                <div className="w-full bg-white rounded-t-3xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display font-bold text-base">{t('mobQuickAdd')}</h4>
                    <button
                      type="button"
                      onClick={() => setQuickAddOpen(false)}
                      aria-label={t('close')}
                    >
                      <X size={18} />
                    </button>
                  </div>
                  {[t('mobQa1'), t('mobQa2'), t('mobQa3'), t('mobQa4')].map((item) => (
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

          {/* Floating Translucent Pill Tab Bar + Raised Gradient FAB */}
          {step === 'home' && (
            <div className="absolute bottom-3 left-3 right-3 z-10">
              <div className="h-16 bg-white/92 backdrop-blur-md border border-[#E2E8F4] rounded-3xl px-3 flex items-center justify-around shadow-[0_12px_28px_-10px_rgba(43,54,86,0.28)]">
                <button
                  type="button"
                  className="flex flex-col items-center text-[10px] font-semibold text-[#2B3656] min-w-[52px]"
                >
                  <Home size={18} />
                  <span className="truncate max-w-[60px]">{t('mobTabHome')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEnterWorkspace();
                  }}
                  className="flex flex-col items-center text-[10px] font-medium text-[#6B7794] min-w-[52px]"
                >
                  <Wallet size={18} />
                  <span className="truncate max-w-[60px]">{t('mobTabPay')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setQuickAddOpen(true)}
                  aria-label={t('mobQuickAdd')}
                  className="-mt-7 h-13 w-13 rounded-2xl bg-gradient-to-br from-[#7FA8D8] to-[#E8BCC8] text-[#2B3656] shadow-lg border-2 border-white flex items-center justify-center hover:scale-105 active:scale-95 transition"
                >
                  <Plus size={22} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEnterWorkspace();
                  }}
                  className="flex flex-col items-center text-[10px] font-medium text-[#6B7794] min-w-[52px]"
                >
                  <FolderLock size={18} />
                  <span className="truncate max-w-[60px]">{t('mobTabVault')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setStep('splash')}
                  className="flex flex-col items-center text-[10px] font-medium text-[#6B7794] min-w-[52px]"
                >
                  <LayoutGrid size={18} />
                  <span className="truncate max-w-[60px]">{t('mobTabReplay')}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
