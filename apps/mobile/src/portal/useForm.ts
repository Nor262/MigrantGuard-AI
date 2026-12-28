import { adopt, homeOf, messageOf, type Account, type Values } from '@migrantguard/app-core';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { hrefOf, usePortal } from './store';

export function useForm() {
  const [values, setValues] = useState<Values>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const bind = (key: string) => ({
    value: values[key],
    error: errors[key],
    onChange: (value: Values[string]) => setValues((old) => ({ ...old, [key]: value })),
  });
  return { values, errors, setErrors, bind };
}

export function useEnter() {
  const router = useRouter();
  const { ctx, unlock } = usePortal();
  return {
    account: (next: Account) => {
      const { session } = adopt(ctx.db, next);
      // Typing the password is at least as strong as the PIN.
      unlock();
      router.replace(hrefOf(session.role, homeOf(session.role)));
    },
  };
}

/** Runs a server call once at a time and keeps its failure for the screen to show. */
export function useSubmit() {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState('');
  const submit = async (job: () => Promise<unknown>) => {
    if (busy) return;
    setBusy(true);
    setFailure('');
    try {
      await job();
    } catch (error) {
      setFailure(messageOf(error));
    } finally {
      setBusy(false);
    }
  };
  return { busy, failure, submit };
}
