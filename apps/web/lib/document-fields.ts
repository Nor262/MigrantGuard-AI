// What the reader found in a contract or payslip, as the values the forms expect.
const first = (pairs: [string, string][], name: string) => pairs.find(([field]) => field === name)?.[1];

/** "30,000 TWD", "NT$30.000" or "30,000.50" -> a plain number. */
function amount(text: string | undefined): string | undefined {
  const digits = text?.replace(/[^\d.,]/g, '').replace(/^[.,]+|[.,]+$/g, '');
  if (!digits) return undefined;
  const decimals = /[.,](\d{1,2})$/.exec(digits);
  const whole = (decimals ? digits.slice(0, decimals.index) : digits).replace(/[.,]/g, '');
  return String(Number(decimals ? `${whole}.${decimals[1]}` : whole));
}

function hours(text: string | undefined): string | undefined {
  const found = /\d+(?:[.,]\d+)?/.exec(text ?? '');
  return found ? String(Number(found[0].replace(',', '.'))) : undefined;
}

/** yyyy-mm-dd, yyyy年m月d日, dd/mm/yyyy or d.m.yyyy -> [year, month]. */
function monthOf(text: string | undefined): [number, number] | undefined {
  const parts = text?.match(/\d+/g);
  if (parts?.length !== 3) return undefined;
  const year = parts[0]!.length === 4 ? Number(parts[0]) : Number(parts[2]);
  const month = Number(parts[1]);
  return year > 1900 && month >= 1 && month <= 12 ? [year, month] : undefined;
}

export function formValues(pairs: [string, string][]): Record<string, string> {
  const start = monthOf(first(pairs, 'start_date'));
  const end = monthOf(first(pairs, 'end_date'));
  const months = start && end ? (end[0] - start[0]) * 12 + end[1] - start[1] : 0;
  const values = {
    base: amount(first(pairs, 'base_salary')),
    otHours: hours(first(pairs, 'overtime_hours')),
    otPay: amount(first(pairs, 'overtime_pay')),
    housing: amount(first(pairs, 'accommodation_fee')),
    net: amount(first(pairs, 'net_pay')),
    months: months > 0 ? String(months) : undefined,
  };
  return Object.fromEntries(Object.entries(values).filter((entry): entry is [string, string] => !!entry[1]));
}
