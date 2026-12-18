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
