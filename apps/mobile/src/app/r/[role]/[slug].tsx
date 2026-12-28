import {
  connectBlocks,
  findScreen,
  isServerAccount,
  langOf,
  localize,
  tr,
  type Role,
} from '@migrantguard/app-core';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '../../../portal/actions';
import { BlockView } from '../../../portal/blocks';
import { remote } from '../../../remote';
import { Frame } from '../../../portal/Frame';
import { hrefOf, useOutcome, usePortal } from '../../../portal/store';
import { Button, styles as kit } from '../../../ui/kit';
import { font } from '../../../ui/theme';

export default function ScreenRoute() {
  const { role, slug } = useLocalSearchParams<{ role: Role; slug: string }>();
  const { ctx, notify, refresh } = usePortal();
  const router = useRouter();
  const onOutcome = useOutcome(role);
  const screen = findScreen(role, slug);

  if (!screen) {
    return (
      <Frame role={role} active={slug} title="Không tìm thấy trang">
        <Button label="Về trang chính" onPress={() => router.replace('/')} />
      </Frame>
    );
  }
  const lang = langOf(ctx.db);
  const actions = localize(lang, screen.actions?.(ctx));
  const built = screen.build(ctx);
  const blocks = localize(
    lang,
    isServerAccount(ctx.db) ? connectBlocks(built, { slug, role, ctx, remote, notify, refresh }) : built,
  );
  return (
    <Frame
      key={slug}
      role={role}
      active={slug}
      title={tr(lang, screen.title)}
      subtitle={screen.subtitle && tr(lang, screen.subtitle)}
    >
      {screen.tabs && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
          {screen.tabs.map((tab) => (
            <Pressable
              key={tab}
              accessibilityRole="tab"
              accessibilityState={{ selected: tab === slug }}
              style={[styles.segment, tab === slug && styles.on]}
              onPress={() => router.replace(hrefOf(role, tab))}
            >
              <Text style={[styles.segmentText, tab === slug && { color: '#FFFFFF' }]}>
                {tr(lang, findScreen(role, tab)?.title ?? '')}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      )}
      {!!actions?.length && (
        <View style={kit.wrap}>
          {actions.map((a) => (
            <ActionButton key={a.id} action={a} onOutcome={onOutcome} small />
          ))}
        </View>
      )}
      {slug === 'kho-bang-chung' && (
        <Button kind="plain" label="Mở kho mã hóa trên máy" onPress={() => router.push('/kho-ma-hoa')} />
      )}
      {blocks.map((block, i) => (
        <BlockView
          key={`${block.type}-${'id' in block ? block.id : i}`}
          block={block}
          role={role}
          onOutcome={onOutcome}
        />
      ))}
    </Frame>
  );
}

const styles = StyleSheet.create({
  segment: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#E2E8F4',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 13,
    minHeight: 36,
    justifyContent: 'center',
  },
  on: { backgroundColor: '#2B3656', borderColor: '#2B3656' },
  segmentText: { fontFamily: font.semibold, fontSize: 12, color: '#5E6B8C' },
});
