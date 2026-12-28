import { seed } from '../fixtures/seed.js';
import type { Role, Row } from '../model.js';

/** Collections that have their own API, per role. */
export const API_BACKED = {
  worker: ['shifts', 'expenses', 'evidence', 'channels', 'law', 'myCases', 'cases', 'caseMessages', 'grants'],
  specialist: ['cases', 'caseMessages'],
  operator: [],
} as const satisfies Record<Role, readonly string[]>;

/** Configuration and catalogues shipped with the app rather than entered by anyone. */
const SHIPPED = ['radarPolicy', 'features', 'templates', 'policies'];

/** Single records the screens edit in place, with everything personal cleared. */
const BLANK: Record<string, (name: string, sample: Row) => Row> = {
  settings: (name, sample) => ({
    ...sample,
    displayName: name,
    recordCurrency: 'VND',
    currency: 'VND',
    remit: 0,
  }),
  contracts: (_, sample) => ({ ...sample, base: 0, hourly: 0, otText: '', housing: 'Không', months: 0 }),
  scenario: (_, sample) => ({ ...sample, base: 0, otHours: 0, hourly: 0, housing: null, debt: 0, remit: 0 }),
  verification: (_, sample) => ({ ...sample, org: '', file: '', expires: '', state: 'Chưa nộp' }),
};

/** Every collection that is stored per account (or per staff team) on the server. */
export function recordCollections(role: Role): string[] {
  const apiBacked: readonly string[] = API_BACKED[role];
  return Object.keys(seed()).filter(
    (name) => name !== 'users' && name !== 'session' && !apiBacked.includes(name),
  );
}

/** What a new account starts with: no sample people, cases or figures. */
export function blankRows(collection: string, accountName: string): Row[] {
  const sample = seed()[collection] ?? [];
  const blank = BLANK[collection];
  if (blank) return sample.slice(0, 1).map((row) => blank(accountName, row));
  return SHIPPED.includes(collection) ? sample : [];
}

/** What a platform may keep on the device: for a server account, only who is signed in. */
export function storable(data: string): string {
  const db = JSON.parse(data) as Record<string, Row[]>;
  const user = db.users?.find((u) => u.id === db.session?.[0]?.userId);
  return user?.server ? JSON.stringify({ users: db.users, session: db.session, prefs: db.prefs }) : data;
}
