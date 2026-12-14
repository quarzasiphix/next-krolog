// /: the static homepage built by Next with "Nadchodzące pogrzeby" and "Najnowsze nekrologi" put into its `home`
// slot, so both lists are in the server HTML. Query strings (utm, gclid) are ignored, never redirected, and share
// one cache entry. States: confirmed empty → short empty notes; API down → the last good page (at most 6 h old),
// else the page with an "unavailable" note and no-store; channel not set up → the static page as it is.
import { injectPage } from './_lib/obituaryHtml'
import { renderHome } from './_lib/homeHtml'
import { loadHome } from './_lib/hub'
import type { ObituaryEnv } from './_lib/obituaryApi'
import { cachedFresh, cachedLastGood, remember } from './_lib/edgeCache'
import { snapshotEnabled } from './_lib/obituaryProjection'
import { htmlHeaders } from './_lib/headers'

type Ctx = { request: Request; env: ObituaryEnv; waitUntil(p: Promise<unknown>): void; next(): Promise<Response> }

export const onRequestGet = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx
  const url = new URL(request.url)
  if (url.pathname !== '/') return ctx.next()
  const key = `${url.origin}/`

  const fresh = snapshotEnabled(env) ? null : await cachedFresh(key)
  if (fresh) return fresh

  const [assetRes, data] = await Promise.all([env.ASSETS.fetch(new Request(key)), loadHome(env)])
  if (!assetRes.ok) return assetRes
  const shell = await assetRes.text()
  if (data.missing) return new Response(shell, { status: 200, headers: htmlHeaders(request, { 'cache-control': 'public, max-age=60' }) })
  if (data.unavailable) {
    const good = snapshotEnabled(env) ? null : await cachedLastGood(key)
    if (good) return new Response(good.body, { status: 200, headers: { ...Object.fromEntries(good.headers), 'cache-control': 'no-store', 'x-obituary-source': 'last-good' } })
  }
  const page = injectPage(shell, { slot: 'home', html: renderHome(data) })
  const headers = htmlHeaders(request, { 'cache-control': data.unavailable ? 'no-store' : 'public, max-age=60' })
  if (!data.unavailable) if (!snapshotEnabled(env)) ctx.waitUntil(remember(key, page, headers))
  return new Response(page, { status: snapshotEnabled(env) && data.unavailable ? 503 : 200, headers })
}
