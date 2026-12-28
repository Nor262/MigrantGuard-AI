// What one role sends another. Clients only write their own records; the server does the handover.
import { randomUUID } from 'node:crypto';
import type { Row } from '@migrantguard/app-core';
import { redactPiiBeforeLlm } from '@/lib/ai/guardrails';
import type { VerifiedChannel } from '@/lib/types';

export interface Records {
  get(key: string): { version: number; rows: Row[] } | undefined;
  set(key: string, value: { version: number; rows: Row[] }): unknown;
}

const APPLICANTS = 'org:operator/applicants';
const FLAGS = 'org:operator/aiFlags';
const APPLICANT = 'app-';

function write(records: Records, key: string, change: (rows: Row[]) => Row[]) {
  const saved = records.get(key);
  records.set(key, { version: (saved?.version ?? 0) + 1, rows: change(saved?.rows ?? []) });
}

const text = (value: unknown, max = 200) => String(value ?? '').slice(0, max);

const PAPERS = ['org', 'group', 'expires', 'fileId'];

/** A specialist may submit their papers, never decide the outcome or keep it for other papers. */
export function ownVerification(before: Row[], after: Row[]): Row[] {
  const old = before[0];
  return after.slice(0, 1).map((row) => {
    if (row.state === 'Chờ xác minh') return row;
    const same = old && PAPERS.every((key) => old[key] === row[key]);
    return { ...row, state: same ? old.state! : 'Chưa nộp' };
  });
}

/** Called after a collection is saved. `before` is what was stored until now. */
export function forward(
  records: Records,
  from: { role: string; id: string; name: string },
  collection: string,
  before: Row[],
  after: Row[],
): void {
  if (from.role === 'specialist' && collection === 'verification') {
    const sent = after[0];
    if (sent?.state !== 'Chờ xác minh') return;
    if (['org', 'group', 'expires', 'state', 'fileId'].every((key) => before[0]?.[key] === sent[key])) return;
    const row: Row = {
      id: `${APPLICANT}${from.id}`,
      name: from.name,
      org: text(sent.org),
      group: text(sent.group),
      state: 'Chờ xác minh',
      expires: text(sent.expires, 10),
      note: '',
      ...(sent.fileId && { fileId: text(sent.fileId, 64) }),
    };
    write(records, APPLICANTS, (rows) => [row, ...rows.filter((r) => r.id !== row.id)].slice(0, 500));
  }

  if (from.role === 'worker' && collection === 'aiFlags') {
    const known = new Set(before.map((row) => row.id));
    const added = after
      .filter((row) => !known.has(row.id))
      .slice(0, 5)
      .map((row): Row => ({
        id: `flag-${randomUUID()}`,
        question: redactPiiBeforeLlm(text(row.question, 500)).redactedText,
        reason: text(row.reason),
        rule: '',
        state: 'Chờ',
      }));
    // shortcut: the newest 500 reports are kept; give reports their own table if that fills up.
    if (added.length) write(records, FLAGS, (rows) => [...added, ...rows].slice(0, 500));
  }

  if (from.role === 'operator' && collection === 'applicants') {
    const states = new Map(before.map((row) => [row.id, row.state]));
    for (const row of after) {
      if (!row.id.startsWith(APPLICANT) || states.get(row.id) === row.state) continue;
      const key = `${row.id.slice(APPLICANT.length)}/verification`;
      if (records.get(key)) write(records, key, (rows) => rows.map((r) => ({ ...r, state: row.state! })));
    }
  }
}

const CHANNEL_TYPE: Record<string, VerifiedChannel['type']> = {
  'Đời sống': 'emergency',
  'Pháp lý': 'embassy',
  'Tiền lương': 'ngo',
};

/** Directory entries the operators have verified, in the shape workers already read. */
export function operatorChannels(records: Records): VerifiedChannel[] {
  return (records.get('org:operator/channels')?.rows ?? [])
    .filter((row) => row.state === 'Đã xác minh')
    .map((row) => ({
      id: `op-${row.id}`,
      countryCode: '',
      countryName: text(row.country),
      name: text(row.name),
      type: CHANNEL_TYPE[String(row.kind)] ?? 'ngo',
      languages: text(row.language)
        .split(',')
        .map((l) => l.trim())
        .filter(Boolean),
      phone: text(row.contact),
      hours: text(row.hours),
      verifiedAt: '',
    }));
}
