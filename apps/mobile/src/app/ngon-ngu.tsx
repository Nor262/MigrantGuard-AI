import { LANGUAGES, langOf, setLang } from '@migrantguard/app-core';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { usePortal } from '../portal/store';
import { AuthFrame, NAVY, PrimaryButton } from '../ui/auth';
import { Icon } from '../ui/Icon';
import { font } from '../ui/theme';

export default function Language() {
  const router = useRouter();
  const { ctx } = usePortal();
  const current = langOf(ctx.db);
  return (
    <AuthFrame
      onBack={() => router.replace('/gioi-thieu')}
      title="Chọn ngôn ngữ của bạn"
      hint="Bạn có thể đổi lại bất cứ lúc nào trong Cài đặt."
      footer={<PrimaryButton label="Tiếp tục" onPress={() => router.replace('/chao-mung')} />}
    >
      <View style={{ gap: 10 }}>
        {LANGUAGES.map((l) => {
          const on = l.code === current;
          return (
            <Pressable
              key={l.code}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              onPress={() => setLang(ctx.db, l.code)}
              style={[styles.row, on && styles.on]}
            >
              <Icon name="globe" size={18} color={NAVY} />
              <Text style={styles.name}>{l.label}</Text>
              {on && <Icon name="check" size={18} color={NAVY} />}
            </Pressable>
          );
        })}
      </View>
    </AuthFrame>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    minHeight: 52,
    paddingHorizontal: 18,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DDE3F0',
  },
  on: { borderColor: NAVY, backgroundColor: '#F8FAFE' },
  name: { flex: 1, fontFamily: font.semibold, fontSize: 15, color: NAVY },
});
