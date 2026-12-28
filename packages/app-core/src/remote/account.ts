import { LAW_COUNTRIES } from '../law.js';
import type { Role } from '../model.js';
import type { Call, Request } from './request.js';

export interface Account {
  email: string;
  name: string;
  role: Role;
}

export type StaffRole = 'specialist' | 'admin';
export type StaffStatus = Record<StaffRole, { configuredByEnv: boolean; claimed: boolean }>;

interface SignedIn {
  user: { contact: string; displayName: string; role: 'worker' | 'specialist' | 'admin' } | null;
  token?: string;
}

/**
 * The server account of this app instance. The token lives in memory only; `onToken` lets a
 * platform with secure storage keep it.
 */
export function createRemote(request: Request, onToken: (token?: string) => void = () => {}) {
  let token: string | undefined;
  const call: Call = <T>(path: `/api/${string}`, method?: 'POST' | 'PATCH', body?: Record<string, unknown>) =>
    request(path, { method: method ?? 'GET', body, token }) as Promise<T>;
  const auth = <T>(body: Record<string, unknown>) => call<T>('/api/auth', 'POST', body);
  const setToken = (next?: string) => {
    token = next;
    onToken(next);
  };
  const keep = ({ user, token: next }: SignedIn): Account => {
    if (!user || !next) throw new Error('Phiên đăng nhập không còn hiệu lực');
    setToken(next);
    const role = user.role === 'admin' ? 'operator' : user.role;
    return { email: user.contact, name: user.displayName, role };
  };

  return {
    call,
    signedIn: () => Boolean(token),
    login: async (contact: string, password: string, code?: string, remember = true) =>
      keep(await auth<SignedIn>({ action: 'login', contact, password, code, remember })),
    /** Two-step sign-in of the signed-in account: `status`, `setup` (a new key), `enable`, `disable`. */
    secondFactor: (step: 'status' | 'setup' | 'enable' | 'disable', code?: string) =>
      auth<{ enabled: boolean; secret?: string; uri?: string }>({ action: `mfa-${step}`, code }),
    async signup(input: { contact: string; password: string; displayName: string }) {
      const res = await auth<SignedIn & { otpPreviewCode: string; recoveryPhrase: string }>({
        action: 'signup',
        acceptedTerms: true,
        ...input,
      });
      return { code: res.otpPreviewCode, phrase: res.recoveryPhrase, account: () => keep(res) };
    },
    /** What sign-up asks after the code: where the signed-in worker works and how they use the app. */
    saveProfile: (profile: Record<string, string | undefined>) => auth({ action: 'profile', ...profile }),
    verifyCode: (contact: string, code: string) => auth({ action: 'verify-otp', contact, code }),
    resetWithPhrase: (contact: string, recoveryPhrase: string, newPassword: string) =>
      auth({ action: 'reset-password', contact, recoveryPhrase, newPassword }),
    staffStatus: async () => (await call<{ privilegedStatus: StaffStatus }>('/api/auth')).privilegedStatus,
    staffLogin: async (role: StaffRole, passcode: string, claim: boolean, code?: string) =>
      keep(
        await auth<SignedIn>({
          action: claim ? 'claim-privileged' : 'privileged-login',
          role,
          passcode,
          code,
        }),
      ),
    /** Signs back in from a saved token (app) or the session cookie (web). */
    async restore(saved?: string): Promise<Account | null> {
      if (saved) token = saved;
      try {
        const res = saved
          ? { ...(await call<SignedIn>('/api/auth')), token: saved }
          : await auth<SignedIn>({ action: 'restore' });
        return keep(res);
      } catch {
        token = undefined;
        return null;
      }
    },
    async logout() {
      if (!token) return;
      await auth({ action: 'logout' }).catch(() => {});
      setToken(undefined);
    },
    /** `country` is a name from LAW_COUNTRIES; without one the server has no law to apply. */
    async ask(question: string, lang = 'vi', country?: string, pay = '') {
      const res = await call<{
        answer: string;
        citations?: string[];
        aiNotice?: string;
        emergencyChannels?: { name: string; phone: string; hours: string }[];
      }>('/api/agent', 'POST', {
        question,
        countryCode: (country && LAW_COUNTRIES[country]) || 'ZZ',
        lang,
        shortfallSummary: pay,
      });
      // An urgent answer points to these numbers, so they are part of its text.
      const channels = (res.emergencyChannels ?? []).map((c) => `- ${c.name}: ${c.phone} (${c.hours})`);
      return {
        // Markdown is kept: each app decides how to show it.
        text: [res.answer, channels.join('\n')].filter(Boolean).join('\n\n'),
        source: [res.citations?.join('; '), res.aiNotice].filter(Boolean).join(' · '),
      };
    },
  };
}

export type Remote = ReturnType<typeof createRemote>;
