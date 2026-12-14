// Pages Functions for KsięgaI obituaries, with a mocked API and ASSETS. Fictional data only (public repository).
// Run: npm run test:functions
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { esc, injectPage, renderDetail, detailHead, pathFor, plDayDate, renderHub, renderNoticePrint, STYLE } from '../../functions/_lib/obituaryHtml.ts'
import { toView, toListView, zonedDateTime, warsawOffset } from '../../functions/_lib/obituaryModel.ts'
import { obituaryIcs, obituaryJson, obituaryJsonLd, obituaryMarkdown, mdText } from '../../functions/_lib/obituaryData.ts'
import { matchCemetery, fold } from '../../functions/_lib/cemeteryMatch.ts'
import { readFilters, loadHome, loadHub, loadCemetery } from '../../functions/_lib/hub.ts'
import { listObituaries, sitemapObituaries } from '../../functions/_lib/obituaryApi.ts'
import { onRequestGet as detail } from '../../functions/nekrologi-lodz/[slug].ts'
import { onRequestGet as hub } from '../../functions/nekrologi-lodz/index.ts'
import { onRequestGet as archive } from '../../functions/nekrologi-lodz/archiwum.ts'
import { onRequestGet as hubMd } from '../../functions/nekrologi-lodz.md.ts'
import { onRequestGet as hubJson } from '../../functions/nekrologi-lodz.json.ts'
import { onRequestGet as cemetery } from '../../functions/cmentarze-lodz/[slug].ts'
import { onRequestGet as sitemap, withObituaries } from '../../functions/sitemap-nekrologi.xml.ts'
import { onRequestGet as home } from '../../functions/index.ts'
import { onRequestGet as homeMd } from '../../functions/index.md.ts'
import { homeDayLabel, renderHome, upcomingForHome } from '../../functions/_lib/homeHtml.ts'
import { ceremonyFinished, dayInPoland, nowInPoland } from '../../functions/_lib/obituaryModel.ts'

const SHELL = '<!DOCTYPE html><html><head><title>Nekrolog | Nekrolog Łódź</title><meta name="description" content="Nekrolog"/><link rel="canonical" href="https://nekrolog-lodz.com/"/></head><body><main><div data-obituary-slot="detail" class="relative bg-[#10100f]"></div></main></body></html>'
const HUB = '<!DOCTYPE html><html><head><title>Nekrologi Łódź</title></head><body><h1>Nekrologi Łódź</h1><div data-obituary-slot="hub" class="relative bg-[#10100f]"></div><p>poradnik</p></body></html>'
const CEM = '<!DOCTYPE html><html><head><title>Cmentarz Doły</title></head><body><h1>Cmentarz Doły w Łodzi</h1><div data-obituary-slot="cemetery" class="bg-black/95"></div></body></html>'
const HOME = '<!DOCTYPE html><html><head><title>Nekrolog Łódź – zakład pogrzebowy</title><link rel="canonical" href="https://nekrolog-lodz.com/"/></head><body><h1>Nekrolog Łódź – zakład pogrzebowy w Łodzi</h1><div data-obituary-slot="home" class="bg-black"></div><h2>Usługi pogrzebowe w Łodzi</h2></body></html>'
const HOME_MD = '# Nekrolog Łódź – zakład pogrzebowy w Łodzi\n\nTreść strony.\n'
const SITEMAP = '<?xml version="1.0"?><urlset><url><loc>https://nekrolog-lodz.com/nekrologi-lodz</loc></url></urlset>'

const OB = {
  id: 'a1b2c3d4e5f6', slug: 'testowy-fikcyjny-2026-12-14', url: 'https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14',
  canonical_url: 'https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14',
  person: { display_name: 'Testowy <script>alert(1)</script> Fikcyjny', first_name: 'Testowy', last_name: 'Fikcyjny', maiden_name: null, death_date: '2026-12-08', age: 85, age_text: 'w wieku 85 lat', died_verb: 'zmarł' },
  ceremony: { date: '2026-12-14', time: '11:00', kind: 'religious', location: 'Kaplica "Przykładowa" & S-ka', location_address: 'ul. Testowa 1, Łódź', start_location: null, extra: null },
  burial: { cemetery: 'Cmentarz komunalny Doły', cemetery_address: null, city: 'Łódź', kind: null },
  texts: { intro: null, body: 'Linia 1\n\nLinia <b>2</b>', family_message: 'Pogrążona w smutku rodzina', closing: null },
  presentation: { style: 'religious', symbol: 'cross' },
  business: { name: 'Zakład Testowy', phone: '+48 600 000 000', url: 'https://example.test' },
  robots: { index: true }, published_at: '2026-12-10T10:00:00Z', updated_at: '2026-12-10T10:00:00Z',
}
const ITEM = { id: 'a1b2c3d4e5f6', slug: 'testowy-fikcyjny-2026-12-14', url: OB.url, name: 'Testowy Fikcyjny', death_date: '2026-12-08', age: 85, died_verb: 'zmarł', ceremony: { date: '2026-12-14', time: '11:00', location: 'Kaplica' }, cemetery: 'Cmentarz Doły', city: 'Łódź', published_at: '2026-12-10T10:00:00Z' }
const ITEM2 = { ...ITEM, id: 'b2', slug: 'druga-osoba-2026-12-15', name: 'Druga Osoba', cemetery: 'Cmentarz Zarzew', ceremony: { date: '2026-12-15', time: '13:00', location: null } }

type Reply = { status: number; body?: unknown }
function setup(routes: Record<string, Reply | 'throw'>) {
  const calls: string[] = []
  globalThis.fetch = (async (input: string) => {
    calls.push(String(input))
    const hit = Object.entries(routes).find(([k]) => String(input).includes(k))
    if (!hit) return new Response('{}', { status: 404 })
    if (hit[1] === 'throw') throw new Error('network down')
    return new Response(JSON.stringify(hit[1].body ?? {}), { status: hit[1].status })
  }) as typeof fetch
  const asset = (p: string) => {
    if (p === '/') return new Response(HOME)
    if (p === '/index.md') return new Response(HOME_MD)
    if (p === '/nekrologi-szablon') return new Response(SHELL)
    if (p === '/nekrologi-lodz') return new Response(HUB)
    if (p === '/cmentarze-lodz/doly') return new Response(CEM)
    if (p === '/sitemap-nekrologi.xml') return new Response(SITEMAP, { headers: { 'content-type': 'application/xml' } })
    return new Response('<html>404</html>', { status: 404 })
  }
  const env = {
    OBITUARY_API_BASE: 'https://api.test/v1/public/obituaries',
    ASSETS: { fetch: async (r: Request | string) => asset(new URL(typeof r === 'string' ? r : r.url).pathname) },
  }
  return {
    env, calls,
    ctx: (url: string, params: Record<string, string> = {}) => ({
      request: new Request(url), env, params, waitUntil: () => {},
      next: async () => asset(new URL(url).pathname),
    }),
  }
}
const D = 'https://nekrolog-lodz.com/nekrologi-lodz/'
const ld = (html: string) => JSON.parse(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(html)![1])

// ─── Templates and model ─────────────────────────────────────────────────────────────────────────────────────

test('escaping: names, places and texts never become markup, in HTML and Markdown', () => {
  const v = toView(OB)
  const html = renderDetail(v)
  assert.ok(!html.includes('<script>alert(1)'))
  assert.ok(html.includes('Testowy &lt;script&gt;alert(1)&lt;/script&gt; Fikcyjny'))
  assert.ok(html.includes('Kaplica &quot;Przykładowa&quot; &amp; S-ka'))
  assert.ok(html.includes('Linia &lt;b&gt;2&lt;/b&gt;'))
  assert.equal(esc(`<a href='x'>`), '&lt;a href=&#39;x&#39;&gt;')
  const head = detailHead(v)
  assert.ok(!head.extra.includes('</script><'), 'JSON-LD cannot close its script tag early')
  assert.ok(head.extra.includes('\\u003cscript'))
  assert.ok(!obituaryMarkdown(v).includes('<script>'))
  assert.equal(mdText('[x](javascript:1)'), '\\[x\\](javascript:1)')
})

test('injection keeps $ patterns literal and replaces head tags once', () => {
  const page = injectPage(SHELL, { slot: 'detail', html: '<p>$& $1</p>', head: { title: 'A $& B', description: 'd', canonical: 'https://x/y', robots: 'index, follow', extra: '' } })
  assert.ok(page.includes('<p>$& $1</p>'))
  assert.ok(page.includes('<title>A $&amp; B</title>'))
  assert.equal((page.match(/name="robots"/g) ?? []).length, 1)
  assert.equal((page.match(/rel="canonical"/g) ?? []).length, 1)
  assert.ok(page.includes('<link rel="canonical" href="https://x/y">'))
})

test('paths, dates and the Warsaw time zone', () => {
  assert.equal(pathFor('jan-kowalski-2026-12-14'), '/nekrologi-lodz/jan-kowalski-2026-12-14')
  assert.equal(pathFor('javascript:alert(1)'), '/nekrologi-lodz')
  assert.equal(plDayDate('2026-12-14'), 'poniedziałek, 14 grudnia 2026')
  assert.equal(warsawOffset('2026-12-14'), '+01:00')
  assert.equal(warsawOffset('2026-07-14'), '+02:00')
  assert.equal(zonedDateTime('2026-12-14', '11:00:00'), '2026-12-14T11:00:00+01:00')
  assert.equal(zonedDateTime('2026-12-14', null), '2026-12-14')
})

test('cemetery matching: diacritics optional, ambiguous or unknown names stay unlinked', () => {
  assert.equal(fold('Cmentarz Doły, Łódź'), 'cmentarz doly lodz')
  assert.equal(matchCemetery('Cmentarz komunalny Doły')?.slug, 'doly')
  assert.equal(matchCemetery('cmentarz na Zarzewie')?.slug, 'zarzew')
  assert.equal(matchCemetery('Cmentarz Szczecińska')?.slug, 'komunalny-polnocny')
  assert.equal(matchCemetery('Cmentarz ewangelicki'), null)
  assert.equal(matchCemetery('Doły albo Zarzew'), null)
  assert.equal(matchCemetery(null), null)
})

test('stages: ceremony and burial in different places are separate; no burial time or date is invented', () => {
  const v = toView(OB)
  assert.deepEqual(v.stages.map((s) => s.label), ['Uroczystość pogrzebowa', 'Pochówek'])
  assert.equal(v.stages[0].start, '2026-12-14T11:00:00+01:00')
  assert.equal(v.stages[1].date, null)
  assert.equal(v.stages[1].time, null)
  assert.equal(v.stages[1].cemetery?.slug, 'doly')
  const html = renderDetail(v)
  assert.ok(html.includes('href="/cmentarze-lodz/doly"'), 'cemetery links to its page')
  assert.equal((html.match(/google\.com\/maps\/search/g) ?? []).length, 1, 'the ceremony place has its own map link')
  assert.ok(html.includes('<iframe src="/nekrologi-lodz/_map'), 'the cemetery is on the embedded map')
  assert.equal((html.match(/google\.com\/maps\/dir/g) ?? []).length, 1, 'directions to the cemetery')
  assert.ok(html.includes('<time datetime="2026-12-14T11:00:00+01:00">'))
})

test('stages: a ceremony at the cemetery is one stage with its date and time', () => {
  const v = toView({ ...OB, ceremony: { ...OB.ceremony, location: 'Cmentarz komunalny Doły', location_address: null } })
  assert.deepEqual(v.stages.map((s) => [s.label, s.date, s.time]), [['Uroczystość pogrzebowa i pochówek', '2026-12-14', '11:00']])
})

test('stages: a multi-stage schedule from the API is shown in order, each with its own place', () => {
  const v = toView({ ...OB, schedule: [
    { kind: 'mass', date: '2026-12-14', time: '10:00', place: 'Kościół Testowy', address: 'ul. Kościelna 1' },
    { kind: 'departure', date: '2026-12-14', time: '11:30', place: 'Kaplica cmentarna' },
    { kind: 'burial', date: '2026-12-14', time: '12:00', place: null, cemetery_slug: 'zarzew' },
  ] })
  assert.deepEqual(v.stages.map((s) => s.label), ['Msza święta', 'Wyprowadzenie z kaplicy', 'Pochówek'])
  assert.equal(v.stages[2].cemetery?.slug, 'zarzew')
  const html = renderDetail(v)
  assert.ok(html.indexOf('Msza święta') < html.indexOf('Pochówek'))
  assert.ok(html.includes('Cmentarz Zarzew w Łodzi'))
  const events = (obituaryJsonLd(v) as { '@graph': Array<{ '@type': unknown }> })['@graph'].filter((n) => n['@type'] === 'Event')
  assert.equal(events.length, 3)
})

test('postponed and cancelled ceremonies are labelled in every representation', () => {
  const v = toView({ ...OB, ceremony: { ...OB.ceremony, status: 'cancelled', note: 'Uroczystość odwołana na prośbę rodziny.' } })
  assert.ok(renderDetail(v).includes('Uroczystość odwołana'))
  assert.ok(!renderDetail(v).includes('Dodaj do kalendarza'), 'no calendar for a cancelled ceremony')
  assert.equal(obituaryJson(v).data.funeral.status, 'cancelled')
  assert.ok(obituaryMarkdown(v).includes('**Uroczystość odwołana.**'))
  const g = (obituaryJsonLd(v) as { '@graph': Array<Record<string, unknown>> })['@graph']
  assert.ok(g.filter((n) => n['@type'] === 'Event').every((e) => e.eventStatus === 'https://schema.org/EventCancelled'))
  assert.equal(obituaryIcs(v), null)
  // Internal workflow states never reach the page: anything unknown is "scheduled".
  assert.equal(toView({ ...OB, ceremony: { ...OB.ceremony, status: 'awaiting_invoice' } }).status, 'scheduled')
})

test('incomplete notices: no invented dates, symbols, places or empty fields', () => {
  const v = toView({
    ...OB, presentation: { style: 'secular', symbol: null }, person: { ...OB.person, death_date: null, age: null, age_text: null },
    ceremony: { date: null, time: null, kind: null, location: null, location_address: null, start_location: null, extra: null },
    burial: { cemetery: null, cemetery_address: null, city: null, kind: null },
    texts: { intro: null, body: null, family_message: null, closing: null },
  })
  const html = renderDetail(v)
  assert.ok(html.includes('Rodzina nie podała jeszcze szczegółów uroczystości.'))
  assert.ok(!html.includes('✝'))
  assert.ok(!html.includes('google.com/maps/search'))
  assert.ok(!html.includes('Dodaj do kalendarza'))
  assert.ok(!html.includes('<img'), 'no photo placeholder')
  assert.ok(!html.includes('undefined') && !html.includes('null'))
  const md = obituaryMarkdown(v)
  assert.ok(!md.includes('Data śmierci') && !md.includes('Godzina'))
  assert.equal(obituaryIcs(v), null)
})

test('photo and klepsydra only from https URLs', () => {
  const v = toView({ ...OB, photo: { url: 'https://media.test/p.jpg', alt: null }, klepsydra: 'javascript:alert(1)' })
  assert.equal(v.photo?.url, 'https://media.test/p.jpg')
  assert.equal(v.klepsydraUrl, null)
  assert.ok(renderDetail(v).includes('<img class="ob-photo" src="https://media.test/p.jpg"'))
  assert.ok(!renderDetail(v).includes('Zobacz klepsydrę'))
})

test('JSON-LD: valid JSON, connected @ids, Person with death date, no birth date unless published', () => {
  const data = obituaryJsonLd(toView(OB)) as { '@graph': Array<Record<string, any>> }
  const byType = (t: string) => data['@graph'].find((n) => n['@type'] === t)!
  const person = byType('Person')
  assert.equal(person.deathDate, '2026-12-08')
  assert.equal(person.birthDate, undefined)
  assert.equal(byType('Article').about['@id'], person['@id'])
  assert.equal(byType('WebPage').mainEntity['@id'], byType('Article')['@id'])
  const ev = data['@graph'].filter((n) => n['@type'] === 'Event')
  assert.equal(ev.length, 1, 'the burial stage has no date, so it is not an event')
  assert.equal(ev[0].startDate, '2026-12-14T11:00:00+01:00')
  assert.equal(ev[0].about['@id'], person['@id'])
})

test('HTML, Markdown, JSON and JSON-LD carry the same facts', () => {
  const v = toView({ ...OB, person: { ...OB.person, display_name: 'Testowy Fikcyjny' } })
  const json = obituaryJson(v).data
  const md = obituaryMarkdown(v)
  const html = renderDetail(v)
  assert.equal(json.death_date, '2026-12-08')
  assert.equal(json.funeral.date, '2026-12-14')
  assert.equal(json.funeral.time, '11:00')
  assert.equal(json.cemetery?.slug, 'doly')
  for (const fact of ['14 grudnia 2026', '11:00', 'Cmentarz Doły w Łodzi', '8 grudnia 2026']) {
    assert.ok(md.includes(fact), `markdown: ${fact}`)
    assert.ok(html.includes(fact), `html: ${fact}`)
  }
  assert.equal(json.canonical_url, 'https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14')
  assert.ok(md.includes('- Adres kanoniczny: https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14'))
})

test('public JSON is an allowlist: unexpected API fields never pass through', () => {
  const leaky = { ...OB, family_phone: '+48 111 111 111', notes: 'wewnętrzna notatka', invoice: { total: 1 } }
  const out = JSON.stringify(obituaryJson(toView(leaky as typeof OB)))
  assert.ok(!out.includes('111 111') && !out.includes('notatka') && !out.includes('invoice'))
})

test('calendar file: Europe/Warsaw, CRLF, folded lines, one event per dated stage', () => {
  const ics = obituaryIcs(toView(OB), new Date('2026-12-10T08:00:00Z'))!
  assert.ok(ics.includes('BEGIN:VTIMEZONE\r\nTZID:Europe/Warsaw'))
  assert.ok(ics.includes('DTSTART;TZID=Europe/Warsaw:20261214T110000'))
  assert.ok(ics.includes('DTEND;TZID=Europe/Warsaw:20261214T120000'))
  assert.equal((ics.match(/BEGIN:VEVENT/g) ?? []).length, 1)
  assert.ok(ics.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75))
  assert.ok(ics.includes('LOCATION:Kaplica "Przykładowa" & S-ka\\, ul. Testowa 1\\, Łódź') || ics.includes('LOCATION:Kaplica'))
})

// ─── Detail Function ───────────────────────────────────────────────────────────────────────────────────────────

test('detail 200: complete HTML in the first response, canonical, title, JSON-LD, no hydration seed', async () => {
  const s = setup({ '/nekrolog-lodz/testowy-fikcyjny-2026-12-14': { status: 200, body: { data: OB } } })
  const res = await detail(s.ctx(D + OB.slug, { slug: OB.slug }))
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.ok(html.includes('<h1 class="ob-name" id="ob-name">'))
  assert.ok(html.includes('Informacje o pogrzebie'))
  assert.ok(html.includes(' – nekrolog i informacje o pogrzebie | Nekrolog Łódź</title>'))
  assert.ok(html.includes(`<link rel="canonical" href="${D}${OB.slug}">`))
  assert.ok(!html.includes('href="https://nekrolog-lodz.com/"/>'), 'the shell canonical is replaced')
  assert.ok(html.includes('content="index, follow"') && !html.includes('noindex'))
  assert.ok(html.includes(`<link rel="alternate" type="text/markdown" href="/nekrologi-lodz/${OB.slug}.md">`))
  assert.ok(!html.includes('__NEKROLOG_DETAIL__'))
  assert.ok(!/<script>(?!\s*$)[^<]*window/.test(html), 'no inline behaviour scripts')
  assert.ok(ld(html)['@graph'].length >= 4)
  assert.equal(res.headers.get('x-frame-options'), 'DENY')
  assert.equal(res.headers.get('cache-control'), 'public, max-age=60')
  assert.equal(res.headers.get('x-robots-tag'), null)
})

test('detail copies: .md, .json and .ics with their content types, noindex and canonical link', async () => {
  const s = setup({ '/nekrolog-lodz/': { status: 200, body: { data: OB } } })
  for (const [ext, type] of [['md', 'text/markdown'], ['json', 'application/json'], ['ics', 'text/calendar']]) {
    const res = await detail(s.ctx(`${D}${OB.slug}.${ext}`, { slug: `${OB.slug}.${ext}` }))
    assert.equal(res.status, 200, ext)
    assert.ok(res.headers.get('content-type')!.startsWith(type), ext)
    assert.ok(res.headers.get('content-type')!.includes('charset=utf-8'))
    assert.equal(res.headers.get('x-robots-tag'), 'noindex')
    assert.equal(res.headers.get('link'), `<${D}${OB.slug}>; rel="canonical"`)
  }
  const json = await (await detail(s.ctx(`${D}${OB.slug}.json`, { slug: `${OB.slug}.json` }))).json()
  assert.equal(json.schema, 'nekrolog-lodz/obituary@1')
  const r = await detail(s.ctx(`${D}index.md`, { slug: 'index.md' }))
  assert.equal(r.headers.get('location'), 'https://nekrolog-lodz.com/nekrologi-lodz.md')
})

test('detail: robots.index=false gives noindex', async () => {
  const s = setup({ '/nekrolog-lodz/': { status: 200, body: { data: { ...OB, robots: { index: false } } } } })
  const res = await detail(s.ctx(D + OB.slug, { slug: OB.slug }))
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
  assert.ok((await res.text()).includes('content="noindex, follow"'))
})

test('withdrawal: 410 with no personal data in HTML, Markdown and JSON', async () => {
  const s = setup({ '/nekrolog-lodz/': { status: 410, body: { error: { code: 'gone' } } } })
  for (const suffix of ['', '.md', '.json']) {
    const res = await detail(s.ctx(D + OB.slug + suffix, { slug: OB.slug + suffix }))
    assert.equal(res.status, 410, suffix)
    const body = await res.text()
    assert.ok(!body.includes('Testowy') && !body.includes('Fikcyjny'), suffix)
    assert.equal(res.headers.get('x-robots-tag'), 'noindex')
  }
})

test('detail: unknown 404, outage 503 (never 404), bad slug never reaches the API, redirects', async () => {
  let s = setup({ '/nekrolog-lodz/': { status: 404 } })
  const missing = await detail(s.ctx(D + 'nie-ma-takiego', { slug: 'nie-ma-takiego' }))
  assert.equal(missing.status, 404)
  assert.equal(missing.headers.get('x-robots-tag'), 'noindex')
  s = setup({ '/nekrolog-lodz/': 'throw' })
  const down = await detail(s.ctx(D + OB.slug, { slug: OB.slug }))
  assert.equal(down.status, 503)
  assert.equal(down.headers.get('retry-after'), '120')
  assert.equal((await detail(s.ctx(`${D}${OB.slug}.json`, { slug: `${OB.slug}.json` }))).status, 503)
  s = setup({ '/nekrolog-lodz/': { status: 502 } })
  assert.equal((await detail(s.ctx(D + 'a-b', { slug: 'a-b' }))).status, 503)
  s = setup({})
  assert.equal((await detail(s.ctx(D + '..%2F..', { slug: '../..' }))).status, 404)
  assert.equal(s.calls.length, 0)
  let r = await detail(s.ctx(D + 'Jan-Kowalski', { slug: 'Jan-Kowalski' }))
  assert.equal(r.headers.get('location'), D + 'jan-kowalski')
  r = await detail(s.ctx(D + 'jan-kowalski?live=1', { slug: 'jan-kowalski' }))
  assert.equal(r.status, 301, 'old live-refresh URLs fold into the canonical page')
})

test('outage after a good response: the last good copy is served, never an empty page', async () => {
  const store = new Map<string, Response>()
  ;(globalThis as any).caches = { default: {
    match: async (k: Request) => store.get(k.url)?.clone(),
    put: async (k: Request, r: Response) => { store.set(k.url, r) },
    delete: async (k: Request) => store.delete(k.url),
  } }
  try {
    let s = setup({ '/nekrolog-lodz/': { status: 200, body: { data: OB } } })
    const first = await detail({ ...s.ctx(D + OB.slug, { slug: OB.slug }), waitUntil: (p: Promise<unknown>) => p } as never)
    await first.text()
    await new Promise((r) => setTimeout(r, 0))
    for (const k of [...store.keys()]) if (k.includes('__ob=fresh')) store.delete(k)
    s = setup({ '/nekrolog-lodz/': 'throw' })
    const res = await detail(s.ctx(D + OB.slug, { slug: OB.slug }))
    assert.equal(res.status, 200)
    assert.equal(res.headers.get('x-obituary-stale'), '1')
    assert.ok((await res.text()).includes('Informacje o pogrzebie'))
  } finally {
    delete (globalThis as any).caches
  }
})

test('preview deployments are noindex', async () => {
  const s = setup({ '/nekrolog-lodz/': { status: 200, body: { data: OB } } })
  const res = await detail(s.ctx('https://abc.next-krolog.pages.dev/nekrologi-lodz/' + OB.slug, { slug: OB.slug }))
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
})

// ─── Directory ─────────────────────────────────────────────────────────────────────────────────────────────────

test('hub: upcoming by day, latest without duplicates, archive link, ItemList; guide content stays', async () => {
  const s = setup({ 'sort=funeral_asc': { status: 200, body: { data: [ITEM] } }, 'sort=published_desc': { status: 200, body: { data: [ITEM, ITEM2] } } })
  const res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz'))
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.ok(html.includes('Nadchodzące pogrzeby') && html.includes('Najnowsze nekrologi') && html.includes('Archiwum nekrologów'))
  assert.equal((html.match(/href="\/nekrologi-lodz\/testowy-fikcyjny-2026-12-14"/g) ?? []).length, 1, 'no duplicate entry')
  assert.ok(html.includes('href="/nekrologi-lodz/archiwum"'))
  assert.ok(html.includes('<p>poradnik</p>'), 'the guide content stays')
  assert.ok(html.includes('"@type":"CollectionPage"'))
  assert.ok(html.includes('<label for="ob-q">'), 'labelled search field')
  assert.ok(s.calls.every((u) => u.includes('site=nekrolog-lodz')))
  assert.ok(s.calls.some((u) => /funeral_from=\d{4}-\d{2}-\d{2}/.test(u)))
})

test('hub: channel missing keeps the static page; outage gives a notice, never an empty list', async () => {
  let s = setup({})
  assert.equal(await (await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz'))).text(), HUB)
  s = setup({ 'obituaries?': 'throw' })
  const res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz'))
  const html = await res.text()
  assert.ok(html.includes('chwilowo niedostępna'))
  assert.ok(!html.includes('Nie ma zaplanowanych'))
  assert.equal(res.headers.get('cache-control'), 'no-store')
})

test('hub filters: name, day and cemetery; filtered pages noindex; unknown params redirect', async () => {
  const s = setup({ 'obituaries?': { status: 200, body: { data: [ITEM, ITEM2] } } })
  let res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?q=Fikcyjny'))
  assert.equal(res.headers.get('x-robots-tag'), 'noindex, follow')
  assert.ok((await res.text()).includes('Znaleziono: 2'))
  assert.ok(s.calls.at(-1)!.includes('q=Fikcyjny'))
  res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?dzien=jutro'))
  assert.ok(/funeral_from=(\d{4}-\d{2}-\d{2})&funeral_to=\1/.test(s.calls.at(-1)!))
  res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?cmentarz=zarzew'))
  const html = await res.text()
  assert.ok(html.includes('Druga Osoba') && !html.includes('Testowy Fikcyjny'))
  res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?utm_source=x&q=Ab'))
  assert.equal(res.status, 301)
  assert.equal(res.headers.get('location'), 'https://nekrolog-lodz.com/nekrologi-lodz?q=Ab')
  assert.equal((await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?cmentarz=nieznany'))).headers.get('location'), 'https://nekrolog-lodz.com/nekrologi-lodz')
  assert.equal((await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?live=1'))).status, 301)
  const empty = renderHub({ filters: { q: '"><x', dzien: null, cmentarz: null }, upcoming: [], latest: [], results: [], unavailable: false, today: '2026-12-14' })
  assert.ok(empty.includes('value="&quot;&gt;&lt;x"'))
  assert.ok(empty.includes('Polskie znaki nie są wymagane'))
  assert.ok(empty.includes('data-ob-results="0"'))
})

test('filters are normalised: whitespace, short names and order', () => {
  assert.equal(readFilters(new URL('https://x/nekrologi-lodz?q=%20Jan%20%20Kowalski%20')).clean, 'q=Jan+Kowalski')
  assert.equal(readFilters(new URL('https://x/nekrologi-lodz?q=J')).clean, '')
  assert.equal(readFilters(new URL('https://x/nekrologi-lodz?cmentarz=doly&q=Ab')).valid, false)
})

test('directory copies: /nekrologi-lodz.md and .json from the same lists', async () => {
  const s = setup({ 'sort=funeral_asc': { status: 200, body: { data: [ITEM] } }, 'sort=published_desc': { status: 200, body: { data: [ITEM, ITEM2] } } })
  const md = await hubMd(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz.md'))
  assert.ok(md.headers.get('content-type')!.startsWith('text/markdown'))
  const text = await md.text()
  assert.ok(text.startsWith('# Nekrologi Łódź'))
  assert.ok(text.includes('[Testowy Fikcyjny](https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14)'))
  const json = await (await hubJson(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz.json'))).json()
  assert.equal(json.schema, 'nekrolog-lodz/obituary-list@1')
  assert.equal(json.data.upcoming[0].cemetery.slug, 'doly')
  assert.equal(json.data.latest.length, 1)
})

test('archive: crawlable pages, cursor sent, past-the-end 404, invalid params redirect', async () => {
  const s = setup({ 'cursor=20': { status: 200, body: { data: [ITEM2], meta: { next_cursor: null } } }, 'sort=published_desc': { status: 200, body: { data: [ITEM], meta: { next_cursor: '20' } } } })
  const first = await archive(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/archiwum'))
  const html = await first.text()
  assert.equal(first.status, 200)
  assert.ok(html.includes('<a class="ob-btn" rel="next" href="/nekrologi-lodz/archiwum?strona=2">'))
  assert.ok(html.includes('<link rel="canonical" href="https://nekrolog-lodz.com/nekrologi-lodz/archiwum">'))
  assert.ok(html.includes('content="index, follow"'))
  const second = await (await archive(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/archiwum?strona=2'))).text()
  assert.ok(second.includes('Druga Osoba') && second.includes('rel="prev"') && !second.includes('rel="next"'))
  assert.ok(s.calls.some((u) => u.includes('cursor=20')))
  assert.equal((await archive(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/archiwum?strona=1'))).headers.get('location'), 'https://nekrolog-lodz.com/nekrologi-lodz/archiwum')
  const none = setup({ 'obituaries?': { status: 200, body: { data: [] } } })
  assert.equal((await archive(none.ctx('https://nekrolog-lodz.com/nekrologi-lodz/archiwum?strona=7'))).status, 404)
  const empty = await archive(none.ctx('https://nekrolog-lodz.com/nekrologi-lodz/archiwum'))
  assert.equal(empty.headers.get('x-robots-tag'), 'noindex')
})

// ─── Cemetery pages ────────────────────────────────────────────────────────────────────────────────────────────

test('cemetery page: funerals for this cemetery only; empty slot when none; others pass to static assets', async () => {
  const s = setup({ 'obituaries?': { status: 200, body: { data: [ITEM, ITEM2] } } })
  const res = await cemetery(s.ctx('https://nekrolog-lodz.com/cmentarze-lodz/doly', { slug: 'doly' }))
  const html = await res.text()
  assert.ok(html.includes('Pogrzeby: Cmentarz Doły w Łodzi'))
  assert.ok(html.includes('Testowy Fikcyjny') && !html.includes('Druga Osoba'))
  const none = setup({ 'obituaries?': { status: 200, body: { data: [ITEM2] } } })
  assert.equal(await (await cemetery(none.ctx('https://nekrolog-lodz.com/cmentarze-lodz/doly', { slug: 'doly' }))).text(), CEM)
  const down = setup({ 'obituaries?': 'throw' })
  assert.equal(await (await cemetery(down.ctx('https://nekrolog-lodz.com/cmentarze-lodz/doly', { slug: 'doly' }))).text(), CEM)
  const other = await cemetery(s.ctx('https://nekrolog-lodz.com/cmentarze-lodz/doly.txt', { slug: 'doly.txt' }))
  assert.equal(other.status, 404, 'unknown files go to the static assets')
  const slash = await cemetery(s.ctx('https://nekrolog-lodz.com/cmentarze-lodz/doly/', { slug: 'doly' }))
  assert.equal(slash.headers.get('location'), 'https://nekrolog-lodz.com/cmentarze-lodz/doly')
})

test('cemetery JSON: entity facts plus linked funerals', async () => {
  const s = setup({ 'obituaries?': { status: 200, body: { data: [ITEM] } } })
  const res = await cemetery(s.ctx('https://nekrolog-lodz.com/cmentarze-lodz/doly.json', { slug: 'doly.json' }))
  const body = await res.json()
  assert.equal(body.schema, 'nekrolog-lodz/cemetery@1')
  assert.equal(body.data.address, 'al. Grzegorza Palki 9, 91-729 Łódź')
  assert.equal(body.data.funerals.upcoming[0].slug, 'testowy-fikcyjny-2026-12-14')
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
})

// ─── Sitemap ───────────────────────────────────────────────────────────────────────────────────────────────────

test('sitemap: published obituaries and the archive added; outage keeps the static sitemap', async () => {
  let s = setup({ '/nekrolog-lodz/sitemap': { status: 200, body: { data: [{ slug: 'testowy-fikcyjny-2026-12-14', url: OB.url, lastmod: '2026-12-10T10:00:00Z' }, { slug: 'Bad Slug', url: 'x', lastmod: null }] } } })
  const xml = await (await sitemap({ request: new Request('https://nekrolog-lodz.com/sitemap-nekrologi.xml'), env: s.env } as never)).text()
  assert.ok(xml.includes('<loc>https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14</loc><lastmod>2026-12-10T10:00:00Z</lastmod>'))
  assert.ok(xml.includes('<loc>https://nekrolog-lodz.com/nekrologi-lodz/archiwum</loc>'))
  assert.equal((xml.match(/<url>/g) ?? []).length, 3)
  s = setup({ '/nekrolog-lodz/sitemap': 'throw' })
  assert.equal(await (await sitemap({ request: new Request('https://nekrolog-lodz.com/sitemap-nekrologi.xml'), env: s.env } as never)).text(), SITEMAP)
  assert.equal(withObituaries('<x/>', [{ slug: 'a', lastmod: null }]), '<x/>')
})

test('list view: dates and places are never confused', () => {
  const v = toListView({ ...ITEM, ceremony: { date: '2026-12-14', time: '11:00', location: 'Cmentarz Doły' }, cemetery: 'cmentarz doły' })
  assert.equal(v.place, 'Cmentarz Doły', 'the same place is not repeated')
  assert.equal(v.funeralDate, '2026-12-14')
  assert.ok(v.deathLine.includes('8 grudnia 2026'))
  assert.equal(v.publishedAt, '2026-12-10T10:00:00Z')
})

test('klepsydra from KsięgaI: an image is shown on the page (lazy), a PDF is only linked', () => {
  const img = renderDetail(toView({ ...OB, klepsydra: { url: 'https://api.test/k/abc.webp', width: 1200, height: 849 } }))
  assert.ok(img.includes('<h2 id="ob-kl-title">Klepsydra</h2>'))
  assert.ok(img.includes('<img src="https://api.test/k/abc.webp" alt="Klepsydra: Testowy') && img.includes('loading="lazy"') && img.includes('width="1200" height="849"'))
  assert.ok(img.indexOf('Informacje o pogrzebie') < img.indexOf('ob-kl-title'), 'text information first')
  const pdf = renderDetail(toView({ ...OB, klepsydra: 'https://api.test/k/abc.pdf' }))
  assert.ok(!pdf.includes('<img src="https://api.test/k/abc.pdf"'))
  assert.ok(pdf.includes('href="https://api.test/k/abc.pdf" target="_blank"'))
  assert.equal(obituaryJson(toView({ ...OB, klepsydra: 'https://api.test/k/abc.pdf' })).data.klepsydra_image, null)
})

test('cemetery from the KsięgaI directory entry: right page even when the name would not match, map with directions', () => {
  const entity = { id: 'e1', slug: 'lodz-zarzew-sw-anny', alternate_slugs: ['zarzew'], name: 'Cmentarz św. Anny na Zarzewie', address: 'ul. Lodowa 78, 92-313 Łódź', latitude: 51.74947, longitude: 19.52588, coordinates_approximate: true }
  const v = toView({ ...OB, burial: { ...OB.burial, cemetery: 'Cmentarz Doły (wpisany błędnie)', cemetery_entity: entity } })
  assert.equal(v.cemetery?.slug, 'zarzew', 'the directory entry wins over the name')
  const html = renderDetail(v)
  assert.ok(html.includes('<iframe src="/nekrologi-lodz/_map?lat='))
  assert.ok(html.includes('loading="lazy"') && html.includes('title="Mapa: Cmentarz św. Anny na Zarzewie"'))
  assert.ok(!html.includes('srcdoc='), 'a real map URL preserves the site referrer')
  assert.ok(html.includes('referrerpolicy="strict-origin-when-cross-origin"'))
  assert.ok(html.includes('Położenie na mapie jest przybliżone.'))
  assert.ok(html.includes('google.com/maps/dir/?api=1&amp;destination=Cmentarz%20%C5%9Bw.%20Anny'), 'approximate: directions by name and address')
  assert.ok(html.includes('<a href="/cmentarze-lodz/zarzew" data-ob-track="cemetery">Cmentarz Doły (wpisany błędnie)</a>') || html.includes('href="/cmentarze-lodz/zarzew"'))
  // Directory slug without alternate slugs, exact coordinates: marker and coordinate directions; JSON-LD geo.
  const exact = toView({ ...OB, burial: { ...OB.burial, cemetery_entity: { slug: 'lodz-doly', name: 'Cmentarz Komunalny Doły', latitude: '51.787480', longitude: '19.489170', coordinates_approximate: false } } })
  assert.equal(exact.cemetery?.slug, 'doly')
  const eh = renderDetail(exact)
  assert.ok(eh.includes('lat=51.78748&amp;lng=19.48917') && eh.includes('destination=51.78748,19.48917'))
  const place = (obituaryJsonLd(exact) as any)['@graph'].find((n: any) => n['@type'] === 'Event')
  assert.ok(place === undefined || place.location, 'events keep a location')
  assert.deepEqual(obituaryJson(exact).data.funeral.stages.find((s: any) => s.kind === 'burial').geo, { latitude: 51.78748, longitude: 19.48917, approximate: false })
  // A directory cemetery this site has no page for: map, no page link.
  const elsewhere = renderDetail(toView({ ...OB, burial: { ...OB.burial, cemetery: 'Cmentarz Parafialny w Testowie', cemetery_entity: { slug: 'testowo-parafialny', name: 'Cmentarz Parafialny w Testowie', latitude: 51.9, longitude: 19.1 } } }))
  assert.ok(elsewhere.includes('lat=51.90000&amp;lng=19.10000'))
  assert.ok(!elsewhere.includes('/cmentarze-lodz/'))
})

test('no map without a known position; prototype names are not cemetery slugs', () => {
  const html = renderDetail(toView({ ...OB, burial: { ...OB.burial, cemetery: 'Cmentarz ewangelicki' } }))
  assert.ok(!html.includes('<iframe'))
  assert.equal(toView({ ...OB, burial: { ...OB.burial, cemetery: null, cemetery_slug: 'constructor' } }).cemetery, null)
  assert.equal(toListView({ ...ITEM, cemetery: null, cemetery_entity: { slug: 'lodz-mania-sw-antoniego' } }).cemetery?.slug, 'mania')
})

test('klepsydra as the KsięgaI API sends it (SVG redrawn from the saved layout): shown as an image with its size', () => {
  const url = 'https://api.ksiegai.pl/v1/public/obituaries/nekrolog-lodz/jan-testowy-2026-12-08/klepsydra/0b9c1f8e-4a52-4c1e-9d0e-3f2a1b6c7d8e.svg'
  const v = toView({ ...OB, klepsydra: { url, width: 1188, height: 840, content_type: 'image/svg+xml' } as any })
  assert.deepEqual(v.klepsydraImage, { url, width: 1188, height: 840 })
  const html = renderDetail(v)
  assert.ok(html.includes(`<img src="${url}"`) || html.includes(`src="${url}"`))
  assert.ok(html.includes('width="1188"') && html.includes('height="840"'))
})


// ─── Homepage ────────────────────────────────────────────────────────────────────────────────────────────────

test('homepage day headings: Dzisiaj, Jutro, then weekday and date; year only when it differs', () => {
  assert.equal(homeDayLabel('2026-12-11', '2026-12-11'), 'Dzisiaj')
  assert.equal(homeDayLabel('2026-12-12', '2026-12-11'), 'Jutro')
  assert.equal(homeDayLabel('2026-12-13', '2026-12-11'), 'Niedziela, 13 grudnia')
  assert.equal(homeDayLabel('2026-12-14', '2026-12-11'), 'Poniedziałek, 14 grudnia')
  assert.equal(homeDayLabel('2027-01-04', '2026-12-31'), 'Poniedziałek, 4 stycznia 2027')
  assert.equal(homeDayLabel('2027-01-01', '2026-12-31'), 'Jutro', 'tomorrow across the year boundary')
})

test('Europe/Warsaw clock: the date changes at Polish midnight, not UTC midnight; DST offsets', () => {
  assert.deepEqual(nowInPoland(new Date('2026-12-11T23:30:00Z')), { date: '2026-12-12', minutes: 30 }, 'winter: UTC+1')
  assert.deepEqual(nowInPoland(new Date('2026-07-01T22:15:00Z')), { date: '2026-07-02', minutes: 15 }, 'summer: UTC+2')
  assert.equal(dayInPoland(0, new Date('2026-12-11T22:59:00Z')), '2026-12-11')
})

test('upcoming on the homepage: finished ceremonies drop out (2 h after the start), chronological, no time last in its day', () => {
  const now = { date: '2026-12-11', minutes: 13 * 60 + 30 }
  const mk = (slug: string, date: string | null, time: string | null) => toListView({ ...ITEM, slug, name: slug, ceremony: { date, time, location: null } })
  const out = upcomingForHome([
    mk('jutro-bez-godziny', '2026-12-12', null), mk('dzis-10', '2026-12-11', '10:00'), mk('dzis-12', '2026-12-11', '12:00'),
    mk('jutro-9', '2026-12-12', '09:00'), mk('wczoraj', '2026-12-10', '15:00'), mk('bez-daty', null, null), mk('dzis-bez-godziny', '2026-12-11', null),
  ], now)
  assert.deepEqual(out.map((i) => i.slug), ['dzis-12', 'dzis-bez-godziny', 'jutro-9', 'jutro-bez-godziny'])
  assert.equal(ceremonyFinished({ funeralDate: '2026-12-11', funeralTime: '11:30' }, now), true, 'exactly 2 h after the start')
  assert.equal(ceremonyFinished({ funeralDate: '2026-12-11', funeralTime: '11:31' }, now), false)
})

test('homepage sections: grouped rows with church and cemetery, missing time said, initials when no portrait, limits, ItemList', () => {
  const today = '2026-12-11'
  const up = Array.from({ length: 10 }, (_, n) => toListView({ ...ITEM, slug: `osoba-${n}-2026-12-1${n < 5 ? 1 : 2}`, name: `Osoba <b>${n}</b> Testowa`, ceremony: { date: n < 5 ? '2026-12-11' : '2026-12-12', time: n === 0 ? null : `1${n}:00`, location: 'Kościół pw. Przykładowy' } }))
  const latest = [toListView({ ...ITEM, photo: 'https://media.test/p.jpg' }), toListView({ ...ITEM2 })]
  const html = renderHome({ today, upcoming: up, latest, unavailable: false })
  assert.ok(html.includes('<h2 id="hm-up">Nadchodzące pogrzeby</h2>') && html.includes('<h2 id="hm-latest">Najnowsze nekrologi</h2>'))
  assert.ok(html.includes('>Dzisiaj <span>· piątek, 11 grudnia</span></h3>') && html.includes('>Jutro <span>· sobota, 12 grudnia</span></h3>'))
  assert.equal((html.match(/class="hm-row"/g) ?? []).length, 8, 'at most 8 upcoming on the homepage')
  assert.ok(html.includes('Wszystkie nadchodzące pogrzeby (10)'))
  assert.ok(html.includes('godzina<br>nie podana'))
  assert.ok(html.includes('Kościół pw. Przykładowy · Cmentarz Doły w Łodzi'), 'church and the linked cemetery')
  assert.ok(html.includes('Osoba &lt;b&gt;0&lt;/b&gt; Testowa') && !html.includes('<b>0</b>'))
  assert.ok(html.includes('<img class="hm-thumb" src="https://media.test/p.jpg"'))
  assert.ok(html.includes('<span class="hm-thumb hm-ph" aria-hidden="true">DO</span>'), 'initials, not a fake photo')
  assert.ok(html.includes('action="/nekrologi-lodz"') && html.includes('name="q"'))
  assert.ok(html.includes('>Zobacz wszystkie nekrologi</a>'))
  const list = ld(html)
  assert.equal(list['@type'], 'ItemList')
  assert.ok(!JSON.stringify(list).includes('Event'), 'no Event markup for private ceremonies')
  assert.equal(list.numberOfItems, 10, '8 upcoming + 2 latest, no duplicates')
})

test('homepage states: confirmed empty vs unavailable', () => {
  const empty = renderHome({ today: '2026-12-11', upcoming: [], latest: [], unavailable: false })
  assert.ok(empty.includes('Nie ma zaplanowanych pogrzebów z opublikowanym nekrologiem.') && empty.includes('Nie ma jeszcze opublikowanych nekrologów.'))
  assert.ok(!empty.includes('application/ld+json'))
  const down = renderHome({ today: '2026-12-11', upcoming: [], latest: [], unavailable: true })
  assert.ok(down.includes('chwilowo niedostępna') && !down.includes('Nie ma zaplanowanych'))
})

const rel = (days: number) => dayInPoland(days)

test('GET /: lists in the server HTML, query strings ignored (no redirect), API down without a cached copy → notice and no-store', async () => {
  const items = [{ ...ITEM, ceremony: { date: rel(1), time: '11:00', location: 'Kaplica' } }]
  const ok = setup({ 'sort=funeral_asc': { status: 200, body: { data: items, meta: {} } }, 'sort=published_desc': { status: 200, body: { data: items, meta: {} } } })
  const res = await home(ok.ctx('https://nekrolog-lodz.com/?utm_source=test') as any)
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.ok(html.includes('data-obituary-slot="home" class="bg-black"><style>'))
  assert.ok(html.includes('>Jutro <span>') && html.includes('href="/nekrologi-lodz/testowy-fikcyjny-2026-12-14"'))
  assert.ok(html.includes('<link rel="canonical" href="https://nekrolog-lodz.com/"/>'), 'the static head stays')
  assert.ok(ok.calls.some((c) => c.includes(`funeral_from=${rel(0)}`)), 'upcoming from today in Poland')
  assert.equal(res.headers.get('cache-control'), 'public, max-age=60')

  const down = setup({ 'sort=funeral_asc': 'throw', 'sort=published_desc': 'throw' })
  const r2 = await home(down.ctx('https://nekrolog-lodz.com/') as any)
  assert.equal(r2.status, 200)
  assert.equal(r2.headers.get('cache-control'), 'no-store')
  assert.ok((await r2.text()).includes('chwilowo niedostępna'))

  const missing = setup({})
  const r3 = await home(missing.ctx('https://nekrolog-lodz.com/') as any)
  assert.equal(await r3.text(), HOME, 'no channel: the static page as it is')

  const other = setup({})
  const r4 = await home({ ...other.ctx('https://nekrolog-lodz.com/kontakt'), next: async () => new Response('static') } as any)
  assert.equal(await r4.text(), 'static', 'only / is handled')
})

test('GET /index.md: the static copy plus the live lists; API down → the static copy, not cached', async () => {
  const items = [{ ...ITEM, ceremony: { date: rel(1), time: '11:00', location: 'Kaplica' } }]
  const ok = setup({ 'sort=funeral_asc': { status: 200, body: { data: items, meta: {} } }, 'sort=published_desc': { status: 200, body: { data: items, meta: {} } } })
  const res = await homeMd(ok.ctx('https://nekrolog-lodz.com/index.md') as any)
  const md = await res.text()
  assert.ok(md.startsWith('# Nekrolog Łódź – zakład pogrzebowy w Łodzi'))
  assert.ok(md.includes('## Nadchodzące pogrzeby\n\n- [Testowy Fikcyjny](https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14)'))
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
  const down = setup({ 'sort=funeral_asc': 'throw', 'sort=published_desc': 'throw' })
  const r2 = await homeMd(down.ctx('https://nekrolog-lodz.com/index.md') as any)
  assert.equal(await r2.text(), HOME_MD)
  assert.equal(r2.headers.get('cache-control'), 'no-store')
})

test('obituary action cards link to a local notice viewer, not directly to the image API', () => {
  const url = 'https://api.test/notice.svg'
  const view = toView({ ...OB, klepsydra: { url, width: 1188, height: 840 } })
  const html = renderDetail(view)
  assert.equal((html.match(/class="ob-action-card"/g) ?? []).length, 4)
  assert.ok(html.includes('href="' + view.path + '.klepsydra"'))
  assert.ok(!html.includes('href="' + url + '"'))
  assert.ok(html.includes('data-share'))
  assert.ok(html.includes('<button type="button" class="ob-action-card" data-print data-ob-track="print">'), 'print the complete obituary from the current page')
  assert.ok(!html.includes('.klepsydra#print') && !html.includes('data-print-notice'), 'do not redirect or print only the notice')
  assert.ok(html.includes('Informacje o pogrzebie') && html.includes('<section class="ob-kl-section"'))
  assert.ok(!STYLE.includes('.ob-kl-section{display:none!important}'), 'the original notice remains visible in full obituary printing')
  assert.ok(STYLE.includes('.ob-kl{break-inside:avoid}'))
  const noNotice = renderDetail(toView({ ...OB, klepsydra: null }))
  assert.ok(noNotice.includes('data-print data-ob-track="print"'))
  const pdfNotice = renderDetail(toView({ ...OB, klepsydra: 'https://api.test/notice.pdf' }))
  assert.ok(pdfNotice.includes('data-print data-ob-track="print"'), 'PDF-only notices still print the text obituary')
  assert.ok(pdfNotice.includes('href="https://api.test/notice.pdf" target="_blank" rel="noopener" data-ob-track="klepsydra"'), 'PDF notice remains separately accessible')
  // The standalone viewer still supports printing only the notice.
  assert.ok(renderNoticePrint(view).includes('button.addEventListener'))
  assert.ok(renderNoticePrint(view).includes('@page{size:A4 landscape;'))
  assert.ok(renderNoticePrint(toView({ ...OB, klepsydra: { url, width: 840, height: 1188 } })).includes('@page{size:A4 portrait;'))
  assert.ok(renderNoticePrint(view).includes('object-fit:contain'))
  assert.equal(renderNoticePrint(toView({ ...OB, klepsydra: null })), '')
})

test('notice viewer is uncached, not indexed and unavailable after withdrawal', async () => {
  const slug = OB.slug + '.klepsydra'
  const url = D + slug
  const s = setup({ '/nekrolog-lodz/': { status: 200, body: { data: { ...OB, klepsydra: { url: 'https://api.test/notice.svg', width: 1188, height: 840 } } } } })
  const response = await detail(s.ctx(url, { slug }))
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow')
  assert.ok((await response.text()).includes('Drukuj klepsydrę'))
  const missing = setup({ '/nekrolog-lodz/': { status: 200, body: { data: { ...OB, klepsydra: null } } } })
  assert.equal((await detail(missing.ctx(url, { slug }))).status, 404)
  const gone = setup({ '/nekrolog-lodz/': { status: 410 } })
  assert.equal((await detail(gone.ctx(url, { slug }))).status, 410)
})

test('search filters are collapsed initially, but open for active searches', () => {
  const initial = { filters: { q: null, dzien: null, cmentarz: null }, upcoming: [], latest: [], results: null, unavailable: false, today: '2026-12-14' }
  assert.ok(renderHub(initial).includes('<details class="ob-search-toggle">'))
  assert.ok(renderHub({ ...initial, filters: { ...initial.filters, q: 'Kowalski' }, results: [] }).includes('<details class="ob-search-toggle" open>'))
})


test('map route: real same-origin document, valid referrer and cooperative gestures', async () => {
  const { onRequestGet } = await import('../../functions/nekrologi-lodz/_map.ts')
  const response = onRequestGet({ request: new Request('https://nekrolog-lodz.com/nekrologi-lodz/_map?lat=51.78748&lng=19.48917&approximate=0') })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('referrer-policy'), 'strict-origin-when-cross-origin')
  assert.equal(response.headers.get('x-frame-options'), 'SAMEORIGIN')
  assert.ok(response.headers.get('content-security-policy')?.includes("frame-ancestors 'self'"))
  const html = await response.text()
  assert.ok(html.includes('var center=[51.78748,19.48917]'))
  assert.ok(html.includes('gestureHandling:touch'))
  assert.ok(html.includes('Użyj dwóch palców, aby przesunąć mapę'))
  assert.ok(html.includes('https://tile.openstreetmap.org/{z}/{x}/{y}.png'))
  assert.ok(html.includes("referrerPolicy:'strict-origin-when-cross-origin'"))
  for (const q of ['', 'lat=NaN&lng=19', 'lat=91&lng=19', 'lat=51&lng=181', 'lat=51&lng=%3Cscript%3E']) {
    assert.equal(onRequestGet({ request: new Request('https://nekrolog-lodz.com/nekrologi-lodz/_map?' + q) }).status, 400)
  }
})


test('fixed lists share a bounded cache across home, directory and cemetery; search and errors are not cached', async () => {
  const stored = new Map<string, Response>()
  const previous = (globalThis as any).caches
  ;(globalThis as any).caches = { default: {
    match: async (key: Request) => stored.get(key.url)?.clone(),
    put: async (key: Request, value: Response) => { stored.set(key.url, value.clone()) },
  } }
  try {
    const s = setup({
      'sort=funeral_asc': { status: 200, body: { data: [ITEM] } },
      'sort=published_desc': { status: 200, body: { data: [ITEM, ITEM2] } },
      '/sitemap': { status: 200, body: { data: [] } },
    })
    const now = new Date('2026-12-14T08:00:00Z')
    await loadHome(s.env, now)
    await loadHub(s.env, { q: null, dzien: null, cmentarz: null }, now)
    await loadCemetery(s.env, 'doly', now)
    assert.equal(s.calls.length, 2)
    assert.equal(stored.size, 2)
    assert.ok([...stored.values()].every((r) => r.headers.get('cache-control') === 'public, max-age=30'))
    await sitemapObituaries(s.env)
    await sitemapObituaries(s.env)
    assert.equal(s.calls.length, 3)
    const search = { sort: 'published_desc', limit: '50', q: 'Fikcyjny' }
    await listObituaries(s.env, search)
    await listObituaries(s.env, search)
    assert.equal(s.calls.length, 5)
    assert.equal(stored.size, 3)
    stored.clear()
    const failing = setup({ 'sort=published_desc': { status: 503 } })
    const fixed = { sort: 'published_desc', limit: '50' }
    assert.equal((await listObituaries(failing.env, fixed)).kind, 'error')
    assert.equal((await listObituaries(failing.env, fixed)).kind, 'error')
    assert.equal(failing.calls.length, 2)
    assert.equal(stored.size, 0)
  } finally {
    if (previous === undefined) delete (globalThis as any).caches
    else (globalThis as any).caches = previous
  }
})
