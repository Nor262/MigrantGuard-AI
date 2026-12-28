'use client';

import {
  Fragment,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import {
  currentSession,
  isServerAccount,
  logout,
  seed,
  startServerSync,
  storable,
  Store,
  type Ctx,
  type Outcome,
  type Role,
  type Session,
  setLang,
  langOf,
  setRenderLang,
} from '@migrantguard/app-core';
import { DataLoader } from './DataLoader';
import { isSupportedLang, STORAGE_LANG_KEY } from '@migrantguard/i18n';
import { saveDownload } from '@/lib/client/files';
import { remote } from '@/lib/client/portal-remote';

export const ROLE_PATH: Record<Role, string> = {
  worker: 'lao-dong',
  specialist: 'chuyen-vien',
  operator: 'van-hanh',
};
export const roleOfPath = (path: string): Role | undefined =>
  (Object.keys(ROLE_PATH) as Role[]).find((role) => ROLE_PATH[role] === path);

const KEY = 'mg_portal_v1';
const persistence = {
  load: () => localStorage.getItem(KEY),
  // Storage can be full or blocked (private mode); the session then lives in memory only.
  save: (data: string) => {
    try {
      localStorage.setItem(KEY, storable(data));
    } catch {
      /* keep going in memory */
    }
  },
};

interface Portal {
  ctx: Ctx;
  session: Session | null;
  toast: string;
  notify: (message: string) => void;
  /** The server account's data could not be read; what is on screen is not its records. */
  loadFailed: boolean;
  /** Re-reads the server account's data. */
  refresh: () => Promise<void>;
}

// Records written before the first load would be replaced by the server's copy, so they wait here.
let firstLoad: ((store: Store) => void) | undefined;
export const onFirstLoad = (write: (store: Store) => void) => {
  firstLoad = write;
};

/** Mirrors the signed-in account's records with the server until they sign out. */
function useServerSync(store: Store, notify: (message: string) => void) {
  const session = currentSession(store);
  const email = session && isServerAccount(store) ? session.email : '';
  const role = session?.role;
  const name = session?.name ?? '';
  const [loaded, setLoaded] = useState('');
  const sync = useRef<ReturnType<typeof startServerSync>>(undefined);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    if (!email || !role) return;
    const current = startServerSync(store, remote, role, name, notify);
    sync.current = current;
    void current.ready.then((ok) => {
      setLoadFailed(!ok);
      firstLoad?.(store);
      firstLoad = undefined;
      setLoaded(email);
    });
    return () => {
      current.stop();
      sync.current = undefined;
    };
  }, [store, email, role, name, notify]);

  // Signing out drops the account's records from this browser.
  const before = useRef(email);
  useEffect(() => {
    if (before.current && !email && !currentSession(store)) {
      void remote.logout();
      store.reset();
      setLoaded('');
    }
    before.current = email;
  }, [store, email]);

  const refresh = useCallback(async () => sync.current?.refresh(), []);
  return { loading: Boolean(email) && loaded !== email, loadFailed, refresh };
}

const PortalContext = createContext<Portal | null>(null);

export function usePortal(): Portal {
  const value = useContext(PortalContext);
  if (!value) throw new Error('usePortal outside PortalProvider');
  return value;
}

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [store, setStore] = useState<Store | null>(null);
  const [toast, setToast] = useState('');

  // The saved data only exists in the browser, so the store is created after mount.
  useEffect(() => {
    const next = new Store(seed, persistence);
    // A language picked on the landing page applies here too.
    const picked = localStorage.getItem(STORAGE_LANG_KEY);
    if (isSupportedLang(picked)) setLang(next, picked);
    if (!isServerAccount(next) || remote.signedIn()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStore(next);
      return;
    }
    // The token does not survive a reload; the session cookie brings it back.
    void remote.restore().then((account) => {
      if (!account) {
        logout(next);
        next.reset();
      }
      setStore(next);
    });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!store) {
    return <DataLoader label="Đang mở dữ liệu trên máy…" />;
  }
  return (
    <Ready store={store} toast={toast} notify={setToast}>
      {children}
    </Ready>
  );
}

function Ready({
  store,
  toast,
  notify,
  children,
}: {
  store: Store;
  toast: string;
  notify: (message: string) => void;
  children: React.ReactNode;
}) {
  const version = useSyncExternalStore(store.subscribe, store.getVersion, store.getVersion);
  const { loading, loadFailed, refresh } = useServerSync(store, notify);
  const lang = langOf(store);
  setRenderLang(lang);
  // The landing page has its own dictionary and must not be rewritten by this one.
  useEffect(() => () => setRenderLang('vi'), []);
  const value = useMemo<Portal>(
    () => ({
      ctx: { db: store, now: () => new Date() },
      session: currentSession(store),
      toast,
      notify,
      loadFailed,
      refresh,
    }),
    // version is what tells consumers the data changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, version, toast, notify, loadFailed],
  );
  if (loading) {
    return <DataLoader label="Đang tải hồ sơ từ máy chủ…" />;
  }
  return (
    <PortalContext.Provider value={value}>
      {/* A new key redraws the whole portal in the new language. */}
      <Fragment key={lang}>{children}</Fragment>
      {toast && (
        <div
          role="status"
          className="fixed left-1/2 -translate-x-1/2 bottom-24 md:bottom-7 z-60 bg-navy text-white text-[13px] font-medium px-5 py-3 rounded-2xl shadow-xl max-w-[90vw]"
        >
          {toast}
        </div>
      )}
    </PortalContext.Provider>
  );
}

/** Performs what an action asked for: message, navigation, file, clipboard, phone call. */
export function useOutcome(base: string, push: (path: string) => void) {
  const { notify } = usePortal();
  return useCallback(
    (outcome: Outcome) => {
      if (outcome.toast) notify(outcome.toast);
      if (outcome.copy)
        void navigator.clipboard?.writeText(outcome.copy).catch(() => notify('Không sao chép được'));
      if (outcome.download) {
        const url = URL.createObjectURL(
          new Blob(['﻿' + outcome.download.content], { type: 'text/plain;charset=utf-8' }),
        );
        const link = document.createElement('a');
        link.href = url;
        link.download = outcome.download.name;
        link.click();
        URL.revokeObjectURL(url);
      }
      if (outcome.file)
        void saveDownload(outcome.file).catch((error: unknown) =>
          notify(error instanceof Error ? error.message : 'Không tải được tệp'),
        );
      if (outcome.openUrl)
        window.open(outcome.openUrl, outcome.openUrl.startsWith('http') ? '_blank' : '_self', 'noopener');
      if (outcome.go) push(`${base}/${outcome.go}`);
    },
    [base, notify, push],
  );
}
