# Homepage (nekrolog-lodz.com/)

## Order of sections

1. Compact hero: founding year, H1, 24/7 phone, "Co zrobić po śmierci bliskiej osoby?", no deposit, area, office address.
2. **Nadchodzące pogrzeby** and 3. **Najnowsze nekrologi**: live data from KsięgaI (see below).
4. Services: traditional, urn, cremation, organisation, formalities, domestic and international transport.
5. "Ile kosztuje pogrzeb w Łodzi?": approximate ranges, with funeral-home services shown separately from cemetery and parish fees, and a link to `/pogrzeb-lodz#koszty`.
6. Cemeteries: links to the shared `lib/cemeteries.ts` directory.
7. No deposit, about us, reviews, contact (unchanged).

The coffin and urn catalogue is **omitted** until KsięgaI offers a public product API. See "Catalogue contract".

## Live sections: architecture

- `functions/index.ts` serves `GET /`. It fetches the static Next export `/` from ASSETS, loads the lists
  (`loadHome` in `functions/_lib/hub.ts`) and injects `renderHome` (`functions/_lib/homeHtml.ts`) into
  `<ObituarySlot name="home">`. The lists are in the server HTML, crawlable without JavaScript.
  `ObituarySlot` never replaces server HTML after hydration.
- Data: KsięgaI public API, channel `nekrolog-lodz`. The API returns only what the funeral home **published**
  in the KsięgaI funeral module. Withdrawn items are gone from the API at once. The edge cache keeps the homepage for at most 60 s.
- Upcoming: `sort=funeral_asc&funeral_from=<today in Europe/Warsaw>&limit=30`. The site then removes ceremonies that
  started more than 2 h ago (`CEREMONY_GRACE_MIN`), sorts by date and time (no time = last in its day), and shows 8.
  Day headings are "Dzisiaj" / "Jutro" (plus the date) / "Niedziela, 13 grudnia". The year is shown only when it differs.
  A missing time is shown as "godzina nie podana". Postponed or cancelled ceremonies get a badge.
- Latest: `sort=published_desc&limit=6`, with a portrait thumbnail or neutral initials (never a stock photo).
- Search: a GET form to `/nekrologi-lodz?q=`. That page does the diacritic-insensitive matching.

### States

| State | Result |
|---|---|
| Data present | Lists, `ItemList` JSON-LD (no `Event` markup for private ceremonies), `cache-control: public, max-age=60` |
| Confirmed empty | Short empty notes with a link to the directory |
| API down, last good copy ≤ 6 h | That copy, `no-store`, `x-obituary-source: last-good` |
| API down, no copy | Page with "Lista jest chwilowo niedostępna" + phone, `no-store` |
| Channel not configured | Static page unchanged |

Query strings (utm, gclid) are ignored: no redirect, one cache entry. The canonical URL stays `https://nekrolog-lodz.com/`.
`/index.md` (Markdown copy for AI assistants, noindex) adds the same lists to the build's copy.

## Prices

These ranges are rounded from the market averages cited on `/pogrzeb-lodz` (kb.pl, 04.2026). They are a guide, not a price list.
The page says the final price is set individually. **The funeral home should confirm or replace these ranges with its own.**
The ranges are in `components/HomePageClient.tsx` (`ownCosts`, `otherCosts`).

## Catalogue contract (not built)

A homepage or `/asortyment` catalogue needs a KsięgaI public endpoint, e.g. `GET /v1/public/products?site=nekrolog-lodz`,
that returns **published products only**. Each product has:
`slug, name, category (trumna|urna|wieniec|...), model, material, description, photos[], public_price?, price_note?`.
The endpoint must never return stock counts, suppliers, purchase costs or margins.
The site would render this list the same way as the obituary lists (server HTML, last good copy).

## Tests

`tests/functions/obituaries.test.mts` covers the following, using fictional data only:
- day headings and the year boundary;
- the Warsaw clock across midnight and DST;
- removal of finished ceremonies;
- ordering, missing time, row limit, escaping and the initials placeholder;
- ItemList JSON-LD;
- the empty and unavailable states;
- `/` with a query string and with the API down or the channel missing;
- `/index.md`.
