# Roadmap

## Release 1 — Safe publishing foundation

- Finish database-backed story rendering and story metadata.
- Build authenticated editorial tools to approve, feature, hide, flag, and correct stories.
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

The current release is a DEMO prototype. No feed terms have been cleared, every feed is disabled, published database content is not yet rendered by the site, and there is no authenticated editorial dashboard. Resolve these before describing Signal Ledger as a live news service.
