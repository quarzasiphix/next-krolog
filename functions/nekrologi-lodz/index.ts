// /nekrologi-lodz: the static page built by Next (heading, guide, FAQ) with the live directory put into its
// `hub` slot. Filters (?q, ?dzien, ?cmentarz) work without JavaScript; filtered views are noindex and canonical
// to the plain page, so they cannot multiply indexable URLs. Unknown parameters redirect to the clean URL.
// Channel not set up (API 404): the static page as it is. API down: the page with a short notice, never cached.
import { injectPage, renderHub } from '../_lib/obituaryHtml'
import { hasFilters, loadHub, readFilters } from '../_lib/hub'
import type { ObituaryEnv } from '../_lib/obituaryApi'
import { cachedFresh, remember } from '../_lib/edgeCache'
import { snapshotEnabled } from '../_lib/obituaryProjection'
import { htmlHeaders } from '../_lib/headers'

type Ctx = { request: Request; env: ObituaryEnv; waitUntil(p: Promise<unknown>): void }

export const onRequestGet = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx
  const url = new URL(request.url)
  if (url.pathname !== '/nekrologi-lodz') return Response.redirect(`${url.origin}/nekrologi-lodz${url.search}`, 301)
  const { filters, clean, valid } = readFilters(url)
  if (!valid) return Response.redirect(`${url.origin}/nekrologi-lodz${clean ? `?${clean}` : ''}`, 301)

  const fresh = snapshotEnabled(env) ? null : await cachedFresh(request.url)
  if (fresh) return fresh

  const [assetRes, data] = await Promise.all([
    env.ASSETS.fetch(new Request(new URL('/nekrologi-lodz', request.url).toString())),
    loadHub(env, filters),
  ])
  const shell = await assetRes.text()
  const page = data.missing ? shell : injectPage(shell, { slot: 'hub', html: renderHub({ filters, ...data }) })
  const filtered = hasFilters(filters)
  const headers = htmlHeaders(request, {
    'cache-control': data.unavailable ? 'no-store' : 'public, max-age=60',
    ...(filtered ? { 'x-robots-tag': 'noindex, follow' } : {}),
  })
  if (assetRes.ok && !data.unavailable) if (!snapshotEnabled(env)) ctx.waitUntil(remember(request.url, page, headers))
  return new Response(page, { status: snapshotEnabled(env) && data.unavailable ? 503 : assetRes.ok ? 200 : 500, headers })
}
