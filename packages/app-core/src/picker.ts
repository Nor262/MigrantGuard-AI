// Shared by the web and mobile date, month and time pickers. Stored values stay the text the forms use.
export const PERIOD_PREFIX = 'Tháng ';
const pad = (n: number) => String(n).padStart(2, '0');

export type PickerKind = 'date' | 'month' | 'period' | 'time';

export const PICKER_PLACEHOLDER: Record<PickerKind, string> = {
  date: 'ngày/tháng/năm',
  month: 'tháng/năm',
  period: 'Tháng 12/2026',
  time: 'giờ:phút',
};

/** What a typed value points at; anything unreadable falls back to `now`. */
export function readPicked(text: string, now: Date) {
  const date = /^(\d{2})\/(\d{2})(?:\/(\d{4}))?$/.exec(text);
  const month = /(\d{2})\/(\d{4})$/.exec(text);
  const time = /^(\d{1,2}):(\d{2})$/.exec(text);
  const m = Number(date?.[2] ?? month?.[1] ?? 0);
  const valid = m >= 1 && m <= 12;
  return {
    day: date ? Number(date[1]) : 0,
    month: valid ? m : now.getMonth() + 1,
    year: valid ? Number(date ? (date[3] ?? now.getFullYear()) : month![2]) : now.getFullYear(),
    hour: time ? Number(time[1]) : null,
    minute: time ? Number(time[2]) : null,
  };
}

/** The days of a month in weeks that start on Monday; null pads the first week. */
export function monthGrid(year: number, month: number): (number | null)[] {
  const lead = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const days = new Date(year, month, 0).getDate();
  return [...Array<null>(lead).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)];
}

export function shiftMonth(year: number, month: number, by: number) {
  const date = new Date(year, month - 1 + by, 1);
  return { year: date.getFullYear(), month: date.getMonth() + 1 };
}

export const dateText = (year: number, month: number, day: number) => `${pad(day)}/${pad(month)}/${year}`;
export const monthText = (year: number, month: number) => `${pad(month)}/${year}`;
export const timeText = (hour: number, minute: number) => `${pad(hour)}:${pad(minute)}`;

export const HOURS = Array.from({ length: 24 }, (_, i) => i);
/** Five-minute steps; any other minute can still be typed. */
export const MINUTES = Array.from({ length: 12 }, (_, i) => i * 5);

/** Month and weekday names from the platform, so they need no translation table. */
export function calendarNames(lang: string) {
  const name = (options: Intl.DateTimeFormatOptions, date: Date) =>
    new Intl.DateTimeFormat(lang, options).format(date);
  return {
    // 1 January 2024 was a Monday.
    weekdays: Array.from({ length: 7 }, (_, i) => name({ weekday: 'short' }, new Date(2024, 0, i + 1))),
    months: Array.from({ length: 12 }, (_, i) => name({ month: 'short' }, new Date(2024, i, 1))),
    title: (year: number, month: number) =>
      name({ month: 'long', year: 'numeric' }, new Date(year, month - 1, 1)),
  };
}
