import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ArchitectureSection from '@/sections/ArchitectureSection';

describe('ArchitectureSection', () => {
  it('expands with Show more and collapses with Show fewer', async () => {
    const user = userEvent.setup();
    render(<ArchitectureSection />);

    expect(screen.getByRole('heading', { name: 'CravesDT' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'SpendWise' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'TraceIQ' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Show more/i }));

    expect(screen.getByRole('heading', { name: 'TraceIQ' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Show fewer/i })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Show fewer/i }));
    expect(screen.queryByRole('heading', { name: 'TraceIQ' })).not.toBeInTheDocument();
  });
});
