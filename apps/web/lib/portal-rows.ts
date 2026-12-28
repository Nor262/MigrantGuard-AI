/** Why a collection sent by a client cannot be stored, or null when it can. */
export function invalidRows(rows: unknown, max = 500): string | null {
  if (!Array.isArray(rows) || rows.length > max) return `Mỗi mục dữ liệu tối đa ${max} dòng.`;
  const ids = new Set<string>();
  for (const row of rows) {
    if (!row || typeof row !== 'object' || Array.isArray(row)) return 'Dòng dữ liệu không hợp lệ.';
    const { id } = row as { id?: unknown };
    if (typeof id !== 'string' || !id || id.length > 64 || ids.has(id))
      return 'Mã dòng không hợp lệ hoặc bị trùng.';
    ids.add(id);
    const fields = Object.entries(row);
    if (fields.length > 40) return 'Dòng dữ liệu có quá nhiều trường.';
    for (const [key, value] of fields) {
      const ok =
        value === null ||
        typeof value === 'boolean' ||
        (typeof value === 'number' && Number.isFinite(value)) ||
        (typeof value === 'string' && value.length <= 4000);
      if (key.length > 40 || !ok) return 'Giá trị dữ liệu không hợp lệ.';
    }
  }
  return null;
}
