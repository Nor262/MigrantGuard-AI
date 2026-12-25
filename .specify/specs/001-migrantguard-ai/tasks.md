# MigrantGuard AI — Ordered Task Breakdown (Spec Kit)

## Phase 1: Foundation, Spec Kit & EGM Cross-Review
- [x] **T001**: Initialize Spec Kit documents (`constitution.md`, `spec.md`, `plan.md`, `tasks.md`) and run EGM (Elephant-Goldfish Model) review (`egm-review.md`), patching design contradictions before coding.
- [x] **T002**: Configure `metadata.json`, `app/layout.tsx` (Google Fonts: `Bricolage Grotesque`, `Be Vietnam Pro`, `JetBrains Mono`), `app/globals.css` (Tailwind v4 + reduced motion + guilloche accents), and `.env.example`.

## Phase 2: Pure Domain Engines & Fast-Feedback Unit Tests (`lib/*`)
- [x] **T003**: Create `lib/types.ts` and `lib/seed-data.ts` (8-language dictionary, 6-country Law Packs, verified support directory, deterministic sample data).
- [x] **T004**: Implement `lib/reconcile.ts` (minor-unit arithmetic, 4-source MG-Reconcile, overnight shift split, 3-valued logic, GuardProof 7-check verifier, ERR intervals) + `lib/reconcile.test.ts`.
- [x] **T005**: Implement `lib/evidence.ts` (SHA-256 hash chain, tamper index detection, append-only corrections, DEC-26 tombstone deletion, Case Pack selective disclosure commitments) + `lib/evidence.test.ts`.
- [x] **T006**: Implement `lib/legal.ts` (bitemporal Law Pack resolver, unsupported jurisdiction guard, RCN counterexample solver, Legal Impact Lab diff) + `lib/legal.test.ts`.
- [x] **T007**: Implement `lib/radar.ts` (Mode A local DP noise, `k`-anonymity suppression, `ε` budget, Mode B lock) + `lib/radar.test.ts`.
- [x] **T008**: Implement `lib/security.ts` (SRS input validators, DEC-03 EmploymentContext overlap, FR-SUP-07 6-point checklist, URL/text sanitization, `scrypt` password hashing, HMAC-SHA256 session tokens, RBAC & 2-person SoD guards) + `lib/security.test.ts`.
- [x] **T009**: Run `npx --yes tsx --test lib/*.test.ts` and verify 100% pass.

## Phase 3: Secure Server-Side API Routes (`app/api/*`)
- [x] **T010**: Build `lib/server-store.ts` (Z2/Z3 store with strict Admin-blindness to Z0 content and append-only audit trail) and `app/api/auth/route.ts`.
- [x] **T011**: Build `app/api/grants/route.ts`, `app/api/cases/route.ts`, `app/api/radar/route.ts`, `app/api/admin/route.ts`, and `app/api/agent/route.ts` (GuardProof + optional server-side Gemini `gemini-helium` phrasing).

## Phase 4: Modular UI Components & Complete Role Workspaces
- [x] **T012**: Build reusable UI primitives (`components/ui/BrandMark.tsx`, `Modal.tsx`, `Toast.tsx`, `StatusBadge.tsx`, `Charts.tsx`) and `components/landing/LandingPage.tsx` (13 sections).
- [x] **T013**: Build `components/auth/AuthFlow.tsx` (Web split-screen Auth + Local-only mode + 4-step signup + OTP + 12-word recovery + Passkey) and `components/mobile/MobileOnboardingPreview.tsx` (390×844 interactive app preview).
- [x] **T014**: Build `components/workspace/AppShell.tsx` and Worker Workspace (`WorkerWorkspace.tsx`, `WorkerLegalAndAgent.tsx`, `WorkerEvidenceAndFinance.tsx`).
- [x] **T015**: Build `components/workspace/SpecialistWorkspace.tsx`, `components/workspace/AdminWorkspace.tsx`, and wire root `app/page.tsx` (including `?autostart=1` and `?role=` test hooks).

## Phase 5: Security Audit, Ponytail Audit & Ultra-Mode Browser Verification
- [x] **T016**: Execute Cloudflare Security Audit + Ponytail Audit across all files, patch any findings in-place, write `.specify/specs/001-migrantguard-ai/security-and-ponytail-audit.md` and `walkthrough.md`, verify via unit tests + Playwright browser rounds (desktop + mobile) + `compile_applet` + `lint_applet`.
