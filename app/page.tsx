'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { AuthFlow, type AuthScreenMode } from '@/components/auth/AuthFlow';
import { I18nProvider, useI18n } from '@/components/i18n/I18nProvider';
import { LandingPage } from '@/components/landing/LandingPage';
import { MobileOnboardingPreview } from '@/components/mobile/MobileOnboardingPreview';
import { ToastViewport, type ToastMessage } from '@/components/ui/Toast';
import { AdminWorkspace } from '@/components/workspace/AdminWorkspace';
import { SpecialistWorkspace } from '@/components/workspace/SpecialistWorkspace';
import { WorkerWorkspace } from '@/components/workspace/WorkerWorkspace';
import type { AuthUser } from '@/lib/types';

type AppView = 'landing' | 'auth' | 'workspace';

function MigrantGuardAppInner() {
  const searchParams = useSearchParams();
  const autostart = searchParams.get('autostart') === '1';
  const { lang, setLang, t } = useI18n();

  const [view, setView] = useState<AppView>(() => (autostart ? 'workspace' : 'landing'));
  const [authMode, setAuthMode] = useState<AuthScreenMode>('login');
  const [authPrivRole, setAuthPrivRole] = useState<'specialist' | 'admin'>('specialist');

  // Security rule: Bearer session token is kept strictly in React memory (NEVER localStorage)
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() =>
    autostart
      ? {
          id: 'u-worker-lan',
          displayName: 'Lan (Z0)',
          contact: 'local-device',
          role: 'worker',
          countryCode: 'TW',
          currency: 'VND',
          stage: 'working',
          dataMode: 'local_only',
          language: 'vi',
        }
      : null
  );
  const [authToken, setAuthToken] = useState<string | null>(null);

  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback(
    (text: string, tone: ToastMessage['tone'] = 'info') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToast({ id, tone, text });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(timer);
  }, [toast]);

  const enterLocalWorker = useCallback(
    (profile?: Partial<AuthUser>) => {
      setAuthToken(null);
      setCurrentUser({
        id: 'u-worker-lan',
        displayName: profile?.displayName ?? 'Lan (Z0)',
        contact: 'local-device',
        role: 'worker',
        countryCode: profile?.countryCode ?? 'TW',
        currency: profile?.currency ?? 'VND',
        stage: profile?.stage ?? 'working',
        dataMode: profile?.dataMode ?? 'local_only',
        language: profile?.language ?? lang,
      });
      setView('workspace');
    },
    [lang]
  );

  const handleAuthenticated = (user: AuthUser, token: string) => {
    setCurrentUser(user);
    setAuthToken(token);
    setView('workspace');
  };

  const handleLogout = async () => {
    if (authToken) {
      await fetch('/api/auth', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ action: 'logout' }),
      }).catch(() => {});
    }
    setAuthToken(null);
    setCurrentUser(null);
    setView('landing');
    notify(t('toastLoggedOut'), 'info');
  };

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        {view === 'landing' && (
          <motion.div
            key="landing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <LandingPage
              lang={lang}
              onLangChange={setLang}
              onStartSignup={() => {
                setAuthMode('signup_1');
                setView('auth');
              }}
              onOpenLogin={() => {
                setAuthMode('login');
                setView('auth');
              }}
              onOpenLocalWorker={() => {
                enterLocalWorker();
                notify(t('toastLocalOpened'), 'ok');
              }}
              onOpenPrivilegedAuth={(role) => {
                setAuthPrivRole(role);
                setAuthMode('privileged');
                setView('auth');
              }}
              onOpenMobilePreview={() => setMobilePreviewOpen(true)}
              onNotify={notify}
            />
          </motion.div>
        )}

        {view === 'auth' && (
          <motion.div
            key="auth"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <AuthFlow
              initialMode={authMode}
              initialPrivilegedRole={authPrivRole}
              lang={lang}
              onLangChange={setLang}
              onBackLanding={() => setView('landing')}
              onEnterLocalOnly={(profile) => {
                enterLocalWorker(profile);
                notify(t('toastLocalInit'), 'ok');
              }}
              onAuthenticated={handleAuthenticated}
              onNotify={notify}
            />
          </motion.div>
        )}

        {view === 'workspace' && currentUser && (
          <motion.div
            key={`ws-${currentUser.role}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            {currentUser.role === 'worker' && (
              <WorkerWorkspace
                user={currentUser}
                authToken={authToken}
                lang={lang}
                onLangChange={setLang}
                onOpenMobilePreview={() => setMobilePreviewOpen(true)}
                onSwitchWorkspace={() => {
                  setAuthMode('privileged');
                  setView('auth');
                }}
                onLogout={handleLogout}
                onNotify={notify}
              />
            )}

            {currentUser.role === 'specialist' && authToken && (
              <SpecialistWorkspace
                user={currentUser}
                authToken={authToken}
                lang={lang}
                onLangChange={setLang}
                onOpenMobilePreview={() => setMobilePreviewOpen(true)}
                onSwitchWorkspace={() => {
                  setAuthMode('privileged');
                  setView('auth');
                }}
                onLogout={handleLogout}
                onNotify={notify}
              />
            )}

            {currentUser.role === 'admin' && authToken && (
              <AdminWorkspace
                user={currentUser}
                authToken={authToken}
                lang={lang}
                onLangChange={setLang}
                onOpenMobilePreview={() => setMobilePreviewOpen(true)}
                onSwitchWorkspace={() => {
                  setAuthMode('privileged');
                  setView('auth');
                }}
                onLogout={handleLogout}
                onNotify={notify}
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <MobileOnboardingPreview
        open={mobilePreviewOpen}
        onClose={() => setMobilePreviewOpen(false)}
        lang={lang}
        onLangChange={setLang}
        onEnterWorkspace={() => enterLocalWorker()}
      />

      <ToastViewport toast={toast} onDismiss={() => setToast(null)} />
    </>
  );
}

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-[#F3F6FC] flex items-center justify-center text-sm text-[#46567F]">
      MigrantGuard AI...
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <I18nProvider>
        <MigrantGuardAppInner />
      </I18nProvider>
    </Suspense>
  );
}
