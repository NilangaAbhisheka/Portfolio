'use client';

import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';
import {
  applyTheme,
  DEFAULT_THEME,
  getCurrentTheme,
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  type Theme,
} from '@/lib/theme';

function subscribe(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === THEME_STORAGE_KEY) {
      const next: Theme = e.newValue === 'light' ? 'light' : DEFAULT_THEME;
      applyTheme(next, false);
    }
  };

  window.addEventListener(THEME_CHANGE_EVENT, callback);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    window.removeEventListener('storage', onStorage);
  };
}

interface ThemeToggleProps {
  className?: string;
}

export default function ThemeToggle({ className = '' }: ThemeToggleProps) {
  const theme = useSyncExternalStore(
    subscribe,
    getCurrentTheme,
    () => DEFAULT_THEME,
  );
  const isLight = theme === 'light';
  const nextTheme: Theme = isLight ? 'dark' : 'light';
  const label = isLight ? 'Switch to dark theme' : 'Switch to light theme';

  return (
    <button
      type="button"
      onClick={() => applyTheme(nextTheme)}
      aria-label={label}
      aria-pressed={isLight}
      title={label}
      className={`inline-flex items-center justify-center rounded-md border border-[#262626] bg-[#111111]/80 text-[#a1a1aa] hover:border-[#3b82f6]/50 hover:text-white transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3b82f6] ${className}`}
    >
      {isLight ? (
        <Moon aria-hidden="true" className="w-4 h-4" />
      ) : (
        <Sun aria-hidden="true" className="w-4 h-4" />
      )}
    </button>
  );
}
