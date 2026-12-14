// Cron-only mirror. Public traffic never invokes this worker. No private case APIs.
const SITE = 'nekrolog-lodz'
const API = 'https://api.ksiegai.pl/v1/public/obituaries'
const ORIGIN = 'https://nekrolog-lodz.com'
const SNAPSHOT = SITE + '/snapshot.json'
const SCHEMA = 'nekrolog-projection@1'
const KEY = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_RECORDS = 1000
const MAX_EXTERNAL = 48
const MAX_SVG = 4 * 1024 * 1024
const encoder = new TextEncoder()
const hash = async text => [...new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(text)))].map(b => b.toString(16).padStart(2,'0')).join('')
const same = (a,b) => JSON.stringify(a) === JSON.stringify(b)
const check = (v, msg) => { if (!v) throw new Error(msg) }
function validItem(i) {
  return i && typeof i.slug === 'string' && KEY.test(i.slug) && i.slug.length <= 120 &&
    typeof i.id === 'string' && KEY.test(i.id) && typeof i.name === 'string' &&
    typeof i.updated_at === 'string' && i.updated_at.length > 0 && i.ceremony && typeof i.ceremony === 'object'
}
function validDetail(d,i) {
  return d && d.id === i.id && d.slug === i.slug && d.updated_at === i.updated_at &&
    d.person && d.ceremony && d.burial && d.texts && d.presentation && d.business && d.robots
}
function mediaSource(detail) {
  const v = detail.klepsydra
  if (!v) return null
  const u = new URL(typeof v === 'string' ? v : v.url)
  const suffix = '/klepsydra/'
  const prefix = '/v1/public/obituaries/' + SITE + '/' + detail.slug + suffix
  check(u.origin === 'https://api.ksiegai.pl' && !u.search && !u.hash &&
    u.pathname.startsWith(prefix) && /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}\.svg$/.test(u.pathname.slice(prefix.length)),
    'Unsupported klepsydra source')
  return u.href
}
function localize(detail, mediaKey) {
  if (!mediaKey) return detail
  const url = ORIGIN + '/nekrolog-media/' + mediaKey.slice((SITE + '/media/').length)
  return { ...detail, klepsydra: typeof detail.klepsydra === 'string' ? url : { ...detail.klepsydra, url } }
}
async function loadJSON(bucket,key) {
  const o = await bucket.get(key)
  return o ? await o.json() : null
}
export async function synchronize(bucket, fetcher = fetch, now = Date.now()) {
  const oldObject = await bucket.get(SNAPSHOT)
  const old = oldObject ? await oldObject.json() : null
  check(!old || (old.schema === SCHEMA && old.site === SITE), 'Invalid previous snapshot')
  let calls = 0
  async function request(url, accept) {
    check(++calls <= MAX_EXTERNAL, 'External request budget exceeded')
    const response = await fetcher(url, { headers: { accept, 'cache-control': 'no-cache' }, redirect: 'manual', signal: AbortSignal.timeout(6000), cf: { cacheTtl: 0 } })
    check(response.status < 300 || response.status >= 400, 'Unexpected source redirect')
    return response
  }
  async function json(url) {
    const res = await request(url, 'application/json')
    const body = await res.json()
    if (res.status === 404 && body?.error?.code === 'not_found') return null
    check(res.ok && body && body.data !== undefined, 'Source unavailable')
    return body
  }
  async function scan() {
    const records = [], seen = new Set(), cursors = new Set()
    let cursor = null
    do {
      const qs = new URLSearchParams({ site: SITE, sort: 'published_desc', limit: '50' })
      if (cursor) qs.set('cursor', cursor)
      const page = await json(API + '?' + qs)
      if (!page && !cursor) return { active: false, items: [], sitemap: [] }
      check(page && Array.isArray(page.data) && page.data.length <= 50, 'Invalid list page')
      for (const i of page.data) {
        check(validItem(i) && !seen.has(i.slug), 'Invalid or changing list')
        seen.add(i.slug); records.push(i)
      }
      check(records.length <= MAX_RECORDS, 'Projection record cap exceeded')
      cursor = page.meta?.next_cursor ?? null
      if (cursor) {
        check(typeof cursor === 'string' && /^\d{1,4}$/.test(cursor) && !cursors.has(cursor) && records.length < MAX_RECORDS, 'Invalid or oversized pagination')
        cursors.add(cursor)
      }
    } while (cursor)
    const map = await json(API + '/' + SITE + '/sitemap')
    check(map && Array.isArray(map.data) && map.data.every(i => i && seen.has(i.slug)), 'Invalid or changing sitemap')
    return { active: true, items: records, sitemap: map.data }
  }
  const first = await scan()
  const scanCalls = calls
  // Common case: the list and sitemap are identical to the last complete snapshot.
  // Refresh only the verification timestamp; no detail, SVG or second scan.
  if (old && old.active === first.active && same(old.records.map(r => r.item), first.items) && same(old.sitemap, first.sitemap)) {
    const saved = await bucket.put(SNAPSHOT, JSON.stringify({ ...old, checkedAt: now }), { onlyIf: { etagMatches: oldObject.etag } })
    return { status: saved ? 'ok' : 'concurrent_run', count: old.records.length, calls }
  }
  const staged = []
  const indexed = new Set(first.sitemap.map(i => i.slug))
  const previous = new Map((old?.records || []).map(r => [r.item.slug,r]))
  const records = []
  // Persistent private staging lets a large backfill span multiple bounded invocations.
  for (const item of first.items) {
    const fingerprint = await hash(JSON.stringify(item))
    const prior = previous.get(item.slug)
    let record = prior?.fingerprint === fingerprint ? prior : null
    if (record?.mediaKey && !(await bucket.head(record.mediaKey))) record = null
    if (!record) {
      const stageKey = SITE + '/staging/' + item.slug + '/' + fingerprint + '.json'
      record = await loadJSON(bucket, stageKey)
      if (record && (record.fingerprint !== fingerprint || record.item.slug !== item.slug)) record = null
      if (record?.mediaKey && !(await bucket.head(record.mediaKey))) record = null
      staged.push(stageKey)
      if (!record) {
        // Reserve enough external requests for a complete second scan and one detail + image.
        if (calls + scanCalls + 2 > MAX_EXTERNAL) return { status: 'backfill_pending', calls }
        const body = await json(API + '/' + SITE + '/' + item.slug)
        check(body && validDetail(body.data,item), 'Detail changed during synchronization')
        const detail = body.data
        const src = mediaSource(detail)
        let mediaKey = null
        if (src) {
          // Immutable private objects are keyed by both the published revision and source URL.
          const version = await hash(fingerprint + '\n' + src)
          mediaKey = SITE + '/media/' + item.slug + '/' + version + '.svg'
          if (!(await bucket.head(mediaKey))) {
            const res = await request(src, 'image/svg+xml')
            check(res.ok && res.headers.get('content-type')?.split(';')[0].trim() === 'image/svg+xml', 'Notice image unavailable')
            const declared = Number(res.headers.get('content-length') || 0)
            check(declared <= MAX_SVG && res.body, 'Notice image too large or empty')
            const reader = res.body.getReader()
            const chunks = []; let size = 0
            try {
              for (;;) {
                const {done,value} = await reader.read()
                if (done) break
                size += value.byteLength
                check(size <= MAX_SVG, 'Notice image too large')
                chunks.push(value)
              }
            } finally { await reader.cancel().catch(() => {}) }
            check(size > 0, 'Empty notice image')
            const bytes = new Uint8Array(size); let off = 0
            for (const chunk of chunks) { bytes.set(chunk,off); off += chunk.byteLength }
            await bucket.put(mediaKey, bytes, { httpMetadata: { contentType: 'image/svg+xml' } })
          }
        }
        record = { item, detail: localize(detail,mediaKey), fingerprint, mediaKey }
        await bucket.put(stageKey, JSON.stringify(record))
      }
    }
    // Sitemap is authoritative for time-based noindex changes, independent of the detail revision.
    records.push({ ...record, detail: { ...record.detail, robots: { ...record.detail.robots, index: indexed.has(item.slug) } } })
  }
  const second = await scan()
  check(same(first,second), 'Source changed during synchronization')
  const current = new Set(records.map(r => r.item.slug))
  const gone = [...new Set([...(old?.gone || []), ...(old?.records || []).filter(r => !current.has(r.item.slug)).map(r => r.item.slug)])].filter(s => !current.has(s))
  const snapshot = { schema: SCHEMA, site: SITE, checkedAt: now, active: first.active, records, gone, sitemap: first.sitemap }
  // Atomic compare-and-swap prevents an older concurrent run from overwriting a newer snapshot.
  const result = await bucket.put(SNAPSHOT, JSON.stringify(snapshot), { onlyIf: oldObject ? { etagMatches: oldObject.etag } : { etagDoesNotMatch: '*' } })
  if (!result) return { status: 'concurrent_run', calls }
  // All media remains private; removed/replaced files can no longer be fetched by the visitor route.
  const liveMedia = new Set(records.map(r => r.mediaKey).filter(Boolean))
  const retired = (old?.records || []).map(r => r.mediaKey).filter(k => k && !liveMedia.has(k))
  try {
    if (retired.length) await bucket.delete(retired)
    if (staged.length) await bucket.delete(staged)
  } catch { console.warn('Obituary projection private cleanup failed') }
  return { status: 'ok', count: records.length, calls }
}
export default {
  async scheduled(_event, env) {
    // No names, slugs, URLs or content in logs.
    try {
      const result = await synchronize(env.OBITUARY_PROJECTION)
      console.log('obituary projection', JSON.stringify(result))
    } catch (e) {
      console.error('obituary projection failed', e instanceof Error ? e.message : 'unknown')
      throw new Error('Obituary projection sync failed')
    }
  },
  fetch() { return new Response('Not found', { status: 404 }) },
}
