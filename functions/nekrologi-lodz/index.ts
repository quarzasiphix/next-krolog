// Server-render the obituary hub for crawlers and visitors without JS.
// The same renderer supplies a no-store JSON fragment for post-hydration refresh.
import { listObituaries, todayInPoland, type ObituaryEnv } from '../_lib/obituaryApi'
import { injectPage, renderHub } from '../_lib/obituaryHtml'
import { cachedFresh, remember } from '../_lib/edgeCache'
import { htmlHeaders } from '../_lib/headers'

type Ctx = { request: Request; env: ObituaryEnv; waitUntil(p: Promise<unknown>): void }

async function loadHub(env: ObituaryEnv, q: string | null) {
  if (q) {
    const r = await listObituaries(env, { q, limit: '30' })
    const unavailable = r.kind === 'error'
    return { unavailable, html: renderHub({ q, upcoming: [], latest: [], results: unavailable ? null : r.kind === 'ok' ? r.data : [], unavailable }) }
  }

  const [up, latest] = await Promise.all([
    listObituaries(env, { sort: 'funeral_asc', funeral_from: todayInPoland(), limit: '20' }),
    listObituaries(env, { sort: 'published_desc', limit: '12' }),
  ])
  const unavailable = up.kind === 'error' || latest.kind === 'error'
  return { unavailable, html: renderHub({
    q: null,
    upcoming: up.kind === 'ok' ? up.data : [],
    latest: latest.kind === 'ok' ? latest.data : [],
    results: null,
    unavailable,
  }) }
}

export const onRequestGet = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx
  const url = new URL(request.url)
  if (url.pathname !== '/nekrologi-lodz') return Response.redirect(`${url.origin}/nekrologi-lodz${url.search}`, 301)
  const rawQ = (url.searchParams.get('q') ?? '').trim().slice(0, 60)
  const q = rawQ.length >= 2 ? rawQ : null
  const live = url.searchParams.get('live') === '1'

  // Client refresh is a distinct, uncacheable representation; ordinary page URLs
  // keep their existing canonical/search behavior.
  if (live) {
    const headers = htmlHeaders(request, {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex',
    })
    if ([...url.searchParams.keys()].some(k => k !== 'q' && k !== 'live')) {
      return new Response(JSON.stringify({ error: 'invalid_query' }), { status: 400, headers })
    }
    const result = await loadHub(env, q)
    return new Response(JSON.stringify(result), { status: result.unavailable ? 503 : 200, headers })
  }

  if ([...url.searchParams.keys()].some(k => k !== 'q') || (url.searchParams.has('q') && !q)) {
    return Response.redirect(`${url.origin}/nekrologi-lodz${q ? `?q=${encodeURIComponent(q)}` : ''}`, 301)
  }

  const fresh = await cachedFresh(request.url)
  if (fresh) return fresh

  const [assetRes, result] = await Promise.all([
    env.ASSETS.fetch(new Request(new URL('/nekrologi-lodz', request.url).toString())),
    loadHub(env, q),
  ])
  const shell = await assetRes.text()
  const page = injectPage(shell, { slot: 'hub', html: result.html })
  const headers = htmlHeaders(request, { 'cache-control': 'public, max-age=60', ...(q ? { 'x-robots-tag': 'noindex' } : {}) })
  if (assetRes.ok && !result.unavailable) ctx.waitUntil(remember(request.url, page, headers))
  return new Response(page, { status: assetRes.ok ? 200 : 500, headers: result.unavailable ? { ...headers, 'cache-control': 'no-store' } : headers })
}
