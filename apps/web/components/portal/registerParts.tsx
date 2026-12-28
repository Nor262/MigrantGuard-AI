'use client';

// Constants and small pieces of the sign-up steps.
import { useEffect, useState } from 'react';
import { Lock, RefreshCw, Users } from 'lucide-react';

export const STAGES = [
  ['pre_departure', 'Trước khi sang'],
  ['contract_signing', 'Ký hợp đồng'],
  ['working', 'Đang làm việc'],
  ['wage_and_rights', 'Lương và quyền'],
  ['returning', 'Về nước'],
] as const;

export const MODES = [
  [
    'local_only',
    'Chỉ trên thiết bị này',
    'Dữ liệu không rời khỏi máy. Không cần tài khoản.',
    Lock,
    '#E3EEFB',
    '#3F6AAE',
  ],
  [
    'with_specialist',
    'Có chuyên viên hỗ trợ',
    'Chia sẻ đúng phần bạn chọn, có thể thu hồi bất cứ lúc nào.',
    Users,
    '#FBE9EF',
    '#C2546E',
  ],
  [
    'multi_device',
    'Đồng bộ nhiều thiết bị',
    'Mã hóa đầu cuối, dùng cả điện thoại và máy tính.',
    RefreshCw,
    '#E3F5EE',
    '#2F8A6D',
  ],
] as const;

export const Steps = ({ at }: { at: number }) => (
  <div className="stpr" aria-hidden="true">
    {[1, 2, 3, 4].map((i) => (
      <i key={i} className={i <= at ? 'on' : ''} />
    ))}
  </div>
);

/** Six boxes drawn over one real input, so paste and code autofill work. */
export function CodeBoxes({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="otp">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <input key={i} readOnly tabIndex={-1} aria-hidden="true" value={value[i] ?? ''} />
      ))}
      <input
        aria-label="Mã xác minh 6 chữ số"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        maxLength={6}
        value={value}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, ''))}
        style={{ position: 'absolute', inset: 0, opacity: 0 }}
      />
    </div>
  );
}

export function useCountdown(running: boolean) {
  const [left, setLeft] = useState(600);
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [running]);
  return { left, restart: () => setLeft(600) };
}
