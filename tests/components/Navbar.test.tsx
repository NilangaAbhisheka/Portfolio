import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Navbar from '@/components/shared/Navbar';

describe('Navbar', () => {
  it('renders section links, resume link, and dispatches prepare-anchor on click', async () => {
    const user = userEvent.setup();
    const prepareListener = vi.fn();
    window.addEventListener('portfolio:prepare-anchor', prepareListener);

    render(
      <>
        <Navbar />
        <main>
          <section id="projects" />
          <section id="architecture" />
          <section id="skills" />
          <section id="timeline" />
          <section id="contact" />
        </main>
      </>,
    );

    expect(screen.getByRole('link', { name: 'Resume' })).toHaveAttribute('href', '/resume.pdf');
    expect(screen.getByRole('link', { name: /nilanga\.dev/i })).toHaveAttribute('href', '#hero');
    expect(
      screen.getByRole('button', { name: /Ctrl K — Open command palette/i }),
    ).toBeInTheDocument();
    for (const label of ['Projects', 'Architecture', 'Tech Stack', 'Timeline', 'Contact']) {
      expect(screen.getByRole('link', { name: label })).toBeInTheDocument();
    }

    await user.click(screen.getByRole('link', { name: 'Timeline' }));

    expect(prepareListener).toHaveBeenCalledTimes(1);
    const event = prepareListener.mock.calls[0][0] as CustomEvent<{ href?: string }>;
    expect(event.detail?.href).toBe('#timeline');

    window.removeEventListener('portfolio:prepare-anchor', prepareListener);
  });

  it('toggles mobile drawer and closes it after selecting a navigation item', async () => {
    const user = userEvent.setup();
    render(
      <>
        <Navbar />
        <main>
          <section id="timeline" />
        </main>
      </>,
    );

    const toggle = screen.getByRole('button', { name: 'Toggle menu' });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');

    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    const timelineLinks = screen.getAllByRole('link', { name: 'Timeline' });
    await user.click(timelineLinks[timelineLinks.length - 1]);

    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});
