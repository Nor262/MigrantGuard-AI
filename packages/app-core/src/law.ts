import type { Store } from './store.js';

// What an operator may pick when writing a law article; the server accepts nothing else.
export const LAW_COUNTRIES: Record<string, string> = {
  'Đài Loan': 'TW',
  'Hàn Quốc': 'KR',
  'Nhật Bản': 'JP',
  Malaysia: 'MY',
  Singapore: 'SG',
  'Ả Rập Xê Út': 'SA',
  Đức: 'DE',
  'Thái Lan': 'TH',
  Úc: 'AU',
  'Việt Nam': 'VN',
};

export const LAW_TOPICS = {
  'Lương tối thiểu': 'minimum_wage',
  'Làm thêm giờ': 'overtime',
  'Khấu trừ chỗ ở': 'housing_deduction',
  'Phí môi giới': 'broker_fee',
  'Giữ giấy tờ': 'passport_retention',
  'Thời hạn báo trước': 'notice_period',
} as const;

/** Where the worker says they work now; nothing is assumed when they have not said. */
export function workCountry(db: Store): string | undefined {
  return db
    .list('contexts')
    .filter((c) => c.state === 'Đang áp dụng')
    .map((c) => String(c.country))
    .find((name) => Object.hasOwn(LAW_COUNTRIES, name));
}
