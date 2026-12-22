# Elephant-Goldfish Model (EGM) Cross-Review Report

## Methodology
- **Elephant Context**: Full synthesis of `BRD.md` (15 workflows, 39 DEC rules, 49 GAPs, 18 UIR), `SRS.md` (23 modules, 91 UC/FR, 242 fields, §22 UI/Auth), and `MO_TA_GIAO_DIEN.md` (design tokens, 13-section landing, 68 screens, 131 popups, web/app flows).
- **Goldfish Review**: Fresh, zero-bias adversarial audit checking for contradictions, broken data flows, security gaps, and ambiguous specifications before writing code.

## Contradictions & Gaps Identified and Patched

### EGM-01: Grant Default Expiry Mismatch (7 days vs. 14 days — DEC-15)
- **Conflict**: Parts of UI draft copy reference 7-day or ad-hoc share durations, while `BRD DEC-15` and `MO_TA_GIAO_DIEN` §10 (`HX07`) mandate **14 days** as the default expiry for Support Case and Organization grants.
- **Patch**: Standardized default grant expiry to **14 days** across `spec.md`, `plan.md`, `lib/security.ts`, `/api/grants`, and Z1 Consent Gateway modals (allowing user selection within bounded `[1..30]` days).

### EGM-02: Active Evidence Auto-Capture Contradiction (GAP-018)
- **Conflict**: Early ERR sketches risked implying background or automatic capture of photos/audio when narrowing rights intervals, violating `Z0` user control and OS permission principles (`MO_TA_GIAO_DIEN` §9.3).
- **Patch**: Enforced strict explicit-consent workflow in `spec.md` (US-04): Active Evidence only **suggests** bounded tasks (`Thực hiện` / `Bỏ qua`) with transparent before/after uncertainty narrowing and never auto-triggers sensors.

### EGM-03: Evidence Deletion vs. Immutable SHA-256 Hash Chain (GAP-023 / DEC-26)
- **Conflict**: Workers need the right to delete sensitive evidence content (e.g., for personal safety under coercion), yet deleting a row directly would break the SHA-256 hash chain for all subsequent evidence items.
- **Patch**: Implemented **Tombstone Erasure (`DEC-26`)** in `plan.md` and `lib/evidence.ts`: content payload is wiped and marked `status: 'tombstoned'` while retaining the original `contentHash` and `prevHash -> hash` chain linkage so chain verification remains mathematically valid.

### EGM-04: Zero vs. Insufficient Data Display (Three-Valued Logic Violation)
- **Conflict**: Standard dashboard KPI widgets and math libraries default missing/undefined payroll deductions or rates to `0`, which falsely tells a migrant worker they owe `0` or were underpaid by `0`.
- **Patch**: Mandatory three-valued arithmetic in `lib/reconcile.ts` and UI formatters: `null`/`undefined` propagates as `insufficient_data` and renders explicitly as `"Chưa đủ dữ liệu"`.

### EGM-05: Role Escalation Risk in Self-Registration vs. Multi-Role Demo Access
- **Conflict**: `MO_TA_GIAO_DIEN` demonstrates switching between 3 roles (Worker, Specialist, Admin), while `SRS` & `BRD` strictly forbid public self-registration as Specialist or Admin and forbid Admin access to Worker Z0 data.
- **Patch**: Self-registration (`POST /api/auth` `action: "signup"`) hard-codes `role = 'worker'` and ignores any client-supplied role parameter. Specialist and Admin workspaces authenticate exclusively through server-verified accounts with `scrypt` hashed credentials and signed HMAC Bearer tokens (kept in memory, never `localStorage`), and `/api/cases` explicitly returns `403` to `admin` tokens.

### EGM-06: Law Pack Fallback Risk on Unsupported Jurisdictions
- **Conflict**: When a worker selects a country whose Law Pack is `"Thiếu duyệt"` or `"Chưa có dữ liệu"`, naive LLM/search fallback could apply rules from another country or unapproved drafts.
- **Patch**: Added an explicit jurisdiction gate in `lib/legal.ts` and `/api/agent`: only `published` + `2-person approved` Law Packs matching the exact jurisdiction and `effective_from <= targetDate` may be cited; otherwise the engine returns structured `unsupported_jurisdiction` status.

### EGM-07: Internationalization Scope vs. Vietnamese Mockup Copy (GAP-036)
- **Conflict**: `MO_TA_GIAO_DIEN` lists 8 languages in the language selector while screen copy is drafted in Vietnamese.
- **Patch**: Built a clean, extensible 8-language dictionary (`vi`, `en`, `id`, `th`, `tl`, `my`, `km`, `ne`) in `lib/seed-data.ts` that actively translates top navigation, hero headlines, sidebar sections, common actions, and key labels while preserving exact Vietnamese domain copy as default (`vi`).

### EGM-08: Cost Ledger Legal Disclaimer vs. Corridor Rules (GAP-032)
- **Conflict**: Highlighting recruitment fees above corridor caps could be misread as an official legal ruling.
- **Patch**: Paired every Cost Ledger corridor benchmark with explicit source metadata, effective date, and the mandatory non-legal-advice banner (`"Thông tin chỉ mang tính tham khảo, không thay thế tư vấn pháp lý"`).
