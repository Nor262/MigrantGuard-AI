// Single source of design values. Web reads tokens.css, React Native reads this object.
export const color = {
  navy: '#2B3656',
  navyDeep: '#1B2547',
  navyLight: '#46598C',
  blue: '#5B84BF',
  violet: '#7E8FD0',
  rose: '#D98BA6',
  safe: '#5DBB9C',
  canvas: '#F3F6FC',
  surface: '#FFFFFF',
  ink: '#26304D',
  muted: '#5E6B8C',
  line: '#E1E7F0',
  tint: '#EAF1FC',
  tintInk: '#2F5A94',
  danger: '#B42318',
} as const;

export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

/** Series colours of charts, in the order the artboards use them. */
export const chart = ['#5B84BF', '#D98BA6', '#9A8FD0', '#5DBB9C'] as const;

/** Gradient stops, taken from the artboards' CSS. */
export const gradient = {
  hero: ['#2B3656', '#46598C', '#6C87B6'],
  button: ['#5B84BF', '#7E8FD0'],
  fab: ['#7FA8D8', '#E8BCC8'],
  avatar: ['#5B84BF', '#C98BA6'],
  tile: ['#EAF1FC', '#DCE7F8'],
  badgeAmber: ['#FFF0D1', '#FFE0A3'],
  badgeTeal: ['#DFF3EA', '#C3E8D8'],
  badgeBlue: ['#DCEBFA', '#C4DDF5'],
  badgeGrey: ['#EDF0F6', '#EDF0F6'],
  danger: ['#D92D20', '#B42318'],
} as const;
