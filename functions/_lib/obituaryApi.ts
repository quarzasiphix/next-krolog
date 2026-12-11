// KsięgaI public obituary API v1 (GET /v1/public/obituaries…, KsięgaI docs/plans/obituary-platform/03-public-api.md).
// The site stores no obituary data: every request asks the API (cached 60 s at the edge, see edgeCache.ts).
import type { ListItem, PublicObituary } from './obituaryModel'
import { dayInPoland } from './obituaryModel'

export interface ObituaryEnv {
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
  return get<PublicObituary>(`${apiBase(env)}/${encodeURIComponent(siteKey(env))}/${encodeURIComponent(slug)}`, fetcher)
}

/** params: limit 1–50, cursor, sort published_desc | funeral_asc, funeral_from, funeral_to, q (≥ 2 chars, accents optional). */
export function listObituaries(env: ObituaryEnv, params: Record<string, string>, fetcher: typeof fetch = fetch) {
  const qs = new URLSearchParams({ site: siteKey(env), ...params })
  return get<ListItem[]>(`${apiBase(env)}?${qs}`, fetcher)
}

export function sitemapObituaries(env: ObituaryEnv, fetcher: typeof fetch = fetch) {
  return get<Array<{ slug: string; url: string; lastmod: string | null }>>(`${apiBase(env)}/${encodeURIComponent(siteKey(env))}/sitemap`, fetcher)
}

/** Today in Poland (YYYY-MM-DD). */
export const todayInPoland = (now = new Date()): string => dayInPoland(0, now)
