import { log, today, type Ctx } from './context.js';
import type { Field, Values } from './model.js';
import { validate } from './query.js';

export interface FlowLink {
  to?: string;
  screen?: string;
  toast?: string;
}
export interface FlowStep {
  id: string;
  question?: string;
  notes?: string[];
  fields?: Field[];
  items?: { title: string; sub?: string; chip?: string }[];
  buttons?: ({ label: string } & FlowLink)[];
  alts?: ({ kind: string; text: string } & FlowLink)[];
}
export interface FlowDef {
  code: string;
  title: string;
  steps: Record<string, FlowStep>;
}

export interface FlowState {
  step: string;
  values: Values;
}

const RUNS = 'flowRuns';

export const firstStep = (flow: FlowDef): string => Object.keys(flow.steps)[0]!;
export const stepCount = (flow: FlowDef): number =>
  Object.keys(flow.steps).filter((id) => /^s\d+$/.test(id)).length;

export function readRun(ctx: Ctx, flow: FlowDef): FlowState {
  const row = ctx.db.get(RUNS, flow.code);
  const step = typeof row?.step === 'string' && flow.steps[row.step] ? row.step : firstStep(flow);
  return { step, values: row ? (JSON.parse(String(row.values)) as Values) : {} };
}

export const fieldKey = (step: FlowStep, field: Field) => `${step.id}.${field.key}`;

function write(ctx: Ctx, flow: FlowDef, state: FlowState): void {
  const values = { step: state.step, values: JSON.stringify(state.values), at: today(ctx) };
  if (ctx.db.get(RUNS, flow.code)) ctx.db.update(RUNS, flow.code, values);
  else ctx.db.insert(RUNS, values, flow.code);
}

/** Keeps what was typed, so leaving a flow half way loses nothing. */
export function saveValue(ctx: Ctx, flow: FlowDef, key: string, value: Values[string]): void {
  const state = readRun(ctx, flow);
  write(ctx, flow, { ...state, values: { ...state.values, [key]: value } });
}

/** Moves to another step. Going forward requires the step's fields; going back or sideways does not. */
export function moveTo(ctx: Ctx, flow: FlowDef, to: string): Record<string, string> {
  const state = readRun(ctx, flow);
  const step = flow.steps[state.step]!;
  const forward =
    to === 'done' || (/^s\d+$/.test(to) && Number(to.slice(1)) > Number(state.step.slice(1) || 0));
  if (forward && step.fields) {
    const fields = step.fields.map((field) => ({ ...field, key: fieldKey(step, field) }));
    const errors = validate(fields, state.values);
    if (Object.keys(errors).length) return errors;
  }
  if (!flow.steps[to]) return {};
  write(ctx, flow, { ...state, step: to });
  if (to === 'done') log(ctx, 'flow', `Hoàn tất: ${flow.title}`);
  return {};
}

export function restart(ctx: Ctx, flow: FlowDef): void {
  write(ctx, flow, { step: firstStep(flow), values: {} });
}
