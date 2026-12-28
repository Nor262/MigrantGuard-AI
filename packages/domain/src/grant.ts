export interface GrantTerm {
  status: 'active' | 'revoked' | 'expired';
  expiresAt: string;
}

/** `nowMs` is passed in so the rule stays testable and free of clocks. */
export function isGrantActive(grant: GrantTerm, nowMs: number): boolean {
  if (grant.status !== 'active') return false;
  const expiresMs = Date.parse(grant.expiresAt);
  return Number.isFinite(expiresMs) && expiresMs > nowMs;
}
