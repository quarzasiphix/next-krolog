// Homepage obituary sections ("Nadchodzące pogrzeby", "Najnowsze nekrologi"), rendered by functions/index.ts into
// the `home` slot of the static homepage. Published data from the KsięgaI public API only; nothing is invented:
// a missing time says so, a missing portrait shows initials. Scoped CSS (`hm-`): Tailwind does not see this file.
import { esc } from './obituaryHtml'
import { ceremonyFinished, dayInPoland, STATUS_LABEL, type ListView } from './obituaryModel'

const SITE = 'https://nekrolog-lodz.com'
const HUB = '/nekrologi-lodz'
export const HOME_UPCOMING_LIMIT = 8
export const HOME_LATEST_LIMIT = 6

const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia']
const WEEKDAYS = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota']

/** "Dzisiaj", "Jutro", "Niedziela, 13 grudnia" (year only when it is not this year). */
export function homeDayLabel(iso: string, today: string): string {
  if (iso === today) return 'Dzisiaj'
  if (iso === dayInPoland(1, new Date(`${today}T12:00:00Z`))) return 'Jutro'
  const [y, m, d] = iso.split('-').map(Number)
  const wd = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
  return `${wd}, ${d} ${MONTHS[m - 1]}${String(y) === today.slice(0, 4) ? '' : ` ${y}`}`
}

/** Full date under "Dzisiaj" / "Jutro", so the heading is never ambiguous. */
function dayDetail(iso: string, today: string): string {
  const label = homeDayLabel(iso, today)
  if (label !== 'Dzisiaj' && label !== 'Jutro') return ''
  const [y, m, d] = iso.split('-').map(Number)
  return `${WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()].toLowerCase()}, ${d} ${MONTHS[m - 1]}`
}

/** Upcoming ceremonies: not finished, dated, chronological (date, then time; no time last within the day). */
export function upcomingForHome(items: ListView[], now: { date: string; minutes: number }): ListView[] {
  return items
    .filter((i) => i.funeralDate && !ceremonyFinished(i, now))
    .sort((a, b) => `${a.funeralDate} ${a.funeralTime ?? '99:99'}`.localeCompare(`${b.funeralDate} ${b.funeralTime ?? '99:99'}`))
}

const HOME_STYLE = `<style>
.hm{--hm-fg:#f2efe8;--hm-muted:#c9c5bc;--hm-line:#2f2d29;--hm-surface:#141311;--hm-accent:#dcc58f;color:var(--hm-fg);line-height:1.55;font-size:1.0625rem}
.hm a{color:inherit}
.hm a:focus-visible,.hm input:focus-visible,.hm button:focus-visible{outline:3px solid var(--hm-accent);outline-offset:2px}
.hm-sec{max-width:72rem;margin:0 auto;padding:2.25rem 1.25rem}
.hm-sec+.hm-sec{border-top:1px solid var(--hm-line)}
.hm-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.5rem 1.5rem;margin-bottom:1rem}
.hm h2{font-family:var(--font-playfair),Georgia,serif;font-weight:400;font-size:clamp(1.65rem,4vw,2.1rem);line-height:1.2;margin:0}
.hm .hm-more{display:inline-flex;align-items:center;min-height:44px;color:var(--hm-accent);font-weight:600;text-decoration:none}
.hm-more:hover{text-decoration:underline}
.hm-day{font-family:var(--font-inter),system-ui,sans-serif;font-size:.95rem;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:var(--hm-accent);margin:1.25rem 0 .35rem}
.hm-day span{text-transform:none;letter-spacing:0;font-weight:400;color:var(--hm-muted)}
.hm-list{list-style:none;margin:0;padding:0;border-top:1px solid var(--hm-line)}
.hm-row{display:grid;grid-template-columns:4.75rem minmax(0,1fr) auto;gap:.25rem 1rem;align-items:center;padding:.8rem .25rem;border-bottom:1px solid var(--hm-line);text-decoration:none;min-height:44px}
.hm-row:hover{background:var(--hm-surface)}
.hm-row:hover .hm-name{text-decoration:underline;text-underline-offset:3px}
.hm-time{font-size:1.2rem;font-weight:600;font-variant-numeric:tabular-nums}
.hm-time small{display:block;font-size:.8rem;font-weight:400;color:var(--hm-muted);line-height:1.2}
.hm-name{display:block;font-family:var(--font-playfair),Georgia,serif;font-size:1.25rem;line-height:1.3;overflow-wrap:anywhere}
.hm-meta{display:block;color:var(--hm-muted);font-size:.98rem}
.hm-badge{display:inline-block;margin-left:.5rem;padding:0 .45rem;border:1px solid #b9893a;border-radius:4px;color:#f0d9a8;font-size:.85rem;vertical-align:middle}
.hm-arrow{color:var(--hm-muted);font-size:1.5rem}
.hm-empty{color:var(--hm-muted);border:1px solid var(--hm-line);border-radius:6px;padding:1rem 1.1rem;margin:0}
.hm-search{display:flex;flex-wrap:wrap;gap:.5rem;margin:0 0 1.25rem;max-width:40rem}
.hm-search label{flex-basis:100%;font-size:.95rem;color:var(--hm-muted)}
.hm-search input{flex:1 1 14rem;min-height:48px;border:1px solid #4a4741;background:#000;color:var(--hm-fg);border-radius:6px;padding:0 .9rem;font-size:1.0625rem}
.hm-search button{min-height:48px;padding:0 1.25rem;border:0;border-radius:6px;background:var(--hm-accent);color:#000;font-weight:600;font-size:1rem;cursor:pointer}
.hm-cards{list-style:none;margin:0;padding:0;display:grid;gap:.75rem;grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr))}
.hm-card{display:flex;gap:.9rem;align-items:center;padding:.75rem;border:1px solid var(--hm-line);border-radius:6px;text-decoration:none;min-height:44px}
.hm-card:hover{border-color:#6b5a33;background:var(--hm-surface)}
.hm-card:hover .hm-name{text-decoration:underline;text-underline-offset:3px}
.hm-thumb{width:4rem;height:4rem;flex:none;border-radius:4px;object-fit:cover;background:#26241f}
.hm-ph{display:flex;align-items:center;justify-content:center;color:var(--hm-accent);font-family:var(--font-playfair),Georgia,serif;font-size:1.3rem;border:1px solid #3b372f}
.hm .hm-all{display:inline-flex;align-items:center;justify-content:center;min-height:48px;margin-top:1.25rem;padding:0 1.25rem;border:1px solid var(--hm-accent);border-radius:6px;color:var(--hm-accent);font-weight:600;text-decoration:none}
.hm-all:hover{background:rgba(220,197,143,.1)}
@media (max-width:30rem){.hm-row{grid-template-columns:3.9rem minmax(0,1fr)}.hm-arrow{display:none}.hm-time{font-size:1.05rem}}
</style>`

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

function upcomingRow(i: ListView): string {
  const where = [i.ceremonyPlace, i.cemeteryName].filter(Boolean).join(' · ')
  const badge = i.status !== 'scheduled' ? `<span class="hm-badge">${esc(STATUS_LABEL[i.status])}</span>` : ''
  return `<li><a class="hm-row" href="${i.path}" data-ob-track="home_upcoming">` +
    `<span class="hm-time">${i.funeralTime ? `<time datetime="${esc(`${i.funeralDate}T${i.funeralTime}`)}">${esc(i.funeralTime)}</time>` : '<small>godzina<br>nie podana</small>'}</span>` +
    `<span><span class="hm-name">${esc(i.name)}${badge}</span>` +
    (i.deathLine ? `<span class="hm-meta">${esc(i.deathLine)}</span>` : '') +
    (where ? `<span class="hm-meta">${esc(where)}</span>` : '') +
    `</span><span class="hm-arrow" aria-hidden="true">›</span></a></li>`
}

function latestCard(i: ListView): string {
  const thumb = i.photo
    ? `<img class="hm-thumb" src="${esc(i.photo)}" alt="" width="64" height="64" loading="lazy" decoding="async">`
    : `<span class="hm-thumb hm-ph" aria-hidden="true">${esc(initials(i.name))}</span>`
  return `<li><a class="hm-card" href="${i.path}" data-ob-track="home_latest">${thumb}<span><span class="hm-name">${esc(i.name)}</span>` +
    (i.deathLine ? `<span class="hm-meta">${esc(i.deathLine)}</span>` : '') + `</span></a></li>`
}

export interface HomeData {
  today: string
  /** Already filtered and sorted with upcomingForHome. */
  upcoming: ListView[]
  latest: ListView[]
  unavailable: boolean
}

const UNAVAILABLE = '<p class="hm-empty" role="status">Lista jest chwilowo niedostępna. Spróbuj ponownie za kilka minut lub zadzwoń: <a href="tel:+48602274661">+48 602 274 661</a>.</p>'

export function renderHome(d: HomeData): string {
  const shown = d.upcoming.slice(0, HOME_UPCOMING_LIMIT)
  const groups = new Map<string, ListView[]>()
  for (const i of shown) groups.set(i.funeralDate as string, [...(groups.get(i.funeralDate as string) ?? []), i])
  const upcomingBody = d.unavailable
    ? UNAVAILABLE
    : shown.length
      ? [...groups].map(([day, rows]) => {
          const detail = dayDetail(day, d.today)
          return `<h3 class="hm-day">${esc(homeDayLabel(day, d.today))}${detail ? ` <span>· ${esc(detail)}</span>` : ''}</h3><ul class="hm-list">${rows.map(upcomingRow).join('')}</ul>`
        }).join('')
      : `<p class="hm-empty">Nie ma zaplanowanych pogrzebów z opublikowanym nekrologiem. <a href="${HUB}">Zobacz nekrologi</a>.</p>`
  const more = d.upcoming.length > shown.length ? `Wszystkie nadchodzące pogrzeby (${d.upcoming.length}) ›` : 'Kalendarz pogrzebów ›'

  const latest = d.latest.slice(0, HOME_LATEST_LIMIT)
  const latestBody = d.unavailable
    ? UNAVAILABLE
    : latest.length
      ? `<ul class="hm-cards">${latest.map(latestCard).join('')}</ul>`
      : '<p class="hm-empty">Nie ma jeszcze opublikowanych nekrologów.</p>'

  const listed = [...shown, ...latest.filter((i) => !shown.some((s) => s.slug === i.slug))]
  const ld = listed.length && !d.unavailable
    ? `<script type="application/ld+json">${JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        '@id': `${SITE}/#nekrologi`,
        name: 'Nadchodzące pogrzeby i najnowsze nekrologi – Łódź',
        numberOfItems: listed.length,
        itemListElement: listed.map((i, n) => ({ '@type': 'ListItem', position: n + 1, url: `${SITE}${i.path}`, name: i.name })),
      }).replace(/</g, '\\u003c')}</script>`
    : ''

  return `${HOME_STYLE}<div class="hm" data-ob-page="home">` +
    `<section class="hm-sec" id="nadchodzace-pogrzeby" aria-labelledby="hm-up"><div class="hm-head"><h2 id="hm-up">Nadchodzące pogrzeby</h2><a class="hm-more" href="${HUB}#ob-upcoming">${more}</a></div>${upcomingBody}</section>` +
    `<section class="hm-sec" id="najnowsze-nekrologi" aria-labelledby="hm-latest"><div class="hm-head"><h2 id="hm-latest">Najnowsze nekrologi</h2></div>` +
    `<form class="hm-search" method="get" action="${HUB}" role="search" aria-label="Szukaj nekrologu"><label for="hm-q">Imię lub nazwisko zmarłego (polskie znaki nie są wymagane)</label>` +
    `<input id="hm-q" name="q" type="search" minlength="2" maxlength="60" required autocomplete="off" placeholder="np. Kowalski"><button type="submit">Szukaj</button></form>` +
    latestBody + `<a class="hm-all" href="${HUB}">Zobacz wszystkie nekrologi</a></section>` +
    ld + `</div>`
}
