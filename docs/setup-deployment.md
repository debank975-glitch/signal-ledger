# Local setup and deployment

## Requirements

- Node.js 20.9 or later and npm.
- A Supabase project only if testing database ingestion.
- A Vercel project only if deploying with the included 15-minute cron schedule.

## Run the demo

In PowerShell:

```powershell
Set-Location .\signal-ledger
npm install
npm run dev
```

Visit `http://localhost:3000`. The DEMO edition does not need environment variables. Production checks:

```powershell
npm run lint
npm run build
npm start
```

## Configure Supabase

1. Create a Supabase project and open its SQL Editor.
2. Run `supabase\migrations\20261208180000_create_editorial_schema.sql`.
3. Optionally run `supabase\seed.sql`. Its rows are explicitly marked `DEMO`, have no publisher, and are excluded by the public database policies.
4. Copy `.env.example` to `.env.local` and use values from the Supabase project settings:

```powershell
Copy-Item .env.example .env.local
```

Set `SUPABASE_URL` to the project URL and `SUPABASE_SERVICE_ROLE_KEY` to the server-side service key. Never prefix the service key with `NEXT_PUBLIC_`, expose it to browser code, or commit `.env.local`.

Set `SITE_URL` to the actual site origin for the RSS channel. Set `EDITORIAL_CONTACT_EMAIL` to a monitored editorial address before publishing contact information.

## Feed approval and ingestion

The source registry is `src\config\sources.ts`. It lists approved sources and only includes endpoints directly checked to return a publisher-identified RSS or Atom response. The checked feeds are **not enabled**: `feedStatus` remains `verified-pending-terms`, and `ingestionEnabled` is `false`.

Before enabling an outlet, review its current feed terms and applicable licensing requirements. Only after approval, change that source to `feedStatus: "ready"` and `ingestionEnabled: true`. Keep its explicit `articleHosts` allowlist accurate. The service rejects redirects, non-XML responses, oversized feeds, non-HTTPS article links, and article links outside that allowlist. It stores headlines and source metadata—not feed descriptions or full article text. New records stay `pending-review` and `UNCLASSIFIED`; they are not published automatically.

The ingestion endpoint requires an `Authorization: Bearer <CRON_SECRET>` header. Generate a secret in PowerShell:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

Set the generated value as `CRON_SECRET` in the deployment environment. `vercel.json` schedules `GET /api/ingest` every 15 minutes. Vercel sends the configured `CRON_SECRET` as a bearer token; see the [Vercel Cron Jobs documentation](https://vercel.com/docs/schedules/cron-jobs).

With the current source settings, the endpoint deliberately responds that no feeds are enabled. Do not treat ingestion as live publishing: the site does not yet render published database records or provide the authenticated editorial approval dashboard.

## Deploy to Vercel

1. Import the project and set the Vercel **Root Directory** to `signal-ledger`.
2. Add `SITE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CRON_SECRET`, and `EDITORIAL_CONTACT_EMAIL` to the appropriate Vercel environments. Keep service keys server-only.
3. Deploy the site and confirm `/api/health`, `/sources`, `/robots.txt`, and `/rss.xml`.
4. Leave all feeds disabled and keep the site noindexed until live content display, source attribution, editorial approval, and correction workflows are complete.

## Before a public launch

The current robots policy disallows crawling and metadata marks pages `noindex`; the sitemap is empty by design. Do not remove those protections until real content is served from the database, every public story has verified source attribution, and the sitemap and SEO metadata can be generated from published stories. The newsletter, push notifications, analytics, authentication, and admin UI are not configured.
