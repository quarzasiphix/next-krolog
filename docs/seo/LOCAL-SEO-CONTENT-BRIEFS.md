# Local SEO content briefs (PL)

**Date:** 2026-12-10 · For review. `[DO POTWIERDZENIA]` marks facts the owner must confirm before publishing. Do not invent prices, reviews, years, response times or services.

Shared style rules:
- Speak plainly, as to someone who lost a person an hour ago. Short sentences. No "kompleksowe", "profesjonalne", "z pasją".
- Every claim is concrete and checkable: address, phone, what we do at night, which documents, what costs what.
- Always pair "bez zaliczki" with its condition: it means **no payment up front**, not "no payment". Link the explanation.
- Phone: **602 274 661** (24/7). The second number only as "drugi numer: 602 270 050".
- Official benefit facts (zus.pl, checked 2026-12-10): 7000 zł for a death from 1.01.2026 (4000 zł for a death before that date); a family member who paid for the funeral receives 7000 zł regardless of the actual cost; others receive up to the actual cost, max. 7000 zł; deadline 12 months from the death; in the Z-12 application you can authorise the funeral home to receive the benefit on its account, in whole or in part.

---

## 1. Homepage `/`

- **Title (≤60):** `Zakład pogrzebowy Łódź 24h – Nekrolog, ul. Legionów 48`
- **Meta description:** `Rodzinny zakład pogrzebowy w Łodzi. Przyjeżdżamy o każdej porze, załatwiamy USC, cmentarz i zasiłek ZUS. Pogrzeb bez zaliczki. Tel. 602 274 661.`
- **H1:** `Zakład pogrzebowy w Łodzi – pomoc o każdej porze`
- **Hero (2–3 sentences):** `Jeśli bliska osoba właśnie zmarła, zadzwoń – odbierzemy telefon w dzień i w nocy i powiemy, co zrobić w pierwszej kolejności. Zakład prowadzi Jolanta Kostowska [DO POTWIERDZENIA: od 1995 r.]; biuro jest przy ul. Legionów 48 w Łodzi.`
- **CTAs:** primary `Zadzwoń: 602 274 661`; secondary `Ile kosztuje pogrzeb?` → `/pogrzeb-lodz#koszty`; tertiary link `Jak działa pogrzeb bez zaliczki` → `/pogrzeb-bez-zaliczki`.
- **Hero visual:** a real photo of the office or vehicle (not a stock cross).
- **Sections (order):**
  1. `Co zrobić teraz` – 3 steps (exists): stwierdzenie zgonu i karta zgonu → telefon do nas → my zajmujemy się resztą. Add one line each for "zgon w domu" and "zgon w szpitalu / hospicjum" linking to `/uslugi/transport-zmarlych-lodz`.
  2. `Pogrzeb bez zaliczki – na jakich zasadach` – 4 bullets: zasiłek 7000 zł; upoważnienie w Z-12; kiedy jest dopłata; co gdy zasiłek nie przysługuje. Link.
  3. `Przykładowe koszty` – 3 scenario cards with "od … zł" and the date (`lib/pricing.ts`) `[DO POTWIERDZENIA: kwoty]`.
  4. `Co dokładnie robimy` – list: przewóz 24/7, chłodnia `[DO POTWIERDZENIA: własna czy współpraca]`, akt zgonu w USC, termin na cmentarzu i w parafii, trumna/urna, kwiaty, klepsydry, oprawa muzyczna, kremacja, transport z zagranicy.
  5. `Opinie rodzin` – 3–6 real Google reviews with date and a link to all reviews on Google (no stars in schema).
  6. `Kim jesteśmy` – owner photo and 3 sentences, link to `/o-nas`.
  7. `Cmentarze w Łodzi` – 6 links (Doły, Zarzew, Radogoszcz, Kurczaki, Mania, Stary).
  8. `Transport zmarłych z zagranicy` – a short block with its own CTA (moved down from position 2).
  9. FAQ (max 6, short), contact, map.

## 2. `/pogrzeb-lodz`: organisation and costs (primary for "pogrzeb/pogrzeby Łódź", "organizacja pogrzebu", "ile kosztuje pogrzeb w Łodzi")

- **Title:** `Pogrzeb w Łodzi – organizacja krok po kroku i koszty 2026`
- **Meta:** `Jak zorganizować pogrzeb w Łodzi: pierwsze kroki po zgonie, formalności, koszty pogrzebu tradycyjnego i kremacji, zasiłek 7000 zł. Pomoc 24/7: 602 274 661.`
- **H1:** `Pogrzeb w Łodzi – jak go zorganizować i ile kosztuje`
- **Lead:** `Poniżej opisujemy po kolei, co trzeba zrobić, gdy umiera bliska osoba w Łodzi, ile to kosztuje i kto za co płaci. Jeśli wolisz porozmawiać – zadzwoń, przejdziemy przez to razem.`
- **Outline:**
  1. `W skrócie` box: czas organizacji (typowo 3–5 dni `[DO POTWIERDZENIA]`), koszt (link to #koszty), zasiłek 7000 zł, telefon.
  2. `Krok po kroku` (H2): karta zgonu → przewóz i chłodnia → akt zgonu (USC Łódź, link `/urzad-stanu-cywilnego-lodz`) → wybór cmentarza i termin (kancelarie: link to cemetery pages) → ceremonia (wyznaniowa / świecka) → klepsydry i nekrolog → zasiłek (Z-12).
  3. `Pogrzeb tradycyjny czy kremacja` – a comparison table: czas, formalności, miejsce pochówku, orientacyjny koszt.
  4. `Ile kosztuje pogrzeb w Łodzi` (`#koszty`): **owner scenarios** with line items, split into (a) usługa zakładu, (b) opłaty cmentarne/parafialne (paid by us and passed through, or paid directly), (c) dodatki. Then "Co nie jest wliczone": grób, nagrobek, ofiara dla parafii. Until approved: the existing kb.pl market table, clearly labelled "średnie rynkowe, nie nasz cennik".
  5. `Kto za to płaci` – zasiłek ZUS/KRUS (facts above), pogrzeb bez zaliczki (link), MOPS when there is no entitlement and no money (link to the city page).
  6. `Pogrzeby na łódzkich cmentarzach` – links to cemetery pages.
  7. FAQ (5): Ile trwa organizacja? Czy można bez pieniędzy? Czy załatwicie USC za rodzinę (upoważnienie)? Czy pogrzeb może być w sobotę? `[DO POTWIERDZENIA]` Czy organizujecie pogrzeby świeckie?
- **Do not:** promise a date, "najtaniej w Łodzi", or a pre-set "pakiet" that the owner doesn't sell.

## 3. `/pogrzeb-bez-zaliczki`

- **Title:** `Pogrzeb bez zaliczki w Łodzi – rozliczenie z zasiłku ZUS i KRUS`
- **Meta:** `Nie musisz mieć gotówki na start. Zasiłek pogrzebowy może trafić bezpośrednio do zakładu. Wyjaśniamy zasady, warunki i kiedy pojawia się dopłata.`
- **H1:** `Pogrzeb bez zaliczki – jak działa rozliczenie z zasiłku pogrzebowego`
- **Outline:**
  1. `Na czym to polega` – we organise the funeral without an advance payment; you file Z-12 and authorise us to receive the benefit (whole or part) on our account; ZUS pays us; if the cost was lower, the rest goes to you `[DO POTWIERDZENIA: praktyka rozliczenia nadwyżki]`.
  2. `Kiedy zasiłek przysługuje` – the deceased was insured, a pensioner, or a family member of one (link to the zus.pl page); who can claim; 12 months.
  3. `Bez zaliczki to nie znaczy bez dopłaty` – a cost above 7000 zł is paid by the family; when the benefit is denied or not due, what happens `[DO POTWIERDZENIA: warunki umowy]`.
  4. `Jakie dokumenty` – akt zgonu, dowód osobisty, faktura/rachunek, Z-12, numer konta, upoważnienie.
  5. `Gdy nie ma prawa do zasiłku` – the MOPS municipal burial route and the costs recovered from the estate (link to the city page).
  6. `Przykład rozliczenia` – one owner-approved worked example with numbers.
  7. FAQ (keep the existing "Czy to jest darmowy pogrzeb? Nie." which is good).

## 4. `/uslugi/krematorium-lodz` (cremation)

- **Title:** `Kremacja Łódź – pogrzeb kremacyjny: przebieg i cena`
- **Meta:** `Pogrzeb z kremacją w Łodzi: dokumenty, transport do krematorium, urna, ceremonia przed lub po kremacji. Przykładowy koszt i rozliczenie z zasiłku. Tel. 24/7.`
- **H1:** `Kremacja w Łodzi – jak przebiega i ile kosztuje`
- **Outline:** two variants (ceremonia z trumną przed kremacją / pożegnanie urny); które krematoria `[DO POTWIERDZENIA]`; czas oczekiwania `[DO POTWIERDZENIA]`; dokumenty; urna (link `/asortyment/urny-lodz`); pochówek urny (grób ziemny, kolumbarium on named cemeteries); price example; FAQ (czy urnę można trzymać w domu → link to the poradnik with the legal answer).

## 5. `/o-nas` (absorbs `/nekrolog-lodz`)

- **Title:** `Nekrolog Łódź – Jolanta Kostowska, rodzinny zakład pogrzebowy`
- **H1:** `Nekrolog Łódź – rodzinny zakład pogrzebowy Jolanty Kostowskiej`
- **Outline:** kto prowadzi firmę (name, since when `[DO POTWIERDZENIA]`, photo); jak pracujemy (jedna osoba prowadzi rodzinę od telefonu do pogrzebu `[DO POTWIERDZENIA]`); biuro (address, photo of the entrance, parking/tram stop `[DO POTWIERDZENIA]`); dane firmy (legal name, NIP); opinie (link to Google); partnerzy (KsięgaI/Tovernet: one line, no sales copy).
- **Name clarity:** "Nekrolog Łódź" is a business name; say so to avoid confusion with obituary portals and with "Nekrolog & Ciągło".

## 6. `/nekrologi-lodz`

**Now (P1 copy):**
- **Title:** `Nekrologi Łódź – gdzie szukać i jak zamieścić nekrolog`
- **H1:** `Nekrologi i klepsydry w Łodzi`
- Honest list of where Łódź obituaries are found (cemetery noticeboards, parishes, newspapers, funeral-home sites), with cemetery links. How to publish one (klepsydra generator link, prices of press notices if known `[DO POTWIERDZENIA]`).

**Later (Phase 3, if approved):**
- **Title:** `Nekrologi Łódź – terminy pogrzebów prowadzonych przez Nekrolog`
- **H1:** `Nekrologi i terminy pogrzebów`
- Scope line at the top: `Publikujemy wyłącznie nekrologi pogrzebów, które organizujemy, za zgodą rodziny.`
- List: imię i nazwisko, wiek (optional), data i godzina, kościół/kaplica, cmentarz (link), link to the permanent page with klepsydra PDF and directions. Filters by cemetery (client-side only; not indexed).
- Empty state: `Obecnie nie mamy zaplanowanych pogrzebów do publikacji.` + cemetery links.

## 7. Cemetery page block (all `/cmentarze-lodz/*`)

- Add under opening hours: `Organizujesz pogrzeb na cmentarzu [nazwa]?` – 3 lines: we handle reservation with kancelaria `[nazwa]`, typical lead time `[DO POTWIERDZENIA]`, phone CTA, and a link to `/pogrzeb-lodz`.
- Phase 3: `Najbliższe pogrzeby (Nekrolog Łódź)` block.
- Keep `lastVerified` and sources; re-check hours each October (All Saints traffic peak).
- Verify that the `/cmentarze-lodz/szczecinska` alias targets the cemetery searchers mean (municipal vs Catholic MB Nieustającej Pomocy).

## 8. `/uslugi/transport-zmarlych-lodz` (urgent 24h intent)

- **Title:** `Przewóz zwłok Łódź 24h – odbiór zmarłego z domu i szpitala`
- **H1:** `Całodobowy przewóz zmarłych w Łodzi`
- **Outline:** zgon w domu (wezwij lekarza/pogotowie po kartę zgonu, potem my); zgon w szpitalu/hospicjum (prosektorium, termin odbioru); czas dojazdu `[DO POTWIERDZENIA, bez obietnic]`; chłodnia; koszt przewozu `[DO POTWIERDZENIA]`; phone CTA.

## 9. Google Business Profile (texts for the owner)

- **Name:** exactly the real-world signage name. Do not add keywords; that violates GBP guidelines and causes suspensions. Decide one name and use it everywhere: `[DO POTWIERDZENIA: „Zakład Pogrzebowy Nekrolog Jolanta Kostowska” vs „Nekrolog Łódź”]`.
- **Primary category:** Zakład pogrzebowy (Funeral home). Secondary only if true: Usługi kremacji (if cremation is arranged), Transport zwłok.
- **Hours:** office hours as they really are + the "24h phone" mentioned in the description (mark 24/7 only if someone is actually present or answering).
- **Description (≤750 chars):** `Rodzinny zakład pogrzebowy w Łodzi przy ul. Legionów 48, prowadzony przez Jolantę Kostowską. Organizujemy pogrzeby tradycyjne i z kremacją na łódzkich cmentarzach, przewóz zmarłych o każdej porze oraz sprowadzenie zmarłych z zagranicy. Załatwiamy akt zgonu w USC, termin na cmentarzu i zasiłek pogrzebowy ZUS/KRUS – rodzina może nie płacić zaliczki, rozliczamy się z zasiłku. Telefon całodobowy: 602 274 661.`
- **Services:** list each with a price "od" only if approved.
- **Photos:** the same real set as the website; add new ones monthly.
- **Website link:** `https://nekrolog-lodz.com/?utm_source=google&utm_medium=organic&utm_campaign=gbp`.
- **Reviews:** after each funeral, a handwritten card or SMS with a direct review link, sent 1–2 weeks later. Never incentivised; ask everyone, not only happy families. Reply to every review without details of the deceased.

## 10. Local authority: concrete, legitimate targets

| Target | Why | Action |
|---|---|---|
| organizacjapogrzebu.pl/lodz (listed) | Directory ranking for "organizacja pogrzebu Łódź" | Claim/correct: name, review count, services, photos; ask whether enquiry routing is available |
| pkt.pl, panoramafirm.pl, aleo/oferteo (verify presence) | NAP consistency | Same name, address, phone, URL everywhere |
| Facebook page (exists) | NAP and photo source | Same name; link to the site; post published announcements (Phase 3) |
| Parishes near Łódź cemeteries | Relationships; mourners | Offer printed "Co zrobić po śmierci" leaflets with our number; no payments for referrals |
| Hospices and DPS in Łódź | Families ask staff "co teraz?" | An informational leaflet; ask whether they list local funeral homes |
| Local media (Dziennik Łódzki, TVP3 Łódź, lodz.pl) | Editorial links | Pitch useful data/stories: zasiłek 7000 zł explained, the All Saints cemetery hours guide (we already rank for it), cemetery history from our pages |
| kb.pl | Price source cited by many | Consider submitting our real prices if they accept provider data |
| Klepsydra subdomain users | 790 clicks/quarter of people writing a klepsydra | Contextual "Potrzebujesz pomocy w organizacji pogrzebu w Łodzi?" CTA on the generator (Łódź visitors only, tasteful) |
