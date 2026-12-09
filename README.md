# Signal Ledger

An editorial technology-news site built with Next.js, TypeScript, and Tailwind CSS. Publisher feed items stay private until an editor reviews and publishes them.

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

The source registry has 15 enabled feeds; TechCrunch is disabled after returning HTTP 403. Ingestion stores items as pending review. Editors sign in at `/editor` through the allowlisted Supabase Auth account, and only published stories appear on public pages and RSS. See [Local setup and deployment](docs/setup-deployment.md) for required environment variables and migrations.
