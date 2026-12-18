# Backend-down fallback (snapshot)

The public pages read from the backend at build time and every 60 s after. If the
backend is asleep (free-tier Render), slow or failing, those reads fall back to
`data/api-snapshot.json` — a committed copy of the backend's public responses —
so a build never fails and a page never blanks because the backend is down.

## Refresh it (whenever you change content)

```bash
# backend running and seeded (locally or deployed)
npm run snapshot                                   # http://localhost:3001/api
API_URL=https://my-api.onrender.com/api npm run snapshot
git add data/api-snapshot.json && git commit -m "Refresh snapshot"
```

All-or-nothing: if any request fails nothing is written, and it refuses to
overwrite the file with an empty snapshot (unseeded DB) unless `--allow-empty`.
A cold Render backend is retried for about a minute before giving up.

The file shipped in the repo is an empty placeholder (every list is `[]`). Until
you run the command above, a backend outage renders empty sections instead of
failing. Run it once after seeding, before the first deploy.

## Vercel with a backend that is often off

Vercel runs `npm run vercel-build` (instead of `build`) when it exists:
`node scripts/snapshot.mjs --soft && next build --webpack`.

- Backend reachable at build time → the snapshot is refreshed first, so that
  deployment ships a snapshot matching the live content.
- Backend off / asleep / unseeded → the refresh is skipped silently (exit 0) and the
  committed snapshot is used. The build never fails because of it.
- Set `API_URL` (absolute, server-side) in the Vercel project; the script reads it.
  Optionally set `SNAPSHOT_FALLBACK_TIMEOUT_MS=3000` so a dead backend costs 3 s,
  not 8 s, per request while building.

Pages are static/ISR, so with the backend off visitors still get every page that
existed at deploy time. After you publish content while the backend is ON, redeploy
(or trigger a Vercel deploy hook) so the snapshot picks it up — otherwise, once the
backend goes off, the next 60 s revalidation serves the older snapshot.
Blog search keeps working offline in a reduced form: if the backend search fails, the
page filters the posts it already has (title, excerpt, tags; accent-insensitive) and
shows a small "offline" notice. Ambient music is lazy: no audio file is requested until
the visitor's first click/keypress, so the 3-6 MB tracks never download for bounces.
What can never work offline: the contact form, the snake captcha, and admin.

## What falls back, and what never does

| Situation | Result |
|---|---|
| Network error, timeout (8 s), 5xx, 429 | Snapshot served, one line to stderr: `[snapshot-fallback] GET /blogs failed (...)` |
| Live 404 (post/project deleted) | Still a 404 — never stale data |
| Other 4xx | Error, as before |
| Path not in the snapshot (e.g. a post published after the last snapshot) | Original error |
| Admin screens, anything with an access token, any POST/PATCH/DELETE | Always live — never the snapshot |

Only the public Server Component pages use it (`loadPublic*.ts` loaders, the
sitemap). Admin code keeps the original `load*.ts` loaders.

A fallback during ISR is cached until the next revalidation (60 s), then the live
backend is tried again, so the site heals itself once the backend is back.
Tune the wait with `SNAPSHOT_FALLBACK_TIMEOUT_MS` (server runtime env).

## Notes

- `next dev` with the backend off now shows snapshot data plus stderr lines
  instead of a hard error. Look for `[snapshot-fallback]` if something looks stale.
- Posts/projects published after the last snapshot 404 or error while the
  backend is down; the list pages simply won't show them.
- Vercel and Docker builds both include `data/` (it is committed and not in
  `.dockerignore`).
