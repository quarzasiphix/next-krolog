# SEO growth review — second pass (2026-12-10)

This document reviews `2026-12-10-seo-growth-roadmap.md` against Search Console, the repository and the live site. Raw Search Console numbers are kept in a private local file (`docs/seo/private/`, not committed, because this repository is public). This document gives positions and conclusions only.

Companion plan: [`OBITUARY-PLATFORM-PLAN.md`](OBITUARY-PLATFORM-PLAN.md).

## 1. What the evidence says

### 1.1 "Nekrolog Łódź" is mostly not a brand search

- The homepage has ranked at **average position 4–6** for "nekrolog łódź" all year. It slipped to **5.5–8 from mid-September 2026** and is around 5–6 now. Search volume is small, roughly a few hundred impressions a month.
- The click-through rate is about 3%. For a true navigational brand query at position 5 it would be far higher. Most people typing "nekrolog łódź" want **a death notice**, not this funeral home.
- "nekrologi łódź" (plural) is the larger query. There the homepage sits at about **position 12** and almost nobody clicks.
- The queries that really are brand searches already work. The Google Maps place query `zakład pogrzebowy "nekrolog" jolanta kostowska, …` sits at position 1 with a high CTR, but it disappeared after 2026-06-09 (see §4, GBP).

**Conclusion.** Google ranks the business for "nekrolog łódź" only as a partial match. The pages above it answer the obituary intent. A better title or H1 will not move this much. The lasting fix is for the site to genuinely answer "nekrolog / nekrologi Łódź" with **real published notices** (§3). Until that exists, the roadmap's aim of "top brand visibility" for this ambiguous query is not realistic, and we should not promise it.

### 1.2 Commercial queries: the site ranks, but the Maps results take the clicks

- **"zakład pogrzebowy łódź":** homepage at **position 2.3**, but CTR is under 0.5%. The local Maps pack and ads sit above the organic results. The lever is the Google Business Profile (GBP) and reviews, not the website.
- **"pogrzeby łódź", "usługi pogrzebowe łódź", "organizacja pogrzebu łódź", "ile kosztuje pogrzeb łódź":** practically **no impressions**, so we are not ranking for them at all.
  - `/pogrzeb-lodz`, the page that should own these queries, was **"URL is unknown to Google"** on 2026-12-10. It is in the sitemap and is now linked from the menu, hero, footer and homepage after this week's changes. Its indexing must be requested manually.
  - `/uslugi-pogrzebowe-lodz` is indexed but gets no impressions for its own phrase.
- **"kremacja łódź":** three pages split the impressions: `/`, `/uslugi/krematorium-lodz` and `/asortyment/urny-lodz`. All of them sit at position 15–25.

### 1.3 Cemetery pages show the clearest unmet demand

Queries like **"cmentarz kurczaki pogrzeby"**, "cmentarz mania pogrzeby" and "cmentarz doły łódź pogrzeby" rank at **position 3–4** with a **4–24% CTR**, the best CTR on the site. Queries like "cmentarz zarzew nekrologi" behave the same way. People are looking for **who is being buried at that cemetery and when**. The cemetery pages cannot answer that today. An obituary platform with an upcoming-funerals list per cemetery answers it directly.

### 1.4 Keyword cannibalization

Search Console reports 67 queries with competing pages (90 days, at least 60 impressions). **Most are on `klepsydra.nekrolog-lodz.com`** (private repo `klepsydra-generator`, not in this workspace):
- Template pages that overlap: `/`, `/klepsydra-do-edycji/`, `/wzor-klepsydry/`, `/nekrolog-wzor/`, `/klepsydra-do-druku-pdf/`, `/szablon-klepsydry-a4/` and `/darmowa-klepsydra-do-druku/`.
- **The same URL with and without a trailing slash is indexed twice** (`/darmowa-klepsydra-do-druku` and `/darmowa-klepsydra-do-druku/`, `/cennik` and `/cennik/`). This is a confirmed technical bug in that repository.

On the main site, the duplicate pages of the roadmap's §P0 (`/zaklad-pogrzebowy-lodz`, `/nekrolog-lodz`, `/uslugi/organizacja-pogrzebow-lodz`, `/uslugi`, `/zaklady-pogrzebowe-lodz`, `/dom-pogrzebowy-lodz`) were **already merged with 301 redirects** on 2026-12-10 (commit 03dadc2), so that part of the roadmap is done. The remaining main-site overlap is "kremacja łódź" (§1.2) and cemetery opening-hours queries landing on the wrong cemetery page.

## 2. Critical review of the roadmap

| Roadmap item | Assessment |
|---|---|
| P0 brand title "Nekrolog Łódź – zakład pogrzebowy" | **Agree, done.** The title had been changed to put the brand last earlier today, and it is now brand-first again. On its own it is a small lever (§1.1). |
| P0 single entity `@id`, no self-serving ratings | Already true: one `#funeral-home` and one `#organization` node, and review markup was removed in 03dadc2. **Added:** the GBP name as `alternateName`. |
| P0 audit `/nekrolog-lodz`, `/zaklady-pogrzebowe-lodz` | Done: both redirect (to `/o-nas` and `/`). |
| P0 measurement, Core Web Vitals | Not measured. PageSpeed and Lighthouse need a browser run. Field data needs CrUX volume this site probably lacks. Call tracking data is in PostHog US, which we have no access to. **Blocked; needs owner access.** |
| P1 obituary platform | **Agree, and promote it to the top priority.** It is the only lever for the "nekrolog/nekrologi" cluster and for the cemetery "pogrzeby" demand (§1.3). Architecture: see the companion plan. |
| P1 homepage reordering | Partly done (the international section moved down, the hero CTAs now go to costs and bez zaliczki). Further reordering waits for real photos and staff content, which only the owner can provide. |
| P1 pricing calculator | **Agree, but it cannot ship without verified prices.** No competitor in Łódź publishes prices, so this would set us apart. We will not use made-up example numbers. |
| P1/P2 cemetery authority | Pages are already strong (sources, office hours, transport, FAQ). The missing piece is the funeral schedule, which comes from the platform. Photos need the owner. |
| P1/P2 international | The hub and country pages exist. Leave them, and do not add more route permutations. |
| AI readability | Done 2026-12-10: 71 Markdown copies, served with `noindex`, plus `llms.txt`. Verified live. This is an experiment, not a ranking factor. |
| **Missed by the roadmap** | (a) `/pogrzeb-lodz` not indexed. (b) The trailing-slash duplicates and template cannibalization on the klepsydra subdomain. (c) The cemetery "pogrzeby" demand. (d) The GBP place query that vanished on 2026-06-09. (e) The production build was failing (Google Fonts fetch) before 03dadc2 deployed. |

## 3. Priorities (commercially ordered)

| # | Work | Why | Effort | Owner / dependency |
|---|---|---|---|---|
| 1 | Get GBP access; check the name, category ("Zakład pogrzebowy"), hours, photos and services, and find out why the place query vanished on 2026-06-09 | The Maps pack takes the clicks for "zakład pogrzebowy łódź" (position 2.3 organic, CTR under 0.5%) | S | **Owner** |
| 2 | Request indexing for `/pogrzeb-lodz` and `/uslugi-pogrzebowe-lodz` | `/pogrzeb-lodz` is unknown to Google | XS | **Owner** (Search Console UI) |
| 3 | Obituary platform, phase 1 (publish from KsięgaI, list and notice pages, cemetery filter) | "nekrolog/nekrologi Łódź" and cemetery "pogrzeby" demand; brand entity | L | Engineering + owner policy decisions |
| 4 | Real review requests after each funeral (QR card or SMS, no incentives) | Maps ranking and conversion | S | Owner |
| 5 | Price list → `/pogrzeb-lodz` cost section → calculator | "ile kosztuje pogrzeb łódź", trust | M | **Owner prices** first |
| 6 | Klepsydra subdomain: canonical trailing slash, merge overlapping template pages | 67 cannibalization conflicts | M | Clone `klepsydra-generator` (needs approval) |
| 7 | Decide which page owns "kremacja łódź" | Three-way split | S | Engineering, after #2 settles |
| 8 | Cemetery pages: upcoming funerals block (from #3) and original photos | CTR 4–24% already | S after #3 | Engineering + owner photos |

## 4. Done in this pass (branch `feat/brand-entity`)

- **Homepage title** is brand-first again: "Nekrolog Łódź – zakład pogrzebowy w Łodzi 24/7, ul. Legionów 48". The H1 now starts with "Nekrolog Łódź – zakład pogrzebowy w Łodzi". The OG title and WebPage name were updated to match.
- **Schema:** `alternateName` now includes the GBP name `Zakład pogrzebowy "Nekrolog" Jolanta Kostowska` and "Nekrolog Jolanta Kostowska". The unused `BUSINESS_INFO.name` ("Jolanta Usługi Pogrzebowe") was corrected to "Nekrolog Łódź".
- **llms.txt:** the stray "Jolanta Usługi Pogrzebowe" was replaced. Added a note that "Nekrolog Łódź" is the business name and that notices live at `/nekrologi-lodz`.

Validation: code review and `node scripts/check-redirects.mjs` only. The phone has no `node_modules`, so the first full build is the Cloudflare deploy. Earlier deploys today (03dadc2, 952081a) built successfully with 395 pages, 251 redirects and 71 Markdown copies.

## 5. Business information needed

1. GBP access (manager role) and the exact GBP name, category and hours.
2. Office hours versus phone hours. The schema says open 24/7, while `/kontakt` shows Mon–Fri 8–16 and Sat 9–13 for the office.
3. Founding year: 1995 (in `lib/constants.ts`) or 1996 (in the roadmap)?
4. An itemised price list with its effective date, what each item includes, VAT treatment, and third-party fees (cemetery, crematorium, parish).
5. Photos of the office, vehicles, team and the ceremony hall, if one exists, with permission to publish.
6. Obituary policy (see the plan, §2): consent wording, retention, whether photos are allowed, and the takedown contact.
7. Access to PostHog US, or a call log tagged by source, so leads can be measured.

## 6. Success criteria (re-measure at 4, 8 and 12 weeks)

| Metric | Baseline (2026-12-10) | Target |
|---|---|---|
| `/pogrzeb-lodz` indexed | unknown to Google | indexed within 2 weeks |
| "pogrzeby łódź" / "usługi pogrzebowe łódź" / "ile kosztuje pogrzeb łódź" | no impressions | impressions in the top 20 within 8 weeks |
| "zakład pogrzebowy łódź" CTR | under 0.5% at position ~2 | above 2% (needs GBP work) |
| "nekrolog łódź" position / CTR | ~5–6 / ~3% | top 3 / above 8%, after the platform has run 8 weeks with real notices |
| "nekrologi łódź" position | ~12 | top 10 |
| Published authorised notices | 0 | every case whose family consents |
| Cemetery "pogrzeby" CTR | 4–24% | kept, with clicks reaching the notice pages |
| Phone calls by source | unknown | measured (needs #7 in §5) |
