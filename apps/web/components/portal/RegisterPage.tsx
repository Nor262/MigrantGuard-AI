'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Lock, Mail, Shield, User } from 'lucide-react';
import { CURRENCIES, LANGUAGES, LAW_COUNTRIES, setLang } from '@migrantguard/app-core';
import { STORAGE_LANG_KEY } from '@migrantguard/i18n';
import { remote } from '@/lib/client/portal-remote';
import { AuthShell, Field, Notice } from './AuthShell';
import { useSubmit, Form, Primary, need, useEnter } from './authForm';
import { CodeBoxes, MODES, STAGES, Steps, useCountdown } from './registerParts';
import { onFirstLoad, usePortal } from './store';

export function RegisterPage() {
  const router = useRouter();
  const enter = useEnter();
  const { ctx } = usePortal();
  const submit = useSubmit();
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [code, setCode] = useState('');
  const [pending, setPending] = useState<Awaited<ReturnType<typeof remote.signup>>>();
  const [language, setLanguage] = useState('vi');
  const [country, setCountry] = useState('');
  const [currency, setCurrency] = useState('');
  const [stage, setStage] = useState<string>('working');
  const [mode, setMode] = useState<string>('local_only');
  const [saved, setSaved] = useState(false);
  const countdown = useCountdown(step === 2);
  // 0 to 4: length, letters with digits, symbols, extra length.
  const strength = [
    password.length >= 10,
    /\d/.test(password) && /\p{L}/u.test(password),
    /[^\p{L}\d]/u.test(password),
    password.length >= 14,
  ].filter(Boolean).length;

  const signup = async () => {
    setPending(await remote.signup({ contact: contact.trim(), password, displayName: name.trim() }));
    countdown.restart();
    setStep(2);
  };

  const finish = async () => {
    need([saved, 'Hãy chép cụm từ khôi phục rồi đánh dấu đã lưu.']);
    const account = pending!.account();
    await remote.saveProfile({
      language,
      stage,
      dataMode: mode,
      ...(country && { countryCode: LAW_COUNTRIES[country], currency }),
    });
    const chosen = LANGUAGES.find((l) => l.code === language)!.code;
    localStorage.setItem(STORAGE_LANG_KEY, chosen);
    setLang(ctx.db, chosen);
    onFirstLoad((db) => {
      if (currency) db.update('settings', 'settings', { recordCurrency: currency, currency });
      if (country)
        db.insert('contexts', {
          country,
          from: new Date().toLocaleDateString('en-GB').slice(3),
          state: 'Đang áp dụng',
        });
    });
    enter(account);
  };

  if (step === 1)
    return (
      <AuthShell panel="reg1" back={() => router.push('/')}>
        <div className="fw">
          <Steps at={1} />
          <h1>Tạo tài khoản</h1>
          <p className="sub">Bước 1 trên 4 · Chỉ cần để chuyên viên hỗ trợ và đồng bộ khi bạn muốn.</p>
          <Form
            submit={submit}
            onSubmit={async () => {
              need(
                [contact.trim(), 'Nhập email hoặc số điện thoại'],
                [password.length >= 10, 'Mật khẩu cần ít nhất 10 ký tự'],
                [terms, 'Bạn cần đồng ý với Điều khoản và Chính sách quyền riêng tư'],
              );
              await signup();
            }}
          >
            <Field
              id="rg_name"
              label="Tên hiển thị"
              icon={User}
              hint="Bạn có thể dùng biệt danh."
              placeholder="Không bắt buộc là tên thật"
              value={name}
              onChange={setName}
            />
            <Field
              id="rg_email"
              label="Email hoặc số điện thoại"
              icon={Mail}
              autoComplete="username"
              placeholder="ban@email.com"
              value={contact}
              onChange={setContact}
            />
            <Field
              id="rg_pw"
              label="Mật khẩu"
              icon={Lock}
              type="password"
              autoComplete="new-password"
              hint="Dùng chữ, số và ký hiệu để mạnh hơn."
              placeholder="Tối thiểu 10 ký tự"
              value={password}
              onChange={setPassword}
            />
            <div className="str" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <i key={i} className={i < strength ? (strength < 3 ? 'on1' : 'on2') : ''} />
              ))}
            </div>
            <label className="cb">
              <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} />
              <span>Tôi đồng ý với Điều khoản và Chính sách quyền riêng tư.</span>
            </label>
            <Primary busy={submit.busy}>Tiếp tục</Primary>
          </Form>
          <div className="or">hoặc</div>
          {/* shortcut: there is no account-less mode on the web yet; the design draws the choice. */}
          <button
            type="button"
            className="btn2 b2"
            onClick={() => submit.setError('Bản web chưa dùng được khi không có tài khoản.')}
          >
            Dùng chỉ trên máy, không cần tài khoản
          </button>
          <div className="swp">
            Đã có tài khoản?{' '}
            <Link className="ln" href="/portal/dang-nhap">
              Đăng nhập
            </Link>
          </div>
        </div>
      </AuthShell>
    );

  if (step === 2)
    return (
      <AuthShell panel="reg2" back={() => setStep(1)}>
        <div className="fw">
          <Steps at={2} />
          <h1>Nhập mã xác minh</h1>
          <p className="sub">Mã 6 số đã gửi tới bạn. Mã có hiệu lực trong 10 phút.</p>
          <Notice
            info
            text={pending!.code ? `Máy chủ chưa gửi tin nhắn, mã của bạn là ${pending!.code}` : ''}
          />
          <Form
            submit={submit}
            onSubmit={async () => {
              need([code.length === 6, 'Nhập đủ 6 chữ số']);
              await remote.verifyCode(contact.trim().toLowerCase(), code);
              setStep(3);
            }}
          >
            <CodeBoxes value={code} onChange={setCode} />
            <div className="row2">
              <span>
                Gửi lại mã sau{' '}
                {`${String(Math.floor(countdown.left / 60)).padStart(2, '0')}:${String(countdown.left % 60).padStart(2, '0')}`}
              </span>
              <button
                type="button"
                className="ln"
                disabled={countdown.left > 0 || submit.busy}
                onClick={() => void submit.run(signup)}
              >
                Gửi lại mã
              </button>
            </div>
            <Primary busy={submit.busy}>Xác minh</Primary>
          </Form>
          <button type="button" className="ln" onClick={() => setStep(1)}>
            Đổi email hoặc số điện thoại
          </button>
        </div>
      </AuthShell>
    );

  if (step === 3)
    return (
      <AuthShell panel="reg3">
        <div className="fw">
          <Steps at={3} />
          <h1>Bạn làm việc ở đâu?</h1>
          <p className="sub">
            Bước 3 trên 4 · Để chọn đúng gói luật. Có thể bỏ qua trường nào bạn chưa muốn nói.
          </p>
          <Form
            submit={submit}
            onSubmit={() => {
              need([country, 'Chọn quốc gia nơi làm việc'], [currency, 'Chọn tiền tệ nơi làm việc']);
              setStep(4);
            }}
          >
            <div className="fld">
              <label>Ngôn ngữ giao diện</label>
              <div className="chs">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    aria-pressed={language === l.code}
                    onClick={() => setLanguage(l.code)}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="fld">
              <label htmlFor="rg_c">Quốc gia nơi làm việc *</label>
              <div className="ip">
                <select id="rg_c" value={country} onChange={(e) => setCountry(e.target.value)}>
                  <option value="">Chọn quốc gia</option>
                  {Object.keys(LAW_COUNTRIES).map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="fld">
              <label htmlFor="rg_cur">Tiền tệ nơi làm việc *</label>
              <div className="ip">
                <select id="rg_cur" value={currency} onChange={(e) => setCurrency(e.target.value)}>
                  <option value="">Chọn tiền tệ</option>
                  {CURRENCIES.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="fld">
              <label>Bạn đang ở giai đoạn nào?</label>
              <div className="chs">
                {STAGES.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={stage === value}
                    onClick={() => setStage(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <Primary busy={submit.busy}>Tiếp tục</Primary>
          </Form>
          <button
            type="button"
            className="ln"
            onClick={() => {
              setCountry('');
              setCurrency('');
              submit.setError('');
              setStep(4);
            }}
          >
            Bỏ qua bước này
          </button>
        </div>
      </AuthShell>
    );

  if (step === 4)
    return (
      <AuthShell panel="reg4" back={() => setStep(3)}>
        <div className="fw">
          <Steps at={4} />
          <h1>Chọn cách bạn muốn dùng</h1>
          <p className="sub">Bước 4 trên 4 · Bạn có thể đổi lại trong phần Cài đặt.</p>
          {MODES.map(([value, title, text, Icon, back, color]) => (
            <button
              key={value}
              type="button"
              className="opt"
              aria-pressed={mode === value}
              onClick={() => setMode(value)}
            >
              <span className="oi" style={{ background: back, color }}>
                <Icon size={22} aria-hidden="true" />
              </span>
              <span>
                <b>{title}</b>
                <small>{text}</small>
              </span>
            </button>
          ))}
          <div className="er info">
            <Shield size={18} aria-hidden="true" />
            <span>Tiếp theo bạn sẽ lưu cụm từ khôi phục để lấy lại tài khoản khi cần.</span>
          </div>
          <button type="button" className="btn2 b1" onClick={() => setStep(5)}>
            Hoàn tất
          </button>
        </div>
      </AuthShell>
    );

  return (
    <AuthShell panel="done">
      <div className="fw okc">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small local SVG */}
        <img src="/auth/ok.svg" alt="" />
        <h1>Đã tạo xong hồ sơ</h1>
        <p className="sub">Bạn có thể bắt đầu ghi giờ làm, thêm hợp đồng hoặc hỏi trợ lý.</p>
        <div className="fld">
          <p className="font-mono text-sm rounded-xl bg-[#F3F6FC] p-3 select-all">{pending!.phrase}</p>
          <div className="hint">
            Chép 12 từ này ra nơi an toàn. Đây là cách duy nhất để đặt lại mật khẩu, và chỉ hiện một lần.
          </div>
        </div>
        <Form submit={submit} onSubmit={finish}>
          <label className="cb">
            <input type="checkbox" checked={saved} onChange={(e) => setSaved(e.target.checked)} />
            <span>Tôi đã lưu mã khôi phục</span>
          </label>
          <Primary busy={submit.busy}>Vào không gian làm việc</Primary>
        </Form>
      </div>
    </AuthShell>
  );
}
