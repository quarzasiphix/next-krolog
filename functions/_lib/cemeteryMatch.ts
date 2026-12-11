// Links an obituary's cemetery to one of this site's cemetery pages (lib/cemeteries.ts, /cmentarze-lodz/<slug>).
// Preferred: the stable entity the API sends (cemetery.slug, from the KsięgaI cemetery directory).
// Fallback: distinctive words in the free-text cemetery name. A name that matches no page, or more than one,
// stays unlinked: a wrong link is worse than none.
import { cemeteries, type Cemetery } from '../../lib/cemeteries'

/** Lowercase, no Polish diacritics, words only: "Cmentarz Doły" → "cmentarz doly". */
export function fold(text: string | null | undefined): string {
  return (text ?? '')
    .toLowerCase()
    .replace(/ł/g, 'l')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

// Words (or word pairs) that identify one cemetery page. Kept short and unambiguous.
const KEYWORDS: Record<string, string[]> = {
  doly: ['doly', 'dolach', 'palki'],
  radogoszcz: ['radogoszcz', 'radogoszczu', 'sw rocha', 'zgierska'],
  stary: ['stary cmentarz', 'ogrodowa', 'ogrodowej'],
  zarzew: ['zarzew', 'zarzewie', 'zarzewska', 'przybyszewskiego', 'lodowa', 'sw anny'],
  mania: ['mani', 'mania', 'solec', 'sw antoniego'],
  kurczaki: ['kurczaki', 'kurczakach', 'sw wojciecha'],
  'komunalny-polnocny': ['szczecinska', 'szczecinskiej', 'hodowlana', 'polnocny'],
}

function hasPhrase(haystack: string, phrase: string): boolean {
  return ` ${haystack} `.includes(` ${phrase} `)
}

export interface CemeteryRef {
  slug: string
  name: string
  officialName: string
  address: string
  path: string
  coordinates?: { lat: number; lng: number; approximate: boolean }
}

/** A KsięgaI cemetery directory entry as the obituary API sends it (burial.cemetery_entity, obituary@1). */
export interface CemeteryEntity {
  id?: string
  slug?: string | null
  alternate_slugs?: string[] | null
  name?: string | null
  official_name?: string | null
  address?: string | null
  city?: string | null
  latitude?: number | string | null
  longitude?: number | string | null
  coordinates_approximate?: boolean | null
}

/** Where a place is, for the map: from the KsięgaI entry, else from this site's cemetery page. */
export interface Geo {
  name: string
  address: string | null
  lat: number
  lng: number
  approximate: boolean
}

function ref(c: Cemetery): CemeteryRef {
  return {
    slug: c.slug,
    name: c.name,
    officialName: c.officialName,
    address: c.address,
    path: `/cmentarze-lodz/${c.slug}`,
    ...(c.coordinates ? { coordinates: { lat: c.coordinates.lat, lng: c.coordinates.lng, approximate: !!c.coordinates.approximate } } : {}),
  }
}

export function cemeteryBySlug(slug: string | null | undefined): CemeteryRef | null {
  const c = slug && Object.prototype.hasOwnProperty.call(cemeteries, slug) ? cemeteries[slug] : undefined
  return c ? ref(c) : null
}

/** The cemetery page for a free-text name (and optional address), or null when not exactly one matches. */
export function matchCemetery(name: string | null | undefined, address?: string | null): CemeteryRef | null {
  const text = fold([name, address].filter(Boolean).join(' '))
  if (!text) return null
  const hits = Object.entries(KEYWORDS)
    .filter(([, words]) => words.some((w) => hasPhrase(text, w)))
    .map(([slug]) => slug)
  return hits.length === 1 ? cemeteryBySlug(hits[0]) : null
}

/** Cemetery choices for the directory filter, in the order of the cemetery guide. */
export function cemeteryOptions(): Array<{ slug: string; label: string }> {
  return Object.values(cemeteries).map((c) => ({ slug: c.slug, label: c.name.replace(/ w Łodzi.*$/, '') }))
}

// KsięgaI directory slugs (public.cemeteries, migration 20261210225757) → this site's pages. The API also sends the
// entry's alternate_slugs (which include the page slug); this table covers entries sent without them.
const KSIEGAI_PAGES: Record<string, string> = {
  'lodz-doly': 'doly',
  'lodz-radogoszcz-sw-rocha': 'radogoszcz',
  'lodz-stary-cmentarz': 'stary',
  'lodz-zarzew-komunalny': 'zarzew',
  'lodz-zarzew-sw-anny': 'zarzew',
  'lodz-mania-sw-antoniego': 'mania',
  'lodz-kurczaki-sw-wojciecha': 'kurczaki',
  'lodz-szczecinska': 'komunalny-polnocny',
}

/** The cemetery page for a KsięgaI directory entry, or null when this site has no page for it. */
export function pageForEntity(e: CemeteryEntity | null | undefined): CemeteryRef | null {
  if (!e || typeof e !== 'object') return null
  const candidates = [...(Array.isArray(e.alternate_slugs) ? e.alternate_slugs : []), e.slug ?? '', KSIEGAI_PAGES[e.slug ?? ''] ?? '']
  for (const slug of candidates) {
    const ref = typeof slug === 'string' ? cemeteryBySlug(slug) : null
    if (ref) return ref
  }
  return null
}

const num = (v: unknown): number | null => {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number(v) : NaN
  return Number.isFinite(n) ? n : null
}

/** Map position: the KsięgaI entry's coordinates, else the cemetery page's. */
export function geoOf(e: CemeteryEntity | null | undefined, page: CemeteryRef | null): Geo | null {
  const lat = num(e?.latitude)
  const lng = num(e?.longitude)
  if (e && lat !== null && lng !== null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
    return { name: e.name || page?.name || 'Cmentarz', address: e.address ?? page?.address ?? null, lat, lng, approximate: !!e.coordinates_approximate }
  }
  if (page?.coordinates) return { name: page.name, address: page.address, lat: page.coordinates.lat, lng: page.coordinates.lng, approximate: page.coordinates.approximate }
  return null
}
