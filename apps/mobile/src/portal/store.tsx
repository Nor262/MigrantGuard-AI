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
  langOf,
  setRenderLang,
} from '@migrantguard/app-core';
import { useRouter } from 'expo-router';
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
  type ReactNode,
} from 'react';
import { Linking, Share, StyleSheet, Text, View } from 'react-native';
import { remote, savedToken } from '../remote';
import { keyValue } from '../storage';
import { DataLoader } from './DataLoader';
import { font } from '../ui/theme';

// shortcut: sample records live in the unencrypted key-value store; move to SQLCipher if that changes.
const persistence = {
  load: () => keyValue.get('mg_portal_v1'),
  save: (data: string) => keyValue.set('mg_portal_v1', storable(data)),
};

interface Portal {
  ctx: Ctx;
  session: Session | null;
  notify: (message: string) => void;
  /** The PIN was typed since the app started. */
  unlocked: boolean;
  unlock: () => void;
  /** Re-reads the server account's data. */
  refresh: () => Promise<void>;
}

/** Restores a saved sign in, mirrors the account with the server, and clears it on sign out. */
function useServerSync(store: Store, notify: (message: string) => void) {
  const session = currentSession(store);
  const email = session && isServerAccount(store) ? session.email : '';
  const role = session?.role;
  const name = session?.name ?? '';
  const [restoring, setRestoring] = useState(() => Boolean(email) && !remote.signedIn());
  const [loaded, setLoaded] = useState('');
  const sync = useRef<ReturnType<typeof startServerSync>>(undefined);

  useEffect(() => {
    if (!restoring) return;
    void savedToken()
      .then((token) => (token ? remote.restore(token) : null))
      .then((account) => {
        if (!account) {
          logout(store);
          store.reset();
        }
        setRestoring(false);
      });
  }, [store, restoring]);

  useEffect(() => {
    if (restoring || !email || !role) return;
    const current = startServerSync(store, remote, role, name, notify);
    sync.current = current;
    void current.ready.then(() => {
      firstLoad?.(store);
      firstLoad = undefined;
      setLoaded(email);
    });
    return () => {
      current.stop();
      sync.current = undefined;
    };
  }, [store, restoring, email, role, name, notify]);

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
  return { loading: restoring || (Boolean(email) && loaded !== email), refresh };
}

let firstLoad: ((store: Store) => void) | undefined;
/** Writes what sign-up collected once the new account's data is in, so loading does not overwrite it. */
export const onFirstLoad = (write: (store: Store) => void) => {
  firstLoad = write;
};

const PortalContext = createContext<Portal | null>(null);

export function usePortal(): Portal {
  const value = useContext(PortalContext);
  if (!value) throw new Error('usePortal outside PortalProvider');
  return value;
}

export function PortalProvider({ children }: { children: ReactNode }) {
  const [store] = useState(() => new Store(seed, persistence));
  const [toast, setToast] = useState('');
  const [unlocked, setUnlocked] = useState(false);
  const version = useSyncExternalStore(store.subscribe, store.getVersion, store.getVersion);
  const { loading, refresh } = useServerSync(store, setToast);
  const lang = langOf(store);
  setRenderLang(lang);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  const value = useMemo<Portal>(
    () => ({
      ctx: { db: store, now: () => new Date() },
      session: currentSession(store),
      notify: setToast,
      unlocked,
      unlock: () => setUnlocked(true),
      refresh,
    }),
    // version is what tells consumers the data changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [store, version, unlocked, refresh],
  );

  return (
    <PortalContext.Provider value={value}>
      {loading ? (
        <DataLoader label="Đang tải hồ sơ từ máy chủ…" />
      ) : (
        // A new key redraws every screen in the new language.
        <Fragment key={lang}>{children}</Fragment>
      )}
      {toast !== '' && (
        <View style={styles.toast} accessibilityLiveRegion="polite" pointerEvents="none">
          <Text style={styles.toastText}>{toast}</Text>
        </View>
      )}
    </PortalContext.Provider>
  );
}

export const hrefOf = (role: Role, slug: string) => ({
  pathname: '/r/[role]/[slug]' as const,
  params: { role, slug },
});

/** Performs what an action asked for: message, navigation, sharing a file or text, phone call. */
export function useOutcome(role: Role) {
  const { notify } = usePortal();
  const router = useRouter();
  return useCallback(
    (outcome: Outcome) => {
      if (outcome.toast) notify(outcome.toast);
      // The system share sheet covers both "save this file" and "copy this text".
      const shared = outcome.download
        ? { title: outcome.download.name, message: outcome.download.content }
        : outcome.copy
          ? { message: outcome.copy }
          : null;
      if (shared) Share.share(shared).catch(() => notify('Không mở được bảng chia sẻ'));
      if (outcome.file) notify('Mở tệp trên bản web');
      if (outcome.openUrl)
        Linking.openURL(outcome.openUrl).catch(() => notify('Thiết bị không mở được liên kết này'));
      if (outcome.go) router.push(hrefOf(role, outcome.go));
    },
    [role, notify, router],
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 110,
    backgroundColor: '#1B2547',
    borderRadius: 16,
    padding: 13,
  },
  toastText: { color: '#FFFFFF', fontFamily: font.medium, fontSize: 13, textAlign: 'center' },
});
