// /nekrologi-lodz/<slug>: one obituary from the KsięgaI API, rendered into the static shell /nekrologi-szablon.
// 200 page | 410 withdrawn (noindex) | 404 unknown | 503 outage (last good copy if there is one).
import { getObituary, type ObituaryEnv } from '../_lib/obituaryApi'
import { detailHead, injectPage, renderDetail, renderGone, renderUnavailable } from '../_lib/obituaryHtml'
import { cachedFresh, cachedLastGood, forget, remember } from '../_lib/edgeCache'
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

export const onRequestGet = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx
  const raw = Array.isArray(ctx.params.slug) ? ctx.params.slug[0] : ctx.params.slug
  const slug = (raw ?? '').toLowerCase()
  if (!SLUG_RE.test(slug) || slug.length > 120) return notFound(env, request)
  const url = new URL(request.url)
  // One canonical form: lowercase, no query string.
  if (raw !== slug || url.search) return Response.redirect(`${url.origin}/nekrologi-lodz/${slug}`, 301)

  const fresh = await cachedFresh(request.url)
  if (fresh) return fresh

  const r = await getObituary(env, slug)
  if (r.kind === 'ok') {
    const page = injectPage(await shell(env, request), { slot: 'detail', html: renderDetail(r.data), head: detailHead(r.data) })
    const headers = htmlHeaders(request, { 'cache-control': 'public, max-age=60', ...(r.data.robots.index ? {} : { 'x-robots-tag': 'noindex' }) })
    ctx.waitUntil(remember(request.url, page, headers))
    return new Response(page, { status: 200, headers })
  }
  if (r.kind === 'gone') {
    ctx.waitUntil(forget(request.url))
    const page = injectPage(await shell(env, request), {
      slot: 'detail', html: renderGone(),
      head: { title: 'Nekrolog wycofany | Nekrolog Łódź', description: 'Ten nekrolog został wycofany.', canonical: `${url.origin}/nekrologi-lodz`, robots: 'noindex, follow', extra: '' },
    })
    return new Response(page, { status: 410, headers: htmlHeaders(request, { 'cache-control': 'public, max-age=60', 'x-robots-tag': 'noindex' }) })
  }
  if (r.kind === 'missing') return notFound(env, request)

  const good = await cachedLastGood(request.url)
  if (good) return new Response(good.body, { status: 200, headers: { ...Object.fromEntries(good.headers), 'cache-control': 'no-store', 'x-obituary-stale': '1' } })
  const page = injectPage(await shell(env, request), {
    slot: 'detail', html: renderUnavailable(),
    head: { title: 'Nekrolog chwilowo niedostępny | Nekrolog Łódź', description: 'Nekrolog chwilowo niedostępny.', canonical: `${url.origin}/nekrologi-lodz`, robots: 'noindex, follow', extra: '' },
  })
  return new Response(page, { status: 503, headers: htmlHeaders(request, { 'cache-control': 'no-store', 'retry-after': '120', 'x-robots-tag': 'noindex' }) })
}
