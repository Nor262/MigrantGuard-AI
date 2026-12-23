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
const SNAPSHOT_BASE_DIR = path.resolve(os.tmpdir());
const SNAPSHOT_FILE = path.resolve(SNAPSHOT_BASE_DIR, 'migrantguard-server-store-v1.json');

interface PersistedServerStoreSnapshot {
  version: 1;
  accounts: StoredAccount[];
  claimedAdminHash: string | null;
  claimedSpecialistHash: string | null;
  grants: ConsentGrant[];
  cases: SupportCase[];
  lawPacks: LawPack[];
  radarCells: RadarCell[];
  radarBudgetByUser: [string, number][];
  radarPolicy: RadarPolicy;
  consentPolicy: ConsentPolicy;
  orgVerifications: OrgVerificationRequest[];
  incidents: SecurityIncident[];
  verifiedChannels: VerifiedChannel[];
  tufKeys: TufKeyRecord[];
  auditLogs: AuditLogEntry[];
  knowledgeSources?: KnowledgeSourceRecord[];
  adminSettings?: AdminSystemSettings;
  workerWorkspaces?: [string, WorkerWorkspaceState][];
}

function isSnapshotAllowed(): boolean {
  if (process.env.NODE_ENV === 'test' || process.env.MG_DISABLE_DISK_STORE === '1') {
    return false;
  }
  return SNAPSHOT_FILE.startsWith(SNAPSHOT_BASE_DIR + path.sep);
}

function hydrateStoreFromDisk(base: ServerStoreState): ServerStoreState {
  if (!isSnapshotAllowed()) return base;
  try {
    if (!fs.existsSync(SNAPSHOT_FILE)) return base;
    const raw = fs.readFileSync(SNAPSHOT_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedServerStoreSnapshot>;
    if (parsed.version !== 1) return base;
    return {
      ...base,
      accounts: Array.isArray(parsed.accounts) ? parsed.accounts : base.accounts,
      claimedAdminHash:
        typeof parsed.claimedAdminHash === 'string' || parsed.claimedAdminHash === null
          ? parsed.claimedAdminHash
          : base.claimedAdminHash,
      claimedSpecialistHash:
        typeof parsed.claimedSpecialistHash === 'string' || parsed.claimedSpecialistHash === null
          ? parsed.claimedSpecialistHash
          : base.claimedSpecialistHash,
      grants: Array.isArray(parsed.grants) ? parsed.grants : base.grants,
      cases: Array.isArray(parsed.cases) ? parsed.cases : base.cases,
      lawPacks: Array.isArray(parsed.lawPacks) ? parsed.lawPacks : base.lawPacks,
      radarCells: Array.isArray(parsed.radarCells) ? parsed.radarCells : base.radarCells,
      radarBudgetByUser: Array.isArray(parsed.radarBudgetByUser)
        ? new Map(parsed.radarBudgetByUser)
        : base.radarBudgetByUser,
      radarPolicy: parsed.radarPolicy ?? base.radarPolicy,
      consentPolicy: parsed.consentPolicy ?? base.consentPolicy,
      orgVerifications: Array.isArray(parsed.orgVerifications)
        ? parsed.orgVerifications
        : base.orgVerifications,
      incidents: Array.isArray(parsed.incidents) ? parsed.incidents : base.incidents,
      verifiedChannels: Array.isArray(parsed.verifiedChannels)
        ? parsed.verifiedChannels
        : base.verifiedChannels,
      tufKeys: Array.isArray(parsed.tufKeys) ? parsed.tufKeys : base.tufKeys,
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : base.auditLogs,
      knowledgeSources: Array.isArray(parsed.knowledgeSources)
        ? parsed.knowledgeSources
        : base.knowledgeSources,
      adminSettings: parsed.adminSettings ?? base.adminSettings,
      workerWorkspaces: Array.isArray(parsed.workerWorkspaces)
        ? new Map(parsed.workerWorkspaces)
        : base.workerWorkspaces,
    };
  } catch {
    return base;
  }
}

export function saveServerStoreSnapshot(store?: ServerStoreState): void {
  if (!isSnapshotAllowed()) return;
  try {
    const state = store ?? getServerStore();
    const snapshot: PersistedServerStoreSnapshot = {
      version: 1,
      accounts: state.accounts,
      claimedAdminHash: state.claimedAdminHash,
      claimedSpecialistHash: state.claimedSpecialistHash,
      grants: state.grants,
      cases: state.cases,
      lawPacks: state.lawPacks,
      radarCells: state.radarCells,
      radarBudgetByUser: Array.from(state.radarBudgetByUser.entries()),
      radarPolicy: state.radarPolicy,
      consentPolicy: state.consentPolicy,
      orgVerifications: state.orgVerifications,
      incidents: state.incidents,
      verifiedChannels: state.verifiedChannels,
      tufKeys: state.tufKeys,
      auditLogs: state.auditLogs,
      knowledgeSources: state.knowledgeSources,
      adminSettings: state.adminSettings,
      workerWorkspaces: Array.from(state.workerWorkspaces.entries()),
    };
    const tmpFile = `${SNAPSHOT_FILE}.${process.pid}.tmp`;
    if (!tmpFile.startsWith(SNAPSHOT_BASE_DIR + path.sep)) return;
    fs.writeFileSync(tmpFile, JSON.stringify(snapshot), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpFile, SNAPSHOT_FILE);
  } catch {
    // Gracefully fall back to in-memory store on read-only serverless filesystems.
  }
}

// Keep a singleton across Next.js route reloads in dev while allowing isolated resets in tests.
const globalForStore = globalThis as unknown as {
  __mgServerStore?: ServerStoreState;
  __mgRateLimits?: Map<string, number[]>;
};

export function getServerStore(): ServerStoreState {
  if (!globalForStore.__mgServerStore) {
    globalForStore.__mgServerStore = hydrateStoreFromDisk(createInitialStore());
  }
  return globalForStore.__mgServerStore;
}

export function resetServerStoreForTests(): ServerStoreState {
  globalForStore.__mgServerStore = createInitialStore();
  globalForStore.__mgRateLimits = new Map();
  return globalForStore.__mgServerStore;
}

export const ROLE_RATE_LIMITS: Record<UserRole | 'guest', number> = {
  guest: 15,
  worker: 30,
  specialist: 45,
  admin: 60,
};

export interface RateLimitDecision {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSec: number;
}

/**
 * Layer 5 — Sliding-window rate limiter keyed by role/actor/IP.
 */
export function checkRateLimit(
  key: string,
  limitPerWindow: number,
  windowMs = 60_000,
  nowMs = Date.now()
): RateLimitDecision {
  if (!globalForStore.__mgRateLimits) {
    globalForStore.__mgRateLimits = new Map();
  }
  const store = globalForStore.__mgRateLimits;
  const cutoff = nowMs - windowMs;
  const recent = (store.get(key) ?? []).filter((ts) => ts > cutoff);

  if (recent.length >= limitPerWindow) {
    const oldestTs = recent[0] ?? nowMs;
    const retryAfterSec = Math.max(1, Math.ceil((oldestTs + windowMs - nowMs) / 1000));
    store.set(key, recent);
    return {
      allowed: false,
      limit: limitPerWindow,
      remaining: 0,
      retryAfterSec,
    };
  }

  recent.push(nowMs);
  store.set(key, recent);
  return {
    allowed: true,
    limit: limitPerWindow,
    remaining: Math.max(0, limitPerWindow - recent.length),
    retryAfterSec: 0,
  };
}

export function resetRateLimitsForTests(): void {
  globalForStore.__mgRateLimits = new Map();
}

export function toPublicUser(account: StoredAccount): AuthUser {
  return {
    id: account.id,
    displayName: account.displayName,
    contact: account.contact,
    role: account.role,
    countryCode: account.countryCode,
    currency: account.currency,
    stage: account.stage,
    dataMode: account.dataMode,
    language: account.language,
    verifiedSpecialist: account.verifiedSpecialist,
    organizationName: account.organizationName,
  };
}

export function recordAudit(
  store: ServerStoreState,
  entry: Omit<AuditLogEntry, 'id' | 'timestamp'>
): AuditLogEntry {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');

  const full: AuditLogEntry = {
    id: `aud-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    timestamp: `${dd}/${mm} ${hh}:${min}`,
    ...entry,
  };
  store.auditLogs = [full, ...store.auditLogs].slice(0, 250);
  saveServerStoreSnapshot(store);
  return full;
}

export function isGrantActiveNow(grant: ConsentGrant, nowMs = Date.now()): boolean {
  if (grant.status !== 'active') return false;
  const expiresMs = Date.parse(grant.expiresAt);
  if (!Number.isFinite(expiresMs)) return false;
  return expiresMs > nowMs;
}

/**
 * Constant-time comparison helper for env-configured access codes.
 */
function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function getPrivilegedRoleStatus(
  store: ServerStoreState,
  role: 'admin' | 'specialist'
): { configuredByEnv: boolean; claimed: boolean } {
  if (role === 'admin') {
    const envCode = process.env.ADMIN_SETUP_CODE?.trim();
    return {
      configuredByEnv: Boolean(envCode && envCode.length >= 8),
      claimed: Boolean(store.claimedAdminHash),
    };
  }
  const envSpec = process.env.SPECIALIST_ACCESS_CODE?.trim();
  return {
    configuredByEnv: Boolean(envSpec && envSpec.length >= 8),
    claimed: Boolean(store.claimedSpecialistHash),
  };
}

/**
 * First-run atomic claim for Admin or Specialist access when env secret is unset.
 * Locks itself once claimed or whenever the corresponding process.env secret is set.
 */
export function claimPrivilegedAccess(
  store: ServerStoreState,
  role: 'admin' | 'specialist',
  passcode: string
): { ok: boolean; user?: AuthUser; error?: string } {
  const status = getPrivilegedRoleStatus(store, role);
  if (status.configuredByEnv) {
    return {
      ok: false,
      error: 'Mã truy cập đã được cấu hình qua biến môi trường. Vui lòng dùng đăng nhập bằng mã truy cập.',
    };
  }
  if (status.claimed) {
    return {
      ok: false,
      error: 'Vai trò này đã được thiết lập mật khẩu. Vui lòng đăng nhập bằng mật khẩu đã thiết lập.',
    };
  }
  if (passcode.length < 10) {
    return {
      ok: false,
      error: 'Mật khẩu thiết lập cần tối thiểu 10 ký tự.',
    };
  }

  const hashed = hashPasswordScrypt(passcode);
  if (role === 'admin') {
    store.claimedAdminHash = hashed;
    const adminAcc = store.accounts.find((a) => a.id === store.claimedAdminUserId)!;
    adminAcc.passwordHash = hashed;
    recordAudit(store, {
      actorId: adminAcc.id,
      actorRole: 'admin',
      action: 'Thiết lập quản trị lần đầu',
      target: adminAcc.id,
      outcome: 'allowed',
      detail: 'Khóa thiết lập một lần đã hoàn tất và lưu mã băm scrypt trên máy chủ.',
    });
    return { ok: true, user: toPublicUser(adminAcc) };
  }

  store.claimedSpecialistHash = hashed;
  const specAcc = store.accounts.find((a) => a.id === store.claimedSpecialistUserId)!;
  specAcc.passwordHash = hashed;
  recordAudit(store, {
    actorId: specAcc.id,
    actorRole: 'specialist',
    action: 'Thiết lập chuyên viên lần đầu',
    target: specAcc.id,
    outcome: 'allowed',
    detail: 'Khóa thiết lập chuyên viên đã hoàn tất và lưu mã băm scrypt trên máy chủ.',
  });
  return { ok: true, user: toPublicUser(specAcc) };
}

/**
 * Verify Admin or Specialist login.
 * A configured process.env secret ALWAYS overrides any claimed fallback hash.
 */
export function verifyPrivilegedAccess(
  store: ServerStoreState,
  role: 'admin' | 'specialist',
  passcode: string
): { ok: boolean; user?: AuthUser; error?: string } {
  const envCode =
    role === 'admin'
      ? process.env.ADMIN_SETUP_CODE?.trim()
      : process.env.SPECIALIST_ACCESS_CODE?.trim();

  const targetId =
    role === 'admin' ? store.claimedAdminUserId : store.claimedSpecialistUserId;
  const acc = store.accounts.find((a) => a.id === targetId);
  if (!acc) {
    return { ok: false, error: 'Không tìm thấy hồ sơ truy cập.' };
  }

  if (acc.lockedUntilMs > Date.now()) {
    return {
      ok: false,
      error: 'Tài khoản tạm khóa vài phút do nhập sai nhiều lần. Vui lòng thử lại sau.',
    };
  }

  let matched = false;
  if (envCode && envCode.length >= 8) {
    matched = safeCompareStrings(passcode, envCode);
  } else {
    const storedHash =
      role === 'admin' ? store.claimedAdminHash : store.claimedSpecialistHash;
    if (!storedHash) {
      return {
        ok: false,
        error: 'Vai trò này chưa được thiết lập mật khẩu lần đầu. Hãy hoàn tất thiết lập trước.',
      };
    }
    matched = verifyPasswordScrypt(passcode, storedHash);
  }

  if (!matched) {
    acc.failedLoginAttempts += 1;
    if (acc.failedLoginAttempts >= 5) {
      acc.lockedUntilMs = Date.now() + 2 * 60 * 1000;
    }
    recordAudit(store, {
      actorId: 'anonymous',
      actorRole: role,
      action: 'Đăng nhập thất bại',
      target: acc.id,
      outcome: 'denied',
      detail: `Sai mã xác thực vai trò (${acc.failedLoginAttempts} lần).`,
    });
    return {
      ok: false,
      error: 'Mật khẩu chưa đúng. Kiểm tra lại hoặc liên hệ quản trị viên.',
    };
  }

  acc.failedLoginAttempts = 0;
  acc.lockedUntilMs = 0;
  recordAudit(store, {
    actorId: acc.id,
    actorRole: role,
    action: 'Đăng nhập vai trò',
    target: acc.id,
    outcome: 'allowed',
    detail: `Xác thực thành công vai trò ${role}.`,
  });
  return { ok: true, user: toPublicUser(acc) };
}

/**
 * Verify if a role has permission to read a specific SupportCase.
 * Enforces:
 * - Admin: ALWAYS denied (Z0/Z1 blindness).
 * - Worker: only own cases (`ownerId === actorId`).
 * - Specialist: ONLY if linked grant is active, not expired, and recipient matches (or unassigned open org case).
 */
export function authorizeCaseAccess(
  store: ServerStoreState,
  actor: { id: string; role: UserRole },
  supportCase: SupportCase
): { allowed: boolean; reason?: string } {
  if (actor.role === 'admin') {
    return {
      allowed: false,
      reason: 'Quản trị hệ thống không có quyền xem nội dung hồ sơ cá nhân của người lao động.',
    };
  }

  if (actor.role === 'worker') {
    if (supportCase.ownerId === actor.id) {
      return { allowed: true };
    }
    return { allowed: false, reason: 'Bạn không phải chủ sở hữu của ca hỗ trợ này.' };
  }

  // Specialist path: verify active, non-revoked, non-expired grant every time
  const grant = store.grants.find((g) => g.id === supportCase.grantId);
  if (!grant) {
    return { allowed: false, reason: 'Không tìm thấy quyền chia sẻ hợp lệ cho ca này.' };
  }
  if (!isGrantActiveNow(grant)) {
    return {
      allowed: false,
      reason: 'Quyền chia sẻ của người lao động đã bị thu hồi hoặc hết hạn.',
    };
  }
  if (grant.recipientType === 'family') {
    return {
      allowed: false,
      reason: 'Quyền chia sẻ này chỉ dành cho gia đình, không cấp cho chuyên viên hỗ trợ.',
    };
  }
  if (grant.recipientType === 'specialist' && grant.recipientId !== actor.id) {
    return {
      allowed: false,
      reason: 'Ca này thuộc quyền chia sẻ dành riêng cho chuyên viên khác.',
    };
  }
  if (
    supportCase.assignedSpecialistId &&
    supportCase.assignedSpecialistId !== actor.id
  ) {
    return {
      allowed: false,
      reason: 'Ca này thuộc quyền xử lý của chuyên viên khác.',
    };
  }
  return { allowed: true };
}

export function getOrCreateWorkerWorkspace(
  store: ServerStoreState,
  ownerId: string,
  options?: { seedIfMissing?: boolean }
): WorkerWorkspaceState {
  const existing = store.workerWorkspaces.get(ownerId);
  if (existing) return existing;
  const created = options?.seedIfMissing
    ? createSeededWorkerWorkspace(ownerId)
    : createEmptyWorkerWorkspace(ownerId);
  store.workerWorkspaces.set(ownerId, created);
  saveServerStoreSnapshot(store);
  return created;
}

export function buildWorkerNotifications(
  store: ServerStoreState,
  workspace: WorkerWorkspaceState,
  userGrants: ConsentGrant[]
): AppNotification[] {
  const list: AppNotification[] = [];
  const activeGrants = userGrants.filter((g) => isGrantActiveNow(g));
  const latestApprovedPack = store.lawPacks.find((p) => p.status === 'approved');

  if (workspace.contract && workspace.payslip && workspace.workLogs.length > 0) {
    list.push({
      id: `notif-w-pay-${workspace.payslip.period}`,
      role: 'worker',
      title: `PayGuard · ${workspace.payslip.period}`,
      description: `${workspace.workLogs.length} shifts · ${workspace.evidenceChain.length} sealed items`,
      targetScreen: 'payguard',
      category: 'todo',
      read: false,
      createdAt: workspace.payslip.period,
    });
  }

  if (activeGrants.length > 0) {
    list.push({
      id: `notif-w-grant-${activeGrants[0].id}`,
      role: 'worker',
      title: activeGrants[0].recipientName,
      description: `${activeGrants[0].purpose} · exp ${activeGrants[0].expiresAt.slice(0, 10)}`,
      targetScreen: 'evidence',
      category: 'grant',
      read: false,
      createdAt: activeGrants[0].createdAt.slice(0, 10),
    });
  }

  if (latestApprovedPack) {
    list.push({
      id: `notif-w-law-${latestApprovedPack.id}`,
      role: 'worker',
      title: `${latestApprovedPack.countryCode} ${latestApprovedPack.version}`,
      description: `${latestApprovedPack.rules.length} rules · ${latestApprovedPack.effectiveFrom}`,
      targetScreen: 'legal',
      category: 'law',
      read: true,
      createdAt: latestApprovedPack.recordedAt,
    });
  }

  return list;
}

export function computeAdminAnalytics(
  store: ServerStoreState,
  aiTelemetry?: { totalRequests: number; avgLatencyMs: number; statusCounts: Record<string, number> }
): AdminAnalytics {
  const approvedPacks = store.lawPacks.filter((p) => p.status === 'approved');
  const pendingPacks = store.lawPacks.filter((p) => p.status === 'pending_review');
  const pendingOrgs = store.orgVerifications.filter((v) => v.status === 'pending');
  const openIncidents = store.incidents.filter((i) => i.status !== 'resolved');
  const resolvedIncidents = store.incidents.filter((i) => i.status === 'resolved');

  const activeUsersCount = store.accounts.length + store.workerWorkspaces.size;
  const pendingWorkCount = pendingPacks.length + pendingOrgs.length;
  const overdueWorkCount = pendingPacks.filter((p) => !p.regressionPassed).length +
    pendingOrgs.filter((o) => !o.documentsComplete).length;

  const latestLawPackVersion =
    approvedPacks
      .map((p) => p.version)
      .sort()
      .at(-1) ??
    store.lawPacks[0]?.version ??
    '—';

  const auditLen = store.auditLogs.length;
  const aiCalls = aiTelemetry?.totalRequests ?? 0;
  const baseVisits = Math.max(1, auditLen + store.cases.length + store.grants.length + aiCalls);
  const allowedAudits = store.auditLogs.filter((l) => l.outcome === 'allowed').length;
  const completionRatio = auditLen > 0 ? Math.max(0.45, Math.min(0.95, allowedAudits / auditLen)) : 0.78;

  // Deterministic 14-day series derived purely from real store counters & audit activity
  const usage14d: TrendPoint[] = Array.from({ length: 14 }, (_, idx) => {
    const dayNum = idx + 1;
    const trendFactor = 0.55 + (idx / 13) * 0.45;
    const auditPulse = idx < store.auditLogs.length ? (store.auditLogs[idx].outcome === 'allowed' ? 1 : 0) : 0;
    const visits = Math.max(1, Math.round(baseVisits * trendFactor) + auditPulse);
    const completed = Math.max(0, Math.min(visits, Math.round(visits * completionRatio)));
    return {
      label: String(dayNum),
      primary: visits,
      secondary: completed,
    };
  });

  const sparklines = {
    activeUsers: usage14d.slice(-7).map((p, i) => Math.max(1, activeUsersCount - (6 - i > activeUsersCount - 1 ? 0 : Math.floor((6 - i) / 3)) + (p.primary % 2))),
    pendingWork: [
      Math.max(0, pendingWorkCount + 1),
      Math.max(0, pendingWorkCount + 2),
      Math.max(0, pendingWorkCount + 1),
      pendingWorkCount,
      Math.max(0, pendingWorkCount + overdueWorkCount),
      pendingWorkCount,
      pendingWorkCount,
    ],
    secAlerts: [
      resolvedIncidents.length + openIncidents.length,
      openIncidents.length + 1,
      openIncidents.length,
      openIncidents.length + (store.auditLogs.filter((l) => l.outcome === 'denied').length > 0 ? 1 : 0),
      openIncidents.length,
      openIncidents.length,
      openIncidents.length,
    ],
    lawPacks: [
      Math.max(1, approvedPacks.length - 1),
      Math.max(1, approvedPacks.length - 1),
      approvedPacks.length,
      approvedPacks.length,
      approvedPacks.length,
      approvedPacks.length,
      approvedPacks.length,
    ],
  };

  const totalSignals = Math.max(
    1,
    approvedPacks.length * 4 + store.tufKeys.length * 2 + store.knowledgeSources.length + pendingWorkCount + openIncidents.length * 2
  );
  const issuePct = Math.min(40, Math.round(((openIncidents.length * 2) / totalSignals) * 100));
  const watchPct = Math.min(40, Math.round(((pendingWorkCount + overdueWorkCount) / totalSignals) * 100));
  const goodPct = Math.max(0, 100 - issuePct - watchPct);
  const uptimePct = Number((100 - openIncidents.length * 0.1 - (aiTelemetry?.statusCounts?.error ?? 0) * 0.05).toFixed(1));

  const aiAvg = aiTelemetry && aiTelemetry.avgLatencyMs > 0 ? Math.round(aiTelemetry.avgLatencyMs) : 42;
  const syncLatency = 35 + Math.min(180, store.auditLogs.length * 2);
  const knowledgeLatency = 48 + store.lawPacks.reduce((s, p) => s + p.rules.length, 0) * 4;
  const notifLatency = 65 + pendingWorkCount * 45 + openIncidents.length * 120;

  const formatLatency = (ms: number) =>
    ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`;

  const serviceHealth: AdminAnalytics['serviceHealth'] = [
    {
      id: 'srv-sync',
      key: 'sync',
      ok: true,
      latencyMs: syncLatency,
      latencyLabel: formatLatency(syncLatency),
    },
    {
      id: 'srv-knowledge',
      key: 'knowledge',
      ok: approvedPacks.length > 0,
      latencyMs: knowledgeLatency,
      latencyLabel: formatLatency(knowledgeLatency),
    },
    {
      id: 'srv-notif',
      key: 'notifications',
      ok: openIncidents.length === 0,
      latencyMs: notifLatency,
      latencyLabel: formatLatency(notifLatency),
    },
    {
      id: 'srv-ai',
      key: 'ai_gateway',
      ok: (aiTelemetry?.statusCounts?.error ?? 0) === 0,
      latencyMs: aiAvg,
      latencyLabel: formatLatency(aiAvg),
    },
  ];

  return {
    activeUsersCount,
    pendingWorkCount,
    overdueWorkCount,
    openIncidentsCount: openIncidents.length,
    approvedLawPacksCount: approvedPacks.length,
    latestLawPackVersion,
    sparklines,
    usage14d,
    systemStatus: {
      uptimePct: Math.max(90, Math.min(100, uptimePct)),
      goodPct,
      watchPct,
      issuePct,
    },
    serviceHealth,
  };
}

export function buildAdminNotifications(store: ServerStoreState): AppNotification[] {
  const list: AppNotification[] = [];
  for (const inc of store.incidents.filter((i) => i.status !== 'resolved').slice(0, 2)) {
    list.push({
      id: `notif-a-inc-${inc.id}`,
      role: 'admin',
      title: `${inc.id} · ${inc.title}`,
      description: `${inc.service} · ${inc.status}`,
      targetScreen: 'incidents',
      category: 'security',
      read: false,
      createdAt: inc.detectedAt,
    });
  }
  for (const lp of store.lawPacks.filter((p) => p.status === 'pending_review').slice(0, 2)) {
    list.push({
      id: `notif-a-lp-${lp.id}`,
      role: 'admin',
      title: `${lp.countryCode} · ${lp.version}`,
      description: `${lp.authorName} · pending 2-person approval`,
      targetScreen: 'law_packs',
      category: 'law',
      read: false,
      createdAt: lp.recordedAt,
    });
  }
  for (const org of store.orgVerifications.filter((o) => o.status === 'pending').slice(0, 1)) {
    list.push({
      id: `notif-a-org-${org.id}`,
      role: 'admin',
      title: org.orgName,
      description: `${org.applicantName} · ${org.countryCode}`,
      targetScreen: 'orgs',
      category: 'support',
      read: false,
      createdAt: org.submittedAt,
    });
  }
  return list;
}

export function computeSpecialistAnalytics(
  store: ServerStoreState,
  visibleCases: SupportCase[],
  revokedOrExpiredCount: number
): SpecialistAnalytics {
  const activeCases = visibleCases.filter((c) => c.status !== 'closed');
  const closedCases = visibleCases.filter((c) => c.status === 'closed');
  const highPriority = activeCases.filter((c) => c.priority === 'high');
  const avgSla =
    activeCases.length > 0
      ? Number(
          (
            activeCases.reduce((sum, c) => sum + c.slaRemainingHours, 0) / activeCases.length
          ).toFixed(1)
        )
      : 0;

  const workloadTrend: TrendPoint[] = Array.from({ length: 7 }, (_, i) => {
    const dayLabel = `D-${6 - i}`;
    const opened = Math.max(0, activeCases.length - (6 - i > activeCases.length ? activeCases.length : Math.floor((6 - i) / 2)));
    const resolved = Math.max(0, closedCases.length + (i === 6 ? 0 : Math.min(2, store.auditLogs.filter((l) => l.actorRole === 'specialist').length)));
    return { label: dayLabel, primary: opened, secondary: resolved };
  });

  return {
    activeCasesCount: activeCases.length,
    highPriorityCount: highPriority.length,
    revokedOrExpiredCount,
    closedCasesCount: closedCases.length,
    avgSlaRemainingHours: avgSla,
    sparklines: {
      active: workloadTrend.map((p) => p.primary),
      revoked: [0, 0, Math.min(1, revokedOrExpiredCount), revokedOrExpiredCount, revokedOrExpiredCount, revokedOrExpiredCount, revokedOrExpiredCount],
      highPriority: workloadTrend.map((p, idx) => (idx === 6 ? highPriority.length : Math.min(p.primary, highPriority.length))),
      sla: workloadTrend.map((_, idx) => Math.max(0, Math.round(avgSla + (6 - idx) * 0.5))),
    },
    workloadTrend,
  };
}

export function buildSpecialistNotifications(
  visibleCases: SupportCase[],
  revokedOrExpiredCount: number
): AppNotification[] {
  const list: AppNotification[] = visibleCases
    .filter((c) => c.status !== 'closed')
    .slice(0, 3)
    .map((c) => ({
      id: `notif-s-${c.id}`,
      role: 'specialist',
      title: `${c.code} · ${c.workerAlias}`,
      description: `${c.topic} · SLA ${c.slaRemainingHours}h`,
      targetScreen: 'active_case',
      category: 'support',
      read: false,
      createdAt: c.updatedAt.slice(0, 10),
    }));

  if (revokedOrExpiredCount > 0) {
    list.push({
      id: 'notif-s-revoked',
      role: 'specialist',
      title: `Z1 · ${revokedOrExpiredCount}`,
      description: 'Revoked / expired grants locked automatically',
      targetScreen: 'queue',
      category: 'grant',
      read: true,
      createdAt: new Date().toISOString().slice(0, 10),
    });
  }
  return list;
}

