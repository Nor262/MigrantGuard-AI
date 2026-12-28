import type { Row } from '../model.js';
import type { Source } from './mirror.js';
import type { Call } from './request.js';

/** The parts of the worker API this app reads. */
export interface WorkerData {
  workspace: {
    workLogs: {
      id: string;
      date: string;
      startTime: string;
      endTime: string;
      note?: string;
      locked: boolean;
    }[];
    costLedger: { id: string; date: string; label: string; amountMinor: number; kind?: string }[];
    evidenceChain: {
      id: string;
      title: string;
      category: string;
      capturedAt: string;
      hash: string;
      status: string;
      fileId?: string;
    }[];
  };
  lawPacks?: {
    countryName: string;
    status: string;
    rules: { id: string; title: string; topic: string; summary: string; sourceCitation: string }[];
  }[];
  verifiedChannels?: {
    id: string;
    name: string;
    countryName: string;
    languages: string[];
    type: string;
    phone: string;
    hours: string;
  }[];
}

/** yyyy-mm-dd (or a timestamp) <-> the portal's dd/mm/yyyy. */
export const viDate = (iso: string) => iso.slice(0, 10).split('-').reverse().join('/');
export const isoDate = (vi: string) => vi.split('/').reverse().join('-');

const KINDS: Record<string, string> = {
  contract: 'Hợp đồng',
  payslip: 'Phiếu lương',
  timesheet: 'Chấm công',
  transfer: 'Chuyển tiền',
  message: 'Tin nhắn',
  correction: 'Đính chính',
};
const categoryOf = (kind: unknown) => Object.keys(KINDS).find((key) => KINDS[key] === kind) ?? 'message';

const CHANNEL_GROUP: Record<string, string> = {
  emergency: 'Đời sống',
  embassy: 'Pháp lý',
  ngo: 'Tiền lương',
  union: 'Tiền lương',
};

export function workerRows(data: WorkerData): Record<string, Row[]> {
  const { workspace } = data;
  return {
    shifts: workspace.workLogs
      .map((w) => ({
        id: w.id,
        date: viDate(w.date),
        start: w.startTime,
        end: w.endTime,
        note: w.note ?? '',
        state: w.locked ? 'Đã khóa' : 'Đã ghi',
      }))
      .reverse(),
    expenses: workspace.costLedger.map((c) => ({
      id: c.id,
      date: viDate(c.date),
      name: c.label,
      kind: c.kind ?? 'Khác',
      amount: c.amountMinor,
    })),
    evidence: workspace.evidenceChain
      .filter((e) => e.status !== 'tombstoned')
      .map((e) => ({
        id: e.id,
        name: e.title,
        kind: KINDS[e.category] ?? e.category,
        date: viDate(e.capturedAt),
        hash: e.hash.slice(0, 8),
        state: 'Đã niêm phong',
        ...(e.fileId && { fileId: e.fileId }),
      }))
      .reverse(),
    channels: (data.verifiedChannels ?? []).map((c) => ({
      id: c.id,
      name: c.name,
      country: c.countryName,
      language: c.languages.join(', '),
      kind: CHANNEL_GROUP[c.type] ?? 'Đời sống',
      hours: c.hours,
      contact: c.phone,
      state: 'Đã xác minh',
    })),
    law: (data.lawPacks ?? [])
      .filter((pack) => pack.status === 'approved')
      .flatMap((pack) =>
        pack.rules.map((rule) => ({
          id: rule.id,
          country: pack.countryName,
          topic: rule.title,
          keywords: rule.topic,
          answer: rule.summary,
          source: rule.sourceCitation,
        })),
      ),
  };
}

const shiftBody = (row: Row) => ({
  date: isoDate(String(row.date)),
  startTime: row.start,
  endTime: row.end,
  note: row.note ?? '',
});
const costBody = (row: Row) => ({
  label: row.name,
  amountMinor: Number(row.amount),
  kind: row.kind,
  date: isoDate(String(row.date)),
});

export function workerSource(call: Call): Source {
  const patch = (body: Record<string, unknown>) => call('/api/worker', 'PATCH', body);
  return {
    collections: ['shifts', 'expenses', 'evidence', 'channels', 'law'],
    load: async () => workerRows(await call<WorkerData>('/api/worker')),
    async send({ shifts, expenses, evidence }) {
      for (const row of [...shifts!.added].reverse())
        await patch({ action: 'add-shift', breakMinutes: 60, ...shiftBody(row) });
      for (const { after } of shifts!.edited)
        await patch({ action: 'update-shift', shiftId: after.id, ...shiftBody(after) });
      for (const row of shifts!.removed) await patch({ action: 'delete-shift', shiftId: row.id });
      for (const row of [...expenses!.added].reverse()) await patch({ action: 'add-cost', ...costBody(row) });
      for (const { after } of expenses!.edited)
        await patch({ action: 'update-cost', costId: after.id, ...costBody(after) });
      for (const row of expenses!.removed) await patch({ action: 'delete-cost', costId: row.id });
      for (const row of [...evidence!.added].reverse())
        await patch({
          action: 'seal-evidence',
          title: row.name,
          summary: row.name,
          category: categoryOf(row.kind),
          ...(row.fileId && { fileId: row.fileId }),
        });
      for (const row of evidence!.removed) await patch({ action: 'tombstone-evidence', evidenceId: row.id });
    },
  };
}
