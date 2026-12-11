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
  coordinates?: { lat: number; lng: number }
}

function ref(c: Cemetery): CemeteryRef {
  return {
    slug: c.slug,
    name: c.name,
    officialName: c.officialName,
    address: c.address,
    path: `/cmentarze-lodz/${c.slug}`,
    ...(c.coordinates && !c.coordinates.approximate ? { coordinates: { lat: c.coordinates.lat, lng: c.coordinates.lng } } : {}),
  }
}

export function cemeteryBySlug(slug: string | null | undefined): CemeteryRef | null {
  const c = slug ? cemeteries[slug] : undefined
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
