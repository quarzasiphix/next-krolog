# Nekrolog Łódź — second-pass SEO and growth roadmap
Date: 2026-12-10 | Site: https://nekrolog-lodz.com | Repository: quarzasiphix/next-krolog

## Executive objective
Increase qualified local funeral calls and international repatriation enquiries, not URL count. The previous SEO review found substantial existing local commercial pages, cemetery pages, guides and transport routes. Build on that foundation rather than repeating generic content. The user reports that even "nekrolog Łódź", the business's name, ranks poorly. Treat brand discoverability and genuine obituary publishing as central priorities.

Evidence boundary: this is a roadmap based on the previous public-site review, user feedback and inspected repository commit, not a fresh exhaustive crawl or Search Console export. Actual rankings, cannibalization, traffic, backlinks, conversion rates and deployment state require verification. The latest inspected commit 952081a6d4841f60f831899dab8036aad773ddc9 adds Markdown copies for indexable pages, alternate links, noindex headers and llms.txt. Verify actual deployment; these are not proven Google ranking levers.

## P0: resolve brand versus generic search ambiguity
"Nekrolog Łódź" is both a business name and a search for a death notice in the city. Investigate actual organic and map results, competitors, SERP intent and query variants rather than assuming Google treats it as purely navigational. Capture dated mobile/desktop benchmarks with search location and distinguish ads, local pack and organic results.
- Homepage: explicit entity name Nekrolog Łódź, funeral home, address, phone, accurate operator identity, real premises and staff, history since 1996 if verified. Align visible brand, title, H1, footer, About and Contact pages and official business profiles. Candidate title: "Nekrolog Łódź – zakład pogrzebowy | Pomoc 24h". Compare against existing title and GSC data before changing.
- Use one consistent FuneralHome/LocalBusiness entity ID, Organization/WebSite where appropriate, accurate name, alternateName, address, coordinates, contact, opening hours and sameAs links to authentic profiles. Validate schema and do not claim rich result eligibility or add self-serving aggregate ratings for stars.
- Google Business Profile: verify exact real-world name (no keyword stuffing), primary category, hours, address, website URL, services, photos and accurate contact. Assess duplicate profiles and inconsistent citations. Request honest recent reviews without incentives or review gating; respond sensitively.
- Audit historical domain/URL variants, old agency links, mentions, redirects and backlinks; reclaim broken references with evidence. Pursue real local partnerships, directories, cemetery/industry references and coverage without paid link schemes.
- Distinguish branded searches ("Nekrolog Legionów 48", "Nekrolog Jolanta Kostowska", etc.) from generic obituary searches ("nekrologi Łódź dzisiaj"). Do not assume generic impressions imply lost brand customers.
- Homepage and obituary hub should link to each other naturally. Do not create a duplicate homepage just for exact-match brand terms. Audit /nekrolog-lodz if present before deciding whether to differentiate or redirect.
- Report brand rankings and nonbrand rankings separately. Aim for top brand visibility, not guaranteed position #1 for ambiguous queries.

## P0: measurement and technical audit
- Pull main, inspect prior SEO docs, commits, route definitions, content sources and generated export before editing. Inventory titles, H1s, canonical targets, status codes, robots, sitemap entries, internal links and language.
- Check deployed HTML versus local build; verify canonical host, HTTPS, www/non-www and slash behavior; detect redirect chains, soft 404s, orphan URLs, broken links and indexable duplicates.
- Inspect Search Console if available: 28/90 day page/query exports, prior period comparison, nonbrand local queries, indexing, sitemap status, URL inspection, page/query overlap, branded variants. If unavailable, specify required exports, never invent metrics.
- Benchmark "pogrzeby Łódź", "zakład pogrzebowy Łódź", "usługi pogrzebowe Łódź", "kremacja Łódź", "ile kosztuje pogrzeb Łódź", international variants and the obituary/brand cluster.
- Measure mobile performance with Lighthouse/PageSpeed and field data where available. Prioritize LCP imagery/fonts, CLS, JS payload, image dimensions and accessible call controls. Target p75 LCP <=2.5s, INP <=200ms, CLS <=0.1 where measured.
- Verify click-to-call, form completion, quote request and transport enquiry events. Separate link clicks from completed calls and confirmed leads. Never send names, bereavement details or sensitive personal data to analytics. Respect consent requirements.

## P0: keyword ownership and page differentiation
Potential overlap from prior review: /, /zaklad-pogrzebowy-lodz, /uslugi-pogrzebowe-lodz, /pogrzeb-lodz, /uslugi/organizacja-pogrzebow-lodz, /zaklady-pogrzebowe-lodz and /nekrolog-lodz. Confirm current routes and contents.

| Proposed owner | Intent | Responsibility |
| --- | --- | --- |
| / | Nekrolog Łódź, zakład pogrzebowy Łódź | Brand, main local provider, immediate help, differentiators |
| /pogrzeb-lodz | pogrzeby Łódź, organizacja pogrzebu | Funeral planning process, choices, costs, arrangements |
| /uslugi-pogrzebowe-lodz | usługi pogrzebowe Łódź | Service catalogue |
| Existing cremation page | kremacja Łódź | Process, fees, provider vs actual crematorium distinction |
| Existing international hub | międzynarodowy transport zwłok | Repatriation, routes, process, quote |
| /nekrologi-lodz | nekrologi Łódź, pogrzeby dzisiaj/jutro | Real authorized funeral notices and archive |
| Existing cemetery hub/pages | Cemetery-specific queries | Verified practical information |

This is a proposal, not proof of cannibalization. Decide differentiation/merge/redirect after inspecting GSC, links and intent. Preserve valuable existing URLs and historical signals; use 301s only when justified, update links and sitemap. Do not create pages for every spelling variant. Maintain a keyword-to-URL inventory.

## P1: real obituary platform — high strategic priority
Evolve /nekrologi-lodz from an informational landing page into a genuine, useful publication service. Benchmark actual competitor obituary listings and funeral announcement platforms. This complements brand SEO and can capture recurring local discovery and family sharing.

### Product requirements
- Search by name, accessible upcoming funeral list, chronological recent notices, archive, cemetery/date filters, individual stable public notice URLs. Natural Polish, mobile-first, legible and respectful design.
- Each notice: family-approved name and optional dates, ceremony date/time and place, cemetery, approved obituary text/image, practical directions, share link, print-friendly layout. Do not invent records or imply coverage of all Łódź funerals.
- Connect to the existing Nekrolog/KsięgaI funeral operational workflow only after inspecting API contracts, authorization and data ownership. Avoid a second source of truth. Design draft -> approval -> published -> corrected/withdrawn states; preview, explicit family authorization, editor access, audit log and takedown channel. No auto-publication of private records; no private family contacts or medical details by default.
- Consider a free public obituary submission workflow later, with verified permission, moderation and abuse controls; not needed to launch the core.
- Define retention and indexing policy with owner; handle takedowns promptly, including cache invalidation, sitemap updates and search removal where appropriate.
- Use crawlable public HTML, self-canonicals, meaningful unique titles and descriptions; use appropriate structured data only where factual and valid. Do not assume obituary-specific rich results. Sitemap only for approved published indexable pages. Do not index empty/low-value filter combinations, drafts or internal searches; maintain proper pagination and accessible links. Review static export architecture and freshness needs before choosing SSR, rebuild trigger or another publication mechanism. Avoid fictitious seed content in production.
- Integrate the existing obituary generator if useful; do not make generation equal automatic publication. Ensure photo and text publication rights.
- Link real notices to verified ceremony/cemetery information and a discreet business attribution, not an aggressive sales pitch.

### Success metrics
Published authorized notices, search impressions/clicks for local obituary queries, indexed eligible notice URLs, successful publication/correction/takedown, returning users and shares. Track attributable leads only with privacy-preserving analytics. Initial coverage reflects real business activity, not manufactured volume.

## P1: homepage and commercial UX
Recommended ordering: local hero with real 24/7 phone and verified deposit conditions; immediate assistance and three steps after death; costs/quote; core services; real team/premises/vehicles; authentic reviews; cemetery expertise; international transport; contact/FAQ.
- Use natural Polish written for grieving families. Remove duplicated service sections and mechanical keyword repetition. One descriptive H1, unique title/description, descriptive contextual links. Preserve useful content and avoid needless redesign.
- Mobile sticky call button, correct tel links, accessible forms, readable type, contrast and clear next steps. No manipulative urgency.
- Audit every "bez zaliczki", "bezgotówkowo", "bez dopłaty" and ZUS/KRUS benefit claim. No deposit does not mean universally free. Confirm current official benefit rules, eligibility, settlement policy, excess charges, and actual business terms. Never publish unsupported guarantees.
- Audit customer reviews for authenticity, permissions, dates and accuracy; add recent real reviews where appropriate, not invented or selectively solicited positive-only reviews.

## P1: original pricing and funeral calculator
Replace or supplement third-party averages with verified business-owned costs and real anonymized examples. Ask owner for effective date, itemized price list, inclusions, tax treatment, third-party fees, deposit/benefit rules. Do not publish illustrative numbers as actual prices.
- Enhance existing cost hub rather than creating duplicate routes. Support traditional burial vs cremation, coffin/urn, ceremony, transport, optional flowers/music, separately labelled cemetery/third-party charges. Avoid double counting. Optional benefit offset depends on eligibility and amount; show total cost and estimated contribution separately.
- Static explanatory HTML plus progressive interactive enhancement, keyboard/mobile accessibility, clear assumptions, quote request. If verified prices unavailable, ship an honest quote workflow or nonpublic prototype, not fictitious figures.
- Investigate KsięgaI quotation integration before implementing a duplicate system.
- Target: ile kosztuje pogrzeb w Łodzi, cennik usług pogrzebowych Łódź, koszt kremacji, pogrzeb za zasiłek, pogrzeb bez zaliczki, kalkulator kosztów pogrzebu.

## P1/P2: cemetery authority
Enhance existing directory, prioritizing Doły, Zarzew, Stary Cmentarz and other cemeteries where actual operations or demand are verified. Each page: official name/address and entrances, administration contacts/hours, official price list link and date, fee categories/exclusions, chapels, access/parking, denominational distinctions and actual funeral arrangements. Collect original photographs with permission. Link official sources, relevant services and authorized notices. Keep last verified timestamp and sources. Do not impersonate cemetery offices or publish unverifiable schedules. No doorway district pages without unique useful content.

## P1/P2: international repatriation
Maintain a distinct strong transport hub and useful country route pages. Verify existing coverage before expanding. Provide actual services and languages, phone/contact, destination/origin, road/air/urn options, document and process explanations with official dated sources, customs/consular requirements, quote factors and realistic timing only when verified. No fake case studies, guaranteed prices/timing or legal claims. Publish anonymized real case studies only with appropriate permission. Review translated content and hreflang only for genuine language equivalents. Explore B2B funeral-home/consular information partnerships and earned links. Avoid route-page permutations with little distinct information.

## P2: local authority and durable content
Collect original photographs, real team biographies and verified credentials, company timeline and practical expert-reviewed articles. Publish useful local checklists for families (death at home/hospital/abroad, funeral benefit, ceremony arrangements), cite official sources and date updates. Build relationships with real local institutions and industry partners. Verify Google Business Profile details and maintain authentic review recency. No bulk AI content, paid link manipulation, fabricated reviews or doorway pages.

## AI readability and technical validation
Review recent Markdown exporter and verify representative pages, alternate link, header matching, content completeness, clean canonical HTML links and noindex on Markdown. Ensure robots allows legitimate crawling of public HTML and sitemap excludes alternate files. Test nested paths, not-found pages, noindex pages, and correct relative links. Treat llms.txt and Markdown as accessibility/discovery experiments, not guaranteed ranking factors. Never expose private funeral data through these exports.

## Execution phases and acceptance
1. P0 baseline audit, brand SERP analysis, existing-code inspection, GSC/analytics checks, keyword ownership. Fix confirmed low-risk bugs and factual inconsistencies first.
2. P1 homepage differentiation, entity signals, internal linking, conversion improvements and commercial pages. Implement obituary architecture and public UI against real approved data or nonpublic test fixtures; prioritize over new generic articles.
3. P1 pricing content/calculator with approved inputs; P1/P2 cemetery enhancements and transport differentiation.
4. P2 ongoing authority work, monitoring, publication workflow improvements and evidence-led expansion.

For every phase: document evidence, expected benefit, scope, dependencies, tests, migration/rollback and changed URLs. Run existing checks/build and validate static output plus live production after deployment if authorized. No destructive changes to production data, unsupported redirects, fake content, invented metrics or unapproved public personal data. Separate tasks requiring staff/owner/GBP/GSC access from engineering changes. Do not deploy production changes merely because this document exists.

## Reporting template
- Existing implementation and delta from previous audit
- Confirmed issues with URL/file/evidence; hypotheses separately
- Priority, impact, effort, dependencies and owner
- Completed changes and test/build results
- Remaining blockers and exact data requests
- Baseline and follow-up for branded visibility, local organic, local pack, obituary traffic, international traffic and qualified enquiries

Official guidance for implementation:
- https://developers.google.com/search/docs/essentials/spam-policies
- https://developers.google.com/search/docs/appearance/structured-data/local-business
- https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- https://support.google.com/business/answer/7091
- https://web.dev/articles/vitals
Verify current guidance before relying on specific details.
