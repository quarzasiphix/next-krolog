// Obituary HTML for the Pages Functions (docs/KSIEGAI-OBITUARIES.md). Pure string templates, no runtime APIs,
// tested in tests/functions/. Every value from the API is escaped. The markup carries its own small stylesheet
// (.ob-*) because Tailwind only ships classes it found in the Next source.
// The API (KsięgaI obituary@1) never returns family contacts, addresses of relatives, PESEL or notes.
import {
  BASE_PATH, SITE, STATUS_LABEL, dayInPoland, plDate, plDayDate, shortDate,
  type ListView, type ObituaryView, type Stage,
} from './obituaryModel'
import { ldScript, listJsonLd, obituaryJsonLd } from './obituaryData'
import { cemeteryOptions } from './cemeteryMatch'

export { BASE_PATH, SITE, pathFor, plDate, plDayDate, shortDate } from './obituaryModel'
export type { ListItem, PublicObituary } from './obituaryModel'

export function esc(v: unknown): string {
  return String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

const PHONE = '+48 602 274 661'
const PHONE_HREF = 'tel:+48602274661'

const paragraphs = (text: string | null) =>
  (text ?? '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${esc(p).replace(/\n/g, '<br>')}</p>`)
    .join('')

// Calm, high-contrast, no shadows. Body text ≥ 17px; muted text keeps ≥ 7:1 on the page background.
export const STYLE = `<style>
.ob,.ob-hub{--ob-fg:#f2efe8;--ob-muted:#c9c5bc;--ob-line:#2f2d29;--ob-surface:#171614;--ob-accent:#dcc58f;color:var(--ob-fg);line-height:1.6;font-size:1.0625rem}
.ob{max-width:46rem;margin:0 auto;padding:1.5rem 1.25rem 3.5rem}
.ob-hub{max-width:60rem;margin:0 auto;padding:0 1.25rem 3rem}
.ob a,.ob-hub a{color:inherit}
.ob a:focus-visible,.ob-hub a:focus-visible,.ob button:focus-visible,.ob-hub button:focus-visible,.ob-hub input:focus-visible,.ob-hub select:focus-visible{outline:3px solid var(--ob-accent);outline-offset:2px}
.ob-back{display:inline-flex;align-items:center;min-height:44px;color:var(--ob-muted);text-decoration:underline;text-underline-offset:3px;font-size:.95rem}
.ob-head{display:flex;gap:1.25rem;align-items:center;margin:1rem 0 1.5rem}
.ob-photo{width:7.5rem;height:7.5rem;flex:none;border-radius:6px;object-fit:cover;background:var(--ob-surface)}
.ob-cross{color:var(--ob-muted);font-size:1.1rem;margin:0 0 .25rem}
.ob-name{font-family:var(--font-playfair),Georgia,'Times New Roman',serif;font-weight:400;font-size:clamp(2rem,6vw,2.9rem);line-height:1.15;margin:0;overflow-wrap:anywhere}
.ob-maiden,.ob-death{color:var(--ob-muted);margin:.35rem 0 0}
.ob h2{font-size:1.35rem;font-weight:600;margin:2.25rem 0 .9rem}
.ob-status{border:1px solid #b9893a;background:#221b10;border-radius:6px;padding:.85rem 1rem;margin:1rem 0}
.ob-status strong{display:block}
.ob-status-cancelled{border-color:#b45a4a;background:#24130f}
.ob-text{background:#f4f0e7;color:#23201c;border-radius:6px;padding:clamp(1.25rem,4vw,2.25rem);text-align:center;font-family:Georgia,'Times New Roman',serif;font-size:1.1rem}
.ob-text p{margin:.6rem 0;overflow-wrap:anywhere}
.ob-text .ob-intro,.ob-text .ob-closing{color:#4a443b;white-space:pre-line}
.ob-text .ob-family{font-style:italic;white-space:pre-line;margin-top:1.25rem}
.ob-stages{list-style:none;margin:0;padding:0;border:1px solid var(--ob-line);border-radius:6px}
.ob-stage{padding:1rem 1.1rem;border-top:1px solid var(--ob-line)}
.ob-stage:first-child{border-top:0}
.ob-stage h3{font-size:.8rem;letter-spacing:.06em;text-transform:uppercase;color:var(--ob-accent);font-weight:600;margin:0 0 .3rem}
.ob-when{font-size:1.2rem;font-weight:600;margin:0}
.ob-where{margin:.2rem 0 0}
.ob-addr{color:var(--ob-muted);margin:.1rem 0 0;font-size:.97rem}
.ob-stage-links{display:flex;flex-wrap:wrap;gap:.25rem 1.25rem;margin-top:.35rem;font-size:.95rem}
.ob-stage-links a{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:3px}
.ob-stage-cancelled .ob-when{text-decoration:line-through}
.ob-badge{display:inline-block;font-size:.78rem;font-weight:600;border:1px solid #b9893a;color:#f1d39a;border-radius:4px;padding:0 .4rem;margin-left:.4rem;vertical-align:middle}
.ob-mapbox{margin:1rem 0 0;border:1px solid var(--ob-line);border-radius:6px;overflow:hidden}
.ob-mapbox iframe{display:block;width:100%;height:16rem;border:0;background:#e9e5dc}
.ob-mapbox figcaption{padding:.75rem 1rem;display:grid;gap:.15rem}
.ob-mapbox figcaption span{color:var(--ob-muted);font-size:.95rem}
.ob-mapbox .ob-stage-links{color:var(--ob-fg)}
.ob-where a{text-decoration:underline;text-underline-offset:3px}
.ob-extra{margin:.9rem 0 0;white-space:pre-line}
.ob-actions{display:flex;flex-wrap:wrap;gap:.6rem;margin:1.5rem 0 0}
.ob-btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:.5rem 1rem;border:1px solid #4a463e;border-radius:6px;background:var(--ob-surface);color:var(--ob-fg);font:inherit;font-size:1rem;text-decoration:none;cursor:pointer}
.ob-btn:hover{border-color:var(--ob-accent)}
.ob-detail-actions{display:grid;grid-template-columns:repeat(auto-fit,minmax(8rem,1fr));gap:.6rem;margin-top:1.5rem}
.ob-action-card{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.45rem;min-height:84px;padding:.7rem .45rem;border:1px solid #4a463e;border-radius:8px;background:var(--ob-surface);color:var(--ob-fg);font:inherit;font-size:.95rem;font-weight:600;line-height:1.35;text-align:center;text-decoration:none;cursor:pointer}
.ob-action-card:hover{border-color:var(--ob-accent);background:#201e1a}
.ob-action-card svg,.ob-search-summary svg{width:24px;height:24px;color:var(--ob-accent);flex:none}
.ob-kl a{display:block}
.ob-kl a:focus-visible{outline-offset:4px}
.ob-search-toggle{margin:0 0 .75rem}
.ob-search-summary{display:flex;align-items:center;gap:.6rem;min-height:44px;width:fit-content;padding:.45rem .8rem;border:1px solid #4a463e;border-radius:6px;cursor:pointer;list-style:none;font-weight:600}
.ob-search-summary::-webkit-details-marker{display:none}
.ob-search-summary:focus-visible{outline:3px solid var(--ob-accent);outline-offset:2px}
.ob-search-summary .ob-chevron{width:16px;height:16px}
.ob-search-toggle[open] .ob-chevron{transform:rotate(180deg)}
.ob-search-toggle[open] .ob-filters{margin-top:.65rem}
@media(max-width:600px){.ob-detail-actions{grid-template-columns:repeat(2,minmax(0,1fr))}}

.ob-btn-primary{background:var(--ob-accent);border-color:var(--ob-accent);color:#171410!important;font-weight:600}
.ob-kl{margin:0}
.ob-kl img{display:block;width:100%;height:auto;max-width:42rem;border-radius:4px;background:#f4f0e7}
.ob-kl figcaption{color:var(--ob-muted);font-size:.9rem;margin-top:.5rem}
.ob-meta{color:var(--ob-muted);font-size:.95rem;margin-top:2rem;border-top:1px solid var(--ob-line);padding-top:1rem}
.ob-meta p{margin:.35rem 0}
.ob-meta a,.ob-related a{text-decoration:underline;text-underline-offset:3px}
.ob-related{list-style:none;padding:0;margin:.5rem 0 0;display:grid;gap:.15rem}
.ob-related a{display:inline-flex;min-height:44px;align-items:center}
.ob-note{color:var(--ob-muted)}
.ob-filters{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr) minmax(0,1.3fr) auto;gap:.75rem;align-items:end;background:var(--ob-surface);border:1px solid var(--ob-line);border-radius:6px;padding:1rem}
.ob-field{display:grid;gap:.3rem;min-width:0}
.ob-field label{font-size:.9rem;color:var(--ob-muted)}
.ob-field input,.ob-field select{min-height:48px;width:100%;padding:.55rem .75rem;border:1px solid #4a463e;border-radius:6px;background:#0d0d0c;color:var(--ob-fg);font:inherit}
.ob-quick{display:flex;flex-wrap:wrap;gap:.25rem 1.25rem;margin:.9rem 0 0;font-size:.97rem}
.ob-quick a{display:inline-flex;align-items:center;min-height:44px;text-decoration:underline;text-underline-offset:3px}
.ob-section{margin-top:2.25rem}
.ob-section h2{font-size:1.45rem;font-weight:600;margin:0 0 .35rem}
.ob-section>p{margin:0 0 .9rem}
.ob-day{font-size:.95rem;font-weight:600;color:var(--ob-accent);margin:1.1rem 0 .5rem}
.ob-list{list-style:none;margin:0;padding:0;border:1px solid var(--ob-line);border-radius:6px}
.ob-item{border-top:1px solid var(--ob-line)}
.ob-item:first-child{border-top:0}
.ob-item a{display:flex;gap:1rem;align-items:center;padding:.9rem 1rem;text-decoration:none;min-height:44px}
.ob-item a:hover,.ob-item a:focus-visible{background:#1c1b18}
.ob-thumb{width:3.5rem;height:3.5rem;border-radius:4px;object-fit:cover;flex:none}
.ob-item-main{flex:1;min-width:0}
.ob-item-name{display:block;font-family:var(--font-playfair),Georgia,serif;font-size:1.25rem;line-height:1.3;overflow-wrap:anywhere}
.ob-item-meta{display:block;color:var(--ob-muted);font-size:.95rem;overflow-wrap:anywhere}
.ob-item-when{display:block;font-size:.97rem;margin-top:.15rem}
.ob-item-arrow{color:var(--ob-muted);font-size:1.4rem}
.ob-empty{border:1px dashed #4a463e;border-radius:6px;padding:1rem;color:var(--ob-muted)}
.ob-pager{display:flex;justify-content:space-between;gap:1rem;margin-top:1.25rem}
@media(max-width:720px){.ob-filters{grid-template-columns:1fr}.ob-head{flex-direction:column;align-items:flex-start}.ob-item a{padding:.85rem}}
@media print{body{background:#fff!important;color:#000!important}body header:not(.ob-head),footer,nav,.ob-actions,.ob-detail-actions,.ob-back,.ob-related,.ob-stage-links,[data-phone-location="sticky_mobile_bar"],.ob-mapbox iframe,.ob-kl-section{display:none!important}[data-obituary-slot]{background:#fff!important}.ob,.ob-hub{color:#000;--ob-muted:#333;--ob-line:#bbb}.ob-text{background:#fff;border:1px solid #bbb}.ob-stage h3{color:#000}}
</style>`

// ─── Detail ────────────────────────────────────────────────────────────────────────────────────────────────────

const actionIcons = {
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M12 13v5m-2.5-2.5h5"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.7 10.5 6.6-4m-6.6 7 6.6 4"/>',
  print: '<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6zM17 12h1"/>',
  notice: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 8v8m-3-5h6m3-2h4m-4 4h4m-4 3h4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
  chevron: '<path d="m6 9 6 6 6-6"/>',
} as const
const actionIcon = (key: keyof typeof actionIcons, css = '') => '<svg class="' + css + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + actionIcons[key] + '</svg>'

const mapHref = (q: string) => `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(q)}`

function whenHtml(s: Stage): string {
  if (!s.date && !s.time) return ''
  const label = [s.date ? plDayDate(s.date) : null, s.time ? `godz. ${s.time}` : null].filter(Boolean).join(', ')
  return `<p class="ob-when">${s.start ? `<time datetime="${esc(s.start)}">${esc(label)}</time>` : esc(label)}${s.status !== 'scheduled' ? `<span class="ob-badge">${esc(STATUS_LABEL[s.status])}</span>` : ''}</p>`
}

// The OSM export iframe does not expose gesture settings. A sandboxed Leaflet map
// keeps the same tiles and marker but lets touch users scroll past with one finger.
// srcdoc also works when ObituarySlot restores its server HTML on the client.
function cooperativeMapDocument(lat: number, lng: number, approximate: boolean): string {
  const center = JSON.stringify([lat, lng])
  const fullMap = `https://www.openstreetmap.org/?mlat=${lat}&amp;mlon=${lng}#map=${approximate ? 15 : 17}/${lat}/${lng}`
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/leaflet-gesture-handling@1.2.2/dist/leaflet-gesture-handling.min.css">
<style>html,body,#map{height:100%;margin:0}body{background:#e9e5dc;font:16px system-ui,sans-serif}#map{display:grid;place-items:center}#map.leaflet-container{display:block}.map-fallback{color:#222;text-align:center;padding:1rem}</style></head>
<body><div id="map"><a class="map-fallback" href="${fullMap}" target="_blank" rel="noopener">Otwórz mapę w OpenStreetMap</a></div>
<script src="https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js"></script>
<script src="https://cdn.jsdelivr.net/npm/leaflet-gesture-handling@1.2.2/dist/leaflet-gesture-handling.min.js"></script>
<script>
(function(){
  var node=document.getElementById('map');
  var touch=window.matchMedia('(any-pointer: coarse)').matches || navigator.maxTouchPoints>0;
  if(!window.L) return;
  var center=${center};
  var map=L.map(node,{center:center,zoom:${approximate ? 15 : 17},gestureHandling:touch,gestureHandlingOptions:{text:{touch:'Użyj dwóch palców, aby przesunąć mapę',scroll:'Użyj Ctrl i przewijania, aby powiększyć mapę',scrollMac:'Użyj ⌘ i przewijania, aby powiększyć mapę'}}});
  if(touch && !map.gestureHandling){map.remove();return;}
  node.querySelector('.map-fallback').remove();
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors'}).addTo(map);
  L.marker(center).addTo(map);
})();
</script></body></html>`
}

/** Embedded OpenStreetMap tiles, lazy-loaded, with directions and the cemetery page. */
export function mapHtml(s: Stage): string {
  const g = s.geo
  if (!g) return ''
  const dLat = g.approximate ? 0.006 : 0.0022
  const dLng = g.approximate ? 0.01 : 0.0038
  const bbox = [g.lng - dLng, g.lat - dLat, g.lng + dLng, g.lat + dLat].map((n) => n.toFixed(5)).join(',')
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&amp;layer=mapnik&amp;marker=${g.lat.toFixed(5)},${g.lng.toFixed(5)}`
  const destination = g.approximate ? encodeURIComponent([g.name, g.address].filter(Boolean).join(', ')) : `${g.lat},${g.lng}`
  return `<figure class="ob-mapbox"><iframe src="${src}" srcdoc="${esc(cooperativeMapDocument(g.lat, g.lng, g.approximate))}" title="Mapa: ${esc(g.name)}" loading="lazy" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" referrerpolicy="strict-origin-when-cross-origin"></iframe>` +
    `<figcaption><strong>${esc(s.cemetery?.name ?? g.name)}</strong>${g.address ? `<span>${esc(g.address)}</span>` : ''}` +
    (g.approximate ? '<span>Położenie na mapie jest przybliżone.</span>' : '') +
    `<span class="ob-stage-links"><a href="https://www.google.com/maps/dir/?api=1&amp;destination=${destination}" target="_blank" rel="noopener" data-ob-track="directions">Wyznacz trasę</a>` +
    (s.cemetery ? `<a href="${s.cemetery.path}" data-ob-track="cemetery">Strona cmentarza: kancelaria, godziny, dojazd</a>` : '') +
    `</span></figcaption></figure>`
}

function stageHtml(s: Stage, mapped = false): string {
  const place = s.place ?? s.cemetery?.name ?? null
  const address = s.address ?? (s.cemetery && s.place ? s.cemetery.address : null)
  // The stage shown on the embedded map gets its links there (directions, cemetery page), not twice.
  const links = mapped ? '' : [
    s.mapQuery ? `<a href="${mapHref(s.mapQuery)}" target="_blank" rel="noopener" data-ob-track="map">Pokaż na mapie</a>` : '',
    s.cemetery ? `<a href="${s.cemetery.path}" data-ob-track="cemetery">${esc(s.cemetery.name)} – dojazd i kancelaria</a>` : '',
  ].filter(Boolean).join('')
  return `<li class="ob-stage${s.status === 'cancelled' ? ' ob-stage-cancelled' : ''}"><h3>${esc(s.label)}</h3>${whenHtml(s)}` +
    (place ? `<p class="ob-where">${s.cemetery ? `<a href="${s.cemetery.path}" data-ob-track="cemetery">${esc(place)}</a>` : esc(place)}</p>` : '') +
    (address ? `<p class="ob-addr">${esc(address)}</p>` : '') +
    (links ? `<div class="ob-stage-links">${links}</div>` : '') + '</li>'
}

function statusHtml(v: ObituaryView): string {
  if (v.status === 'scheduled') return ''
  const text = v.status === 'cancelled' ? 'Uroczystość została odwołana.' : 'Termin uroczystości został zmieniony.'
  return `<div class="ob-status ob-status-${v.status}" role="status"><strong>${esc(STATUS_LABEL[v.status])}</strong>${esc(v.statusNote ?? text)}</div>`
}

/** One obituary: name, dates, the published text, the ceremony, then practical actions. */
export function renderDetail(v: ObituaryView): string {
  // One map: the burial cemetery, else the first place with a known position.
  const mapped = [...v.stages].reverse().find((s) => s.geo && s.key.startsWith('burial')) ?? v.stages.find((s) => s.geo) ?? null
  const hasText = !!(v.texts.intro || v.texts.body || v.texts.familyMessage || v.texts.closing)
  const calendar = v.stages.some((s) => s.date) && v.status !== 'cancelled'
  const related = [
    v.cemetery ? `<li><a href="${v.cemetery.path}">${esc(v.cemetery.name)}: adres, kancelaria, godziny otwarcia</a></li>` : '',
    `<li><a href="${BASE_PATH}">Nekrologi Łódź – wszystkie ogłoszenia</a></li>`,
    `<li><a href="/formalnosci-pogrzebowe-lodz">Formalności po śmierci bliskiej osoby</a></li>`,
  ].join('')
  return STYLE + `<article class="ob" aria-labelledby="ob-name" data-ob-page="detail">` +
    `<a class="ob-back" href="${BASE_PATH}">← Nekrologi Łódź</a>` +
    `<header class="ob-head">` +
    (v.photo ? `<img class="ob-photo" src="${esc(v.photo.url)}" alt="${esc(v.photo.alt)}" width="120" height="120" decoding="async">` : '') +
    `<div>${v.religious ? '<p class="ob-cross" aria-hidden="true">✝</p>' : ''}<h1 class="ob-name" id="ob-name">${esc(v.name)}</h1>` +
    (v.maidenName ? `<p class="ob-maiden">z domu ${esc(v.maidenName)}</p>` : '') +
    (v.birthDate ? `<p class="ob-death">ur. <time datetime="${esc(v.birthDate)}">${esc(plDate(v.birthDate))}</time></p>` : '') +
    (v.deathLine ? `<p class="ob-death">${v.deathDate ? esc(v.deathLine).replace(esc(plDate(v.deathDate)), `<time datetime="${esc(v.deathDate)}">${esc(plDate(v.deathDate))}</time>`) : esc(v.deathLine)}</p>` : '') +
    `</div></header>` +
    statusHtml(v) +
    (hasText ? `<section aria-labelledby="ob-text-title"><h2 id="ob-text-title" class="sr-only">Treść nekrologu</h2><div class="ob-text">` +
      (v.texts.intro ? `<p class="ob-intro">${esc(v.texts.intro)}</p>` : '') +
      (v.texts.body ? paragraphs(v.texts.body) : '') +
      (v.texts.familyMessage ? `<p class="ob-family">${esc(v.texts.familyMessage)}</p>` : '') +
      (v.texts.closing ? `<p class="ob-closing">${esc(v.texts.closing)}</p>` : '') +
      `</div></section>` : '') +
    `<section aria-labelledby="ob-cer-title"><h2 id="ob-cer-title">Informacje o pogrzebie</h2>` +
    (v.stages.length ? `<ol class="ob-stages">${v.stages.map((s) => stageHtml(s, s === mapped)).join('')}</ol>` : '<p class="ob-note">Rodzina nie podała jeszcze szczegółów uroczystości.</p>') +
    (mapped ? mapHtml(mapped) : '') +
    (v.extra ? `<p class="ob-extra">${esc(v.extra)}</p>` : '') +
    `<div class="ob-detail-actions" aria-label="Działania">` +
    (calendar ? `<a class="ob-action-card" href="${v.path}.ics" download data-ob-track="calendar">${actionIcon('calendar')}<span>Dodaj do kalendarza</span></a>` : '') +
    `<button type="button" class="ob-action-card" data-share data-ob-track="share">${actionIcon('share')}<span>Udostępnij nekrolog</span></button>` +
    (v.klepsydraImage ? `<a class="ob-action-card" href="${v.path}.klepsydra#print" target="_blank" rel="noopener" data-ob-track="print">${actionIcon('print')}<span>Wydrukuj nekrolog</span></a>` :
      v.klepsydraUrl ? `<a class="ob-action-card" href="${esc(v.klepsydraUrl)}" target="_blank" rel="noopener" data-ob-track="print">${actionIcon('print')}<span>Wydrukuj nekrolog</span></a>` :
      `<button type="button" class="ob-action-card" data-print data-ob-track="print">${actionIcon('print')}<span>Wydrukuj nekrolog</span></button>`) +
    (v.klepsydraUrl ? `<a class="ob-action-card" href="${v.klepsydraImage ? v.path + '.klepsydra' : esc(v.klepsydraUrl)}" target="_blank" rel="noopener" data-ob-track="klepsydra">${actionIcon('notice')}<span>Klepsydra</span></a>` : '') +
    `</div></section>` +
    (v.klepsydraImage ? `<section class="ob-kl-section" aria-labelledby="ob-kl-title"><h2 id="ob-kl-title">Klepsydra</h2><figure class="ob-kl">` +
      `<a href="${v.path}.klepsydra" target="_blank" rel="noopener" data-ob-track="klepsydra">` +
      `<img src="${esc(v.klepsydraImage.url)}" alt="Klepsydra: ${esc(v.name)}" loading="lazy" decoding="async"${v.klepsydraImage.width && v.klepsydraImage.height ? ` width="${v.klepsydraImage.width}" height="${v.klepsydraImage.height}"` : ''}></a>` +
      `<figcaption>Klepsydra przygotowana przez zakład pogrzebowy. <a class="ob-back" href="${v.path}.klepsydra" target="_blank" rel="noopener" data-ob-track="klepsydra">Otwórz i wydrukuj klepsydrę</a></figcaption></figure></section>` : '') +
    `<footer class="ob-meta">` +
    (v.organizer ? `<p>Nekrolog opublikował ${esc(v.organizer.name)}${v.organizer.phone ? `, tel. <a href="tel:${esc(v.organizer.phone.replace(/[^+\d]/g, ''))}">${esc(v.organizer.phone)}</a>` : ''}. Pod tym numerem rodzina może poprosić o poprawkę lub usunięcie nekrologu.</p>` : '') +
    (v.publishedAt ? `<p>Opublikowano <time datetime="${esc(v.publishedAt)}">${esc(plDate(v.publishedAt))}</time>${v.corrected && v.updatedAt ? `, zaktualizowano <time datetime="${esc(v.updatedAt)}">${esc(plDate(v.updatedAt))}</time>` : ''}.</p>` : '') +
    `<ul class="ob-related">${related}</ul></footer></article>`
}

/** Standalone notice viewer: no navigation chrome or raw API page. The image is the only printed content. */
export function renderNoticePrint(v: ObituaryView): string {
  const img = v.klepsydraImage
  if (!img) return ''
  const portrait = !!(img.width && img.height && img.height > img.width)
  const orientation = portrait ? 'portrait' : 'landscape'
  const width = portrait ? 210 : 297
  const height = portrait ? 296 : 209
  return `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex, nofollow"><title>Klepsydra – ${esc(v.name)}</title><style>
*{box-sizing:border-box}body{margin:0;background:#171614;color:#f2efe8;font:16px/1.5 system-ui,sans-serif}
main{max-width:1100px;margin:auto;padding:16px}.toolbar{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:16px}
.toolbar a,.toolbar button{font:inherit;color:inherit;padding:10px 16px;border:1px solid #777;border-radius:6px;background:transparent;cursor:pointer;text-decoration:none}.toolbar button{background:#dcc58f;color:#171410;font-weight:600}.toolbar button:disabled{opacity:.5;cursor:default}
img{display:block;width:100%;height:auto;background:white}#error{color:#f2efe8}
@page{size:A4 ${orientation};margin:0}
@media print{html,body{background:white!important;margin:0!important;padding:0!important}main{max-width:none!important;margin:0!important;padding:10mm!important;width:${width}mm;height:${height}mm;display:flex;align-items:center;justify-content:center;break-inside:avoid}.toolbar,#error{display:none!important}img{width:100%;height:100%;max-width:100%;max-height:100%;object-fit:contain;print-color-adjust:exact;-webkit-print-color-adjust:exact}}
</style></head><body><main><div class="toolbar"><a href="${esc(v.path)}">← Wróć do nekrologu</a><button type="button" id="print" disabled>Drukuj klepsydrę</button></div><img id="notice" src="${esc(img.url)}" alt="Klepsydra: ${esc(v.name)}"><p id="error" hidden>Nie udało się wczytać klepsydry. Odśwież stronę.</p></main><script>
const image=document.getElementById('notice'),button=document.getElementById('print'),error=document.getElementById('error');
let autoPrinted=false;
function ready(){
  button.disabled=!image.naturalWidth;error.hidden=!!image.naturalWidth;
  if(image.naturalWidth && location.hash==='#print' && !autoPrinted){
    autoPrinted=true;
    const print=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>window.print()));
    if(image.decode)image.decode().then(print,print);else print();
  }
}
image.addEventListener('load',ready);image.addEventListener('error',ready);if(image.complete)ready();
button.addEventListener('click',()=>{if(image.naturalWidth)window.print()});
</script></body></html>`
}

type Head = { title: string; description: string; canonical: string; robots: string; extra: string }

/** <head> for a detail page: title, description from published facts only, canonical, Open Graph, JSON-LD. */
export function detailHead(v: ObituaryView): Head {
  const title = `${v.name} – nekrolog i informacje o pogrzebie`
  const first = v.stages.find((s) => s.date) ?? v.stages[0]
  const description = [
    v.deathLine ? `${v.name} ${v.deathLine}.` : `Nekrolog: ${v.name}.`,
    v.status !== 'scheduled' ? `${STATUS_LABEL[v.status]}.` : null,
    v.funeralDate ? `Pogrzeb ${plDate(v.funeralDate)}${v.funeralTime ? ` o godz. ${v.funeralTime}` : ''}${first?.place ? `, ${first.place}` : ''}.` : null,
    v.cemetery ? `Cmentarz: ${v.cemetery.name}.` : v.cemeteryName && v.cemeteryName !== first?.place ? `Cmentarz: ${v.cemeteryName}.` : null,
  ].filter(Boolean).join(' ').slice(0, 300)
  const extra = [
    `<meta property="og:type" content="article">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(description)}">`,
    `<meta property="og:url" content="${esc(v.url)}">`,
    `<meta property="og:locale" content="pl_PL">`,
    v.photo ? `<meta property="og:image" content="${esc(v.photo.url)}">` : '',
    v.publishedAt ? `<meta property="article:published_time" content="${esc(v.publishedAt)}">` : '',
    v.updatedAt ? `<meta property="article:modified_time" content="${esc(v.updatedAt)}">` : '',
    `<link rel="alternate" type="text/markdown" href="${esc(v.path)}.md">`,
    `<link rel="alternate" type="application/json" href="${esc(v.path)}.json">`,
    ldScript(obituaryJsonLd(v)),
  ].join('')
  return { title: `${title} | Nekrolog Łódź`, description, canonical: v.url, robots: v.indexable ? 'index, follow' : 'noindex, follow', extra }
}

/** Head for pages without personal data (410, 503, archive, search). */
export const plainHead = (title: string, description: string, canonical: string, robots: string, extra = ''): Head =>
  ({ title: `${title} | Nekrolog Łódź`, description, canonical, robots, extra })

/** The withdrawn page (410): no personal data. */
export function renderGone(): string {
  return `${STYLE}<div class="ob"><h1 class="ob-name">Ten nekrolog został wycofany</h1>
<p class="ob-note">Na prośbę rodziny lub zakładu pogrzebowego nekrolog nie jest już dostępny.</p>
<div class="ob-actions"><a class="ob-btn" href="${BASE_PATH}">Wszystkie nekrologi</a></div></div>`
}

export function renderMissing(): string {
  return `${STYLE}<div class="ob"><h1 class="ob-name">Nie znaleziono nekrologu</h1><p class="ob-note">Ten nekrolog nie jest dostępny. Sprawdź adres lub wyszukaj nazwisko na liście nekrologów.</p><div class="ob-actions"><a class="ob-btn" href="${BASE_PATH}">Wszystkie nekrologi</a></div></div>`
}

/** Temporarily unavailable (503): never a 404 or an empty list as if nothing existed. */
export function renderUnavailable(): string {
  return `${STYLE}<div class="ob"><h1 class="ob-name">Nekrolog chwilowo niedostępny</h1>
<p class="ob-note">Spróbuj ponownie za kilka minut lub zadzwoń: <a href="${PHONE_HREF}">${PHONE}</a>.</p></div>`
}

// ─── Lists ─────────────────────────────────────────────────────────────────────────────────────────────────────

const WEEKDAY_SHORT = ['niedz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt', 'sob.']

function itemWhen(i: ListView): string {
  if (!i.funeralDate) return ''
  const [y, m, d] = i.funeralDate.split('-').map(Number)
  const wd = WEEKDAY_SHORT[new Date(Date.UTC(y, m - 1, d)).getUTCDay()]
  return `Pogrzeb: <time datetime="${esc(i.funeralDate)}">${wd} ${esc(shortDate(i.funeralDate))}</time>${i.funeralTime ? `, godz. ${esc(i.funeralTime)}` : ''}`
}

export function itemHtml(i: ListView): string {
  const when = itemWhen(i)
  const place = i.cemetery?.name ?? i.place
  return `<li class="ob-item"><a href="${i.path}">` +
    (i.photo ? `<img class="ob-thumb" src="${esc(i.photo)}" alt="" width="56" height="56" loading="lazy" decoding="async">` : '') +
    `<span class="ob-item-main"><span class="ob-item-name">${esc(i.name)}</span>` +
    (i.deathLine ? `<span class="ob-item-meta">${esc(i.deathLine)}</span>` : '') +
    (when ? `<span class="ob-item-when">${when}${i.status !== 'scheduled' ? `<span class="ob-badge">${esc(STATUS_LABEL[i.status])}</span>` : ''}</span>` : '') +
    (place ? `<span class="ob-item-meta">${esc(place)}</span>` : '') +
    `</span><span class="ob-item-arrow" aria-hidden="true">›</span></a></li>`
}

const list = (items: ListView[]) => `<ul class="ob-list">${items.map(itemHtml).join('')}</ul>`

function dayLabel(iso: string, today: string, tomorrow: string): string {
  const base = plDayDate(iso)
  return iso === today ? `Dziś – ${base}` : iso === tomorrow ? `Jutro – ${base}` : base.charAt(0).toUpperCase() + base.slice(1)
}

/** Upcoming funerals grouped by day: elderly readers look for "today" and "tomorrow" first. */
function byDay(items: ListView[], today: string): string {
  const tomorrow = dayInPoland(1, new Date(`${today}T12:00:00Z`))
  const groups = new Map<string, ListView[]>()
  for (const i of items) {
    const k = i.funeralDate ?? ''
    groups.set(k, [...(groups.get(k) ?? []), i])
  }
  return [...groups].map(([day, rows]) => `<h3 class="ob-day">${day ? esc(dayLabel(day, today, tomorrow)) : 'Termin niepodany'}</h3>${list(rows)}`).join('')
}

export type DayFilter = 'dzis' | 'jutro' | 'tydzien'
export const DAY_LABEL: Record<DayFilter, string> = { dzis: 'Dziś', jutro: 'Jutro', tydzien: 'Najbliższe 7 dni' }

export interface HubFilters { q: string | null; dzien: DayFilter | null; cmentarz: string | null }

function filterForm(f: HubFilters): string {
  const opt = (value: string, label: string, current: string | null) => `<option value="${esc(value)}"${value === (current ?? '') ? ' selected' : ''}>${esc(label)}</option>`
  return `<form class="ob-filters" method="get" action="${BASE_PATH}" role="search" aria-label="Szukaj nekrologu">` +
    `<div class="ob-field"><label for="ob-q">Imię lub nazwisko</label><input id="ob-q" name="q" type="search" minlength="2" maxlength="60" autocomplete="off" placeholder="np. Kowalski" value="${esc(f.q ?? '')}"></div>` +
    `<div class="ob-field"><label for="ob-dzien">Dzień pogrzebu</label><select id="ob-dzien" name="dzien">${opt('', 'Każdy dzień', f.dzien)}${(Object.keys(DAY_LABEL) as DayFilter[]).map((k) => opt(k, DAY_LABEL[k], f.dzien)).join('')}</select></div>` +
    `<div class="ob-field"><label for="ob-cmentarz">Cmentarz</label><select id="ob-cmentarz" name="cmentarz">${opt('', 'Każdy cmentarz', f.cmentarz)}${cemeteryOptions().map((c) => opt(c.slug, c.label, f.cmentarz)).join('')}</select></div>` +
    `<button class="ob-btn ob-btn-primary" type="submit">Szukaj</button></form>`
}

const UNAVAILABLE = `<p class="ob-empty" role="status">Lista nekrologów jest chwilowo niedostępna. Spróbuj ponownie za kilka minut lub zadzwoń: <a href="${PHONE_HREF}">${PHONE}</a>.</p>`

/** The directory: filters, then upcoming funerals by day, latest obituaries and the archive link. */
export function renderHub(p: { filters: HubFilters; upcoming: ListView[]; latest: ListView[]; results: ListView[] | null; unavailable: boolean; today: string }): string {
  const f = p.filters
  const counts = { dzis: p.upcoming.filter((i) => i.funeralDate === p.today).length, jutro: p.upcoming.filter((i) => i.funeralDate === dayInPoland(1, new Date(`${p.today}T12:00:00Z`))).length }
  const quick = `<p class="ob-quick"><a href="${BASE_PATH}?dzien=dzis">Pogrzeby dziś${p.results ? '' : ` (${counts.dzis})`}</a><a href="${BASE_PATH}?dzien=jutro">Pogrzeby jutro${p.results ? '' : ` (${counts.jutro})`}</a><a href="${BASE_PATH}/archiwum">Archiwum nekrologów</a></p>`
  const searchOpen = Boolean(p.results || f.q || f.dzien || f.cmentarz)
  const head = `<details class="ob-search-toggle"${searchOpen ? ' open' : ''}><summary class="ob-search-summary">${actionIcon('search')}<span>Szukaj nekrologu</span>${actionIcon('chevron', 'ob-chevron')}</summary>${filterForm(f)}</details>` + quick
  if (p.unavailable) return `${STYLE}<div class="ob-hub" data-ob-page="hub">${head}<div class="ob-section">${UNAVAILABLE}</div></div>`
  if (p.results) {
    const what = [f.q ? `„${esc(f.q)}”` : null, f.dzien ? esc(DAY_LABEL[f.dzien].toLowerCase()) : null, f.cmentarz ? esc(cemeteryOptions().find((c) => c.slug === f.cmentarz)?.label ?? '') : null].filter(Boolean).join(', ')
    const n = p.results.length
    return `${STYLE}<div class="ob-hub" data-ob-page="search" data-ob-results="${n}">${head}<section class="ob-section" aria-labelledby="ob-results"><h2 id="ob-results">Wyniki wyszukiwania</h2>` +
      `<p class="ob-note" role="status">${n ? `Znaleziono: ${n}` : 'Brak wyników'}${what ? ` (${what})` : ''}.</p>` +
      (n ? list(p.results) : `<div class="ob-empty"><p>Nie znaleźliśmy nekrologu dla tych warunków. Sprawdź pisownię nazwiska albo wybierz „Każdy dzień”. Polskie znaki nie są wymagane.</p><p>Publikujemy tylko nekrologi, na które rodzina wyraziła zgodę. W razie pytań zadzwoń: <a href="${PHONE_HREF}">${PHONE}</a>.</p></div>`) +
      `<p><a class="ob-back" href="${BASE_PATH}">← Wszystkie nekrologi</a></p></section></div>`
  }
  const upcomingIds = new Set(p.upcoming.map((i) => i.slug))
  const latest = p.latest.filter((i) => !upcomingIds.has(i.slug)).slice(0, 10)
  return `${STYLE}<div class="ob-hub" data-ob-page="hub">${head}` +
    `<section class="ob-section" aria-labelledby="ob-upcoming"><h2 id="ob-upcoming">Nadchodzące pogrzeby</h2><p class="ob-note">Uroczystości od dziś, według daty pogrzebu.</p>` +
    (p.upcoming.length ? byDay(p.upcoming, p.today) : '<p class="ob-empty">Nie ma zaplanowanych pogrzebów z opublikowanym nekrologiem.</p>') + `</section>` +
    (latest.length ? `<section class="ob-section" aria-labelledby="ob-latest"><h2 id="ob-latest">Najnowsze nekrologi</h2><p class="ob-note">Ostatnio opublikowane, według daty publikacji.</p>${list(latest)}</section>` : '') +
    `<section class="ob-section" aria-labelledby="ob-archive"><h2 id="ob-archive">Archiwum nekrologów</h2><p class="ob-note">Wszystkie opublikowane nekrologi, także po pogrzebie.</p><p><a class="ob-btn" href="${BASE_PATH}/archiwum">Przeglądaj archiwum</a></p></section>` +
    ldScript(listJsonLd({ url: `${SITE}${BASE_PATH}`, name: 'Nekrologi Łódź', description: 'Najnowsze nekrologi i informacje o uroczystościach pogrzebowych w Łodzi i okolicach.', items: [...p.upcoming, ...latest] })) +
    `</div>`
}


/** /nekrologi-lodz/archiwum: every published obituary, newest first, with crawlable pages. */
export function renderArchive(p: { items: ListView[]; page: number; hasNext: boolean }): string {
  const href = (n: number) => (n <= 1 ? `${BASE_PATH}/archiwum` : `${BASE_PATH}/archiwum?strona=${n}`)
  return `${STYLE}<div class="ob" data-ob-page="archive"><a class="ob-back" href="${BASE_PATH}">← Nekrologi Łódź</a>` +
    `<h1 class="ob-name">Archiwum nekrologów${p.page > 1 ? ` – strona ${p.page}` : ''}</h1>` +
    `<p class="ob-note">Wszystkie nekrologi opublikowane w serwisie Nekrolog Łódź, od najnowszych.</p>` +
    (p.items.length ? list(p.items) : '<p class="ob-empty">Nie ma jeszcze opublikowanych nekrologów.</p>') +
    `<nav class="ob-pager" aria-label="Strony archiwum">${p.page > 1 ? `<a class="ob-btn" rel="prev" href="${href(p.page - 1)}">← Nowsze</a>` : '<span></span>'}${p.hasNext ? `<a class="ob-btn" rel="next" href="${href(p.page + 1)}">Starsze →</a>` : ''}</nav>` +
    ldScript(listJsonLd({ url: `${SITE}${href(p.page)}`, name: `Archiwum nekrologów${p.page > 1 ? ` – strona ${p.page}` : ''}`, description: 'Archiwum nekrologów z Łodzi i okolic.', items: p.items })) +
    `</div>`
}

/** Section on a cemetery page. Empty string when nothing is published, so no thin block appears. */
export function renderCemeteryFunerals(p: { cemeteryName: string; upcoming: ListView[]; recent: ListView[] }): string {
  if (!p.upcoming.length && !p.recent.length) return ''
  return `${STYLE}<div class="ob-hub" data-ob-page="cemetery"><section class="ob-section" aria-labelledby="ob-cem-funerals"><h2 id="ob-cem-funerals">Pogrzeby: ${esc(p.cemeteryName)}</h2>` +
    (p.upcoming.length ? `<p class="ob-note">Nadchodzące uroczystości z opublikowanym nekrologiem.</p>${list(p.upcoming)}` : '') +
    (p.recent.length ? `<h3 class="ob-day">Ostatnie nekrologi</h3>${list(p.recent)}` : '') +
    `<p><a class="ob-back" href="${BASE_PATH}">Wszystkie nekrologi Łódź →</a></p></section></div>`
}

// ─── Injection into the static Next shell ──────────────────────────────────────────────────────────────────────

/** Puts the rendered parts into a static page built by Next (the shell). String-based so it is testable. */
export function injectPage(shell: string, p: { slot: string; html: string; head?: Head }): string {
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
      .replace(/<meta property="og:(type|title|description|url|image|locale)"[^>]*>/g, '')
      .replace(/<meta name="twitter:(title|description|image)"[^>]*>/g, '')
      .replace(
        '</head>',
        () => `<meta name="description" content="${esc(h.description)}"><meta name="robots" content="${esc(h.robots)}"><link rel="canonical" href="${esc(h.canonical)}">${h.extra}</head>`,
      )
  }
  return out
}
