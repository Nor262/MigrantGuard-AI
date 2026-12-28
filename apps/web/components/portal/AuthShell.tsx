'use client';

// The two-column frame and the fields of the sign-in screens.
import { useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, Eye, EyeOff, TriangleAlert, type LucideIcon } from 'lucide-react';
import { BrandMark } from '@/components/ui/BrandMark';

/** Art, title, text and dot of the left panel, per screen. */
const PANELS = {
  login: ['Hồ sơ của bạn được khóa an toàn', 'Chỉ bạn mở được. Dữ liệu mặc định ở lại trên thiết bị.', 0, 3],
  reg1: [
    'Giữ mọi bằng chứng ở một nơi',
    'Hợp đồng, phiếu lương, tin nhắn, được niêm phong theo thời gian.',
    0,
    4,
  ],
  reg2: ['Xác minh để bảo vệ tài khoản', 'Chúng tôi chỉ dùng mã này để chắc đúng là bạn.', 1, 4],
  reg3: [
    'Đúng luật, đúng nơi bạn làm',
    'Mỗi quốc gia có gói luật riêng. Chưa có dữ liệu thì ứng dụng báo rõ, không đoán.',
    2,
    4,
  ],
  reg4: [
    'Sẵn sàng trong vài giây',
    'Hồ sơ đầu tiên và bối cảnh việc làm sẽ được tạo ngay trên máy của bạn.',
    3,
    4,
  ],
  done: ['Mọi thứ đã sẵn sàng', 'Bạn có thể bỏ qua các bước còn lại và quay lại sau.', 3, 4],
  forgot: ['Đừng lo, lấy lại được', 'Dữ liệu trên máy vẫn an toàn khi bạn đổi mật khẩu.', 0, 3],
  forgot2: ['Chọn mật khẩu khó đoán', 'Dùng ít nhất 10 ký tự gồm chữ, số và ký hiệu.', 1, 3],
  forgot3: ['Tài khoản đã an toàn', 'Nếu không phải bạn đổi, hãy liên hệ hỗ trợ ngay.', 2, 3],
  recover: ['Cụm từ chỉ bạn có', 'Không ai khôi phục thay bạn được, kể cả chúng tôi.', 0, 3],
} as const;

export type Panel = keyof typeof PANELS;

export function AuthShell({
  panel,
  back,
  children,
}: {
  panel: Panel;
  back?: string | (() => void);
  children: React.ReactNode;
}) {
  const [title, text, on, count] = PANELS[panel];
  const arrow = <ChevronLeft size={18} aria-hidden="true" />;
  return (
    <main className="mg-au">
      <div className="al">
        <Link href="/" className="brandw">
          <BrandMark inverted />
        </Link>
        <div className="card2">
          {/* eslint-disable-next-line @next/next/no-img-element -- a small local SVG */}
          <img src={`/auth/${panel}.svg`} alt="" />
          <h2>{title}</h2>
          <p>{text}</p>
          <div className="dots" aria-hidden="true">
            {Array.from({ length: count }, (_, i) => (
              <i key={i} className={i === on ? 'on' : ''} />
            ))}
          </div>
        </div>
      </div>
      <div className="ar">
        {/* Holds the back button; without one it stays for the spacing but is not drawn. */}
        <div className={back ? 'atop' : 'atop bare'}>
          {typeof back === 'string' ? (
            <Link href={back} className="bkb" aria-label="Quay lại">
              {arrow}
            </Link>
          ) : back ? (
            <button type="button" className="bkb" aria-label="Quay lại" onClick={back}>
              {arrow}
            </button>
          ) : null}
        </div>
        {children}
      </div>
    </main>
  );
}

export function Notice({ text, info }: { text: string; info?: boolean }) {
  if (!text) return null;
  return (
    <div className={info ? 'er info' : 'er'} role="alert">
      <TriangleAlert size={18} aria-hidden="true" />
      <span>{text}</span>
    </div>
  );
}

type InputProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> & {
  id: string;
  label: string;
  icon: LucideIcon;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
};

export function Field({ id, label, icon: Icon, hint, type = 'text', onChange, ...input }: InputProps) {
  const [shown, setShown] = useState(false);
  const secret = type === 'password';
  return (
    <div className="fld">
      <label htmlFor={id}>{label}</label>
      <div className="ip">
        <Icon size={18} aria-hidden="true" />
        <input
          id={id}
          {...input}
          type={secret && shown ? 'text' : type}
          onChange={(e) => onChange(e.target.value)}
        />
        {secret && (
          <button
            type="button"
            className="eye"
            aria-label={shown ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            onClick={() => setShown(!shown)}
          >
            {shown ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        )}
      </div>
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}
