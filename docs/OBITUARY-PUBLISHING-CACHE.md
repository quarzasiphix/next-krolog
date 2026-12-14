# Obituary publishing: remove visitor traffic from the KsięgaI gateway

Status: proposed, initial bounded list cache in this branch. No infrastructure or production deployment performed.

## Findings
- Pages Functions and ksiegai-gateway share the Cloudflare account's Workers request budget. A Cache API hit inside a Function still executes that Function.
- Home, hub and cemetery views request overlapping lists; each HTML edge cache is local to one data center and expires after 60 seconds. JSON, Markdown, calendar and sitemap have separate paths.
- Gateway SVG handler checks publication visibility on each request; it already caches the rendered SVG body locally by layout and renderer, but still invokes the gateway and public API for visibility. Never simply make that visibility check permanently cacheable.
- Initial mitigation: share two fixed 50-item list queries per edge location plus sitemap for 30 seconds; retain existing output limits, uncached search/detail/notice checks, and never cache errors. List HTML may show changes up to an additional 30 seconds later. This does not resolve account-wide Function usage.

## Target
KsięgaI owns private cases and publishes allowlisted revision data through a transactional outbox. Public sites consume a durable public projection; public requests never fall back to KsięgaI. Keep existing static export, public routes, SEO metadata, and formats.

1. Provision dedicated private R2 projection bucket and separate published-media bucket, never share with drafts, family records or other tenants. Bind projection to Pages. Use only a dedicated custom domain such as media.nekrolog-lodz.com for explicitly public media; no Worker on that hostname. Keep public object enumeration disabled; no credentials in public repo. Configure edge cache and security headers; serve only sanitized self-contained SVGs or raster exports.
2. On publish/correct, emit site/id/slug/revision and sequence after DB commit. Idempotent consumer creates approved SVG/PNG/PDF once, writes media and record, then atomically updates a per-channel manifest pointer last. Use versioned paths, checksums, and monotonic revisions. Retry failures and reconcile via bounded scheduled job independent of visitors. Do not mark public delivery complete until files and manifest are ready. Do not embed gateway image URLs in HTML, JSON, Markdown, Open Graph or print views.
3. Build index of all active public records with local search, cemetery/date filters, archive pagination, and sitemap. Render HTML/JSON/MD/ICS from one revision. Validate slugs and query bounds, no unknown-slug or arbitrary search cache miss calls to origin. Use Europe/Warsaw date and time for daily group changes; no minute-by-minute republishing necessary, use controlled local rendering or client display adjustments. Preserve canonical URLs and noindex rules.
4. Withdrawal/channel suspension: write monotonic tombstone, remove record from manifest, remove public media objects including prior revisions, invalidate every affected HTML/JSON/MD/ICS/print/list/sitemap and media URL across CDN. Disable stale serving for withdrawn data; use short revocable cache lifetimes and revalidation, with explicit propagation SLA and retries. Browser copies already downloaded cannot be revoked. Confirm purge failures are monitored; reconcile before allowing long TTL. Never serve a previous revision after observing a withdrawal.
5. Serve public HTML from CDN before Pages Functions using narrowly scoped public GET/HEAD cache rules (respect origin Cache-Control, never cache auth/preview/POST). Normalize tracking params and cap query variants; arbitrary searches use local index and rate limiting, not a gateway. Longer term pre-render all stable representations as static objects and preserve same-domain routes without per-request Function execution where feasible. Test cache behavior on actual Pages custom domain and preserve correct 404/410 and error semantics.
6. Initial backfill: authenticated controlled sync of published records, paginate with cap, copy each public image once, verify count, revisions, checksums, and withdrawal behavior; shadow read, compare, then cut over with feature flag. Rollback must not resurrect tombstones. No live-public fallback in final state.
7. Monitor gateway obituary route counts, Pages executions, CDN hit ratio, R2 operations, publish latency, backlog, purge errors and tombstone age. Baseline before change, compare 24h after. Budget and rate-limit expensive endpoints, never log names/search terms.

## Acceptance
- 1,000 public views, including cold CDN, random unknown slugs, formats and searches: zero gateway requests after cutover.
- One publish renders each media variant at most once per revision in successful delivery; retries are idempotent.
- Corrected and withdrawn data disappear within measured agreed SLA, including media URL direct access and every public format; no stale resurrection.
- Site continues serving valid published records during gateway outage; missing snapshot is 503, not silently empty.
- Existing npm run test:functions and npm run build pass; add cross-site isolation, duplicate/out-of-order events, failure injection, cache purge and browser/CDN verification.
