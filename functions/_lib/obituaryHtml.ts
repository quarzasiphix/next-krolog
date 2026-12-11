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
.ob{max-width:44rem;margin:0 auto;padding:2rem 1rem 3rem;color:hsl(var(--foreground,222 47% 11%))}
.ob a{color:inherit}
.ob-crumbs{font-size:.875rem;margin-bottom:1.5rem;opacity:.75}
.ob-card{border:1px solid hsl(var(--border,214 32% 91%));border-radius:.75rem;padding:2rem 1.25rem;text-align:center;background:hsl(var(--card,0 0% 100%))}
.ob-cross{font-size:1.5rem;line-height:1;margin-bottom:.75rem}
.ob-intro{font-size:.95rem;opacity:.8;margin-bottom:.5rem}
.ob-name{font-size:1.875rem;font-weight:700;letter-spacing:.02em;margin:.25rem 0;font-family:Georgia,'Times New Roman',serif}
.ob-maiden{opacity:.8;margin-bottom:.25rem}
.ob-death{margin:.75rem 0}
.ob-body{margin:1rem auto;max-width:34rem}
.ob-body p{margin:.5rem 0}
.ob-cer{margin:1.25rem auto 0;padding-top:1.25rem;border-top:1px solid hsl(var(--border,214 32% 91%));max-width:34rem}
.ob-cer dt{font-weight:600;margin-top:.75rem}
.ob-cer dd{margin:0}
.ob-family{font-style:italic;margin-top:1.25rem}
.ob-closing{font-size:.875rem;opacity:.8;margin-top:.5rem}
.ob-actions{display:flex;flex-wrap:wrap;gap:.5rem;justify-content:center;margin-top:1.5rem}
.ob-btn{display:inline-flex;align-items:center;min-height:44px;padding:.5rem 1rem;border:1px solid hsl(var(--border,214 32% 91%));border-radius:.5rem;text-decoration:none;font-size:.95rem;background:transparent;cursor:pointer;color:inherit;font:inherit}
.ob-attr{font-size:.875rem;opacity:.8;margin-top:1.5rem;text-align:center}
.ob-list{list-style:none;padding:0;margin:0;display:grid;gap:.5rem}
.ob-item a{display:block;border:1px solid hsl(var(--border,214 32% 91%));border-radius:.5rem;padding:.75rem 1rem;text-decoration:none;background:hsl(var(--card,0 0% 100%))}
.ob-item a:hover,.ob-item a:focus-visible{border-color:hsl(var(--primary,222 47% 11%))}
.ob-item-name{font-weight:600}
.ob-item-meta{font-size:.875rem;opacity:.8}
.ob-hub{max-width:72rem;margin:0 auto;padding:1.5rem 1rem}
.ob-hub h2{font-size:1.5rem;font-weight:700;margin:1.5rem 0 .75rem}
.ob-search{display:flex;flex-wrap:wrap;gap:.5rem;margin:.75rem 0 1rem}
.ob-search input{flex:1 1 14rem;min-height:44px;padding:.5rem .75rem;border:1px solid hsl(var(--border,214 32% 91%));border-radius:.5rem;font:inherit;background:transparent;color:inherit}
.ob-note{font-size:.95rem;opacity:.8}
@media print{header,footer,nav,.ob-actions,.ob-crumbs{display:none!important}.ob-card{border:0}}
</style>`

const deathLine = (o: PublicObituary) =>
  [o.person.died_verb, o.person.death_date ? plDate(o.person.death_date) : null, o.person.age_text].filter(Boolean).join(' ')

/** One obituary: article HTML for the detail page. */
export function renderDetail(o: PublicObituary): string {
  const c = o.ceremony
  const b = o.burial
  const place = [c.location, c.location_address].filter(Boolean).join(', ')
  const cemetery = [b.cemetery, b.cemetery_address].filter(Boolean).join(', ')
  const when = c.date ? `${plDayDate(c.date)}${c.time ? `, godz. ${esc(c.time)}` : ''}` : ''
  const mapQuery = cemetery || place
  return `${STYLE}<div class="ob">
<nav class="ob-crumbs" aria-label="Okruszki"><a href="/">Strona główna</a> › <a href="${BASE_PATH}">Nekrologi Łódź</a> › <span aria-current="page">${esc(o.person.display_name)}</span></nav>
<article class="ob-card" aria-labelledby="ob-name">
${o.presentation.symbol === 'cross' ? '<div class="ob-cross" aria-hidden="true">✝</div>' : ''}
${o.texts.intro ? `<p class="ob-intro">${esc(o.texts.intro)}</p>` : ''}
<h1 class="ob-name" id="ob-name">${esc(o.person.display_name)}</h1>
${o.person.maiden_name ? `<p class="ob-maiden">z domu ${esc(o.person.maiden_name)}</p>` : ''}
${deathLine(o) ? `<p class="ob-death">${esc(deathLine(o))}</p>` : ''}
${o.texts.body ? `<div class="ob-body">${paragraphs(o.texts.body)}</div>` : ''}
${when || place || cemetery ? `<dl class="ob-cer">
${when ? `<dt>Pogrzeb</dt><dd>${when}</dd>` : ''}
${c.start_location ? `<dt>Wyprowadzenie</dt><dd>${esc(c.start_location)}</dd>` : ''}
${place ? `<dt>Ceremonia</dt><dd>${esc(place)}</dd>` : ''}
${cemetery ? `<dt>Cmentarz</dt><dd>${esc(cemetery)}</dd>` : ''}
${c.extra ? `<dd>${esc(c.extra)}</dd>` : ''}
</dl>` : ''}
${o.texts.family_message ? `<p class="ob-family">${esc(o.texts.family_message)}</p>` : ''}
${o.texts.closing ? `<p class="ob-closing">${esc(o.texts.closing)}</p>` : ''}
<div class="ob-actions">
${mapQuery ? `<a class="ob-btn" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(mapQuery)}" target="_blank" rel="noopener">Pokaż na mapie</a>` : ''}
<button type="button" class="ob-btn" onclick="window.print()">Drukuj</button>
<button type="button" class="ob-btn" data-share>Udostępnij</button>
</div>
</article>
${o.business.name ? `<p class="ob-attr">Nekrolog opublikował ${esc(o.business.name)}${o.business.phone ? `, tel. <a href="tel:${esc(o.business.phone.replace(/[^+\d]/g, ''))}">${esc(o.business.phone)}</a>` : ''}. Pod tym numerem rodzina może poprosić o zmianę lub usunięcie nekrologu.</p>` : ''}
</div>
`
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
  const meta = [
    i.ceremony.date ? `pogrzeb ${plDayDate(i.ceremony.date)}${i.ceremony.time ? `, godz. ${esc(i.ceremony.time)}` : ''}` : null,
    i.cemetery ? esc(i.cemetery) : null,
  ].filter(Boolean).join(' · ')
  const death = [i.died_verb, i.death_date ? plDate(i.death_date) : null, i.age != null ? `w wieku ${i.age === 1 ? '1 roku' : `${i.age} lat`}` : null].filter(Boolean).join(' ')
  return `<li class="ob-item"><a href="${pathFor(i.slug)}"><span class="ob-item-name">${esc(i.name)}</span>${death ? `<span class="ob-item-meta"> · ${esc(death)}</span>` : ''}${meta ? `<br><span class="ob-item-meta">${meta}</span>` : ''}</a></li>`
}

/** Hub section: search, upcoming funerals, latest obituaries (or search results). */
export function renderHub(p: { q: string | null; upcoming: ListItem[]; latest: ListItem[]; results: ListItem[] | null; unavailable: boolean }): string {
  const list = (items: ListItem[], empty: string) => (items.length ? `<ul class="ob-list">${items.map(itemHtml).join('')}</ul>` : `<p class="ob-note">${empty}</p>`)
  const search = `<form class="ob-search" method="get" action="${BASE_PATH}" role="search"><label class="sr-only" for="ob-q">Szukaj nekrologu po nazwisku</label><input id="ob-q" name="q" type="search" minlength="2" maxlength="60" placeholder="Szukaj po imieniu lub nazwisku" value="${esc(p.q ?? '')}"><button class="ob-btn" type="submit">Szukaj</button></form>`
  if (p.unavailable) {
    return `${STYLE}<section class="ob-hub" aria-labelledby="ob-hub-title"><h2 id="ob-hub-title">Nekrologi</h2><p class="ob-note">Lista nekrologów jest chwilowo niedostępna. Spróbuj za kilka minut lub zadzwoń: <a href="tel:+48602274661">+48 602 274 661</a>.</p></section>`
  }
  if (p.results) {
    return `${STYLE}<section class="ob-hub" aria-labelledby="ob-hub-title"><h2 id="ob-hub-title">Wyniki wyszukiwania</h2>${search}${list(p.results, 'Nie znaleziono nekrologu o takim imieniu lub nazwisku.')}<p class="ob-note"><a href="${BASE_PATH}">Wszystkie nekrologi</a></p></section>`
  }
  return `${STYLE}<section class="ob-hub" aria-labelledby="ob-hub-title"><h2 id="ob-hub-title">Najbliższe pogrzeby</h2>${search}${list(p.upcoming, 'Nie ma zaplanowanych pogrzebów z opublikowanym nekrologiem.')}<h2>Ostatnio opublikowane nekrologi</h2>${list(p.latest, 'Nie ma jeszcze opublikowanych nekrologów.')}</section>`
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
