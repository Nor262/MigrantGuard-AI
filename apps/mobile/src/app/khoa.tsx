import { hashSecret, homeOf, logout } from '@migrantguard/app-core';
import * as LocalAuthentication from 'expo-local-authentication';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { usePortal } from '../portal/store';
import { LinkText, Night, PinPad } from '../ui/auth';
import { font } from '../ui/theme';

/** Unlocks the app, or confirms a new PIN (`set`), or turns the lock off (`off`). */
export default function Lock() {
  const { set, off } = useLocalSearchParams<{ set?: string; off?: string }>();
  const { ctx, session, unlock, notify } = usePortal();
  const router = useRouter();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const settings = ctx.db.get('settings', 'settings');
  const bio = !set && !off && Boolean(settings?.bio);

  const open = useCallback(() => {
    unlock();
    if (session)
      router.replace({
        pathname: '/r/[role]/[slug]',
        params: { role: session.role, slug: homeOf(session.role) },
      });
    else router.replace('/dang-nhap');
  }, [unlock, session, router]);

  const byBiometrics = useCallback(async () => {
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'MigrantGuard AI' });
    if (result.success) open();
  }, [open]);

  useEffect(() => {
    if (bio) void byBiometrics();
    // Ask once when the lock opens; the button below asks again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const change = (next: string) => {
    setPin(next);
    setError('');
    if (next.length < 6) return;
    const hash = hashSecret(session?.email ?? '', next);
    const fail = (text: string) => {
      setPin('');
      setError(text);
    };
    if (set) {
      if (next !== set) return fail('PIN nhập lại chưa khớp');
      ctx.db.update('settings', 'settings', { pinHash: hash });
      notify('Đã bật khóa PIN');
    } else if (hash !== settings?.pinHash) {
      return fail('PIN chưa đúng');
    } else if (off) {
      ctx.db.update('settings', 'settings', { pinHash: '', bio: false });
      notify('Đã tắt khóa PIN');
    }
    open();
  };

  return (
    <Night>
      <View style={styles.head}>
        <Image source={require('../../assets/mark.png')} style={styles.mark} resizeMode="contain" />
        <Text style={styles.title} accessibilityRole="header">
          {set ? 'Nhập lại mã PIN' : 'Nhập mã PIN'}
        </Text>
        <Text style={styles.hint}>
          {set ? 'Xác nhận PIN mới.' : off ? 'Nhập PIN để tắt khóa.' : 'Mở khóa để xem hồ sơ của bạn'}
        </Text>
        {!!error && (
          <Text style={styles.error} accessibilityRole="alert">
            {error}
          </Text>
        )}
      </View>
      <PinPad dark value={pin} onChange={change} />
      {bio && <LinkText light label="Dùng vân tay hoặc khuôn mặt" onPress={() => void byBiometrics()} />}
      {set || off ? (
        <LinkText light label="Hủy" onPress={() => router.back()} />
      ) : (
        // Forgetting the PIN: sign out, then sign in again with the password.
        <LinkText
          light
          label="Quên PIN, đăng nhập lại"
          onPress={() => {
            ctx.db.update('settings', 'settings', { pinHash: '', bio: false });
            logout(ctx.db);
            router.replace('/dang-nhap');
          }}
        />
      )}
    </Night>
  );
}

const styles = StyleSheet.create({
  head: { alignItems: 'center', gap: 10, marginTop: 24 },
  mark: { width: 72, height: 72 },
  title: { fontFamily: font.display, fontSize: 26, color: '#FFFFFF' },
  hint: { fontFamily: font.regular, fontSize: 14, color: '#C7D0EE', textAlign: 'center' },
  error: { fontFamily: font.semibold, fontSize: 13, color: '#F3C6D3' },
});
