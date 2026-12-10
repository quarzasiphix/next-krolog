# Nekrolog Łódź — SEO and customer acquisition audit
**Date:** 2026-12-10 | **Status:** Preliminary public-site review; independent verification required  
**Production target:** https://nekrolog-lodz.com/  
**Likely implementation repository:** https://github.com/quarzasiphix/next-krolog (Next.js 15, static export, Cloudflare Pages; confirm deployment mapping before editing).  
**Audience:** Internal owner, SEO strategist and implementing engineer. Do not publish this audit as a website page or commit confidential business information to a public repository.

## 1. Executive brief
The business objective is more qualified local funeral enquiries, answered calls and confirmed funeral arrangements, not merely more organic traffic. The owner reports fewer customers recently; the cause has not been established. Prioritise local commercial queries such as `zakład pogrzebowy Łódź`, `pogrzeby w Łodzi`, `organizacja pogrzebu Łódź` and `usługi pogrzebowe Łódź`. Keep international repatriation as a separate commercially meaningful acquisition channel; do not destroy its existing SEO equity. Treat all earlier findings as hypotheses or point-in-time observations, not proof of ranking loss or a Google penalty.

Potential competitive assets to validate before publishing: family-run business established around 1996, central Łódź office, telephone support 24/7, assistance with funeral formalities and funeral benefit settlement, no-advance-payment option subject to terms, existing cemetery and service content. The previous public review saw a displayed 5.0 rating / 50 reviews; verify current Google Business Profile and never hardcode stale data as live. Verify the advertised phone number (602 274 661) against the authoritative business contact record.

## 2. Preliminary findings and priority
| Priority | Finding / hypothesis | Evidence to establish | Recommendation |
|---|---|---|---|
| P0 | Local commercial journey may be diluted by international transport near the top of the homepage | Render desktop and mobile, compare sections and CTA clicks | Move immediate local help, services, trust and costs higher if confirmed; preserve prominent transport navigation and contextual links |
| P0 | Overlapping funeral-intent pages may compete | Google Search Console query-to-page exports, title/H1/content comparison, canonical and internal-link crawl | Assign distinct intent to each valuable URL; consolidate only proven redundancy; avoid blind redirects |
| P0 | Unexplained drop in customer acquisition | GSC, GBP, PostHog, answered/missed calls, confirmed arrangements; compare 28/90 days and year-over-year when available | Find funnel bottleneck before scaling content or advertising |
| P1 | Generic claims weaken differentiation | Compare competitors and actual services; verify owner-provided facts | Replace vague claims with real staff, process, location, price examples and specific service details |
| P1 | Pricing page may rely on third-party market estimates | Recheck /pogrzeb-lodz and actual approved rates | Add representative real estimates with inclusions, exclusions, cemetery costs, dates and conditions |
| P1 | Local trust and Maps performance not established | GBP categories, address/hours, reviews, local search snapshots and NAP consistency | Accurate primary category and service list, authentic photos, genuine reviews, UTM website link |
| P1 | Technical indexability not verified | Crawl live site and build output, robots, sitemaps, canonical/hreflang, redirects, status codes, CWV | Fix verified defects, protect ranking URLs, document tests |
| P2 | Funeral information search may have unmet intent | SERPs for funeral dates, obituaries, names and cemeteries; inventory current routes | Consider an authorised, searchable funeral announcement service if useful and maintainable |

## 3. Existing route inventory to revalidate
These paths were identified in the earlier public-site review. They are not a complete crawl or proof of indexing. Check status, final URL, canonical, title, H1, internal links, content, GSC impressions/clicks and actual ownership in source.

| URL | Candidate primary intent |
|---|---|
| `/` | zakład pogrzebowy Łódź; local business and urgent contact |
| `/pogrzeb-lodz` | arranging a funeral in Łódź; costs and next steps |
| `/uslugi/organizacja-pogrzebow-lodz` | detailed funeral organisation service; evaluate overlap with /pogrzeb-lodz |
| `/uslugi` | broader service hub |
| `/nekrolog-lodz` | determine actual content and brand/obituary intent |
| `/nekrologi-lodz` | obituary search and publication; evaluate existing functionality |
| `/obszar-dzialania` | actual geographic coverage |
| `/zaklady-pogrzebowe-lodz` | comparison/directory intent; avoid misleading rankings |
| `/pogrzeb-bez-zaliczki` | eligibility, settlement and costs without advance payment |
| Existing cemetery pages | Doły, Szczecińska, Stary Cmentarz and others; discover actual slugs |
| Existing `/pl/` and international routes | verify language, target market, canonical, alternate and links |

Do not create a second generic local funeral service page simply to target a plural keyword. Similar queries do not automatically mean cannibalisation. If several pages are valid, differentiate their purpose and internal anchors; if consolidating, preserve backlinks and redirect to the closest equivalent using an explicit migration map.

## 4. Search market and competitor research
Recheck actual SERPs in Polish for Łódź, mobile and desktop, document date/location/device and distinguish organic results, Maps, ads and informational features. Previous candidate competitors and comparison sites (not a verified ranking order):
- Klepsydra — https://klepsydra.pl/ : multi-office presence, cremation, obituaries.
- Skrzydlewska — https://pogrzeby.skrzydlewska.pl/ : established local network.
- Charon — https://www.charon.pl/ : local brand and funeral information.
- Hades — https://hades-lodz.pl/ : funeral service positioning.
- Minos — https://pogrzeby-minos.pl/ : funeral/cemetery services.
- OrganizacjaPogrzebu.pl — https://organizacjapogrzebu.pl/lodz : directory/price guide intent.
Verify current URLs and claims independently. Compare page-level intent, title/H1, first-screen CTA, trust, published prices, content depth, backlinks/citations if tools permit, Google Business Profile and real differentiators. Do not copy competitors or invent keyword volumes, rank, authority metrics or customer numbers.

## 5. Keyword intent map (initial prioritisation, not measured volume)
| Cluster | Example queries | Priority |
|---|---|---|
| Core local business | zakład pogrzebowy Łódź; zakład pogrzebowy Łódź całodobowy; usługi pogrzebowe Łódź | P0 |
| Funeral arrangements | pogrzeby w Łodzi; pogrzeb Łódź; organizacja pogrzebu Łódź | P0; mixed intent for plural |
| Costs | ile kosztuje pogrzeb w Łodzi; cennik pogrzebów Łódź; tani pogrzeb Łódź | P0/P1 |
| Settlement | pogrzeb bez zaliczki Łódź; pogrzeb w ramach zasiłku ZUS | P0/P1 |
| Types | kremacja Łódź; pogrzeb kremacyjny Łódź; pogrzeb świecki Łódź; pogrzeb tradycyjny | P1 |
| Urgent practical help | co zrobić po śmierci; zgon w domu; zgon w szpitalu; transport zmarłych Łódź 24h | P1 |
| Local long-tail | cemetery names, Bałuty, Śródmieście, Polesie, Widzew, Górna, nearby towns | P1 if differentiated and served |
| Information | nekrologi Łódź; pogrzeby Łódź dzisiaj; terminy pogrzebów Łódź | P2, lower direct purchase intent |
| International | międzynarodowy transport zwłok; sprowadzenie zwłok do Polski; country routes | Separate growth track |
Use diacritics naturally, include variants without diacritics in research rather than keyword stuffing. Assign each cluster a primary URL after checking actual SERPs and GSC.

## 6. Commercial homepage and landing page direction
Suggested homepage order (validate against actual conversion data): local urgent-help hero with visible telephone CTA; real trust indicators; what to do following a death; funeral types and approved price examples; no-advance-payment explanation; local cemeteries; real family/office photos and customer testimonials where authorised; additional services including international repatriation; contact and directions. Keep existing valuable content accessible. Mobile first; readable text, accessible contrast, clear tap targets, fast load; no aggressive or insensitive popups.

Candidate `/pogrzeb-lodz` title: `Pogrzeby w Łodzi – Organizacja Pogrzebu 24h | Nekrolog`.
Candidate H1: `Pogrzeby w Łodzi – pomoc w organizacji pogrzebu`.
Candidate description: `Organizujemy pogrzeby w Łodzi. Pomoc w formalnościach, kremacja i możliwość rozliczenia bez zaliczki. Całodobowy kontakt.`
Candidate hero: `Pomagamy rodzinom w organizacji pogrzebów tradycyjnych, kremacyjnych i świeckich. Wyjaśniamy formalności, koszty i kolejne kroki.` Verify all offerings. Primary CTA `Zadzwoń – pomoc 24h`, secondary `Sprawdź koszty pogrzebu`. Use the verified business number. Below: services and options, genuine examples, settlement details, process, cemetery coverage, trust, FAQ and contact. Do not guarantee every funeral fits within the benefit.

## 7. Funeral information resource: explore, not automatically build
Candidate `/pogrzeby-w-lodzi` for `Pogrzeby w Łodzi – aktualne terminy pogrzebów i nekrologi`, distinct from commercial `/pogrzeb-lodz`. First determine whether `/nekrologi-lodz` already fulfils this need or should be expanded instead. Do not launch two competing informational hubs. If appropriate: search by name, date filters, cemetery filters, actual authorised announcements, individual permanent shareable pages, printable klepsydra, directions and optional condolences. Label coverage honestly: do not claim to list all funerals in Łódź if only listing Nekrolog's. Provide useful empty states; avoid indexing empty/date/filter permutations. Integrate with the internal funeral workflow/KsięgaI only after reviewing data ownership and approval. Publish only verified, authorised information, no copied competitor databases or fictional obituaries, protect living relatives' data, implement correction/removal and retention workflows. Do not launch a low-quality empty directory just for SEO.

## 8. Pricing and practical tools
Get owner approval for three representative funeral price scenarios (traditional, cremation, optionally simple/other) using real line items. Separate funeral provider fees, external/cemetery charges, optional items and benefit assumptions. Show update date, ranges and limits; no made-up packages. Previous review referenced PLN 7,000 funeral benefit for eligible deaths from 1 Jan 2026; verify current rules from ZUS, including eligibility and date of death, before publication. `Bez zaliczki` is not `bez dopłaty`; explicitly explain settlement, exclusions and possible remaining payment. Official source starting point: https://www.zus.pl/.

Potential calculator: funeral type, existing/new grave, cemetery, coffin/urn and optional extras, estimate with breakdown, eligible benefit assumption and possible remaining balance, contact CTA. Do not publish the illustrative numbers from earlier discussion as actual prices. Data-driven approved rates, version/date and test cases; no contact required to view estimate. If pricing unavailable, prioritise a transparent explanation and direct quote CTA.

## 9. Local content and authority
Improve existing cemetery pages before generating more. Verify official cemetery information, operator contact, relevant fees, burial procedures, chapels, access and parking, real photos where available, links to relevant services and authorised announcements. Show source and checked date. District pages for Bałuty, Śródmieście, Polesie, Widzew and Górna only when substantial unique local value exists; nearby Zgierz, Aleksandrów Łódzki, Pabianice, Konstantynów Łódzki only if actually served. Never invent offices or make near-identical doorway pages. Build local citations and editorial backlinks via genuine relationships, local resources and useful tools, not bought links or link schemes. Evaluate which external listings are accurate and appropriate.

Google Business Profile: verify primary category, actual office address/hours versus 24/7 telephone, services, photos, consistent NAP, genuine voluntary reviews without incentives/review gating, thoughtful replies without exposing sensitive family information, tagged website link. Compare Maps visibility by geography without pretending a single position represents the whole city.

## 10. Technical audit scope and acceptance criteria
Repository inspection already confirmed `next-krolog/package.json` uses Next.js 15.5.x and PostHog; `next.config.js` sets `output: 'export'`, `trailingSlash: false`, `images.unoptimized: true`, and says redirects are in `public/_redirects` for Cloudflare Pages. These are configuration observations, not confirmed production defects. Check current deployed build and code first. In particular static export requires route generation, production host redirects, and careful handling of dynamic obituary routes; do not assume server-side Next.js redirects or request-time rendering work.

- Crawl live domain plus sitemap and route manifest/build output. Record statuses, redirects, canonical, robots/noindex, hreflang, titles, descriptions, H1, HTML content, links and depth. Check www/apex/http/https/slashes and legacy URLs.
- Verify `/robots.txt`, all sitemap files, robots rules, GSC indexing and actual non-JS HTML. Earlier public audit could not verify sitemap/robots; this is not evidence they are broken.
- Check sitemap uses final canonical indexable 200 URLs, accurate lastmod; avoid filter, duplicate and thin URLs. Check international language alternates and reciprocity.
- Check mobile rendering and CWV (LCP, INP, CLS) with real field data if available, label lab tests separately; optimise actual bottlenecks, images, fonts and JS.
- Check valid FuneralHome/LocalBusiness and applicable Service/Breadcrumb structured data; only include truthful facts visible on page. No self-serving review-star markup assumptions; verify current Google policies. FAQ content can help users without expecting FAQ rich results.
- Verify accessible tap-to-call links, contact forms, keyboard, contrast, responsive layout and no broken links. Reuse shared metadata, layout, component and sitemap infrastructure. Preserve existing functionality, international routes, analytics and CMS content.
- Test clean build, lint/typecheck and targeted automated tests; inspect generated static HTML, redirects and representative mobile/desktop pages. Never claim tests run if unavailable. Record exact changed files and risks.

Google official starting points: https://developers.google.com/search/docs ; https://developers.google.com/search/docs/essentials/spam-policies ; https://developers.google.com/search/docs/appearance/structured-data/local-business ; https://support.google.com/business/answer/7091 ; https://pagespeed.web.dev/.

## 11. Measurement and root-cause investigation
Primary KPI: confirmed local funeral arrangements attributable to a channel, supplemented by qualified enquiries, answered calls and conversion rate. Secondary: non-branded organic commercial clicks, GSC impressions/CTR/position by query and page, Maps call clicks/directions, website telephone clicks, form submissions. A click is not an answered call or confirmed booking.

Compare last complete 28 days vs preceding 28, 90-day trends, year-over-year if available; annotate site deployments, tracking changes, seasonality and business availability. Segment brand/nonbrand, local/international, service/information, device, page and channel. Use the actual Search Console query-page export, Business Profile performance, PostHog, telephone logs and owner-approved anonymised funeral records. Distinguish fewer impressions (demand/visibility), lower CTR, fewer visits, lower enquiry conversion, missed calls, lower close rate. Verify events and deduplication. Use privacy-safe event names/parameters, no names of deceased or sensitive family details in analytics. Consider acquisition source field in KsięgaI funeral records. Do not assume access to analytics; list exact exports needed when unavailable. No fabricated numbers or causal claims.

## 12. Sequencing and business trade-offs
- Days 1–3: confirm deployment, baseline analytics, competitor/SERP and crawl; fix verified contact issues and low-risk commercial page defects; secure owner pricing approval.
- Days 4–7: validated metadata/internal-link improvements, homepage hierarchy, price explanation, conversion tracking, Maps optimisation; protect existing URLs and transport ranking assets.
- Week 2: improve highest-value service and cemetery content using local first-hand information; consider district/nearby town pages only with evidence.
- Weeks 3–4: evaluate genuine funeral announcement resource, calculator and internal workflow integration after data/price approval. Rank by expected business impact, confidence, effort, dependencies and reversibility.
- Ongoing: local authority, review management, monitor Search Console/Maps/calls and confirmed funerals. A small tightly targeted Search Ads experiment could bridge immediate demand, but do not launch or spend without approval; track real outcomes.

## 13. Limitations and owner decisions
Earlier review was not a full crawl or an actual rank-tracking report. Historical GSC, live GBP rank, keyword volume, backlinks, Core Web Vitals, actual rates, call logs and conversion figures remain unverified. The referenced example page was not supplied. Public competitor and route observations are leads for independent validation. No production changes were made by the audit. Owner must approve prices, service claims, data publication rules, marketing spend and any major route migration. The audit is an internal decision aid, not definitive proof of a traffic decline cause.
