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
