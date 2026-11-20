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

export interface ActiveEvidenceTask {
  id: string;
  title: string;
  reason: string;
  uncertaintyBeforeMinor: number;
  uncertaintyAfterMinor: number;
  status: 'suggested' | 'completed' | 'skipped';
}

export interface EvidenceItem {
  id: string;
  index: number;
  title: string;
  category: 'contract' | 'payslip' | 'timesheet' | 'transfer' | 'message' | 'correction';
  capturedAt: string;
  period?: string;
  summary: string;
  payload: string; // wiped to '' when tombstoned
  status: 'sealed' | 'tombstoned';
  correctionOf?: string;
  contentHash: string;
  prevHash: string;
  hash: string;
}

export interface EvidenceChainCheck {
  valid: boolean;
  brokenAtIndex: number | null;
  checkedCount: number;
  tombstonedCount: number;
  message: string;
}

export interface CasePackField {
  key: string;
  label: string;
  value: string;
  redactedValue: string;
  included: boolean;
  redacted: boolean;
  commitmentHash: string;
}

export interface ConsentGrant {
  id: string;
  ownerId: string;
  ownerAlias: string;
  recipientType: 'specialist' | 'family' | 'organization';
  recipientId: string;
  recipientName: string;
  recipientFingerprint: string;
  purpose: string;
  scopeFields: string[];
  redactedFields: string[];
  casePackHash: string;
  createdAt: string;
  expiresAt: string;
  status: 'active' | 'revoked' | 'expired';
  revokedAt?: string;
}

export interface LawRule {
  id: string;
  jurisdiction: string;
  hierarchy: 'national' | 'regional' | 'contract' | 'internal';
  topic: 'minimum_wage' | 'overtime' | 'housing_deduction' | 'broker_fee' | 'passport_retention' | 'notice_period';
  title: string;
  summary: string;
  formulaText: string;
  sourceCitation: string;
  effectiveFrom: string; // YYYY-MM-DD
  recordedAt: string; // YYYY-MM-DD
  numericThresholdMinor?: number;
  multiplierBps?: number;
}

export interface LawPack {
  id: string;
  countryCode: string;
  countryName: string;
  version: string;
  status: 'approved' | 'pending_review' | 'draft' | 'unsupported';
  effectiveFrom: string;
  recordedAt: string;
  authorId: string;
  authorName: string;
  reviewer1Id?: string;
  reviewer1Name?: string;
  reviewer2Id?: string;
  reviewer2Name?: string;
  regressionPassed: boolean;
  tufSignature: string;
  rules: LawRule[];
}

export interface RcnMilestone {
  id: string;
  label: string;
  dayOffset: number;
  requiredBeforeDay?: number;
  requiredAfterDay?: number;
  ruleCitation: string;
}

export interface RcnCheckResult {
  feasible: boolean;
  violations: {
    milestoneId: string;
    label: string;
    reason: string;
    counterexample: string;
    ruleCitation: string;
  }[];
}

export interface SpecialistChecklist {
  noLegalConclusion: boolean;
  sourcesCited: boolean;
  safetyChecked: boolean;
  noPiiLeak: boolean;
  plainLanguage: boolean;
  nextStepClear: boolean;
}

export interface CaseMessage {
  id: string;
  senderRole: 'worker' | 'specialist';
  senderName: string;
  text: string;
  createdAt: string;
  checklistVerified?: boolean;
}

export interface SupportCase {
  id: string;
  code: string;
  ownerId: string;
  workerAlias: string;
  countryCode: string;
  topic: string;
  priority: 'high' | 'medium' | 'low';
  status: 'open' | 'in_review' | 'waiting_worker' | 'escalated' | 'closed';
  grantId: string;
  assignedSpecialistId: string | null;
  assignedSpecialistName: string | null;
  casePackHash: string;
  sharedSummary: string;
  sharedFields: { label: string; value: string; commitmentHash: string }[];
  slaRemainingHours: number;
  createdAt: string;
  updatedAt: string;
  escalationNote?: string;
  messages: CaseMessage[];
}

export interface RadarCell {
  id: string;
  countryCode: string;
  countryName: string;
  industry: string;
  sampleCount: number;
  minK: number;
  suppressed: boolean;
  medianMonthlyMinor: number | null;
  overtimeShortfallRatePct: number | null;
  currency: string;
  epsilonUsed: number;
  updatedAt: string;
}

export interface CostLedgerItem {
  id: string;
  category: 'broker_fee' | 'visa_doc' | 'flight' | 'training' | 'deposit' | 'other';
  label: string;
  amountMinor: number;
  currency: string;
  date: string;
  hasReceipt: boolean;
  corridorCapMinor: number | null;
  note?: string;
}

export interface LoanItem {
  id: string;
  lender: string;
  principalMinor: number;
  remainingMinor: number;
  monthlyPaymentMinor: number;
  interestPct: number;
  currency: string;
  dueDay: number;
}

export interface SalaryOffer {
  id: string;
  name: string;
  countryCode: string;
  countryName: string;
  currency: string;
  monthlyGrossMinor: number;
  estimatedDeductionsMinor: number;
  livingCostMinor: number;
  recruitmentCostMinor: number;
  lawPackStatus: 'approved' | 'pending_review' | 'unsupported';
}

export interface VerifiedChannel {
  id: string;
  countryCode: string;
  countryName: string;
  name: string;
  type: 'emergency' | 'ngo' | 'union' | 'embassy';
  languages: string[];
  phone: string;
  hours: string;
  verifiedAt: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorRole: UserRole | 'system';
  action: string;
  target: string;
  outcome: 'allowed' | 'denied' | 'recorded';
  detail: string;
}

export interface SecurityIncident {
  id: string;
  severity: 'high' | 'medium' | 'low';
  title: string;
  service: string;
  status: 'open' | 'investigating' | 'resolved';
  detectedAt: string;
  summary: string;
}

export interface OrgVerificationRequest {
  id: string;
  orgName: string;
  applicantName: string;
  countryCode: string;
  roleRequested: 'specialist';
  submittedAt: string;
  documentsComplete: boolean;
  status: 'pending' | 'approved' | 'rejected';
}

export interface AppNotification {
  id: string;
  role: UserRole;
  title: string;
  description: string;
  targetScreen: string;
  category: 'todo' | 'grant' | 'law' | 'support' | 'security';
  read: boolean;
  createdAt: string;
}

export interface KnowledgeSourceRecord {
  id: string;
  countryCode: string;
  title: string;
  authority: string;
  url: string;
  lastSyncedAt: string;
  status: 'verified' | 'pending_review';
  rulesIndexed: number;
}

export interface AdminSystemSettings {
  maintenanceMode: boolean;
  auditRetentionDays: number;
  strictSodEnabled: boolean;
  autoCachePurgeOnPublish: boolean;
  defaultSessionMinutes: number;
}

export interface TrendPoint {
  label: string;
  primary: number;
  secondary: number;
}

export interface ServiceHealthRow {
  id: string;
  key: 'sync' | 'knowledge' | 'notifications' | 'ai_gateway';
  ok: boolean;
  latencyMs: number;
  latencyLabel: string;
}

export interface AdminAnalytics {
  activeUsersCount: number;
  pendingWorkCount: number;
  overdueWorkCount: number;
  openIncidentsCount: number;
  approvedLawPacksCount: number;
  latestLawPackVersion: string;
  sparklines: {
    activeUsers: number[];
    pendingWork: number[];
    secAlerts: number[];
    lawPacks: number[];
  };
  usage14d: TrendPoint[];
  systemStatus: {
    uptimePct: number;
    goodPct: number;
    watchPct: number;
    issuePct: number;
  };
  serviceHealth: ServiceHealthRow[];
}

export interface SpecialistAnalytics {
  activeCasesCount: number;
  highPriorityCount: number;
  revokedOrExpiredCount: number;
  closedCasesCount: number;
  avgSlaRemainingHours: number;
  sparklines: {
    active: number[];
    revoked: number[];
    highPriority: number[];
    sla: number[];
  };
  workloadTrend: TrendPoint[];
}

export interface WorkerWorkspaceState {
  ownerId: string;
  contract: ContractRecord | null;
  workLogs: WorkLogEvent[];
  payslip: PayslipRecord | null;
  contexts: EmploymentContext[];
  evidenceChain: EvidenceItem[];
  activeTasks: ActiveEvidenceTask[];
  rcnMilestones: RcnMilestone[];
  costLedger: CostLedgerItem[];
  loans: LoanItem[];
  salaryOffers: SalaryOffer[];
}

