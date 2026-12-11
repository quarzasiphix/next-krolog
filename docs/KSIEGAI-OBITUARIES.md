# Obituaries from KsięgaI: integration plan
Created: 2026-12-10
Status: **O1 deployed 2026-12-11**; channel connected, obituaries live. Directory redesign: §9. See §8 for what was built and how it differs from this plan.

The full architecture lives in the KsięgaI repository, in `docs/plans/obituary-platform/` (README, 01–09, ADR-062–068).
This file covers the parts that concern this website.

> This repository is **public**. Never commit real obituary data, fixtures with real names, API secrets, analytics
> numbers or Search Console exports here.

## 1. What changes

- Funeral home employees prepare and publish online obituaries ("Nekrolog internetowy") inside KsięgaI, from the
  funeral case, with the family's consent recorded.
- This site shows the published obituaries by reading the KsięgaI public API:
  - `GET https://api.ksiegai.pl/v1/public/obituaries?site=nekrolog-lodz` for lists;
  - `GET …/obituaries/nekrolog-lodz/<slug>` for one obituary;
  - `GET …/obituaries/nekrolog-lodz/sitemap` for the sitemap.
- The site stores no obituary data and has no database. KsięgaI is the only source of truth.

## 2. Rendering (decision ADR-066)

The site stays a static Next.js export. **Only** the obituary paths are served by Cloudflare Pages Functions, which
fetch the API and return server-rendered HTML:

```
functions/
  _lib/obituaryApi.ts          fetch + timeout + ETag revalidation; typed obituary@1 / obituary-list@1
  _lib/obituaryHtml.ts         escaped HTML template (detail, list items, 410 page)
  _lib/shell.ts                loads /nekrologi-szablon/ (static shell built by Next) and injects head + main
  _lib/edgeCache.ts            Cache API, s-maxage=60, never serves a cached 200 after a 410
  nekrologi-lodz/index.ts      /nekrologi-lodz (hub)
  nekrologi-lodz/[slug].ts     /nekrologi-lodz/<slug> (+ /index.md, /index.json)
  nekrologi-lodz/archiwum/[month].ts
  n/[id].ts                    /n/<public_id> → 301 to the canonical slug (O2, QR codes)
  sitemap-nekrologi.xml.ts     static nekrologi pages + published, indexable obituaries
public/_routes.json            { "version": 1, "include": ["/nekrologi-lodz", "/nekrologi-lodz/*", "/n/*", "/sitemap-nekrologi.xml"], "exclude": [] }
app/nekrologi-szablon/page.tsx static shell: Navbar + Footer + empty <main data-slot>, noindex, outside sitemaps
```

Why Functions and not build-time pages:
- Cloudflare Pages keeps every old deployment reachable at its own `*.pages.dev` URL. A statically built obituary
  would therefore stay public there after it is withdrawn.
- Functions ask the live API on every deployment, so a withdrawn obituary returns 410 everywhere within 60 seconds.
- Publishing needs no rebuild (builds take 3–5 minutes today).

The existing `app/nekrologi-lodz/page.tsx` and `app/sitemap-nekrologi.xml/route.ts` are removed once the Functions
ship. Their guide text and the static nekrologi entries move into the hub Function and the sitemap Function.
`lib/sitemap-groups.ts` stops emitting the `nekrologi` child (the Function serves it), and `sitemap-index.xml` keeps
pointing to it.

## 3. Pages

| URL | Content | Indexing |
|---|---|---|
| `/nekrologi-lodz` | "Najbliższe pogrzeby" (from today, by ceremony date), "Ostatnio opublikowane", name search (`?q=` works without JS), links to cemetery pages, the guide text below | index |
| `/nekrologi-lodz/<slug>` | name, dates, age, ceremony (date, time, place), cemetery linked to `/cmentarze-lodz/<slug>` when the name matches `lib/cemeteries.ts`, map link, texts, share button, print stylesheet, funeral-home attribution with phone | index, unless the API says `robots.index=false` |
| `/nekrologi-lodz/archiwum/<yyyy>-<mm>` | one month, only when it has ≥ 3 obituaries | index from 10 items, otherwise noindex |
| withdrawn URL | 410 "Ten nekrolog został wycofany", no personal data | noindex |

The slug looks like `jan-kowalski-2026-12-14` and never changes after publication.

## 4. SEO

- Title: `Jan Kowalski – pogrzeb 14.12.2026, Cmentarz Doły | Nekrolog Łódź`. The description gives the date and time of
  death and the ceremony.
- Self-canonical on this site (it is the primary channel). Copies elsewhere canonicalise here.
- JSON-LD: `WebPage` plus `BreadcrumbList` only. No `Event`, no invented `Person` data.
- Open Graph: `article`, with the photo once photos exist (phase O2).
- `.md` / `.json` companions with `Content-Signal: search=yes, ai-input=yes, ai-train=no`. The static
  `scripts/export-markdown.mjs` keeps excluding `/nekrologi-lodz/*`.
- `sitemap-nekrologi.xml` lists only published, indexable obituaries, with `lastmod`.

## 5. Freshness and withdrawal

| Event in KsięgaI | Effect here |
|---|---|
| publish | KsięgaI purges `/nekrologi-lodz` and the sitemap (Cloudflare purge-by-URL on this zone); the new page renders on first request |
| correction | purge the detail page, its companions, the hub, the archive month and the sitemap |
| withdrawal | the same purge. The API answers 410, so the page is 410 within ≤ 60 s even if the purge fails |
| API outage | serve the last cached copy, otherwise 503 with `Retry-After`. Never a 404 or an empty list |

Open point OD-14: confirm that KsięgaI's Cloudflare token may purge the `nekrolog-lodz.com` zone. The zone and the
Pages project are in the same account.

## 6. Privacy on this site

- Only what the API returns is shown. The API never returns family phone numbers, addresses, PESEL or notes.
- Analytics: obituary pages report the path as `/nekrologi-lodz/:slug` (or no event). No names in event properties.
- The legacy `lib/supabase/*` client is not used for obituaries. Its project no longer exists.

## 7. Work items (phase O1, after the KsięgaI API exists)

1. Add `app/nekrologi-szablon/page.tsx` (static shell) and exclude it from sitemaps and `.md` export.
2. Add `functions/_lib/*` and the Functions above, plus `public/_routes.json`.
3. Write tests with a mocked API: escaping, 410, 304 revalidation, outage fallback, sitemap contents and the
   `robots.index=false` handling.
4. Remove the static `/nekrologi-lodz` page and the nekrologi sitemap route. Move the guide copy.
5. Check `_redirects` for conflicts with the new paths (`node scripts/check-redirects.mjs`).
6. Do an end-to-end check with a fictitious obituary on a paused KsięgaI channel, then a real one only with the
   owner's approval.

## 8. Built in O1 (deployed 2026-12-11)

| File | Does |
|---|---|
| `functions/_lib/obituaryApi.ts` | API client: 5 s timeout; result `ok` / `gone` (410) / `missing` (404) / `error`. An outage is never treated as "not found". |
| `functions/_lib/obituaryHtml.ts` | escaped templates (detail, hub lists, search, 410, 503), head tags, JSON-LD (`WebPage` + `BreadcrumbList`), `injectPage()` |
| `functions/_lib/edgeCache.ts` | Cache API: fresh copy 60 s, "last good" copy 24 h used only during an outage. A 410 deletes both copies. |
| `functions/_lib/headers.ts` | security headers (`_headers` does not apply to Functions); `noindex` on `*.pages.dev` |
| `functions/nekrologi-lodz/[slug].ts` | 200 into the `/nekrologi-szablon` shell; 410 page with no personal data; 404; 503 + `Retry-After` (or the last good copy); uppercase redirects to lowercase |
| `functions/nekrologi-lodz/index.ts` | the static guide page with the live lists put into its `hub` slot; `?q=` search (noindex); other query strings redirect to the plain URL |
| `functions/sitemap-nekrologi.xml.ts` | the static sitemap plus published, indexable obituaries; unchanged during an outage |
| `app/nekrologi-szablon/page.tsx` | the shell for one obituary: noindex, skipped by the `.md` export |
| `public/_routes.json` | Functions run only for `/nekrologi-lodz`, `/nekrologi-lodz/*` and `/sitemap-nekrologi.xml` |
| `tests/functions/obituaries.test.mts` | `npm run test:functions`: fictional data, mocked API and ASSETS (12 tests) |

Differences from §2:
- The static `app/nekrologi-lodz/page.tsx` and the sitemap route **stay**. The Functions wrap them: the hub gets a
  `data-obituary-slot="hub"` element, and the sitemap Function adds entries to the built XML. If the API is down or
  the channel is not set up yet, the page and the sitemap stay as they are today.
- Slots use `dangerouslySetInnerHTML={{ __html: '' }}` so React hydration keeps the inserted HTML. `Breadcrumb`
  renders nothing on `/nekrologi-lodz/*` and `/nekrologi-szablon`, because the shell is built at one path and
  served at another. The obituary HTML has its own breadcrumbs.
- PostHog `before_send` reports obituary URLs as `/nekrologi-lodz/:slug`.
- Not built yet: the archive months, `/n/<id>`, the `.md` / `.json` companions, ETag revalidation towards the API,
  cache purge from KsięgaI (OD-14), and photos (O2).

Configuration (Pages environment variables, both optional):
- `OBITUARY_API_BASE`, default `https://api.ksiegai.pl/v1/public/obituaries`
- `OBITUARY_SITE_KEY`, default `nekrolog-lodz`

Before the first deploy:
1. The KsięgaI migration, edge functions and gateway are live.
2. The funeral home connects this site in KsięgaI: site key `nekrolog-lodz`, address `https://nekrolog-lodz.com`,
   path `/nekrologi-lodz/{slug}`.
3. Until a channel exists, the API answers 404 and the site looks as it does today.


## 9. Directory redesign (2026-12-11)

Full description of the formats and rules: [OBITUARY-PUBLIC-CONTRACT.md](OBITUARY-PUBLIC-CONTRACT.md).

- One view model (`functions/_lib/obituaryModel.ts`) feeds HTML, Markdown, JSON, JSON-LD, the calendar file and lists.
- Directory `/nekrologi-lodz`: filters by name (accents optional, done by the API), funeral day and cemetery; upcoming
  funerals grouped by day, latest obituaries, archive `/nekrologi-lodz/archiwum` with crawlable pages.
- Detail page: name as H1, dates, published text, "Informacje o pogrzebie" as stages, cemetery links, calendar
  (Europe/Warsaw), share, print, the klepsydra when KsięgaI publishes one.
- Cemetery pages get "Pogrzeby: …" from `functions/cmentarze-lodz/[slug].ts` and a `.json` copy.
- Hydration fix: the old live-refresh components replaced server HTML with an error block whenever a background
  fetch failed (content appeared, then disappeared), and polled every 30 s. `components/ObituarySlot.tsx` now keeps
  the server HTML, fetches only when a client-side navigation left the slot empty, and puts back the head tags
  (title, robots, canonical) the Function wrote. The shell no longer carries a canonical or robots tag of its own.
- `_redirects` do not apply to Function routes: the legacy cemetery aliases are excluded in `public/_routes.json`.

## 10. Planned optional flower orders (2026-12-11)

- [ ] Design and pilot personal flowers and shared floral tributes on eligible obituaries, with family opt-in and fulfillment through KsięgaI.
- Implementation checklist and release gates: [OBITUARY-FLOWERS.md](OBITUARY-FLOWERS.md). No change to the live obituary contract until the new capability is implemented and approved.
