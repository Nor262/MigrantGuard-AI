# Security Summary

MigrantGuard AI protects worker privacy, role boundaries, and account access with server-enforced safeguards verified across unit tests, build checks, and live API verification:

- **Strict Account Isolation & Specialist Recipient Binding:** Worker accounts can only view and manage their own consent grants and support cases. Support Specialists can only access cases linked to an active specialist-scoped grant expressly issued to them—blocking cross-specialist access and preventing specialists from reading family-only financial grants. Self-registration always assigns the standard worker role, while Specialist and Administrator workspaces require separate server-verified access codes.
- **Admin Zero-Visibility Over Personal Cases:** System Administrators can govern Law Packs, privacy floors, and verified directories, but the server blocks Admin accounts from reading or modifying personal worker cases or consent grants and records every blocked attempt in the append-only audit log.
- **Hardened Password Reset, Recovery & Rate Limiting:** Password resets never expose reset codes in API responses and return uniform acknowledgements to prevent account discovery. Resetting a password requires verifying the account's 12-word recovery phrase against its server-side cryptographic hash, invalidates all previously issued session tokens immediately, enforces a 5-attempt lockout on sign-up verification challenges, and applies sliding-window rate limiting on authentication and anonymous radar endpoints.
- **Immutable Revocation & Input Bounds:** Permanently revoked consent grants cannot be re-activated via extension requests. Anonymous Wage Radar contributions isolate per-client privacy budgets and reject out-of-range salary figures to protect aggregate medians. Law Pack drafts validate country codes and ISO effective dates strictly.
- **Browser & Request Protections:** All pages and API responses include modern security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, and `Cross-Origin-Resource-Policy`). State-changing API routes verify same-origin requests (blocking `Sec-Fetch-Site: cross-site` and mismatched origins), reject nested prototype-manipulation keys, sanitize user text, and keep AI service keys strictly on the server.

## PoC Verification

Each safeguard above was verified against concrete test scenarios:

1. **Cross-Worker, Cross-Specialist & Family-Grant Isolation**
   - *Scenario:* Attempt to read a worker's case as a different worker (`u-worker-other-999`), as a different specialist (`u-spec-other-2`) when a case is unassigned, or as a specialist targeting a family-only grant (`gr-02`).
   - *Result:* `authorizeCaseAccess` returns `{ allowed: false }` in all three unauthorized cases while continuing to allow the case owner and the designated active specialist (verified in `lib/server-store.test.ts`).
2. **Admin Blindness to Worker Payloads (`403` + Audit Entry)**
   - *Scenario:* Authenticated Administrator calls `GET /api/cases` or `GET /api/grants` (also testable directly via the "Kiểm thử chặn đọc ca (403)" button in the Admin Dashboard).
   - *Result:* Server rejects the request with HTTP `403`, returns zero case/grant data, and appends a `denied` audit record.
3. **Hardened Password Reset Without Code Exposure**
   - *Scenario:* Call `POST /api/auth` with `{ action: 'request-reset', contact: 'lan.worker@example.com' }` and with a non-existent email, then call `{ action: 'reset-password' }` without the exact 12-word recovery phrase.
   - *Result:* `request-reset` returns an identical generic acknowledgement with no OTP preview field for both existing and non-existing accounts. `reset-password` rejects missing or wrong recovery phrases with `400`/`401`, and only updates the password (invalidating older Bearer tokens via `passwordChangedAtMs`) when the `scrypt`-verified 12-word phrase matches.
4. **Permanent Consent Revocation Lock**
   - *Scenario:* Worker revokes `gr-01`, then attempts to extend it via `PATCH /api/grants` (`action: 'extend'`), and Specialist attempts to read or reply to the linked case (`Ca #214`).
   - *Result:* Extending a revoked grant returns `400`, and `authorizeCaseAccess` immediately denies Specialist access (`403`).
5. **Same-Origin, HTTP Security Headers & Radar Bounds**
   - *Scenario:* Inspect HTTP response headers on `GET /`, send `POST /api/auth` with `Sec-Fetch-Site: cross-site`, and send `POST /api/radar` with `noisyMonthlyMinor: 999999999999`.
   - *Result:* `GET /` returns `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `Content-Security-Policy`; cross-site `POST /api/auth` returns `403`; out-of-range `POST /api/radar` returns `400`.
6. **Two-Person Law Pack Governance (Separation of Duties)**
   - *Scenario:* Law Pack author attempts to approve their own draft pack via `PATCH /api/admin` (`approve-law-pack`).
   - *Result:* Server enforces `canApproveLawPack` using the authenticated `session.sub`, rejects self-approval with `403`, and logs the blocked attempt.
