import { homeOf } from '@migrantguard/app-core';
import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { hrefOf, usePortal } from '../portal/store';
import { Night } from '../ui/auth';
import { font } from '../ui/theme';

let shown = false;

export default function Start() {
  const { session, ctx } = usePortal();
  const [splash, setSplash] = useState(!shown);

  // The design's opening screen, once per launch.
  useEffect(() => {
    const timer = setTimeout(() => {
      shown = true;
      setSplash(false);
    }, 1600);
    return () => clearTimeout(timer);
  }, []);

  if (splash)
    return (
      <Night>
        <View style={styles.center}>
          <Image source={require('../../assets/mark.png')} style={styles.mark} resizeMode="contain" />
          <Text style={styles.name}>MigrantGuard AI</Text>
          <Text style={styles.line}>Quyền lao động có bằng chứng</Text>
          <View style={styles.track}>
            <View style={styles.bar} />
          </View>
        </View>
      </Night>
    );
  if (session) return <Redirect href={hrefOf(session.role, homeOf(session.role))} />;
  return <Redirect href={ctx.db.get('settings', 'settings')?.onboarded ? '/dang-nhap' : '/gioi-thieu'} />;
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18 },
  mark: { width: 92, height: 92 },
  name: { fontFamily: font.display, fontSize: 30, color: '#FFFFFF' },
  line: { fontFamily: font.regular, fontSize: 14, color: '#C7D0EE' },
  track: { width: 120, height: 4, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.2)' },
  bar: { width: 44, height: 4, borderRadius: 4, backgroundColor: '#F3C6D3' },
});
