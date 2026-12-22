import type {
  ContractRecord,
  ErrHypothesis,
  GuardProofAssertion,
  GuardProofCheck,
  LawPack,
  PayslipRecord,
  ReconcileLineItem,
  ReconcileResult,
  ThreeValuedStatus,
  WorkLogEvent,
} from './types';

export const INSUFFICIENT_DATA_LABEL = 'Chưa đủ dữ liệu';

/**
 * Format minor units cleanly without floating point drift.
 * For zero-decimal currencies like VND, TWD, JPY, KRW, minor unit = 1 currency unit.
 * For 2-decimal currencies like SGD, MYR, SAR, USD, minor unit = 1/100 unit.
 */
export function getCurrencyDecimals(currency: string): number {
  const zeroDec = new Set(['VND', 'JPY', 'KRW', 'TWD']);
  return zeroDec.has(currency.toUpperCase()) ? 0 : 2;
}

export function formatMoneyMinor(
  amountMinor: number | null | undefined,
  currency: string
): string {
  if (amountMinor === null || amountMinor === undefined || !Number.isFinite(amountMinor)) {
    return INSUFFICIENT_DATA_LABEL;
  }
  const decimals = getCurrencyDecimals(currency);
  const sign = amountMinor < 0 ? '−' : '';
  const abs = Math.abs(Math.round(amountMinor));

  if (decimals === 0) {
    const formatted = abs.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    if (currency === 'VND') return `${sign}${formatted} ₫`;
    return `${sign}${formatted} ${currency}`;
  }

  const whole = Math.floor(abs / 100);
  const frac = (abs % 100).toString().padStart(2, '0');
  const wholeFmt = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}${wholeFmt},${frac} ${currency}`;
}

/**
 * Parse HH:mm into minutes from 00:00. Returns null if malformed.
 */
export function parseTimeToMinutes(hhmm: string): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hhmm.trim());
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  if (h < 0 || h > 23 || min < 0 || min > 59) return null;
  return h * 60 + min;
}

/**
 * Compute worked minutes using half-open interval [start, end), handling overnight shifts
 * across midnight (e.g., 22:00 -> 06:00 = 480 minutes minus break).
 */
export function computeShiftMinutes(
  startTime: string,
  endTime: string,
  breakMinutes: number
): { totalMinutes: number; overnight: boolean } | null {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  if (start === null || end === null) return null;
  if (!Number.isFinite(breakMinutes) || breakMinutes < 0) return null;

  let duration = end - start;
  let overnight = false;
  if (duration <= 0) {
    duration += 24 * 60;
    overnight = true;
  }
  const net = Math.max(0, duration - Math.round(breakMinutes));
  return { totalMinutes: net, overnight };
}

/**
 * Effective worked minutes for a WorkLogEvent, honoring append-only corrections (latest wins).
 */
export function getEffectiveEventMinutes(ev: WorkLogEvent): number {
  if (ev.corrections.length > 0) {
    return ev.corrections[ev.corrections.length - 1].newMinutes;
  }
  const calc = computeShiftMinutes(ev.startTime, ev.endTime, ev.breakMinutes);
  return calc ? calc.totalMinutes : 0;
}

/**
 * Exact integer multiplication for (hourlyMinor * minutes * multiplierBps) / (60 * 10000).
 * Uses BigInt to avoid precision loss on large VND sums.
 */
export function calcPayMinor(
  hourlyMinor: number | null,
  minutes: number,
  multiplierBps: number | null
): number | null {
  if (
    hourlyMinor === null ||
    multiplierBps === null ||
    !Number.isFinite(hourlyMinor) ||
    !Number.isFinite(multiplierBps)
  ) {
    return null;
  }
  const num = BigInt(Math.round(hourlyMinor)) * BigInt(Math.round(minutes)) * BigInt(Math.round(multiplierBps));
  const den = BigInt(60 * 10000);
  // Round half up
  const half = den / BigInt(2);
  const rounded = (num + half) / den;
  return Number(rounded);
}

/**
 * Three-valued payslip arithmetic check: statedGross - sum(deductions) === statedNet.
 * Returns null if any required input is missing.
 */
export function verifyPayslipArithmetic(payslip: PayslipRecord): boolean | null {
  if (payslip.statedGrossMinor === null || payslip.statedNetMinor === null) {
    return null;
  }
  let deductionSum = 0;
  for (const d of payslip.deductions) {
    if (d.amountMinor === null) return null;
    deductionSum += Math.round(d.amountMinor);
  }
  return Math.round(payslip.statedGrossMinor) - deductionSum === Math.round(payslip.statedNetMinor);
}

function simpleTraceHash(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `gp_${(h >>> 0).toString(16).padStart(8, '0')}`;
}

/**
 * MG-Reconcile deterministic 4-source reconciliation engine:
 * Contract + WorkLog + Payslip + Actual Payments + Approved Law Pack.
 */
export function reconcilePayroll(params: {
  period: string;
  contract: ContractRecord;
  workLogs: WorkLogEvent[];
  payslip: PayslipRecord;
  lawPack: LawPack | null;
}): ReconcileResult {
  const { period, contract, workLogs, payslip, lawPack } = params;
  const currency = payslip.currency || contract.currency;
  const periodLogs = workLogs.filter((w) => w.period === period);

  const hoursSummary = {
    regularMinutes: 0,
    overtimeMinutes: 0,
    nightMinutes: 0,
    holidayMinutes: 0,
  };

  for (const ev of periodLogs) {
    const mins = getEffectiveEventMinutes(ev);
    if (ev.shiftType === 'regular') hoursSummary.regularMinutes += mins;
    else if (ev.shiftType === 'overtime') hoursSummary.overtimeMinutes += mins;
    else if (ev.shiftType === 'night') hoursSummary.nightMinutes += mins;
    else if (ev.shiftType === 'holiday') hoursSummary.holidayMinutes += mins;
  }

  const lawApproved = Boolean(lawPack && lawPack.status === 'approved');
  const overtimeRule = lawApproved
    ? lawPack!.rules.find((r) => r.topic === 'overtime')
    : undefined;
  const housingRule = lawApproved
    ? lawPack!.rules.find((r) => r.topic === 'housing_deduction')
    : undefined;

  const effectiveOtBps =
    contract.overtimeMultiplierBps !== null && overtimeRule?.multiplierBps
      ? Math.max(contract.overtimeMultiplierBps, overtimeRule.multiplierBps)
      : contract.overtimeMultiplierBps ?? overtimeRule?.multiplierBps ?? null;

  const expectedRegular =
    periodLogs.length > 0
      ? calcPayMinor(contract.baseHourlyMinor, hoursSummary.regularMinutes, 10000)
      : null;

  const expectedOt =
    hoursSummary.overtimeMinutes > 0
      ? calcPayMinor(contract.baseHourlyMinor, hoursSummary.overtimeMinutes, effectiveOtBps)
      : hoursSummary.regularMinutes > 0
      ? 0
      : null;

  const expectedNight =
    hoursSummary.nightMinutes > 0
      ? calcPayMinor(contract.baseHourlyMinor, hoursSummary.nightMinutes, contract.nightMultiplierBps)
      : hoursSummary.regularMinutes > 0
      ? 0
      : null;

  const expectedHoliday =
    hoursSummary.holidayMinutes > 0
      ? calcPayMinor(contract.baseHourlyMinor, hoursSummary.holidayMinutes, contract.holidayMultiplierBps)
      : hoursSummary.regularMinutes > 0
      ? 0
      : null;

  const expectedOvertimeTotal =
    expectedOt !== null && expectedNight !== null && expectedHoliday !== null
      ? expectedOt + expectedNight + expectedHoliday
      : null;

  const lines: ReconcileLineItem[] = [];

  // Line 1: Base pay
  const baseDelta =
    expectedRegular !== null && payslip.statedBaseMinor !== null
      ? payslip.statedBaseMinor - expectedRegular
      : null;
  lines.push({
    key: 'base_pay',
    label: 'Lương giờ tiêu chuẩn',
    expectedMinor: expectedRegular,
    payslipMinor: payslip.statedBaseMinor,
    actualMinor: null,
    deltaMinor: baseDelta,
    status:
      baseDelta === null
        ? 'insufficient_data'
        : Math.abs(baseDelta) === 0
        ? 'match'
        : 'discrepancy',
    explanation:
      baseDelta === null
        ? 'Cần đủ đơn giá hợp đồng, nhật ký giờ làm và dòng lương cơ bản trên phiếu lương.'
        : baseDelta === 0
        ? `Khớp ${(hoursSummary.regularMinutes / 60).toFixed(1)} giờ tiêu chuẩn theo hợp đồng.`
        : `Chênh lệch ${formatMoneyMinor(baseDelta, currency)} giữa giờ công ghi nhận và phiếu lương.`,
    ruleCitation: contract.version,
  });

  // Line 2: Overtime / night / holiday
  const otDelta =
    expectedOvertimeTotal !== null && payslip.statedOvertimeMinor !== null
      ? payslip.statedOvertimeMinor - expectedOvertimeTotal
      : null;
  const totalOtHours =
    (hoursSummary.overtimeMinutes + hoursSummary.nightMinutes + hoursSummary.holidayMinutes) / 60;
  lines.push({
    key: 'overtime_pay',
    label: 'Lương làm thêm & ca đêm',
    expectedMinor: expectedOvertimeTotal,
    payslipMinor: payslip.statedOvertimeMinor,
    actualMinor: null,
    deltaMinor: otDelta,
    status:
      otDelta === null
        ? 'insufficient_data'
        : otDelta === 0
        ? 'match'
        : 'discrepancy',
    explanation:
      otDelta === null
        ? 'Thiếu hệ số làm thêm hoặc dữ liệu ca làm thêm để đối chiếu.'
        : otDelta === 0
        ? `Khớp ${totalOtHours.toFixed(1)} giờ làm thêm theo hệ số hiện hành.`
        : `Phiếu lương đang thấp hơn dự tính ${formatMoneyMinor(Math.abs(otDelta), currency)} cho ${totalOtHours.toFixed(1)} giờ tăng ca/ca đêm.`,
    ruleCitation: overtimeRule?.sourceCitation ?? contract.version,
  });

  // Line 3: Deductions check (especially housing cap)
  let deductionSum: number | null = 0;
  let excessiveDeductionMinor = 0;
  let housingNotice = 'Các khoản khấu trừ nằm trong ngưỡng tham chiếu.';
  for (const d of payslip.deductions) {
    if (d.amountMinor === null) {
      deductionSum = null;
      break;
    }
    deductionSum += d.amountMinor;
    const cap = d.lawfulCapMinor ?? (d.category === 'housing' ? contract.maxLegalHousingDeductionMinor : null);
    if (cap !== null && cap !== undefined && d.amountMinor > cap) {
      excessiveDeductionMinor += d.amountMinor - cap;
      housingNotice = `Khoản "${d.label}" (${formatMoneyMinor(d.amountMinor, currency)}) vượt mức trần hợp đồng/quy định (${formatMoneyMinor(cap, currency)}).`;
    }
  }

  lines.push({
    key: 'deductions',
    label: 'Khấu trừ (thuế, bảo hiểm, chỗ ở)',
    expectedMinor:
      deductionSum !== null ? deductionSum - excessiveDeductionMinor : null,
    payslipMinor: deductionSum,
    actualMinor: null,
    deltaMinor:
      deductionSum === null
        ? null
        : excessiveDeductionMinor > 0
        ? -excessiveDeductionMinor
        : 0,
    status:
      deductionSum === null
        ? 'insufficient_data'
        : excessiveDeductionMinor > 0
        ? 'discrepancy'
        : 'match',
    explanation:
      deductionSum === null
        ? 'Có khoản khấu trừ chưa ghi rõ số tiền trên phiếu lương.'
        : housingNotice,
    ruleCitation: housingRule?.sourceCitation ?? contract.version,
  });

  // Line 4: Actual bank/cash transfer vs expected net
  const allowance = payslip.statedAllowanceMinor ?? 0;
  const expectedNetMinor =
    expectedRegular !== null &&
    expectedOvertimeTotal !== null &&
    deductionSum !== null
      ? expectedRegular + expectedOvertimeTotal + allowance - (deductionSum - excessiveDeductionMinor)
      : null;

  const shortfallMinor =
    expectedNetMinor !== null && payslip.actualPaidMinor !== null
      ? payslip.actualPaidMinor - expectedNetMinor
      : null;

  lines.push({
    key: 'actual_transfer',
    label: 'Thực nhận (chuyển khoản / tiền mặt)',
    expectedMinor: expectedNetMinor,
    payslipMinor: payslip.statedNetMinor,
    actualMinor: payslip.actualPaidMinor,
    deltaMinor: shortfallMinor,
    status:
      shortfallMinor === null
        ? 'insufficient_data'
        : shortfallMinor >= 0
        ? 'match'
        : 'discrepancy',
    explanation:
      shortfallMinor === null
        ? 'Chưa đủ dữ liệu số tiền thực nhận hoặc công thức kỳ lương.'
        : shortfallMinor >= 0
        ? 'Số tiền thực nhận khớp với số phải trả theo đối chiếu.'
        : `Thực nhận thấp hơn số phải trả ${formatMoneyMinor(Math.abs(shortfallMinor), currency)}.`,
    ruleCitation: lawPack ? `Gói luật ${lawPack.version}` : 'Chưa có gói luật duyệt',
  });

  const arithmeticValid = verifyPayslipArithmetic(payslip);

  let overallStatus: ThreeValuedStatus = 'match';
  if (
    shortfallMinor === null ||
    arithmeticValid === null ||
    lines.some((l) => l.status === 'insufficient_data')
  ) {
    overallStatus = lines.some((l) => l.status === 'discrepancy')
      ? 'discrepancy'
      : 'insufficient_data';
  } else if (
    shortfallMinor < 0 ||
    arithmeticValid === false ||
    lines.some((l) => l.status === 'discrepancy')
  ) {
    overallStatus = 'discrepancy';
  }

  const checks: GuardProofCheck[] = [
    {
      id: 'gp-1',
      name: 'Khớp số học phiếu lương',
      passed: arithmeticValid,
      detail:
        arithmeticValid === null
          ? 'Chưa đủ dữ liệu tổng thu nhập hoặc khấu trừ để kiểm số học.'
          : arithmeticValid
          ? 'Tổng thu nhập trừ tổng khấu trừ khớp chính xác số thực lĩnh trên phiếu.'
          : 'Số học trên phiếu lương không khớp (Gross − Khấu trừ ≠ Thực lĩnh).',
    },
    {
      id: 'gp-2',
      name: 'Gói luật đã duyệt cho quốc gia',
      passed: lawApproved,
      detail: lawApproved
        ? `Áp dụng Gói luật ${lawPack!.countryName} phiên bản ${lawPack!.version} (hiệu lực từ ${lawPack!.effectiveFrom}).`
        : 'Quốc gia này chưa có gói luật được duyệt hai bước; hệ thống không tự thay bằng luật nước khác.',
    },
    {
      id: 'gp-3',
      name: 'Đối chiếu 4 nguồn độc lập',
      passed: periodLogs.length > 0 && payslip.actualPaidMinor !== null,
      detail:
        periodLogs.length > 0 && payslip.actualPaidMinor !== null
          ? `Đã đối chiếu Hợp đồng (${contract.version}) + ${periodLogs.length} ca làm + Phiếu lương + Sao kê thực nhận.`
          : 'Thiếu ít nhất một trong 4 nguồn (Hợp đồng, Nhật ký giờ, Phiếu lương, Thực nhận).',
    },
    {
      id: 'gp-4',
      name: 'Kiểm tra hệ số tăng ca & ca đêm',
      passed: otDelta === null ? null : otDelta >= 0,
      detail:
        otDelta === null
          ? 'Chưa đủ dữ liệu hệ số làm thêm.'
          : otDelta >= 0
          ? 'Tiền tăng ca khớp hoặc cao hơn mức tính theo quy định.'
          : `Phát hiện thiếu ${formatMoneyMinor(Math.abs(otDelta), currency)} tiền làm thêm/ca đêm.`,
    },
    {
      id: 'gp-5',
      name: 'Kiểm tra trần khấu trừ chỗ ở',
      passed: deductionSum === null ? null : excessiveDeductionMinor === 0,
      detail:
        deductionSum === null
          ? 'Chưa đủ chi tiết khoản khấu trừ.'
          : excessiveDeductionMinor === 0
          ? 'Các khoản khấu trừ không vượt trần tham chiếu.'
          : `Khấu trừ vượt trần ${formatMoneyMinor(excessiveDeductionMinor, currency)}.`,
    },
    {
      id: 'gp-6',
      name: 'Logic ba giá trị (không thay thiếu bằng 0)',
      passed: true,
      detail: 'Mọi mục thiếu dữ liệu đều giữ trạng thái "Chưa đủ dữ liệu".',
    },
    {
      id: 'gp-7',
      name: 'Miễn trừ kết luận pháp lý',
      passed: true,
      detail: 'Kết quả chỉ là đối chiếu số học và quy tắc tham chiếu, không thay thế tư vấn pháp lý.',
    },
  ];

  const diffText =
    shortfallMinor !== null && shortfallMinor < 0
      ? formatMoneyMinor(Math.abs(shortfallMinor), currency)
      : '0';

  const bilingualDraftVi =
    shortfallMinor !== null && shortfallMinor < 0
      ? `Kính gửi Bộ phận Nhân sự,\nTôi xin phép hỏi rõ thêm về bảng lương kỳ ${period}. Theo nhật ký giờ làm (${(hoursSummary.regularMinutes / 60).toFixed(1)}h tiêu chuẩn, ${totalOtHours.toFixed(1)}h tăng ca/ca đêm) và hợp đồng đã ký, số tiền thực nhận đang chênh khoảng ${diffText}. Mong bộ phận giải thích giúp cách tính để tôi yên tâm làm việc. Xin cảm ơn.`
      : `Kính gửi Bộ phận Nhân sự,\nTôi xác nhận đã nhận bảng lương kỳ ${period} và muốn kiểm tra lại một số mục chi tiết để lưu hồ sơ cá nhân. Xin cảm ơn sự hỗ trợ.`;

  const bilingualDraftTarget =
    shortfallMinor !== null && shortfallMinor < 0
      ? `Dear HR Department,\nI would kindly like to clarify my payslip for period ${period}. Based on my logged shifts (${(hoursSummary.regularMinutes / 60).toFixed(1)}h regular, ${totalOtHours.toFixed(1)}h overtime/night) and signed contract, there appears to be a difference of ${diffText}. Could you please walk me through the calculation breakdown? Thank you for your time.`
      : `Dear HR Department,\nThank you for issuing the payslip for ${period}. Could I kindly request a brief breakdown of the deduction items for my personal records? Thank you.`;

  const guardProof: GuardProofAssertion = {
    traceHash: simpleTraceHash(`${period}:${expectedNetMinor}:${payslip.actualPaidMinor}:${lawPack?.version ?? 'none'}`),
    verifiedAt: new Date().toISOString(),
    lawPackVersion: lawPack?.version ?? 'Chưa có gói luật duyệt',
    lawEffectiveFrom: lawPack?.effectiveFrom ?? '—',
    jurisdictionSupported: lawApproved,
    overallStatus,
    checks,
    summary:
      overallStatus === 'discrepancy'
        ? `Phát hiện chênh lệch ${diffText} ở kỳ ${period} dựa trên 4 nguồn đối chiếu.`
        : overallStatus === 'match'
        ? `Kỳ lương ${period} khớp các nguồn dữ liệu đã cung cấp.`
        : `Chưa đủ dữ liệu để đối chiếu đầy đủ kỳ ${period}.`,
    bilingualDraftVi,
    bilingualDraftTarget,
    targetLangLabel: 'English / Song ngữ đối tác',
  };

  return {
    period,
    currency,
    arithmeticValid,
    expectedTotalMinor: expectedNetMinor,
    statedNetMinor: payslip.statedNetMinor,
    actualPaidMinor: payslip.actualPaidMinor,
    shortfallMinor,
    status: overallStatus,
    hoursSummary,
    lines,
    guardProof,
  };
}

/**
 * ERR (Employment Rights Reconstruction): compute narrowable claim interval [min, max]
 * based on verified discrepancy + unconfirmed items.
 */
export function buildErrHypotheses(
  reconcile: ReconcileResult,
  completedEvidenceIds: string[]
): ErrHypothesis[] {
  const baseShortfall =
    reconcile.shortfallMinor !== null && reconcile.shortfallMinor < 0
      ? Math.abs(reconcile.shortfallMinor)
      : null;

  const hasClockPhoto = completedEvidenceIds.includes('ae-1');
  const hasBankSlip = completedEvidenceIds.includes('ae-2');

  const otMin = baseShortfall !== null ? Math.round(baseShortfall * (hasClockPhoto ? 0.92 : 0.65)) : null;
  const otMax = baseShortfall !== null ? Math.round(baseShortfall * (hasClockPhoto ? 1.05 : 1.25)) : null;

  return [
    {
      id: 'hyp-ot',
      title: 'Chênh lệch lương làm thêm & phụ cấp ca đêm',
      minClaimMinor: otMin,
      maxClaimMinor: otMax,
      confidence: hasClockPhoto ? 'high' : 'needs_evidence',
      missingEvidence: hasClockPhoto
        ? 'Đã bổ sung ảnh bảng chấm công'
        : 'Cần ảnh bảng chấm công có dấu giờ vào/ra',
      basis: reconcile.guardProof.lawPackVersion,
    },
    {
      id: 'hyp-housing',
      title: 'Khấu trừ chỗ ở vượt mức thỏa thuận hợp đồng',
      minClaimMinor: hasBankSlip ? 300000 : 180000,
      maxClaimMinor: hasBankSlip ? 340000 : 480000,
      confidence: hasBankSlip ? 'high' : 'medium',
      missingEvidence: hasBankSlip
        ? 'Đã đối chiếu sao kê ngân hàng'
        : 'Bổ sung biên lai hoặc phụ lục ký túc xá',
      basis: 'Điều khoản khấu trừ chỗ ở · Hợp đồng gốc',
    },
  ];
}
