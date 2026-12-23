export type Theme = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'portfolio-theme';
export const THEME_CHANGE_EVENT = 'portfolio:theme-change';
export const DEFAULT_THEME: Theme = 'dark';

export const THEME_META_COLORS: Record<Theme, string> = {
  dark: '#0a0a0a',
  light: '#f8fafc',
};

/**
 * Runs synchronously in <head> before paint to avoid flashing the wrong theme
 * for returning visitors who explicitly chose light mode.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var k='${THEME_STORAGE_KEY}';var t=localStorage.getItem(k);var r=document.documentElement;if(t==='light'){r.classList.remove('dark');r.classList.add('light');r.style.colorScheme='light';var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content','${THEME_META_COLORS.light}');}else{r.classList.add('dark');r.classList.remove('light');r.style.colorScheme='dark';}}catch(e){}})();`;

export function parseTheme(value: string | null | undefined): Theme | null {
  if (value === 'dark' || value === 'light') return value;
  return null;
}

export function getStoredTheme(): Theme | null {
  if (typeof window === 'undefined') return null;
  try {
    return parseTheme(window.localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return null;
  }
}

export function getCurrentTheme(): Theme {
  if (typeof document === 'undefined') return DEFAULT_THEME;
  return document.documentElement.classList.contains('light') ? 'light' : 'dark';
}

export function applyTheme(theme: Theme, persist = true): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'light') {
    root.classList.remove('dark');
    root.classList.add('light');
  } else {
    root.classList.remove('light');
    root.classList.add('dark');
  }
  root.style.colorScheme = theme;

  const metaThemeColor = document.querySelector('meta[name="theme-color"]');
  if (metaThemeColor) {
    metaThemeColor.setAttribute('content', THEME_META_COLORS[theme]);
  }

  if (persist && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage may be unavailable (e.g., private browsing restrictions).
    }
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: { theme } }));
  }
}
