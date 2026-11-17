# MigrantGuard AI — Project Constitution (Spec Kit)

## 1. Mission & Product Identity
MigrantGuard AI is a global-first, local-first, evidence-first employment rights intelligence and wage reconciliation platform for cross-border migrant workers, supported by verified support specialists and governed by strict zero-trust system administration.

## 2. Core Architectural & Security Principles

### Article I — Worker-Owned Local Core (Trust Zone Z0)
1. **Default Local Storage**: All personal contracts, work logs, payslips, financial ledgers, and sealed evidence remain on the worker's device (Trust Zone `Z0`) by default.
2. **Offline-First Usability**: Core calculation, evidence sealing, and local Law Pack lookup must operate without requiring network connectivity or a server account (Local-only mode).
3. **Zero Silent Exfiltration**: No personal document, location, identity, or unredacted case content ever leaves `Z0` without an explicit user action through the `Z1` Consent Gateway.

### Article II — Three-Valued Logic & Evidence-First Honesty
1. **No Guessing**: Missing, unverified, or incomplete data MUST always render as `"Chưa đủ dữ liệu"` (Insufficient Data) — NEVER substitute `0` or fabricated defaults.
2. **Deterministic Verification Before Language**: All monetary calculations use exact integer minor-unit arithmetic (no IEEE-754 floating-point drift). Every rights or payroll assertion is backed by deterministic rule verification (`GuardProof`) with source citations, bitemporal effective dates, and version stamps.
3. **No Legal Advice Impersonation**: The platform provides structured reference intelligence, verifiable discrepancies, and polite communication drafts; it never claims to replace licensed legal counsel or render binding legal rulings.

### Article III — Consent Gateway & Cryptographic Integrity (Z1)
1. **Selective Disclosure**: Outbound Case Packs allow field-level redaction and cryptographic hash commitments (SHA-256).
2. **Time-Bounded & Revocable Grants**: Every share grant defaults to 14 days expiry (DEC-15), displays recipient identity/fingerprint, and can be revoked immediately by the worker.
3. **Append-Only Evidence Chain**: Evidence logs form a sequential SHA-256 hash chain. Corrections append new entries referencing originals; content deletions write cryptographic tombstones preserving chain integrity (DEC-26).

### Article IV — Strict Role Isolation & Separation of Duties (Z2/Z3)
1. **Least Privilege RBAC**: Server APIs enforce signed session tokens and role boundaries (`worker`, `specialist`, `admin`). Self-registration is strictly restricted to the `worker` role.
2. **Admin Blindness to Worker Content**: System administrators (`R03`) NEVER view personal worker documents, payslips, or decrypted support case contents.
3. **Two-Person Law Pack Governance**: Publishing a Law Pack requires two distinct reviewers; the authoring editor cannot approve their own submission.

### Article V — Ponytail Engineering Discipline (Lean & YAGNI)
1. **Minimal Dependencies**: Use the native platform stack (Next.js 15 App Router, React 19, TypeScript, Tailwind CSS v4, Web Crypto API, `lucide-react`, `motion/react`) without adding redundant libraries.
2. **No Over-Abstraction**: Keep pure business logic in cohesive `lib/*.ts` modules covered by fast `node:test` unit tests; keep UI modules focused, modular, and readable.
3. **Accessible & Stress-Resilient UX**: High contrast, semantic HTML (`<button>`, `<label>`, `<nav>`, `<main>`), full keyboard navigation, `prefers-reduced-motion` compliance, clear error messages that preserve form inputs, and zero internal codes or debug artifacts in the user interface.
