import { describe, expect, test } from 'vitest';
import {
  FLOWS,
  SCREENS,
  Store,
  adopt,
  currentSession,
  findScreen,
  firstStep,
  formAction,
  moveTo,
  queryRows,
  readRun,
  saveValue,
  seed,
  submitAction,
  type Action,
  type Block,
  type Ctx,
  type Role,
} from './index.js';
import { checkPay, shiftHours } from './logic.js';
import { closeCase } from './screens/specialist/common.js';
import { openCase } from './screens/worker/support.js';
import { findAnswer } from './screens/worker/legal.js';

const context = (): Ctx => ({ db: new Store(seed), now: () => new Date(2026, 11, 24) });
const ROLES: Role[] = ['worker', 'specialist', 'operator'];

function actionsOf(block: Block): Action[] {
  const rows = 'rows' in block ? block.rows.flatMap((r) => r.actions ?? []) : [];
  const items = block.type === 'list' ? block.items.flatMap((i) => i.actions ?? []) : [];
  const own = 'actions' in block ? (block.actions ?? []) : [];
  return [...own, ...rows, ...items, ...(block.type === 'form' ? [formAction(block)] : [])];
}

describe('screens', () => {
  for (const role of ROLES) {
    test(`${role}: every screen builds and every link leads somewhere`, () => {
      const ctx = context();
      expect(new Set(SCREENS[role].map((s) => s.slug)).size).toBe(SCREENS[role].length);
      for (const screen of SCREENS[role]) {
        const blocks = screen.build(ctx);
        expect(blocks.length, screen.slug).toBeGreaterThan(0);
        const links = [
          ...(screen.tabs ?? []),
          ...blocks.flatMap((b) => (b.type === 'list' ? b.items.map((i) => i.go) : [])),
          ...blocks.flatMap((b) => (b.type === 'kpis' ? b.items.map((i) => i.go) : [])),
          ...[...(screen.actions?.(ctx) ?? []), ...blocks.flatMap(actionsOf)].map((a) => a.go),
        ];
        for (const slug of links)
          if (slug) expect(findScreen(role, slug), `${screen.slug} → ${slug}`).toBeDefined();
      }
    });

    test(`${role}: every button does something or asks first, and never throws`, () => {
      for (const screen of SCREENS[role]) {
        const probe = context();
        const count = [...(screen.actions?.(probe) ?? []), ...screen.build(probe).flatMap(actionsOf)].length;
        for (let i = 0; i < count; i += 1) {
          const ctx = context();
          const action = [...(screen.actions?.(ctx) ?? []), ...screen.build(ctx).flatMap(actionsOf)][i]!;
          expect(Boolean(action.run || action.go), `${screen.slug}: ${action.label}`).toBe(true);
          const values = Object.fromEntries(
            (action.fields ?? []).map((f) => [
              f.key,
              f.type === 'bool'
                ? true
                : f.type === 'number'
                  ? String(f.min ?? 20)
                  : f.type === 'month'
                    ? '12/2026'
                    : f.type === 'period'
                      ? 'Tháng 12/2026'
                      : f.type === 'date'
                        ? '01/12/2026'
                        : f.type === 'time'
                          ? '08:00'
                          : f.type === 'email'
                            ? 'a@b.test'
                            : f.type === 'select'
                              ? (f.options?.[0] ?? '')
                              : 'thử nghiệm dài',
            ]),
          );
          const outcome = submitAction(action, values);
          if (outcome.errors) expect(outcome.errors, `${screen.slug}: ${action.label}`).toEqual({});
          if (outcome.go)
            expect(findScreen(role, outcome.go), `${action.label} → ${outcome.go}`).toBeDefined();
          screen.build(ctx);
        }
      }
    });
  }
});

describe('business flows', () => {
  test('every flow can be walked from the first step to the end', () => {
    for (const role of ROLES) {
      for (const flow of FLOWS[role]) {
        const ctx = context();
        for (let guard = 0; readRun(ctx, flow).step !== 'done'; guard += 1) {
          expect(guard, flow.code).toBeLessThan(30);
          const step = flow.steps[readRun(ctx, flow).step]!;
          for (const field of step.fields ?? [])
            saveValue(
              ctx,
              flow,
              `${step.id}.${field.key}`,
              field.type === 'select' ? (field.options?.[0] ?? 'x') : 'x',
            );
          const next = step.buttons!.findLast((b) => b.to)!.to!;
          expect(moveTo(ctx, flow, next), `${flow.code} ${step.id}`).toEqual({});
        }
        for (const step of Object.values(flow.steps)) {
          for (const link of [...(step.buttons ?? []), ...(step.alts ?? [])]) {
            if (link.to) expect(flow.steps[link.to], `${flow.code} ${step.id} → ${link.to}`).toBeDefined();
          }
        }
      }
    }
  });

  test('a required field blocks the next step and keeps the data', () => {
    const ctx = context();
    const flow = FLOWS.worker.find((f) => f.steps[firstStep(f)]!.fields?.some((x) => x.required))!;
    const errors = moveTo(ctx, flow, flow.steps[firstStep(flow)]!.buttons!.findLast((b) => b.to)!.to!);
    expect(Object.keys(errors).length).toBeGreaterThan(0);
    expect(readRun(ctx, flow).step).toBe(firstStep(flow));
  });
});

describe('account and rules', () => {
  test('only an account the server vouched for counts as signed in', () => {
    const { db } = context();
    const user = db.insert('users', { email: 'an@x.test', name: 'An', role: 'worker' });
    db.insert('session', { userId: user.id }, 'session');
    expect(currentSession(db)).toBeNull();
    adopt(db, { email: 'an@x.test', name: 'An', role: 'worker' });
    expect(currentSession(db)?.email).toBe('an@x.test');
  });

  test('a payslip is compared with the rules; a missing number is not zero', () => {
    const ctx = context();
    const contract = ctx.db.get('contracts', 'contract')!;
    const lines = checkPay(ctx.db.list('payslips')[0]!, contract, ctx.db.list('rules'));
    expect(lines.slice(0, 4).map((l) => l.status)).toEqual(['Khớp', 'Lệch', 'Vượt mức', 'Chưa đủ dữ liệu']);
    expect(checkPay({ id: 'x' }, contract, []).every((l) => l.status === 'Chưa đủ dữ liệu')).toBe(true);
  });

  test('the shift log and the money received are checked too', () => {
    const contract = { id: 'contract', base: 1000, hourly: 10 };
    const rules = [
      { id: '1', code: 'OT_01', status: 'Đang dùng', value: 1.5 },
      { id: '2', code: 'KHAU_TRU_01', status: 'Đang dùng', value: 10 },
    ];
    // 08:00 to 19:00 is 10 hours after the break: 2 hours of overtime.
    const shifts = [{ id: 's', date: '03/11/2026', start: '08:00', end: '19:00' }];
    const slip = { id: 'p', period: 'Tháng 11/2026', base: 1000, otHours: 1, otPay: 15, housing: 150 };
    const check = (more: object) =>
      checkPay({ ...slip, ...more }, contract, rules, shifts)
        .slice(4)
        .map((l) => [l.expected, l.status]);
    expect(check({ net: 865, received: 930 })).toEqual([
      [2, 'Lệch'],
      [865, 'Khớp'],
      [930, 'Khớp'],
    ]);
    expect(check({ received: 865 })[2]).toEqual([930, 'Lệch']);
    expect(checkPay(slip, { id: 'contract', base: 0, hourly: 0 }, rules)[0]!.status).toBe('Chưa đủ dữ liệu');
  });

  test('night shifts and search', () => {
    expect(shiftHours('22:00', '06:00')).toBe(7);
    expect(queryRows(['Lương', 'Giờ'], (r) => r, { text: 'luong' }).rows).toEqual(['Lương']);
  });

  test('data survives a reload', () => {
    let saved: string | null = null;
    const persistence = { load: () => saved, save: (data: string) => void (saved = data) };
    new Store(seed, persistence).insert('loans', { name: 'Mới', remaining: 1, monthly: 0 });
    expect(new Store(seed, persistence).list('loans')[0]!.name).toBe('Mới');
  });
});

test('a case travels from the worker to the specialist and back', () => {
  const ctx = context();
  const code = openCase(ctx, 'Lương tăng ca', 'Thiếu 18 giờ');
  ctx.db.update('settings', 'settings', { openCase: code, staffCase: code });
  const chat = (role: Role, slug: string) => {
    const block = findScreen(role, slug)!
      .build(ctx)
      .find((b) => b.type === 'chat');
    if (block?.type !== 'chat') throw new Error('no chat');
    return block;
  };
  const worker = () => chat('worker', 'ca-ho-tro');
  const staff = () => chat('specialist', 'ung-dung-chuyen-vien');
  const mine = () => ctx.db.list('myCases').find((c) => c.code === code)!;

  staff().send('Gửi giúp tôi phiếu lương');
  expect(mine().state).toBe('Chờ bạn');
  worker().send('Đã gửi');

  const seen = (block: ReturnType<typeof chat>) => block.messages.map((m) => `${m.from}:${m.text}`);
  expect(seen(worker())).toEqual(['them:Gửi giúp tôi phiếu lương', 'me:Đã gửi']);
  expect(seen(staff())).toEqual(['me:Gửi giúp tôi phiếu lương', 'them:Đã gửi']);

  submitAction(
    closeCase(
      ctx,
      ctx.db.list('cases').find((c) => c.code === code)!,
    ),
    {},
  );
  expect(mine().state).toBe('Đã đóng');
});

test('law is looked up for the country the worker is working in', () => {
  const ctx = context();
  ctx.db.replace('contexts', [{ id: 'c', country: 'Úc', state: 'Đang áp dụng' }]);
  const law = { keywords: 'phi moi gioi', answer: 'a', source: 's' };
  ctx.db.replace('law', [{ id: 'tw', country: 'Đài Loan', ...law }]);
  expect(findAnswer(ctx, 'phí môi giới')).toBeNull();
  ctx.db.replace('law', [{ id: 'au', country: 'Úc', ...law }]);
  expect(findAnswer(ctx, 'phí môi giới')?.id).toBe('au');
});
