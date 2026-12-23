'use client';

import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';

export interface ToastMessage {
  id: string;
  tone: 'ok' | 'warn' | 'danger' | 'info';
  text: string;
}

interface ToastViewportProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastViewport({ toast, onDismiss }: ToastViewportProps) {
  const { t } = useI18n();
  return (
    <div
      className="fixed bottom-5 left-1/2 -translate-x-1/2 z-[60] pointer-events-none px-4 w-full max-w-md flex justify-center"
      aria-live="polite"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl bg-[#2B3656] text-white text-sm shadow-xl border border-white/10"
          >
            {toast.tone === 'ok' && (
              <CheckCircle2 size={17} className="text-[#5DBB9C] shrink-0" />
            )}
            {toast.tone === 'warn' && (
              <AlertTriangle size={17} className="text-[#E7B24C] shrink-0" />
            )}
            {toast.tone === 'danger' && (
              <AlertTriangle size={17} className="text-[#E8BCC8] shrink-0" />
            )}
            {toast.tone === 'info' && (
              <Info size={17} className="text-[#99BEE0] shrink-0" />
            )}
            <span className="leading-snug">{toast.text}</span>
            <button
              type="button"
              onClick={onDismiss}
              aria-label={t('close')}
              className="ml-1 p-1 rounded-lg text-white/70 hover:text-white hover:bg-white/10 shrink-0"
            >
              <X size={14} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
