# Optional flower orders on obituary pages
Created: 2026-12-11
Status: Proposed / TODO — not implemented. Companion to [KsięgaI obituary integration](KSIEGAI-OBITUARIES.md) and [public contract](OBITUARY-PUBLIC-CONTRACT.md).

## Purpose
Help people who cannot attend a funeral express remembrance by arranging flowers to be delivered to the ceremony. The family chooses whether this option is available. Two modes: a personal wreath/bouquet and a shared floral tribute. Shared purchases are combined into a real floral arrangement; they are not donations or payments to the family.

## Proposed mobile-first presentation
Below the published ceremony information, a quiet section “Pożegnaj bliską osobę”:
- “Zamów kwiaty na pogrzeb” — browse available arrangements, gross price, delivery included or clearly priced, optional ribbon and dedication.
- “Dołącz do wspólnej wiązanki” — select an available amount, see exactly what the shared purchase means, optional dedication and separate permission to share the name/message.
- Optional independent “Złóż kondolencje” if supported, free and without purchase requirement.

Use Nekrolog's existing typography and palette; accessible labels, large tap targets, clear contrast and no countdown pressure, upsells, rankings, preselection, or public contributor amounts. Copy examples are placeholders, not actual offers. Example: “Nie możesz uczestniczyć w uroczystości? Możesz zamówić kwiaty, które dostarczymy na pogrzeb.” Respect requests for no flowers. Hide the entire section when not enabled, unavailable, past cutoff or withdrawn. Avoid turning the obituary into a storefront.

## Integration
- Existing detail route `/nekrologi-lodz/<slug>` uses Pages Functions, `functions/_lib/obituaryApi.ts`, `obituaryHtml.ts`, `obituaryModel.ts` and the static shell. Preserve SSR, SEO, canonical, archive, print and hydration behavior. Confirm current implementation before edits.
- KsięgaI owns eligibility, catalogue, order state, payment and fulfillment. No local database or payment secrets on this site. Use stable public obituary ID/site key, not a name or slug alone, for order identity.
- Add an optional versioned offer capability to the public API after agreement with KsięgaI; absent/unknown capability means hidden. Fetch current availability separately from cached obituary content; disable checkout on errors. Server must enforce consent, publication, cutoff and price again on every order. A last-good cached obituary never grants purchase permission.
- Prefer hosted checkout with a server-issued session and guest flow, no buyer login. Display seller identity, final price, delivery date/location, terms, cancellation/refund policy and contact details before payment. Return page reports pending until payment is confirmed by backend. Private opaque status links, no personal data in URLs or cached pages.
- Preserve 404/410/503 behavior, never show purchase action on withdrawn records. Keep commerce out of printed klepsydra, obituary Markdown/JSON, sitemap and unrelated structured data unless a public contract explicitly changes. No checkout pages indexed.
- Analytics: generic event names and anonymous/aggregate attribution only, no deceased names, buyer data, dedications, URLs containing tokens or payment details.

## Operations
Start with a local fulfillment partner and a small reliable catalogue. Confirm flower availability, order deadline, delivery timing, ribbon spelling and a delivery acknowledgment with funeral staff. One shared batch per ceremony; agreed minimum/overflow and refund rules must be disclosed before checkout. No silent substitution, retention of unfulfilled purchase amounts or delivery claims without confirmation. Handle date/venue changes, family withdrawal, failed delivery, cancellations and refunds through staff and customer communication. Names/dedications are private unless explicitly approved for a family card.

## TODO / release checklist
- [ ] Agree seller, florist, catalogue, delivery SLA, family opt-in and customer terms; complete commercial/legal/accounting review in KsięgaI.
- [ ] Agree versioned KsięgaI offer/checkout/status API; feature flag disabled by default.
- [ ] Design accessible responsive detail-page section, catalogue, dedication and shared purchase UI; test on small phones and desktop.
- [ ] Implement server-side availability integration and hosted checkout; ensure stale cache/hydration cannot enable invalid orders.
- [ ] Add payment confirmation/pending/error pages, customer support link and refund communication; no index or caching of private views.
- [ ] Test mock API and fictional staging funeral: disabled, unavailable, cutoff, 410, changed ceremony, XSS, invalid price, checkout failure, webhook delay, refunds and no data leakage. Existing obituary rendering/print/SEO tests must pass.
- [ ] Verify end-to-end staff acknowledgment and delivery with pilot florist; enable only after approval on specific funerals and measure aggregate conversion/fulfillment quality.
- [ ] Later: reusable white-label UI for partner funeral homes (not in pilot scope).

No live checkout, actual prices, real obituary data, supplier terms, business margins, credentials or customer details belong in this public repository.
