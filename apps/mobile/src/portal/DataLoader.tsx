import { useEffect, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Text, View } from 'react-native';
import { color } from '@migrantguard/ui-tokens';

/** Shown while records are on their way: pulsing outlines of the screen to come. */
export function DataLoader({ label }: { label: string }) {
  const [pulse] = useState(() => new Animated.Value(1));
  useEffect(() => {
    let loop: Animated.CompositeAnimation | undefined;
    let gone = false;
    void AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced || gone) return;
      const fade = (toValue: number) =>
        Animated.timing(pulse, { toValue, duration: 700, useNativeDriver: true });
      loop = Animated.loop(Animated.sequence([fade(0.45), fade(1)]));
      loop.start();
    });
    return () => {
      gone = true;
      loop?.stop();
    };
  }, [pulse]);

  return (
    <View
      style={{ flex: 1, padding: 16, gap: 14 }}
      accessibilityRole="progressbar"
      accessibilityLabel={label}
    >
      <View style={{ alignItems: 'center', gap: 10, paddingTop: 40, paddingBottom: 10 }}>
        <ActivityIndicator size="large" color={color.navy} />
        <Text>{label}</Text>
      </View>
      <Animated.View style={{ gap: 14, opacity: pulse }}>
        {[28, 96, 96, 150].map((height, i) => (
          <View
            key={i}
            style={{ height, width: i ? '100%' : '55%', borderRadius: 16, backgroundColor: '#E6ECF7' }}
          />
        ))}
      </Animated.View>
    </View>
  );
}
