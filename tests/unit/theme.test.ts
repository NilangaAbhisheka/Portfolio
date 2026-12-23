import { beforeEach, describe, expect, it } from 'vitest';
import {
  applyTheme,
  getCurrentTheme,
  getStoredTheme,
  parseTheme,
  THEME_META_COLORS,
  THEME_STORAGE_KEY,
} from '@/lib/theme';

describe('theme utilities', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.className = 'dark';
    document.documentElement.style.colorScheme = '';
    document.head.innerHTML = '<meta name="theme-color" content="#0a0a0a" />';
  });

  it('parses only valid theme values', () => {
    expect(parseTheme('dark')).toBe('dark');
    expect(parseTheme('light')).toBe('light');
    expect(parseTheme('system')).toBeNull();
    expect(parseTheme('')).toBeNull();
    expect(parseTheme(null)).toBeNull();
  });

  it('defaults to dark when nothing is stored', () => {
    expect(getStoredTheme()).toBeNull();
    expect(getCurrentTheme()).toBe('dark');
  });

  it('applies light and dark classes, colorScheme, theme-color meta, and persists', () => {
    applyTheme('light');
    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(getStoredTheme()).toBe('light');
    expect(
      document.querySelector('meta[name="theme-color"]')?.getAttribute('content'),
    ).toBe(THEME_META_COLORS.light);

    applyTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(document.documentElement.classList.contains('light')).toBe(false);
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(
      document.querySelector('meta[name="theme-color"]')?.getAttribute('content'),
    ).toBe(THEME_META_COLORS.dark);
  });

  it('supports non-persistent theme updates', () => {
    applyTheme('light', false);
    expect(getCurrentTheme()).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBeNull();
  });
});
