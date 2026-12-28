'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { homeOf } from '@migrantguard/app-core';
import { FlowList, FlowView } from './FlowViews';
import { ScreenView } from './ScreenView';
import { roleOfPath, usePortal } from './store';

export function RoleHome({ path }: { path: string }) {
  const router = useRouter();
  const { session } = usePortal();
  useEffect(() => {
    if (session) router.replace(`/portal/${path}/${homeOf(session.role)}`);
  }, [session, path, router]);
  return null;
}
export const RoleScreen = ({ path, slug }: { path: string; slug: string }) => (
  <ScreenView key={slug} role={roleOfPath(path)!} slug={slug} />
);
export const RoleFlows = ({ path }: { path: string }) => <FlowList role={roleOfPath(path)!} />;
export const RoleFlow = ({ path, code }: { path: string; code: string }) => (
  <FlowView key={code} role={roleOfPath(path)!} code={code} />
);
