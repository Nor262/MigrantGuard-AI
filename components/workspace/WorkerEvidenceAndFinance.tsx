'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Coins,
  Copy,
  FileCheck2,
  Globe,
  HeartHandshake,
  Lock,
  PhoneCall,
  Plus,
  Radio,
  Send,
  Settings,
  Share2,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { useI18n } from '@/components/i18n/I18nProvider';
import {
  HorizontalComparisonChart,
  WageRadarDistributionChart,
} from '@/components/ui/Charts';
import { Modal } from '@/components/ui/Modal';
import { StatusLabel } from '@/components/ui/StatusBadge';
import {
  buildSelectiveDisclosurePack,
  verifyEvidenceChain,
} from '@/lib/evidence';
import { applyLocalDpNoise } from '@/lib/radar';
import { formatMoneyMinor } from '@/lib/reconcile';
import type {
  AuthUser,
  ConsentGrant,
  CostLedgerItem,
  EvidenceItem,
  LoanItem,
  RadarCell,
  ReconcileResult,
  SalaryOffer,
  SupportCase,
  VerifiedChannel,
} from '@/lib/types';

interface WorkerEvidenceAndFinanceProps {
  activeScreen:
    | 'evidence'
    | 'salary_twin'
    | 'costs'
    | 'loans'
    | 'radar'
    | 'my_cases'
    | 'channels'
    | 'settings';
  user: AuthUser;
  authToken: string | null;
  evidenceChain: EvidenceItem[];
  onSealEvidence: (input: {
    title: string;
    category: EvidenceItem['category'];
    summary: string;
    payload: string;
  }) => Promise<unknown>;
  onTombstoneEvidence: (evidenceId: string) => Promise<unknown>;
  grants: ConsentGrant[];
  onGrantsChanged: (next: ConsentGrant[]) => void;
  supportCases: SupportCase[];
  onCasesChanged: (next: SupportCase[]) => void;
  offers: SalaryOffer[];
  costLedger: CostLedgerItem[];
  onAddCostItem: (input: {
    label: string;
    amountMinor: number;
    hasReceipt: boolean;
  }) => Promise<unknown>;
  loans: LoanItem[];
  channels: VerifiedChannel[];
  reconcileResult: ReconcileResult | null;
  onNotify: (text: string, tone?: 'ok' | 'warn' | 'danger' | 'info') => void;
}

export function WorkerEvidenceAndFinance({
  activeScreen,
  user,
  authToken,
  evidenceChain,
  onSealEvidence,
  onTombstoneEvidence,
  grants,
  onGrantsChanged,
  supportCases,
  onCasesChanged,
  offers,
  costLedger,
  onAddCostItem,
  loans,
  channels,
  reconcileResult,
  onNotify,
}: WorkerEvidenceAndFinanceProps) {
  const { t, lang, setLang, languages, countryLabel } = useI18n();

  // Evidence modal states
  const [addEvOpen, setAddEvOpen] = useState(false);
  const [evTitle, setEvTitle] = useState('');
  const [evCategory, setEvCategory] = useState<EvidenceItem['category']>('payslip');
  const [evSummary, setEvSummary] = useState('');
  const [evPayload, setEvPayload] = useState('');
  const [tombstoneTarget, setTombstoneTarget] = useState<EvidenceItem | null>(null);

  // Z1 Consent Gateway Modal
  const [consentOpen, setConsentOpen] = useState(false);
  const [consentRecipientType, setConsentRecipientType] = useState<'specialist' | 'family'>(
    'specialist'
  );
  const [consentPurpose, setConsentPurpose] = useState(
    'Payroll & housing deduction review · 2026-11'
  );
  const [consentDays, setConsentDays] = useState(14);
  const [consentConfirmed, setConsentConfirmed] = useState(false);
  const [redactIdentity, setRedactIdentity] = useState(true);
  const [redactEmployer, setRedactEmployer] = useState(true);
  const [includePayrollDiff, setIncludePayrollDiff] = useState(true);
  const [includeEvidenceHashes, setIncludeEvidenceHashes] = useState(true);
  const [consentBusy, setConsentBusy] = useState(false);

  // Cost ledger add form
  const [costLabel, setCostLabel] = useState('');
  const [costAmount, setCostAmount] = useState('');
  const [costReceipt, setCostReceipt] = useState(true);

  // Wage Radar state
  const [radarCells, setRadarCells] = useState<RadarCell[]>([]);
  const [radarEpsilon, setRadarEpsilon] = useState(0);
  const [radarMaxEps, setRadarMaxEps] = useState(4.0);
  const [radarTargetCell, setRadarTargetCell] = useState('rc-tw-elec');
  const [radarMonthlyInput, setRadarMonthlyInput] = useState('24000000');
  const [radarShortfall, setRadarShortfall] = useState(true);
  const [radarBusy, setRadarBusy] = useState(false);

  // Worker case reply
  const [replyText, setReplyText] = useState('');

  const chainCheck = useMemo(() => verifyEvidenceChain(evidenceChain), [evidenceChain]);

  const selectivePack = useMemo(
    () =>
      buildSelectiveDisclosurePack([
        {
          key: 'identity',
          label: t('wConsentRedactId'),
          value: `${user.displayName} · ${user.id}`,
          redactedValue: `[${t('wConsentRedactId')}]`,
          included: true,
          redacted: redactIdentity,
        },
        {
          key: 'employer',
          label: t('wConsentRedactEmp'),
          value: countryLabel(user.countryCode || 'TW'),
          redactedValue: `[${t('wConsentRedactEmp')}]`,
          included: true,
          redacted: redactEmployer,
        },
        {
          key: 'payroll_diff',
          label: t('wConsentIncPay'),
          value: reconcileResult
            ? `${formatMoneyMinor(reconcileResult.expectedTotalMinor, reconcileResult.currency)} / ${formatMoneyMinor(reconcileResult.actualPaidMinor, reconcileResult.currency)}`
            : '—',
          redactedValue: '[—]',
          included: includePayrollDiff,
          redacted: false,
        },
        {
          key: 'evidence_hashes',
          label: t('wConsentIncHash'),
          value: `${t('wKpiVaultItems', { count: evidenceChain.length })} (${chainCheck.valid ? t('wVaultValid') : t('wVaultBroken')})`,
          redactedValue: '[—]',
          included: includeEvidenceHashes,
          redacted: false,
        },
      ]),
    [
      t,
      countryLabel,
      user.displayName,
      user.id,
      user.countryCode,
      redactIdentity,
      redactEmployer,
      includePayrollDiff,
      includeEvidenceHashes,
      reconcileResult,
      evidenceChain.length,
      chainCheck.valid,
    ]
  );

  useEffect(() => {
    if (activeScreen !== 'radar') return;
    fetch('/api/radar', {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : undefined,
    })
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.cells)) {
          setRadarCells(data.cells);
          if (data.cells.length > 0 && !data.cells.some((c: RadarCell) => c.id === radarTargetCell)) {
            setRadarTargetCell(data.cells[0].id);
          }
        }
        if (typeof data.userEpsilonUsed === 'number') setRadarEpsilon(data.userEpsilonUsed);
        if (typeof data.policy?.maxEpsilon === 'number') setRadarMaxEps(data.policy.maxEpsilon);
      })
      .catch(() => {});
  }, [activeScreen, authToken, radarTargetCell]);

  const handleSealEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!evTitle.trim() || !evSummary.trim()) {
      onNotify(t('wVaultFieldTitlePh'), 'warn');
      return;
    }
    const ok = await onSealEvidence({
      title: evTitle.trim(),
      category: evCategory,
      summary: evSummary.trim(),
      payload: evPayload.trim() || evSummary.trim(),
    });
    if (ok) {
      setEvTitle('');
      setEvSummary('');
      setEvPayload('');
      setAddEvOpen(false);
    }
  };

  const handleConfirmTombstone = async () => {
    if (!tombstoneTarget) return;
    await onTombstoneEvidence(tombstoneTarget.id);
    setTombstoneTarget(null);
  };

  const handleCreateConsentGrant = async () => {
    if (!consentConfirmed) {
      onNotify(t('wConsentCheckLabel', { days: consentDays }), 'warn');
      return;
    }
    const scopeFields = selectivePack.fields
      .filter((f) => f.included && !f.redacted)
      .map((f) => f.label);
    const redactedFields = selectivePack.fields
      .filter((f) => f.included && f.redacted)
      .map((f) => f.label);

    const localFallbackGrant: ConsentGrant = {
      id: `gr-local-${Date.now().toString(36)}`,
      ownerId: user.id,
      ownerAlias: user.displayName,
      recipientType: consentRecipientType,
      recipientId: consentRecipientType === 'specialist' ? 'u-spec-khoa' : 'fam-hung',
      recipientName:
        consentRecipientType === 'specialist' ? t('wConsentRecSpec') : t('wConsentRecFam'),
      recipientFingerprint: 'fp:ed25519:4b8e:91f2:cc04:a71d',
      purpose: consentPurpose,
      scopeFields,
      redactedFields,
      casePackHash: selectivePack.casePackHash,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + consentDays * 86400000).toISOString(),
      status: 'active',
    };

    if (!authToken) {
      onGrantsChanged([localFallbackGrant, ...grants]);
      setConsentOpen(false);
      setConsentConfirmed(false);
      onNotify(t('wConsentConfirmBtn', { days: consentDays }), 'ok');
      return;
    }

    setConsentBusy(true);
    try {
      const res = await fetch('/api/grants', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({
          explicitConsentConfirmed: true,
          recipientType: consentRecipientType,
          recipientId: localFallbackGrant.recipientId,
          recipientName: localFallbackGrant.recipientName,
          purpose: consentPurpose,
          expiryDays: consentDays,
          scopeFields,
          redactedFields,
          casePackHash: selectivePack.casePackHash,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error ?? t('errServerOffline'), 'danger');
        return;
      }
      const createdGrant = data.grant as ConsentGrant;
      onGrantsChanged([createdGrant, ...grants]);

      if (consentRecipientType === 'specialist') {
        const cRes = await fetch('/api/cases', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            grantId: createdGrant.id,
            countryCode: user.countryCode,
            topic: consentPurpose.slice(0, 120),
            priority: 'high',
            sharedSummary: `${consentPurpose} · ${selectivePack.casePackHash}`,
            sharedFields: selectivePack.fields
              .filter((f) => f.included)
              .map((f) => ({
                label: f.label,
                value: f.redacted ? f.redactedValue : f.value,
                commitmentHash: f.commitmentHash,
              })),
          }),
        });
        if (cRes.ok) {
          const cData = await cRes.json();
          onCasesChanged([cData.supportCase, ...supportCases]);
        }
      }

      setConsentOpen(false);
      setConsentConfirmed(false);
      onNotify(t('wConsentConfirmBtn', { days: consentDays }), 'ok');
    } finally {
      setConsentBusy(false);
    }
  };

  const handleRevokeGrant = async (grantId: string) => {
    if (!authToken) {
      onGrantsChanged(
        grants.map((g) => (g.id === grantId ? { ...g, status: 'revoked' } : g))
      );
      onNotify(t('statusRevoked'), 'ok');
      return;
    }
    const res = await fetch('/api/grants', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ grantId, action: 'revoke' }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error ?? t('errServerOffline'), 'danger');
      return;
    }
    onGrantsChanged(grants.map((g) => (g.id === grantId ? data.grant : g)));
    onNotify(t('statusRevoked'), 'ok');
  };

  const handleSubmitRadar = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = Number(radarMonthlyInput);
    if (!Number.isFinite(raw) || raw < 1000000) {
      onNotify(t('wRadarContribTitle'), 'warn');
      return;
    }
    setRadarBusy(true);
    try {
      const { noisyMonthlyMinor } = applyLocalDpNoise({
        trueMonthlyMinor: raw,
        epsilon: 0.5,
        sensitivityMinor: 1500000,
      });

      const res = await fetch('/api/radar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          mode: 'A',
          cellId: radarTargetCell,
          noisyMonthlyMinor,
          hadShortfall: radarShortfall,
          epsilonCost: 0.5,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onNotify(data.error ?? t('errServerOffline'), 'danger');
        return;
      }
      setRadarCells(data.cells);
      setRadarEpsilon(data.userEpsilonUsed);
      onNotify(
        `Mode A DP · ${formatMoneyMinor(noisyMonthlyMinor, 'VND')} (+0.5 ε)`,
        'ok'
      );
    } finally {
      setRadarBusy(false);
    }
  };

  const handleSendWorkerMessage = async (caseId: string) => {
    if (!replyText.trim()) return;
    if (!authToken) {
      onCasesChanged(
        supportCases.map((c) =>
          c.id === caseId
            ? {
                ...c,
                messages: [
                  ...c.messages,
                  {
                    id: `m-${Date.now()}`,
                    senderRole: 'worker',
                    senderName: user.displayName,
                    text: replyText.trim(),
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : c
        )
      );
      setReplyText('');
      return;
    }
    const res = await fetch('/api/cases', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ caseId, action: 'worker-message', text: replyText.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      onNotify(data.error ?? t('errServerOffline'), 'danger');
      return;
    }
    onCasesChanged(supportCases.map((c) => (c.id === caseId ? data.supportCase : c)));
    setReplyText('');
  };

  const renderScreen = () => {
    // === EVIDENCE VAULT ===
    if (activeScreen === 'evidence') {
      return (
        <div className="space-y-6">
          <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-display text-xl font-bold">{t('wVaultTitle')}</h2>
                <StatusLabel
                  tone={chainCheck.valid ? 'ok' : 'danger'}
                  label={chainCheck.valid ? t('wVaultValid') : t('wVaultBroken')}
                />
              </div>
              <p className="text-sm text-[#6B7794]">{chainCheck.message}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setAddEvOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-[#2B3656] text-white text-xs font-semibold hover:opacity-95 transition"
              >
                <Plus size={15} />
                <span>{t('wVaultAddBtn')}</span>
              </button>
              <button
                type="button"
                onClick={() => setConsentOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-[#5B84BF] bg-[#EFF4FE] text-[#2B3656] text-xs font-semibold hover:bg-[#D9EBFB] transition"
              >
                <Share2 size={15} />
                <span>{t('wVaultShareBtn')}</span>
              </button>
            </div>
          </div>

          {/* Hash Chain List */}
          {evidenceChain.length === 0 ? (
            <div className="bg-white rounded-[28px] border border-dashed border-[#D5DDEE] p-8 text-center text-sm text-[#6B7794]">
              {t('wEmptyVault')}
            </div>
          ) : (
            <div className="space-y-3">
              {evidenceChain.map((item) => (
                <div
                  key={item.id}
                  className="bg-white rounded-3xl border border-[#E2E8F4] p-5 mg-card-shadow flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#6B7794]">
                      <span className="font-mono font-bold text-[#5B84BF]">
                        #{item.index + 1} · {item.id}
                      </span>
                      <span>·</span>
                      <span>{item.capturedAt.slice(0, 10)}</span>
                      <span>·</span>
                      <StatusLabel
                        tone={item.status === 'sealed' ? 'ok' : 'neutral'}
                        icon={item.status === 'sealed' ? 'lock' : 'check'}
                        label={
                          item.status === 'sealed' ? t('statusSealed') : t('statusTombstoned')
                        }
                      />
                    </div>
                    <h3 className="font-display text-base font-bold text-[#2B3656]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#46567F]">{item.summary}</p>
                    <p className="font-mono text-[11px] text-[#6B7794] truncate">
                      SHA-256: {item.hash.slice(0, 28)}… · Prev: {item.prevHash.slice(0, 12)}…
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(item.hash);
                        onNotify(`${t('copy')} SHA-256`, 'info');
                      }}
                      className="px-3 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold text-[#2B3656] hover:bg-[#EFF4FE] inline-flex items-center gap-1 transition"
                    >
                      <Copy size={13} />
                      <span>{t('wVaultCopyHash')}</span>
                    </button>
                    {item.status === 'sealed' && (
                      <button
                        type="button"
                        onClick={() => setTombstoneTarget(item)}
                        className="px-3 py-2 rounded-xl border border-[#E8BCC8] bg-[#FDECEF] text-xs font-semibold text-[#9B2C3F] hover:opacity-90 inline-flex items-center gap-1 transition"
                      >
                        <Trash2 size={13} />
                        <span>{t('wVaultTombstoneBtn')}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Outbound Share Log */}
          <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4">
            <div>
              <h3 className="font-display text-lg font-bold">{t('wVaultLogTitle')}</h3>
              <p className="text-xs text-[#6B7794] mt-0.5">{t('wVaultLogDesc')}</p>
            </div>
            {grants.length === 0 ? (
              <p className="text-xs text-[#6B7794] py-2">{t('wEmptyCases')}</p>
            ) : (
              <div className="divide-y divide-[#E2E8F4]">
                {grants.map((g) => (
                  <div
                    key={g.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#2B3656]">
                          {g.recipientName}
                        </span>
                        <StatusLabel
                          tone={g.status === 'active' ? 'ok' : 'danger'}
                          label={g.status === 'active' ? t('statusActive') : t('statusRevoked')}
                        />
                      </div>
                      <p className="text-xs text-[#46567F]">{g.purpose}</p>
                      <p className="text-[11px] font-mono text-[#6B7794] break-all">
                        {g.recipientFingerprint} ·{' '}
                        {t('wFamilyExpires', { date: g.expiresAt.slice(0, 10) })}
                      </p>
                    </div>
                    {g.status === 'active' && (
                      <button
                        type="button"
                        onClick={() => handleRevokeGrant(g.id)}
                        className="px-4 py-2 rounded-xl bg-[#FDECEF] border border-[#E8BCC8] text-[#9B2C3F] text-xs font-semibold hover:opacity-90 whitespace-nowrap shrink-0 transition"
                      >
                        {t('wVaultRevokeNow')}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Add Evidence Modal */}
          <Modal
            open={addEvOpen}
            onClose={() => setAddEvOpen(false)}
            title={t('wVaultAddModalTitle')}
            description={t('wVaultAddModalDesc')}
          >
            <form id="seal-ev-form" onSubmit={handleSealEvidence} className="space-y-4">
              <div className="space-y-1">
                <label htmlFor="ev-title" className="text-xs font-semibold text-[#343F5C]">
                  {t('wVaultFieldTitle')}
                </label>
                <input
                  id="ev-title"
                  type="text"
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder={t('wVaultFieldTitlePh')}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="ev-cat" className="text-xs font-semibold text-[#343F5C]">
                  {t('wVaultFieldCat')}
                </label>
                <select
                  id="ev-cat"
                  value={evCategory}
                  onChange={(e) => setEvCategory(e.target.value as EvidenceItem['category'])}
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                >
                  <option value="payslip">{t('wVaultCatPayslip')}</option>
                  <option value="timesheet">{t('wVaultCatTimesheet')}</option>
                  <option value="contract">{t('wVaultCatContract')}</option>
                  <option value="transfer">{t('wVaultCatTransfer')}</option>
                  <option value="message">{t('wVaultCatMessage')}</option>
                  <option value="correction">{t('wVaultCatCorrection')}</option>
                </select>
              </div>
              <div className="space-y-1">
                <label htmlFor="ev-sum" className="text-xs font-semibold text-[#343F5C]">
                  {t('wVaultFieldSummary')}
                </label>
                <textarea
                  id="ev-sum"
                  rows={2}
                  value={evSummary}
                  onChange={(e) => setEvSummary(e.target.value)}
                  placeholder={t('wVaultFieldSummaryPh')}
                  className="w-full p-3 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="ev-pay" className="text-xs font-semibold text-[#343F5C]">
                  {t('wVaultFieldPayload')}
                </label>
                <input
                  id="ev-pay"
                  type="text"
                  value={evPayload}
                  onChange={(e) => setEvPayload(e.target.value)}
                  placeholder="shift_18_11=8h;signed_by=supervisor"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddEvOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold"
                >
                  {t('wVaultSealNow')}
                </button>
              </div>
            </form>
          </Modal>

          {/* Tombstone Confirm Modal */}
          <Modal
            open={Boolean(tombstoneTarget)}
            onClose={() => setTombstoneTarget(null)}
            tone="danger"
            title={t('wTombTitle')}
            description={t('wTombDesc')}
            footer={
              <>
                <button
                  type="button"
                  onClick={() => setTombstoneTarget(null)}
                  className="px-4 py-2 rounded-xl border border-[#D5DDEE] text-xs font-semibold"
                >
                  {t('cancel')}
                </button>
                <button
                  type="button"
                  onClick={handleConfirmTombstone}
                  className="px-4 py-2 rounded-xl bg-[#9B2C3F] text-white text-xs font-semibold"
                >
                  {t('wTombConfirm')}
                </button>
              </>
            }
          >
            <p className="text-sm text-[#343F5C]">
              {t('wTombSelected')} <strong>{tombstoneTarget?.title}</strong>
            </p>
          </Modal>
        </div>
      );
    }

    // === SALARY TWIN ===
    if (activeScreen === 'salary_twin') {
      return (
        <div className="space-y-6">
          <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-2">
            <h2 className="font-display text-xl font-bold">{t('wTwinTitle')}</h2>
            <p className="text-sm text-[#6B7794]">{t('wTwinDesc')}</p>
          </div>

          {offers.length === 0 ? (
            <div className="bg-white rounded-[28px] border border-dashed border-[#D5DDEE] p-8 text-center text-sm text-[#6B7794]">
              {t('wEmptyDesc')}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                {offers.map((offer) => {
                  const netSavings =
                    offer.monthlyGrossMinor -
                    offer.estimatedDeductionsMinor -
                    offer.livingCostMinor;
                  const paybackMonths =
                    netSavings > 0 ? Math.ceil(offer.recruitmentCostMinor / netSavings) : null;
                  return (
                    <div
                      key={offer.id}
                      className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#5B84BF]">
                          {countryLabel(offer.countryCode)}
                        </span>
                        <StatusLabel
                          tone={offer.lawPackStatus === 'approved' ? 'ok' : 'warn'}
                          label={
                            offer.lawPackStatus === 'approved'
                              ? t('statusApproved')
                              : t('statusPending')
                          }
                        />
                      </div>
                      <h3 className="font-display text-lg font-bold text-[#2B3656]">
                        {offer.name}
                      </h3>
                      <div className="space-y-2 text-xs tabular-nums">
                        <div className="flex justify-between gap-2">
                          <span className="text-[#6B7794]">{t('wTwinGross')}</span>
                          <strong className="text-[#2B3656]">
                            {formatMoneyMinor(offer.monthlyGrossMinor, offer.currency)}
                          </strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#6B7794]">{t('wTwinDeduct')}</span>
                          <span className="text-[#9B2C3F]">
                            −
                            {formatMoneyMinor(
                              offer.estimatedDeductionsMinor + offer.livingCostMinor,
                              offer.currency
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2 pt-2 border-t border-[#E2E8F4] text-sm">
                          <span className="font-semibold text-[#2B3656]">{t('wTwinNet')}</span>
                          <strong className="font-display text-[#25775C]">
                            {formatMoneyMinor(netSavings, offer.currency)}
                          </strong>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#6B7794]">{t('wTwinRecruit')}</span>
                          <span>
                            {formatMoneyMinor(offer.recruitmentCostMinor, offer.currency)}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span className="text-[#6B7794]">{t('wTwinPayback')}</span>
                          <strong className="text-[#2B3656]">
                            {paybackMonths
                              ? t('wTwinMonths', { n: paybackMonths })
                              : t('statusInsufficient')}
                          </strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow">
                <h3 className="font-display text-base font-bold mb-4">{t('wTwinChartTitle')}</h3>
                <HorizontalComparisonChart
                  items={offers.map((o, i) => {
                    const net =
                      o.monthlyGrossMinor - o.estimatedDeductionsMinor - o.livingCostMinor;
                    return {
                      label: o.name,
                      value: net,
                      displayValue: formatMoneyMinor(net, o.currency),
                      color: ['#5B84BF', '#5DBB9C', '#D98BA6'][i % 3],
                    };
                  })}
                />
              </div>
            </>
          )}
        </div>
      );
    }

    // === COST LEDGER (Balanced Responsive CSS Grid Form — Zero Squished Inputs) ===
    if (activeScreen === 'costs') {
      const totalCost = costLedger.reduce((s, i) => s + i.amountMinor, 0);
      return (
        <div className="space-y-6">
          <div className="rounded-2xl bg-[#FCEBCF] border border-[#E7B24C] px-5 py-3.5 text-xs text-[#9A6A12] flex items-center gap-2.5">
            <AlertTriangle size={16} className="shrink-0" />
            <span>{t('wCostDisclaimer')}</span>
          </div>

          <div className="bg-white rounded-[28px] border border-[#E2E8F4] p-6 mg-card-shadow space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-[#EFF3FA] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#6B7794]">{t('wCostTotalLabel')}</p>
                <p className="font-display text-3xl font-extrabold text-[#2B3656] mt-1 tabular-nums">
                  {formatMoneyMinor(totalCost, 'VND')}
                </p>
              </div>
              <span className="text-xs font-mono text-[#5B84BF] bg-[#EFF4FE] px-3 py-1 rounded-full font-bold tabular-nums">
                {costLedger.length}
              </span>
            </div>

            <form
              data-testid="cost-ledger-form"
              onSubmit={async (e) => {
                e.preventDefault();
                const amt = Number(costAmount);
                if (!costLabel.trim() || !Number.isFinite(amt) || amt <= 0) {
                  onNotify(t('wCostNamePh'), 'warn');
                  return;
                }
                const ok = await onAddCostItem({
                  label: costLabel.trim(),
                  amountMinor: Math.round(amt),
                  hasReceipt: costReceipt,
                });
                if (ok) {
                  setCostLabel('');
                  setCostAmount('');
                }
              }}
              className="grid grid-cols-1 md:grid-cols-[minmax(200px,2fr)_minmax(150px,1fr)_auto_auto] gap-3 items-center"
            >
              <input
                type="text"
                aria-label={t('wCostNamePh')}
                value={costLabel}
                onChange={(e) => setCostLabel(e.target.value)}
                placeholder={t('wCostNamePh')}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm min-w-0"
              />
              <input
                type="number"
                aria-label={t('wCostAmountPh')}
                value={costAmount}
                onChange={(e) => setCostAmount(e.target.value)}
                placeholder={t('wCostAmountPh')}
                className="w-full h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#D5DDEE] text-sm font-mono min-w-0"
              />
              <label className="inline-flex items-center gap-2 h-11 px-3.5 rounded-xl bg-[#F8FAFE] border border-[#E2E8F4] text-xs font-medium text-[#343F5C] whitespace-nowrap cursor-pointer">
                <input
                  type="checkbox"
                  checked={costReceipt}
                  onChange={(e) => setCostReceipt(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>{t('wCostHasReceipt')}</span>
              </label>
              <button
                type="submit"
                className="h-11 px-5 rounded-xl bg-[#2B3656] text-white text-xs font-semibold whitespace-nowrap hover:opacity-95 transition"
              >
                {t('wCostAddBtn')}
              </button>
            </form>
          </div>

          {costLedger.length === 0 ? (
            <div className="bg-white rounded-[28px] border border-dashed border-[#D5DDEE] p-8 text-center text-sm text-[#6B7794]">
              {t('wEmptyCosts')}
            </div>
          ) : (
            <div className="bg-white rounded-[28px] border border-[#E2E8F4] divide-y divide-[#E2E8F4] mg-card-shadow">
              {costLedger.map((item) => {
                const overCap =
                  item.corridorCapMinor !== null && item.amountMinor > item.corridorCapMinor;
                return (
                  <div
                    key={item.id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-[#2B3656]">{item.label}</span>
                        {overCap && <StatusLabel tone="warn" label={t('wCostOverCap')} />}
                        {!item.hasReceipt && (
                          <StatusLabel tone="danger" label={t('wCostNoReceipt')} />
                        )}
                      </div>
                      <p className="text-xs text-[#6B7794]">
                        {item.date}
                        {item.corridorCapMinor !== null
                          ? ` · ${formatMoneyMinor(item.corridorCapMinor, item.currency)}`
