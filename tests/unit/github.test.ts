import { describe, expect, it, vi } from 'vitest';
import {
  aggregateLanguages,
  extractGitHubUsername,
  fetchGitHubSummary,
  formatUpdatedDate,
} from '@/lib/github';

function makeResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('github utilities', () => {
  it('extracts valid GitHub usernames and enforces length and hyphen rules', () => {
    expect(extractGitHubUsername('https://github.com/NilangaAbhisheka')).toBe(
      'NilangaAbhisheka',
    );
    expect(extractGitHubUsername('https://www.github.com/octocat/repo')).toBe(
      'octocat',
    );
    expect(extractGitHubUsername('https://github.com/a')).toBe('a');
    expect(extractGitHubUsername(`https://github.com/${'a'.repeat(39)}`)).toBe(
      'a'.repeat(39),
    );
    expect(extractGitHubUsername(`https://github.com/${'a'.repeat(40)}`)).toBeNull();
    expect(extractGitHubUsername('https://github.com/octo-cat')).toBe('octo-cat');
    expect(extractGitHubUsername('https://github.com/octo--cat')).toBeNull();
    expect(extractGitHubUsername('https://github.com/-leading')).toBeNull();
    expect(extractGitHubUsername('https://github.com/trailing-')).toBeNull();
    expect(extractGitHubUsername('http://github.com/octocat')).toBeNull();
    expect(extractGitHubUsername('https://user:pass@github.com/octocat')).toBeNull();
    expect(extractGitHubUsername('https://github.com:8443/octocat')).toBeNull();
    expect(extractGitHubUsername('https://example.com/user')).toBeNull();
    expect(extractGitHubUsername('not-a-url')).toBeNull();
    expect(extractGitHubUsername('')).toBeNull();
  });

  it('aggregates primary languages excluding nulls and sorting by count', () => {
    const result = aggregateLanguages([
      { language: 'TypeScript' },
      { language: 'TypeScript' },
      { language: 'Python' },
      { language: null },
      { language: 'Java' },
    ]);

    expect(result).toEqual([
      { language: 'TypeScript', count: 2, percentage: 50 },
      { language: 'Java', count: 1, percentage: 25 },
      { language: 'Python', count: 1, percentage: 25 },
    ]);
    expect(aggregateLanguages([{ language: null }])).toEqual([]);
  });

  it('keeps account public repo count distinct while filtering forks, private repos, and unsafe URLs', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      const url = String(input);
      if (url.includes('/repos?')) {
        return makeResponse([
          {
            name: 'alpha',
            description: 'First project',
            html_url: 'https://github.com/NilangaAbhisheka/alpha',
            language: 'TypeScript',
            stargazers_count: 4,
            pushed_at: '2026-12-01T12:00:00Z',
            fork: false,
            private: false,
          },
          {
            name: 'secret-repo',
            description: 'Should never appear',
            html_url: 'https://github.com/NilangaAbhisheka/secret-repo',
            language: 'Rust',
            stargazers_count: 99,
            pushed_at: '2026-12-10T12:00:00Z',
            fork: false,
            private: true,
          },
          {
            name: 'forked-lib',
            description: 'A fork',
            html_url: 'https://github.com/NilangaAbhisheka/forked-lib',
            language: 'Go',
            stargazers_count: 1,
            pushed_at: '2026-12-05T12:00:00Z',
            fork: true,
            private: false,
          },
          {
            name: 'creds-url',
            html_url: 'https://user:pass@github.com/NilangaAbhisheka/creds-url',
            pushed_at: '2026-12-06T12:00:00Z',
          },
          {
            name: 'port-url',
            html_url: 'https://github.com:8443/NilangaAbhisheka/port-url',
            pushed_at: '2026-12-07T12:00:00Z',
          },
          {
            name: 'lookalike-url',
            html_url: 'https://github.com.evil.example/NilangaAbhisheka/lookalike',
            pushed_at: '2026-12-08T12:00:00Z',
          },
          {
            name: '',
            html_url: 'https://evil.example.com/phish',
            pushed_at: 'invalid-date',
          },
        ]);
      }
      return makeResponse({
        public_repos: 12,
        html_url: 'https://evil.example.com/not-github',
      });
    });

    const summary = await fetchGitHubSummary(
      'https://github.com/NilangaAbhisheka',
      mockFetch,
    );

    expect(summary.status).toBe('ok');
    expect(summary.username).toBe('NilangaAbhisheka');
    expect(summary.profileUrl).toBe('https://github.com/NilangaAbhisheka');
    expect(summary.publicRepos).toBe(12);
    expect(summary.languageScope).toBe('non_fork');
    expect(summary.reposTruncated).toBe(true);
    expect(summary.recentRepos).toHaveLength(1);
    expect(summary.recentRepos[0].name).toBe('alpha');
    expect(summary.languages).toEqual([
      { language: 'TypeScript', count: 1, percentage: 100 },
    ]);
  });

  it('sorts eligible repos descending by pushed_at and returns at most four', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input).includes('/repos?')) {
        return makeResponse([
          { name: 'oldest', html_url: 'https://github.com/NilangaAbhisheka/oldest', language: 'C', pushed_at: '2026-01-01T00:00:00Z', fork: false },
          { name: 'r3', html_url: 'https://github.com/NilangaAbhisheka/r3', language: 'Python', pushed_at: '2026-04-01T00:00:00Z', fork: false },
          { name: 'newest', html_url: 'https://github.com/NilangaAbhisheka/newest', language: 'TypeScript', pushed_at: '2026-12-01T00:00:00Z', fork: false },
          { name: 'r4', html_url: 'https://github.com/NilangaAbhisheka/r4', language: 'Java', pushed_at: '2026-03-01T00:00:00Z', fork: false },
          { name: 'r2', html_url: 'https://github.com/NilangaAbhisheka/r2', language: 'Go', pushed_at: '2026-08-01T00:00:00Z', fork: false },
        ]);
      }
      return makeResponse({ public_repos: 5, html_url: 'https://github.com/NilangaAbhisheka' });
    });

    const summary = await fetchGitHubSummary(
      'https://github.com/NilangaAbhisheka',
      mockFetch,
    );

    expect(summary.status).toBe('ok');
    expect(summary.reposTruncated).toBe(false);
    expect(summary.recentRepos.map((r) => r.name)).toEqual([
      'newest',
      'r2',
      'r3',
      'r4',
    ]);
  });

  it('sets languageScope to includes_forks for fork-only accounts', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input).includes('/repos?')) {
        return makeResponse([
          {
            name: 'fork-one',
            html_url: 'https://github.com/NilangaAbhisheka/fork-one',
            language: 'Go',
            pushed_at: '2026-12-05T12:00:00Z',
            fork: true,
          },
        ]);
      }
      return makeResponse({ public_repos: 1, html_url: 'https://github.com/NilangaAbhisheka' });
    });

    const summary = await fetchGitHubSummary(
      'https://github.com/NilangaAbhisheka',
      mockFetch,
    );

    expect(summary.status).toBe('ok');
    expect(summary.languageScope).toBe('includes_forks');
    expect(summary.languages).toEqual([{ language: 'Go', count: 1, percentage: 100 }]);
  });

  it('handles rate limits (403 and 429) and server errors (500 and 503) gracefully', async () => {
    for (const status of [403, 429]) {
      const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
        makeResponse({ message: 'API rate limit exceeded' }, status),
      );
      const summary = await fetchGitHubSummary(
        'https://github.com/NilangaAbhisheka',
        mockFetch,
      );
      expect(summary.status).toBe('rate_limited');
      expect(summary.recentRepos).toEqual([]);
      expect(summary.languages).toEqual([]);
    }

    for (const status of [500, 503]) {
      const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
        makeResponse({ message: 'Upstream failure' }, status),
      );
      const summary = await fetchGitHubSummary(
        'https://github.com/NilangaAbhisheka',
        mockFetch,
      );
      expect(summary.status).toBe('error');
      expect(summary.recentRepos).toEqual([]);
      expect(summary.languages).toEqual([]);
    }
  });

  it('handles network errors, AbortError timeouts, invalid JSON syntax, and malformed payloads', async () => {
    const failingFetch = vi
      .fn<typeof fetch>()
      .mockRejectedValue(new Error('Network down'));
    expect(
      (await fetchGitHubSummary('https://github.com/NilangaAbhisheka', failingFetch))
        .status,
    ).toBe('error');

    const timeoutError = new DOMException('Request timed out', 'AbortError');
    const timeoutFetch = vi.fn<typeof fetch>().mockRejectedValue(timeoutError);
    expect(
      (await fetchGitHubSummary('https://github.com/NilangaAbhisheka', timeoutFetch))
        .status,
    ).toBe('error');

    const invalidSyntaxFetch = vi.fn<typeof fetch>().mockImplementation(async () =>
      new Response('{not-valid-json', {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    expect(
      (await fetchGitHubSummary('https://github.com/NilangaAbhisheka', invalidSyntaxFetch))
        .status,
    ).toBe('error');

    const badShapeFetch = vi
      .fn<typeof fetch>()
      .mockImplementation(async () => makeResponse({ not: 'an-array' }));
    expect(
      (await fetchGitHubSummary('https://github.com/NilangaAbhisheka', badShapeFetch))
        .status,
    ).toBe('error');
  });

  it('handles empty repository lists cleanly', async () => {
    const mockFetch = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input).includes('/repos')) return makeResponse([]);
      return makeResponse({
        public_repos: 0,
        html_url: 'https://github.com/NilangaAbhisheka',
      });
    });

    const summary = await fetchGitHubSummary(
      'https://github.com/NilangaAbhisheka',
      mockFetch,
    );
    expect(summary.status).toBe('empty');
    expect(summary.publicRepos).toBe(0);
    expect(summary.languageScope).toBeNull();
    expect(summary.recentRepos).toEqual([]);
  });

  it('preserves publicRepos as null when public_repos is missing or has an invalid type', async () => {
    const reposPayload = [
      {
        name: 'owned-ts',
        html_url: 'https://github.com/NilangaAbhisheka/owned-ts',
        language: 'TypeScript',
        pushed_at: '2026-12-01T12:00:00Z',
        fork: false,
      },
      {
        name: 'forked-go',
        html_url: 'https://github.com/NilangaAbhisheka/forked-go',
        language: 'Go',
        pushed_at: '2026-12-02T12:00:00Z',
        fork: true,
      },
    ];

    const missingCountFetch = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input).includes('/repos?')) return makeResponse(reposPayload);
      return makeResponse({ html_url: 'https://github.com/NilangaAbhisheka' });
    });
    const missingSummary = await fetchGitHubSummary(
      'https://github.com/NilangaAbhisheka',
      missingCountFetch,
    );
    expect(missingSummary.status).toBe('ok');
    expect(missingSummary.publicRepos).toBeNull();
    expect(missingSummary.languageScope).toBe('non_fork');
    expect(missingSummary.languages).toEqual([
      { language: 'TypeScript', count: 1, percentage: 100 },
    ]);

    const invalidTypeFetch = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input).includes('/repos?')) return makeResponse(reposPayload);
      return makeResponse({
        public_repos: '12',
        html_url: 'https://github.com/NilangaAbhisheka',
      });
    });
    const invalidSummary = await fetchGitHubSummary(
      'https://github.com/NilangaAbhisheka',
      invalidTypeFetch,
    );
    expect(invalidSummary.status).toBe('ok');
    expect(invalidSummary.publicRepos).toBeNull();
    expect(invalidSummary.languageScope).toBe('non_fork');
    expect(invalidSummary.languages).toEqual([
      { language: 'TypeScript', count: 1, percentage: 100 },
    ]);

    const emptyMissingCountFetch = vi.fn<typeof fetch>().mockImplementation(async (input) => {
      if (String(input).includes('/repos?')) return makeResponse([]);
      return makeResponse({
        public_repos: 'invalid',
        html_url: 'https://github.com/NilangaAbhisheka',
      });
    });
    const emptySummary = await fetchGitHubSummary(
      'https://github.com/NilangaAbhisheka',
      emptyMissingCountFetch,
    );
    expect(emptySummary.status).toBe('empty');
    expect(emptySummary.publicRepos).toBeNull();
    expect(emptySummary.languageScope).toBeNull();
    expect(emptySummary.recentRepos).toEqual([]);
  });

  it('formats ISO dates consistently in UTC', () => {
    expect(formatUpdatedDate('2026-12-01T12:00:00Z')).toBe('Dec 1, 2026');
    expect(formatUpdatedDate('not-a-date')).toBe('Unknown');
  });
});
