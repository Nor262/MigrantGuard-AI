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

