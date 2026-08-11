'use client';

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

const THEME_STORAGE_KEY = 'tcas-theme';

export default function ThemeToggle() {
  const [isLight, setIsLight] = useState(false);

  useEffect(() => {
    const shouldUseLightTheme = localStorage.getItem(THEME_STORAGE_KEY) === 'light';
    document.documentElement.classList.toggle('light', shouldUseLightTheme);
    // The saved browser preference is only available after this client component mounts.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsLight(shouldUseLightTheme);
  }, []);

  const toggleTheme = () => {
    const nextIsLight = !isLight;
    document.documentElement.classList.toggle('light', nextIsLight);
    localStorage.setItem(THEME_STORAGE_KEY, nextIsLight ? 'light' : 'dark');
    setIsLight(nextIsLight);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-4 py-3 text-xs font-bold text-slate-200 shadow-xl shadow-slate-950/20 transition hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
      aria-label={isLight ? 'เปลี่ยนเป็นธีมมืด' : 'เปลี่ยนเป็นธีมสว่าง'}
      title={isLight ? 'เปลี่ยนเป็นธีมมืด' : 'เปลี่ยนเป็นธีมสว่าง'}
    >
      {isLight ? <Moon size={16} /> : <Sun size={16} />}
      <span>{isLight ? 'ธีมมืด' : 'ธีมสว่าง'}</span>
    </button>
  );
}
