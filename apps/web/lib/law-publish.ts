// Operator-written articles: approved ones become one law pack per country that workers and the assistant read.
import { LAW_COUNTRIES, LAW_TOPICS, type Row } from '@migrantguard/app-core';
import type { LawPack, LawRule } from './types';

export const OPERATOR_PACK = 'lp-op-';

/** dd/mm/yyyy or yyyy-mm-dd to yyyy-mm-dd, or null when it is not a real day. */
function isoDay(value: unknown): string | null {
  const text = String(value ?? '');
  const vi = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  const iso = vi ? `${vi[3]}-${vi[2]}-${vi[1]}` : text;
  const day = new Date(`${iso}T00:00:00Z`);
  return /^\d{4}-\d{2}-\d{2}$/.test(iso) && !Number.isNaN(day.getTime()) && day.toISOString().startsWith(iso)
    ? iso
    : null;
}

const known = (list: Record<string, string>, key: unknown) =>
  Object.hasOwn(list, String(key)) ? list[String(key)]! : null;

export function lawProblem(row: Row): string | null {
  if (!known(LAW_COUNTRIES, row.country) || !known(LAW_TOPICS, row.topic)) return 'Chọn quốc gia và chủ đề trong danh sách.';
  if (![row.title, row.summary, row.source].every((v) => String(v ?? '').trim())) return 'Điều luật cần tên, nội dung và nguồn.';
  return isoDay(row.effective) ? null : 'Ngày hiệu lực không hợp lệ.';
}

/** The stored packs with the operator's ones rebuilt from the approved rows. */
export function publishLaw(packs: LawPack[], rows: Row[], today: string): LawPack[] {
  const byCountry = new Map<string, { name: string; row: Row; rules: LawRule[] }>();
  for (const row of rows) {
    if (row.status !== 'Đang dùng' || lawProblem(row)) continue;
    const code = known(LAW_COUNTRIES, row.country)!;
    const country = byCountry.get(code) ?? { name: String(row.country), row, rules: [] };
    country.rules.push({
      id: `${OPERATOR_PACK}${row.id}`,
      jurisdiction: code,
      hierarchy: 'national',
      topic: known(LAW_TOPICS, row.topic) as LawRule['topic'],
      title: String(row.title),
      summary: String(row.summary),
      formulaText: '',
      sourceCitation: String(row.source),
      effectiveFrom: isoDay(row.effective)!,
      recordedAt: today,
    });
    byCountry.set(code, country);
  }
  const published = [...byCountry].map(([code, { name, row, rules }]): LawPack => ({
    id: `${OPERATOR_PACK}${code}`,
    countryCode: code,
    countryName: name,
    version: today,
    status: 'approved',
    effectiveFrom: rules.map((r) => r.effectiveFrom).sort()[0]!,
    recordedAt: today,
    authorId: String(row.authorId ?? ''),
    authorName: '',
    reviewer1Id: String(row.approver1 ?? ''),
    regressionPassed: false,
    tufSignature: '',
    rules,
  }));
  return [...packs.filter((p) => !p.id.startsWith(OPERATOR_PACK)), ...published];
}

/** What applies on `day`: an operator article in force replaces the shipped ones on the same topic. */
export function inForce(packs: LawPack[], day: string): LawPack[] {
  const own = new Map(
    packs
      .filter((p) => p.id.startsWith(OPERATOR_PACK))
      .map((p) => [p.countryCode, p.rules.filter((r) => r.effectiveFrom <= day)]),
  );
  return packs.map((pack) => {
    const rules = own.get(pack.countryCode);
    if (!rules) return pack;
    if (pack.id.startsWith(OPERATOR_PACK)) return { ...pack, rules };
    return { ...pack, rules: pack.rules.filter((old) => !rules.some((r) => r.topic === old.topic)) };
  });
}
