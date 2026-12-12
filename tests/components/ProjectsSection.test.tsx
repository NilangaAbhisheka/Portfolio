import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ProjectsSection from '@/sections/ProjectsSection';

describe('ProjectsSection and ProjectModal', () => {
  it('filters projects by search query and category button', async () => {
    const user = userEvent.setup();
    render(<ProjectsSection />);

    expect(screen.getByText('10 projects')).toBeInTheDocument();

    const searchInput = screen.getByRole('textbox', { name: 'Search projects' });
    await user.type(searchInput, 'CravesDT');

    expect(screen.getByText('1 project')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'CravesDT' })).toBeInTheDocument();

    await user.clear(searchInput);
    expect(screen.getByText('10 projects')).toBeInTheDocument();

    const aiButton = screen.getByRole('button', { name: 'AI/ML' });
    await user.click(aiButton);

    expect(aiButton).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText(/in AI\/ML/)).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'CravesDT' })).not.toBeInTheDocument();
    });
  });

  it('paginates with Show more and Show fewer', async () => {
    const user = userEvent.setup();
    render(<ProjectsSection />);

    const showMore = screen.getByRole('button', { name: /Show more/i });
    await user.click(showMore);

    expect(screen.getByRole('button', { name: /Show fewer/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'EventGo' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Show fewer/i }));
    await waitFor(() => {
      expect(screen.queryByRole('heading', { name: 'EventGo' })).not.toBeInTheDocument();
    });
  });

  it('opens ProjectModal with dialog semantics and closes on Escape restoring focus', async () => {
    const user = userEvent.setup();
    render(
      <main>
        <ProjectsSection />
      </main>,
    );

    const trigger = screen.getByRole('button', { name: 'View details for CravesDT' });
    trigger.focus();
    await user.click(trigger);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby');
    expect(dialog).toHaveAttribute('aria-describedby');

    await user.keyboard('{Escape}');

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });
    expect(document.activeElement).toBe(trigger);
  });
});
