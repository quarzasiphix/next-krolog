// /cmentarze-lodz/<slug>: the static cemetery page (built by Next) with the funerals published for this cemetery
// put into its `cemetery` slot, plus /cmentarze-lodz/<slug>.json (the cemetery entity and its funerals).
// Everything else under /cmentarze-lodz/ (unknown slugs, .md copies, Next data files) goes to the static assets
// unchanged. Legacy aliases that _redirects handle are excluded in public/_routes.json, because _redirects do not
// apply to Function routes. API down or channel missing: the static page as it is.
import type { ObituaryEnv } from '../_lib/obituaryApi'
import { loadCemetery } from '../_lib/hub'
import { injectPage, renderCemeteryFunerals } from '../_lib/obituaryHtml'
import { CEMETERY_SCHEMA, listItemJson } from '../_lib/obituaryData'
import { cemeteryBySlug } from '../_lib/cemeteryMatch'
import { SITE } from '../_lib/obituaryModel'
import { cachedFresh, remember } from '../_lib/edgeCache'
import { snapshotEnabled } from '../_lib/obituaryProjection'
import { dataHeaders, htmlHeaders } from '../_lib/headers'
import { cemeteries } from '../../lib/cemeteries'

type Ctx = { request: Request; env: ObituaryEnv; params: { slug?: string | string[] }; next(): Promise<Response>; waitUntil(p: Promise<unknown>): void }

export const onRequestGet = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx
  const raw = Array.isArray(ctx.params.slug) ? ctx.params.slug[0] : (ctx.params.slug ?? '')
  const url = new URL(request.url)
  const json = raw.endsWith('.json')
  const slug = json ? raw.slice(0, -5) : raw
  const ref = cemeteryBySlug(slug)
  if (!ref || url.search) return ctx.next()
  // _redirects do not apply to Function routes: the trailing-slash form redirects here.
  if (!json && url.pathname === `${ref.path}/`) return Response.redirect(`${url.origin}${ref.path}`, 301)

  if (json) {
    const c = cemeteries[slug]
    const data = await loadCemetery(env, slug)
    const body = {
      schema: CEMETERY_SCHEMA,
      data: {
        slug: c.slug, url: `${SITE}${ref.path}`, name: c.name, official_name: c.officialName, alternate_names: c.alternateNames,
        type: c.typeLabel, address: c.address, district: c.district, manager: c.manager,
        coordinates: c.coordinates && !c.coordinates.approximate ? { lat: c.coordinates.lat, lng: c.coordinates.lng } : null,
        office: { name: c.office.name, address: c.office.address, phone: c.office.phone ?? null, hours: c.office.hours },
        gate_hours: c.gateHours,
        last_verified: c.lastVerified,
        sources: c.sources,
        // null: the obituary service did not answer; the facts above are still valid.
        funerals: data ? { upcoming: data.upcoming.map(listItemJson), recent: data.recent.map(listItemJson) } : null,
        links: { html: `${SITE}${ref.path}`, markdown: `${SITE}${ref.path}.md`, json: `${SITE}${ref.path}.json` },
      },
    }
    return new Response(JSON.stringify(body), { headers: dataHeaders(request, 'json', `${SITE}${ref.path}`, { 'cache-control': data ? 'public, max-age=60' : 'no-store' }) })
  }

  if (url.pathname !== ref.path) return ctx.next()
  const fresh = snapshotEnabled(env) ? null : await cachedFresh(request.url)
  if (fresh) return fresh
  const [asset, data] = await Promise.all([ctx.next(), loadCemetery(env, slug)])
  if (!asset.ok || !data) return asset
  const section = renderCemeteryFunerals({ cemeteryName: ref.name, ...data })
  const html = await asset.text()
  const page = section ? injectPage(html, { slot: 'cemetery', html: section }) : html
  const headers = htmlHeaders(request, { 'cache-control': 'public, max-age=60' })
  if (!snapshotEnabled(env)) ctx.waitUntil(remember(request.url, page, headers))
  return new Response(page, { status: 200, headers })
}
