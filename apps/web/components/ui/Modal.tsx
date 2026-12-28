'use client';

import { useEffect, useId, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  tone?: 'default' | 'danger';
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  tone = 'default',
  maxWidthClass = 'max-w-xl',
  children,
  footer,
}: ModalProps) {
  const { t } = useI18n();
  const titleId = useId();
  const descId = useId();
  // Drawn under <body>: inside its opener it could nest a form in a form, or be boxed in by an animated card.
  const inBrowser = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  // Modern Web Guidance: prevent page scroll under modal dialog + Escape dismiss
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!inBrowser) return null;
  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 overscroll-contain"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={description ? descId : undefined}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#2B3656]/55 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full ${maxWidthClass} max-h-[90dvh] flex flex-col bg-white rounded-t-3xl sm:rounded-3xl border border-[#E2E8F4] shadow-[0_30px_70px_-18px_rgba(43,54,86,0.5)] overflow-hidden`}
          >
            <div
              className={`flex items-start justify-between gap-4 px-6 py-5 border-b ${
                tone === 'danger' ? 'bg-[#FDECEF] border-[#E8BCC8]' : 'bg-white border-[#E2E8F4]'
              }`}
            >
              <div className="min-w-0">
                <h2
                  id={titleId}
                  className={`mg-text-section-title break-words ${
                    tone === 'danger' ? 'text-[#9B2C3F]' : 'text-[#2B3656]'
                  }`}
                >
                  {title}
                </h2>
                {description && (
                  <p id={descId} className="mg-text-body mt-1 leading-relaxed text-[#6B7794] break-words">
                    {description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={t('close')}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#6B7794] hover:bg-[#EFF4FE] hover:text-[#2B3656] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5B84BF] transition-colors shrink-0"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
            <div className="px-6 py-5 overflow-y-auto overscroll-contain flex-1 space-y-4">{children}</div>
            {footer && (
              <div className="px-6 py-4 bg-[#F8FAFE] border-t border-[#E2E8F4] flex flex-wrap items-center justify-end gap-3">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
