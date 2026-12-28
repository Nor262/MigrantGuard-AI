// The ornaments of the design's figure cards (boards W_UI_*, `.kp`): an icon chip, a small wave in
// the corner and, on the first card, a seal. They decorate; the wave is not a chart of any figure.
export const KPI_SPARKS = [
  '0,18.4 11,12.6 22,11.6 33,17 44,10.4 55,6.2 66,18.8 77,11.4 88,8',
  '0,14.4 11,16.6 22,3.6 33,5.8 44,2.4 55,12.6 66,17.2 77,16.2 88,20',
  '0,16 11,8 22,19 33,12 44,18 55,17 66,11 77,6 88,21',
  '0,12 11,10 22,15 33,19 44,11 55,9 66,18 77,15 88,17',
] as const;

export const KPI_SEAL = {
  shield: 'M66 30l24 9v19c0 14-10 24-24 28-14-4-24-14-24-28V39z',
  tick: 'M55 58l8 8 15-16',
};

/** Chip colours after the first card: a gradient from, to, and the ink. */
export const KPI_CHIPS = [
  ['#FFF0D1', '#FFE0A3', '#8A5200'],
  ['#DFF3EA', '#C3E8D8', '#2F7A5B'],
  ['#EDF0F6', '#EDF0F6', '#475270'],
  ['#DCEBFA', '#C4DDF5', '#2F5A94'],
] as const;
