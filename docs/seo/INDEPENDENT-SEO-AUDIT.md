# Nekrolog Łódź: independent SEO and acquisition audit

**Date:** 2026-12-10 · **Scope:** production `https://nekrolog-lodz.com`, repo `quarzasiphix/next-krolog` @ `7db1ba3` (production = `e0a4baa`, same code; the two later commits only add docs) · **Status:** investigation only. Nothing was changed, deployed or committed.

> This repository is **public**. This file contains no raw analytics. Exact Search Console figures are in `docs/seo/private/GSC-BASELINE-2026-12-10.md`, which is excluded from git locally. Ratios and positions below are rounded.

Evidence labels: **VERIFIED** (reproduced with a command, API call or source file), **LIKELY** (strong indirect evidence), **HYPOTHESIS** (plausible, needs data), **BLOCKED** (needs access we do not have).

---

## 1. Executive summary

1. **Organic traffic is not falling, but it is the wrong traffic.** Site-wide Google clicks roughly **doubled** quarter on quarter. Almost all of the growth is informational: cemetery opening hours, klepsydra templates and funeral-dress queries. Clicks from commercial "I need a funeral home" queries are close to zero. (VERIFIED)
2. **The homepage ranks well for money keywords, yet almost nobody clicks it.** `zakład pogrzebowy łódź`, `zakłady pogrzebowe łódź`, `usługi pogrzebowe łódź` and similar queries average position 2–5, with CTR **below 0.6%**. That pattern points to the click being decided in the Google local pack (Maps) and ads, not in organic results. **Google Business Profile performance is the most important missing dataset.** (VERIFIED numbers; LIKELY cause)
3. **A brand-name search signal vanished on 2026-06-09.** The exact GBP-style name query (`zakład pogrzebowy "nekrolog"jolanta kostowska`) appeared about daily with roughly 50% CTR from January to June, then stopped completely. This looks like a Business Profile entity change (rename, merge or suspension), not a website effect. If confirmed, it is the leading explanation for fewer calls. (VERIFIED signal; cause HYPOTHESIS; GBP access BLOCKED)
4. **A deploy-config defect silently dropped 152 of 250 redirect lines.** Cloudflare Pages counts every rule placed after a splat (`/tag/*`) as "dynamic" and stops at 100. The deploy log says: `Maximum number of dynamic rules supported is 100. Skipping remaining 152 lines of file.` All redirects added in November 2026 (town pages, `/zaklady-pogrzebowe-lodz`, the whole `/pl/*` transport cluster) **return 404 in production**, and some of those URLs are still indexed. (VERIFIED)
5. **Key commercial landing pages are not in Google's index:** `/pogrzeb-lodz` is "Discovered – not indexed"; `/uslugi/organizacja-pogrzebow-lodz` and `/obszar-dzialania` are "URL unknown to Google". (VERIFIED, URL Inspection API)
6. **Five pages compete for "zakład pogrzebowy Łódź" with near-identical H1s:** `/`, `/zaklad-pogrzebowy-lodz` (position ~30), `/uslugi-pogrzebowe-lodz`, `/uslugi` and `/nekrolog-lodz`. Google picks the homepage and ignores the rest. (VERIFIED)
7. **Smaller verified technical defects:** `www.nekrolog-lodz.com` serves 200 instead of a 301; `robots.txt` blocks `/_next/` (all CSS/JS); Cloudflare's build command is `npx next build`, which bypasses `scripts/next-build.mjs` (so the Google rating never refreshes); review markup sitewide with three conflicting review counts (50/94/41); English and German pages declare `lang="pl"`.
8. **What competitors don't do is the opportunity.** No Łódź competitor publishes its own prices. Only Klepsydra (`/pozegnalismy`) and Skrzydlewska (`/nekrologi/<name>`) publish funeral announcements, and nobody organises them **by cemetery**. Our cemetery pages already rank for `cmentarz X pogrzeby` / `cmentarz X nekrologi` with CTRs up to 19%.

**Bottom line:** the website is not the main bottleneck for local customers. Maps visibility, the GBP entity and reviews, broken redirects and unindexed landing pages are. Fix those first. Then turn the cemetery and klepsydra audience, which we already attract, into a funeral-announcement service that keeps the brand in front of Łódź families. Do not publish more pages first.

---

## 2. Acquisition funnel: where customers are lost

| Funnel stage | Evidence | Assessment |
|---|---|---|
| Demand (impressions) | Commercial impressions are stable or rising; informational impressions are up sharply | Not the problem (VERIFIED) |
| Organic ranking | Homepage at position 2–5 for core terms; supporting pages at 17–30 or not indexed | Partly a problem (VERIFIED) |
| Organic CTR on money terms | Under 0.6% at position 2–5 | **Major anomaly.** Map pack and ads absorb the clicks (LIKELY) |
| Maps / local pack | No access to GBP Insights; brand-entity query vanished June 2026 | **Most likely bottleneck** (HYPOTHESIS, BLOCKED) |
| Site visits → calls | `phone_cta_clicked` is tracked in PostHog (US cloud), but this account can't read it | BLOCKED |
| Calls answered → funerals | No call log or CRM source field | BLOCKED (owner data) |
| Tracking reliability | PostHog key is present in production JS; Cloudflare analytics is about one-third CN/US bot traffic | Tracking exists but can't be read here |

Hypotheses ranked by plausibility for "fewer customers":
1. **GBP entity/name change or lost Maps ranking around June 2026.** Evidence: the branded query disappears; organic CTR is very low while position is high. Validate with GBP edit history, the "Performance" report for calls and directions from Jan–Dec 2026, and a Maps rank grid.
2. **Competitors' review volume and Maps prominence.** Hades shows 4.6/75 on a directory, Klepsydra has crematorium offices, Skrzydlewska has a large network. Validate by comparing GBP review counts and categories.
3. **Calls not answered or not converted (operational).** Validate with phone-carrier missed-call logs.
4. **Market or seasonal shifts.** Validate with year-over-year GBP calls and municipal death statistics.
5. **The website** contributes through the redirect losses and unindexed pages, but its commercial organic clicks were tiny even before. It is unlikely to be the main cause.

---

## 3. Verified technical findings

| # | Sev | Finding | Evidence | Fix |
|---|---|---|---|---|
| T1 | **P0** | 152 `_redirects` lines skipped in production | CF deploy `61d2d10d` log; `curl` shows 301 for rules up to `/kontakt/` (≈rule 100), 404 after (e.g. `/zaklady-pogrzebowe-lodz`, `/zaklad-pogrzebowy-zgierz`, `/pl/kraje/niemcy`) | Move static rules above the splat rules (`/tag/*`, `/category/*`, `/wp-admin/*`, `/wp-json/*`) and remove the 3 absolute-URL host lines (unsupported in Pages `_redirects`) |
| T2 | **P0** | `/pogrzeb-lodz` not indexed; `/uslugi/organizacja-pogrzebow-lodz`, `/obszar-dzialania` unknown | GSC URL Inspection | Consolidate the duplicate (see §5), strengthen internal links from the homepage hero, nav and cemetery pages, then request indexing |
| T3 | **P0** | Indexed `/pl/*` URLs (e.g. `/pl/uslugi/miedzynarodowy-transport-zwlok`, still with impressions) now return 404 | GSC + curl | Fixed by T1 |
| T4 | P1 | `www.` returns HTTP 200 (duplicate host); canonical tag only mitigates | `curl -I https://www.nekrolog-lodz.com/` | Cloudflare Redirect Rule: www → apex 301 (the `_redirects` host lines never worked) |
| T5 | P1 | `robots.txt` disallows `/_next/` | `app/robots.ts:9` | Remove it. Google asks that CSS/JS not be blocked, since rendering and mobile evaluation need them |
| T6 | P1 | CF build command `npx next build` skips `scripts/next-build.mjs` (rating refresh, sitemap XSL) | Pages project `build_config` | Set the build command to `npm run build`, or delete the dead script path |
| T7 | P1 | Review markup on every page; three different counts (schema 50, `lib/constants.ts` 94, directory 41). Google does not show stars for self-serving LocalBusiness reviews | `lib/reputation.ts`, `lib/constants.ts:15`, `lib/data/google-rating.json` | Remove `aggregateRating`/`review` from JSON-LD. Keep reviews as visible content with "source: Google, date". Use one count from GBP |
| T8 | P1 | Five overlapping "zakład pogrzebowy" pages | Titles/H1s (§5) and GSC | Consolidation map (§5) |
| T9 | P2 | `/en`, `/de`, `/fr/*`… and `/repatriation-to-poland` declare `lang="pl"` | HTML | Per-locale `lang`. The locale tree stays `noindex` (deliberate) |
| T10 | P2 | Sitewide schema graph (FuneralHome + 6 reviews + Services) repeated on every URL, including the 404 page | HTML | Emit the business entity once (home/contact); other pages reference it by `@id` |
| T11 | P2 | Homepage has one image (`cross.png`); no real photos anywhere | HTML | Owner photos (office, vehicle, team). Biggest trust gap |
| T12 | P2 | Contact form is `mailto:`, so it records intent, not delivery | `components/Contact.tsx:117` | Acceptable short-term. Later: a Pages Function or form service with a server-side event |
| T13 | P2 | `/test-posthog` route ships to production (robots-disallowed) | `app/test-posthog` | Remove the route |
| T14 | Info | Sitemaps: 7 group sitemaps + legacy `sitemap.xml`, same 75 URLs, valid | Downloaded and diffed | Keep. Drop the URLs consolidated in §5 |

Not found to be a problem: canonical tags (all self-referential on 200 pages), noindex on locale pages (intentional, reached via `/en`, `/de`), HTML is server-rendered (static export: full content without JS), mobile sticky call bar exists (`components/MobileCallBar.tsx`), phone links are tracked.

---

## 4. Competitor research

**Method and limits.** Fetched 2026-12-10 with a mobile user-agent via `curl`. Web search was run from a US location, so **no real google.pl SERP, local pack or ads were observed**, and no rankings, volumes or traffic are claimed. A manual SERP check on a Polish phone in Łódź is required (see the Measurement plan).

| Competitor | What they have | SEO and trust observations |
|---|---|---|
| **Klepsydra** (klepsydra.pl, grupaklepsydra.pl) | Own crematorium (Solec 3/5), several offices, `/pozegnalismy` (searchable obituaries with condolences), eKlepsydra digital funeral notices, ecological burial, grave care | Title "Usługi pogrzebowe Łódź – Zakład pogrzebowy Klepsydra"; full service architecture; weak schema; Trustindex review widget |
| **H. Skrzydlewska** (pogrzeby.skrzydlewska.pl) | Individual obituary pages `/nekrologi/<name>/` with date, time and cemetery (e.g. a 17.12.2026 funeral at Szczecińska); own crematoria, cold rooms, farewell halls, consolation rooms, grave digging; "87/95 lat" heritage; flower e-shop | Thin meta (no description), no schema; authority comes from brand age and scale |
| **Hades** (hades-lodz.pl) | "Od 1991"; 28 town pages `/zaklad-pogrzebowy-<town>/` (doorway pattern) | Good title "Dom Pogrzebowy 24h Łódź"; 4.6/75 Google reviews shown on pkt.pl |
| **Charon** (charon.pl) | "Bezgotówkowe kremacje" in title (direct rival to our "bez zaliczki" message), repatriation | Thin site, blog |
| **Minos** (pogrzeby-minos.pl) | Crematorium, floristry, "30 lat" | No meta description, no schema |
| **organizacjapogrzebu.pl/lodz** | Directory of 23 Łódź funeral homes, price guides, cemetery pages | Lists us as `Zakład Pogrzebowy "NEKROLOG"Jolanta Kostowska`, 41 reviews ★5, and states "Serwis nie pośredniczy w zapytaniach do tej firmy" (no lead routing) |
| **kb.pl** | City price tables (the source our `/pogrzeb-lodz` cites) | Ranks for cost queries |

Where we can realistically win:
- **Price transparency.** None of the five competitors publishes its own prices. Owner-approved real price examples would be unique.
- **The "bez zaliczki" process explained with the official ZUS mechanism.** ZUS confirms the Z-12 application can authorise the funeral home to receive the benefit directly, in whole or in part. Charon only says "bezgotówkowo".
- **Cemetery-first announcements.** We already rank for cemetery + `pogrzeby`/`nekrologi` queries. Competitors list announcements by person, not by cemetery and date.
- **Technical quality.** All competitors have weak metadata and schema. That helps a little, but it won't overcome brand age and review volume in Maps.

Where we cannot win quickly: physical scale (crematoria, halls, multiple offices), decades-old brands, review volume. Compete on personal service from a named family owner, transparency and usefulness instead.

---

## 5. Intent and URL decisions (summary; full map in `URL-KEYWORD-MAP.csv`)

| URL | Decision | Why |
|---|---|---|
| `/` | **Primary** for `zakład pogrzebowy łódź` and brand | Google already chose it (position 2–5) |
| `/zaklad-pogrzebowy-lodz` | **301 → `/`** after T1 | Same intent, position ~30, no clicks; merge its 24h content into the homepage |
| `/pogrzeb-lodz` | **Primary** for `pogrzeb(y) łódź`, `organizacja pogrzebu łódź`, `ile kosztuje pogrzeb w łodzi` | Mixed commercial/informational intent; its existing guide + cost format fits. Needs indexing and real prices |
| `/uslugi/organizacja-pogrzebow-lodz` | **301 → `/pogrzeb-lodz`** | Unknown to Google, duplicates `/pogrzeb-lodz`; zero equity lost |
| `/uslugi-pogrzebowe-lodz` | **Primary services hub** (`usługi pogrzebowe łódź`); rename its H1 away from "Zakład pogrzebowy" | Older, indexed, more impressions than `/uslugi` |
| `/uslugi` | **301 → `/uslugi-pogrzebowe-lodz`**; breadcrumbs of `/uslugi/*` point to the hub | Duplicate H1 "Usługi Pogrzebowe Łódź" |
| `/nekrolog-lodz` | **301 → `/o-nas`** and rebuild `/o-nas` as the brand/E-E-A-T page | Thin (≈290 words), brand duplicate, negligible impressions |
| `/nekrologi-lodz` | **Keep and upgrade** into the announcements hub (Phase 3) | Has most of the `nekrologi łódź` equity; intent is "find obituaries", which the current explainer doesn't satisfy |
| `/pogrzeby-w-lodzi` | **Do not create now** | Commercial plural → `/pogrzeb-lodz`; "today's funerals" intent → `/nekrologi-lodz` plus cemetery pages. A third hub would split equity. Revisit only if the Polish SERP check shows a distinct announcement-portal SERP *and* `/nekrologi-lodz` cannot carry it |
| `/pogrzeb-bez-zaliczki` | Keep; rewrite for accuracy | Core differentiator; currently almost no impressions |
| `/uslugi/krematorium-lodz` | Keep; retitle to cremation intent | Ranks ~18–23 for `kremacja łódź` with zero clicks; needs prices and process |
| Cemetery pages | Keep; add `Pogrzeby i nekrologi` blocks in Phase 3 | Strongest organic asset |
| `/obszar-dzialania` | Keep; link it | Unknown to Google, an orphan in practice |
| Transport `/uslugi/sprowadzenie-zwlok-*` | Keep; deepen only countries with real cases | `/z-niemiec` crawled-not-indexed: template thinness |
| `/klepsydra`, `/klepsydra-lodz` vs `klepsydra.` subdomain | Decide one home (P2) | Cross-host duplication; the subdomain holds the equity |

---

## 6. Disagreements with the preliminary audit (2026-12-10)

| Preliminary audit says | Our finding |
|---|---|
| P0: the homepage may prioritise international transport too heavily | **Partly wrong.** The hero is local, with a tel CTA and the mobile call bar, and transport is a secondary H2 block. Moving it lower is a sensible P2, not P0. The P0 problems are redirects, indexing, GBP and CTR |
| "Unexplained drop in customer acquisition… find bottleneck" | Agreed, but there is a concrete lead it missed: the **brand-entity query vanished on 2026-06-09**, and organic traffic **doubled** while commercial CTR stays under 1%. Point the investigation at GBP/Maps first |
| P1: "technical indexability not verified… not evidence sitemap/robots broken" | Sitemaps are fine, but it missed **3 verified defects**: the `_redirects` truncation (152 lines), robots blocking `/_next/`, and `www` serving 200 |
| Lists `/zaklady-pogrzebowe-lodz` as a live page with "comparison/directory intent" | It was removed on 2026-11-07 by a 301 that never deployed. It is **404 in production** |
| "Szczecińska" listed as a cemetery page | `/cmentarze-lodz/szczecinska` is an alias redirect to `komunalny-polnocny`. Note: Skrzydlewska's announcement places "Szczecińska 96/100" at the Catholic cemetery pw. MB Nieustającej Pomocy. **Verify that the alias points to the right cemetery** |
| "Family-run business established around 1996" | The repo says `foundedYear: 1995` / "30 lat". The owner must confirm one fact and use it everywhere |
| "Previous review saw 5.0 / 50 reviews" | Three counts are in circulation (50 / 94 / 41). The schema count must come from GBP or be removed |
| Candidate `/pogrzeb-lodz` title "Pogrzeby w Łodzi – Organizacja Pogrzebu 24h \| Nekrolog" | Close. We keep "Pogrzeb w Łodzi" first plus cost wording, since cost queries map here (brief in `LOCAL-SEO-CONTENT-BRIEFS.md`) |
| `/pogrzeby-w-lodzi` "explore, not automatically build" | Agreed, and we make a decision: **don't build it**; upgrade `/nekrologi-lodz` and the cemetery pages instead |
| "Verify PLN 7,000 benefit" | **Verified** on zus.pl: 7,000 zł for deaths from 1 Jan 2026 (4,000 zł before); a family member receives it regardless of actual cost; others up to actual costs; 12-month deadline; **Z-12 may authorise the funeral home to receive the benefit directly**, in whole or in part |
| Small Search Ads test | Agreed as optional; but GBP and Local Services fundamentals come first |

Things it got right and we keep: no doorway pages, no fake reviews, owner-approved prices only, and the "bez zaliczki ≠ bez dopłaty" distinction.

---

## 7. Accuracy issues in current copy (compliance risk)

- FAQ in `lib/constants.ts` (via `FAQ_ENTRIES`): "wszelkie formalności finansowe bierzemy na siebie, aby rodzina nie musiała martwić się sprawami finansowymi". Read alongside "bez kosztów z góry", this implies no cost at all. Add: costs above the benefit, or ineligibility, mean a co-payment.
- "Pogrzeb bez żadnych kosztów z góry" (homepage H2): fine if the conditions are linked.
- `/pogrzeb-lodz` price table uses **kb.pl market averages**. It is labelled as such, which is honest, but it is not our price list. Replace with owner-approved examples.
- Eligibility isn't explained: the benefit requires an entitled deceased (e.g. insured, pensioner, or family member of one). When the deceased isn't entitled, the route is MOPS (municipal burial) or private payment.

---

## 8. Evidence log (commands and sources)

- `git pull --ff-only` → `7db1ba3`; CF Pages project `next-krolog` (account `6a47…7b58`), production deploy `61d2d10d` = `e0a4baa`, build log retrieved via the API.
- `curl` status sweep of ~40 URLs and redirect probes every 8th rule (§3, T1).
- Python HTML extraction of title, description, canonical, robots, H1, word count, `tel:` links and schema types (`/tmp/claude-0/s/927242408009/scratchpad/extract.py`, ephemeral).
- GSC API: diagnose (90d), daily totals (16 months), query/page/device/country breakdowns, compare periods, URL Inspection (20 URLs), sitemaps.
- Official sources: `https://www.zus.pl/swiadczenia/zasilki/zasilek-pogrzebowy`, `https://www.zus.pl/-/zmiana-wysokości-zasiłku-pogrzebowego-od-1-stycznia-2026-r.`; Google Search Central: robots.txt, review snippets (self-serving reviews), LocalBusiness structured data, spam policies (doorways); Cloudflare Pages `_redirects` limits (also confirmed by the build log).
- Competitor pages fetched: klepsydra.pl (+ `/pozegnalismy/`), pogrzeby.skrzydlewska.pl (+ an obituary page), skrzydlewska.pl, charon.pl, hades-lodz.pl, pogrzeby-minos.pl, organizacjapogrzebu.pl/lodz (+ our listing, + eKlepsydra listing), kb.pl.
- Not run: Lighthouse/CWV (no CrUX access; headless Chromium avoided on this device), full link crawl, backlink tools.

## 9. Blocked: what we need from the owner

1. **Google Business Profile:** manager access or screenshots of Performance (Jan–Dec 2026: calls, website clicks, directions, search terms), the profile name history, categories, review count, and any suspension notices.
2. **PostHog US project** (key `phc_AlKUrn…`): read access or an export of `phone_cta_clicked` by `page_path`/`location`, Jan–Dec 2026.
3. **Calls:** carrier report of answered/missed calls per month for +48 602 274 661 and 602 270 050.
4. **Confirmed funerals per month for 2025–2026 with source** (Google/Maps, recommendation, hospital/hospice, repeat family, other). Counts only, no personal data.
5. **Approved price examples, real photos, founding year,** and confirmation of the services actually offered (secular funerals, own vehicle, cold room, etc.).
