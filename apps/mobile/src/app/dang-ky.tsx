import { CURRENCIES, hashSecret, LAW_COUNTRIES, type Account } from '@migrantguard/app-core';
import * as LocalAuthentication from 'expo-local-authentication';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { FieldInput } from '../portal/fields';
import { onFirstLoad } from '../portal/store';
import { useEnter, useForm, useSubmit } from '../portal/useForm';
import { remote } from '../remote';
import { DONE, KEY, LOCK } from '../ui/art';
import {
  Art,
  AuthFrame,
  Failure,
  Field,
  LinkText,
  NAVY,
  PinPad,
  PrimaryButton,
  SecondaryButton,
} from '../ui/auth';
import { Icon } from '../ui/Icon';
import { font } from '../ui/theme';

const STAGES = [
  ['pre_departure', 'Trước khi sang'],
  ['contract_signing', 'Ký hợp đồng'],
  ['working', 'Đang làm việc'],
  ['wage_and_rights', 'Lương và quyền'],
  ['returning', 'Về nước'],
] as const;

type Phase = 'account' | 'code' | 'phrase' | 'profile' | 'protect' | 'pin' | 'confirm' | 'bio' | 'fin';

export default function Register() {
  const router = useRouter();
  const form = useForm();
  const enter = useEnter();
  const { busy, failure, submit } = useSubmit();
  const { height } = useWindowDimensions();
  const [phase, setPhase] = useState<Phase>('account');
  const [pending, setPending] = useState<Awaited<ReturnType<typeof remote.signup>>>();
  const [account, setAccount] = useState<Account>();
  const [pin, setPin] = useState('');
  const [first, setFirst] = useState('');
  const [bio, setBio] = useState(false);
  const [canBio, setCanBio] = useState(false);
  const text = (key: string) => String(form.values[key] ?? '').trim();
  const bind = (key: string) => ({
    value: String(form.values[key] ?? ''),
    error: form.errors[key],
    onChangeText: form.bind(key).onChange,
  });

  useEffect(() => {
    void Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()]).then(
      ([has, enrolled]) => setCanBio(has && enrolled),
      () => {},
    );
  }, []);

  const create = () => {
    const errors: Record<string, string> = {};
    if (!text('name')) errors.name = 'Nhập tên hiển thị';
    if (!text('email')) errors.email = 'Nhập email hoặc số điện thoại';
    if (text('password').length < 10) errors.password = 'Ít nhất 10 ký tự';
    if (form.values.terms !== true) errors.terms = 'Cần đồng ý để tiếp tục';
    form.setErrors(errors);
    if (Object.keys(errors).length) return;
    void submit(async () => {
      setPending(
        await remote.signup({
          contact: text('email'),
          password: text('password'),
          displayName: text('name'),
        }),
      );
      setPhase('code');
    });
  };

  const verify = () =>
    void submit(async () => {
      await remote.verifyCode(text('email').toLowerCase(), text('code'));
      setPhase('phrase');
    });

  const saveProfile = (skip: boolean) =>
    void submit(async () => {
      const country = skip ? '' : text('country');
      await remote.saveProfile({
        stage: text('stage') || 'working',
        ...(country && { countryCode: LAW_COUNTRIES[country], currency: text('currency') }),
      });
      setPhase('protect');
    });

  const typePin = (next: string) => {
    setPin(next);
    if (next.length < 6) return;
    setPin('');
    if (phase === 'pin') {
      setFirst(next);
      form.setErrors({});
      return setPhase('confirm');
    }
    if (next !== first) {
      form.setErrors({ pin: 'PIN nhập lại chưa khớp' });
      return setPhase('pin');
    }
    setPhase(canBio ? 'bio' : 'fin');
  };

  const enableBiometrics = async () => {
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'MigrantGuard AI' });
    if (!result.success) return;
    setBio(true);
    setPhase('fin');
  };

  const finish = () => {
    const country = text('country');
    const currency = text('currency');
    const pinHash = first ? hashSecret(account!.email, first) : '';
    onFirstLoad((db) => {
      db.update('settings', 'settings', {
        onboarded: true,
        pinHash,
        bio,
        ...(currency && { recordCurrency: currency, currency }),
      });
      if (country)
        db.insert('contexts', {
          country,
          from: new Date().toLocaleDateString('en-GB').slice(3),
          state: 'Đang áp dụng',
        });
    });
    enter.account(account!);
  };

  if (phase === 'account')
    return (
      <AuthFrame
        onBack={() => router.replace('/chao-mung')}
        step={1}
        title="Tạo tài khoản"
        hint="Bước 1 trên 4"
      >
        <Field
          label="Tên hiển thị"
          icon="user"
          placeholder="Không bắt buộc là tên thật"
          autoCapitalize="words"
          {...bind('name')}
        />
        <Field
          label="Email hoặc số điện thoại"
          icon="mail"
          placeholder="ban@email.com"
          keyboardType="email-address"
          {...bind('email')}
        />
        <Field label="Mật khẩu" icon="lock" secret placeholder="Tối thiểu 10 ký tự" {...bind('password')} />
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: form.values.terms === true }}
          onPress={() => form.bind('terms').onChange(form.values.terms !== true)}
          style={styles.terms}
        >
          <View style={[styles.box, form.values.terms === true && styles.checked]}>
            {form.values.terms === true && <Icon name="check" size={14} color="#FFFFFF" />}
          </View>
          <Text style={styles.termsText}>Tôi đồng ý với Điều khoản và Chính sách quyền riêng tư.</Text>
        </Pressable>
        <Failure text={form.errors.terms ?? failure} />
        <PrimaryButton label="Tiếp tục" busy={busy} onPress={create} />
        <LinkText lead="Đã có tài khoản?" label="Đăng nhập" onPress={() => router.replace('/dang-nhap')} />
      </AuthFrame>
    );

  if (phase === 'code') {
    const code = text('code');
    return (
      <AuthFrame
        onBack={() => setPhase('account')}
        step={2}
        title="Nhập mã xác minh"
        hint={
          pending!.code
            ? `Máy chủ chưa gửi được thư, mã của bạn là ${pending!.code}`
            : 'Mã 6 số đã gửi tới bạn, có hiệu lực 10 phút.'
        }
      >
        <View style={styles.boxes}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <View key={i} style={[styles.digit, i === code.length && { borderColor: '#5B84BF' }]}>
              <Text style={styles.digitText}>{code[i] ?? ''}</Text>
            </View>
          ))}
          {/* One field over the six boxes, so pasting and SMS autofill work. */}
          <TextInput
            accessibilityLabel="Mã xác nhận"
            style={styles.hidden}
            value={code}
            onChangeText={(v) => form.bind('code').onChange(v.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            autoFocus
          />
        </View>
        <Failure text={failure} />
        <PrimaryButton label="Xác minh" busy={busy} onPress={verify} />
      </AuthFrame>
    );
  }

  if (phase === 'phrase')
    return (
      <AuthFrame
        step={2}
        title="Lưu cụm từ khôi phục"
        hint="Chép 12 từ này ra nơi an toàn. Chúng chỉ hiện một lần và là cách duy nhất lấy lại mật khẩu."
        footer={
          <PrimaryButton
            label="Tôi đã lưu, tiếp tục"
            onPress={() => {
              setAccount(pending!.account());
              setPhase('profile');
            }}
          />
        }
      >
        <View style={styles.words}>
          {pending!.phrase.split(/\s+/).map((word, i) => (
            <Text key={i} selectable style={styles.word}>
              {i + 1}. {word}
            </Text>
          ))}
        </View>
      </AuthFrame>
    );

  if (phase === 'profile')
    return (
      <AuthFrame
        step={3}
        title="Bạn làm việc ở đâu?"
        hint="Để chọn đúng gói luật. Có thể bỏ qua."
        footer={
          <>
            <PrimaryButton
              label="Tiếp tục"
              busy={busy}
              onPress={() => {
                if (text('country') && !text('currency'))
                  return form.setErrors({ currency: 'Chọn tiền tệ nơi làm việc' });
                saveProfile(false);
              }}
            />
            <LinkText label="Bỏ qua" onPress={() => saveProfile(true)} />
          </>
        }
      >
        <View style={{ gap: 12 }}>
          <FieldInput
            field={{
              key: 'country',
              label: 'Quốc gia nơi làm việc',
              type: 'select',
              options: Object.keys(LAW_COUNTRIES),
            }}
            {...form.bind('country')}
          />
          <FieldInput
            field={{ key: 'currency', label: 'Tiền tệ', type: 'select', options: CURRENCIES }}
            {...form.bind('currency')}
          />
          <Text style={styles.label}>Bạn đang ở giai đoạn nào?</Text>
          <View style={styles.chips}>
            {STAGES.map(([value, label]) => {
              const on = (text('stage') || 'working') === value;
              return (
                <Pressable
                  key={value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  onPress={() => form.bind('stage').onChange(value)}
                  style={[styles.chip, on && styles.checked]}
                >
                  <Text style={[styles.chipText, on && { color: '#FFFFFF' }]}>{label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Failure text={failure} />
        </View>
      </AuthFrame>
    );

  if (phase === 'protect')
    return (
      <AuthFrame
        footer={
          <>
            <PrimaryButton label="Đặt mã PIN" onPress={() => setPhase('pin')} />
            <SecondaryButton label="Để sau" onPress={() => setPhase('fin')} />
          </>
        }
      >
        <Art xml={LOCK} tint="#E8F1FC" height={Math.min(250, height * 0.3)} />
        <Text style={styles.heading} accessibilityRole="header">
          Bảo vệ dữ liệu trên máy
        </Text>
        <Text style={styles.sub}>
          Đặt mã PIN để chỉ bạn mở được ứng dụng. Có thể dùng vân tay hoặc khuôn mặt sau đó.
        </Text>
      </AuthFrame>
    );

  if (phase === 'pin' || phase === 'confirm')
    return (
      <AuthFrame
        onBack={() => {
          setPin('');
          setPhase(phase === 'pin' ? 'protect' : 'pin');
        }}
        center
        title={phase === 'pin' ? 'Tạo mã PIN 6 số' : 'Nhập lại mã PIN'}
        hint={phase === 'pin' ? 'Bạn sẽ dùng mã này mỗi khi mở ứng dụng.' : 'Xác nhận PIN mới.'}
        footer={
          <>
            <Failure text={form.errors.pin ?? ''} />
            <PinPad value={pin} onChange={typePin} />
          </>
        }
      />
    );

  if (phase === 'bio')
    return (
      <AuthFrame
        center
        title="Mở nhanh bằng sinh trắc học"
        hint="Dùng vân tay hoặc khuôn mặt thay cho PIN. PIN vẫn là cách dự phòng."
        footer={
          <>
            <PrimaryButton label="Bật vân tay hoặc khuôn mặt" onPress={() => void enableBiometrics()} />
            <LinkText label="Không, dùng PIN" onPress={() => setPhase('fin')} />
          </>
        }
      >
        <Art xml={KEY} tint="#FDEFF3" height={Math.min(250, height * 0.3)} />
      </AuthFrame>
    );

  return (
    <AuthFrame
      center
      title="Đã sẵn sàng"
      hint="Bắt đầu bằng việc thêm hợp đồng hoặc ghi giờ làm."
      footer={<PrimaryButton label="Vào ứng dụng" onPress={finish} />}
    >
      <Art xml={DONE} tint="#E6F6EF" />
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  terms: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginBottom: 6 },
  box: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: '#B9C4DE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: { backgroundColor: NAVY, borderColor: NAVY },
  termsText: { flex: 1, fontFamily: font.regular, fontSize: 13.5, lineHeight: 20, color: '#46567F' },
  boxes: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginBottom: 16 },
  digit: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DDE3F0',
    backgroundColor: '#F9FAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitText: { fontFamily: font.display, fontSize: 24, color: NAVY },
  hidden: { ...StyleSheet.absoluteFill, opacity: 0.01 },
  words: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  word: {
    width: '47%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: '#F3F6FC',
    fontFamily: font.semibold,
    fontSize: 14,
    color: NAVY,
  },
  label: { fontFamily: font.bold, fontSize: 13, color: NAVY },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#D5DDEE',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipText: { fontFamily: font.semibold, fontSize: 13, color: '#46567F' },
  heading: {
    fontFamily: font.display,
    fontSize: 27,
    lineHeight: 33,
    color: NAVY,
    marginTop: 20,
    marginBottom: 8,
  },
  sub: { fontFamily: font.regular, fontSize: 14.5, lineHeight: 23, color: '#6B7794' },
});
