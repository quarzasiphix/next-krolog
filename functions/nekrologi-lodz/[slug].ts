// /nekrologi-lodz/<slug>: render the public obituary into the static Next shell.
// The initial HTML is also supplied to the hydration component, which revalidates it.
import { getObituary, type ObituaryEnv } from '../_lib/obituaryApi'
import { detailHead, injectPage, seedDetail, renderDetail, renderGone, renderMissing, renderUnavailable } from '../_lib/obituaryHtml'
import { cachedFresh, forget, remember } from '../_lib/edgeCache'
import { htmlHeaders } from '../_lib/headers'

const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/

type Ctx = { request: Request; env: ObituaryEnv; params: { slug?: string | string[] }; waitUntil(p: Promise<unknown>): void }

async function shell(env: ObituaryEnv, request: Request): Promise<string> {
  const res = await env.ASSETS.fetch(new Request(new URL('/nekrologi-szablon', request.url).toString()))
  return res.ok ? res.text() : '<!DOCTYPE html><html lang="pl"><head><title>Nekrolog Łódź</title></head><body><main><div data-obituary-slot="detail"></div></main></body></html>'
}

async function notFound(env: ObituaryEnv, request: Request): Promise<Response> {
  const res = await env.ASSETS.fetch(new Request(new URL('/404', request.url).toString()))
  return new Response(res.ok ? await res.text() : 'Nie znaleziono', { status: 404, headers: htmlHeaders(request, { 'cache-control': 'public, max-age=60' }) })
}

async function loadDetail(env: ObituaryEnv, slug: string, url: URL) {
  const r = await getObituary(env, slug)
  if (r.kind === 'ok') return { status: 200, html: renderDetail(r.data), head: detailHead(r.data) }
  const status = r.kind === 'gone' ? 410 : r.kind === 'missing' ? 404 : 503
  const label = status === 410 ? 'Nekrolog wycofany' : status === 404 ? 'Nie znaleziono nekrologu' : 'Nekrolog chwilowo niedostępny'
  return {
    status,
    html: status === 410 ? renderGone() : status === 404 ? renderMissing() : renderUnavailable(),
    head: { title: label + ' | Nekrolog Łódź', description: label + '.', canonical: url.origin + '/nekrologi-lodz', robots: 'noindex, follow', extra: '' },
  }
}

export const onRequestGet = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx
  const raw = Array.isArray(ctx.params.slug) ? ctx.params.slug[0] : ctx.params.slug
  const slug = (raw ?? '').toLowerCase()
  if (!SLUG_RE.test(slug) || slug.length > 120) return notFound(env, request)
  const url = new URL(request.url)
  const canonicalPath = '/nekrologi-lodz/' + slug
  const live = url.searchParams.get('live') === '1' && [...url.searchParams.keys()].length === 1
  if (raw !== slug || (url.search && !live)) return Response.redirect(url.origin + canonicalPath, 301)

  if (!live) {
    const fresh = await cachedFresh(request.url)
    if (fresh) return fresh
  }

  const result = await loadDetail(env, slug, url)
  if (result.status === 410 || result.status === 404) ctx.waitUntil(forget(url.origin + canonicalPath))
  const { extra, ...meta } = result.head
  const payload = { path: url.pathname, html: result.html, ...meta }

  if (live) {
    return new Response(JSON.stringify(payload), { status: result.status, headers: htmlHeaders(request, {
      'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex',
      ...(result.status === 503 ? { 'retry-after': '120' } : {}),
    }) })
  }

  if (result.status === 404) return notFound(env, request)
  const page = seedDetail(injectPage(await shell(env, request), { slot: 'detail', html: result.html, head: result.head }), payload)
  const headers = htmlHeaders(request, {
    'cache-control': result.status === 503 ? 'no-store' : 'public, max-age=60',
    ...(meta.robots.startsWith('noindex') ? { 'x-robots-tag': 'noindex' } : {}),
    ...(result.status === 503 ? { 'retry-after': '120' } : {}),
  })
  // Do not show a stale copy containing personal data during an API outage.
  if (result.status === 200) ctx.waitUntil(remember(request.url, page, headers))
  return new Response(page, { status: result.status, headers })
}
