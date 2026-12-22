# Security Summary

MigrantGuard AI protects worker privacy, role boundaries, and account access with server-enforced safeguards verified across both unit tests and live API checks:

- **Strict Account Isolation & Role Boundaries:** Worker accounts can only view and manage their own consent grants and support cases. Self-registration always assigns the standard worker role, while Specialist and Administrator workspaces require separate server-verified access codes (configured via environment secrets or a one-time first-run setup that locks permanently once claimed).
- **Admin Zero-Visibility Over Personal Cases:** System Administrators can govern Law Packs, privacy floors, and verified directories, but the server blocks Admin accounts from reading or modifying personal worker cases or consent grants and records every blocked attempt in the append-only audit log.
- **Verified Recovery, Password Reset & Instant Session Revocation:** Sign-up OTP checks, password resets, and 12-word recovery phrases are verified against server-side cryptographic hashes and expiring challenges using constant-time comparison. Resetting a password immediately invalidates previously issued session tokens, and auth tokens stay in memory rather than browser storage.
- **Privacy-Preserving Sharing & Request Protection:** Selective disclosure grants default to 14 days and can be revoked instantly to lock Specialist access. All state-changing API routes verify same-origin requests, recursively reject malformed object-prototype keys, sanitize user text, and keep AI service keys strictly on the server without exposing raw upstream errors.

## PoC Verification

Each safeguard above was verified against concrete test scenarios:

1. **Cross-Worker Isolation on Grants & Cases**
   - *Scenario:* Register Worker B (`u-worker-other-999`) and attempt to read or revoke grants/cases belonging to Worker A (`u-worker-lan`).
   - *Result:* `/api/grants` and `/api/cases` return only records where `ownerId === session.sub`; `authorizeCaseAccess` returns `{ allowed: false }` for any cross-worker access attempt (verified in `lib/server-store.test.ts`).
2. **Admin Blindness to Worker Payloads (`403` + Audit Entry)**
   - *Scenario:* Authenticated Administrator calls `GET /api/cases` or `GET /api/grants` (also testable directly via the "Kiểm thử chặn đọc ca (403)" button in the Admin Dashboard).
   - *Result:* Server rejects the request with HTTP `403`, returns zero case/grant data, and appends a `denied` audit record.
3. **Instant Consent Revocation Lock**
   - *Scenario:* Worker revokes `gr-01` linked to `Ca #214`; Specialist attempts to read or reply to `Ca #214`.
   - *Result:* `authorizeCaseAccess` immediately denies access (`403`) once `grant.status === 'revoked'` or past `expiresAt`.
4. **Fail-Closed OTP, Password Reset & Recovery Phrase Verification**
   - *Scenario:* Submit `verify-otp` with no active challenge, submit `reset-password` with an arbitrary 6-digit code, or submit `recover-phrase` with an unverified 12-word string.
   - *Result:* All three requests fail closed (`400`/`401`). Only a matching, unexpired server-issued OTP or the exact `scrypt`-verified 12-word recovery phrase succeeds, and a successful password reset updates `passwordChangedAtMs` so older Bearer tokens are rejected by `authenticateRequest`.
5. **Two-Person Law Pack Governance (Separation of Duties)**
   - *Scenario:* Law Pack author attempts to approve their own draft pack via `PATCH /api/admin` (`approve-law-pack`).
   - *Result:* Server enforces `canApproveLawPack` using the authenticated `session.sub`, rejects self-approval with `403`, and logs the blocked attempt.
6. **Same-Origin & Payload Safety**
   - *Scenario:* Send a state-changing `POST`/`PATCH` request with a mismatched `Origin` header, or send nested `__proto__` / `constructor` keys in JSON body.
   - *Result:* `verifySameOrigin` returns `403` for cross-origin writes, and `parseSafeJsonBody` rejects nested prototype-manipulation keys with `400`.
