import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useForm, useSubmit } from '../portal/useForm';
import { remote } from '../remote';
import { DONE } from '../ui/art';
import { Art, AuthFrame, Failure, Field, PrimaryButton } from '../ui/auth';

export default function Forgot() {
  const router = useRouter();
  const form = useForm();
  const [done, setDone] = useState(false);
  const { busy, failure, submit } = useSubmit();
  const text = (key: string) => String(form.values[key] ?? '').trim();
  const bind = (key: string) => ({
    value: String(form.values[key] ?? ''),
    error: form.errors[key],
    onChangeText: form.bind(key).onChange,
  });
  const toLogin = () => router.replace('/dang-nhap');

  const reset = () => {
    const errors: Record<string, string> = {};
    if (!text('email')) errors.email = 'Nhập email hoặc số điện thoại';
    if (!text('phrase')) errors.phrase = 'Nhập cụm 12 từ khôi phục';
    if (text('password').length < 10) errors.password = 'Ít nhất 10 ký tự';
    form.setErrors(errors);
    if (Object.keys(errors).length) return;
    void submit(async () => {
      await remote.resetWithPhrase(text('email'), text('phrase'), text('password'));
      setDone(true);
    });
  };

  if (done)
    return (
      <AuthFrame
        center
        title="Đã đổi mật khẩu"
        hint="Các thiết bị khác đã được đăng xuất. Hãy đăng nhập lại."
        footer={<PrimaryButton label="Đăng nhập" onPress={toLogin} />}
      >
        <Art xml={DONE} tint="#E6F6EF" />
      </AuthFrame>
    );
  return (
    <AuthFrame
      onBack={toLogin}
      title="Khôi phục bằng cụm từ"
      hint="Nhập 12 từ khôi phục đã lưu khi tạo hồ sơ."
      footer={<PrimaryButton label="Khôi phục" busy={busy} onPress={reset} />}
    >
      <Field
        label="Email hoặc số điện thoại"
        icon="mail"
        placeholder="ban@email.com"
        keyboardType="email-address"
        {...bind('email')}
      />
      <Field
        label="Cụm 12 từ khôi phục"
        multiline
        placeholder="từ1 từ2 từ3 …"
        style={{ minHeight: 90, textAlignVertical: 'top' }}
        {...bind('phrase')}
      />
      <Field label="Mật khẩu mới" icon="lock" secret placeholder="Tối thiểu 10 ký tự" {...bind('password')} />
      <Failure text={failure} />
    </AuthFrame>
  );
}
