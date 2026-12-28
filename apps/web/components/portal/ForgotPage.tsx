'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock, Mail } from 'lucide-react';
import { remote } from '@/lib/client/portal-remote';
import { AuthShell, Field, Notice } from './AuthShell';
import { useSubmit, Form, Primary, need } from './authForm';

export function ForgotPage() {
  const router = useRouter();
  const submit = useSubmit();
  const [step, setStep] = useState<'ask' | 'phrase' | 'password' | 'done'>('ask');
  const [contact, setContact] = useState('');
  const [phrase, setPhrase] = useState('');
  const [password, setPassword] = useState('');
  const email = (
    <Field
      id="fg_email"
      label="Email hoặc số điện thoại"
      icon={Mail}
      autoComplete="username"
      placeholder="ban@email.com"
      value={contact}
      onChange={setContact}
    />
  );
  const to = (next: typeof step) => {
    submit.setError('');
    setStep(next);
  };

  if (step === 'ask')
    return (
      <AuthShell panel="forgot" back="/portal/dang-nhap">
        <div className="fw">
          <h1>Quên mật khẩu?</h1>
          <p className="sub">Nhập email hoặc số điện thoại. Chúng tôi sẽ gửi mã để đặt lại.</p>
          {/* The server never sends reset codes: the recovery phrase is the only way back in. */}
          <Form
            submit={submit}
            onSubmit={() => {
              throw new Error('Máy chủ chưa gửi mã đặt lại. Hãy dùng cụm từ khôi phục.');
            }}
          >
            {email}
            <Primary busy={submit.busy}>Gửi mã</Primary>
          </Form>
          <div className="or">hoặc</div>
          <button type="button" className="btn2 b2" onClick={() => to('phrase')}>
            Dùng cụm từ khôi phục
          </button>
        </div>
      </AuthShell>
    );

  if (step === 'phrase')
    return (
      <AuthShell panel="recover" back={() => to('ask')}>
        <div className="fw">
          <h1>Khôi phục bằng cụm từ</h1>
          <p className="sub">Nhập 12 từ khôi phục bạn đã lưu khi tạo hồ sơ.</p>
          <Form
            submit={submit}
            onSubmit={() => {
              need(
                [contact.trim(), 'Nhập email hoặc số điện thoại'],
                [phrase.trim().split(/\s+/).length === 12, 'Nhập đủ 12 từ khôi phục'],
              );
              setStep('password');
            }}
          >
            {email}
            <div className="fld">
              <label htmlFor="rc">Cụm từ khôi phục</label>
              <textarea
                id="rc"
                rows={4}
                placeholder="từ1 từ2 từ3 …"
                value={phrase}
                onChange={(e) => setPhrase(e.target.value)}
              />
              <div className="hint">Không chia sẻ cụm từ này với bất kỳ ai, kể cả chuyên viên.</div>
            </div>
            <Primary busy={submit.busy}>Khôi phục</Primary>
          </Form>
        </div>
      </AuthShell>
    );

  if (step === 'password')
    return (
      <AuthShell panel="forgot2" back={() => to('phrase')}>
        <div className="fw">
          <h1>Đặt mật khẩu mới</h1>
          <p className="sub">Mật khẩu mới thay cho mật khẩu cũ trên mọi thiết bị.</p>
          <Form
            submit={submit}
            onSubmit={async () => {
              need([password.length >= 10, 'Mật khẩu cần ít nhất 10 ký tự']);
              await remote.resetWithPhrase(contact.trim(), phrase, password);
              setStep('done');
            }}
          >
            <Field
              id="fg_pw"
              label="Mật khẩu mới"
              icon={Lock}
              type="password"
              autoComplete="new-password"
              placeholder="Tối thiểu 10 ký tự"
              value={password}
              onChange={setPassword}
            />
            <Primary busy={submit.busy}>Đổi mật khẩu</Primary>
          </Form>
        </div>
      </AuthShell>
    );

  return (
    <AuthShell panel="forgot3">
      <div className="fw okc">
        {/* eslint-disable-next-line @next/next/no-img-element -- a small local SVG */}
        <img src="/auth/ok.svg" alt="" />
        <h1>Đã đổi mật khẩu</h1>
        <p className="sub">Các thiết bị khác đã được đăng xuất. Hãy đăng nhập lại bằng mật khẩu mới.</p>
        <Notice text={submit.error} />
        <button type="button" className="btn2 b1" onClick={() => router.push('/portal/dang-nhap')}>
          Đăng nhập
        </button>
      </div>
    </AuthShell>
  );
}
