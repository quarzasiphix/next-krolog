// Data for the obituary directory (/nekrologi-lodz and its .md / .json copies), the cemetery pages and the homepage.
// One loader, so the HTML, Markdown and JSON show the same lists.
import { listObituaries, type ObituaryEnv } from './obituaryApi'
import { withSnapshot } from './obituaryProjection'
import { dayInPoland, nowInPoland, toListView, type ListView } from './obituaryModel'
import { HOME_LATEST_LIMIT, upcomingForHome, type HomeData } from './homeHtml'
import { cemeteryOptions } from './cemeteryMatch'
import type { DayFilter, HubFilters } from './obituaryHtml'

const DAYS: DayFilter[] = ['dzis', 'jutro', 'tydzien']

/** Reads ?q, ?dzien, ?cmentarz. Anything else, or an invalid value, makes `clean` differ from the request. */
export function readFilters(url: URL): { filters: HubFilters; clean: string; valid: boolean } {
  const rawQ = (url.searchParams.get('q') ?? '').trim().replace(/\s+/g, ' ').slice(0, 60)
  const q = rawQ.length >= 2 ? rawQ : null
  const d = url.searchParams.get('dzien')
  const dzien = d && (DAYS as string[]).includes(d) ? (d as DayFilter) : null
  const c = url.searchParams.get('cmentarz')
  const cmentarz = c && cemeteryOptions().some((o) => o.slug === c) ? c : null
  const qs = new URLSearchParams()
  if (q) qs.set('q', q)
  if (dzien) qs.set('dzien', dzien)
  if (cmentarz) qs.set('cmentarz', cmentarz)
  const clean = qs.toString()
  const filters = { q, dzien, cmentarz }
  return { filters, clean, valid: clean === url.searchParams.toString() }
}

export const hasFilters = (f: HubFilters) => !!(f.q || f.dzien || f.cmentarz)

function range(d: DayFilter, today: string): { funeral_from: string; funeral_to: string } {
  const base = new Date(`${today}T12:00:00Z`)
  if (d === 'dzis') return { funeral_from: today, funeral_to: today }
  if (d === 'jutro') { const t = dayInPoland(1, base); return { funeral_from: t, funeral_to: t } }
  return { funeral_from: today, funeral_to: dayInPoland(6, base) }
}

export interface HubData {
  today: string
  upcoming: ListView[]
  latest: ListView[]
  results: ListView[] | null
  unavailable: boolean
  /** The channel is not set up (API 404): the static page stays as it is. */
  missing: boolean
}

export async function loadHub(env: ObituaryEnv, f: HubFilters, now = new Date()): Promise<HubData> {
  env = withSnapshot(env)
  const today = dayInPoland(0, now)
  if (hasFilters(f)) {
    const params: Record<string, string> = { limit: '50', sort: f.dzien ? 'funeral_asc' : 'published_desc' }
    if (f.q) params.q = f.q
    if (f.dzien) Object.assign(params, range(f.dzien, today))
    const r = await listObituaries(env, params)
    if (r.kind !== 'ok') return { today, upcoming: [], latest: [], results: null, unavailable: r.kind === 'error' || r.kind === 'gone', missing: r.kind === 'missing' }
    // The API has no cemetery filter yet: filter the (at most 50) matches here, by the linked cemetery page.
    const results = r.data.map(toListView).filter((i) => !f.cmentarz || i.cemetery?.slug === f.cmentarz)
    return { today, upcoming: [], latest: [], results, unavailable: false, missing: false }
  }
  const [up, latest] = await Promise.all([
    listObituaries(env, { sort: 'funeral_asc', funeral_from: today, limit: '50' }),
    listObituaries(env, { sort: 'published_desc', limit: '50' }),
  ])
  if (up.kind === 'missing' && latest.kind === 'missing') return { today, upcoming: [], latest: [], results: null, unavailable: false, missing: true }
  const unavailable = up.kind !== 'ok' || latest.kind !== 'ok'
  return {
    today,
    upcoming: up.kind === 'ok' ? up.data.slice(0, 30).map(toListView) : [],
    latest: latest.kind === 'ok' ? latest.data.slice(0, 20).map(toListView) : [],
    results: null,
    unavailable,
    missing: false,
  }
}

/** Funerals linked to one cemetery page: upcoming ones and the most recent published. */
export async function loadCemetery(env: ObituaryEnv, slug: string, now = new Date()): Promise<{ upcoming: ListView[]; recent: ListView[] } | null> {
  env = withSnapshot(env)
  const today = dayInPoland(0, now)
  const [up, latest] = await Promise.all([
    listObituaries(env, { sort: 'funeral_asc', funeral_from: today, limit: '50' }),
    listObituaries(env, { sort: 'published_desc', limit: '50' }),
  ])
  if (up.kind !== 'ok' || latest.kind !== 'ok') return null
  const upcoming = up.data.map(toListView).filter((i) => i.cemetery?.slug === slug)
  const seen = new Set(upcoming.map((i) => i.slug))
  const recent = latest.data.map(toListView).filter((i) => i.cemetery?.slug === slug && !seen.has(i.slug)).slice(0, 10)
  return { upcoming, recent }
}

/** Homepage lists: upcoming (not finished, chronological) and the latest published. `missing`: no channel yet. */
export async function loadHome(env: ObituaryEnv, now = new Date()): Promise<HomeData & { missing: boolean }> {
  env = withSnapshot(env)
  const clock = nowInPoland(now)
  const [up, latest] = await Promise.all([
    listObituaries(env, { sort: 'funeral_asc', funeral_from: clock.date, limit: '50' }),
    listObituaries(env, { sort: 'published_desc', limit: '50' }),
  ])
  if (up.kind === 'missing' && latest.kind === 'missing') return { today: clock.date, upcoming: [], latest: [], unavailable: false, missing: true }
  return {
    today: clock.date,
    upcoming: up.kind === 'ok' ? upcomingForHome(up.data.slice(0, 30).map(toListView), clock) : [],
    latest: latest.kind === 'ok' ? latest.data.slice(0, HOME_LATEST_LIMIT).map(toListView) : [],
    unavailable: up.kind !== 'ok' || latest.kind !== 'ok',
    missing: false,
  }
}
