// What each account keeps behind the portal screens that have no dedicated API.
import type { Row } from '@migrantguard/app-core';

export interface RecordSet {
  version: number;
  rows: Row[];
}

const globalForRecords = globalThis as unknown as { __mgPortalRecords?: Map<string, RecordSet> };

/** Keyed by `owner/collection`. */
export const portalRecords = () => (globalForRecords.__mgPortalRecords ??= new Map<string, RecordSet>());
