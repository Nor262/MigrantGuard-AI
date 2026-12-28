'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { KeyRound, Lock, Mail } from 'lucide-react';
import { type StaffRole, type StaffStatus } from '@migrantguard/app-core';
import { remote } from '@/lib/client/portal-remote';
import { AuthShell, Field, Notice } from './AuthShell';
import { useSubmit, Form, Primary, need, useEnter } from './authForm';

function StaffLogin() {
  const enter = useEnter();
  const submit = useSubmit();
  const [role, setRole] = useState<StaffRole>('specialist');
  const [passcode, setPasscode] = useState('');
  const [code, setCode] = useState('');
  const [status, setStatus] = useState<StaffStatus>();
  const claim = Boolean(status && !status[role].configuredByEnv && !status[role].claimed);
  useEffect(() => {
    remote.staffStatus().then(setStatus, () => {});
  }, []);
  return (
    <>
      <h1>Chuyên viên và quản trị</h1>
      <Form
        submit={submit}
        onSubmit={async () => {
          need([passcode, 'Nhập mã truy cập']);
          enter(await remote.staffLogin(role, passcode, claim, code.trim()));
        }}
      >
        <div className="chs">
          {(['specialist', 'admin'] as const).map((value) => (
            <button key={value} type="button" aria-pressed={role === value} onClick={() => setRole(value)}>
              {value === 'admin' ? 'Quản trị hệ thống' : 'Chuyên viên hỗ trợ'}
            </button>
          ))}
        </div>
        <Notice
          info
          text={
            claim
              ? 'Máy chủ chưa đặt mã cho vai trò này. Mã bạn nhập (ít nhất 8 ký tự) sẽ thành mã truy cập.'
              : ''
          }
        />
        <Field
          id="st_pass"
          label="Mã truy cập"
          icon={Lock}
          type="password"
          value={passcode}
          onChange={setPasscode}
        />
        <Field
          id="st_code"
          label="Mã xác thực hai lớp (nếu đã bật)"
          icon={KeyRound}
          inputMode="numeric"
          value={code}
          onChange={setCode}
        />
        <Primary busy={submit.busy}>{claim ? 'Đặt mã và đăng nhập' : 'Đăng nhập vai trò'}</Primary>
      </Form>
    </>
  );
}

export function LoginPage() {
  const enter = useEnter();
  const submit = useSubmit();
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [remember, setRemember] = useState(true);
  const [askCode, setAskCode] = useState(false);
  const [staff, setStaff] = useState(false);

  if (staff)
    return (
      <AuthShell panel="login" back={() => setStaff(false)}>
        <div className="fw">
          <StaffLogin />
        </div>
      </AuthShell>
    );

  return (
    <AuthShell panel="login">
      <div className="fw">
        <h1>Chào mừng bạn quay lại</h1>
        <p className="sub">Đăng nhập để tiếp tục hồ sơ của bạn.</p>
        <Form
          submit={submit}
          onSubmit={async () => {
            need([contact.trim(), 'Nhập email hoặc số điện thoại'], [password, 'Nhập mật khẩu']);
            try {
              enter(await remote.login(contact.trim(), password, code.trim(), remember));
            } catch (failure) {
              if (String(failure).includes('xác thực hai lớp')) setAskCode(true);
              throw failure;
            }
          }}
        >
          <Field
            id="lg_email"
            label="Email hoặc số điện thoại"
            icon={Mail}
            autoComplete="username"
            placeholder="ban@email.com"
            value={contact}
            onChange={setContact}
          />
          <Field
            id="lg_pw"
            label="Mật khẩu"
            icon={Lock}
            type="password"
            autoComplete="current-password"
            placeholder="Nhập mật khẩu"
            value={password}
            onChange={setPassword}
          />
          {askCode && (
            <Field
              id="lg_code"
              label="Mã xác thực hai lớp"
              icon={KeyRound}
              inputMode="numeric"
              autoComplete="one-time-code"
              value={code}
              onChange={setCode}
            />
          )}
          <div className="row2">
            <label className="cb">
              <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
              <span>Ghi nhớ trên thiết bị này</span>
            </label>
            <Link className="ln" href="/portal/quen-mat-khau">
              Quên mật khẩu?
            </Link>
          </div>
          <Primary busy={submit.busy}>Đăng nhập</Primary>
        </Form>
        <div className="or">hoặc</div>
        <div className="alt">
          {/* shortcut: passkey and Google sign-in are drawn but not built; wire them when a provider exists. */}
          <button
            type="button"
            className="btn2 b2"
            onClick={() => submit.setError('Đăng nhập bằng Passkey chưa được bật. Hãy dùng mật khẩu.')}
          >
            <KeyRound size={18} aria-hidden="true" /> Dùng khóa Passkey
          </button>
          <button
            type="button"
            className="btn2 b2"
            onClick={() => submit.setError('Đăng nhập bằng Google chưa được bật. Hãy dùng mật khẩu.')}
          >
            Google
          </button>
        </div>
        <div className="swp">
          Chưa có tài khoản?{' '}
          <Link className="ln" href="/portal/dang-ky">
            Đăng ký
          </Link>
        </div>
        <button type="button" className="ln" onClick={() => setStaff(true)}>
          Chuyên viên và quản trị đăng nhập
        </button>
      </div>
    </AuthShell>
  );
}
