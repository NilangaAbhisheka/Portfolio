import { ArrowUpRight, Star } from 'lucide-react';
import { FaGithub } from 'react-icons/fa';
import { personal } from '@/data/personal';
import {
  fetchGitHubSummary,
  formatUpdatedDate,
  GITHUB_REVALIDATE_SECONDS,
  GITHUB_REPOS_PER_PAGE,
  type GitHubSummaryResult,
} from '@/lib/github';

const LANGUAGE_BAR_COLORS = [
  'bg-[#3b82f6]',
  'bg-[#06b6d4]',
  'bg-[#8b5cf6]',
  'bg-[#10b981]',
  'bg-[#f59e0b]',
  'bg-[#a1a1aa]',
];

export function GitHubSummaryView({ summary }: { summary: GitHubSummaryResult }) {
  const revalidateHours = Math.round(GITHUB_REVALIDATE_SECONDS / 3600);

  return (
    <section
      id="github"
      aria-labelledby="github-summary-heading"
      className="py-20 relative"
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#262626] to-transparent" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-mono text-[#3b82f6] uppercase tracking-widest mb-3">
              Public Source / GitHub Summary
            </p>
            <h2
              id="github-summary-heading"
              className="text-2xl sm:text-3xl font-bold text-white"
            >
              Open-Source Snapshot
            </h2>
            <p className="mt-2 text-sm text-[#a1a1aa] max-w-xl">
              Language distribution and recently updated public repositories from GitHub&apos;s public REST API (cached for {revalidateHours}h).
            </p>
          </div>
          <a
            href={summary.profileUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-[#262626] bg-[#111111] px-3.5 py-2 text-xs font-mono text-[#d4d4d8] transition-colors hover:border-[#3b82f6]/50 hover:text-white"
          >
            <FaGithub aria-hidden="true" className="h-3.5 w-3.5 text-[#3b82f6]" />
            {summary.username ? `@${summary.username}` : 'GitHub Profile'}
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5 text-[#a1a1aa]" />
          </a>
        </div>

        {summary.status !== 'ok' ? (
          <div className="rounded-xl border border-[#262626] bg-[#111111] p-6">
            <p className="text-sm font-medium text-white">
              {summary.status === 'rate_limited'
                ? 'GitHub API rate limit reached temporarily.'
                : summary.status === 'empty'
                  ? 'No public repositories returned yet.'
                  : 'Live GitHub summary is temporarily unavailable.'}
            </p>
            <p className="mt-1.5 text-xs text-[#a1a1aa]">
              You can still browse all repositories directly on GitHub. Cached data refreshes automatically every {revalidateHours} hour{revalidateHours === 1 ? '' : 's'}.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            {/* Language Breakdown */}
            <div className="rounded-xl border border-[#262626] bg-[#111111] p-5 lg:col-span-4 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-baseline justify-between gap-2 mb-4">
                  <h3 className="text-[10px] font-mono uppercase tracking-widest text-[#3b82f6]">
                    Primary Languages
                  </h3>
                  {summary.publicRepos !== null && (
                    <span className="font-mono text-xs text-[#a1a1aa]">
                      {summary.publicRepos} public repos (incl. forks)
                    </span>
                  )}
                </div>

                {summary.languages.length === 0 ? (
                  <p className="text-xs text-[#a1a1aa]">
                    No primary language metadata reported.
                  </p>
                ) : (
                  <ul className="space-y-3">
                    {summary.languages.map((lang, idx) => (
                      <li key={lang.language}>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-medium text-[#e4e4e7]">
                            {lang.language}
                          </span>
                          <span className="font-mono text-[#a1a1aa]">
                            {lang.percentage}% ({lang.count})
                          </span>
                        </div>
                        <div
                          aria-hidden="true"
                          className="h-1.5 w-full overflow-hidden rounded-full bg-[#262626]"
                        >
                          <div
                            className={`h-full rounded-full ${LANGUAGE_BAR_COLORS[idx % LANGUAGE_BAR_COLORS.length]}`}
                            style={{ width: `${lang.percentage}%` }}
                          />
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <p className="border-t border-[#262626] pt-3 text-[10px] font-mono text-[#71717a]">
                {summary.languageScope === 'includes_forks'
                  ? 'Counted by primary repository language across public forked repos (no non-fork repos found).'
                  : 'Counted by primary repository language across non-fork public repos.'}
                {summary.reposTruncated
                  ? ` Based on the first ${GITHUB_REPOS_PER_PAGE} returned repositories.`
                  : ''}
              </p>
            </div>

            {/* Recently Updated Repositories */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
              {summary.recentRepos.map((repo) => (
                <a
                  key={repo.name}
                  href={repo.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col justify-between rounded-xl border border-[#262626] bg-[#111111] p-5 transition-colors hover:border-[#3b82f6]/50 hover:bg-[#3b82f6]/5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white group-hover:text-[#60a5fa] transition-colors break-words">
                        {repo.name}
                      </h3>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="h-4 w-4 shrink-0 text-[#71717a] group-hover:text-[#60a5fa] transition-colors"
                      />
                    </div>
                    <p className="mt-2 text-xs text-[#a1a1aa] line-clamp-2 leading-relaxed">
                      {repo.description ?? 'Public repository on GitHub.'}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-mono text-[#a1a1aa]">
                    {repo.language && (
                      <span className="rounded border border-[#262626] bg-[#0a0a0a] px-1.5 py-0.5 text-[#d4d4d8]">
                        {repo.language}
                      </span>
                    )}
                    {repo.stars > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <Star aria-hidden="true" className="h-3 w-3 text-[#f59e0b]" />
                        {repo.stars}
                      </span>
                    )}
                    <span className="ml-auto">
                      Updated {formatUpdatedDate(repo.pushedAt)}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

export default async function GitHubSummarySection() {
  const summary = await fetchGitHubSummary(personal.links.github);
  return <GitHubSummaryView summary={summary} />;
}
