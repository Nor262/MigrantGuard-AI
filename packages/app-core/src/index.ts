import type { Role } from './model.js';
import type { Screen } from './screen.js';
import { OPERATOR_SCREENS } from './screens/operator/index.js';
import { SPECIALIST_SCREENS } from './screens/specialist/index.js';
import { WORKER_SCREENS } from './screens/worker/index.js';

export * from './auth.js';
export { formAction, submitAction, type Ctx } from './context.js';
export * from './flow.js';
export * from './law.js';
export * from './model.js';
export * from './picker.js';
export {
  CURRENCIES,
  currenciesOf,
  LANGUAGES,
  langOf,
  setLang,
  loadRates,
  localize,
  ratesDate,
  tr,
} from './i18n/index.js';
export { renderLang, setRenderLang, translateProps } from './i18n/render.js';
export {
  createRemote,
  type Account,
  type Remote,
  type StaffRole,
  type StaffStatus,
} from './remote/account.js';
export { blankRows, recordCollections, storable } from './remote/collections.js';
export { connectBlocks, startServerSync } from './remote/connect.js';
export { messageOf, type Request } from './remote/request.js';
export { fold, queryRows, slugify, validate, type PageResult } from './query.js';
export type { Screen } from './screen.js';
export { Store, type Persistence } from './store.js';
export { seed } from './fixtures/seed.js';
export { FLOWS } from './fixtures/flows.js';

export const SCREENS: Record<Role, Screen[]> = {
  worker: WORKER_SCREENS,
  specialist: SPECIALIST_SCREENS,
  operator: OPERATOR_SCREENS,
};

/** The icon of the screen a card leads to. */
export const screenIcon = (slug?: string) =>
  Object.values(SCREENS)
    .flat()
    .find((screen) => screen.slug === slug)?.icon;
export * from './kpi-art.js';
export const homeOf = (role: Role) => SCREENS[role][0]!.slug;
export const findScreen = (role: Role, slug: string) => SCREENS[role].find((screen) => screen.slug === slug);
export * from './chart.js';
export * from './assistant.js';
export * from './table.js';
