import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GitHubSummaryView } from '@/sections/GitHubSummarySection';
import type { GitHubSummaryResult } from '@/lib/github';

describe('GitHubSummaryView', () => {
  it('renders public repo count, primary languages, scope note, and recent repos', () => {
    const summary: GitHubSummaryResult = {
      status: 'ok',
      username: 'NilangaAbhisheka',
      profileUrl: 'https://github.com/NilangaAbhisheka',
      publicRepos: 10,
      languageScope: 'non_fork',
      reposTruncated: false,
      languages: [
        { language: 'TypeScript', count: 6, percentage: 60 },
        { language: 'Python', count: 4, percentage: 40 },
      ],
      recentRepos: [
        {
          name: 'Portfolio',
          description: 'Mission Control developer portfolio',
          url: 'https://github.com/NilangaAbhisheka/Portfolio',
          language: 'TypeScript',
          stars: 3,
          pushedAt: '2026-12-20T09:00:00Z',
        },
      ],
    };

    render(<GitHubSummaryView summary={summary} />);

    expect(screen.getByRole('heading', { name: 'Open-Source Snapshot' })).toBeInTheDocument();
    expect(screen.getByText('10 public repos (incl. forks)')).toBeInTheDocument();
    expect(screen.getByText('60% (6)')).toBeInTheDocument();
    expect(screen.getByText(/across non-fork public repos/i)).toBeInTheDocument();
    expect(screen.getByText('Portfolio')).toBeInTheDocument();
    expect(screen.getByText('Mission Control developer portfolio')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Portfolio/i })).toHaveAttribute(
      'href',
      'https://github.com/NilangaAbhisheka/Portfolio',
    );
  });

  it('matches explanatory copy when only forked repos or >100 repos exist', () => {
    const summary: GitHubSummaryResult = {
      status: 'ok',
      username: 'NilangaAbhisheka',
      profileUrl: 'https://github.com/NilangaAbhisheka',
      publicRepos: 120,
      languageScope: 'includes_forks',
      reposTruncated: true,
      languages: [{ language: 'Go', count: 1, percentage: 100 }],
      recentRepos: [
        {
          name: 'fork-one',
          description: 'Forked library',
          url: 'https://github.com/NilangaAbhisheka/fork-one',
          language: 'Go',
          stars: 0,
          pushedAt: '2026-12-10T09:00:00Z',
        },
      ],
    };

    render(<GitHubSummaryView summary={summary} />);

    expect(
      screen.getByText(/across public forked repos \(no non-fork repos found\)/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Based on the first 100 returned repositories/i),
    ).toBeInTheDocument();
  });

  it('renders fallback messaging for rate_limited, empty, and error states', () => {
    const base = {
      username: 'NilangaAbhisheka',
      profileUrl: 'https://github.com/NilangaAbhisheka',
      publicRepos: null,
      languageScope: null,
      reposTruncated: false,
      languages: [],
      recentRepos: [],
    };

    const { rerender } = render(
      <GitHubSummaryView summary={{ ...base, status: 'rate_limited' }} />,
    );
    expect(screen.getByText(/rate limit reached temporarily/i)).toBeInTheDocument();

    rerender(<GitHubSummaryView summary={{ ...base, status: 'empty' }} />);
    expect(screen.getByText(/No public repositories returned yet/i)).toBeInTheDocument();

    rerender(<GitHubSummaryView summary={{ ...base, status: 'error' }} />);
    expect(screen.getByText(/temporarily unavailable/i)).toBeInTheDocument();
  });
});
