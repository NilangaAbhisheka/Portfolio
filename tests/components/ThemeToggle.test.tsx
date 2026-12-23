import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import ThemeToggle from '@/components/shared/ThemeToggle';
import { THEME_STORAGE_KEY } from '@/lib/theme';

describe('ThemeToggle', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.className = 'dark';
    document.documentElement.style.colorScheme = 'dark';
    document.head.innerHTML = '<meta name="theme-color" content="#0a0a0a" />';
  });

  it('defaults to dark theme and exposes accessible switch state', () => {
    render(<ThemeToggle />);

    const button = screen.getByRole('button', { name: 'Switch to light theme' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('switches to light mode, persists, and switches back to dark mode', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);

    const toLight = screen.getByRole('button', { name: 'Switch to light theme' });
    await user.click(toLight);

    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    const toDark = screen.getByRole('button', { name: 'Switch to dark theme' });
    expect(toDark).toHaveAttribute('aria-pressed', 'true');

    await user.click(toDark);

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('reflects persisted light theme when mounted with light class active', () => {
    document.documentElement.className = 'light';
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');

    render(<ThemeToggle />);

    expect(screen.getByRole('button', { name: 'Switch to dark theme' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
