export const GITHUB_REVALIDATE_SECONDS = 3600;
export const GITHUB_REPOS_PER_PAGE = 100;
const GITHUB_API_BASE = 'https://api.github.com';
const REQUEST_TIMEOUT_MS = 6000;
const GITHUB_USERNAME_REGEX = /^[a-zA-Z0-9](?:[a-zA-Z0-9]|-(?=[a-zA-Z0-9])){0,38}$/;

export interface GitHubLanguageStat {
  language: string;
  count: number;
  percentage: number;
}

export interface GitHubRepoSummary {
  name: string;
  description: string | null;
  url: string;
  language: string | null;
  stars: number;
  pushedAt: string;
}

export interface GitHubSummaryResult {
  status: 'ok' | 'empty' | 'rate_limited' | 'error';
  username: string | null;
  profileUrl: string;
  publicRepos: number | null;
  languageScope: 'non_fork' | 'includes_forks' | null;
  reposTruncated: boolean;
  languages: GitHubLanguageStat[];
  recentRepos: GitHubRepoSummary[];
}

interface RawGitHubUser {
  public_repos?: unknown;
  html_url?: unknown;
}

interface RawGitHubRepo {
  name?: unknown;
  description?: unknown;
  html_url?: unknown;
  language?: unknown;
  stargazers_count?: unknown;
  pushed_at?: unknown;
  fork?: unknown;
  private?: unknown;
}

export function extractGitHubUsername(profileUrl: string): string | null {
  try {
    const parsed = new URL(profileUrl);
    if (parsed.protocol !== 'https:') {
      return null;
    }
    if (parsed.hostname !== 'github.com' && parsed.hostname !== 'www.github.com') {
      return null;
    }
    if (parsed.port !== '') {
      return null;
    }
    if (parsed.username !== '' || parsed.password !== '') {
      return null;
    }
    const segment = parsed.pathname.split('/').filter(Boolean)[0];
    if (!segment || !GITHUB_USERNAME_REGEX.test(segment)) {
      return null;
    }
    return segment;
  } catch {
    return null;
  }
}

export function aggregateLanguages(
  repos: Array<{ language: string | null }>,
  limit = 6,
): GitHubLanguageStat[] {
  const counts = new Map<string, number>();
  for (const repo of repos) {
    if (!repo.language) continue;
    counts.set(repo.language, (counts.get(repo.language) ?? 0) + 1);
  }

  const total = Array.from(counts.values()).reduce((sum, n) => sum + n, 0);
  if (total === 0) return [];

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([language, count]) => ({
      language,
      count,
      percentage: Math.round((count / total) * 100),
    }));
}

function isSafeGitHubUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.hostname !== 'github.com') return false;
    if (parsed.port !== '') return false;
    if (parsed.username !== '' || parsed.password !== '') return false;
    return true;
  } catch {
    return false;
  }
}

function normalizeRepo(raw: unknown): (GitHubRepoSummary & { isFork: boolean }) | null {
  if (!raw || typeof raw !== 'object') return null;
  const entry = raw as RawGitHubRepo;

  // Never include private repositories as defense-in-depth
  if (entry.private === true) return null;
  if (typeof entry.name !== 'string' || entry.name.trim().length === 0) return null;
  if (!isSafeGitHubUrl(entry.html_url)) return null;
  if (typeof entry.pushed_at !== 'string' || Number.isNaN(Date.parse(entry.pushed_at))) {
    return null;
  }

  const description =
    typeof entry.description === 'string' && entry.description.trim().length > 0
      ? entry.description.trim()
      : null;

  const language =
    typeof entry.language === 'string' && entry.language.trim().length > 0
      ? entry.language.trim()
      : null;

  const stars =
    typeof entry.stargazers_count === 'number' && Number.isFinite(entry.stargazers_count)
      ? Math.max(0, Math.floor(entry.stargazers_count))
      : 0;

  return {
    name: entry.name.trim(),
    description,
    url: entry.html_url,
    language,
    stars,
    pushedAt: entry.pushed_at,
    isFork: entry.fork === true,
  };
}

export async function fetchGitHubSummary(
  profileUrl: string,
  fetchImpl: typeof fetch = fetch,
): Promise<GitHubSummaryResult> {
  const username = extractGitHubUsername(profileUrl);
  const safeProfileUrl = isSafeGitHubUrl(profileUrl) ? profileUrl : 'https://github.com';

  if (!username) {
    return {
      status: 'error',
      username: null,
      profileUrl: safeProfileUrl,
      publicRepos: null,
      languageScope: null,
      reposTruncated: false,
      languages: [],
      recentRepos: [],
    };
  }

  const headers: HeadersInit = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'nilanga-portfolio',
  };

  try {
    const signal = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
    const [userRes, reposRes] = await Promise.all([
      fetchImpl(`${GITHUB_API_BASE}/users/${encodeURIComponent(username)}`, {
        headers,
        signal,
        next: { revalidate: GITHUB_REVALIDATE_SECONDS },
      }),
      fetchImpl(
        `${GITHUB_API_BASE}/users/${encodeURIComponent(username)}/repos?sort=pushed&per_page=${GITHUB_REPOS_PER_PAGE}&type=owner`,
        {
          headers,
          signal,
          next: { revalidate: GITHUB_REVALIDATE_SECONDS },
        },
      ),
    ]);

    if (
      userRes.status === 403 ||
      userRes.status === 429 ||
      reposRes.status === 403 ||
      reposRes.status === 429
    ) {
      return {
        status: 'rate_limited',
        username,
        profileUrl: safeProfileUrl,
        publicRepos: null,
        languageScope: null,
        reposTruncated: false,
        languages: [],
        recentRepos: [],
      };
    }

    if (!userRes.ok || !reposRes.ok) {
      return {
        status: 'error',
        username,
        profileUrl: safeProfileUrl,
        publicRepos: null,
        languageScope: null,
        reposTruncated: false,
        languages: [],
        recentRepos: [],
      };
    }

    const rawUser: unknown = await userRes.json();
    const rawRepos: unknown = await reposRes.json();

    if (!Array.isArray(rawRepos)) {
      return {
        status: 'error',
        username,
        profileUrl: safeProfileUrl,
        publicRepos: null,
        languageScope: null,
        reposTruncated: false,
        languages: [],
        recentRepos: [],
      };
    }

    const userObj = rawUser && typeof rawUser === 'object' ? (rawUser as RawGitHubUser) : null;
    const publicRepos =
      userObj && typeof userObj.public_repos === 'number' && Number.isFinite(userObj.public_repos)
        ? Math.max(0, Math.floor(userObj.public_repos))
        : null;
    const resolvedProfileUrl =
      userObj && isSafeGitHubUrl(userObj.html_url) ? userObj.html_url : safeProfileUrl;

    const validRepos = rawRepos
      .map(normalizeRepo)
      .filter((r): r is GitHubRepoSummary & { isFork: boolean } => r !== null);

    const ownedNonForkRepos = validRepos.filter((r) => !r.isFork);
    const hasNonForkRepos = ownedNonForkRepos.length > 0;
    const sourceRepos = hasNonForkRepos ? ownedNonForkRepos : validRepos;
    const languageScope: 'non_fork' | 'includes_forks' = hasNonForkRepos
      ? 'non_fork'
      : 'includes_forks';
    const reposTruncated =
      rawRepos.length >= GITHUB_REPOS_PER_PAGE ||
      (publicRepos !== null && publicRepos > rawRepos.length);

    if (sourceRepos.length === 0) {
      return {
        status: 'empty',
        username,
        profileUrl: resolvedProfileUrl,
        publicRepos,
        languageScope: null,
        reposTruncated,
        languages: [],
        recentRepos: [],
      };
    }

    const languages = aggregateLanguages(sourceRepos, 6);
    const recentRepos = [...sourceRepos]
      .sort((a, b) => Date.parse(b.pushedAt) - Date.parse(a.pushedAt))
      .slice(0, 4)
      .map(({ name, description, url, language, stars, pushedAt }) => ({
        name,
        description,
        url,
        language,
        stars,
        pushedAt,
      }));

    return {
      status: 'ok',
      username,
      profileUrl: resolvedProfileUrl,
      publicRepos,
      languageScope,
      reposTruncated,
      languages,
      recentRepos,
    };
  } catch {
    return {
      status: 'error',
      username,
      profileUrl: safeProfileUrl,
      publicRepos: null,
      languageScope: null,
      reposTruncated: false,
      languages: [],
      recentRepos: [],
    };
  }
}

export function formatUpdatedDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
