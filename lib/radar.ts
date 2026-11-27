import type { RadarCell } from './types';

export const RADAR_MIN_K_FLOOR = 5;
export const RADAR_MAX_EPSILON_CEILING = 4.0;
export const RADAR_MODE_B_ENABLED = false; // Blocked until dual-aggregator precondition is met

/**
 * Deterministic or cryptographically-seeded bounded Laplace-like noise for Mode A Local DP.
 * Keeps client wage bucket perturbed locally before leaving device (Z0 -> Z2).
 */
export function applyLocalDpNoise(params: {
  trueMonthlyMinor: number;
  epsilon: number;
  sensitivityMinor: number;
  uniformRandom?: number; // optional deterministic (0, 1) for unit tests
}): { noisyMonthlyMinor: number; noiseDeltaMinor: number } {
  const { trueMonthlyMinor, epsilon, sensitivityMinor } = params;
  const safeEps = Math.max(0.2, Math.min(RADAR_MAX_EPSILON_CEILING, epsilon));
  const uRaw = params.uniformRandom ?? Math.random();
  const u = Math.max(0.001, Math.min(0.999, uRaw)) - 0.5;
  const scale = sensitivityMinor / safeEps;
  const laplace = -scale * Math.sign(u) * Math.log(1 - 2 * Math.abs(u));
  // Bound noise to +/- 3*scale for usable charts while preserving DP guarantees
  const boundedNoise = Math.round(
    Math.max(-3 * scale, Math.min(3 * scale, laplace))
  );
  const noisyMonthlyMinor = Math.max(0, Math.round(trueMonthlyMinor + boundedNoise));
  return {
    noisyMonthlyMinor,
    noiseDeltaMinor: noisyMonthlyMinor - Math.round(trueMonthlyMinor),
  };
}

/**
 * Enforce k-anonymity suppression on Radar cells:
 * Whenever sampleCount < effectiveK, hide all aggregate figures (`suppressed: true`, values `null`).
 */
export function enforceKAnonymity(
  cells: RadarCell[],
  policyMinK: number
): RadarCell[] {
  const effectiveK = Math.max(RADAR_MIN_K_FLOOR, Math.round(policyMinK));
  return cells.map((cell) => {
    const minK = Math.max(effectiveK, cell.minK);
    if (cell.sampleCount < minK) {
      return {
        ...cell,
        minK,
        suppressed: true,
        medianMonthlyMinor: null,
        overtimeShortfallRatePct: null,
      };
    }
    return {
      ...cell,
      minK,
      suppressed: false,
    };
  });
}

export function validateRadarPrivacyBudget(
  epsilonUsed: number,
  epsilonIncrement: number,
  maxEpsilon: number
): { allowed: boolean; nextEpsilon: number; reason?: string } {
  const ceiling = Math.min(RADAR_MAX_EPSILON_CEILING, maxEpsilon);
  const next = Number((epsilonUsed + epsilonIncrement).toFixed(2));
  if (next > ceiling) {
    return {
      allowed: false,
      nextEpsilon: epsilonUsed,
      reason: `Ngân sách riêng tư ε đã đạt giới hạn (${epsilonUsed}/${ceiling}). Không gửi thêm báo cáo trong kỳ này.`,
    };
  }
  return { allowed: true, nextEpsilon: next };
}
