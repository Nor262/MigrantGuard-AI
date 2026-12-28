import { color, gradient } from '@migrantguard/ui-tokens';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { t } from '../t';
import { Icon, type IconName } from './Icon';
import { font, shadow } from './theme';

export function IconButton(props: { icon: IconName; label: string; onPress: () => void; badge?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
      style={styles.iconButton}
    >
      <Icon name={props.icon} size={16} color="#33405E" />
      {!!props.badge && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{props.badge}</Text>
        </View>
      )}
    </Pressable>
  );
}

/** Bottom sheet: the app's form of every popup, always with a close button. */
export function Sheet(props: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <Modal visible={props.open} transparent animationType="slide" onRequestClose={props.onClose}>
      <KeyboardAvoidingView behavior="padding" style={styles.backdrop}>
        <Pressable style={styles.scrim} accessibilityLabel={t('close')} onPress={props.onClose} />
        <View style={styles.sheet}>
          <View style={styles.row}>
            <Text style={styles.sheetTitle} accessibilityRole="header">
              {props.title}
            </Text>
            <IconButton icon="close" label={t('close')} onPress={props.onClose} />
          </View>
          <ScrollView contentContainerStyle={styles.sheetBody} keyboardShouldPersistTaps="handled">
            {props.children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function Button(props: {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'plain' | 'danger';
  disabled?: boolean;
  small?: boolean;
}) {
  const kind = props.kind ?? 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: props.disabled }}
      disabled={props.disabled}
      onPress={props.onPress}
      style={[
        styles.button,
        props.small && styles.small,
        kind === 'plain' && styles.plain,
        props.disabled && styles.disabled,
      ]}
    >
      {kind !== 'plain' && (
        <LinearGradient
          colors={kind === 'danger' ? gradient.danger : gradient.button}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      )}
      <Text
        style={[
          styles.buttonText,
          props.small && { fontSize: 12 },
          kind === 'plain' && { color: color.tintInk },
        ]}
      >
        {props.label}
      </Text>
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: '#DDE4EF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 17,
    height: 17,
    borderRadius: 9,
    backgroundColor: color.rose,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: color.surface, fontFamily: font.bold, fontSize: 9.5 },
  backdrop: { flex: 1, justifyContent: 'flex-end' },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(27,37,71,0.45)' },
  sheet: {
    maxHeight: '88%',
    backgroundColor: color.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 18,
    paddingBottom: 28,
    gap: 12,
  },
  sheetBody: { gap: 12 },
  sheetTitle: { flex: 1, fontFamily: font.display, fontSize: 19, color: color.navyDeep },
  card: {
    backgroundColor: color.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: 'rgba(15,26,51,0.06)',
    padding: 16,
    gap: 10,
    boxShadow: shadow.card,
  },
  cardTitle: { fontFamily: font.heading, fontSize: 15.5, color: color.navyDeep },
  text: { fontFamily: font.semibold, fontSize: 13, color: color.ink },
  muted: { fontFamily: font.regular, fontSize: 12.5, color: color.muted },
  error: { fontFamily: font.medium, fontSize: 12, color: color.danger },
  button: {
    minHeight: 46,
    overflow: 'hidden',
    borderRadius: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: { minHeight: 40, paddingHorizontal: 13 },
  plain: { borderWidth: 1, borderColor: '#C9D6EC', backgroundColor: color.surface },
  disabled: { opacity: 0.45 },
  buttonText: { color: color.surface, fontFamily: font.semibold, fontSize: 13.5 },
  input: {
    minHeight: 46,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.line,
    backgroundColor: '#F4F6FB',
    paddingHorizontal: 14,
    fontFamily: font.regular,
    fontSize: 14,
    color: color.ink,
  },
});
