// KsięgaI public obituary API v1 (GET /v1/public/obituaries…, KsięgaI docs/plans/obituary-platform/03-public-api.md).
// Shared fixed list/sitemap cache complements the HTML edge cache. Detail/notice visibility remains live.
import type { ListItem, PublicObituary } from './obituaryModel'
import { dayInPoland } from './obituaryModel'
import { snapshotEnabled, projectionDetail, projectionList, projectionSitemap, type ProjectionEnv } from './obituaryProjection'

export interface ObituaryEnv extends ProjectionEnv {
  /** Default https://api.ksiegai.pl/v1/public/obituaries */
  OBITUARY_API_BASE?: string
  /** The channel's public key in KsięgaI. Default nekrolog-lodz. */
  OBITUARY_SITE_KEY?: string
  ASSETS: { fetch: (input: Request | string) => Promise<Response> }
}

export const apiBase = (env: ObituaryEnv) => (env.OBITUARY_API_BASE || 'https://api.ksiegai.pl/v1/public/obituaries').replace(/\/+$/, '')
export const siteKey = (env: ObituaryEnv) => env.OBITUARY_SITE_KEY || 'nekrolog-lodz'

/** ok | gone (withdrawn, 410) | missing (unknown or not published here, 404) | error (outage: never treated as missing). */
export type ApiResult<T> = { kind: 'ok'; data: T; next: string | null } | { kind: 'gone' } | { kind: 'missing' } | { kind: 'error' }

// Cache fixed public list/sitemap queries only, never arbitrary searches or private data.
const DATA_TTL = 30
type DataCache = { match(key: Request): Promise<Response | undefined>; put(key: Request, response: Response): Promise<void> }
const dataCache = (): DataCache | undefined => typeof caches === 'undefined' ? undefined : (caches as unknown as { default?: DataCache }).default

async function getCached<T>(url: string, fetcher: typeof fetch): Promise<ApiResult<T>> {
  const c = dataCache()
  if (!c) return get<T>(url, fetcher)
  const key = new Request(`https://nekrolog-lodz.com/__internal-obituary-cache/v1/${encodeURIComponent(url)}`)
  try {
    const hit = await c.match(key)
    if (hit) {
      const result = await hit.json() as ApiResult<T>
      if (result.kind === 'ok') return result
    }
  } catch { /* cache failure is not an API failure */ }
  const result = await get<T>(url, fetcher)
  if (result.kind === 'ok') {
    try {
      await c.put(key, new Response(JSON.stringify(result), { headers: {
        'content-type': 'application/json', 'cache-control': `public, max-age=${DATA_TTL}`,
      } }))
    } catch { /* the successful upstream response remains usable */ }
  }
  return result
}

async function get<T>(url: string, fetcher: typeof fetch): Promise<ApiResult<T>> {
  try {
    const res = await fetcher(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(5000) })
    if (res.status === 410) return { kind: 'gone' }
    if (res.status === 404) return { kind: 'missing' }
    if (!res.ok) return { kind: 'error' }
    const body = (await res.json()) as { data?: T; meta?: { next_cursor?: string | null } }
    return body && body.data !== undefined ? { kind: 'ok', data: body.data, next: body.meta?.next_cursor ?? null } : { kind: 'error' }
  } catch {
    return { kind: 'error' }
  }
}

export function getObituary(env: ObituaryEnv, slug: string, fetcher: typeof fetch = fetch) {
  if (snapshotEnabled(env)) return projectionDetail(env, slug)
  return get<PublicObituary>(`${apiBase(env)}/${encodeURIComponent(siteKey(env))}/${encodeURIComponent(slug)}`, fetcher)
}

/** params: limit 1–50, cursor, sort published_desc | funeral_asc, funeral_from, funeral_to, q (≥ 2 chars, accents optional). */
export function listObituaries(env: ObituaryEnv, params: Record<string, string>, fetcher: typeof fetch = fetch) {
  if (snapshotEnabled(env)) return projectionList(env, params)
  const qs = new URLSearchParams({ site: siteKey(env), ...params })
  const url = `${apiBase(env)}?${qs}`
  const keys = Object.keys(params)
  const fixedLatest = params.limit === '50' && params.sort === 'published_desc' && keys.length === 2
  const fixedUpcoming = params.limit === '50' && params.sort === 'funeral_asc' && keys.length === 3 &&
    /^\d{4}-\d{2}-\d{2}$/.test(params.funeral_from ?? '') && !keys.some((k) => !['limit', 'sort', 'funeral_from'].includes(k))
  return fixedLatest || fixedUpcoming ? getCached<ListItem[]>(url, fetcher) : get<ListItem[]>(url, fetcher)
}

export function sitemapObituaries(env: ObituaryEnv, fetcher: typeof fetch = fetch) {
  if (snapshotEnabled(env)) return projectionSitemap(env)
  return getCached<Array<{ slug: string; url: string; lastmod: string | null }>>(`${apiBase(env)}/${encodeURIComponent(siteKey(env))}/sitemap`, fetcher)
}

/** Today in Poland (YYYY-MM-DD). */
export const todayInPoland = (now = new Date()): string => dayInPoland(0, now)
