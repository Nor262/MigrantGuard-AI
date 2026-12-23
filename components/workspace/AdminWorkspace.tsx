'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  BookOpenCheck,
  FlaskConical,
  KeyRound,
  Lock,
  PhoneCall,
  Plus,
  Radio,
  ScrollText,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';
import { StatusLabel } from '@/components/ui/StatusBadge';
import { AppShell, type NavGroupDef } from '@/components/workspace/AppShell';
import { diffLawPacksSynthetic } from '@/lib/legal';
import { INITIAL_NOTIFICATIONS } from '@/lib/seed-data';
import type {
  AppNotification,
  AuditLogEntry,
  AuthUser,
  LawPack,
  OrgVerificationRequest,
  SecurityIncident,
  SupportedLang,
  VerifiedChannel,
} from '@/lib/types';

interface AdminDataPayload {
  overview: {
    approvedLawPacks: number;
    pendingLawPacks: number;
    pendingVerifications: number;
    openIncidents: number;
    activeGrantsCount: number;
    totalCasesMetadataOnly: number;
  };
  lawPacks: LawPack[];
  orgVerifications: OrgVerificationRequest[];
  incidents: SecurityIncident[];
  verifiedChannels: VerifiedChannel[];
  radarPolicy: { minK: number; maxEpsilon: number; modeBEnabled: boolean };
  consentPolicy: {
    defaultExpiryDays: number;
    maxExpiryDays: number;
    requireExplicitPreview: boolean;
    allowInstantRevoke: boolean;
  };
  tufKeys: {
    id: string;
    role: string;
    threshold: string;
    fingerprint: string;
    expiresAt: string;
    status: string;
  }[];
  auditLogs: AuditLogEntry[];
}

interface AdminWorkspaceProps {
  user: AuthUser;
  authToken: string;
  lang: SupportedLang;
  onLangChange: (lang: SupportedLang) => void;
  onOpenMobilePreview: () => void;
  onSwitchWorkspace: () => void;
  onLogout: () => void;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

export function AdminWorkspace({
  user,
  authToken,
  lang,
  onLangChange,
  onOpenMobilePreview,
  onSwitchWorkspace,
  onLogout,
  onNotify,
}: AdminWorkspaceProps) {
  const { t, countryLabel } = useI18n();
  const [activeScreen, setActiveScreen] = useState('overview');
  const [data, setData] = useState<AdminDataPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    INITIAL_NOTIFICATIONS.filter((n) => n.role === 'admin')
  );

  const navGroups: NavGroupDef[] = useMemo(
    () => [
      {
        id: 'sys',
        title: t('aGroupSys'),
        items: [
          { id: 'overview', label: t('aNavOverview'), icon: Activity },
          { id: 'incidents', label: t('aNavIncidents'), icon: ShieldAlert },
          { id: 'audit', label: t('aNavAudit'), icon: ScrollText },
        ],
      },
      {
        id: 'knowledge',
        title: t('aGroupKnowledge'),
        items: [
          { id: 'law_packs', label: t('aNavLawPacks'), icon: BookOpenCheck },
          { id: 'impact_lab', label: t('aNavImpactLab'), icon: FlaskConical },
          { id: 'radar_policy', label: t('aNavRadarPolicy'), icon: Radio },
        ],
      },
      {
        id: 'governance',
        title: t('aGroupGov'),
        items: [
          { id: 'orgs', label: t('aNavOrgs'), icon: UserCheck },
          { id: 'directory', label: t('aNavDirectory'), icon: PhoneCall },
          { id: 'tuf_keys', label: t('aNavTufKeys'), icon: KeyRound },
        ],
      },
    ],
    [t]
  );

  // Policy inputs
  const [minKInput, setMinKInput] = useState('20');
  const [maxEpsInput, setMaxEpsInput] = useState('4.0');

  // New draft form
  const [draftCode, setDraftCode] = useState('DE');
  const [draftName, setDraftName] = useState('Germany');
  const [draftVersion, setDraftVersion] = useState('2027.01-draft');

  // New verified channel form
  const [chName, setChName] = useState('');
  const [chPhone, setChPhone] = useState('');
  const [chCountry, setChCountry] = useState('TW');

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin', {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      const json = await res.json();
      if (!res.ok) {
        onNotify(json.error ?? t('errServerOffline'), 'danger');
        return;
      }
      setData(json as AdminDataPayload);
      setMinKInput(String(json.radarPolicy.minK));
      setMaxEpsInput(String(json.radarPolicy.maxEpsilon));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch('/api/admin', {
      headers: { Authorization: `Bearer ${authToken}` },
    })
      .then(async (res) => ({ ok: res.ok, json: await res.json() }))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok) {
          onNotify(json.error ?? t('errServerOffline'), 'danger');
          return;
        }
        setData(json as AdminDataPayload);
        setMinKInput(String(json.radarPolicy.minK));
        setMaxEpsInput(String(json.radarPolicy.maxEpsilon));
      })
      .catch(() => {
        if (active) onNotify(t('errServerOffline'), 'danger');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authToken]);

  const mutateAdmin = async (payload: Record<string, unknown>, okMessage: string) => {
    const res = await fetch('/api/admin', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!res.ok) {
      onNotify(json.error ?? t('statusDenied'), 'danger');
      await fetchAdminData();
      return;
    }
    onNotify(okMessage, 'ok');
    await fetchAdminData();
  };

  const impactRows = useMemo(() => {
    if (!data) return [];
    const oldPack = data.lawPacks.find((p) => p.id === 'lp-tw-2026-11');
    const newPack = data.lawPacks.find((p) => p.id === 'lp-tw-2026-12-rc1');
    if (!oldPack || !newPack) return [];
    return diffLawPacksSynthetic(oldPack, newPack);
  }, [data]);

  return (
    <AppShell
      user={user}
      isLocalOnly={false}
      lang={lang}
      onLangChange={onLangChange}
      navGroups={navGroups}
      activeScreen={activeScreen}
      onSelectScreen={setActiveScreen}
      notifications={notifications}
      onMarkNotificationRead={(id) =>
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)))
      }
      onOpenMobilePreview={onOpenMobilePreview}
      onSwitchWorkspace={onSwitchWorkspace}
      onLogout={onLogout}
    >
      {/* Mandatory Admin Blindness Banner */}
      <div className="mb-6 rounded-2xl bg-[#EFF4FE] border border-[#99BEE0] px-5 py-3.5 text-xs text-[#2B3656] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="flex items-start sm:items-center gap-2 font-medium">
          <Lock size={15} className="text-[#5B84BF] shrink-0 mt-0.5 sm:mt-0" />
          <span>{t('aBlindnessBanner')}</span>
        </span>
        <button
          type="button"
          data-testid="admin-test-403-btn"
          onClick={async () => {
            const res = await fetch('/api/cases', {
              headers: { Authorization: `Bearer ${authToken}` },
            });
            const j = await res.json();
            onNotify(
              `HTTP ${res.status} — ${j.error ?? t('statusDenied')}`,
              res.status === 403 ? 'ok' : 'danger'
            );
            fetchAdminData();
          }}
          className="px-3 py-1.5 rounded-xl bg-white border border-[#D5DDEE] text-[11px] font-semibold text-[#2B3656] whitespace-nowrap shrink-0 hover:bg-[#F3F6FC] transition"
        >
          {t('aTest403Btn')}
        </button>
      </div>

      {loading || !data ? (
        <div className="bg-white rounded-3xl border border-[#E2E8F4] p-8 text-sm text-[#6B7794]">
          {t('aLoading')}
        </div>
      ) : (
        <>
          {/* === OVERVIEW === */}
          {activeScreen === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="rounded-3xl mg-kpi-hero mg-guilloche text-white p-5 shadow-md space-y-1">
                  <p className="text-xs text-[#99BEE0]">{t('aKpiApproved')}</p>
                  <p className="font-display text-3xl font-extrabold tabular-nums">
                    {data.overview.approvedLawPacks}
                  </p>
                </div>
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-1">
                  <p className="text-xs text-[#6B7794]">{t('aKpiPendingPacks')}</p>
                  <p className="font-display text-3xl font-extrabold text-[#9A6A12] tabular-nums">
                    {data.overview.pendingLawPacks}
                  </p>
                </div>
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-1">
                  <p className="text-xs text-[#6B7794]">{t('aKpiPendingOrgs')}</p>
                  <p className="font-display text-3xl font-extrabold text-[#2B3656] tabular-nums">
                    {data.overview.pendingVerifications}
                  </p>
                </div>
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow space-y-1">
                  <p className="text-xs text-[#6B7794]">{t('aKpiIncidents')}</p>
                  <p className="font-display text-3xl font-extrabold text-[#9B2C3F] tabular-nums">
                    {data.overview.openIncidents}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                  <h2 className="font-display text-lg font-bold">{t('aZoneHealthTitle')}</h2>
                  {[
                    [t('zone0Sub') + ' (Z0)', t('zone0Desc')],
                    [t('zone1Sub') + ' (Z1)', `${data.consentPolicy.defaultExpiryDays}d · ${data.overview.activeGrantsCount}`],
                    [t('zone2Sub') + ' (Z2)', `${data.overview.totalCasesMetadataOnly} · ${t('zone2Title')}`],
                    [t('zone3Sub') + ' (Z3)', `${data.overview.approvedLawPacks} · TUF 2/3`],
                  ].map(([title, desc]) => (
                    <div
                      key={title}
                      className="p-3.5 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#2B3656]">{title}</p>
                        <p className="text-xs text-[#6B7794] truncate">{desc}</p>
                      </div>
                      <StatusLabel tone="ok" label={t('statusStable')} />
                    </div>
                  ))}
                </div>

                <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                  <h2 className="font-display text-lg font-bold">{t('aAiQualityTitle')}</h2>
                  <p className="text-xs text-[#6B7794]">{t('aAiQualityDesc')}</p>
                  <div className="grid grid-cols-2 gap-3 pt-2 tabular-nums">
                    <div className="p-4 rounded-2xl bg-[#DDF3EA] text-[#25775C]">
                      <p className="text-xs font-semibold">{t('aAiMetric1')}</p>
                      <p className="font-display text-2xl font-extrabold mt-1">100%</p>
                    </div>
                    <div className="p-4 rounded-2xl bg-[#EFF4FE] text-[#2B3656]">
                      <p className="text-xs font-semibold">{t('aAiMetric2')}</p>
                      <p className="font-display text-2xl font-extrabold mt-1">100%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* === LAW PACKS 2-PERSON GOVERNANCE === */}
          {activeScreen === 'law_packs' && (
            <div className="space-y-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mutateAdmin(
                    {
                      action: 'create-law-pack-draft',
                      countryCode: draftCode,
                      countryName: draftName,
                      version: draftVersion,
                    },
                    `${t('aDraftBtn')} · ${draftCode} ${draftVersion}`
                  );
                }}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3"
              >
                <h2 className="font-display text-lg font-bold">{t('aDraftTitle')}</h2>
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <input
                    type="text"
                    aria-label="Country code"
                    value={draftCode}
                    onChange={(e) => setDraftCode(e.target.value)}
                    placeholder="DE, JP..."
                    className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                  <input
                    type="text"
                    aria-label={t('authCountryLabel')}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder={t('authCountryLabel')}
                    className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                  />
                  <input
                    type="text"
                    aria-label={t('covVersionPrefix')}
                    value={draftVersion}
                    onChange={(e) => setDraftVersion(e.target.value)}
                    placeholder="2027.01-draft"
                    className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                  <button
                    type="submit"
                    className="h-11 px-4 rounded-xl bg-[#2B3656] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-95 transition"
                  >
                    <Plus size={14} />
                    <span>{t('aDraftBtn')}</span>
                  </button>
                </div>
              </form>

              <div className="space-y-3">
                {data.lawPacks.map((pack) => (
                  <div
                    key={pack.id}
                    className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-display text-base font-bold text-[#2B3656]">
                          {countryLabel(pack.countryCode)} ({pack.countryCode}) · {pack.version}
                        </h3>
                        <StatusLabel
                          tone={
                            pack.status === 'approved'
                              ? 'ok'
                              : pack.status === 'pending_review'
                              ? 'warn'
                              : 'neutral'
                          }
                          label={
                            pack.status === 'approved'
                              ? t('statusPublished2of2')
                              : pack.status === 'pending_review'
                              ? t('statusPendingReview')
                              : t('statusUnsupported')
                          }
                        />
                      </div>
                      <p className="text-xs text-[#6B7794]">
                        {pack.authorName} · R1: {pack.reviewer1Name ?? '—'} · R2:{' '}
                        {pack.reviewer2Name ?? '—'} ·{' '}
                        {pack.regressionPassed ? t('statusPassed') : t('statusPendingReview')}
                      </p>
                      <p className="text-[11px] font-mono text-[#5B84BF] break-all">
                        TUF: {pack.tufSignature}
                      </p>
                    </div>

                    {pack.status !== 'approved' && pack.status !== 'unsupported' && (
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {!pack.regressionPassed && (
                          <button
                            type="button"
                            onClick={() =>
                              mutateAdmin(
                                { action: 'run-regression', packId: pack.id },
                                `${t('statusPassed')} · ${pack.countryCode} ${pack.version}`
                              )
                            }
                            className="px-3.5 py-2 rounded-xl border border-[#5B84BF] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] transition"
                          >
                            {t('aRunRegression')}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            mutateAdmin(
                              { action: 'approve-law-pack', packId: pack.id },
                              `${t('aApprovePack')} · ${pack.countryCode} ${pack.version}`
                            )
                          }
                          className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
                        >
                          {t('aApprovePack')}
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === LEGAL IMPACT LAB === */}
          {activeScreen === 'impact_lab' && (
            <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold">{t('aImpactTitle')}</h2>
                <p className="text-sm text-[#6B7794] mt-1">{t('aImpactDesc')}</p>
              </div>
              <div className="divide-y divide-[#E2E8F4]">
                {impactRows.map((row) => (
                  <div key={row.topic} className="py-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-sm text-[#2B3656]">{row.title}</span>
                      <StatusLabel
                        tone={
                          row.impact === 'favorable'
                            ? 'ok'
                            : row.impact === 'attention'
                            ? 'warn'
                            : 'neutral'
                        }
                        label={
                          row.impact === 'favorable'
                            ? t('wChangeFavorable')
                            : row.impact === 'attention'
                            ? t('statusNeedsCheck')
                            : t('wChangeUnchanged')
                        }
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                      <div className="p-3 rounded-xl bg-[#F8FAFE] border border-[#E2E8F4]">
                        {t('aImpactBefore')} {row.beforeValue}
                      </div>
                      <div className="p-3 rounded-xl bg-[#EFF4FE] border border-[#99BEE0]">
                        {t('aImpactAfter')} {row.afterValue}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === RADAR & CONSENT POLICIES === */}
          {activeScreen === 'radar_policy' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mutateAdmin(
                    {
                      action: 'update-radar-policy',
                      minK: Number(minKInput),
                      maxEpsilon: Number(maxEpsInput),
                    },
                    t('aRadarSaveBtn')
                  );
                }}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
              >
                <h2 className="font-display text-lg font-bold">{t('aRadarPolicyTitle')}</h2>
                <div className="space-y-1">
                  <label htmlFor="pol-k" className="text-xs font-semibold text-[#343F5C]">
                    {t('aRadarMinKLabel')}
                  </label>
                  <input
                    id="pol-k"
                    type="number"
                    value={minKInput}
                    onChange={(e) => setMinKInput(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="pol-eps" className="text-xs font-semibold text-[#343F5C]">
                    {t('aRadarMaxEpsLabel')}
                  </label>
                  <input
                    id="pol-eps"
                    type="number"
                    step="0.1"
                    value={maxEpsInput}
                    onChange={(e) => setMaxEpsInput(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                  />
                </div>
                <p className="text-xs text-[#6B7794]">{t('wRadarModeB')}</p>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
                >
                  {t('aRadarSaveBtn')}
                </button>
              </form>

              <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                <h2 className="font-display text-lg font-bold">{t('aConsentPolicyTitle')}</h2>
                <ul className="text-sm text-[#343F5C] space-y-2">
                  <li>· {t('wConsentDays')}: <strong>{data.consentPolicy.defaultExpiryDays}d</strong></li>
                  <li>· Max: <strong>{data.consentPolicy.maxExpiryDays}d</strong></li>
                  <li>· {t('wConsentPreviewTitle')}: <strong>{t('statusActive')}</strong></li>
                  <li>· {t('wVaultRevokeNow')}: <strong>{t('statusActive')}</strong></li>
                </ul>
              </div>
            </div>
          )}

          {/* === ORG & SPECIALIST VERIFICATION === */}
          {activeScreen === 'orgs' && (
            <div className="bg-white rounded-3xl border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
              {data.orgVerifications.map((ov) => (
                <div
                  key={ov.id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-[#2B3656]">
                        {ov.applicantName} · {ov.orgName}
                      </span>
                      <StatusLabel
                        tone={
                          ov.status === 'approved'
                            ? 'ok'
                            : ov.status === 'rejected'
                            ? 'danger'
                            : 'warn'
                        }
                        label={
                          ov.status === 'approved'
                            ? t('statusVerifiedOrg')
                            : ov.status === 'rejected'
                            ? t('statusRejected')
                            : t('statusPendingReview')
                        }
                      />
                    </div>
                    <p className="text-xs text-[#6B7794]">
                      {countryLabel(ov.countryCode)} · {ov.submittedAt} ·{' '}
                      {ov.documentsComplete ? t('statusPassed') : t('statusInsufficient')}
                    </p>
                  </div>
                  {ov.status === 'pending' && (
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          mutateAdmin(
                            { action: 'verify-org', orgId: ov.id, decision: 'approved' },
                            `${t('statusVerifiedOrg')} · ${ov.applicantName}`
                          )
                        }
                        className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                      >
                        {t('aApproveOrgBtn')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          mutateAdmin(
                            { action: 'verify-org', orgId: ov.id, decision: 'rejected' },
                            `${t('statusRejected')} · ${ov.applicantName}`
                          )
                        }
                        className="px-3.5 py-2 rounded-xl bg-[#FDECEF] text-[#9B2C3F] text-xs font-semibold"
                      >
                        {t('aRejectOrgBtn')}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* === SECURITY INCIDENTS === */}
          {activeScreen === 'incidents' && (
            <div className="space-y-4">
              {data.incidents.map((inc) => (
                <div
                  key={inc.id}
                  className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-[#9B2C3F]">{inc.id}</span>
                      <span>·</span>
                      <span className="text-[#6B7794]">
                        {inc.service} · {inc.detectedAt}
                      </span>
                      <StatusLabel
                        tone={
                          inc.status === 'resolved'
                            ? 'ok'
                            : inc.severity === 'high'
                            ? 'danger'
                            : 'warn'
                        }
                        label={
                          inc.status === 'resolved'
                            ? t('statusResolved')
                            : inc.status === 'investigating'
                            ? t('statusInvestigating')
                            : t('statusOpen')
                        }
                      />
                    </div>
                    <h3 className="font-display text-base font-bold">{inc.title}</h3>
                    <p className="text-xs text-[#46567F]">{inc.summary}</p>
                  </div>
                  {inc.status !== 'resolved' && (
                    <button
                      type="button"
                      onClick={() =>
                        mutateAdmin(
                          { action: 'update-incident', incidentId: inc.id, status: 'resolved' },
                          `${t('statusResolved')} · ${inc.id}`
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-[#2B3656] text-white text-xs font-semibold shrink-0"
                    >
                      {t('aResolveIncidentBtn')}
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* === VERIFIED SUPPORT DIRECTORY === */}
          {activeScreen === 'directory' && (
            <div className="space-y-5">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  mutateAdmin(
                    {
                      action: 'add-channel',
                      name: chName,
                      phone: chPhone,
                      countryCode: chCountry,
                      countryName: countryLabel(chCountry),
                    },
                    t('aAddChannelBtn')
                  );
                  setChName('');
                  setChPhone('');
                }}
                className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow flex flex-wrap gap-3"
              >
                <input
                  type="text"
                  aria-label={t('aNavDirectory')}
                  value={chName}
                  onChange={(e) => setChName(e.target.value)}
                  placeholder={t('aNavDirectory')}
                  className="flex-1 min-w-[200px] h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                />
                <input
                  type="text"
                  aria-label="Phone"
                  value={chPhone}
                  onChange={(e) => setChPhone(e.target.value)}
                  placeholder="1955 / +886..."
                  className="w-44 h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                />
                <select
                  aria-label={t('authCountryLabel')}
                  value={chCountry}
                  onChange={(e) => setChCountry(e.target.value)}
                  className="h-11 px-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                >
                  <option value="TW">{countryLabel('TW')}</option>
                  <option value="KR">{countryLabel('KR')}</option>
                </select>
                <button
                  type="submit"
                  className="h-11 px-5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
                >
                  {t('aAddChannelBtn')}
                </button>
              </form>

              <div className="bg-white rounded-3xl border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
                {data.verifiedChannels.map((ch) => (
                  <div key={ch.id} className="p-4 flex items-center justify-between gap-3 text-sm">
                    <div className="min-w-0">
                      <p className="font-bold text-[#2B3656]">{ch.name}</p>
                      <p className="text-xs text-[#6B7794]">
                        {countryLabel(ch.countryCode)} · {ch.hours} ·{' '}
                        {t('wChannelsVerified', { date: ch.verifiedAt })}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-[#5B84BF] shrink-0">{ch.phone}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* === TUF KEYS & RBAC MATRIX === */}
          {activeScreen === 'tuf_keys' && (
            <div className="space-y-6">
              <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow space-y-3">
                <h2 className="font-display text-lg font-bold">{t('aTufTitle')}</h2>
                {data.tufKeys.map((k) => (
                  <div
                    key={k.id}
                    className="p-4 rounded-2xl bg-[#F8FAFE] border border-[#E2E8F4] flex flex-wrap items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-sm text-[#2B3656] uppercase">{k.role}</p>
                      <p className="text-[#6B7794]">
                        {k.threshold} · {t('wFamilyExpires', { date: k.expiresAt })}
                      </p>
                    </div>
                    <span className="font-mono text-[#5B84BF] break-all">{k.fingerprint}</span>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-3xl border border-[#E2E8F4] p-6 mg-card-shadow overflow-x-auto">
                <h2 className="font-display text-lg font-bold mb-3">{t('aRbacTitle')}</h2>
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E8F4] text-[#6B7794]">
                      <th className="py-2.5 pr-4">{t('aAuditColTarget')}</th>
                      <th className="py-2.5 px-4">{t('authTabWorker')}</th>
                      <th className="py-2.5 px-4">{t('authRoleSpec')}</th>
                      <th className="py-2.5 px-4">{t('authRoleAdmin')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F4]">
                    {[
                      ['Z0 · Local Vault', t('statusAllowed'), t('statusDenied'), `${t('statusDenied')} (Z0)`],
                      ['Z1→Z2 · Consent Cases (14d)', t('statusAllowed'), t('statusActive'), `${t('statusDenied')} (403)`],
                      ['Z3 · Law Packs (2-person)', t('statusRead'), t('statusRead'), t('aApprovePack')],
                      ['Audit Log (Append-only)', t('wVaultLogTitle'), t('sNavActiveCase'), t('statusRead')],
                    ].map(([resName, w, s, a]) => (
                      <tr key={resName}>
                        <td className="py-3 pr-4 font-semibold text-[#2B3656]">{resName}</td>
                        <td className="py-3 px-4 text-[#25775C]">{w}</td>
                        <td className="py-3 px-4 text-[#46567F]">{s}</td>
                        <td className="py-3 px-4 text-[#9B2C3F]">{a}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* === IMMUTABLE AUDIT LOG === */}
          {activeScreen === 'audit' && (
            <div className="bg-white rounded-3xl border border-[#E2E8F4] mg-card-shadow overflow-x-auto">
              <div className="p-5 border-b border-[#E2E8F4]">
                <h2 className="font-display text-lg font-bold">{t('aAuditTitle')}</h2>
                <p className="text-xs text-[#6B7794] mt-0.5">{t('aAuditDesc')}</p>
              </div>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E8F4] text-[#6B7794]">
                    <th className="py-3 px-5">{t('aAuditColTime')}</th>
                    <th className="py-3 px-4">{t('aAuditColAction')}</th>
                    <th className="py-3 px-4">{t('aAuditColTarget')}</th>
                    <th className="py-3 px-4">{t('aAuditColOutcome')}</th>
                    <th className="py-3 px-5">{t('aAuditColDetail')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F4]">
                  {data.auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-[#F8FAFE]">
                      <td className="py-3 px-5 font-mono text-[#6B7794] whitespace-nowrap">
                        {log.timestamp}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#2B3656]">{log.action}</td>
                      <td className="py-3 px-4 font-mono text-[#5B84BF]">{log.target}</td>
                      <td className="py-3 px-4">
                        <StatusLabel
                          tone={
                            log.outcome === 'allowed'
                              ? 'ok'
                              : log.outcome === 'denied'
                              ? 'danger'
                              : 'info'
                          }
                          label={
                            log.outcome === 'allowed'
                              ? t('statusAllowed')
                              : log.outcome === 'denied'
                              ? t('statusDenied')
                              : t('statusRecorded')
                          }
                        />
                      </td>
                      <td className="py-3 px-5 text-[#46567F]">{log.detail}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </AppShell>
  );
}
