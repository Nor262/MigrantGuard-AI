'use client';

import { useEffect } from 'react';

const RETRY_KEY = 'mg_chunk_reload_ts';
const RETRY_COOLDOWN_MS = 15_000;

function isChunkLoadFailure(value: unknown): boolean {
  if (!value) return false;
  const text =
    typeof value === 'string'
      ? value
      : value instanceof Error
      ? `${value.name} ${value.message}`
      : typeof value === 'object' && 'message' in value
      ? String((value as { message?: unknown }).message ?? '')
      : '';
  return /ChunkLoadError|Loading chunk .* failed|Failed to fetch dynamically imported module/i.test(
    text
  );
}

function reloadOnceForChunkError() {
  try {
    const last = Number(window.sessionStorage.getItem(RETRY_KEY) ?? '0');
    const now = Date.now();
    if (!Number.isFinite(last) || now - last > RETRY_COOLDOWN_MS) {
      window.sessionStorage.setItem(RETRY_KEY, String(now));
      window.location.reload();
    }
  } catch {
    // Ignore storage access failures in restricted iframes
  }
}

export function ChunkRecovery() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      if (isChunkLoadFailure(event.error) || isChunkLoadFailure(event.message)) {
        reloadOnceForChunkError();
      }
    };
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      if (isChunkLoadFailure(event.reason)) {
        reloadOnceForChunkError();
      }
    };
    window.addEventListener('error', onError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    return () => {
      window.removeEventListener('error', onError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, []);

  return null;
}
