// Private R2 media. Only the exact image currently referenced by a fresh published snapshot is accessible.
import { readSnapshot, snapshotEnabled, SLUG } from '../../_lib/obituaryProjection'
import type { ObituaryEnv } from '../../_lib/obituaryApi'

type Ctx = { request: Request; env: ObituaryEnv; params: { slug?: string; file?: string } }
export async function onRequestGet({ request, env, params }: Ctx): Promise<Response> {
  const slug = params.slug ?? '', file = params.file ?? ''
  const no = (status: number) => new Response(null, { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' } })
  if (!snapshotEnabled(env) || !SLUG.test(slug) || slug.length > 120 || !/^[0-9a-f]{64}\.svg$/.test(file) || new URL(request.url).search) return no(404)
  const s = await readSnapshot(env)
  if (!s || !env.OBITUARY_PROJECTION) return no(503)
  if (!s.active) return no(404)
  const record = s.records.find(r => r.item.slug === slug)
  if (!record) return no(s.gone.includes(slug) ? 410 : 404)
  const key = s.site + '/media/' + slug + '/' + file
  if (record.mediaKey !== key) return no(404)
  try {
    const obj = await env.OBITUARY_PROJECTION.get(key)
    if (!obj || obj.httpMetadata?.contentType !== 'image/svg+xml') return no(503)
    return new Response(obj.body, { headers: {
      'content-type': 'image/svg+xml; charset=utf-8',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; sandbox",
      'x-content-type-options': 'nosniff', 'x-robots-tag': 'noindex',
      'cache-control': 'no-store',
    } })
  } catch { return no(503) }
}
