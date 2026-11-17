# MigrantGuard AI — Functional Specification (Spec Kit)

> **Status**: EGM-Verified (Patched after Elephant-Goldfish Cross-Review)
> **Sources**: `BRD.md`, `SRS.md`, `MO_TA_GIAO_DIEN.md`

## 1. Problem & Purpose (Why)
Cross-border migrant workers frequently face opaque contracts, complex overtime/deduction formulas, delayed or partial wage payments, illegal recruitment fees, and fear of retaliation when raising disputes. Existing tools either require uploading sensitive documents to central servers (creating surveillance and retaliation risk) or rely on unverified AI summaries that hallucinate labor laws across jurisdictions.

MigrantGuard AI solves this by keeping personal records on the worker's device (`Z0`), reconciling wages deterministically across 4 independent sources (Contract, Work Log, Payslip, Actual Payments), sealing evidence in an immutable SHA-256 hash chain, and sharing only selectively redacted, time-limited, revocable Case Packs with verified specialists (`Z1 → Z2`).

## 2. User Roles & Boundaries
1. **Worker (`worker` / R01)** — Primary user. Can operate in **Local-Only Mode** (no server account) or authenticated sync mode. Owns all `Z0` data, manages `Z1` grants, runs wage checks, seals evidence, uses Rights Agent, simulates income/debts, contributes optional noisy Wage Radar signals, and communicates with verified specialists.
2. **Family Grantee (Delegated Read-Only View)** — Receives a time-limited, revocable read-only financial summary grant created by a Worker (never sees raw contract/evidence files unless explicitly permitted).
3. **Support Specialist (`specialist` / R02)** — Verified NGO/union/legal-aid caseworker. Accesses **only** cases with an active, non-expired, non-revoked worker grant. Must pass a 6-point safety & non-legal-advice checklist before sending responses. Can escalate complex questions to legal experts and review verifiable evidence commitments and RCN timelines.
4. **System Administrator (`admin` / R03)** — Governs public Law Packs (`Z3`), AI quality monitoring, organization/specialist verification, Wage Radar privacy parameters (`k`, `ε`), consent policies, TUF keys, security incidents, and read-only immutable audit logs. Strictly blocked from reading personal worker data or decrypted case payloads.

## 3. Core User Stories & Acceptance Criteria (What)

### US-01: Public Discovery & Trust-First Landing
- **As a** visiting migrant worker, **I want** to understand within 10 seconds what MigrantGuard AI does, confirm that my data stays on my device by default, check which countries have approved Law Packs, and start free without creating an account.
- **Acceptance**:
  - 13-section landing page following exact brand tokens (`#2B3656`, `#5B84BF`, `#D98BA6`, `#F3F6FC`), 5 top nav links, 8-language selector, FAQ accordion, clearly labeled illustrative examples (never fabricated real testimonials), emergency helpline banner, and legal disclaimer.
  - Zero internal screen codes (`UI-01`, `HX05`) or role identifiers displayed.

### US-02: Privacy-Preserving Auth, Local-Only Mode & Mobile Onboarding
- **As a** worker, **I want** to either use the app locally with zero account registration or create a protected account (4-step onboarding with skippable work context, 6-digit OTP, 12-word recovery phrase, Passkey, and optional Mobile PIN/biometrics preview).
- **Acceptance**:
  - Signup enforces password `>= 10` characters, valid contact, and terms agreement; all validation errors display in a clear top alert banner while preserving entered form inputs.
  - Self-registration always assigns `worker` role; specialist/admin workspaces require server-verified role elevation or preview workspace profiles.
  - Mobile app onboarding preview demonstrates the 390×844 flow (Splash → 4 Intro slides → 8 Languages → PIN 6-digit keypad → Biometrics → OS Permissions explained without blocking refusal).

### US-03: Contract DNA, Work Log & PayGuard AI 4-Source Reconciliation
- **As a** worker, **I want** to record contract clauses (and compare addenda before signing), log daily/overnight shifts with lockable periods and post-lock append-only corrections, and reconcile my payslip against my contract, logged hours, and actual bank/cash receipts.
- **Acceptance**:
  - Arithmetic uses exact integer minor units (`gross - deductions === statedNet`).
  - Missing values display `"Chưa đủ dữ liệu"`, never `0`.
  - Discrepancies open a **GuardProof "Vì sao?"** trace showing formula breakdown, cited Law Pack rule & effective date, verification status, and a polite bilingual HR inquiry draft.
  - Overnight shifts (`[start, end)`) split accurately across midnight boundaries.

### US-04: Legal Compass, Rights Agent & ERR / Active Evidence / RCN
- **As a** worker, **I want** to query labor rights by jurisdiction and effective date (bitemporal), ask the Rights Agent questions grounded strictly in verified facts/rules, explore narrowable Rights Intervals (ERR) with explicit user-confirmed Active Evidence tasks, and validate contract/visa transition timelines (RCN).
- **Acceptance**:
  - Queries for jurisdictions without an approved Law Pack return `"Chưa có gói luật được duyệt"` and NEVER substitute another country's law.
  - Active Evidence tasks require explicit user action (`Thực hiện` / `Bỏ qua`) — NEVER auto-capture camera/audio/files (EGM Patch #2).
  - Distress/coercion indicators trigger an immediate safety banner with verified local emergency channels (`HX08`).

### US-05: Immutable Evidence Vault & Z1 Consent Gateway
- **As a** worker, **I want** every document/photo/record sealed in a tamper-evident SHA-256 hash chain, with append-only corrections, tombstone deletion (preserving chain integrity), and selective-disclosure Case Pack sharing with explicit preview, 14-day default expiry, and instant revocation.
- **Acceptance**:
  - Integrity check verifies all `prevHash -> hash` links and identifies any tampered index.
  - Deleting content replaces payload with a tombstone record without breaking subsequent hashes (EGM Patch #3 / DEC-26).
  - Sharing via Z1 Consent Gateway previews redacted vs. shared fields, displays recipient key fingerprint, enforces expiry (default 14 days, DEC-15), records an Outbound Share Log entry, and supports immediate revocation.

### US-06: Financial Tools & Privacy-Preserving Wage Radar
- **As a** worker, **I want** to simulate net income across job offers (Salary Twin), track pre-departure/corridor recruitment costs (Cost Ledger with corridor rules & non-legal disclaimer), manage debts & revocable Family Sharing grants, and optionally contribute locally perturbed Wage Radar reports.
- **Acceptance**:
  - Wage Radar applies client-side differential privacy noise (`Mode A`), tracks privacy budget `ε`, blocks `Mode B` until dual-aggregator preconditions are met, and suppresses cells with `n < k` as `"Ẩn – dưới ngưỡng"`.

### US-07: Support Specialist Case Desk (`R02`)
- **As a** verified support specialist, **I want** to triage active cases, verify SHA-256 evidence commitments, inspect RCN counterexamples, escalate to legal experts, and reply using verified templates after completing a mandatory 6-point safety checklist.
- **Acceptance**:
  - Accessing a revoked or expired grant returns HTTP `403` without leaking case details and writes an audit log entry.
  - Sending a reply is blocked until all 6 safety/clarity checklist items are confirmed.

### US-08: System Administration & 2-Person Law Pack Governance (`R03`)
- **As a** system administrator, **I want** to manage Law Packs through draft → regression test → two-person approval → publish, inspect Legal Impact Lab diffs on synthetic fixtures, monitor AI faithfulness on synthetic data, verify organizations/specialists, configure Wage Radar `k`/`ε` floors, manage security incidents, and inspect read-only audit logs.
- **Acceptance**:
  - Attempting to approve one's own Law Pack edit is rejected by the server (`403` Separation of Duties violation).
  - Admin endpoints never return personal worker case contents or `Z0` records.
