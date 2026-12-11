# SEO and acquisition implementation plan (proposal for review)

**Date:** 2026-12-10 · Based on `INDEPENDENT-SEO-AUDIT.md`. Nothing here is implemented. Each batch needs an explicit go-ahead; deploys follow repo rules (push to `main` → Cloudflare Pages `next-krolog` builds production).

Effort: S ≤ 2 h, M ≤ 1 day, L ≤ 1 week (engineering only). Confidence describes how sure we are that the change helps, not a ranking promise.

## Top five actions (do these first)

| # | Action | Why it has the most leverage | Needs owner? |
|---|---|---|---|
| 1 | **Investigate and repair the Google Business Profile** (name history, suspension, categories, photos, reviews, website UTM) | Commercial clicks are decided in Maps; the brand-entity query vanished on 2026-06-09 | **Yes**, GBP access |
| 2 | **Fix `_redirects` truncation + www→apex 301 + robots `/_next/`** | 152 redirect lines are dead; indexed `/pl/*` URLs 404; zero-risk config fix | No |
| 3 | **Consolidate the duplicate commercial pages and get `/pogrzeb-lodz` indexed** | Five URLs split one intent; the key cost/organisation page isn't indexed | No (copy review: yes) |
| 4 | **Publish owner-approved real price examples + an accurate "bez zaliczki" explanation** | No competitor publishes prices; it is our core differentiator and is currently vague | **Yes**, prices |
| 5 | **Measurement: read access to PostHog US + monthly calls + funerals-by-source** | We cannot tell where customers are lost without it | **Yes** |

Avoid: new keyword-variant pages (`/pogrzeby-w-lodzi`, district pages), re-adding town doorway pages (Hades has 28; that is not a reason to copy them), review-star markup, mass AI articles, scraping other homes' obituaries.

---

## Batch 0: config fixes (P0, no owner input, reversible)

### 0.1 Fix Cloudflare `_redirects` truncation
- **Files:** `public/_redirects`.
- **Approach:** (a) Delete the 3 absolute-URL host lines (`https://www…`, `http://…`). Pages `_redirects` does not support domain-level sources; they become T1.2. (b) Move every splat/placeholder rule (`/tag/*`, `/category/*`, `/wp-admin/*`, `/wp-json/*`) to the **end** of the file. (c) Repoint `/uslugi/organizacja-pogrzebow` straight to the final destination after 1.2 to avoid chains. (d) Optional: delete unused `lib/redirects.ts` (dead duplicate; not imported). (e) Add a small `scripts/check-redirects.mjs` that fails if more than 100 rules follow the first splat, or if any rule appears after a splat (run it in CI or the build).
- **Expected impact:** restores ~150 redirects, including indexed `/pl/*` and former town/synonym URLs. Prevents equity loss. **Confidence:** high. **Effort:** S.
- **Acceptance:** CF deploy log shows `Parsed N valid redirect rules` with no "Skipping"; a curl script over all rule sources returns 301/308 with the expected `Location`; spot checks `/zaklady-pogrzebowe-lodz`, `/zaklad-pogrzebowy-zgierz`, `/pl/kraje/niemcy`.
- **Rollback:** revert the commit.

### 0.2 www → apex
- **Where:** Cloudflare dashboard/API, zone `nekrolog-lodz.com` → Rules → Redirect Rule `http.host eq "www.nekrolog-lodz.com"` → `https://nekrolog-lodz.com${path}` 301, preserve query.
- **Acceptance:** `curl -I https://www.nekrolog-lodz.com/kontakt` → 301 to the apex. **Effort:** S. **Confidence:** high. This is a live config change, so it needs an explicit go-ahead.

### 0.3 robots.txt
- **File:** `app/robots.ts`. Remove `/_next/`, `/404`, `/_error`, `/_not-found` from `disallow` (keep the WordPress and test paths). Optionally collapse the 14 AI-crawler groups into the `*` group (same rules) to shorten the file.
- **Acceptance:** live `/robots.txt` has no `/_next/` disallow; GSC URL Inspection "Page resources" shows no blocked CSS/JS. **Effort:** S.

### 0.4 Build command
- **Where:** Pages project `next-krolog` build settings: `npx next build` → `npm run build`, so `scripts/next-build.mjs` runs (rating refresh, sitemap stylesheet). Alternative: remove the rating script and decide 1.4 without it.
- **Acceptance:** build log shows `[next-build]`; `out/sitemap.xml` has the XSL line. **Effort:** S. **Risk:** the script reads a Places API key; confirm the env var exists or that the script fails soft (it does by design).

### 0.5 Remove `/test-posthog`
- **Files:** `app/test-posthog/*`, `app/robots.ts` entry. **Effort:** S.

## Batch 1: commercial page consolidation and indexing (P0/P1)

### 1.1 Homepage owns "zakład pogrzebowy Łódź"
- **Files:** `public/_redirects` (+ `/zaklad-pogrzebowy-lodz /` 301), `app/zaklad-pogrzebowy-lodz/` (delete), `lib/sitemap-registry.ts` / `lib/sitemap-groups.ts` (remove the URL), all internal links (`components/Navbar.tsx`, `components/Footer.tsx`, `components/HomePageClient.tsx:125`, `components/ServicesCta.tsx`, `components/ServicesTable.tsx`, `lib/site-navigation.ts`, `app/layout.tsx`), and `AGENTS.md` (core page list).
- **Content:** move the unique 24h/response copy into the homepage hero/section.
- **Impact:** removes cannibalisation (that page sits at ~30). **Confidence:** medium-high. **Effort:** M.

### 1.2 `/pogrzeb-lodz` owns organisation and costs
- **Files:** `public/_redirects` (`/uslugi/organizacja-pogrzebow-lodz /pogrzeb-lodz 301`, repoint `/uslugi/organizacja-pogrzebow`), delete `app/uslugi/organizacja-pogrzebow-lodz/`, update `lib/sitemap-registry.ts:98`, nav/footer links, `app/poradnik/co-zrobic-po-smierci/page.tsx` links.
- **Content:** brief in `LOCAL-SEO-CONTENT-BRIEFS.md` §2. Replace the kb.pl table with owner examples when approved (keep the kb.pl table, clearly labelled, until then).
- **Internal links:** homepage hero secondary CTA "Ile kosztuje pogrzeb?", nav item, each cemetery page ("Organizujemy pogrzeby na tym cmentarzu"), `/pogrzeb-bez-zaliczki`.
- **Acceptance:** URL Inspection "Submitted and indexed" within 4 weeks of deploy (request indexing); impressions for `organizacja pogrzebu łódź` / `koszt pogrzebu łódź` move to `/pogrzeb-lodz`. **Effort:** M. **Confidence:** medium.

### 1.3 Services hub and brand page
- `/uslugi` → 301 `/uslugi-pogrzebowe-lodz`; change the breadcrumb parent for `/uslugi/*` (`components/structured-data/PathBreadcrumbSchema.tsx`, `components/Breadcrumb.tsx`, `lib/canonical.ts` if it maps parents). New H1 on `/uslugi-pogrzebowe-lodz`: "Usługi pogrzebowe w Łodzi".
- `/nekrolog-lodz` → 301 `/o-nas`; rebuild `app/o-nas/page.tsx` (brief §5).
- **Effort:** M. **Confidence:** medium. **Risk:** low (both URLs have negligible clicks).

### 1.4 Structured data cleanup
- **Files:** `lib/reputation.ts`, `lib/local-seo.ts`, `components/structured-data/FuneralHomeSchema.tsx`, `OrganizationSchema.tsx`, `app/layout.tsx`.
- **Approach:** emit `FuneralHome` (with `@id` `https://nekrolog-lodz.com/#business`) on `/`, `/kontakt` and `/o-nas`; other pages reference it via `provider: {"@id": …}`. Drop `aggregateRating` and `review` nodes. Keep visible reviews in `components/Reviews.tsx` with the source and date. One `foundingDate` (owner-confirmed). Set `lib/constants.ts` `reviewCount` from GBP or delete it.
- **Acceptance:** Rich Results Test valid; no review markup; schema graph appears once per page. **Effort:** M. **Confidence:** medium (hygiene and risk removal, not ranking).

### 1.5 Link the orphans
- `/obszar-dzialania`, `/pogrzeb-lodz`, `/uslugi/transport-zmarlych-lodz` from the homepage body, footer and `/kontakt`. **File:** `components/Footer.tsx`, `components/HomePageClient.tsx`. **Effort:** S.

## Batch 2: conversion and trust (P1, owner input)

### 2.1 Homepage hierarchy (mobile first)
- **Files:** `components/HomePageClient.tsx`, `components/HeroContent.tsx`, `components/NoUpfrontCosts.tsx`, `components/Services.tsx`, `components/Reviews.tsx`, `components/About.tsx`.
- **Order:** hero (tel CTA, "Przyjedziemy o każdej porze", address and one real photo) → "Co zrobić teraz" 3 steps (exists) → bez zaliczki with conditions → services with "od … zł" examples → real reviews (source: Google, dated) → about the owner and office (photos) → cemeteries → FAQ → **international transport block moved here** (keep the link in the hero secondary row) → contact/map.
- **Acceptance:** first mobile viewport (360×740) contains H1, phone button and address; `phone_cta_clicked` per homepage session tracked before/after. **Effort:** M. **Confidence:** medium.

### 2.2 Real price examples
- **Files:** new `lib/pricing.ts` (single typed source: scenario, line items, provider vs external fees, `validFrom`, `approvedBy`), used by `/pogrzeb-lodz`, `/uslugi/krematorium-lodz`, homepage teaser, `/pogrzeb-bez-zaliczki`.
- **Scenarios (owner fills in):** (A) traditional burial in an existing grave, Łódź municipal cemetery; (B) cremation with urn burial; (C) simplest dignified option.
- **Rules:** show the date, "cena orientacyjna", what is excluded (cemetery fees, grave, stone, church offering), the benefit and possible co-payment. **Effort:** M (after the data exists).

### 2.3 Bez zaliczki accuracy
- **Files:** `app/pogrzeb-bez-zaliczki/page.tsx`, `lib/constants.ts` `FAQ_ENTRIES` (the answers promising "wszelkie formalności finansowe bierzemy na siebie"), `components/NoUpfrontCosts.tsx`.
- **Content:** brief §3 (Z-12 authorisation, eligibility, co-payment, MOPS route). **Effort:** S.

### 2.4 Photos
- Owner supplies 8–15 real photos: office exterior with signage at Legionów 48, interior, vehicle, owner/team (consenting), coffin/urn selection. Serve as WebP with alt text. Use the same set in GBP. **Effort:** S after supply.

### 2.5 Phone UX
- Keep `MobileCallBar`. Add a second number only as "drugi numer" (avoid choice paralysis). Label CTA locations (`data-phone-location`) on all pages for analysis. **Files:** `components/TrackedPhoneLink.tsx`, page CTAs.

## Batch 3: local authority (P1, mostly off-site)

See `LOCAL-SEO-CONTENT-BRIEFS.md` §8 and the measurement plan. Key tasks: GBP audit and fix; directory consistency (organizacjapogrzebu.pl listing name, review count, link; pkt.pl; panoramafirm; Facebook); a review request process (card or SMS after the funeral, never incentivised, never gated); local partnerships (parishes, hospices, DPS, hospital administrations: an informational leaflet, not paid referrals); a ZUS and USC guide others can link to.

## Batch 4: announcements and cemetery resource (P2, after consent policy)

### 4.1 Authorised funeral announcements (Nekrolog clients only)
- **Scope:** "Nekrologi i terminy pogrzebów prowadzonych przez Nekrolog Łódź". **Never** a claim to cover all of Łódź.
- **Data:** owner enters it, or it comes from KsięgaI (the client-order module already prints klepsydry; see `/system-dla-zakladu-pogrzebowego`) with an explicit "publikuj online" family consent flag, the publication text exactly as on the klepsydra, the cemetery slug, date/time and church.
- **Static-export constraint:** build-time JSON or Supabase read at build → static pages `/nekrologi-lodz/<slug>`. Republish on change (CF deploy hook), or render client-side from a public read-only endpoint (the latter is not indexed; choose per goal).
- **Indexing:** an individual announcement page is indexable while upcoming and for N days after, then `noindex` or removed per the family's choice. No indexing of filter or date permutations. List pages show useful empty states ("Brak zaplanowanych pogrzebów prowadzonych przez nas na tym cmentarzu; godziny kancelarii…").
- **Privacy:** consent of the arranging family member, no living relatives' contact data, a correction/removal path within 24 h, a retention policy, and a RODO note update.
- **Cemetery integration:** each `/cmentarze-lodz/<slug>` shows "Najbliższe pogrzeby (Nekrolog Łódź)" when any exist.
- **Effort:** L. **Confidence:** medium. Commercial value is indirect (brand exposure to mourners, who are the next customers; GBP brand searches). Build only if the owner can sustain about 100% of their own funerals being entered.

### 4.2 Calculator: defer
- Only after 2.2 exists and has been stable for 2+ months. Otherwise a static table does the job.

### 4.3 District pages: reject for now
- Bałuty, Widzew, etc. have no unique service difference, so these would be doorway risk.

## Sequencing

| Week | Work |
|---|---|
| 1 | Batch 0 (0.1–0.5); owner: GBP access, PostHog access, call and funeral counts |
| 1–2 | Batch 1 (1.1–1.5) in one deploy with the redirect map; request indexing |
| 2–3 | Batch 2.3 copy, 2.1 homepage; 2.2/2.4 when prices and photos arrive |
| 2–6 | Batch 3 off-site (GBP first) |
| 6+ | Decide Batch 4 using GBP and PostHog evidence |

## Validation policy (phone-friendly)

- Local: `npm run lint`, a focused Node script for `_redirects` order, and parsing `out/` for title/canonical. No full `tsc` on the phone. `npm run build` is heavy: run it in CI or on the laptop, or rely on the Cloudflare build log.
- After deploy: curl the redirect suite, curl status of all sitemap URLs, URL Inspection on 10 key URLs, Rich Results Test on `/`.
- Label every change as code-reviewed only, locally tested, or CI/production-verified.
