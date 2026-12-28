import { clean, validate } from './query.js';
import type { Store } from './store.js';
import type { Action, Block, Field, Outcome, Row, Values } from './model.js';

export interface Ctx {
  db: Store;
  now: () => Date;
}

const two = (n: number) => String(n).padStart(2, '0');
export const today = (ctx: Ctx) => {
  const now = ctx.now();
  return `${two(now.getDate())}/${two(now.getMonth() + 1)}/${now.getFullYear()}`;
};

/** Every change leaves a line in the history shown on several screens. */
export function log(ctx: Ctx, area: string, text: string): void {
  ctx.db.insert('activity', { area, text, at: today(ctx) });
}

export const str = (row: Row | undefined, key: string): string => {
  const value = row?.[key];
  return value === null || value === undefined ? '' : String(value);
};

export const num = (row: Row | undefined, key: string): number | null => {
  const value = row?.[key];
  return typeof value === 'number' ? value : null;
};

export const fmt = (value: number): string => value.toLocaleString('vi-VN', { maximumFractionDigits: 1 });

/** Validates, then runs the action's effect. Every dialog and form goes through here. */
export function submitAction(action: Action, values: Values): Outcome {
  const fields = action.fields ?? [];
  const errors = validate(fields, values);
  if (Object.keys(errors).length) return { errors };
  return action.run?.(clean(fields, values)) ?? {};
}

/** A form block's button submits the block's own fields. */
export const formAction = (block: Extract<Block, { type: 'form' }>): Action => ({
  ...block.submit,
  fields: block.fields,
});

interface FormOptions {
  area: string;
  fields: Field[];
  label: string;
  title?: string;
  confirm?: string;
  toast?: string;
  variant?: Action['variant'];
}

export function addAction(
  ctx: Ctx,
  collection: string,
  options: FormOptions & { defaults?: Values },
): Action {
  return {
    id: `add-${collection}`,
    label: options.label,
    title: options.title ?? options.label,
    confirm: options.confirm,
    fields: options.fields,
    submitLabel: 'Lưu',
    variant: options.variant,
    run: (values) => {
      ctx.db.insert(collection, { ...options.defaults, ...values });
      log(ctx, options.area, options.title ?? options.label);
      return { toast: options.toast ?? 'Đã lưu' };
    },
  };
}

export function editAction(
  ctx: Ctx,
  collection: string,
  row: Row,
  options: Omit<FormOptions, 'label'>,
): Action {
  return {
    id: `edit-${row.id}`,
    label: 'Sửa',
    title: options.title ?? 'Sửa thông tin',
    confirm: options.confirm,
    fields: options.fields,
    initial: row,
    submitLabel: 'Lưu',
    variant: 'secondary',
    run: (values) => {
      ctx.db.update(collection, row.id, values);
      log(ctx, options.area, options.title ?? 'Sửa thông tin');
      return { toast: options.toast ?? 'Đã cập nhật' };
    },
  };
}

export function removeAction(
  ctx: Ctx,
  collection: string,
  id: string,
  options: { area: string; label?: string; confirm: string; toast?: string },
): Action {
  return {
    id: `remove-${id}`,
    label: options.label ?? 'Xóa',
    title: options.label ?? 'Xóa',
    confirm: options.confirm,
    submitLabel: options.label ?? 'Xóa',
    variant: 'danger',
    run: () => {
      ctx.db.remove(collection, id);
      log(ctx, options.area, `${options.label ?? 'Xóa'}: ${id}`);
      return { toast: options.toast ?? 'Đã xóa' };
    },
  };
}

/** A button that changes one record (approve, lock, mark read...). */
export function setAction(
  ctx: Ctx,
  collection: string,
  id: string,
  patch: Values,
  options: {
    area: string;
    label: string;
    confirm?: string;
    toast?: string;
    fields?: Field[];
    variant?: Action['variant'];
  },
): Action {
  return {
    id: `set-${collection}-${id}-${options.label}`,
    label: options.label,
    title: options.label,
    confirm: options.confirm,
    fields: options.fields,
    variant: options.variant,
    submitLabel: options.label,
    run: (values) => {
      ctx.db.update(collection, id, { ...values, ...patch });
      log(ctx, options.area, options.label);
      return { toast: options.toast ?? 'Đã cập nhật' };
    },
  };
}
