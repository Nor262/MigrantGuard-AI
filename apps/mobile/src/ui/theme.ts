import { BeVietnamPro_400Regular } from '@expo-google-fonts/be-vietnam-pro/400Regular';
import { BeVietnamPro_500Medium } from '@expo-google-fonts/be-vietnam-pro/500Medium';
import { BeVietnamPro_600SemiBold } from '@expo-google-fonts/be-vietnam-pro/600SemiBold';
import { BeVietnamPro_700Bold } from '@expo-google-fonts/be-vietnam-pro/700Bold';
import { BricolageGrotesque_700Bold } from '@expo-google-fonts/bricolage-grotesque/700Bold';
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold';

export const fontFiles = {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
  BricolageGrotesque_700Bold,
  BricolageGrotesque_800ExtraBold,
};

// Custom fonts in React Native pick their weight by family name, not by fontWeight.
export const font = {
  regular: 'BeVietnamPro_400Regular',
  medium: 'BeVietnamPro_500Medium',
  semibold: 'BeVietnamPro_600SemiBold',
  bold: 'BeVietnamPro_700Bold',
  display: 'BricolageGrotesque_800ExtraBold',
  heading: 'BricolageGrotesque_700Bold',
} as const;

export const shadow = {
  card: '0 1px 2px rgba(15,26,51,0.04), 0 18px 40px -22px rgba(15,26,51,0.18)',
  hero: '0 24px 50px -24px rgba(27,42,140,0.7)',
  tile: '0 1px 2px rgba(15,26,51,0.05), 0 10px 22px -14px rgba(15,26,51,0.3)',
  bar: '0 18px 40px -12px rgba(11,22,51,0.35), 0 0 0 1px rgba(15,26,51,0.06)',
  fab: '0 14px 26px -8px rgba(91,132,191,0.65), 0 0 0 5px #F3F6FC',
  avatar: '0 0 0 2px #FFFFFF, 0 6px 14px -6px rgba(51,80,154,0.55)',
  mascot: '0 0 0 2px #FFFFFF, 0 0 0 4px rgba(126,143,208,0.4), 0 8px 18px rgba(43,54,86,0.26)',
};
