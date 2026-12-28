// This phone's server account.
import { createRemote } from '@migrantguard/app-core';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/** The web app's address. An Android emulator reaches the computer as 10.0.2.2. */
const BASE =
  process.env.EXPO_PUBLIC_API_URL ?? `http://${Platform.OS === 'android' ? '10.0.2.2' : 'localhost'}:3123`;
const KEY = 'mg_session_token';
// The web preview has no secure storage, so it forgets the session on reload.
const secure = Platform.OS !== 'web';

export const remote = createRemote(
  async (path, { method, body, token }) => {
    // AbortSignal.timeout is missing on Hermes. Longer than the slowest server path (90 s).
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 120_000);
    const res = await fetch(BASE + path, {
      signal: abort.signal,
      method,
      credentials: 'omit',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...(body !== undefined && { 'Content-Type': 'application/json' }),
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
      .catch(() => {
        throw new Error(`Không kết nối được máy chủ ${BASE}`);
      })
      .finally(() => clearTimeout(timer));
    const data = await res.json().catch(() => null);
    if (!res.ok || data === null)
      throw Object.assign(new Error(data?.error ?? `HTTP ${res.status}`), { status: res.status });
    return data;
  },
  (token) => {
    if (!secure) return;
    const done = token ? SecureStore.setItemAsync(KEY, token) : SecureStore.deleteItemAsync(KEY);
    done.catch(() => {});
  },
);

export const savedToken = async () =>
  secure ? ((await SecureStore.getItemAsync(KEY).catch(() => null)) ?? undefined) : undefined;
