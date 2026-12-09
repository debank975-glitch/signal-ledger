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
3. Run `supabase\migrations\20261209140000_add_editorial_review_rpc.sql`. This adds the transaction-safe publish/hide operation and writes an editorial audit event.
4. In Supabase Authentication, enable email/password sign-in, keep public sign-ups disabled, and create the editor account from the dashboard.
5. Copy `.env.example` to `.env.local` and use values from the Supabase project settings:

```powershell
Copy-Item .env.example .env.local
```

Set `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `SUPABASE_SECRET_KEY` from the project settings. The app also accepts the legacy `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` names. Keep the secret key server-only: never prefix it with `NEXT_PUBLIC_`, expose it to browser code, or commit `.env.local`.

Set `EDITORIAL_ADMIN_EMAILS` to a comma-separated allowlist of Supabase Auth editor emails (for example, `editor@example.com`). Only those accounts can use `/editor`; public registration is not provided. Set `SITE_URL` to the actual site origin for the RSS channel and `EDITORIAL_CONTACT_EMAIL` to a monitored editorial address before publishing contact information.

## Feed approval and ingestion

The source registry is `src\config\sources.ts`. It lists approved sources and only includes endpoints directly checked to return a publisher-identified RSS or Atom response. Fifteen verified feeds are enabled. TechCrunch is temporarily disabled because its endpoint returned HTTP 403; re-enable it only after confirming a working publisher feed and applicable terms.

Before enabling an outlet, review its current feed terms and applicable licensing requirements. Only after approval, change that source to `feedStatus: "ready"` and `ingestionEnabled: true`. Keep its explicit `articleHosts` allowlist accurate. The service rejects redirects, non-XML responses, oversized feeds, non-HTTPS article links, and article links outside that allowlist. It stores headlines and source metadata—not feed descriptions or full article text. New records stay `pending-review` and `UNCLASSIFIED`; they are not published automatically.

The ingestion endpoint requires an `Authorization: Bearer <CRON_SECRET>` header. Generate a secret in PowerShell:

```powershell
$bytes = New-Object byte[] 32
$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$rng.GetBytes($bytes)
[Convert]::ToBase64String($bytes)
```

Set the generated value as `CRON_SECRET` in the deployment environment. On Vercel Hobby, `vercel.json` schedules `GET /api/ingest` once daily at 08:00 UTC (Vercel may run it within the scheduled hour). Vercel sends the configured `CRON_SECRET` as a bearer token; see the [Vercel Cron Jobs documentation](https://vercel.com/docs/schedules/cron-jobs).

New feed items are saved as `pending-review` and `UNCLASSIFIED`; no story is published automatically. Visit `/editor`, sign in with the allowlisted Supabase Auth account, review all publisher links, write or verify a summary, choose a category and label, then publish. Hide unsuitable items from the queue; hidden items can be restored. Each review action is recorded in `editorial_events`.

The homepage, category pages, search, story pages, and RSS feed show published non-demo stories from Supabase. Pending and hidden stories are not exposed publicly. The editorial dashboard is not indexed.

## Deploy to Vercel

1. Import the repository and leave the Vercel **Root Directory** at the repository root.
2. Add `SITE_URL`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `CRON_SECRET`, `EDITORIAL_CONTACT_EMAIL`, and `EDITORIAL_ADMIN_EMAILS` to the appropriate Vercel environments. The app also accepts the legacy anon/service-role variable names; keep the secret key server-only.
3. Deploy the site and confirm `/api/health`, `/sources`, `/editor/login`, `/robots.txt`, and `/rss.xml`.
4. Sign in at `/editor`, publish a reviewed story, and verify its homepage/category/story/RSS display and source attribution.
5. Keep the site noindexed until the editorial team has completed the pre-launch checks below.

## Before a public launch

The current robots policy disallows crawling and metadata marks pages `noindex`; the sitemap is empty by design. Do not remove those protections until every public story has verified source attribution, and the sitemap and SEO metadata can be generated from published stories. The newsletter, push notifications, and analytics are not configured.
