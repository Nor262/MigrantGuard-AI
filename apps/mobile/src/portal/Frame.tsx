import { homeOf, langOf, SCREENS, tr, type Role } from '@migrantguard/app-core';
import { color, gradient } from '@migrantguard/ui-tokens';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, type IconName } from '../ui/Icon';
import { IconButton, Sheet, styles as kit } from '../ui/kit';
import { font, shadow } from '../ui/theme';
import { QUICK, TABS } from './nav';
import { AvatarButton } from './AvatarButton';
import { hrefOf, usePortal } from './store';

export function Frame(props: {
  role: Role;
  active: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { ctx } = usePortal();
  const router = useRouter();
  const [quick, setQuick] = useState(false);
  const { role, active } = props;
  const home = homeOf(role);
  const lang = langOf(ctx.db);
  const unread = ctx.db.list('notifications').filter((n) => n.role === role && !n.read).length;
  const urgent = SCREENS[role].some((s) => s.slug === 'an-toan');

  const tab = (label: string, icon: IconName, on: boolean, onPress: () => void) => (
    <Pressable
      key={label}
      accessibilityRole="tab"
      accessibilityState={{ selected: on }}
      style={styles.tab}
      onPress={onPress}
    >
      <Icon name={icon} size={21} color={on ? color.tintInk : '#6A7694'} />
      <Text style={[styles.label, { color: on ? color.tintInk : '#6A7694' }]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
  const tabs = TABS[role].map((t) =>
    tab(tr(lang, t.label), t.icon, active === t.slug, () => router.replace(hrefOf(role, t.slug))),
  );
  tabs.push(
    tab(tr(lang, 'Thêm'), 'gear', active === 'menu', () =>
      router.replace({ pathname: '/r/[role]/menu', params: { role } }),
    ),
  );
  if (QUICK[role].length) {
    // The raised add button sits between the second and third tab.
    tabs.splice(
      2,
      0,
      <Pressable
        key="add"
        accessibilityRole="button"
        accessibilityLabel="Thêm nhanh"
        style={styles.tab}
        onPress={() => setQuick(true)}
      >
        <LinearGradient colors={gradient.fab} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.add}>
          <Icon name="plus" size={24} color={color.surface} />
        </LinearGradient>
      </Pressable>,
    );
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'bottom']}>
      <View style={styles.header}>
        {active !== home && active !== 'menu' && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            hitSlop={10}
            onPress={() => (router.canGoBack() ? router.back() : router.replace(hrefOf(role, home)))}
          >
            <Text style={styles.back}>‹</Text>
          </Pressable>
        )}
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={2} accessibilityRole="header">
            {props.title}
          </Text>
          {!!props.subtitle && (
            <Text style={kit.muted} numberOfLines={2}>
              {props.subtitle}
            </Text>
          )}
        </View>
        {urgent && (
          <IconButton
            icon="alert"
            label="Trợ giúp khẩn"
            onPress={() => router.push(hrefOf(role, 'an-toan'))}
          />
        )}
        <IconButton
          icon="bell"
          label={`Thông báo, ${unread} chưa đọc`}
          badge={unread}
          onPress={() => router.push(hrefOf(role, 'thong-bao'))}
        />
        <AvatarButton />
      </View>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {props.children}
        </ScrollView>
      </KeyboardAvoidingView>
      <View style={styles.bar}>{tabs}</View>
      <Sheet title="Thêm nhanh" open={quick} onClose={() => setQuick(false)}>
        {QUICK[role].map((item) => (
          <Pressable
            key={item.slug}
            accessibilityRole="button"
            style={[kit.input, kit.row, { gap: 12 }]}
            onPress={() => {
              setQuick(false);
              router.push(hrefOf(role, item.slug));
            }}
          >
            <Icon name={item.icon} size={18} color={color.tintInk} />
            <Text style={kit.text}>{item.label}</Text>
          </Pressable>
        ))}
      </Sheet>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.canvas },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 10,
  },
  back: { fontSize: 30, lineHeight: 34, color: color.navyDeep, paddingRight: 4 },
  title: { fontFamily: font.display, fontSize: 24, lineHeight: 30, color: color.navyDeep },
  body: { paddingHorizontal: 16, paddingBottom: 28, gap: 12 },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
    marginBottom: 8,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 28,
    backgroundColor: color.surface,
    boxShadow: shadow.bar,
  },
  tab: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 },
  label: { fontFamily: font.semibold, fontSize: 10.5 },
  add: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginTop: -28,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadow.fab,
  },
});
