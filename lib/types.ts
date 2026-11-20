export type UserRole = 'worker' | 'specialist' | 'admin';

export type SupportedLang = 'vi' | 'en' | 'id' | 'th' | 'tl' | 'my' | 'km' | 'ne';

export type DataMode = 'local_only' | 'with_specialist' | 'multi_device';

export type JourneyStage =
  | 'pre_departure'
  | 'contract_signing'
  | 'working'
  | 'wage_and_rights'
  | 'returning';

export interface AuthUser {
  id: string;
  displayName: string;
  contact: string;
  role: UserRole;
  countryCode: string;
  currency: string;
  stage: JourneyStage;
  dataMode: DataMode;
  language: SupportedLang;
  verifiedSpecialist?: boolean;
  organizationName?: string;
}

export interface EmploymentContext {
  id: string;
  countryCode: string;
  countryName: string;
  region: string;
  industry: string;
  residencyStatus?: string;
  startDate: string; // YYYY-MM-DD
  endDate: string | null; // null = active
  status: 'active' | 'ended' | 'overlap_warning';
}

export interface ContractClause {
  id: string;
  category: 'wage' | 'overtime' | 'deduction' | 'leave' | 'termination' | 'housing';
  title: string;
  extractedText: string;
  sourceRef: string; // e.g. "Trang 2 · Dòng 14"
  status: 'verified' | 'needs_question' | 'insufficient_data' | 'unfavorable';
  addendumText?: string;
  changeLabel?: 'unchanged' | 'unfavorable' | 'needs_question' | 'favorable';
  note?: string;
}

export interface ContractRecord {
  id: string;
  title: string;
  employerAlias: string;
  countryCode: string;
  currency: string;
  baseHourlyMinor: number | null; // minor units (e.g. VND dong, TWD cents, JPY yen)
  overtimeMultiplierBps: number | null; // basis points, e.g. 13400 = 1.34x
  nightMultiplierBps: number | null; // e.g. 15000 = 1.50x
  holidayMultiplierBps: number | null; // e.g. 20000 = 2.00x
  maxLegalHousingDeductionMinor: number | null;
  effectiveFrom: string;
  version: string;
  clauses: ContractClause[];
}

export interface WorkLogCorrection {
  id: string;
  createdAt: string;
  previousMinutes: number;
  newMinutes: number;
  reason: string;
  evidenceId?: string;
}

export interface WorkLogEvent {
  id: string;
  period: string; // YYYY-MM
  date: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string; // HH:mm (may be next day if < startTime)
  breakMinutes: number;
  shiftType: 'regular' | 'overtime' | 'night' | 'holiday';
  locked: boolean;
  note?: string;
  evidenceId?: string;
  corrections: WorkLogCorrection[];
}

export interface PayslipDeduction {
  id: string;
  label: string;
  amountMinor: number | null; // null => insufficient data
  category: 'tax' | 'insurance' | 'housing' | 'broker' | 'other';
  lawfulCapMinor?: number | null;
}

export interface PayslipRecord {
  id: string;
  period: string; // YYYY-MM
  currency: string;
  statedBaseMinor: number | null;
  statedOvertimeMinor: number | null;
  statedAllowanceMinor: number | null;
  statedGrossMinor: number | null;
  statedNetMinor: number | null;
  actualPaidMinor: number | null;
  deductions: PayslipDeduction[];
  evidenceId?: string;
}

export type ThreeValuedStatus = 'match' | 'discrepancy' | 'insufficient_data';

export interface ReconcileLineItem {
  key: string;
  label: string;
  expectedMinor: number | null;
  payslipMinor: number | null;
  actualMinor: number | null;
  deltaMinor: number | null;
  status: ThreeValuedStatus;
  explanation: string;
  ruleCitation?: string;
}

export interface GuardProofCheck {
  id: string;
  name: string;
  passed: boolean | null; // null = insufficient data
  detail: string;
}

export interface GuardProofAssertion {
  traceHash: string;
  verifiedAt: string;
  lawPackVersion: string;
  lawEffectiveFrom: string;
  jurisdictionSupported: boolean;
  overallStatus: ThreeValuedStatus;
  checks: GuardProofCheck[];
  summary: string;
  bilingualDraftVi: string;
  bilingualDraftTarget: string;
  targetLangLabel: string;
}

export interface ReconcileResult {
  period: string;
  currency: string;
  arithmeticValid: boolean | null;
  expectedTotalMinor: number | null;
  statedNetMinor: number | null;
  actualPaidMinor: number | null;
  shortfallMinor: number | null;
  status: ThreeValuedStatus;
  hoursSummary: {
    regularMinutes: number;
    overtimeMinutes: number;
    nightMinutes: number;
    holidayMinutes: number;
  };
  lines: ReconcileLineItem[];
  guardProof: GuardProofAssertion;
}

export interface ErrHypothesis {
  id: string;
  title: string;
  minClaimMinor: number | null;
  maxClaimMinor: number | null;
  confidence: 'high' | 'medium' | 'needs_evidence';
  missingEvidence: string;
  basis: string;
}

