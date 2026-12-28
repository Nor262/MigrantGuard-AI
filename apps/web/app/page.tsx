'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { I18nProvider, useI18n } from '@/components/i18n/I18nProvider';
import { LandingPage } from '@/components/landing/LandingPage';
import { ToastViewport, type ToastMessage } from '@/components/ui/Toast';

function Home() {
  const router = useRouter();
  const { lang, setLang } = useI18n();
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'info') => {
    setToast({ id: `t-${Date.now()}`, tone, text });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <>
      <LandingPage
        lang={lang}
        onLangChange={setLang}
        onStartSignup={() => router.push('/portal/dang-ky')}
        onOpenLogin={() => router.push('/portal/dang-nhap')}
        onOpenLocalWorker={() => router.push('/portal/dang-ky')}
        onOpenPrivilegedAuth={() => router.push('/portal/dang-nhap')}
        onNotify={notify}
      />
      <ToastViewport toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}

export default function HomePage() {
  return (
    <I18nProvider>
      <Home />
    </I18nProvider>
  );
}
