// /nekrologi-lodz: the static guide page built by Next, with the live list from KsięgaI put into its slot
// (upcoming funerals, latest obituaries, ?q= name search that works without JavaScript).
// Channel not set up yet (API 404): the static page as it is. API down: the page with a short notice.
import { listObituaries, todayInPoland, type ObituaryEnv } from '../_lib/obituaryApi'
import { injectPage, renderHub } from '../_lib/obituaryHtml'
import { cachedFresh, remember } from '../_lib/edgeCache'
import { htmlHeaders } from '../_lib/headers'

type Ctx = { request: Request; env: ObituaryEnv; waitUntil(p: Promise<unknown>): void }

export const onRequestGet = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx
  const url = new URL(request.url)
  if (url.pathname !== '/nekrologi-lodz') return Response.redirect(`${url.origin}/nekrologi-lodz${url.search}`, 301)
  const rawQ = (url.searchParams.get('q') ?? '').trim().slice(0, 60)
  const q = rawQ.length >= 2 ? rawQ : null
  // Only ?q= is a real variant; anything else is the plain page.
  if ([...url.searchParams.keys()].some((k) => k !== 'q') || (url.searchParams.has('q') && !q)) {
    return Response.redirect(`${url.origin}/nekrologi-lodz${q ? `?q=${encodeURIComponent(q)}` : ''}`, 301)
  }

  const fresh = await cachedFresh(request.url)
  if (fresh) return fresh

  const assetRes = await env.ASSETS.fetch(new Request(new URL('/nekrologi-lodz', request.url).toString()))
  const shell = await assetRes.text()

  let html: string | null
  let unavailable = false
  if (q) {
    const r = await listObituaries(env, { q, limit: '30' })
    unavailable = r.kind === 'error' || r.kind === 'gone'
    html = r.kind === 'ok' ? renderHub({ q, upcoming: [], latest: [], results: r.data, unavailable: false })
      : r.kind === 'missing' ? null : renderHub({ q, upcoming: [], latest: [], results: null, unavailable: true })
  } else {
    const [up, latest] = await Promise.all([
      listObituaries(env, { sort: 'funeral_asc', funeral_from: todayInPoland(), limit: '20' }),
      listObituaries(env, { sort: 'published_desc', limit: '12' }),
    ])
    unavailable = up.kind === 'error' || latest.kind === 'error'
    if (up.kind === 'missing' && latest.kind === 'missing') html = null
    else if (unavailable) html = renderHub({ q: null, upcoming: [], latest: [], results: null, unavailable: true })
    else html = renderHub({ q: null, upcoming: up.kind === 'ok' ? up.data : [], latest: latest.kind === 'ok' ? latest.data : [], results: null, unavailable: false })
  }

  const page = html ? injectPage(shell, { slot: 'hub', html }) : shell
  // Search results are not indexed; the plain hub keeps the page's own robots tag.
  const headers = htmlHeaders(request, { 'cache-control': 'public, max-age=60', ...(q ? { 'x-robots-tag': 'noindex' } : {}) })
  if (assetRes.ok && !unavailable) ctx.waitUntil(remember(request.url, page, headers))
  return new Response(page, { status: assetRes.ok ? 200 : 500, headers: unavailable ? { ...headers, 'cache-control': 'no-store' } : headers })
}
