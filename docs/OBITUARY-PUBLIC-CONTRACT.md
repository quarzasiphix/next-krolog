# Public obituary data contract (Nekrolog Łódź)
Created: 2026-12-11. Owner of the data: KsięgaI (funeral management). This site only presents it.

This document describes what nekrolog-lodz.com publishes about obituaries, in which formats, and the rules every
format follows. It is written so another funeral website (KsięgaI, Dalvo, Tovernet channels) can reuse the same
layer: the code in `functions/_lib/` has no site-specific logic apart from `SITE`, the cemetery list and the phone
number in the error texts.

> Public repository: never commit real obituary data, real names in fixtures, API secrets or analytics numbers.

## 1. Data flow

```
KsięgaI funeral case ──(employee prepares + publishes, family consent recorded)──▶ frozen public revision
      │                                                                               │
      │  GET /v1/public/obituaries…  (allowlisted fields only, obituary@1)             │
      ▼                                                                               ▼
functions/_lib/obituaryApi.ts ──▶ obituaryModel.ts (toView: one view per obituary) ──▶ HTML  (obituaryHtml.ts)
                                                                                    ├─▶ JSON  (obituaryData.ts)
                                                                                    ├─▶ Markdown
                                                                                    ├─▶ JSON-LD
                                                                                    ├─▶ iCalendar
                                                                                    └─▶ sitemap-nekrologi.xml
```

- Information is entered once, in KsięgaI. This site has no obituary database and stores nothing.
- Every representation is produced from the same `ObituaryView`, so HTML, Markdown, JSON and JSON-LD cannot
  disagree. Tests check this (`tests/functions/obituaries.test.mts`, "carry the same facts").
- Only fields the API returns are shown. The API itself is an allowlist (`_funeral_obituary_public_json` in KsięgaI):
  no family contacts, PESEL, notes, invoices, tasks or documents. The site adds a second allowlist: the JSON copy is
  built field by field, never by passing the API object through.

## 2. URLs

| URL | What | Indexing |
|---|---|---|
| `/nekrologi-lodz` | directory: filters, upcoming funerals by day, latest obituaries, archive link | index |
| `/nekrologi-lodz?q=…&dzien=dzis\|jutro\|tydzien&cmentarz=<slug>` | filtered view (works without JavaScript) | `noindex, follow`, canonical to the plain page |
| `/nekrologi-lodz/archiwum[?strona=N]` | every published obituary, newest first, 20 per page, `rel=prev/next` links | index when not empty |
| `/nekrologi-lodz/<slug>` | one obituary | index unless the API sends `robots.index=false` |
| `/nekrologi-lodz/<slug>.md` / `.json` / `.ics` | Markdown, JSON, calendar file | `X-Robots-Tag: noindex`, `Link: <html>; rel="canonical"` |
| `/nekrologi-lodz.md` / `.json` | the directory's lists | noindex |
| `/cmentarze-lodz/<slug>` | static cemetery page plus "Pogrzeby: …" when obituaries link to it | index |
| `/cmentarze-lodz/<slug>.json` | cemetery entity plus its funerals | noindex |

The `.md` suffix follows the site-wide convention of `scripts/export-markdown.mjs` (`/pogrzeb-lodz.md`).
`/nekrologi-lodz/index.md` and `/index.json` redirect to `/nekrologi-lodz.md` and `.json`.

Unknown query parameters redirect (301) to the clean URL, so tracking parameters and arbitrary filter combinations
never create indexable duplicates. Slugs never change after publication (KsięgaI).

## 3. Status codes

| Case | HTML | `.md` / `.json` |
|---|---|---|
| published | 200 | 200 |
| withdrawn (API 410) | 410 page without personal data, noindex | 410 `{"error":"gone"}` |
| unknown or unpublished (API 404) | 404, noindex | 404 |
| API outage | the last good HTML copy from this edge location (≤ 6 h), else 503 + `Retry-After: 120` | 503 |
| channel not set up | the static page as built | directory: empty lists |

An outage is never shown as "not found" or as an empty list.

## 4. JSON: `nekrolog-lodz/obituary@1`

```json
{
  "schema": "nekrolog-lodz/obituary@1",
  "data": {
    "id": "public id from KsięgaI (stable)",
    "slug": "jan-kowalski-2026-12-14",
    "url": "https://nekrolog-lodz.com/nekrologi-lodz/jan-kowalski-2026-12-14",
    "canonical_url": "…same…",
    "name": { "full": "Jan Kowalski", "first": "Jan", "last": "Kowalski", "maiden": null },
    "birth_date": null,
    "death_date": "2026-12-08",
    "age": 85,
    "funeral": {
      "status": "scheduled | postponed | cancelled",
      "status_label": "Zaplanowany",
      "note": null,
      "date": "2026-12-14",
      "time": "11:00",
      "timezone": "Europe/Warsaw",
      "stages": [
        { "kind": "ceremony", "label": "Uroczystość pogrzebowa", "date": "2026-12-14", "time": "11:00",
          "start": "2026-12-14T11:00:00+01:00", "timezone": "Europe/Warsaw", "place": "…", "address": "…",
          "cemetery": null, "status": "scheduled" },
        { "kind": "burial", "label": "Pochówek", "date": null, "time": null, "start": null,
          "place": "Cmentarz komunalny Doły", "address": null,
          "cemetery": { "slug": "doly", "name": "Cmentarz Doły w Łodzi", "url": "https://nekrolog-lodz.com/cmentarze-lodz/doly" },
          "status": "scheduled" }
      ],
      "details": null
    },
    "cemetery": { "slug": "doly", "name": "…", "official_name": "…", "address": "…", "url": "…" },
    "cemetery_name": "text as published",
    "city": "Łódź",
    "text": { "intro": null, "body": "…", "family_message": "…", "closing": null },
    "photo_url": null,
    "klepsydra_url": null,
    "organizer": { "name": "…", "phone": "…", "url": null },
    "published_at": "2026-12-10T10:00:00Z",
    "updated_at": "2026-12-10T10:00:00Z",
    "source": { "publisher": { "name": "Nekrolog Łódź", "url": "https://nekrolog-lodz.com/" }, "data_source": "KsięgaI", "canonical_url": "…" },
    "links": { "html": "…", "markdown": "….md", "json": "….json", "calendar": "….ics or null" }
  }
}
```

Rules:
- `null` means "not published". Nothing is estimated: a burial whose time the data does not give has `time: null`.
- Dates are `YYYY-MM-DD`; times `HH:MM` local; `start` is ISO 8601 with the Europe/Warsaw offset of that day.
  `published_at` / `updated_at` are ISO 8601 timestamps from KsięgaI.
- `status` is the public ceremony status only. Internal workflow states of a funeral never appear; an unknown value
  is treated as `scheduled`.
- `birth_date` stays `null` until KsięgaI publishes it with the family's agreement (owner decision 2026-12-11:
  no birth date for now).
- Text fields keep the published wording unchanged.
- The list format `nekrolog-lodz/obituary-list@1` (`/nekrologi-lodz.json`) has `upcoming[]` and `latest[]` items:
  `slug, url, name, death, funeral {date, time, place, status}, cemetery, photo_url, published_at, links`.
- The cemetery format `nekrolog-lodz/cemetery@1` gives the verified facts from `lib/cemeteries.ts` plus
  `funerals {upcoming, recent}` (`null` when the obituary service did not answer).
- Breaking changes get a new schema name (`@2`); fields may be added to `@1`.

## 5. Ceremony stages

Version 1 of the KsięgaI API has one ceremony (date, time, place, address, optional departure place) and a burial
place. The site derives stages from it:

- departure place → "Wyprowadzenie" (place only: v1 has no separate time);
- ceremony place different from the cemetery → "Uroczystość pogrzebowa" (or "Ceremonia pożegnalna" when secular)
  with date and time, then "Pochówek" at the cemetery **without** date or time;
- ceremony at the cemetery (or no ceremony place) → one stage "Uroczystość pogrzebowa i pochówek".

When the API sends `schedule[]` (planned v1.1, §8), its stages are used as they are, in order:
`mass` Msza święta · `farewell` Ceremonia pożegnalna · `departure` Wyprowadzenie z kaplicy ·
`procession` Odprowadzenie do grobu · `burial` Pochówek · `other`.

## 6. Cemeteries

An obituary links to the right `/cmentarze-lodz/<slug>` page, in this order:
1. `burial.cemetery_entity` from the API: the KsięgaI cemetery directory entry the funeral case uses
   (KsięgaI migration `20261211113000_funeral_obituary_cemetery_entity`). Its `alternate_slugs` hold this site's page
   slug (`lodz-doly` → `doly`); `functions/_lib/cemeteryMatch.ts` also maps the directory slugs. KsięgaI sends the
   entry only while the published cemetery text still names it, so an edited text never shows a wrong page or map.
2. `burial.cemetery_slug` (a page slug), if sent.
3. Words in the published cemetery name that identify exactly one page. Ambiguous or unknown names stay unlinked.

The cemetery name in "Informacje o pogrzebie" links to that page. Below the stages, one embedded OpenStreetMap shows
the burial cemetery (else the first place with a known position): coordinates from the directory entry, else from
`lib/cemeteries.ts`. It loads only when scrolled to (`loading="lazy"`, no key, no cookies) and is hidden in print.
Under it: "Wyznacz trasę" (Google Maps directions to the coordinates, or to name + address when the position is
approximate, which the caption says) and the cemetery page. A directory cemetery without a page here still gets the
map and address, with no page link. The JSON copy gives each stage `geo {latitude, longitude, approximate}`;
JSON-LD adds `GeoCoordinates` for exact positions only.

Cemetery pages show "Pogrzeby: <cemetery>" only when at least one published obituary links to them; there are no
generated cemetery pages without content. The directory's cemetery filter uses the same link.

## 7. Structured data (JSON-LD)

Detail page `@graph`:
- `WebPage` (`<url>#webpage`) with `BreadcrumbList`, `isPartOf` the `WebSite`, `mainEntity` the obituary;
- `Article` (`<url>#obituary`): headline, published text, dates, publisher `Organization` `https://nekrolog-lodz.com#funeral-home`;
- `Person` (`<url>#person`): name, given/family name, `deathDate`, `birthDate` only when published, image when published;
- `FuneralHome` (`<url>#organizer`) for the funeral home named in the obituary;
- one `Event` per stage that has a date **and** a place: `startDate` with offset, `eventStatus`
  (Scheduled / Postponed / Cancelled), offline attendance, `location` (`Cemetery` entity with the cemetery page's
  `#cemetery` id, or a `Place`), `about` the Person. A publicly announced funeral is a public event at a time and
  place; stages without a date are not marked up. No invented "Obituary" type.

Directory and archive: `CollectionPage` with an `ItemList` of the listed obituaries.

## 8. Requested from KsięgaI (API v1.1, all optional for this site)

| Field | Used for |
|---|---|
| `schedule[]` `{kind, label, date, time, place, address, cemetery_slug, status}` | several stages with their own date, time and place |
| `ceremony.status`, `ceremony.note` | postponed / cancelled notice in every format and in JSON-LD `eventStatus` |
| `burial.cemetery_entity` / `ceremony.cemetery_entity` (written: KsięgaI `20261211113000`, not applied yet) | the right cemetery page and the map, instead of name matching |
| `photo {url, width, height, alt}` (https, resized) | photo on the page, in lists, `og:image`, JSON-LD `image` |
| `klepsydra {url, width, height}` (https) | the klepsydra generated in KsięgaI, shown on the obituary page as a lazy-loaded image under the funeral information (a PDF is only linked, never loaded automatically) |
| list filter `cemetery=<slug>` | the cemetery filter without the current 50-entry window |
| cache purge on publish / correct / withdraw (OD-14) | changes visible at once instead of within 60 s |

The site already renders all of them when present and works without them.

### Klepsydra from KsięgaI (proposal, needs an owner decision)

KsięgaI renders klepsydry in the employee's browser and stores only their definition and immutable versions
(`funeral_klepsydry`, `funeral_klepsydra_versions`; migration `20261127045305`: "rendered PNG/PDF are never stored").
To show the family's klepsydra here, KsięgaI must publish one rendered image with the obituary:

1. In the obituary panel the employee chooses "Dołącz klepsydrę" and a saved, complete version.
2. The app renders that version with the existing `renderPng` (same layout and painter as the print), scales it to
   about 1600 px wide and uploads it to a **private** storage bucket under the obituary's public id.
3. The frozen obituary revision records `{klepsydra_version_id, path, width, height}`.
4. The public API serves the image itself, e.g. `GET /v1/public/obituaries/<site>/<slug>/klepsydra`, only while the
   publication is live (410 after withdrawal), and `obituary@1` gains `klepsydra {url, width, height}`.
   Serving through the API instead of a public bucket means a withdrawn klepsydra stops being reachable at once.

Until then this site shows no klepsydra image and invents none.

## 9. Privacy

- Shown: only what the API returns for a published revision on an active channel.
- Withdrawal: the API answers 410; every format answers 410 without personal data, the sitemap drops the URL, the
  edge copies of that location are deleted. Other edge locations expire within 60 s (fresh copy); a "last good"
  copy elsewhere is used only during an API outage and expires within 6 h.
- Analytics (PostHog): obituary URLs are reported as `/nekrologi-lodz/:slug`, `?q=` as `:q`, the page title as
  "Nekrolog". Events `obituary_search` (result count, which filters, no text) and `obituary_action`
  (map, calendar, share, print, klepsydra, cemetery). No names in any property.
