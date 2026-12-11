# Admin Panel on Vercel (Planned / Not Yet Implemented)

> **Current Status:** The `/admin` route is **not implemented** in this repository (`src/app/admin/` does not exist). Content is currently managed by editing `public/data/projects.json` and `public/data/personal.json` directly and pushing to GitHub.

This document outlines how to host an `/admin` panel on Vercel if Phase 3 of [TASKS.md](../TASKS.md) is implemented later.

## What works out of the box on Vercel

- Next.js App Router (`/admin` route)
- Server Actions for authentication (httpOnly cookie + `ADMIN_PASSPHRASE` env var)
- Static JSON reads from `public/data/*.json` at build time / request time

## What does NOT work on Vercel

- `fs.writeFile()` to `public/data/projects.json` — Vercel's filesystem is **read-only** in production

## Recommended persistence options

| Option | Effort | Best for |
|--------|--------|----------|
| **Vercel KV / Upstash Redis** | Low | Simple key-value JSON blobs; free tier sufficient |
| **Supabase** | Medium | Postgres table if you want structured queries later |
| **GitHub API** | Medium | Commit JSON changes to repo (triggers redeploy) |
| **Local-only admin** | None | Edit `public/data/*.json` in IDE; redeploy manually |

The admin UI stays the same — only `saveProjects()` / `savePersonal()` swap their storage backend.

## Environment variables (Vercel dashboard, if `/admin` is added)

```bash
ADMIN_PASSPHRASE=your-long-random-passphrase
# If using Redis / KV:
KV_REST_API_URL=...
KV_REST_API_TOKEN=...
```

## Security checklist

- No link to `/admin` on the public site
- `src/app/robots.ts` — **Already implemented:** disallows `/admin/`
- Admin page metadata: `robots: { index: false }` (required when `/admin` is created)
- Never commit `.env.local`
