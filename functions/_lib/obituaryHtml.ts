// Obituary HTML for the Pages Functions (docs/KSIEGAI-OBITUARIES.md). Pure string templates, no runtime APIs,
// tested in functions/_lib/obituary.test.mts. Every value from the API is escaped. The markup carries its own
// small stylesheet (.ob-*) because Tailwind only ships classes it found in the Next source.
// The API (KsięgaI obituary@1) never returns family contacts, addresses of relatives, PESEL or notes.

export interface PublicObituary {
  id: string
  slug: string
  url: string
  canonical_url: string
  person: {
    display_name: string
    first_name: string | null
    last_name: string | null
    maiden_name: string | null
    death_date: string | null
    age: number | null
    age_text: string | null
    died_verb: string | null
  }
  ceremony: {
    date: string | null
    time: string | null
    kind: string | null
    location: string | null
    location_address: string | null
    start_location: string | null
    extra: string | null
  }
  burial: { cemetery: string | null; cemetery_address: string | null; city: string | null; kind: string | null }
  texts: { intro: string | null; body: string | null; family_message: string | null; closing: string | null }
  presentation: { style: string | null; symbol: string | null }
  business: { name: string | null; phone: string | null; url: string | null }
  robots: { index: boolean }
  published_at: string | null
  updated_at: string | null
}

export interface ListItem {
  id: string
  slug: string
  url: string
  name: string
  death_date: string | null
  age: number | null
  died_verb: string | null
  ceremony: { date: string | null; time: string | null; location: string | null }
  cemetery: string | null
  city: string | null
}

export const SITE = 'https://nekrolog-lodz.com'
export const BASE_PATH = '/nekrologi-lodz'
const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/

export function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** Our own path for an obituary; an unexpected slug never becomes a link. */
export function pathFor(slug: string): string {
  return SLUG_RE.test(slug) ? `${BASE_PATH}/${slug}` : BASE_PATH
}

const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia']
const WEEKDAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota']

/** 2026-12-14 → 14 grudnia 2026 */
export function plDate(iso: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '')
  if (!m) return ''
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`
}

/** 2026-12-14 → poniedziałek, 14 grudnia 2026 */
export function plDayDate(iso: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '')
  if (!m) return ''
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  return `${WEEKDAYS[d.getUTCDay()]}, ${plDate(iso)}`
}

/** 2026-12-14 → 14.12.2026 */
export function shortDate(iso: string | null | undefined): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? '')
  return m ? `${m[3]}.${m[2]}.${m[1]}` : ''
}

const paragraphs = (text: string | null) =>
  (text ?? '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('')

export const STYLE = `<style>
.ob,.ob-hub{--ob-gold:#d7ba78;--ob-muted:#b8b6b0;--ob-border:#34322e;color:#f5f2eb;line-height:1.55;position:relative}
.ob{max-width:65rem;margin:auto;padding:2rem 1.25rem 4rem}
.ob-hub{max-width:65rem;margin:auto;padding:0 1.25rem 3.5rem}
.ob a,.ob-hub a{color:inherit}
.ob a:focus-visible,.ob-hub a:focus-visible,.ob button:focus-visible,.ob-hub button:focus-visible,.ob-search input:focus-visible{outline:2px solid #d7ba78;outline-offset:3px}
.ob-crumbs{font-size:.875rem;color:var(--ob-muted);margin-bottom:1.5rem}
.ob-crumbs a:hover{color:var(--ob-gold)}
.ob-card{max-width:49rem;margin:auto;border:1px solid #ded5c5;border-radius:4px;padding:clamp(1.5rem,5vw,3.75rem);text-align:center;background:#f5f1e8;color:#292724;box-shadow:0 12px 40px #0005}
.ob-card a{color:inherit}
.ob-cross{font-size:2rem;line-height:1;color:#746449;margin:0 auto 1.25rem}
.ob-ornament{width:3rem;height:1px;background:#a99a7c;margin:0 auto 1.75rem}
.ob-intro{font-size:1rem;color:#625b50;margin-bottom:1rem;white-space:pre-line}
.ob-name{font-size:clamp(2rem,5vw,3.4rem);font-weight:400;line-height:1.15;letter-spacing:-.025em;margin:.4rem 0;font-family:var(--font-playfair),Georgia,'Times New Roman',serif;overflow-wrap:anywhere}
.ob-maiden{color:#625b50;margin:.4rem 0}
.ob-death{margin:1rem 0;color:#625b50;font-size:1rem}
.ob-body{margin:1.6rem auto 0;max-width:35rem;font-size:1.05rem}
.ob-body p{margin:.65rem 0;overflow-wrap:anywhere}
.ob-family{font-style:italic;margin-top:1.6rem;white-space:pre-line}
.ob-closing{font-size:.95rem;color:#625b50;margin-top:.7rem;white-space:pre-line}
.ob-cer{margin:2rem auto 0;padding-top:1.65rem;border-top:1px solid #d9d0c0;text-align:left;max-width:35rem}
.ob-cer h2{font-size:1.5rem;text-align:center;margin:0 0 1.25rem}
.ob-facts{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#d9d0c0;border:1px solid #d9d0c0;border-radius:4px;overflow:hidden}
.ob-fact{background:#eee9df;padding:1rem;min-width:0}
.ob-fact-wide{grid-column:1/-1}
.ob-fact dt{font-size:.76rem;letter-spacing:.065em;text-transform:uppercase;font-weight:600;color:#6b6254;margin-bottom:.3rem}
.ob-fact dd{margin:0;font-size:1rem;font-weight:500;overflow-wrap:anywhere}
.ob-fact dd span{display:block;color:#625b50;font-size:.9rem;font-weight:400;margin-top:.25rem}
.ob-fact dd strong{display:block;font-size:1.2rem;font-weight:600}
.ob-map{display:inline-flex;font-size:.85rem;text-decoration:underline;text-underline-offset:3px;margin-top:.6rem;color:#635338!important}
.ob-extra{margin-top:1rem;font-size:.95rem;white-space:pre-line}
.ob-actions{display:flex;flex-wrap:wrap;gap:.6rem;justify-content:center;margin:1.5rem auto 0;max-width:49rem}
.ob-btn{display:inline-flex;align-items:center;justify-content:center;gap:.5rem;min-height:44px;padding:.55rem 1.05rem;border:1px solid #49453c;border-radius:5px;text-decoration:none;background:#191816;cursor:pointer;color:#f5f2eb;font:inherit;font-size:.9rem}
.ob-btn:hover{border-color:var(--ob-gold);background:#24221e}
.ob-btn-primary{background:var(--ob-gold);border-color:var(--ob-gold);color:#171410!important;font-weight:600}
.ob-btn-primary:hover{background:#e5cc91}
.ob-card .ob-btn{color:#f5f2eb}
.ob-attr{font-size:.86rem;color:var(--ob-muted);margin:1.5rem auto 0;text-align:center;max-width:42rem}
.ob-attr a{text-decoration:underline;text-underline-offset:3px}
.ob-list{list-style:none;padding:0;margin:0;display:grid;gap:.65rem}
.ob-item a{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,15rem) auto;align-items:center;gap:1.25rem;border:1px solid var(--ob-border);border-radius:8px;padding:1.2rem 1.4rem;text-decoration:none;background:#161615;transition:border-color .15s,background .15s}
.ob-item a:hover,.ob-item a:focus-visible{border-color:#9c8658;background:#1e1c18}
.ob-item-person,.ob-item-event{min-width:0}
.ob-item-name{display:block;font-family:var(--font-playfair),Georgia,serif;font-size:1.45rem;font-weight:400;line-height:1.25;overflow-wrap:anywhere}
.ob-item-meta{display:block;color:var(--ob-muted);font-size:.86rem;margin-top:.35rem;overflow-wrap:anywhere}
.ob-item-event{border-left:1px solid var(--ob-border);padding-left:1.25rem}
.ob-item-label{display:block;text-transform:uppercase;letter-spacing:.075em;font-size:.7rem;font-weight:600;color:var(--ob-gold)}
.ob-item-date{display:block;font-size:.95rem;font-weight:600;margin-top:.3rem}
.ob-item-arrow{font-size:1.3rem;color:var(--ob-gold)}
.ob-hub h2{font-size:clamp(1.45rem,3vw,1.9rem);font-weight:400;margin:0}
.ob-section{margin-top:2rem}
.ob-section-head{display:flex;gap:1rem;align-items:baseline;justify-content:space-between;margin-bottom:1rem}
.ob-count{font-size:.82rem;color:var(--ob-muted)}
.ob-search{display:flex;flex-wrap:wrap;gap:.65rem;padding:1rem;background:#161615;border:1px solid var(--ob-border);border-radius:8px;align-items:center}
.ob-search input{flex:1 1 12rem;min-width:0;min-height:48px;padding:.65rem .85rem;border:1px solid #49453c;border-radius:5px;font:inherit;background:#0d0d0c;color:#f5f2eb}
.ob-search input::placeholder{color:#a7a49d}
.ob-search .ob-btn{min-height:48px}
.ob-note{font-size:.95rem;color:var(--ob-muted)}
.ob-empty{padding:1.4rem;border:1px dashed #49453c;border-radius:8px;color:var(--ob-muted);font-size:.95rem}
.ob-card .ob-note{color:#625b50}
.ob-back{display:inline-flex;gap:.5rem;align-items:center;font-size:.9rem;color:var(--ob-muted);margin:1.25rem 0 0;text-decoration:underline;text-underline-offset:3px}
@media(max-width:640px){.ob{padding:1.25rem 1rem 2.5rem}.ob-hub{padding:0 1rem 2.5rem}.ob-card{padding:1.75rem 1rem}.ob-facts{grid-template-columns:1fr}.ob-item a{grid-template-columns:minmax(0,1fr) auto;gap:.65rem;padding:1rem}.ob-item-event{grid-row:2;grid-column:1/-1;border-left:0;border-top:1px solid var(--ob-border);padding:.75rem 0 0}.ob-item-arrow{grid-column:2;grid-row:1}.ob-search{padding:.75rem}.ob-item-name{font-size:1.3rem}}
@media print{body{background:white!important;color:black!important}header,footer,nav,.ob-actions,.ob-crumbs,[data-phone-location="sticky_mobile_bar"]{display:none!important}.ob{padding:0;max-width:none}.ob-card{box-shadow:none;border:0;background:white;color:black;padding:1rem;max-width:none}.ob-attr{color:#555}.ob-facts{break-inside:avoid}.ob-map{display:none}}
</style>`

const deathLine = (o: PublicObituary) =>
  [o.person.died_verb, o.person.death_date ? plDate(o.person.death_date) : null, o.person.age_text].filter(Boolean).join(' ')

/** One obituary: a quiet memorial followed by clearly structured ceremony information. */
export function renderDetail(o: PublicObituary): string {
  const c = o.ceremony
  const b = o.burial
  const date = plDayDate(c.date)
  const place = [c.location, c.location_address].filter(Boolean).join(', ')
  const cemetery = [b.cemetery, b.cemetery_address, b.city].filter(Boolean).join(', ')
  const map = (query: string) => '<a class="ob-map" href="https://www.google.com/maps/search/?api=1&amp;query=' + encodeURIComponent(query) + '" target="_blank" rel="noopener">Pokaż na mapie ↗</a>'
  const fact = (label: string, value: string, wide = false) => '<div class="ob-fact' + (wide ? ' ob-fact-wide' : '') + '"><dt>' + label + '</dt><dd>' + value + '</dd></div>'
  const facts = [
    date ? fact('Data pogrzebu', '<strong>' + esc(date) + '</strong>') : '',
    c.time ? fact('Godzina', '<strong>' + esc(c.time.slice(0,5)) + '</strong>') : '',
    c.start_location ? fact('Wyprowadzenie', esc(c.start_location), true) : '',
    place ? fact('Miejsce ceremonii', esc(c.location || c.location_address) + (c.location && c.location_address ? '<span>' + esc(c.location_address) + '</span>' : '') + map(place), true) : '',
    (b.cemetery || b.cemetery_address) ? fact('Cmentarz', esc(b.cemetery || b.cemetery_address) + (b.cemetery && b.cemetery_address ? '<span>' + esc(b.cemetery_address) + '</span>' : '') + map(cemetery), true) : '',
  ].filter(Boolean).join('')
  return STYLE + '<div class="ob">' +
    '<nav class="ob-crumbs" aria-label="Nawigacja nekrologu"><a href="' + BASE_PATH + '">← Wszystkie nekrologi</a></nav>' +
    '<article class="ob-card" aria-labelledby="ob-name">' +
    (o.presentation.symbol === 'cross' ? '<div class="ob-cross" aria-hidden="true">✝</div>' : '<div class="ob-ornament" aria-hidden="true"></div>') +
    (o.texts.intro ? '<p class="ob-intro">' + esc(o.texts.intro) + '</p>' : '') +
    '<h1 class="ob-name" id="ob-name">' + esc(o.person.display_name) + '</h1>' +
    (o.person.maiden_name ? '<p class="ob-maiden">z domu ' + esc(o.person.maiden_name) + '</p>' : '') +
    (deathLine(o) ? '<p class="ob-death">' + esc(deathLine(o)) + '</p>' : '') +
    (o.texts.body ? '<div class="ob-body">' + paragraphs(o.texts.body) + '</div>' : '') +
    '<section class="ob-cer" aria-labelledby="ob-cer-title"><h2 id="ob-cer-title">Informacje o pogrzebie</h2>' +
    (facts ? '<dl class="ob-facts">' + facts + '</dl>' : '<p class="ob-note">Nie podano jeszcze szczegółów uroczystości.</p>') +
    (c.extra ? '<p class="ob-extra">' + esc(c.extra) + '</p>' : '') + '</section>' +
    (o.texts.family_message ? '<p class="ob-family">' + esc(o.texts.family_message) + '</p>' : '') +
    (o.texts.closing ? '<p class="ob-closing">' + esc(o.texts.closing) + '</p>' : '') +
    '</article><div class="ob-actions"><button type="button" class="ob-btn ob-btn-primary" data-share>Udostępnij nekrolog</button><button type="button" class="ob-btn" onclick="window.print()">Drukuj</button></div>' +
    (o.business.name ? '<p class="ob-attr">Nekrolog opublikował ' + esc(o.business.name) + (o.business.phone ? ', tel. <a href="tel:' + esc(o.business.phone.replace(/[^+\d]/g, '')) + '">' + esc(o.business.phone) + '</a>' : '') + '. Pod tym numerem rodzina może poprosić o zmianę lub usunięcie nekrologu.</p>' : '') +
    '</div>'
}

/** <head> additions for a detail page. */
export function detailHead(o: PublicObituary): { title: string; description: string; canonical: string; robots: string; extra: string } {
  const c = o.ceremony
  const name = o.person.display_name
  const title = [name, c.date ? `pogrzeb ${shortDate(c.date)}` : null, o.burial.cemetery].filter(Boolean).join(' – ')
  const description = [
    `${name}${o.person.died_verb && o.person.death_date ? ` ${o.person.died_verb} ${plDate(o.person.death_date)}` : ''}${o.person.age_text ? ` ${o.person.age_text}` : ''}.`,
    c.date ? `Pogrzeb ${plDate(c.date)}${c.time ? ` o godz. ${c.time}` : ''}${c.location ? `, ${c.location}` : ''}.` : null,
    o.burial.cemetery ? `Cmentarz: ${o.burial.cemetery}.` : null,
  ].filter(Boolean).join(' ')
  const canonical = `${SITE}${pathFor(o.slug)}`
  const robots = o.robots.index ? 'index, follow' : 'noindex, follow'
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebPage', '@id': canonical, url: canonical, name: title, inLanguage: 'pl-PL', datePublished: o.published_at, dateModified: o.updated_at },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Strona główna', item: `${SITE}/` },
          { '@type': 'ListItem', position: 2, name: 'Nekrologi Łódź', item: `${SITE}${BASE_PATH}` },
          { '@type': 'ListItem', position: 3, name, item: canonical },
        ],
      },
    ],
  }
  const extra = [
    `<meta property="og:type" content="article">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(canonical)}">`,
    // JSON in a script: "<" is escaped so no value can close the tag.
    `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
  ].join('')
  return { title: `${title} | Nekrolog Łódź`, description, canonical, robots, extra }
}

/** The withdrawn page (410): no personal data. */
export function renderGone(): string {
  return `${STYLE}<div class="ob"><article class="ob-card"><h1 class="ob-name">Ten nekrolog został wycofany</h1>
<p class="ob-note">Na prośbę rodziny lub zakładu pogrzebowego nekrolog nie jest już dostępny.</p>
<div class="ob-actions"><a class="ob-btn" href="${BASE_PATH}">Wszystkie nekrologi</a></div></article></div>`
}

/** Temporarily unavailable (503): never a 404 or an empty list as if nothing existed. */
export function renderUnavailable(): string {
  return `${STYLE}<div class="ob"><article class="ob-card"><h1 class="ob-name">Nekrolog chwilowo niedostępny</h1>
<p class="ob-note">Spróbuj ponownie za kilka minut lub zadzwoń: <a href="tel:+48602274661">+48 602 274 661</a>.</p></article></div>`
}

function itemHtml(i: ListItem): string {
  const date = plDayDate(i.ceremony.date)
  const death = [i.died_verb, i.death_date ? plDate(i.death_date) : null, i.age != null ? 'w wieku ' + i.age + (i.age === 1 ? ' roku' : ' lat') : null].filter(Boolean).join(' ')
  const place = [i.ceremony.location, i.cemetery].filter(Boolean).filter((v, idx, all) => all.indexOf(v) === idx).join(' · ')
  return '<li class="ob-item"><a href="' + pathFor(i.slug) + '"><div class="ob-item-person"><span class="ob-item-name">' + esc(i.name) + '</span>' +
    (death ? '<span class="ob-item-meta">' + esc(death) + '</span>' : '') +
    '</div><div class="ob-item-event"><span class="ob-item-label">Pogrzeb</span><span class="ob-item-date">' + esc(date || 'Termin niepodany') + (i.ceremony.time ? ' · ' + esc(i.ceremony.time.slice(0,5)) : '') + '</span>' +
    (place ? '<span class="ob-item-meta">' + esc(place) + '</span>' : '') +
    '</div><span class="ob-item-arrow" aria-hidden="true">›</span></a></li>'
}

/** Hub section: search, upcoming funerals, latest obituaries (or search results). */
export function renderHub(p: { q: string | null; upcoming: ListItem[]; latest: ListItem[]; results: ListItem[] | null; unavailable: boolean }): string {
  const list = (items: ListItem[], empty: string) => items.length ? '<ul class="ob-list">' + items.map(itemHtml).join('') + '</ul>' : '<p class="ob-empty">' + empty + '</p>'
  const section = (id: string, title: string, items: ListItem[], empty: string) => '<section class="ob-section" aria-labelledby="' + id + '"><div class="ob-section-head"><h2 id="' + id + '">' + title + '</h2>' + (items.length ? '<span class="ob-count">' + items.length + '</span>' : '') + '</div>' + list(items, empty) + '</section>'
  const search = '<form class="ob-search" method="get" action="' + BASE_PATH + '" role="search"><label class="sr-only" for="ob-q">Szukaj nekrologu po imieniu lub nazwisku</label><input id="ob-q" name="q" type="search" minlength="2" maxlength="60" placeholder="Wpisz imię lub nazwisko…" value="' + esc(p.q ?? '') + '"><button class="ob-btn ob-btn-primary" type="submit">Szukaj</button></form>'
  if (p.unavailable) return STYLE + '<div class="ob-hub">' + search + '<section class="ob-section"><p class="ob-empty">Lista nekrologów jest chwilowo niedostępna. Spróbuj za kilka minut lub zadzwoń: <a href="tel:+48602274661">+48 602 274 661</a>.</p></section></div>'
  if (p.results) return STYLE + '<div class="ob-hub">' + search + section('ob-results', 'Wyniki wyszukiwania', p.results, 'Nie znaleziono nekrologu o takim imieniu lub nazwisku.') + '<a class="ob-back" href="' + BASE_PATH + '">← Wszystkie nekrologi</a></div>'
  const upcomingIds = new Set(p.upcoming.map(i => i.id))
  const latest = p.latest.filter(i => !upcomingIds.has(i.id))
  const latestEmpty = p.latest.length ? 'Najnowsze ogłoszenia znajdują się w sekcji powyżej.' : 'Nie ma jeszcze opublikowanych nekrologów.'
  return STYLE + '<div class="ob-hub">' + search + section('ob-upcoming', 'Najbliższe pogrzeby', p.upcoming, 'Nie ma zaplanowanych pogrzebów z opublikowanym nekrologiem.') + section('ob-latest', 'Ostatnio opublikowane nekrologi', latest, latestEmpty) + '</div>'
}

/** Puts the rendered parts into a static page built by Next (the shell). String-based so it is testable. */
export function injectPage(shell: string, p: { slot: string; html: string; head?: { title: string; description: string; canonical: string; robots: string; extra: string } }): string {
  const marker = new RegExp(`(<div[^>]*data-obituary-slot="${p.slot}"[^>]*>)(</div>)`)
  let out = shell.replace(marker, (_m, open: string, close: string) => `${open}${p.html}${close}`)
  if (p.head) {
    const h = p.head
    out = out
      // Function replacers: a "$&" in the content must not be read as a replacement pattern.
      .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(h.title)}</title>`)
      .replace(/<meta name="description"[^>]*>/g, '')
      .replace(/<meta name="robots"[^>]*>/g, '')
      .replace(/<link rel="canonical"[^>]*>/g, '')
      .replace(/<meta property="og:(type|title|description|url)"[^>]*>/g, '')
      .replace(
        '</head>',
        () => `<meta name="description" content="${esc(h.description)}"><meta name="robots" content="${esc(h.robots)}"><link rel="canonical" href="${esc(h.canonical)}">${h.extra}</head>`,
      )
  }
  return out
}

/** Pass the same escaped HTML to React that was inserted into the static shell.
 * The inline bootstrap runs before the Next hydration scripts. JSON values cannot
 * terminate its script element, even if an obituary contains arbitrary text.
 */
export function seedDetail(page: string, seed: { path: string; html: string; title: string; description: string; canonical: string; robots: string }): string {
  const json = JSON.stringify(seed).replace(/</g, '\\u003c')
  return page.replace(/<head(?:\s[^>]*)?>/i, (head) => head + '<script>window.__NEKROLOG_DETAIL__=' + json + ';</script>')
}

export function renderMissing(): string {
  return `${STYLE}<div class="ob"><article class="ob-card"><h1 class="ob-name">Nie znaleziono nekrologu</h1><p class="ob-note">Ten nekrolog nie jest dostępny.</p><div class="ob-actions"><a class="ob-btn" href="${BASE_PATH}">Wszystkie nekrologi</a></div></article></div>`
}
