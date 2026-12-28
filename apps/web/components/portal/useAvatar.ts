'use client';

import { useEffect, useState } from 'react';
import { isServerAccount, messageOf } from '@migrantguard/app-core';
import { remote } from '@/lib/client/portal-remote';
import { usePortal } from './store';

interface Avatar {
  url: string | null;
  enabled: boolean;
}
const NONE: Avatar = { url: null, enabled: false };

/** A phone photo, shrunk to a size the server accepts. */
async function shrink(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.9);
}

/** The server account's picture. Accounts kept on this device only have their initials. */
export function useAvatar() {
  const { ctx, session, notify } = usePortal();
  const email = session && isServerAccount(ctx.db) ? session.email : '';
  const [state, setState] = useState<Avatar & { email: string }>({ ...NONE, email: '' });

  useEffect(() => {
    if (!email || !remote.signedIn()) return;
    let stale = false;
    remote.call<Avatar>('/api/avatar').then(
      (found) => !stale && setState({ ...found, email }),
      // The initials stay.
      () => {},
    );
    return () => {
      stale = true;
    };
  }, [email]);

  const save = async (image: () => Promise<string | null>) => {
    try {
      const saved = await remote.call<Avatar>('/api/avatar', 'POST', { image: await image() });
      setState({ ...saved, email });
      notify(saved.url ? 'Đã đổi ảnh đại diện' : 'Đã xóa ảnh đại diện');
    } catch (error) {
      notify(messageOf(error));
    }
  };

  return {
    // Another account's picture is never shown while this one is loading.
    ...(email && state.email === email ? state : NONE),
    upload: (file: File) => save(() => shrink(file)),
    remove: () => save(async () => null),
  };
}
