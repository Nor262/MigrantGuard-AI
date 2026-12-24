# MigrantGuard AI — Security & Ponytail Code Audit Report

**Audit Date:** 2026-12-22
**Scope:** Full-stack Next.js 15 App Router (`/app/api/*`, `/lib/*`, `/components/*`, `/app/page.tsx`)
**Frameworks:** Cloudflare Security Audit Methodology (`cloudflare/security-audit-skill`) & Ponytail Lean Engineering Review (`dietrichgebert/ponytail`)

---

## 1. Executive Summary

- **Unit & Security Tests:** 21 / 21 passing (`npx --yes tsx --test lib/*.test.ts`)
- **Build & Typecheck:** Passing (`next build` + TypeScript strict mode)
- **ESLint:** Passing (0 errors, 0 warnings after React 19 `set-state-in-effect` cleanup)
- **Verified Findings Patched In-Place:** 6 security/authorization issues & 5 React lifecycle/hygiene issues fixed directly in code.

---

## 2. Security Audit Findings & Remediation

| ID | Severity | Component | Finding | Remediation Applied | Status |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AUD-01** | High | `/app/api/grants/route.ts`, `/app/api/cases/route.ts` | Cross-user object access: `ownerId === session.sub \|\| ownerId === 'u-worker-lan'` allowed any newly registered worker account to list, extend, revoke, or open support cases referencing `u-worker-lan`'s grants and cases. | Enforced strict `ownerId === session.sub` checks across `GET`, `POST`, and `PATCH` in both `/api/grants` and `/api/cases`, backed by `authorizeCaseAccess` unit tests. | Fixed |
| **AUD-02** | Critical | `/app/api/auth/route.ts`, `/components/auth/AuthFlow.tsx` | Unauthenticated account takeover via `worker-passkey` and `recover-phrase` actions that minted a signed Bearer session for `u-worker-lan` without verifying a stored credential. | Removed the unauthenticated `worker-passkey` minting path (routing device-local passkey directly to client-only Local-Only mode without a server token), generated a unique 12-word recovery phrase per signup stored as a `scrypt` hash, and required `contact` + `scrypt` verification in `recover-phrase`. | Fixed |
| **AUD-03** | Critical | `/app/api/auth/route.ts`, `/lib/api-helpers.ts` | Fail-open OTP check in `verify-otp` (succeeded when challenge was missing/expired) and unverified `reset-password` accepting any 6-digit code without invalidating prior tokens. | Enforced fail-closed challenge validation with `crypto.timingSafeEqual` in `verify-otp`, added `request-reset` server-side challenge generation, validated `reset:${contact}` in `reset-password`, and recorded `passwordChangedAtMs` so `authenticateRequest` rejects tokens issued prior to a password reset. | Fixed |
| **AUD-04** | Medium | `/lib/api-helpers.ts`, all state-changing `/app/api/*` routes | Missing explicit cross-origin check on `POST`/`PATCH` handlers and top-level-only prototype pollution check in JSON parser. | Added `verifySameOrigin(req)` enforcing `Origin` matches `req.nextUrl.origin` (or `APP_URL`) on all `POST`/`PATCH` endpoints, and upgraded `parseSafeJsonBody` to recursively inspect nested objects and arrays for `__proto__`, `constructor`, and `prototype` keys. | Fixed |
| **AUD-05** | Low | `/app/api/agent/route.ts` | Upstream Gemini SDK error strings (`err.message`) were surfaced in `aiNotice`, potentially leaking internal endpoint or quota details. | Replaced dynamic upstream error strings with a static Vietnamese fallback notice while preserving deterministic rule-based answers. | Fixed |
| **AUD-06** | Verified Safe | `/app/api/cases/route.ts`, `/app/api/grants/route.ts`, `/app/api/admin/route.ts` | Admin Z0/Z1 blindness, Specialist revoked-grant lock, and 2-person Law Pack Separation of Duties (SoD). | Confirmed server-side `403` enforcement with append-only audit trail entries whenever Admin probes `/api/cases` or `/api/grants`, whenever a Specialist accesses a case with a revoked/expired grant, or whenever a Law Pack author attempts self-approval. | Verified |

---

## 3. Dependency Audit (`bun audit`)

`bun audit` reported 32 transitive advisories concentrated in build/dev tooling (`firebase-tools`, `eslint`, `postcss`, `tar`) and `uuid` v3/v5 buffer bounds inside `@google/genai`'s transitive `google-auth-library`.

- **Runtime Reachability:** None of these code paths are reachable from MigrantGuard AI user inputs (the server never unpacks untrusted tar archives, never feeds user CSS into PostCSS, and never invokes `uuid` v3/v5 with user buffers).
- **Action:** Kept template-pinned build tooling stable while avoiding any exposure of untrusted user payloads to those libraries.

---

## 4. Ponytail Lean Engineering Audit

1. **Zero Dead Code & Clean React 19 Effects:** Fixed 5 `react-hooks/set-state-in-effect` violations across `/app/page.tsx`, `/components/workspace/AdminWorkspace.tsx`, `/components/workspace/SpecialistWorkspace.tsx`, `/components/workspace/WorkerWorkspace.tsx`, and `/hooks/use-mobile.ts` (migrated to `useSyncExternalStore`, lazy `useState` initializers, and cancelled async effect callbacks).
2. **Broken Navigation Target Cleanup:** Remapped legacy internal screen codes (`HX28`, `N09`, `HX21`, `UI-20`, `family`) in `/lib/seed-data.ts` `INITIAL_NOTIFICATIONS` to real screen IDs (`incidents`, `law_packs`, `orgs`, `overview`, `loans`) so every notification item navigates cleanly and zero internal codes leak into the UI.
3. **Strict Client/Server Boundary:** Auth Bearer tokens remain strictly in React memory (never written to `localStorage`/`sessionStorage`). Only Worker Z0 evidence items persist locally in `mg_z0_evidence_v1`. All Gemini calls execute exclusively on the server via `/app/api/agent` with `process.env.GEMINI_API_KEY` and `store: false`.
4. **Pure Deterministic Engines:** Payroll reconciliation (`lib/reconcile.ts`), SHA-256 evidence chaining (`lib/evidence.ts`), bitemporal legal rules & RCN solver (`lib/legal.ts`), and Mode A differential privacy (`lib/radar.ts`) remain pure, side-effect-free modules with 100% deterministic unit test coverage.
