import { inForce, OPERATOR_PACK } from './law-publish';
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

  const matchingApproved = inForce(lawPacks, asOfDate)
    .filter(
      (p) =>
        p.countryCode.toUpperCase() === countryCode.toUpperCase() &&
        p.status === 'approved' &&
        p.effectiveFrom <= asOfDate &&
        p.recordedAt <= knownAt,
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

  // The operator's own articles are added to the newest shipped pack of the same country.
  const own = matchingApproved.find((p) => p.id.startsWith(OPERATOR_PACK));
  const shipped = matchingApproved.find((p) => !p.id.startsWith(OPERATOR_PACK));
  const activePack =
    own?.rules.length && shipped
      ? { ...shipped, version: `${shipped.version} + ${own.version}`, rules: [...own.rules, ...shipped.rules] }
      : (shipped ?? own!);
  const filteredRules = activePack.rules
    .filter((r) => r.effectiveFrom <= asOfDate && r.recordedAt <= knownAt && (!topic || r.topic === topic))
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
      const overshoot = m.dayOffset - m.requiredBeforeDay;
      violations.push({
        milestoneId: m.id,
        label: m.label,
        reason: `Mốc ngày ${m.dayOffset} vượt hạn tối đa ngày ${m.requiredBeforeDay} (trễ ${overshoot} ngày).`,
        counterexample: `Phản ví dụ: Nếu nộp ở ngày ${m.dayOffset}, hồ sơ quá hạn ${overshoot} ngày so với mốc bắt buộc ngày ${m.requiredBeforeDay}; cần dời sớm ít nhất ${overshoot} ngày.`,
        ruleCitation: m.ruleCitation,
      });
    }
    if (m.requiredAfterDay !== undefined && m.dayOffset < m.requiredAfterDay) {
      const earlyBy = m.requiredAfterDay - m.dayOffset;
      violations.push({
        milestoneId: m.id,
        label: m.label,
        reason: `Mốc ngày ${m.dayOffset} sớm hơn thời gian báo trước tối thiểu ngày ${m.requiredAfterDay} (thiếu ${earlyBy} ngày).`,
        counterexample: `Phản ví dụ: Rời việc ở ngày ${m.dayOffset} vi phạm thời gian báo trước tối thiểu ${m.requiredAfterDay} ngày; cần lùi mốc sang ít nhất ngày ${m.requiredAfterDay}.`,
        ruleCitation: m.ruleCitation,
      });
    }
  }

  return {
    feasible: violations.length === 0,
    violations,
  };
}

export interface LawPackImpactRow {
  topic: LawRule['topic'];
  title: string;
  beforeValue: string;
  afterValue: string;
  impact: 'favorable' | 'attention' | 'unchanged';
}

/**
 * Legal Impact Lab: compares two Law Pack versions on synthetic benchmark fixtures
 * without touching any real worker records.
 */
export function diffLawPacksSynthetic(oldPack: LawPack, newPack: LawPack): LawPackImpactRow[] {
  const topics = Array.from(
    new Set([...oldPack.rules.map((r) => r.topic), ...newPack.rules.map((r) => r.topic)]),
  );

  return topics.map((topic) => {
    const oldRule = oldPack.rules.find((r) => r.topic === topic);
    const newRule = newPack.rules.find((r) => r.topic === topic);

    const beforeVal = oldRule?.formulaText ?? 'Chưa có quy tắc';
    const afterVal = newRule?.formulaText ?? 'Đã gỡ quy tắc';

    let impact: LawPackImpactRow['impact'] = 'unchanged';
    if (beforeVal !== afterVal) {
      if (
        (newRule?.numericThresholdMinor ?? 0) > (oldRule?.numericThresholdMinor ?? 0) ||
        (newRule?.multiplierBps ?? 0) > (oldRule?.multiplierBps ?? 0)
      ) {
        impact = 'favorable';
      } else {
        impact = 'attention';
      }
    }

    return {
      topic,
      title: newRule?.title ?? oldRule?.title ?? topic,
      beforeValue: beforeVal,
      afterValue: afterVal,
      impact,
    };
  });
}
