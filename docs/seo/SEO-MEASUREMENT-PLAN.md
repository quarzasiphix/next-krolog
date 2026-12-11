# SEO and acquisition measurement plan

**Date:** 2026-12-10 · The goal is to measure **confirmed funerals** by source, not traffic. Baseline numbers live in `docs/seo/private/GSC-BASELINE-2026-12-10.md` (git-excluded; the repo is public). Targets below are **proposals to agree on**, not predictions.

## 1. Funnel and metrics

| Stage | Metric | Source | Owner of data | Status |
|---|---|---|---|---|
| Visibility (Maps) | GBP impressions, searches by term, rank-grid position for "zakład pogrzebowy" across Łódź | GBP Performance; manual or rank-grid tool | Owner | **Missing** |
| Visibility (organic) | Impressions/position for commercial query set (§4) | GSC | Us | Baseline taken |
| Click | Organic clicks to commercial pages; GBP website clicks; GBP call clicks; directions | GSC; GBP | Both | Partial |
| Visit → intent | `phone_cta_clicked` (business numbers only), `email_cta_clicked`, `contact_form_submitted` (mailto intent), `whatsapp_cta_clicked` by `page_path`, `location`, `viewport` | PostHog (US cloud) | Us after access | **Access missing** |
| Call | Calls received / answered / missed per day and hour | Carrier report or call-tracking number | Owner | **Missing** |
| Arrangement | Confirmed funerals per month with `source` | KsięgaI order field (new) or a spreadsheet | Owner | **Missing** |

A `tel:` tap is **call intent**, not a call, and a call is not a funeral. Never report one as the next.

## 2. Event definitions (PostHog; existing unless marked)

| Event | Fires when | Key properties | Notes |
|---|---|---|---|
| `$pageview` | Route change | `$current_url` | Exists (`components/analytics/PostHogPageView.tsx`) |
| `phone_cta_clicked` | Tap on a `tel:` link to 602 274 661 / 602 270 050 | `phone_number`, `location` (`data-phone-location`), `page_path`, `section_heading`, `scroll_depth_pct`, `viewport` | Exists. Label every CTA (`hero`, `mobile_bar`, `pricing`, `cemetery_cta`, `footer`) |
| `third_party_phone_clicked` | Tap on cemetery/USC numbers | same | Exists; useful as an "informational engagement" signal |
| `contact_form_submitted` | Mailto form opened | `has_phone`, `message_length` | Exists; this is intent, not delivery |
| `pricing_viewed` (new) | Pricing section 50% visible | `scenario`, `page_path` | Add with 2.2 |
| `bez_zaliczki_expanded` (new) | FAQ or conditions opened | `page_path` | Optional |
| `announcement_viewed` (new, Phase 3) | Announcement page view | `cemetery_slug` only, **no names** | Privacy: never send names of the deceased |

Privacy rules: no personal data in events, mask form inputs in session replay, no recordings on announcement pages.

## 3. Attribution for confirmed funerals

Add one required field in KsięgaI (or the owner's sheet) on every new order: **"Skąd Państwo o nas wiedzą?"** with options: Google Maps / telefon z Google; strona internetowa; polecenie rodziny/znajomych; szpital/hospicjum/DPS; parafia; wcześniejszy klient; klepsydra online; inne. Also record **the phone number that was called** (if call tracking is added) and the date of first contact.

Optional later: a **separate tracking phone number** for the website only (a number-forwarding service), so GBP calls (main number) and website calls can be separated. Do not change the GBP number; that would break NAP.

## 4. Query sets for GSC reporting

- **Commercial-local:** regex `(zak[lł]ad|zak[lł]ady|firma|firmy|dom|biuro|us[lł]ugi).*pogrzeb.*([lł][oó]d[zź])|pogrzeb(y)? [lł][oó]d[zź]|organizacja pogrzebu|kremacja.*[lł][oó]d[zź]|koszt.*pogrzeb|ile kosztuje pogrzeb|bez zaliczki|przew[oó]z zw[lł]ok`
- **Brand:** `nekrolog (łódź|lodz)$`, `kostowsk`, `jolanta.*pogrzeb`, `legion[oó]w 48`
- **Obituary/announcement:** `nekrolog(i)?`, `klepsydr`, `pogrzeb(y)? .*(dzisiaj|jutro)`, `cmentarz .* (pogrzeby|nekrologi)`
- **Cemetery info:** `cmentarz` minus the above
- **International:** `sprowadz|transport zw[lł]ok.*(z|do)|repatri|überführung`

## 5. Baseline (2026-12-10) and proposed 90-day targets

| KPI | Baseline (see private file for exact) | Proposed target by 2026-03-15 | Note |
|---|---|---|---|
| Redirect rules applied | 98 of 250 lines | 100% | Binary, week 1 |
| `/pogrzeb-lodz` indexed | No | Yes | Week 2–4 |
| Commercial-local organic clicks (Poland) | Single digits per quarter | ×3 | Low base; mostly Maps-limited |
| Homepage CTR on "zakład pogrzebowy łódź" | <0.5% | ≥1.5% | Depends on SERP layout |
| GBP calls / month | Unknown | Baseline first | **The KPI that matters most for local** |
| `phone_cta_clicked` / month | Unknown | Baseline first, then +30% | After PostHog access |
| Confirmed funerals with source = Google/website | Unknown | Baseline first | Owner field (§3) |
| GBP reviews (new / month) | Unknown | 2–4 genuine / month | Ask every family |

## 6. Cadence

- **Weekly (15 min, first 6 weeks):** redirect/robots sanity curl script; GSC indexing of key URLs; GBP calls; missed calls.
- **Monthly report (one page):** for each funnel stage, this month vs last month vs the same month last year. Annotate deploys (Cloudflare deployment list), GBP edits, holidays (All Saints, Christmas), and any phone-answering gaps.
- **Quarterly:** keyword-to-URL map review; decide Phase 3 (announcements) based on brand-search and GBP trends.

## 7. Data still to obtain

1. GBP: Performance export Jan 2025 → now (calls, website clicks, directions, searches); name/category edit history; suspension notices; current review count.
2. PostHog US project: read access, or a CSV of `phone_cta_clicked` with `page_path`, `location`, `viewport`, and date, Jan → now.
3. Carrier: monthly answered/missed calls for both numbers, 2025–2026.
4. Funerals per month 2024–2026 (counts only) and any known source split.
5. A manual google.pl mobile SERP screenshot set taken in Łódź (incognito, location on) for: `zakład pogrzebowy łódź`, `pogrzeby w łodzi`, `pogrzeb łódź`, `ile kosztuje pogrzeb w łodzi`, `kremacja łódź`, `nekrologi łódź`, `pogrzeby łódź dzisiaj`. Record the local pack members, ads and directory results.
