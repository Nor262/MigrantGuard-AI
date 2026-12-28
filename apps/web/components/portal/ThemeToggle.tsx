'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

const KEY = 'mg_theme';

/** Light is the design's default; dark is the user's choice, kept on this device. */
export function ThemeToggle() {
  // The portal shell only renders in the browser, so storage can be read at once.
  const [dark, setDark] = useState(() => localStorage.getItem(KEY) === 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    localStorage.setItem(KEY, dark ? 'dark' : 'light');
    // The sign-in and landing pages have no dark drawing.
    return () => {
      delete document.documentElement.dataset.theme;
    };
  }, [dark]);
  const label = dark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => setDark(!dark)}
      className="mg-press grid size-10 shrink-0 place-items-center rounded-xl border border-[#DDE4EF] bg-white hover:bg-[#F3F6FC]"
    >
      {dark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
    </button>
  );
}
