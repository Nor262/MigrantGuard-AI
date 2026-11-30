import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  createInitialEvidenceChain,
  INITIAL_ACTIVE_EVIDENCE_TASKS,
  INITIAL_AUDIT_LOGS,
  INITIAL_CONTRACT,
  INITIAL_COST_LEDGER,
  INITIAL_EMPLOYMENT_CONTEXTS,
  INITIAL_GRANTS,
  INITIAL_LAW_PACKS,
  INITIAL_LOANS,
  INITIAL_ORG_VERIFICATIONS,
  INITIAL_PAYSLIP,
  INITIAL_RADAR_CELLS,
  INITIAL_RCN_MILESTONES,
  INITIAL_SALARY_OFFERS,
  INITIAL_SECURITY_INCIDENTS,
  INITIAL_SUPPORT_CASES,
  INITIAL_VERIFIED_CHANNELS,
  INITIAL_WORK_LOGS,
} from './seed-data';
import { hashPasswordScrypt, verifyPasswordScrypt } from './server-auth';
import type {
  AdminAnalytics,
  AdminSystemSettings,
  AppNotification,
  AuditLogEntry,
  AuthUser,
  ConsentGrant,
  KnowledgeSourceRecord,
  LawPack,
  OrgVerificationRequest,
  RadarCell,
  SecurityIncident,
  SpecialistAnalytics,
  SupportCase,
  TrendPoint,
  UserRole,
  VerifiedChannel,
  WorkerWorkspaceState,
} from './types';

export interface StoredAccount extends AuthUser {
  passwordHash: string;
  recoveryPhraseHash?: string;
  passkeyTokenHash?: string;
  passwordChangedAtMs: number;
  createdAt: string;
  failedLoginAttempts: number;
  lockedUntilMs: number;
}

export interface RadarPolicy {
  minK: number;
  maxEpsilon: number;
  modeBEnabled: boolean;
}

export interface ConsentPolicy {
  defaultExpiryDays: number;
  maxExpiryDays: number;
  requireExplicitPreview: boolean;
  allowInstantRevoke: boolean;
}

export interface TufKeyRecord {
  id: string;
  role: 'root' | 'targets' | 'snapshot' | 'timestamp';
  threshold: string;
  fingerprint: string;
  expiresAt: string;
  status: 'active' | 'rotating';
}

export interface ServerStoreState {
  accounts: StoredAccount[];
  revokedTokens: Set<string>;
  otpChallenges: Map<string, { code: string; expiresAtMs: number; attempts: number }>;
  claimedAdminHash: string | null;
  claimedAdminUserId: string;
  claimedSpecialistHash: string | null;
  claimedSpecialistUserId: string;
  grants: ConsentGrant[];
  cases: SupportCase[];
  lawPacks: LawPack[];
  radarCells: RadarCell[];
  radarBudgetByUser: Map<string, number>;
  radarPolicy: RadarPolicy;
  consentPolicy: ConsentPolicy;
  orgVerifications: OrgVerificationRequest[];
  incidents: SecurityIncident[];
  verifiedChannels: VerifiedChannel[];
  tufKeys: TufKeyRecord[];
  auditLogs: AuditLogEntry[];
  knowledgeSources: KnowledgeSourceRecord[];
  adminSettings: AdminSystemSettings;
  workerWorkspaces: Map<string, WorkerWorkspaceState>;
}

export function createEmptyWorkerWorkspace(ownerId: string): WorkerWorkspaceState {
  return {
    ownerId,
    contract: null,
    workLogs: [],
    payslip: null,
    contexts: [],
    evidenceChain: [],
    activeTasks: [],
    rcnMilestones: [],
    costLedger: [],
    loans: [],
    salaryOffers: deepClone(INITIAL_SALARY_OFFERS),
  };
}

export function createSeededWorkerWorkspace(ownerId: string): WorkerWorkspaceState {
  return {
    ownerId,
    contract: deepClone(INITIAL_CONTRACT),
    workLogs: deepClone(INITIAL_WORK_LOGS),
    payslip: deepClone(INITIAL_PAYSLIP),
    contexts: deepClone(INITIAL_EMPLOYMENT_CONTEXTS),
    evidenceChain: createInitialEvidenceChain(),
    activeTasks: deepClone(INITIAL_ACTIVE_EVIDENCE_TASKS),
    rcnMilestones: deepClone(INITIAL_RCN_MILESTONES),
    costLedger: deepClone(INITIAL_COST_LEDGER),
    loans: deepClone(INITIAL_LOANS),
    salaryOffers: deepClone(INITIAL_SALARY_OFFERS),
  };
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function createInitialStore(): ServerStoreState {
  const accounts: StoredAccount[] = [
    {
      id: 'u-worker-lan',
      displayName: 'Chị Lan',
      contact: 'lan.worker@migrantguard.local',
      role: 'worker',
      countryCode: 'TW',
      currency: 'VND',
      stage: 'working',
      dataMode: 'with_specialist',
      language: 'vi',
      // Seeded accounts without static plaintext passwords; users register or use Local-Only mode / claim flow.
      passwordHash: '',
      passwordChangedAtMs: 0,
      createdAt: '2026-11-01T08:00:00Z',
      failedLoginAttempts: 0,
      lockedUntilMs: 0,
    },
    {
      id: 'u-spec-khoa',
      displayName: 'Trần Minh Khoa',
      contact: 'khoa.specialist@migrantguard.local',
      role: 'specialist',
      countryCode: 'TW',
      currency: 'VND',
      stage: 'working',
      dataMode: 'with_specialist',
      language: 'vi',
      verifiedSpecialist: true,
      organizationName: 'Tổ chức hỗ trợ lao động A',
      passwordHash: '',
      passwordChangedAtMs: 0,
      createdAt: '2026-10-15T08:00:00Z',
      failedLoginAttempts: 0,
      lockedUntilMs: 0,
    },
    {
      id: 'u-admin-huy',
      displayName: 'Lê Quang Huy',
      contact: 'huy.admin@migrantguard.local',
      role: 'admin',
      countryCode: 'VN',
      currency: 'VND',
      stage: 'working',
      dataMode: 'multi_device',
      language: 'vi',
      organizationName: 'Ban Quản trị Hệ thống Z3',
      passwordHash: '',
      passwordChangedAtMs: 0,
      createdAt: '2026-09-01T08:00:00Z',
      failedLoginAttempts: 0,
      lockedUntilMs: 0,
    },
    {
      id: 'u-editor-mai',
      displayName: 'Phạm Mai',
      contact: 'mai.editor@migrantguard.local',
      role: 'admin',
      countryCode: 'VN',
      currency: 'VND',
      stage: 'working',
      dataMode: 'multi_device',
      language: 'vi',
      organizationName: 'Ban Biên tập Tri thức Z3',
      passwordHash: '',
      passwordChangedAtMs: 0,
      createdAt: '2026-09-01T08:00:00Z',
      failedLoginAttempts: 0,
      lockedUntilMs: 0,
    },
  ];

  return {
    accounts,
    revokedTokens: new Set<string>(),
    otpChallenges: new Map(),
    claimedAdminHash: null,
    claimedAdminUserId: 'u-admin-huy',
    claimedSpecialistHash: null,
    claimedSpecialistUserId: 'u-spec-khoa',
    grants: deepClone(INITIAL_GRANTS),
    cases: deepClone(INITIAL_SUPPORT_CASES),
    lawPacks: deepClone(INITIAL_LAW_PACKS),
    radarCells: deepClone(INITIAL_RADAR_CELLS),
    radarBudgetByUser: new Map([['u-worker-lan', 1.0]]),
    radarPolicy: {
      minK: 20,
      maxEpsilon: 4.0,
      modeBEnabled: false,
    },
    consentPolicy: {
      defaultExpiryDays: 14,
      maxExpiryDays: 30,
      requireExplicitPreview: true,
      allowInstantRevoke: true,
    },
    orgVerifications: deepClone(INITIAL_ORG_VERIFICATIONS),
    incidents: deepClone(INITIAL_SECURITY_INCIDENTS),
    verifiedChannels: deepClone(INITIAL_VERIFIED_CHANNELS),
    tufKeys: [
      {
        id: 'tuf-root-1',
        role: 'root',
        threshold: '2 trên 3 khóa cứng',
        fingerprint: 'sha256:9c8a:4410:e72b:1104',
        expiresAt: '2027-12-31',
        status: 'active',
      },
      {
        id: 'tuf-targets-1',
        role: 'targets',
        threshold: '2 trên 3 người duyệt Z3',
        fingerprint: 'sha256:3b19:77a2:f041:882c',
        expiresAt: '2027-06-30',
        status: 'active',
      },
      {
        id: 'tuf-snapshot-1',
        role: 'snapshot',
        threshold: 'Tự động ký theo bản phát hành',
        fingerprint: 'sha256:61de:09aa:5b33:cc71',
        expiresAt: '2027-03-31',
        status: 'active',
      },
    ],
    auditLogs: deepClone(INITIAL_AUDIT_LOGS),
    knowledgeSources: [
      {
        id: 'ks-tw-lsa',
        countryCode: 'TW',
        title: 'Labor Standards Act (LSA) & Foreign Worker Fee Regulations',
        authority: 'Ministry of Labor (MOL), Taiwan',
        url: 'https://law.moj.gov.tw',
        lastSyncedAt: '2026-11-18',
        status: 'verified',
        rulesIndexed: 3,
      },
      {
        id: 'ks-kr-lsa',
        countryCode: 'KR',
        title: 'Labor Standards Act (Article 56 Overtime & Minimum Wage)',
        authority: 'Ministry of Employment and Labor (MOEL), Korea',
        url: 'https://www.moel.go.kr',
        lastSyncedAt: '2026-11-12',
        status: 'verified',
        rulesIndexed: 2,
      },
      {
        id: 'ks-my-ea',
        countryCode: 'MY',
        title: 'Employment Act 1955 (Amendment 2022) & Passport Protection',
        authority: 'Department of Labour Peninsular Malaysia (JTKSM)',
        url: 'https://jtksm.mohr.gov.my',
        lastSyncedAt: '2026-11-05',
        status: 'verified',
        rulesIndexed: 2,
      },
      {
        id: 'ks-jp-lsa',
        countryCode: 'JP',
        title: 'Labor Standards Act & Technical Intern / SSW Guidelines',
        authority: 'Ministry of Health, Labour and Welfare (MHLW), Japan',
        url: 'https://www.mhlw.go.jp',
        lastSyncedAt: '2026-11-20',
        status: 'pending_review',
        rulesIndexed: 1,
      },
    ],
    adminSettings: {
      maintenanceMode: false,
      auditRetentionDays: 365,
      strictSodEnabled: true,
      autoCachePurgeOnPublish: true,
      defaultSessionMinutes: 120,
    },
    workerWorkspaces: new Map([['u-worker-lan', createSeededWorkerWorkspace('u-worker-lan')]]),
  };
}

// Durable snapshot path confined strictly inside os.tmpdir()
