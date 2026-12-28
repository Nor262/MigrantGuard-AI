'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { homeOf } from '@migrantguard/app-core';
import { Shell } from './Shell';
import { roleOfPath, ROLE_PATH, usePortal } from './store';

/** Only the signed-in role sees its own pages. */
export function RoleGate({ path, children }: { path: string; children: React.ReactNode }) {
  const { session } = usePortal();
  const router = useRouter();
  const role = roleOfPath(path);
  const allowed = session && role === session.role;

  useEffect(() => {
    if (!session) router.replace('/portal/dang-nhap');
    else if (!allowed) router.replace(`/portal/${ROLE_PATH[session.role]}/${homeOf(session.role)}`);
  }, [session, allowed, router]);

  if (!allowed)
    return (
      <p className="p-10 text-center text-sm text-[#5E6B8C]" role="status">
        Đang chuyển trang…
      </p>
    );
  return <Shell role={role}>{children}</Shell>;
}
