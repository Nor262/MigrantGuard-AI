import type { LawPack, LawRule, RcnCheckResult, RcnMilestone } from './types';

const HIERARCHY_RANK: Record<LawRule['hierarchy'], number> = {
  national: 1,
  regional: 2,
  contract: 3,
  internal: 4,
};

export interface BitemporalQueryResult {
  supported: boolean;
  lawPack: LawPack | null;
  rules: LawRule[];
  message: string;
}

/**
 * Bitemporal Law Pack query:
 * - Only returns rules from `approved` packs for the EXACT countryCode.
 * - Never substitutes another country's law when unsupported.
 * - Filters by `effectiveFrom <= asOfDate` and `recordedAt <= knownAsOfDate`.
 * - Sorts strictly by legal hierarchy: National -> Regional -> Contract -> Internal.
 */
export function queryLawRulesBitemporal(params: {
  lawPacks: LawPack[];
  countryCode: string;
  asOfDate: string;
  knownAsOfDate?: string;
  topic?: LawRule['topic'];
}): BitemporalQueryResult {
  const { lawPacks, countryCode, asOfDate, topic } = params;
  const knownAt = params.knownAsOfDate ?? '9999-12-31';

  const matchingApproved = lawPacks
    .filter(
      (p) =>
        p.countryCode.toUpperCase() === countryCode.toUpperCase() &&
        p.status === 'approved' &&
        p.effectiveFrom <= asOfDate &&
        p.recordedAt <= knownAt
    )
    .sort((a, b) => b.effectiveFrom.localeCompare(a.effectiveFrom));

  if (matchingApproved.length === 0) {
    return {
      supported: false,
      lawPack: null,
      rules: [],
      message:
        'Quốc gia hoặc thời điểm này chưa có gói luật đã duyệt. Hệ thống không tự thay thế bằng luật của quốc gia khác.',
    };
  }

  const activePack = matchingApproved[0];
  const filteredRules = activePack.rules
    .filter(
      (r) =>
        r.effectiveFrom <= asOfDate &&
        r.recordedAt <= knownAt &&
        (!topic || r.topic === topic)
    )
    .sort((a, b) => HIERARCHY_RANK[a.hierarchy] - HIERARCHY_RANK[b.hierarchy]);

  return {
    supported: true,
    lawPack: activePack,
    rules: filteredRules,
    message: `Áp dụng Gói luật ${activePack.countryName} ${activePack.version} (hiệu lực từ ${activePack.effectiveFrom}, ghi nhận ${activePack.recordedAt}).`,
  };
}

/**
 * RCN (Rights Compliance Navigator): checks feasibility of transition milestones
 * (e.g., notice period, visa transfer window, final wage settlement) and outputs
 * concrete counterexamples if constraints conflict.
 */
export function evaluateRcnTimeline(milestones: RcnMilestone[]): RcnCheckResult {
  const violations: RcnCheckResult['violations'] = [];

  for (const m of milestones) {
    if (m.requiredBeforeDay !== undefined && m.dayOffset > m.requiredBeforeDay) {
