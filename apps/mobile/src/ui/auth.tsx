// The pieces of the design's opening screens (APP_Auth): frame, buttons, fields, art, PIN pad.
import { color } from '@migrantguard/ui-tokens';
import { LinearGradient } from 'expo-linear-gradient';
import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { Icon, type IconName } from './Icon';
import { font } from './theme';

export const NAVY = '#2B3656';
const NIGHT = ['#2B3656', '#343F5C', '#5470A8'] as const;

/** A white screen: back or skip on top, the content, and buttons held to the bottom. */
export function AuthFrame(props: {
  onBack?: () => void;
  onSkip?: () => void;
  /** Filled segments of the four-part sign-up bar. */
  step?: number;
  title?: string;
  hint?: string;
  center?: boolean;
  footer?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
          {(props.onBack || props.onSkip) && (
            <View style={styles.top}>
              {props.onBack && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Quay lại"
                  onPress={props.onBack}
                  style={styles.backButton}
                >
                  <Icon name="back" size={18} color={NAVY} />
                </Pressable>
              )}
              <View style={{ flex: 1 }} />
              {props.onSkip && (
                <Pressable accessibilityRole="button" onPress={props.onSkip} hitSlop={10}>
                  <Text style={styles.skip}>Bỏ qua</Text>
                </Pressable>
              )}
            </View>
          )}
          {!!props.step && (
            <View style={styles.progress} accessibilityLabel={`Bước ${props.step} trên 4`}>
              {[1, 2, 3, 4].map((i) => (
                <View key={i} style={[styles.segment, i <= props.step! && { backgroundColor: '#8A8CCB' }]} />
              ))}
            </View>
          )}
          {!!props.title && !props.center && (
            <Text style={styles.title} accessibilityRole="header">
              {props.title}
            </Text>
          )}
          {!!props.hint && !props.center && <Text style={styles.hint}>{props.hint}</Text>}
          {props.children}
          {props.center && (
            <>
              <Text style={[styles.title, styles.middle]} accessibilityRole="header">
                {props.title}
              </Text>
              <Text style={[styles.hint, styles.middle]}>{props.hint}</Text>
            </>
          )}
          <View style={{ flex: 1, minHeight: 16 }} />
          {props.footer}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** The dark screens: splash and lock. */
export function Night({ children }: { children: ReactNode }) {
  return (
    <LinearGradient colors={NIGHT} locations={[0, 0.55, 1]} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1, padding: 24 }}>{children}</SafeAreaView>
    </LinearGradient>
  );
}

export function PrimaryButton(props: { label: string; onPress: () => void; busy?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy: props.busy }}
      disabled={props.busy}
      onPress={props.onPress}
      style={({ pressed }) => [styles.button, styles.primary, (pressed || props.busy) && { opacity: 0.8 }]}
    >
      <LinearGradient
        colors={['#2B3656', '#46598C']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Text style={[styles.buttonText, { color: color.surface }]}>
        {props.busy ? 'Đang xử lý…' : props.label}
      </Text>
    </Pressable>
  );
}

export function SecondaryButton(props: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={props.onPress}
      style={({ pressed }) => [styles.button, styles.secondary, pressed && { opacity: 0.8 }]}
    >
      <Text style={styles.buttonText}>{props.label}</Text>
    </Pressable>
  );
}

export function LinkText(props: { label: string; onPress: () => void; lead?: string; light?: boolean }) {
  return (
    <Pressable accessibilityRole="button" onPress={props.onPress} hitSlop={8} style={styles.link}>
      <Text style={styles.linkLead}>
        {!!props.lead && <Text>{props.lead} </Text>}
        <Text style={[styles.linkText, props.light && { color: '#DCE3FB' }]}>{props.label}</Text>
      </Text>
    </Pressable>
  );
}

export function Failure({ text }: { text: string }) {
  if (!text) return null;
  return (
    <Text style={styles.failure} accessibilityRole="alert">
      {text}
    </Text>
  );
}

export function Field(
  props: TextInputProps & { label: string; icon?: IconName; secret?: boolean; error?: string },
) {
  const { label, icon, secret, error, style, ...input } = props;
  const [shown, setShown] = useState(false);
  return (
    <View style={{ gap: 7, marginBottom: 14 }}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.field, !!error && { borderColor: color.danger }]}>
        {icon && <Icon name={icon} size={18} color="#8A96B5" />}
        <TextInput
          accessibilityLabel={label}
          placeholderTextColor="#8A96B5"
          autoCapitalize="none"
          secureTextEntry={secret && !shown}
          style={[styles.input, style]}
          {...input}
        />
        {secret && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Hiện mật khẩu"
            accessibilityState={{ selected: shown }}
            onPress={() => setShown(!shown)}
            hitSlop={10}
          >
            <Icon name="eye" size={18} color={shown ? NAVY : '#8A96B5'} />
          </Pressable>
        )}
      </View>
      {!!error && <Text style={styles.failure}>{error}</Text>}
    </View>
  );
}

/** One of the design's drawings on its tinted card. */
export function Art({ xml, tint, height = 310 }: { xml: string; tint: string; height?: number }) {
  return (
    <View style={[styles.art, { backgroundColor: tint, height }]} accessibilityElementsHidden>
      <SvgXml xml={xml} width="92%" height="88%" />
    </View>
  );
}

export function Dots({ count, at }: { count: number; at: number }) {
  return (
    <View style={styles.dots} accessibilityLabel={`Trang ${at + 1}/${count}`}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[styles.dot, i === at && { width: 26, backgroundColor: NAVY }]} />
      ))}
    </View>
  );
}

/** Six circles and the number pad. */
export function PinPad(props: { value: string; onChange: (value: string) => void; dark?: boolean }) {
  const ink = props.dark ? color.surface : NAVY;
  const press = (key: string) =>
    props.onChange(key === 'del' ? props.value.slice(0, -1) : (props.value + key).slice(0, 6));
  return (
    <>
      <View style={styles.pins} accessibilityLabel={`PIN ${props.value.length}/6`}>
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <View
            key={i}
            style={[styles.pin, { borderColor: ink }, i < props.value.length && { backgroundColor: ink }]}
          />
        ))}
      </View>
      <View style={{ flex: 1, minHeight: 16 }} />
      <View style={styles.pad}>
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'del'].map((key, i) =>
          key === '' ? (
            <View key={i} style={styles.keySpace} />
          ) : (
            <Pressable
              key={i}
              accessibilityRole="button"
              accessibilityLabel={key === 'del' ? 'Xóa' : key}
              onPress={() => press(key)}
              style={({ pressed }) => [
                styles.key,
                key === 'del' && { backgroundColor: 'transparent' },
                pressed && { opacity: 0.6 },
              ]}
            >
              {key === 'del' ? (
                <Icon name="erase" size={22} color={ink} />
              ) : (
                <Text style={styles.keyText}>{key}</Text>
              )}
            </Pressable>
          ),
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.surface },
  body: { flexGrow: 1, paddingHorizontal: 24, paddingTop: 10, paddingBottom: 26 },
  top: { flexDirection: 'row', alignItems: 'center', minHeight: 42, marginBottom: 8 },
  backButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#F3F6FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  skip: { fontFamily: font.semibold, fontSize: 14, color: '#6B7794', padding: 8 },
  progress: { flexDirection: 'row', gap: 6, marginTop: 6 },
  segment: { flex: 1, height: 5, borderRadius: 3, backgroundColor: '#E3E9F5' },
  title: {
    fontFamily: font.display,
    fontSize: 29,
    lineHeight: 35,
    color: NAVY,
    marginTop: 14,
    marginBottom: 8,
  },
  hint: { fontFamily: font.regular, fontSize: 14.5, lineHeight: 23, color: '#6B7794', marginBottom: 18 },
  middle: { textAlign: 'center' },
  button: {
    minHeight: 56,
    borderRadius: 18,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    marginTop: 10,
  },
  primary: { boxShadow: '0 14px 28px -12px rgba(43,54,86,0.7)' },
  secondary: { backgroundColor: '#F3F6FC', borderWidth: 1.5, borderColor: '#D5DDEE' },
  buttonText: { fontFamily: font.bold, fontSize: 16, color: NAVY },
  link: { alignSelf: 'center', paddingVertical: 10, marginTop: 4 },
  linkLead: { fontFamily: font.regular, fontSize: 13.5, color: '#6B7794', textAlign: 'center' },
  linkText: { fontFamily: font.bold, color: '#2F5A94' },
  failure: { fontFamily: font.medium, fontSize: 12.5, color: color.danger, marginBottom: 6 },
  label: { fontFamily: font.bold, fontSize: 13, color: NAVY },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 54,
    paddingHorizontal: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#DDE3F0',
    backgroundColor: '#F9FAFE',
  },
  input: { flex: 1, fontFamily: font.regular, fontSize: 15, color: NAVY, paddingVertical: 12 },
  art: { borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  dots: { flexDirection: 'row', gap: 6, justifyContent: 'center', marginTop: 12, marginBottom: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#D5DDEE' },
  pins: { flexDirection: 'row', justifyContent: 'center', gap: 16, marginTop: 20 },
  pin: { width: 15, height: 15, borderRadius: 8, borderWidth: 1.5, opacity: 0.85 },
  pad: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  key: {
    width: '30%',
    height: 62,
    borderRadius: 20,
    backgroundColor: '#F3F6FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  keySpace: { width: '30%' },
  keyText: { fontFamily: font.display, fontSize: 24, color: NAVY },
});
