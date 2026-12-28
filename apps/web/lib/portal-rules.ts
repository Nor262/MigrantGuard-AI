// Governance rules for what operators save: the screens only suggest them, the server decides.
import type { Row } from '@migrantguard/app-core';
import { lawProblem } from './law-publish';

export interface Actor {
  id: string;
  name: string;
}

export interface Ruling {
  rows: Row[];
  /** Why nothing may be saved. */
  problem?: string;
  /** Something the operator should know although the change was saved. */
  notice?: string;
  /** Lines for the server audit log. */
  events: string[];
}

export const RADAR_MIN_K = 5;
export const RADAR_EPSILON = { min: 0.2, max: 4 };
/** The shipped value: no number has been chosen yet. */
const EPSILON_UNSET = 'Theo chính sách đã duyệt';

/** Nobody approves their own work; `signatures` distinct people are needed for `approved`. */
const APPROVAL: Record<string, { field: string; approved: string; signatures: 1 | 2; content: string[] }> = {
  countries: { field: 'state', approved: 'Đã duyệt', signatures: 2, content: ['country', 'pack'] },
  radarPolicy: {
    field: 'state',
    approved: 'Đang áp dụng',
    signatures: 2,
    content: ['k', 'epsilon', 'cycle', 'groups'],
  },
  rules: {
    field: 'status',
    approved: 'Đang dùng',
    signatures: 1,
    content: ['code', 'name', 'version', 'value'],
  },
  policies: {
    field: 'state',
    approved: 'Đang áp dụng',
    signatures: 1,
    content: ['name', 'version', 'effective'],
  },
  lawRules: {
    field: 'status',
    approved: 'Đang dùng',
    signatures: 1,
    content: ['country', 'topic', 'title', 'summary', 'source', 'effective'],
  },
  roleChanges: { field: 'state', approved: 'Đã duyệt', signatures: 1, content: ['user', 'role'] },
};

/** History that can only grow. */
export const APPEND_ONLY = ['activity', 'incidentLog'];

const SIGNATURES = ['authorId', 'approver1', 'approver2'];

const sameRow = (a: Row, b: Row) => {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  return [...keys].every((key) => a[key] === b[key]);
};

/** dd/mm/yyyy that has not passed. */
function stillValid(date: unknown, now: Date): boolean {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(date ?? ''));
  if (!match) return false;
  return new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]) + 1) > now;
}

function radarProblem(row: Row): string | null {
  const k = Number(row.k);
  if (!Number.isInteger(k) || k < RADAR_MIN_K) return `Ngưỡng ẩn danh k không được thấp hơn ${RADAR_MIN_K}.`;
  if (row.epsilon === EPSILON_UNSET) return null;
  const epsilon = Number(String(row.epsilon).replace(',', '.'));
  return epsilon >= RADAR_EPSILON.min && epsilon <= RADAR_EPSILON.max
    ? null
    : `Ngân sách riêng tư ε phải nằm trong khoảng ${RADAR_EPSILON.min}–${RADAR_EPSILON.max}.`;
}

function appendOnly(before: Row[], after: Row[], actor: Actor): Ruling {
  const sent = new Map(after.map((row) => [row.id, row]));
  const kept = before.every((old) => {
    const row = sent.get(old.id);
    return row && sameRow(old, row);
  });
  if (!kept) return { rows: before, problem: 'Nhật ký không được sửa hoặc xóa.', events: [] };
  const known = new Set(before.map((row) => row.id));
  return { rows: after.map((row) => (known.has(row.id) ? row : { ...row, by: actor.name })), events: [] };
}

function approvals(collection: string, before: Row[], after: Row[], actor: Actor): Ruling {
  const rule = APPROVAL[collection]!;
  const stored = new Map(before.map((row) => [row.id, row]));
  const ruling: Ruling = { rows: [], events: [] };
  const refuse = (problem: string): Ruling => ({ rows: before, problem, events: ruling.events });

  for (const sent of after) {
    const old = stored.get(sent.id);
    // Signatures come from storage, never from the client.
    const row: Row = { ...sent };
    for (const key of SIGNATURES) {
      if (old?.[key] === undefined) delete row[key];
      else row[key] = old[key];
    }
    const wants = row[rule.field] === rule.approved;
    const was = old?.[rule.field] === rule.approved;
    const changed = !old || rule.content.some((key) => old[key] !== row[key]);

    if (collection === 'radarPolicy' && changed) {
      const problem = radarProblem(row);
      if (problem) return refuse(problem);
    }
    if (collection === 'lawRules' && changed) {
      const problem = lawProblem(row);
      if (problem) return refuse(problem);
    }
    if (changed) {
      if (wants)
        return refuse(
          was ? 'Bản đã duyệt không được sửa trực tiếp.' : 'Bản mới hoặc vừa sửa phải qua duyệt.',
        );
      row.authorId = actor.id;
      if (!old && collection === 'roleChanges') row.by = actor.name;
      delete row.approver1;
      delete row.approver2;
    } else if (wants && !was) {
      if (row.authorId === actor.id) return refuse('Người soạn không được tự duyệt.');
      if (rule.signatures === 2 && !row.approver1) {
        row.approver1 = actor.id;
        row[rule.field] = old[rule.field]!;
        ruling.notice = 'Đã ghi nhận chữ ký 1/2. Cần một người duyệt khác ký tiếp.';
        ruling.events.push(`Ký duyệt 1/2: ${collection}/${row.id}`);
      } else {
        if (row.approver1 === actor.id) return refuse('Cần người duyệt thứ hai khác người thứ nhất.');
        row[rule.signatures === 2 ? 'approver2' : 'approver1'] = actor.id;
        ruling.events.push(`Duyệt: ${collection}/${row.id}`);
      }
    } else if (row[rule.field] !== old[rule.field]) {
      // Sent back or withdrawn: earlier signatures no longer count.
      delete row.approver1;
      delete row.approver2;
    }
    ruling.rows.push(row);
  }
  return ruling;
}

/** An organisation or specialist is verified only with complete, unexpired papers. */
function verification(before: Row[], after: Row[], now: Date): Ruling {
  const stored = new Map(before.map((row) => [row.id, row]));
  const events: string[] = [];
  for (const row of after) {
    const old = stored.get(row.id);
    if (row.state !== 'Đã duyệt' || old?.state === 'Đã duyệt') continue;
    const complete = old && !['Cần bổ sung', 'Hết hạn'].includes(String(old.state)) && row.org && row.group;
    if (!complete || !stillValid(row.expires, now)) {
      return { rows: before, problem: 'Hồ sơ thiếu hoặc hết hạn giấy tờ, chưa thể xác minh.', events };
    }
    events.push(`Xác minh: applicants/${row.id}`);
  }
  return { rows: after, events };
}

export function govern(
  collection: string,
  before: Row[],
  after: Row[],
  actor: Actor,
  now = new Date(),
): Ruling {
  if (APPEND_ONLY.includes(collection)) return appendOnly(before, after, actor);
  if (collection in APPROVAL) return approvals(collection, before, after, actor);
  if (collection === 'applicants') return verification(before, after, now);
  return { rows: after, events: [] };
}
