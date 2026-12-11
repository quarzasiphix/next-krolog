# Obituary platform (nekrologi) — implementation plan

Date: 2026-12-10 · Status: **plan, not built** · Related: `SEO-GROWTH-REVIEW-2026-12-10.md` §1.1, §1.3

## 1. Goal and why

Turn `/nekrologi-lodz` from an informational page into a real, trustworthy list of funeral notices **for funerals organised by Nekrolog Łódź**. Each notice is published only with the family's consent.

Three outcomes:
1. **Search intent match.** "nekrolog łódź", "nekrologi łódź" and "cmentarz X pogrzeby/nekrologi" are mostly people looking for a notice or a funeral time (review §1.1, §1.3). Today the site cannot answer them.
2. **Brand and entity.** Notices are shared by families and mourners, which brings visits, brand searches and natural links to the business name.
3. **Service to families.** One link with the time, place and directions, ready to text to relatives. This replaces phone calls and paper klepsydry on lampposts.

What the platform is **not**: a register of every death in Łódź, scraped notices from other funeral homes, or auto-published case data.

## 2. Decisions the owner must make first (blocking)

| # | Decision | Proposed default |
|---|---|---|
| D1 | Consent wording and who may give it | The organiser (case party with role `organizer`/`authorized`) agrees in writing or by SMS. The text is saved with a timestamp. |
| D2 | Fields that may be public | Name, age **or** birth year, date of death, ceremony date, time and place, cemetery, and an optional short text. Never PESEL, place of death, address or organiser contacts. |
| D3 | Photo | Only if the family provides it and agrees. No photo by default. |
| D4 | Retention and indexing | Notices stay public and indexable for 24 months, then are kept with `noindex` or removed. The family can withdraw at any time. |
| D5 | Takedown channel | Phone plus an e-mail address shown on every notice. Withdrawal within 24 hours. |
| D6 | Condolences/comments | **Not in phase 1** (moderation burden and abuse risk). |
| D7 | Notices from other funeral homes | No. Only our own cases. |

## 3. Architecture

### 3.1 Source of truth: KsięgaI

KsięgaI already holds every field a notice needs, on `funeral_cases`:
- deceased (name, dates, gender);
- `ceremony_date`, `ceremony_time`, `ceremony_location`, `start_location`;
- `cemetery`, `cemetery_address`, `crematorium`.

It also has versioned klepsydry (`funeral_klepsydry`, `funeral_klepsydra_versions` with an immutable `snapshot`), and a klepsydra editor at `/funeral/:id/klepsydra`.
**No second database.** The Nekrolog site only reads published projections.

New in KsięgaI (one migration, additive):

```
funeral_obituaries
  id uuid pk, business_profile_id, case_id (unique per case),
  status text check in ('draft','approved','published','withdrawn'),
  slug text unique per business_profile,            -- e.g. jan-kowalski-2026-12-14
  public jsonb not null,                            -- the frozen public projection (see 3.2)
  klepsydra_version_id uuid null,                   -- optional: publish a rendered klepsydra
  consent jsonb not null,                           -- {party_id, method, text, at, scope[]}
  indexable boolean not null default true,
  published_at, withdrawn_at, withdrawal_reason, created_by, updated_by, timestamps
funeral_obituary_events (audit log: action, actor, at, diff)
```

- RLS: business members only. Writes go through `rpc_funeral_obituary_*` functions that check the transitions: draft → approved → published → withdrawn, plus published → published for corrections, which re-freeze `public`.
- **Publishing freezes a copy** (`public`), so later edits to the case never leak to the public page unless an employee republishes.

### 3.2 Public projection (the only data that leaves KsięgaI)

```
{ slug, display_name, age?, birth_year?, death_date,
  ceremony: { date, time, kind, location, start_location? },
  cemetery: { name, slug?, address? },          -- slug links to /cmentarze-lodz/<slug> when known
  text?, photo_url?, klepsydra_png_url?, updated_at }
```

### 3.3 Read API

Add `domains/obituaries` to the existing `public-api` edge function. This follows its README conventions: no auth, and per-action checks.
- `obituaries.list` (`business`, `from`, `to`, `cemetery`, `cursor`) returns published items only.
- `obituaries.get` (`business`, `slug`).

Rate-limited and cacheable. The business is identified by a public site key, not a profile id.

### 3.4 Rendering on nekrolog-lodz.com (static export)

**Chosen: build-time rendering plus a rebuild on change.**
- `next build` fetches `obituaries.list` and generates static HTML for each notice (`generateStaticParams`). The result is crawlable, fast and fits the current `output: 'export'` setup.
- A publish, correction or withdrawal in KsięgaI calls the **Cloudflare Pages deploy hook**. A build takes about 3–5 minutes today.
- A **daily scheduled rebuild** (GitHub Action cron or pg_cron calling the hook) moves notices from "upcoming" to "past".
- A late change on the day of the funeral must not wait for a build. The notice page therefore also fetches `obituaries.get` on the client and shows a "zmiana" banner if the time or place differs from the built HTML.

Rejected:
- **Pages Functions SSR:** it would make the site a mixed static/SSR app for a small number of pages.
- **Client-only rendering:** Google's rendering is delayed, and families' links would show an empty page while scripts load.

### 3.5 URLs and pages

| URL | Content | Indexing |
|---|---|---|
| `/nekrologi-lodz` | Upcoming funerals (by date), latest notices, name search, links to cemeteries, plus the existing guide content moved below | index |
| `/nekrologi-lodz/<slug>` | One notice: name, ceremony, cemetery with a link to its page and directions, share and print buttons, discreet attribution with phone | index (D4) |
| `/nekrologi-lodz/archiwum/<yyyy>-<mm>` | Monthly archive, built only for months that have notices | index if ≥ 3 notices, else noindex |
| `/cmentarze-lodz/<slug>` | **New block:** "Najbliższe pogrzeby na tym cmentarzu" (only ours, only when any exist) | unchanged |
| Name search | Client-side filter over the published list | not a URL; no indexable search pages |

No separate pages per cemetery filter in phase 1. The cemetery pages already carry that intent and rank well (review §1.3).

Slug: `imie-nazwisko-<ceremony yyyy-mm-dd>`, with `-2`, `-3` and so on added if a name clashes. A slug never changes after publication. A correction keeps the slug.

### 3.6 SEO and markup

- One self-canonical per notice. Unique title, e.g. "Jan Kowalski – pogrzeb 14.12.2026, Cmentarz Doły | Nekrolog Łódź". The description gives the ceremony time and place.
- JSON-LD: `WebPage` and `BreadcrumbList` only. There is no obituary rich result. Do not mark funerals up as `Event` (they are not public events for Google's event features) and do not add a `Person` that contains invented data.
- The sitemap gets a `sitemap-nekrologi.xml` group (already exists) containing published, indexable notices only.
- Withdrawn notice: removed from the build, so the URL returns 404 and drops out of the sitemap. For urgent cases, the owner uses Search Console's Removals tool.
- **Markdown/AI export: notices are excluded** (`export-markdown.mjs` skips `/nekrologi-lodz/*`) until the owner decides otherwise. Personal data should not be spread further than the families agreed to.

### 3.7 Privacy and safety

- Only the frozen `public` projection leaves KsięgaI. PESEL, notes, finances and contacts are never read by the public endpoint. This needs a unit test on the projection function.
- Analytics on notice pages: no names in event properties; send the page path only after hashing the slug, or send no path at all.
- Photos are served from a public bucket path that cannot be guessed. Withdrawal also deletes the photo object.
- Abuse case: a family wants a notice down immediately. Withdraw in KsięgaI, the deploy hook fires, and the page is gone in about 5 minutes. The procedure is documented in the KsięgaI README.

## 4. Phases and acceptance criteria

### Phase 0: decisions and fixtures (no production data)
- D1–D7 answered by the owner.
- A non-public fixture set (`fixtures/obituaries.sample.json`, clearly fake names, **never deployed**) for UI development.
- **Accept when:** the decisions are recorded in this document.

### Phase 1: KsięgaI publication (laptop work: migration + RLS + RPC)
- Migration `funeral_obituaries` and events, the RPCs, and the projection function with tests.
- A "Publikacja online" panel on the case page: preview, consent capture, publish, correct and withdraw, plus history.
- `public-api` actions `obituaries.list` and `obituaries.get`.
- **Accept when:**
  - (a) an unauthenticated list call returns only published items;
  - (b) a projection test proves no PESEL, contact or note field can appear;
  - (c) every state change writes an audit row;
  - (d) a withdrawn notice disappears from the API immediately.

### Phase 2: site rendering
- Build-time fetch with a timeout. If the API is down, keep the last good JSON committed by CI, or build without notices and warn. **The site build must never fail because of the API.**
- `/nekrologi-lodz` hub, notice pages, monthly archive and the cemetery block. Print stylesheet and share button.
- The deploy hook is wired from KsięgaI, plus the daily cron rebuild.
- **Accept when:**
  - (a) publishing in KsięgaI shows the notice live within 10 minutes;
  - (b) withdrawal returns a 404 within 10 minutes and removes it from the sitemap;
  - (c) Lighthouse mobile: performance ≥ 90 and accessibility ≥ 95 on a notice page;
  - (d) the Rich Results test shows valid breadcrumbs and no errors;
  - (e) no notice URL appears in the `.md` export.

### Phase 3: growth
- Notify the family with the notice link by SMS or e-mail from KsięgaI.
- Optional photo, and a printable QR code on paper klepsydry pointing to the online notice. This gives a natural offline-to-online loop.
- Measure:
  - impressions and clicks for "nekrolog/nekrologi Łódź", cemetery "pogrzeby" queries and notice URLs;
  - shares;
  - calls from notice pages (`data-phone-location="obituary"`).
- Consider condolences (D6) only after 3 months of operation.

## 5. Dependencies and risks

| Item | Risk | Mitigation |
|---|---|---|
| KsięgaI has one Supabase project, which is production | The migration touches production | Small, additive migration, dry-run per the phone migration flow or rehearse on the laptop |
| Static rebuild latency | A day-of change shows stale info | Client-side freshness check and banner (§3.4) |
| Few notices at launch | Thin hub | Hub keeps its guide content; archive pages noindexed below 3 notices |
| Consent misunderstanding | Legal and reputation harm | Explicit consent text, the family sees a preview, withdrawal within 24 hours |
| `klepsydra.` subdomain overlap | Two "nekrologi" surfaces | Subdomain stays a template generator; it links to `/nekrologi-lodz`; fix its trailing-slash duplicates (review §1.4) |

## 6. Measurement

Baseline in review §6. Platform-specific numbers:
- published notices per month compared with funerals per month (consent rate);
- median time from publish to live;
- withdrawals;
- notice-page impressions and clicks;
- `/nekrologi-lodz` position for "nekrologi łódź";
- calls from notice pages.
