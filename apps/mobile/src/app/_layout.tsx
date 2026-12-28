import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PortalProvider } from '../portal/store';
import { fontFiles } from '../ui/theme';

export default function RootLayout() {
  const [loaded, error] = useFonts(fontFiles);
  // A font that fails to load must not leave a blank app: fall through to the system font.
  if (!loaded && !error) return null;
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <PortalProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </PortalProvider>
    </SafeAreaProvider>
  );
}
