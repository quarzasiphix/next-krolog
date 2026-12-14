// /nekrologi-lodz/<slug>: one obituary from the KsięgaI API.
//   <slug>       HTML, rendered into the static shell /nekrologi-szablon (complete in the first response)
//   <slug>.md    Markdown copy       <slug>.json  JSON copy (docs/OBITUARY-PUBLIC-CONTRACT.md)
//   <slug>.ics   calendar file (Europe/Warsaw)
// Status: 200 | 410 withdrawn (no personal data) | 404 unknown | 503 outage (the last good HTML copy if there is one).
import { getObituary, type ObituaryEnv } from '../_lib/obituaryApi'
import { detailHead, injectPage, plainHead, renderDetail, renderGone, renderMissing, renderUnavailable, renderNoticePrint } from '../_lib/obituaryHtml'
import { obituaryIcs, obituaryJson, obituaryMarkdown } from '../_lib/obituaryData'
import { BASE_PATH, SLUG_RE, toView } from '../_lib/obituaryModel'
import { cachedFresh, cachedLastGood, forget, remember } from '../_lib/edgeCache'
import { snapshotEnabled } from '../_lib/obituaryProjection'
import { dataHeaders, htmlHeaders } from '../_lib/headers'
import { shell } from '../_lib/shell'

type Ctx = { request: Request; env: ObituaryEnv; params: { slug?: string | string[] }; waitUntil(p: Promise<unknown>): void }
type Format = 'html' | 'md' | 'json' | 'ics' | 'klepsydra'

async function notFound(env: ObituaryEnv, request: Request): Promise<Response> {
  const page = injectPage(await shell(env, request), {
    slot: 'detail', html: renderMissing(),
    head: plainHead('Nie znaleziono nekrologu', 'Nie znaleziono nekrologu.', `${new URL(request.url).origin}${BASE_PATH}`, 'noindex, follow'),
  })
  return new Response(page, { status: 404, headers: htmlHeaders(request, { 'cache-control': 'public, max-age=60', 'x-robots-tag': 'noindex' }) })
}

function parse(raw: string): { slug: string; format: Format } {
  const m = /^(.*?)\.(md|json|ics|klepsydra)$/.exec(raw)
  return m ? { slug: m[1], format: m[2] as Format } : { slug: raw, format: 'html' }
}

export const onRequestGet = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx
  const raw = Array.isArray(ctx.params.slug) ? ctx.params.slug[0] : (ctx.params.slug ?? '')
  const url = new URL(request.url)
  // /nekrologi-lodz/index.md and /index.json: the directory's copies live at /nekrologi-lodz.md and .json.
  if (raw === 'index.md' || raw === 'index.json') return Response.redirect(`${url.origin}${BASE_PATH}.${raw.split('.')[1]}`, 301)

  const { slug: rawSlug, format } = parse(raw)
  const slug = rawSlug.toLowerCase()
  if (!SLUG_RE.test(slug) || slug.length > 120) return format === 'html' ? notFound(env, request) : new Response('Not found', { status: 404 })
  const suffix = format === 'html' ? '' : `.${format}`
  const canonicalPath = `${BASE_PATH}/${slug}`
  // One form per resource: lowercase, no query string (old ?live=1 refresh calls included).
  if (rawSlug !== slug || url.search) return Response.redirect(`${url.origin}${canonicalPath}${suffix}`, 301)

  if (format === 'html') {
    const fresh = snapshotEnabled(env) ? null : await cachedFresh(request.url)
    if (fresh) return fresh
  }

  const r = await getObituary(env, slug)
  const canonical = `${url.origin}${canonicalPath}`

  if (r.kind === 'ok') {
    const view = toView(r.data)
    const noindex = view.indexable ? {} : { 'x-robots-tag': 'noindex' }
    if (format === 'klepsydra') {
      const page = renderNoticePrint(view)
      return new Response(page || 'Klepsydra nie jest dostępna.', { status: page ? 200 : 404, headers: htmlHeaders(request, { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' }) })
    }
    if (format === 'json') return new Response(JSON.stringify(obituaryJson(view)), { headers: dataHeaders(request, 'json', view.url, { 'cache-control': 'public, max-age=60' }) })
    if (format === 'md') return new Response(obituaryMarkdown(view), { headers: dataHeaders(request, 'md', view.url, { 'cache-control': 'public, max-age=60' }) })
    if (format === 'ics') {
      const ics = obituaryIcs(view)
      if (!ics) return new Response('Brak terminu uroczystości.', { status: 404, headers: dataHeaders(request, 'md', view.url) })
      return new Response(ics, { headers: dataHeaders(request, 'ics', view.url, { 'cache-control': 'public, max-age=60', 'content-disposition': `attachment; filename="pogrzeb-${slug}.ics"` }) })
    }
    const page = injectPage(await shell(env, request), { slot: 'detail', html: renderDetail(view), head: detailHead(view) })
    const headers = htmlHeaders(request, { 'cache-control': 'public, max-age=60', ...noindex })
    if (!snapshotEnabled(env)) ctx.waitUntil(remember(request.url, page, headers))
    return new Response(page, { status: 200, headers })
  }

  if (r.kind === 'gone') {
    // Withdrawn: remove every cached copy here; the API keeps answering 410, so no copy comes back.
    ctx.waitUntil(forget(canonical))
    if (format !== 'html') return new Response(JSON.stringify({ error: 'gone' }), { status: 410, headers: dataHeaders(request, 'json', null, { 'cache-control': 'public, max-age=60' }) })
    const page = injectPage(await shell(env, request), { slot: 'detail', html: renderGone(), head: plainHead('Nekrolog wycofany', 'Ten nekrolog został wycofany.', `${url.origin}${BASE_PATH}`, 'noindex, follow') })
    return new Response(page, { status: 410, headers: htmlHeaders(request, { 'cache-control': 'public, max-age=60', 'x-robots-tag': 'noindex' }) })
  }

  if (r.kind === 'missing') {
    ctx.waitUntil(forget(canonical))
    return format === 'html' ? notFound(env, request) : new Response(JSON.stringify({ error: 'not_found' }), { status: 404, headers: dataHeaders(request, 'json', null) })
  }

  // Outage: never "not found", never an empty page in place of a valid one.
  if (format !== 'html') return new Response(JSON.stringify({ error: 'unavailable' }), { status: 503, headers: dataHeaders(request, 'json', null, { 'cache-control': 'no-store', 'retry-after': '120' }) })
  const good = snapshotEnabled(env) ? null : await cachedLastGood(request.url)
  if (good) return new Response(good.body, { status: 200, headers: { ...Object.fromEntries(good.headers), 'cache-control': 'no-store', 'x-obituary-stale': '1' } })
  const page = injectPage(await shell(env, request), { slot: 'detail', html: renderUnavailable(), head: plainHead('Nekrolog chwilowo niedostępny', 'Nekrolog chwilowo niedostępny.', `${url.origin}${BASE_PATH}`, 'noindex, follow') })
  return new Response(page, { status: 503, headers: htmlHeaders(request, { 'cache-control': 'no-store', 'retry-after': '120', 'x-robots-tag': 'noindex' }) })
}
