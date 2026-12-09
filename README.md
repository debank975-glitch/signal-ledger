# Signal Ledger

An editorial technology-news prototype built with Next.js, TypeScript, and Tailwind CSS. Its sample stories are clearly marked DEMO; no live feeds are active.

## Run locally

```powershell
Set-Location .\signal-ledger
npm install
npm run dev
```

Open `http://localhost:3000`. The demo runs without API keys or a database.

## Project guides

- [Local setup and deployment](docs/setup-deployment.md)
- [Pre-launch testing checklist](docs/launch-checklist.md)
- [Product roadmap and current limitations](docs/roadmap.md)

## Current publishing status

The approved source registry and RSS ingestion path are implemented, but every feed remains disabled pending rights review. Ingestion requires a Supabase project and `CRON_SECRET`. The current site does not yet read published records from the database or include an authenticated editorial dashboard, so it is a prototype—not a production live-news service.
