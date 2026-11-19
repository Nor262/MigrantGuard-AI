# MigrantGuard AI — Technical Architecture & Implementation Plan (Spec Kit)

> **Status**: EGM-Verified & Ponytail-Aligned (Zero unnecessary third-party dependencies)

## 1. Tech Stack (Lean / Ponytail)
- **Framework**: Next.js `15.4.9` (App Router, TypeScript strict, Server + Client composition).
- **UI & Styling**: React `19.2.1`, Tailwind CSS v4 (`@tailwindcss/postcss`), `lucide-react` icons, `motion/react` animations.
- **Fonts**: `Bricolage Grotesque` (Display/KPI), `Be Vietnam Pro` (Body/UI with full Vietnamese diacritics), `JetBrains Mono` (Hashes/IDs/Code) via `next/font/google`.
- **Cryptography & Verification**:
  - Browser (`Z0`): Web Crypto API (`crypto.subtle.digest('SHA-256')`) with deterministic pure-TS SHA-256 fallback for synchronous/offline/test environments.
  - Server (`Z2/Z3`): Node `crypto` (`scryptSync`, `timingSafeEqual`, `createHmac('sha256')`, `randomBytes`).
- **AI Enhancement (Optional Server-Side)**: `@google/genai` (`ai.interactions.create`, model `gemini-helium`, `store: false`, `User-Agent: 'aistudio-build'`) strictly for bilingual rephrasing & HR inquiry drafting over deterministic `GuardProof` facts when `process.env.GEMINI_API_KEY` is configured. Full offline/deterministic fallback always active.
- **Testing**: Built-in `node:test` + `node:assert/strict` executed via `npx --yes tsx --test lib/*.test.ts`.

## 2. Trust Zone Architecture (Z0–Z3)
| Zone | Runtime Boundary | Data Stored | Access Control |
|---|---|---|---|
| `Z0` Local Core | Browser `localStorage` (`mg_z0_*`) + React state | Contracts, Work Logs, Payslips, Reconciliations, Evidence Vault items, Cost Ledger, Loans, Family Drafts | Worker-only on device; works 100% offline & in Local-only mode |
| `Z1` Consent Gateway | Client preview/redaction pipeline + `/api/grants` | Selective-disclosure Case Packs, recipient fingerprint, expiry (`14d` default), Outbound Share Log | Explicit user confirmation modal required before every outbound POST |
| `Z2` Regional Server | Next.js `/api/*` (`lib/server-store.ts`) | Hashed auth accounts, Grants, Support Cases (redacted/encrypted payload only), Specialist replies, Org Verifications, Wage Radar aggregates, Immutable Audit Log, Security Incidents | Signed HMAC-SHA256 Bearer session token in React memory (never localStorage); strict server-side RBAC |
| `Z3` Public Law Registry | `/api/admin` + `/lib/seed-data.ts` | Versioned bitemporal Law Packs (2-person approved), Verified Support Directory, TUF key metadata | Public read-only for published packs; Admin + 2-person approval for mutations |

## 3. Core Pure Logic Modules (`lib/*`)
1. `lib/types.ts` — Canonical domain interfaces (Worker, EmploymentContext, Contract, WorkEvent, Payslip, ReconcileResult, GuardProofAssertion, EvidenceItem, CasePack, Grant, LawPack, SupportCase, RadarCell, AuditEntry, Incident, AuthSession).
2. `lib/reconcile.ts` — Integer minor-unit fixed-point math, 8-step MG-Reconcile pipeline, overnight shift splitter `[start, end)`, 3-valued logic formatter (`null -> "Chưa đủ dữ liệu"`), GuardProof 7-check verifier, ERR hypothesis interval solver.
3. `lib/evidence.ts` — Canonical serialization + SHA-256 hash chain builder, integrity & tamper index detector, append-only correction helper, tombstone content erasure (`DEC-26`), selective-disclosure Case Pack commitment generator.
4. `lib/legal.ts` — Bitemporal Law Pack query engine (`effective_from` + `recorded_at`, hierarchy priority, `unsupported jurisdiction` guard), RCN transition timeline & counterexample solver, Legal Impact Lab synthetic fixture comparator.
5. `lib/radar.ts` — Local Differential Privacy randomized perturbation (`Mode A`), privacy budget `ε` accounting, `k`-anonymity cell suppression (`n < k`), Mode B precondition guard.
6. `lib/security.ts` — Validation rules matching SRS §12 & §22.2 (signup, OTP, 12-word recovery, EmploymentContext overlap detection `DEC-03`, Specialist 6-point response safety checklist `FR-SUP-07`), safe text/URL validators, server-side `scrypt` password hashing, HMAC-SHA256 session token sign/verify, RBAC & Separation-of-Duties guards.
7. `lib/seed-data.ts` — 8-language UI localization dictionary, 6-country Law Pack catalog, verified emergency/support channels, deterministic sample records for Worker, Specialist, and Admin workspaces.
8. `lib/server-store.ts` — In-memory server-side Z2/Z3 state with strict role isolation, seeded preview accounts (hashed with `scryptSync` + per-account salt), immutable append-only audit log, and zero Z0 plaintext access for Admin.

## 4. API Endpoints (`app/api/*`)
- `GET/POST /api/auth`:
  - `GET`: Validate Bearer token and return current user profile & role.
  - `POST` actions: `login`, `signup` (always assigns `worker` role), `verify-otp`, `reset-password`, `recover-phrase`, `passkey-demo`, `claim-role-preview` (controlled preview switch / first-run admin setup with `ADMIN_SETUP_CODE` support), `logout`.
- `GET/POST/PATCH /api/grants`:
  - `GET`: Worker lists own grants; Specialist sees only grants assigned to them.
  - `POST`: Worker creates Z1 grant (validates explicit consent flag, expiry 1–30 days defaulting to 14, recipient, field list).
  - `PATCH`: Worker extends or immediately revokes a grant; writes audit entry.
- `GET/POST/PATCH /api/cases`:
  - `GET`: Worker sees own cases; Specialist sees active granted cases (blocks revoked/expired with `403` + audit entry); Admin receives `403` (zero access to personal case payloads).
  - `POST`: Worker creates support case linked to a Z1 grant & redacted Case Pack.
  - `PATCH`: Specialist assigns, prioritizes, escalates, replies (enforces all 6 safety checklist flags), or closes/reopens case (re-verifies grant validity on every mutation).
- `GET/POST /api/radar`:
  - `GET`: Returns k-anonymized Wage Radar cells (`n < k` suppressed as `"Ẩn – dưới ngưỡng"`) and Mode B lock status.
  - `POST`: Accepts Mode A locally-noised bucket report (rejects any PII fields, enforces privacy budget `ε`).
- `GET/POST/PATCH /api/admin`:
  - Strict `admin` role gate on every method (`403` + audit log for non-admin).
  - Supports Law Pack draft/edit, regression test run, **2-person approval** (rejects `approverId === authorId`), publish, Specialist/Org verification, Radar `k`/`ε` floor policy update (`k >= 5`, `ε <= 4.0`), Security Incident triage, Verified Support Directory update, and read-only Audit Log retrieval.
- `POST /api/agent`:
  - Deterministic GuardProof-grounded Rights Agent. Checks coercion/distress keywords first (`HX08` safety response), computes verified facts from submitted structured context + approved Law Pack, and optionally refines bilingual phrasing / HR inquiry letter using `@google/genai` (`gemini-helium`, `store: false`) if `GEMINI_API_KEY` is configured.

## 5. Modular UI Structure (`components/*`)
- `components/ui/*`: `BrandMark.tsx`, `Modal.tsx`, `Toast.tsx`, `StatusBadge.tsx`, `Charts.tsx`.
- `components/landing/LandingPage.tsx`: Complete 13-section landing page + interactive Mobile App Onboarding trigger.
- `components/auth/AuthFlow.tsx`: Split-screen Web Auth (Login, 4-step Signup, OTP, Forgot Password 3-step, 12-word Recovery, Passkey, Local-Only start).
- `components/mobile/MobileOnboardingPreview.tsx`: 390×844 interactive mobile frame (Splash → Intro 1–4 → 8 Languages → PIN 6-digit keypad → Biometrics → OS Permissions → Mobile Tab Bar & Quick Add).
- `components/workspace/AppShell.tsx`: Collapsible 248px sidebar (`#2B3656 → #46567F`), responsive icon rail (≤1180px), mobile bottom tab bar (≤760px), top bar (title, local search dropdown, 8-language switcher, notification bell popover, offline/sync status bar).
- `components/workspace/WorkerWorkspace.tsx` (split cleanly with `WorkerEvidenceAndFinance.tsx` & `WorkerLegalAndAgent.tsx` so files stay small and maintainable).
- `components/workspace/SpecialistWorkspace.tsx`: Case Queue, Verifiable Case Desk, Hash Commitment Verification, RCN Review, Safety-Checklist Messaging, Templates, Escalation Inbox, Closed Cases, Team Reports.
- `components/workspace/AdminWorkspace.tsx`: System Overview (Z0–Z3), Knowledge & Law Pack 2-Person Studio, Legal Impact Lab, AI Studio (Synthetic), Org/Specialist Verification, RBAC Matrix, Radar & Consent Policies, Security Incidents, Verified Directory, TUF Keys, Immutable Audit Log.

## 6. Design Token Fidelity (`MO_TA_GIAO_DIEN.md`)
- Colors: `ink #2B3656`, `ink-2 #343F5C`, `ink-3 #46567F`, `primary #5B84BF`, `sky #99BEE0`, `sky-50 #EFF4FE`, `lilac #DBD4E6`, `pink #E8BCC8`, `pink-600 #D98BA6`, `paper #F3F6FC`, `surface #FFFFFF`, `line #E2E8F4`, `muted #6B7794`, `ok #25775C/#DDF3EA`, `warn #9A6A12/#FCEBCF`, `danger #9B2C3F/#FDECEF`, `violet #9A8FD0`.
- Strict UI hygiene: Zero internal IDs (`UI-01`, `HX05`, `R01`), zero `"bản dùng thử"` badges, tabular numerals on all KPIs/tables/charts, accessible contrast, icon+text status indicators (never color-only).
