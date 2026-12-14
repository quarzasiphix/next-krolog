// Public-only R2 projection. No visitor-triggered calls to the KsięgaI API.
import type { ListItem, PublicObituary } from './obituaryModel'
import type { ApiResult } from './obituaryApi'

export interface ProjectionObject {
  json(): Promise<unknown>
  body: ReadableStream<Uint8Array>
  httpMetadata?: { contentType?: string }
}
export interface ProjectionBucket { get(key: string): Promise<ProjectionObject | null> }
export interface ProjectionEnv {
  OBITUARY_SNAPSHOT_MODE?: string
  OBITUARY_PROJECTION?: ProjectionBucket
  OBITUARY_SITE_KEY?: string
  OBITUARY_SNAPSHOT_READ?: Promise<Snapshot | null>
}
export interface Entry { item: ListItem; detail: PublicObituary; fingerprint: string; mediaKey: string | null }
export interface Snapshot {
  schema: 'nekrolog-projection@1'
  site: string
  checkedAt: number
  active: boolean
  records: Entry[]
  gone: string[]
  sitemap: Array<{ slug: string; url: string; lastmod: string | null }>
}
const SITE = 'nekrolog-lodz'
export const MAX_AGE_MS = 4 * 60_000
export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const snapshotEnabled = (env: ProjectionEnv) => env.OBITUARY_SNAPSHOT_MODE === '1'

export async function readSnapshot(env: ProjectionEnv, now = Date.now()): Promise<Snapshot | null> {
  if (env.OBITUARY_SNAPSHOT_READ) return env.OBITUARY_SNAPSHOT_READ
  if (!env.OBITUARY_PROJECTION || (env.OBITUARY_SITE_KEY || SITE) !== SITE) return null
  try {
    const obj = await env.OBITUARY_PROJECTION.get(SITE + '/snapshot.json')
    if (!obj) return null
    const s = await obj.json() as Snapshot
    if (s.schema !== 'nekrolog-projection@1' || s.site !== SITE || !Number.isFinite(s.checkedAt) ||
        s.checkedAt > now + 30_000 || now - s.checkedAt > MAX_AGE_MS ||
        typeof s.active !== 'boolean' || !Array.isArray(s.records) || !Array.isArray(s.gone) || !Array.isArray(s.sitemap)) return null
    return s
  } catch { return null }
}
export const withSnapshot = <T extends ProjectionEnv>(env: T): T => snapshotEnabled(env) ?
  { ...env, OBITUARY_SNAPSHOT_READ: readSnapshot(env) } : env
const ok = <T>(data: T, next: string | null = null): ApiResult<T> => ({ kind: 'ok', data, next })
const fold = (v: string | null | undefined) => (v || '').toLowerCase().replace(/ł/g, 'l').normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
export async function projectionDetail(env: ProjectionEnv, slug: string): Promise<ApiResult<PublicObituary>> {
  const s = await readSnapshot(env)
  if (!s) return { kind: 'error' }
  if (!s.active) return { kind: 'missing' }
  const found = s.records.find(r => r.item.slug === slug || r.item.id === slug)
  return found ? ok(found.detail) : { kind: s.gone.includes(slug) ? 'gone' : 'missing' }
}
export async function projectionList(env: ProjectionEnv, p: Record<string, string>): Promise<ApiResult<ListItem[]>> {
  const s = await readSnapshot(env)
  if (!s) return { kind: 'error' }
  if (!s.active) return { kind: 'missing' }
  const q = fold(p.q)
  const offset = Number(p.cursor || 0), limit = Number(p.limit || 20)
  if (!Number.isInteger(offset) || offset < 0 || !Number.isInteger(limit) || limit < 1 || limit > 50) return { kind: 'error' }
  const rows = s.records.filter(({item, detail}) => {
    const day = item.ceremony.date
    if (p.funeral_from && (!day || day < p.funeral_from)) return false
    if (p.funeral_to && (!day || day > p.funeral_to)) return false
    if (q.length >= 2 && ![detail.person.first_name, detail.person.last_name,
      [detail.person.first_name, detail.person.last_name].filter(Boolean).join(' ')].some(v => fold(v).startsWith(q))) return false
    return true
  })
  // Snapshot records are already in source published_desc order.
  if (p.sort === 'funeral_asc') rows.sort((a,b) => (a.item.ceremony.date || '9999-12-31').localeCompare(b.item.ceremony.date || '9999-12-31') || a.item.id.localeCompare(b.item.id))
  return ok(rows.slice(offset, offset + limit).map(r => r.item), offset + limit < rows.length ? String(offset + limit) : null)
}
export async function projectionSitemap(env: ProjectionEnv): Promise<ApiResult<Snapshot['sitemap']>> {
  const s = await readSnapshot(env)
  return !s ? { kind: 'error' } : s.active ? ok(s.sitemap) : { kind: 'missing' }
}
