# Roadmap

## Release 1 — Safe publishing foundation

- Render published stories on the homepage, categories, search, story pages, and RSS.
- Provide allowlisted Supabase Auth editorial sign-in and review, publish, hide, and restore actions.
- Record editorial decisions in the database audit log.
- Add approved-source synchronization, source-term review records, and auditable feed enablement.
- Add integration tests for feed parsing, host validation, deduplication, database failures, and editorial state transitions.
- Keep every story private until source attribution and editorial review requirements pass.

## Release 2 — Reader features

- Add source/date/label filters, pagination, related coverage, and a live “new stories available” refresh.
- Add newsletter provider integration with consent, unsubscribe, and delivery management.
- Add optional push alerts with explicit opt-in and rate limits.
- Add topic follows and preferred sources; keep bookmarks local unless accounts are introduced.
- Add glossary entries and explain-it-simply summaries with provenance and editorial controls.

## Release 3 — Trust and coverage context

- Add reviewed multi-outlet clustering with merge/split audit history.
- Add an outbound Ground News coverage link when legally and technically available.
- Add source reliability configuration and display rules reviewed by editors.
- Add public corrections history and source-quality monitoring.

## Release 4 — Scale and localization

- Add a durable cache and database search tuning based on measured traffic.
- Add validated email digests, privacy-friendly analytics, and performance budgets.
- Add additional language support only with a real translation and editorial review workflow.
- Evaluate accounts, saved-sync, and a PWA only after the privacy and security model is documented.

## Current blockers to a production news launch

The live publishing workflow requires migration `20261209140000_add_editorial_review_rpc.sql`, `SUPABASE_PUBLISHABLE_KEY` (or legacy `SUPABASE_ANON_KEY`), `EDITORIAL_ADMIN_EMAILS`, and at least one invited/created Supabase Auth editor account. Confirm these are configured in the deployed environment before using `/editor`.

The enabled feeds still require an outlet-by-outlet terms review. TechCrunch remains disabled after returning HTTP 403. The public site remains noindexed with an empty sitemap until published content, source attribution, corrections contact, metadata, and the launch checklist have been reviewed.
