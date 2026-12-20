import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import CommandPalette from '@/components/shared/CommandPalette';
import { personal } from '@/data/personal';
import { projects } from '@/data/projects';
import { PORTFOLIO_EVENTS } from '@/lib/commandPalette';

describe('CommandPalette', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('opens with Ctrl+K and closes with Escape restoring focus', async () => {
    const user = userEvent.setup();
    render(
      <main>
        <button type="button">Launcher</button>
        <CommandPalette />
      </main>,
    );

    const launcher = screen.getByRole('button', { name: 'Launcher' });
    launcher.focus();
    expect(launcher).toHaveFocus();

    await user.keyboard('{Control>}k{/Control}');
    expect(screen.getByRole('dialog', { name: 'Command Palette' })).toBeInTheDocument();

    const searchInput = screen.getByRole('combobox', { name: 'Search commands' });
    await waitFor(() => expect(searchInput).toHaveFocus());

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await waitFor(() => expect(launcher).toHaveFocus());
  });

  it('opens with Cmd+K (metaKey)', async () => {
    render(<CommandPalette />);

    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', metaKey: true, bubbles: true }),
    );
    expect(await screen.findByRole('dialog', { name: 'Command Palette' })).toBeInTheDocument();
  });

  it('does not open when Ctrl+K is pressed inside an editable element', async () => {
    const user = userEvent.setup();
    render(
      <div>
        <input aria-label="Regular input" />
        <CommandPalette />
      </div>,
    );

    const input = screen.getByRole('textbox', { name: 'Regular input' });
    await user.click(input);
    await user.keyboard('{Control>}k{/Control}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not open when another dialog is already open', async () => {
    render(
      <div>
        <div role="dialog" aria-label="Project details" />
        <CommandPalette />
      </div>,
    );

    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }),
    );
    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(screen.queryByRole('dialog', { name: 'Command Palette' })).not.toBeInTheDocument();
  });

  it('supports arrow-key navigation, filtering, empty state, and Enter execution', async () => {
    const user = userEvent.setup();
    const navHandler = vi.fn();
    window.addEventListener(PORTFOLIO_EVENTS.navigateAnchor, navHandler);

    try {
      render(<CommandPalette />);

      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }),
      );
      const combobox = await screen.findByRole('combobox', { name: 'Search commands' });

      const options = screen.getAllByRole('option');
      expect(options[0]).toHaveAttribute('aria-selected', 'true');

      await user.keyboard('{ArrowDown}');
      expect(options[1]).toHaveAttribute('aria-selected', 'true');

      await user.keyboard('{ArrowUp}');
      expect(options[0]).toHaveAttribute('aria-selected', 'true');

      // Filter to empty state
      await user.type(combobox, 'zzzz-no-match');
      expect(screen.getByText(/No commands match/i)).toBeInTheDocument();

      // Clear and navigate to Timeline via Enter
      await user.clear(combobox);
      await user.type(combobox, 'Timeline');
      await user.keyboard('{Enter}');

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(navHandler).toHaveBeenCalledTimes(1);
      expect((navHandler.mock.calls[0][0] as CustomEvent).detail).toEqual({
        href: '#timeline',
      });
    } finally {
      window.removeEventListener(PORTFOLIO_EVENTS.navigateAnchor, navHandler);
    }
  });

  it('dispatches navigation and project open events once for project commands', async () => {
    const user = userEvent.setup();
    const targetProject = projects[0];
    const navHandler = vi.fn();
    const openProjectHandler = vi.fn();
    window.addEventListener(PORTFOLIO_EVENTS.navigateAnchor, navHandler);
    window.addEventListener(PORTFOLIO_EVENTS.openProject, openProjectHandler);

    try {
      render(<CommandPalette />);

      window.dispatchEvent(
        new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }),
      );
      const combobox = await screen.findByRole('combobox', { name: 'Search commands' });
      await user.type(combobox, targetProject.title);
      await user.click(screen.getByRole('option', { name: new RegExp(targetProject.title, 'i') }));

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(navHandler).toHaveBeenCalledTimes(1);
      expect((navHandler.mock.calls[0][0] as CustomEvent).detail).toEqual({
        href: '#projects',
      });
      expect(openProjectHandler).toHaveBeenCalledTimes(1);
      expect((openProjectHandler.mock.calls[0][0] as CustomEvent).detail).toEqual({
        slug: targetProject.slug,
      });
    } finally {
      window.removeEventListener(PORTFOLIO_EVENTS.navigateAnchor, navHandler);
      window.removeEventListener(PORTFOLIO_EVENTS.openProject, openProjectHandler);
    }
  });

  it('opens resume and social links from personal.json via Quick Actions', async () => {
    const user = userEvent.setup();
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null);

    render(<CommandPalette />);

    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }),
    );
    await screen.findByRole('dialog', { name: 'Command Palette' });

    await user.click(screen.getByRole('option', { name: /Open Résumé/i }));
    expect(openSpy).toHaveBeenCalledWith(
      personal.links.resume,
      '_blank',
      'noopener,noreferrer',
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Repeated open/close cycle should stay clean and fire once per selection
    window.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true }),
    );
    await screen.findByRole('dialog', { name: 'Command Palette' });
    await user.click(screen.getByRole('option', { name: /GitHub Profile/i }));
    expect(openSpy).toHaveBeenCalledTimes(2);
    expect(openSpy).toHaveBeenLastCalledWith(
      personal.links.github,
      '_blank',
      'noopener,noreferrer',
    );
  });
});
