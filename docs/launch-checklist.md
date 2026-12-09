# Pre-launch testing checklist

This is an acceptance checklist, not a claim that every item has been verified. Re-run it against the deployed configuration and real approved feeds before launch.

## Content, sources, and editorial safety

- [ ] Confirm every feed is on the approved list and that its terms permit the intended use.
- [ ] Confirm feed host, response format, article-host allowlist, and direct article links.
- [ ] Confirm RSS/Atom failures leave previously cached stories available and are logged per source.
- [ ] Confirm ingestion never stores the feed description or full article text without permission.
- [ ] Confirm duplicate clustering is conservative and uncertain matches stay separate for review.
- [ ] Confirm every public story has a summary, source, direct link, source label, publication time, and update time when available.
- [ ] Confirm stories cannot become public with `UNCLASSIFIED`, DEMO, missing summaries, or missing source references.
- [ ] Confirm corrections and updates are visible and the report-an-error contact is monitored.
- [ ] Confirm the public site contains no DEMO stories, sample timestamps, or placeholder source links.
- [ ] Confirm no story is published before editorial review and the approval workflow is auditable.

## Functionality

- [ ] Test homepage, category filters, search suggestions, search filters, story pages, saved stories, source list, policy pages, 404, RSS, and sitemap.
- [ ] Test light/dark theme, system-preference default, persistence, and local-time formatting across time zones.
- [ ] Test text-size controls, browser text-to-speech, share/copy behavior, and error states.
- [ ] Test ingestion with a valid feed, malformed feed, timeout, non-XML response, oversized response, unapproved host, and duplicate item.
- [ ] Test unauthorized cron requests, missing environment variables, partial feed failure, and database failure.
- [ ] Confirm no secrets appear in HTML, browser bundles, logs, or repository files.
- [ ] Confirm bookmarks remain local and newsletter/contact forms do not claim success when not configured.

## Responsive layout

- [ ] Inspect 360px, 768px, 1024px, and 1440px viewport widths.
- [ ] Check horizontal overflow, navigation, hero, story cards, filters, source badges, article reading width, and footer layout.
- [ ] Check image fallbacks and attribution on slow or unavailable image requests.

## Accessibility

- [ ] Complete keyboard-only navigation, including search suggestions, menus, filters, dialogs, and buttons.
- [ ] Verify visible focus, skip link, heading order, landmarks, labels, accessible names, and status announcements.
- [ ] Test with a screen reader and 200% zoom.
- [ ] Verify WCAG AA text/control contrast in light and dark themes.
- [ ] Verify reduced-motion behavior and that any moving ticker can be paused.

## Performance, SEO, and deployment

- [ ] Measure Lighthouse on production-like desktop and mobile runs; address core web vitals and accessibility findings.
- [ ] Confirm metadata, canonical URLs, Open Graph, and NewsArticle JSON-LD contain only real published data.
- [ ] Confirm `robots.txt` and sitemap permit only intended public routes; keep DEMO pages noindexed.
- [ ] Verify cache freshness, stale-content behavior, feed cadence, and CDN headers.
- [ ] Verify HTTPS, cron authentication, environment-variable separation, database RLS, rate limits, and error logging.
- [ ] Verify backup/restore and an incident plan for feed errors, corrections, and compromised credentials.
