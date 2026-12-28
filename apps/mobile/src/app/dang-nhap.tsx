import { type StaffRole, type StaffStatus } from '@migrantguard/app-core';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FieldInput } from '../portal/fields';
import { useEnter, useForm, useSubmit } from '../portal/useForm';
import { remote } from '../remote';
import { AuthFrame, Failure, Field, LinkText, PrimaryButton, SecondaryButton } from '../ui/auth';

const STAFF = ['Chuyên viên hỗ trợ', 'Quản trị hệ thống'];

export default function Login() {
  const router = useRouter();
  const form = useForm();
  const enter = useEnter();
  const { busy, failure, submit } = useSubmit();
  const [staff, setStaff] = useState(false);
  const [twoStep, setTwoStep] = useState(false);
  const [status, setStatus] = useState<StaffStatus>();
  const role: StaffRole = form.values.role === STAFF[1] ? 'admin' : 'specialist';
  const claim = Boolean(status && !status[role].configuredByEnv && !status[role].claimed);
  const text = (key: string) => String(form.values[key] ?? '').trim();
  const bind = (key: string) => ({
    value: String(form.values[key] ?? ''),
    error: form.errors[key],
    onChangeText: form.bind(key).onChange,
  });

  useEffect(() => {
    if (staff) remote.staffStatus().then(setStatus, () => {});
  }, [staff]);

  const signIn = () => {
    const errors: Record<string, string> = {};
    if (!text('email')) errors.email = 'Nhập email hoặc số điện thoại';
    if (!text('password')) errors.password = 'Nhập mật khẩu';
    form.setErrors(errors);
    if (!Object.keys(errors).length)
      void submit(async () =>
        enter.account(await remote.login(text('email'), text('password'), text('code'))),
      );
  };

  return (
    <AuthFrame
      onBack={() => router.replace('/chao-mung')}
      title="Chào mừng bạn quay lại"
      hint="Đăng nhập để tiếp tục hồ sơ của bạn."
      footer={<LinkText lead="Chưa có tài khoản?" label="Đăng ký" onPress={() => router.push('/dang-ky')} />}
    >
      <Field
        label="Email hoặc số điện thoại"
        icon="mail"
        placeholder="ban@email.com"
        keyboardType="email-address"
        {...bind('email')}
      />
      <Field label="Mật khẩu" icon="lock" secret placeholder="Nhập mật khẩu" {...bind('password')} />
      {twoStep && (
        <Field label="Mã xác thực hai lớp" icon="key" keyboardType="number-pad" {...bind('code')} />
      )}
      <LinkText label="Quên mật khẩu?" onPress={() => router.push('/quen-mat-khau')} />
      <Failure text={failure} />
      <PrimaryButton label="Đăng nhập" busy={busy} onPress={signIn} />
      {!twoStep && <LinkText label="Tôi có mã xác thực hai lớp" onPress={() => setTwoStep(true)} />}
      <LinkText label="Chuyên viên và quản trị" onPress={() => setStaff(!staff)} />
      {staff && (
        <>
          <FieldInput
            field={{ key: 'role', label: 'Vai trò', type: 'select', options: STAFF }}
            {...form.bind('role')}
          />
          <Field
            label={claim ? 'Mã truy cập mới (ít nhất 8 ký tự)' : 'Mã truy cập'}
            icon="key"
            secret
            {...bind('passcode')}
          />
          <SecondaryButton
            label={claim ? 'Đặt mã và đăng nhập' : 'Đăng nhập vai trò'}
            onPress={() =>
              void submit(async () =>
                enter.account(await remote.staffLogin(role, text('passcode'), claim, text('code'))),
              )
            }
          />
        </>
      )}
    </AuthFrame>
  );
}
