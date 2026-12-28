'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { adopt, homeOf, type Account } from '@migrantguard/app-core';
import { Notice } from './AuthShell';
import { ROLE_PATH, usePortal } from './store';

/** Runs one server call at a time and keeps its error for the screen. */
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (task: () => unknown) => {
    setBusy(true);
    setError('');
    try {
      await task();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Không kết nối được máy chủ');
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, setError, run };
}
type Submit = ReturnType<typeof useSubmit>;

export function Form({
  submit,
  onSubmit,
  children,
}: {
  submit: Submit;
  onSubmit: () => unknown;
  children: React.ReactNode;
}) {
  return (
    <form
      noValidate
      className="contents"
      onSubmit={(e) => {
        e.preventDefault();
        void submit.run(onSubmit);
      }}
    >
      <Notice text={submit.error} />
      {children}
    </form>
  );
}

export const Primary = ({ busy, children }: { busy: boolean; children: React.ReactNode }) => (
  <button type="submit" className="btn2 b1" disabled={busy}>
    {busy ? 'Đang xử lý…' : children}
  </button>
);

/** Throws the first message whose value is missing. */
export function need(...checks: [unknown, string][]) {
  const missing = checks.find(([value]) => !value);
  if (missing) throw new Error(missing[1]);
}

export function useEnter() {
  const router = useRouter();
  const { ctx } = usePortal();
  return (next: Account) => {
    const { session } = adopt(ctx.db, next);
    router.push(`/portal/${ROLE_PATH[session.role]}/${homeOf(session.role)}`);
  };
}
