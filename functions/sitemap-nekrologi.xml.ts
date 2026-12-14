// /sitemap-nekrologi.xml: the static entries built by Next plus the published, indexable obituaries from
// KsięgaI. If the API is down or the channel is not set up, the static sitemap is returned unchanged.
import { snapshotEnabled } from './_lib/obituaryProjection'
import { sitemapObituaries, type ObituaryEnv } from './_lib/obituaryApi'
import { esc, pathFor, SITE } from './_lib/obituaryHtml'

type Ctx = { request: Request; env: ObituaryEnv }

/** Adds <url> entries before </urlset>. Exported for tests. */
export function withObituaries(xml: string, items: Array<{ slug: string; lastmod: string | null }>): string {
  if (!items.length || !xml.includes('</urlset>')) return xml
  // The archive is listed only once something is published (an empty archive is noindex).
  const archive = `<url><loc>${SITE}/nekrologi-lodz/archiwum</loc></url>`
  const urls = archive + items
    .filter((i) => pathFor(i.slug) !== '/nekrologi-lodz')
    .map((i) => `<url><loc>${esc(`${SITE}${pathFor(i.slug)}`)}</loc>${i.lastmod ? `<lastmod>${esc(i.lastmod)}</lastmod>` : ''}</url>`)
    .join('')
  return xml.replace('</urlset>', () => `${urls}</urlset>`)
}

export const onRequestGet = async ({ request, env }: Ctx): Promise<Response> => {
  const asset = await env.ASSETS.fetch(request)
  const xml = await asset.text()
  const r = await sitemapObituaries(env)
  if (snapshotEnabled(env) && r.kind === 'error') return new Response('Temporarily unavailable', { status: 503, headers: { 'cache-control': 'no-store', 'retry-after': '120' } })
  const body = r.kind === 'ok' ? withObituaries(xml, r.data) : xml
  return new Response(body, {
    status: asset.status,
    headers: { 'content-type': asset.headers.get('content-type') ?? 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=300' },
  })
}
