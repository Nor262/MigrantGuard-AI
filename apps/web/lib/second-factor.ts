// The second sign-in step, and turning it on and off for the signed-in account.
import type { StoredAccount } from './server-store';
import { matchTotp, newTotpSecret } from './totp';

/** Why this code does not let the account in; null when it does, or no second factor is set. */
export function refuseCode(account: StoredAccount, code: string): string | null {
  if (!account.totpSecret) return null;
  if ((account.totpLockedUntilMs ?? 0) > Date.now()) return 'Nhập sai mã nhiều lần. Thử lại sau vài phút.';
  if (!code) return 'Tài khoản đã bật xác thực hai lớp. Nhập mã 6 số trên ứng dụng xác thực.';
  const step = matchTotp(account.totpSecret, code, account.totpStep);
  if (step !== null) {
    account.totpStep = step;
    account.totpFailures = 0;
    return null;
  }
  account.totpFailures = (account.totpFailures ?? 0) + 1;
  if (account.totpFailures >= 5) {
    account.totpFailures = 0;
    account.totpLockedUntilMs = Date.now() + 5 * 60_000;
  }
  return 'Mã xác thực chưa đúng hoặc đã dùng rồi.';
}

export function clearSecondFactor(account: StoredAccount) {
  delete account.totpSecret;
  delete account.totpPending;
  delete account.totpStep;
}

export type FactorResult = { error: string } | { enabled: boolean; secret?: string; uri?: string };

export function manageSecondFactor(account: StoredAccount, action: string, code: string): FactorResult {
  if (action === 'mfa-status') return { enabled: Boolean(account.totpSecret) };
  if (action === 'mfa-setup') {
    if (account.totpSecret) return { error: 'Xác thực hai lớp đang bật.' };
    const secret = (account.totpPending = newTotpSecret());
    const label = encodeURIComponent(`MigrantGuard:${account.contact}`);
    return { enabled: false, secret, uri: `otpauth://totp/${label}?secret=${secret}&issuer=MigrantGuard` };
  }
  if (action === 'mfa-enable') {
    const step = account.totpPending ? matchTotp(account.totpPending, code) : null;
    if (step === null) return { error: 'Mã xác thực chưa đúng. Kiểm tra giờ trên điện thoại rồi thử lại.' };
    account.totpSecret = account.totpPending;
    account.totpStep = step;
    delete account.totpPending;
    return { enabled: true };
  }
  const refused = account.totpSecret ? refuseCode(account, code) : null;
  if (refused) return { error: refused };
  clearSecondFactor(account);
  return { enabled: false };
}
