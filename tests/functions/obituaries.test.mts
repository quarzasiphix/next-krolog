// Pages Functions for KsięgaI obituaries, with a mocked API and ASSETS. Fictional data only.
// Run: node --import ./tests/functions/resolve-ts.mjs --test tests/functions/
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { esc, injectPage, renderDetail, detailHead, pathFor, plDayDate, renderHub } from '../../functions/_lib/obituaryHtml.ts'
import { onRequestGet as detail } from '../../functions/nekrologi-lodz/[slug].ts'
import { onRequestGet as hub } from '../../functions/nekrologi-lodz/index.ts'
import { onRequestGet as sitemap, withObituaries } from '../../functions/sitemap-nekrologi.xml.ts'

const SHELL = '<!DOCTYPE html><html><head><title>Nekrolog | Nekrolog Łódź</title><meta name="description" content="Nekrolog"/><meta name="robots" content="noindex, follow"/></head><body><main><div data-obituary-slot="detail"></div></main></body></html>'
const HUB = '<!DOCTYPE html><html><head><title>Nekrologi Łódź</title></head><body><h1>Nekrologi Łódź</h1><div data-obituary-slot="hub" class="bg-black/95"></div><p>poradnik</p></body></html>'
const SITEMAP = '<?xml version="1.0"?><urlset><url><loc>https://nekrolog-lodz.com/nekrologi-lodz</loc></url></urlset>'

const OB = {
  id: 'a1b2c3d4e5f6', slug: 'testowy-fikcyjny-2026-12-14', url: 'https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14',
  canonical_url: 'https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14',
  person: { display_name: 'Testowy <script>alert(1)</script> Fikcyjny', first_name: 'Testowy', last_name: 'Fikcyjny', maiden_name: null, death_date: '2026-12-08', age: 85, age_text: 'w wieku 85 lat', died_verb: 'zmarł' },
  ceremony: { date: '2026-12-14', time: '11:00', kind: null, location: 'Kaplica "Przykładowa" & S-ka', location_address: null, start_location: null, extra: null },
  burial: { cemetery: 'Cmentarz Testowy', cemetery_address: null, city: 'Łódź', kind: null },
  texts: { intro: null, body: 'Linia 1\n\nLinia <b>2</b>', family_message: 'Pogrążona w smutku rodzina', closing: null },
  presentation: { style: 'religious', symbol: 'cross' },
  business: { name: 'Zakład Testowy', phone: '+48 600 000 000', url: 'https://example.test' },
  robots: { index: true }, published_at: '2026-12-10T10:00:00Z', updated_at: '2026-12-10T10:00:00Z',
}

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
  const env = {
    OBITUARY_API_BASE: 'https://api.test/v1/public/obituaries',
    ASSETS: {
      fetch: async (r: Request | string) => {
        const p = new URL(typeof r === 'string' ? r : r.url).pathname
        if (p === '/nekrologi-szablon') return new Response(SHELL)
        if (p === '/nekrologi-lodz') return new Response(HUB)
        if (p === '/sitemap-nekrologi.xml') return new Response(SITEMAP, { headers: { 'content-type': 'application/xml' } })
        return new Response('<html>404</html>', { status: 404 })
      },
    },
  }
  const waits: Promise<unknown>[] = []
  return { env, calls, ctx: (url: string, params: Record<string, string> = {}) => ({ request: new Request(url), env, params, waitUntil: (p: Promise<unknown>) => { waits.push(p) } }) }
}

test('escaping: names, places and texts never become markup', () => {
  const html = renderDetail(OB)
  assert.ok(!html.includes('<script>alert(1)'))
  assert.ok(html.includes('Testowy &lt;script&gt;alert(1)&lt;/script&gt; Fikcyjny'))
  assert.ok(html.includes('Kaplica &quot;Przykładowa&quot; &amp; S-ka'))
  assert.ok(html.includes('Linia &lt;b&gt;2&lt;/b&gt;'))
  assert.equal(esc(`<a href='x'>`), '&lt;a href=&#39;x&#39;&gt;')
  const head = detailHead(OB)
  assert.ok(!head.extra.includes('</script><'), 'JSON-LD cannot close its script tag early')
  assert.ok(head.extra.includes('\\u003cscript'))
})

test('injection keeps $ patterns literal and replaces head tags', () => {
  const page = injectPage(SHELL, { slot: 'detail', html: '<p>$& $1</p>', head: { title: 'A $& B', description: 'd', canonical: 'https://x/y', robots: 'index, follow', extra: '' } })
  assert.ok(page.includes('<p>$& $1</p>'))
  assert.ok(page.includes('<title>A $&amp; B</title>'))
  assert.equal((page.match(/name="robots"/g) ?? []).length, 1)
  assert.ok(page.includes('content="index, follow"'))
})

test('paths and dates', () => {
  assert.equal(pathFor('jan-kowalski-2026-12-14'), '/nekrologi-lodz/jan-kowalski-2026-12-14')
  assert.equal(pathFor('javascript:alert(1)'), '/nekrologi-lodz')
  assert.equal(plDayDate('2026-12-14'), 'poniedziałek, 14 grudnia 2026')
})

test('detail 200: obituary in the shell, canonical, cache, security headers', async () => {
  const s = setup({ '/nekrolog-lodz/testowy-fikcyjny-2026-12-14': { status: 200, body: { data: OB } } })
  const res = await detail(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14', { slug: 'testowy-fikcyjny-2026-12-14' }))
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.ok(html.includes('Cmentarz Testowy'))
  assert.ok(html.includes('<link rel="canonical" href="https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14">'))
  assert.ok(html.includes('content="index, follow"') && !html.includes('noindex'))
  assert.equal(res.headers.get('x-frame-options'), 'DENY')
  assert.equal(res.headers.get('cache-control'), 'public, max-age=60')
  assert.equal(res.headers.get('x-robots-tag'), null)
})

test('detail: robots.index=false gives noindex', async () => {
  const s = setup({ '/nekrolog-lodz/': { status: 200, body: { data: { ...OB, robots: { index: false } } } } })
  const res = await detail(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14', { slug: 'testowy-fikcyjny-2026-12-14' }))
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
  assert.ok((await res.text()).includes('content="noindex, follow"'))
})

test('detail 410 after withdrawal: no personal data, noindex', async () => {
  const s = setup({ '/nekrolog-lodz/': { status: 410, body: { error: { code: 'gone' } } } })
  const res = await detail(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14', { slug: 'testowy-fikcyjny-2026-12-14' }))
  assert.equal(res.status, 410)
  const html = await res.text()
  assert.ok(html.includes('wycofany'))
  assert.ok(!html.includes('Testowy'))
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
})

test('detail: unknown 404, outage 503 (never 404), bad slug never reaches the API, uppercase redirects', async () => {
  let s = setup({ '/nekrolog-lodz/': { status: 404 } })
  assert.equal((await detail(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/nie-ma-takiego', { slug: 'nie-ma-takiego' }))).status, 404)
  s = setup({ '/nekrolog-lodz/': 'throw' })
  const down = await detail(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14', { slug: 'testowy-fikcyjny-2026-12-14' }))
  assert.equal(down.status, 503)
  assert.equal(down.headers.get('retry-after'), '120')
  s = setup({ '/nekrolog-lodz/': { status: 502 } })
  assert.equal((await detail(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/a-b', { slug: 'a-b' }))).status, 503)
  s = setup({})
  assert.equal((await detail(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/..%2F..', { slug: '../..' }))).status, 404)
  assert.equal(s.calls.length, 0)
  const r = await detail(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz/Jan-Kowalski', { slug: 'Jan-Kowalski' }))
  assert.equal(r.status, 301)
  assert.equal(r.headers.get('location'), 'https://nekrolog-lodz.com/nekrologi-lodz/jan-kowalski')
})

test('preview deployments are noindex', async () => {
  const s = setup({ '/nekrolog-lodz/': { status: 200, body: { data: OB } } })
  const res = await detail(s.ctx('https://abc.next-krolog.pages.dev/nekrologi-lodz/testowy-fikcyjny-2026-12-14', { slug: 'testowy-fikcyjny-2026-12-14' }))
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
})

const ITEM = { id: 'a1b2c3d4e5f6', slug: 'testowy-fikcyjny-2026-12-14', url: OB.url, name: 'Testowy Fikcyjny', death_date: '2026-12-08', age: 85, died_verb: 'zmarł', ceremony: { date: '2026-12-14', time: '11:00', location: 'Kaplica' }, cemetery: 'Cmentarz Testowy', city: 'Łódź' }

test('hub: lists filled into the static page; site key and sort sent', async () => {
  const s = setup({ 'sort=funeral_asc': { status: 200, body: { data: [ITEM] } }, 'sort=published_desc': { status: 200, body: { data: [ITEM] } } })
  const res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz'))
  assert.equal(res.status, 200)
  const html = await res.text()
  assert.ok(html.includes('Najbliższe pogrzeby') && html.includes('href="/nekrologi-lodz/testowy-fikcyjny-2026-12-14"'))
  assert.ok(html.includes('<p>poradnik</p>'), 'the guide content stays')
  assert.ok(s.calls.every((u) => u.includes('site=nekrolog-lodz')))
  assert.ok(s.calls.some((u) => /funeral_from=\d{4}-\d{2}-\d{2}/.test(u)))
})

test('hub: missing channel gives an empty board; outage gives a notice, not an empty list', async () => {
  let s = setup({})
  assert.ok((await (await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz'))).text()).includes('Nie ma jeszcze opublikowanych nekrologów.'))
  s = setup({ 'obituaries?': 'throw' })
  const res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz'))
  const html = await res.text()
  assert.ok(html.includes('chwilowo niedostępna'))
  assert.ok(!html.includes('Nie ma jeszcze opublikowanych'))
  assert.equal(res.headers.get('cache-control'), 'no-store')
})

test('hub search: q sent, results noindex, other params redirect', async () => {
  const s = setup({ 'q=Fikc': { status: 200, body: { data: [ITEM] } } })
  const res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?q=Fikc'))
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
  assert.ok((await res.text()).includes('Wyniki wyszukiwania'))
  const r = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?utm_source=x'))
  assert.equal(r.status, 301)
  assert.equal(r.headers.get('location'), 'https://nekrolog-lodz.com/nekrologi-lodz')
  assert.ok(renderHub({ q: '"><x', upcoming: [], latest: [], results: [], unavailable: false }).includes('value="&quot;&gt;&lt;x"'))
})

test('sitemap: obituaries added; outage keeps the static sitemap', async () => {
  let s = setup({ '/nekrolog-lodz/sitemap': { status: 200, body: { data: [{ slug: 'testowy-fikcyjny-2026-12-14', url: OB.url, lastmod: '2026-12-10T10:00:00Z' }, { slug: 'Bad Slug', url: 'x', lastmod: null }] } } })
  const xml = await (await sitemap({ request: new Request('https://nekrolog-lodz.com/sitemap-nekrologi.xml'), env: s.env } as never)).text()
  assert.ok(xml.includes('<loc>https://nekrolog-lodz.com/nekrologi-lodz/testowy-fikcyjny-2026-12-14</loc><lastmod>2026-12-10T10:00:00Z</lastmod>'))
  assert.equal((xml.match(/<url>/g) ?? []).length, 2)
  s = setup({ '/nekrolog-lodz/sitemap': 'throw' })
  assert.equal(await (await sitemap({ request: new Request('https://nekrolog-lodz.com/sitemap-nekrologi.xml'), env: s.env } as never)).text(), SITEMAP)
  assert.equal(withObituaries('<x/>', [{ slug: 'a', lastmod: null }]), '<x/>')
})

test('live refresh uses fresh API data, no page shell, no cache and noindex', async () => {
  const s = setup({ 'sort=funeral_asc': { status: 200, body: { data: [ITEM] } }, 'sort=published_desc': { status: 200, body: { data: [ITEM] } } })
  const res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?live=1'))
  assert.equal(res.status, 200)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  assert.equal(res.headers.get('x-robots-tag'), 'noindex')
  const body = await res.json()
  assert.ok(body.html.includes('Testowy Fikcyjny'))
  assert.ok(!body.html.includes('<!DOCTYPE html>'))
  assert.equal(s.calls.length, 2)

  const empty = setup({ 'obituaries?': { status: 200, body: { data: [] } } })
  const next = await (await hub(empty.ctx('https://nekrolog-lodz.com/nekrologi-lodz?live=1'))).json()
  assert.ok(!next.html.includes('Testowy Fikcyjny'))
  assert.ok(next.html.includes('Nie ma jeszcze opublikowanych nekrologów.'))
})

test('live search preserves the query; outage returns a 503 without stale entries', async () => {
  let s = setup({ 'q=Fikc': { status: 200, body: { data: [ITEM] } } })
  const found = await (await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?live=1&q=Fikc'))).json()
  assert.ok(found.html.includes('Wyniki wyszukiwania'))
  assert.ok(found.html.includes('Testowy Fikcyjny'))
  assert.equal(s.calls.length, 1)
  s = setup({ 'obituaries?': 'throw' })
  const res = await hub(s.ctx('https://nekrolog-lodz.com/nekrologi-lodz?live=1'))
  assert.equal(res.status, 503)
  assert.equal(res.headers.get('cache-control'), 'no-store')
  const body = await res.json()
  assert.ok(body.unavailable)
  assert.ok(body.html.includes('chwilowo niedostępna'))
  assert.ok(!body.html.includes('Testowy Fikcyjny'))
})

test('detail hydration seed contains exactly the rendered obituary and cannot close its script', async () => {
  const s = setup({ '/nekrolog-lodz/': { status: 200, body: { data: OB } } })
  const path = '/nekrologi-lodz/' + OB.slug
  const res = await detail(s.ctx('https://nekrolog-lodz.com' + path, { slug: OB.slug }))
  const html = await res.text()
  const match = html.match(/<script>window\.__NEKROLOG_DETAIL__=([\s\S]*?);<\/script>/)
  assert.ok(match, 'bootstrap runs before hydration')
  const seed = JSON.parse(match[1])
  assert.equal(seed.path, path)
  assert.equal(seed.html, renderDetail(OB))
  assert.equal(seed.title, detailHead(OB).title)
  assert.ok(!match[1].includes('<'), 'literal less-than never enters script JSON')
  assert.ok(html.includes('data-obituary-slot="detail">' + seed.html))
})

test('detail live refresh returns the same markup and removes withdrawn or missing notices', async () => {
  const path = '/nekrologi-lodz/' + OB.slug
  const url = 'https://nekrolog-lodz.com' + path + '?live=1'
  for (const status of [200, 410, 404, 503]) {
    const s = setup({ '/nekrolog-lodz/': { status, body: status === 200 ? { data: OB } : {} } })
    const res = await detail(s.ctx(url, { slug: OB.slug }))
    assert.equal(res.status, status)
    assert.equal(res.headers.get('cache-control'), 'no-store')
    assert.equal(res.headers.get('x-robots-tag'), 'noindex')
    const body = await res.json()
    assert.equal(body.path, path)
    assert.equal(s.calls.length, 1)
    if (status === 200) assert.equal(body.html, renderDetail(OB))
    else {
      assert.ok(!body.html.includes('Testowy'))
      assert.equal(body.robots, 'noindex, follow')
    }
  }
})

test('memorial design separates time, ceremony and burial and gives each place its own map link', () => {
  const html = renderDetail({
    ...OB,
    ceremony: { ...OB.ceremony, time: '11:00:00', location_address: 'ul. Testowa 1' },
    burial: { ...OB.burial, cemetery_address: 'ul. Fikcyjna 2' },
  })
  assert.ok(html.includes('Informacje o pogrzebie'))
  assert.ok(html.includes('Miejsce ceremonii'))
  assert.ok(html.includes('Data pogrzebu'))
  assert.ok(html.includes('<strong>11:00</strong>'))
  assert.equal((html.match(/google\.com\/maps\/search/g) ?? []).length, 2)
  assert.ok(html.includes('data-share'))
  assert.ok(html.includes('Udostępnij nekrolog'))
})

test('incomplete secular notices do not invent dates, symbols or locations', () => {
  const html = renderDetail({
    ...OB, presentation: { style: 'secular', symbol: null },
    ceremony: { date: null, time: null, kind: null, location: null, location_address: null, start_location: null, extra: null },
    burial: { cemetery: null, cemetery_address: null, city: null, kind: null },
  })
  assert.ok(html.includes('Nie podano jeszcze szczegółów uroczystości.'))
  assert.ok(!html.includes('✝'))
  assert.ok(!html.includes('google.com/maps/search'))
})
