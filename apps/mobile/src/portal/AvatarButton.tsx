import { isServerAccount, messageOf } from '@migrantguard/app-core';
import { color } from '@migrantguard/ui-tokens';
import * as DocumentPicker from 'expo-document-picker';
import { useEffect, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { remote } from '../remote';
import { Button, Sheet } from '../ui/kit';
import { font } from '../ui/theme';
import { usePortal } from './store';

interface Avatar {
  url: string | null;
  enabled: boolean;
}

const asDataUrl = async (uri: string) => {
  const blob = await (await fetch(uri)).blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Không đọc được ảnh'));
    reader.readAsDataURL(blob);
  });
};

/** The server account's picture, and where to change it. Nothing shows until the server can store one. */
export function AvatarButton() {
  const { ctx, session, notify } = usePortal();
  const email = session && isServerAccount(ctx.db) ? session.email : '';
  const [state, setState] = useState<Avatar & { email: string }>({ url: null, enabled: false, email: '' });
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!email || !remote.signedIn()) return;
    let stale = false;
    remote.call<Avatar>('/api/avatar').then(
      (found) => !stale && setState({ ...found, email }),
      () => {},
    );
    return () => {
      stale = true;
    };
  }, [email]);

  if (!session) return null;
  const stored = Boolean(email) && state.email === email && state.enabled;

  const save = async (image: () => Promise<string | null>) => {
    setOpen(false);
    try {
      const picked = await image();
      const saved = await remote.call<Avatar>('/api/avatar', 'POST', { image: picked });
      setState({ ...saved, email });
      notify(saved.url ? 'Đã đổi ảnh đại diện' : 'Đã xóa ảnh đại diện');
    } catch (error) {
      notify(messageOf(error));
    }
  };

  const pick = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ['image/jpeg', 'image/png', 'image/webp'],
    });
    const file = result.assets?.[0];
    if (file) await save(() => asDataUrl(file.uri));
  };

  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Ảnh đại diện"
        hitSlop={6}
        disabled={!stored}
        onPress={() => setOpen(true)}
      >
        {stored && state.url ? (
          <Image source={{ uri: state.url }} style={styles.picture} />
        ) : (
          <View style={[styles.picture, styles.empty]}>
            <Text style={styles.initials}>
              {session!.name
                .split(' ')
                .slice(-2)
                .map((w) => w[0])
                .join('')}
            </Text>
          </View>
        )}
      </Pressable>
      <Sheet title="Ảnh đại diện" open={open} onClose={() => setOpen(false)}>
        <Button label="Đổi ảnh đại diện" onPress={() => void pick()} />
        {state.url && <Button label="Xóa ảnh đại diện" onPress={() => void save(async () => null)} />}
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  picture: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: '#FFFFFF' },
  empty: { alignItems: 'center', justifyContent: 'center', backgroundColor: color.navy },
  initials: { fontFamily: font.semibold, fontSize: 12, color: color.surface },
});
