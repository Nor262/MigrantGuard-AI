import {
  fold,
  langOf,
  logout,
  ROLE_LABEL,
  SCREENS,
  tr,
  type Role,
  type Screen,
} from '@migrantguard/app-core';
import { Preferences } from '../../../portal/Preferences';
import { color } from '@migrantguard/ui-tokens';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Frame } from '../../../portal/Frame';
import { iconOf } from '../../../portal/look';
import { hrefOf, usePortal } from '../../../portal/store';
import { Icon } from '../../../ui/Icon';
import { Button, styles as kit } from '../../../ui/kit';

export default function Menu() {
  const { role } = useLocalSearchParams<{ role: Role }>();
  const { ctx, session, notify } = usePortal();
  const router = useRouter();
  const [text, setText] = useState('');
  const [pin, setPin] = useState('');
  const lang = langOf(ctx.db);
  const locked = Boolean(ctx.db.get('settings', 'settings')?.pinHash);

  const found = SCREENS[role].filter((s) => fold(tr(lang, s.title)).includes(fold(text.trim())));
  const groups = new Map<string, Screen[]>();
  for (const screen of found) {
    const group = screen.group ?? 'Khác';
    groups.set(group, [...(groups.get(group) ?? []), screen]);
  }

  const row = (label: string, icon: ReturnType<typeof iconOf>, onPress: () => void) => (
    <Pressable
      key={label}
      accessibilityRole="link"
      style={[kit.row, { minHeight: 44, gap: 12 }]}
      onPress={onPress}
    >
      <Icon name={icon} size={18} color={color.tintInk} />
      <Text style={[kit.text, { flex: 1 }]}>{label}</Text>
      <Text style={kit.muted}>›</Text>
    </Pressable>
  );

  return (
    <Frame
      role={role}
      active="menu"
      title={tr(lang, 'Tiện ích')}
      subtitle={`${session?.name} · ${tr(lang, ROLE_LABEL[role])}`}
    >
      <TextInput
        accessibilityLabel="Tìm chức năng"
        style={kit.input}
        value={text}
        onChangeText={setText}
        placeholder="Tìm chức năng…"
        placeholderTextColor={color.muted}
      />
      <View style={[kit.card, kit.row]}>
        <Text style={[kit.text, { flex: 1 }]}>{`${tr(lang, 'Ngôn ngữ')} · ${tr(lang, 'Tiền tệ')}`}</Text>
        <Preferences />
      </View>
      <View style={kit.card}>
        {row('Tất cả quy trình', 'grid', () =>
          router.push({ pathname: '/r/[role]/quy-trinh', params: { role } }),
        )}
        {role === 'worker' && row('Kho mã hóa trên máy', 'lock', () => router.push('/kho-ma-hoa'))}
      </View>
      {[...groups].map(([group, screens]) => (
        <View key={group} style={kit.card}>
          <Text style={kit.cardTitle} accessibilityRole="header">
            {tr(lang, group)}
          </Text>
          {screens.map((s) =>
            row(tr(lang, s.title), iconOf(s.icon), () => router.push(hrefOf(role, s.slug))),
          )}
        </View>
      ))}
      {found.length === 0 && <Text style={kit.muted}>Không tìm thấy chức năng nào.</Text>}
      <View style={kit.card}>
        <Text style={kit.cardTitle}>Khóa ứng dụng bằng PIN</Text>
        <Text style={kit.muted}>
          {locked ? 'Đang bật. Mỗi lần mở ứng dụng sẽ hỏi PIN.' : 'Đặt 6 chữ số để khóa ứng dụng.'}
        </Text>
        {!locked && (
          <TextInput
            accessibilityLabel="PIN mới"
            style={kit.input}
            value={pin}
            onChangeText={setPin}
            keyboardType="number-pad"
            secureTextEntry
            maxLength={6}
          />
        )}
        <Button
          kind="plain"
          label={locked ? 'Tắt khóa PIN' : 'Bật khóa PIN'}
          onPress={() => {
            if (!locked && !/^\d{6}$/.test(pin)) return notify('PIN gồm đúng 6 chữ số');
            setPin('');
            router.push({ pathname: '/khoa', params: locked ? { off: '1' } : { set: pin } });
          }}
        />
      </View>
      <Button
        kind="danger"
        label={tr(lang, 'Đăng xuất')}
        onPress={() => {
          logout(ctx.db);
          router.replace('/dang-nhap');
        }}
      />
    </Frame>
  );
}
