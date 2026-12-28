// Sorting, and CSV in and out, for the portal's tables.
import type { Field, Values } from './model.js';

/** A cell as something to order by: dd/mm/yyyy by date, "1.045,5 TWD" by number, else text. */
function orderKey(cell: string): number | string {
  const date = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(cell);
  if (date) return Number(date[3]! + date[2]! + date[1]!);
  const number = /^-?\d{1,3}(\.\d{3})*(,\d+)?|^-?\d+(,\d+)?/.exec(cell);
  return number ? Number(number[0].replace(/\./g, '').replace(',', '.')) : cell;
}

export function compareCells(a: string, b: string): number {
  const [x, y] = [orderKey(a), orderKey(b)];
  return typeof x === 'number' && typeof y === 'number' ? x - y : String(a).localeCompare(String(b), 'vi');
}

// A leading = + - @ would be run as a formula by a spreadsheet.
const quote = (cell: string) => `"${(/^[=+\-@]/.test(cell) ? `'${cell}` : cell).replace(/"/g, '""')}"`;

export const toCsv = (rows: string[][]) => rows.map((row) => row.map(quote).join(',')).join('\r\n');

export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  const source = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < source.length; i++) {
    const c = source[i]!;
    if (quoted) {
      if (c === '"' && source[i + 1] === '"') cell += source[++i];
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',' || c === '\n') {
      row.push(cell);
      cell = '';
      if (c === '\n') {
        rows.push(row);
        row = [];
      }
    } else cell += c;
  }
  if (cell || row.length) rows.push([...row, cell]);
  return rows.filter((r) => r.some((value) => value.trim()));
}

/** CSV lines as form values, matched by the header: a column is a field's label or key. */
export function csvValues(text: string, fields: Field[]): Values[] {
  const [head = [], ...lines] = parseCsv(text);
  const keys = head.map((name) => {
    const wanted = name.trim().toLowerCase();
    return fields.find((f) => f.key.toLowerCase() === wanted || f.label.toLowerCase() === wanted)?.key;
  });
  if (!keys.some(Boolean)) return [];
  return lines.map((line) =>
    Object.fromEntries(keys.flatMap((key, i) => (key ? [[key, line[i]?.trim() ?? '']] : []))),
  );
}
