import type { Field, Values } from './model.js';

/** Lower case without Vietnamese accents, so "luong" finds "Lương". */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

export function slugify(text: string): string {
  return fold(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface PageResult<T> {
  rows: T[];
  total: number;
  page: number;
  pages: number;
}

export function queryRows<T>(
  rows: T[],
  textOf: (row: T) => string,
  query: {
    text?: string;
    filter?: string;
    groupOf?: (row: T) => string | undefined;
    page?: number;
    size?: number;
  },
): PageResult<T> {
  const needle = fold(query.text?.trim() ?? '');
  // The first filter option means "everything" when no row belongs to it.
  const grouped = query.filter !== undefined && rows.some((row) => query.groupOf?.(row) === query.filter);
  const isAll = query.filter === undefined || query.filter === 'Tất cả';
  const matched = rows.filter(
    (row) =>
      (isAll || (grouped && query.groupOf?.(row) === query.filter)) &&
      (!needle || fold(textOf(row)).includes(needle)),
  );
  const size = query.size ?? 8;
  const pages = Math.max(1, Math.ceil(matched.length / size));
  const page = Math.min(Math.max(1, query.page ?? 1), pages);
  return { rows: matched.slice((page - 1) * size, page * size), total: matched.length, page, pages };
}

export function validate(fields: Field[], values: Values): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of fields) {
    const raw = values[field.key];
    const text = typeof raw === 'string' ? raw.trim() : raw === null || raw === undefined ? '' : String(raw);
    if (field.type === 'bool') {
      if (field.required && raw !== true) errors[field.key] = `Cần đồng ý: ${field.label}`;
      continue;
    }
    if (!text) {
      if (field.required) errors[field.key] = `Nhập ${field.label.toLowerCase()}`;
      continue;
    }
    if (field.type === 'number') {
      const number = Number(text.replace(',', '.'));
      if (!Number.isFinite(number)) errors[field.key] = 'Nhập một số';
      else if (number < (field.min ?? 0)) errors[field.key] = `Không nhỏ hơn ${field.min ?? 0}`;
    }
    if (field.type === 'date' && !/^\d{2}\/\d{2}(\/\d{4})?$/.test(text))
      errors[field.key] = 'Dạng ngày/tháng/năm';
    if (field.type === 'month' && !/^(0[1-9]|1[0-2])\/\d{4}$/.test(text))
      errors[field.key] = 'Dạng tháng/năm';
    if (field.type === 'period' && !/^Tháng (0[1-9]|1[0-2])\/\d{4}$/.test(text))
      errors[field.key] = 'Ví dụ: Tháng 12/2026';
    if (field.type === 'time' && !/^([01]?\d|2[0-3]):[0-5]\d$/.test(text))
      errors[field.key] = 'Dạng giờ:phút';
    if (field.type === 'email' && !/^([^@\s]+@[^@\s]+\.[^@\s]+|\+?\d{8,15})$/.test(text))
      errors[field.key] = 'Email hoặc số điện thoại chưa đúng';
    if (field.minLength && text.length < field.minLength)
      errors[field.key] = `Cần ít nhất ${field.minLength} ký tự`;
    if (field.type === 'select' && field.options && !field.options.includes(text))
      errors[field.key] = 'Chọn một mục trong danh sách';
  }
  return errors;
}

/** Turns form strings into the values that are stored. */
export function clean(fields: Field[], values: Values): Values {
  const out: Values = {};
  for (const field of fields) {
    const raw = values[field.key];
    const text = typeof raw === 'string' ? raw.trim() : raw;
    if (field.type === 'bool') out[field.key] = text === true;
    else if (field.type === 'number')
      out[field.key] =
        text === '' || text === null || text === undefined ? null : Number(String(text).replace(',', '.'));
    else out[field.key] = text ?? '';
  }
  // The id of an uploaded document travels with the form that has a file field.
  if (values.fileId && fields.some((f) => f.type === 'file')) out.fileId = String(values.fileId);
  return out;
}
