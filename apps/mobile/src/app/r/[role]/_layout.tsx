import { homeOf } from '@migrantguard/app-core';
import { Redirect, Stack, useLocalSearchParams } from 'expo-router';
import { hrefOf, usePortal } from '../../../portal/store';

/** Only the signed-in role, past the PIN lock, sees these screens. */
export default function RoleLayout() {
  const { session, ctx, unlocked } = usePortal();
  const { role } = useLocalSearchParams<{ role?: string }>();
  if (!session) return <Redirect href="/dang-nhap" />;
  if (ctx.db.get('settings', 'settings')?.pinHash && !unlocked) return <Redirect href="/khoa" />;
  if (role && role !== session.role) return <Redirect href={hrefOf(session.role, homeOf(session.role))} />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
