// One public obituary, prepared once and rendered four ways (HTML, Markdown, JSON, JSON-LD) plus a calendar file.
// Every representation reads this view, so they always show the same published facts (docs/OBITUARY-PUBLIC-CONTRACT.md).
// Only fields the KsięgaI API returns are used. Nothing is guessed: an unknown value stays out of every output.
import { cemeteryBySlug, geoOf, matchCemetery, pageForEntity, type CemeteryEntity, type CemeteryRef, type Geo } from './cemeteryMatch'

export const SITE = 'https://nekrolog-lodz.com'
export const BASE_PATH = '/nekrologi-lodz'
export const SITE_NAME = 'Nekrolog Łódź'
export const SLUG_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/

// ─── API shapes (KsięgaI obituary@1 / obituary-list@1) ───────────────────────────────────────────────────────
// Fields marked "v1.1" are optional: the site shows them when the API starts sending them, and works without.

export interface ApiScheduleStage {
  kind: string | null // mass | farewell | departure | procession | burial | other
  label?: string | null
  date: string | null
  time: string | null
  place: string | null
  address?: string | null
  cemetery_slug?: string | null
  status?: string | null // scheduled | postponed | cancelled
}

export interface PublicObituary {
  id: string
  slug: string
  url: string
  canonical_url: string
  person: {
    display_name: string
    first_name: string | null
    last_name: string | null
    maiden_name: string | null
    birth_date?: string | null // v1.1, only when the family agreed to publish it
    death_date: string | null
    age: number | null
    age_text: string | null
    died_verb: string | null
  }
  ceremony: {
    date: string | null
    time: string | null
    kind: string | null
    location: string | null
    location_address: string | null
    start_location: string | null
    extra: string | null
    status?: string | null // v1.1: scheduled | postponed | cancelled
    note?: string | null // v1.1: public note about a change
    cemetery_entity?: CemeteryEntity | null // the ceremony place, when it is a directory cemetery
  }
  burial: {
    cemetery: string | null
    cemetery_address: string | null
    city: string | null
    kind: string | null
    cemetery_slug?: string | null // v1.1: stable cemetery entity (KsięgaI cemetery directory)
    cemetery_entity?: CemeteryEntity | null // KsięgaI cemetery directory entry (slug, address, coordinates)
  }
  schedule?: ApiScheduleStage[] | null // v1.1: several stages, each with its own date, time and place
  texts: { intro: string | null; body: string | null; family_message: string | null; closing: string | null }
  presentation: { style: string | null; symbol: string | null }
  photo?: { url: string; width?: number | null; height?: number | null; alt?: string | null } | string | null // v1.1
  klepsydra?: { url: string; width?: number | null; height?: number | null } | string | null // v1.1: the klepsydra generated in KsięgaI (image or PDF)
  business: { name: string | null; phone: string | null; url: string | null }
  robots: { index: boolean }
  published_at: string | null
  updated_at: string | null
}

export interface ListItem {
  id: string
  slug: string
  url: string
  name: string
  death_date: string | null
  age: number | null
  died_verb: string | null
  ceremony: { date: string | null; time: string | null; location: string | null; status?: string | null }
  cemetery: string | null
  cemetery_slug?: string | null
  cemetery_entity?: CemeteryEntity | null
  city: string | null
  photo?: { url: string } | string | null
  published_at?: string | null
  updated_at?: string | null
}

// ─── Small helpers ─────────────────────────────────────────────────────────────────────────────────────────────

const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia']
const WEEKDAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota']
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})/

export const isoDate = (v: string | null | undefined): string | null => {
  const m = DATE_RE.exec(v ?? '')
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null
}
export const hhmm = (v: string | null | undefined): string | null => {
  const m = /^(\d{1,2}):(\d{2})/.exec(v ?? '')
  return m ? `${m[1].padStart(2, '0')}:${m[2]}` : null
}

/** 2026-12-14 → 14 grudnia 2026 */
export function plDate(iso: string | null | undefined): string {
  const m = DATE_RE.exec(iso ?? '')
  return m ? `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : ''
}

/** 2026-12-14 → poniedziałek, 14 grudnia 2026 */
export function plDayDate(iso: string | null | undefined): string {
  const m = DATE_RE.exec(iso ?? '')
  if (!m) return ''
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  return `${WEEKDAYS[d.getUTCDay()]}, ${plDate(iso)}`
}

/** 2026-12-14 → 14.12.2026 */
export function shortDate(iso: string | null | undefined): string {
  const m = DATE_RE.exec(iso ?? '')
  return m ? `${m[3]}.${m[2]}.${m[1]}` : ''
}

/** Today (or today + n days) in Poland, YYYY-MM-DD. */
export function dayInPoland(offsetDays = 0, now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Warsaw', year: 'numeric', month: '2-digit', day: '2-digit' })
    .format(new Date(now.getTime() + offsetDays * 86_400_000))
}

/** UTC offset of Europe/Warsaw on a date (+01:00 in winter, +02:00 in summer). */
export function warsawOffset(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  const probe = new Date(Date.UTC(y, m - 1, d, 12))
  const name = new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Warsaw', timeZoneName: 'shortOffset' })
    .formatToParts(probe).find((p) => p.type === 'timeZoneName')?.value ?? 'GMT+1'
  const h = Number(/GMT([+-]\d+)/.exec(name)?.[1] ?? '1')
  return `${h < 0 ? '-' : '+'}${String(Math.abs(h)).padStart(2, '0')}:00`
}

/** "2026-12-14" + "11:00" → "2026-12-14T11:00:00+01:00"; a date alone stays a date. */
export function zonedDateTime(date: string | null, time: string | null): string | null {
  const d = isoDate(date)
  if (!d) return null
  const t = hhmm(time)
  return t ? `${d}T${t}:00${warsawOffset(d)}` : d
}

export const pathFor = (slug: string): string => (SLUG_RE.test(slug) ? `${BASE_PATH}/${slug}` : BASE_PATH)
export const urlFor = (slug: string): string => `${SITE}${pathFor(slug)}`

const clean = (v: string | null | undefined): string | null => {
  const s = (v ?? '').trim()
  return s ? s : null
}

const mediaUrl = (v: { url: string } | string | null | undefined): string | null => {
  const u = typeof v === 'string' ? v : v?.url
  // Only https URLs become images or links.
  return u && /^https:\/\/[^\s"'<>]+$/.test(u) ? u : null
}

export function ageText(age: number | null | undefined): string | null {
  if (age == null || !Number.isInteger(age) || age < 0 || age > 130) return null
  return age === 1 ? 'w wieku 1 roku' : `w wieku ${age} lat`
}

// ─── Ceremony status (public wording only; internal workflow states never reach this site) ───────────────────

export type PublicStatus = 'scheduled' | 'postponed' | 'cancelled'
export const publicStatus = (v: string | null | undefined): PublicStatus =>
  v === 'postponed' || v === 'cancelled' ? v : 'scheduled'
export const STATUS_LABEL: Record<PublicStatus, string> = {
  scheduled: 'Zaplanowany',
  postponed: 'Termin przełożony',
  cancelled: 'Uroczystość odwołana',
}

// ─── View ──────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Stage {
  key: string
  label: string
  date: string | null // YYYY-MM-DD
  time: string | null // HH:MM
  start: string | null // ISO 8601 with the Warsaw offset, or a date
  place: string | null
  address: string | null
  cemetery: CemeteryRef | null
  /** Map position of the stage's place (cemetery coordinates), when known. */
  geo: Geo | null
  mapQuery: string | null
  status: PublicStatus
}

export interface ObituaryView {
  id: string
  slug: string
  path: string
  url: string
  name: string
  firstName: string | null
  lastName: string | null
  maidenName: string | null
  birthDate: string | null
  deathDate: string | null
  age: number | null
  ageText: string | null
  diedVerb: string | null
  /** "zmarł 8 grudnia 2026 w wieku 85 lat" */
  deathLine: string
  status: PublicStatus
  statusNote: string | null
  funeralDate: string | null
  funeralTime: string | null
  stages: Stage[]
  extra: string | null
  cemetery: CemeteryRef | null
  cemeteryName: string | null
  cemeteryAddress: string | null
  city: string | null
  texts: { intro: string | null; body: string | null; familyMessage: string | null; closing: string | null }
  religious: boolean
  photo: { url: string; alt: string; width: number | null; height: number | null } | null
  klepsydraUrl: string | null
  /** Shown on the page when it is an image; a PDF is only linked (never loaded automatically). */
  klepsydraImage: { url: string; width: number | null; height: number | null } | null
  organizer: { name: string; phone: string | null; url: string | null } | null
  indexable: boolean
  publishedAt: string | null
  updatedAt: string | null
  corrected: boolean
}

const STAGE_LABEL: Record<string, string> = {
  mass: 'Msza święta',
  farewell: 'Ceremonia pożegnalna',
  departure: 'Wyprowadzenie z kaplicy',
  procession: 'Odprowadzenie do grobu',
  burial: 'Pochówek',
  other: 'Uroczystość',
}

function stage(key: string, s: Omit<Stage, 'key' | 'start' | 'mapQuery' | 'geo'> & { geo?: Geo | null }): Stage {
  const geo = s.geo ?? geoOf(null, s.cemetery)
  // Exact coordinates point the map at the cemetery; approximate ones would not, so the name and address are used.
  const mapQuery = geo && !geo.approximate
    ? `${geo.lat},${geo.lng}`
    : clean([s.place ?? geo?.name, s.address ?? geo?.address].filter(Boolean).join(', '))
  return { key, ...s, geo, start: zonedDateTime(s.date, s.time), mapQuery }
}

const same = (a: string | null, b: string | null) => !!a && !!b && a.trim().toLowerCase() === b.trim().toLowerCase()

/** Ceremony stages from the API: its schedule when sent (v1.1), otherwise derived from the v1 fields. */
function stagesOf(o: PublicObituary, cemetery: CemeteryRef | null, status: PublicStatus): Stage[] {
  const burialGeo = geoOf(o.burial.cemetery_entity, cemetery)
  if (Array.isArray(o.schedule) && o.schedule.length) {
    return o.schedule.slice(0, 8).map((s, i) => {
      const kind = s.kind && STAGE_LABEL[s.kind] ? s.kind : 'other'
      const cem = cemeteryBySlug(s.cemetery_slug) ?? (kind === 'burial' ? cemetery : null)
      return stage(`${kind}-${i}`, {
        label: clean(s.label) ?? STAGE_LABEL[kind],
        date: isoDate(s.date), time: hhmm(s.time),
        place: clean(s.place), address: clean(s.address), cemetery: cem, geo: kind === 'burial' && cem === cemetery ? burialGeo : null,
        status: s.status ? publicStatus(s.status) : status,
      })
    })
  }
  const c = o.ceremony
  const b = o.burial
  const date = isoDate(c.date)
  const time = hhmm(c.time)
  const out: Stage[] = []
  if (clean(c.start_location)) {
    // The v1 data has no separate time for the departure: show the place only.
    out.push(stage('departure', { label: 'Wyprowadzenie', date: null, time: null, place: clean(c.start_location), address: null, cemetery: null, status }))
  }
  const cerPlace = clean(c.location)
  const cemName = clean(b.cemetery)
  const atCemetery = !cerPlace || same(cerPlace, cemName)
  if (cerPlace && !atCemetery) {
    out.push(stage('ceremony', {
      label: c.kind === 'secular' ? 'Ceremonia pożegnalna' : 'Uroczystość pogrzebowa',
      date, time, place: cerPlace, address: clean(c.location_address),
      cemetery: pageForEntity(c.cemetery_entity) ?? matchCemetery(cerPlace, c.location_address),
      geo: geoOf(c.cemetery_entity, pageForEntity(c.cemetery_entity) ?? matchCemetery(cerPlace, c.location_address)), status,
    }))
  }
  if (cemName || clean(b.cemetery_address)) {
    out.push(stage('burial', {
      // When the ceremony is at the cemetery, its date and time belong to this stage. Otherwise the v1 data gives no
      // date or time for the burial itself, and none is assumed.
      label: atCemetery ? 'Uroczystość pogrzebowa i pochówek' : 'Pochówek',
      date: atCemetery ? date : null, time: atCemetery ? time : null,
      place: cemName, address: clean(b.cemetery_address) ?? (atCemetery ? clean(c.location_address) : null), cemetery, geo: burialGeo, status,
    }))
  } else if (!cerPlace && (date || time)) {
    out.push(stage('ceremony', { label: 'Uroczystość pogrzebowa', date, time, place: null, address: null, cemetery: null, status }))
  }
  return out
}

function klepsydraImage(k: PublicObituary['klepsydra']): ObituaryView['klepsydraImage'] {
  const url = mediaUrl(k as { url: string } | string | null)
  if (!url || /\.pdf(\?|#|$)/i.test(url)) return null
  const dims = typeof k === 'object' && k ? k : null
  const n = (v: number | null | undefined) => (typeof v === 'number' && v > 0 && v < 20000 ? Math.round(v) : null)
  return { url, width: n(dims?.width), height: n(dims?.height) }
}

export function toView(o: PublicObituary): ObituaryView {
  const p = o.person
  // The right cemetery page: the KsięgaI directory entry first, then a stable slug, then the published name.
  const cemetery = pageForEntity(o.burial.cemetery_entity) ?? cemeteryBySlug(o.burial.cemetery_slug) ?? matchCemetery(o.burial.cemetery, o.burial.cemetery_address)
  const status = publicStatus(o.ceremony.status)
  const age = p.age ?? null
  const aText = clean(p.age_text) ?? ageText(age)
  const deathDate = isoDate(p.death_date)
  const deathLine = [p.died_verb, deathDate ? plDate(deathDate) : null, aText].filter(Boolean).join(' ')
  const photoUrl = mediaUrl(o.photo as { url: string } | string | null)
  const photoObj = typeof o.photo === 'object' && o.photo ? o.photo : null
  const name = clean(p.display_name) ?? [p.first_name, p.last_name].filter(Boolean).join(' ')
  const stages = stagesOf(o, cemetery, status)
  const firstDated = stages.find((s) => s.date)
  return {
    id: o.id,
    slug: o.slug,
    path: pathFor(o.slug),
    url: urlFor(o.slug),
    name,
    firstName: clean(p.first_name),
    lastName: clean(p.last_name),
    maidenName: clean(p.maiden_name),
    birthDate: isoDate(p.birth_date),
    deathDate,
    age,
    ageText: aText,
    diedVerb: clean(p.died_verb),
    deathLine,
    status,
    statusNote: clean(o.ceremony.note),
    funeralDate: firstDated?.date ?? isoDate(o.ceremony.date),
    funeralTime: firstDated?.time ?? hhmm(o.ceremony.time),
    stages,
    extra: clean(o.ceremony.extra),
    cemetery,
    cemeteryName: clean(o.burial.cemetery),
    cemeteryAddress: clean(o.burial.cemetery_address),
    city: clean(o.burial.city),
    texts: { intro: clean(o.texts.intro), body: clean(o.texts.body), familyMessage: clean(o.texts.family_message), closing: clean(o.texts.closing) },
    religious: o.presentation.symbol === 'cross',
    photo: photoUrl ? { url: photoUrl, alt: clean(photoObj?.alt) ?? `Zdjęcie: ${name}`, width: photoObj?.width ?? null, height: photoObj?.height ?? null } : null,
    klepsydraUrl: mediaUrl(o.klepsydra as { url: string } | string | null),
    klepsydraImage: klepsydraImage(o.klepsydra),
    organizer: clean(o.business.name) ? { name: clean(o.business.name)!, phone: clean(o.business.phone), url: mediaUrl(o.business.url) } : null,
    indexable: o.robots?.index === true,
    publishedAt: o.published_at,
    updatedAt: o.updated_at,
    // A republished revision: the page says when it was last updated.
    corrected: !!o.published_at && !!o.updated_at && Date.parse(o.updated_at) - Date.parse(o.published_at) > 60_000,
  }
}

/** A list entry, with the same cemetery linking as the detail page. */
export interface ListView {
  slug: string
  path: string
  name: string
  deathLine: string
  funeralDate: string | null
  funeralTime: string | null
  place: string | null
  cemetery: CemeteryRef | null
  status: PublicStatus
  photo: string | null
  publishedAt: string | null
  /** Church or chapel when the ceremony is not at the cemetery itself. */
  ceremonyPlace: string | null
  /** Cemetery as linked (page name) or as published. */
  cemeteryName: string | null
}

export function toListView(i: ListItem): ListView {
  const deathDate = isoDate(i.death_date)
  const cemetery = pageForEntity(i.cemetery_entity) ?? cemeteryBySlug(i.cemetery_slug) ?? matchCemetery(i.cemetery)
  const place = [clean(i.ceremony.location), clean(i.cemetery)].filter(Boolean).filter((v, idx, all) => all.findIndex((x) => same(x, v)) === idx).join(' · ')
  return {
    slug: i.slug,
    path: pathFor(i.slug),
    name: clean(i.name) ?? '',
    deathLine: [i.died_verb, deathDate ? plDate(deathDate) : null, ageText(i.age)].filter(Boolean).join(' '),
    funeralDate: isoDate(i.ceremony.date),
    funeralTime: hhmm(i.ceremony.time),
    place: place || null,
    cemetery,
    status: publicStatus(i.ceremony.status),
    photo: mediaUrl(i.photo as { url: string } | string | null),
    publishedAt: i.published_at ?? null,
    ceremonyPlace: (() => {
      const loc = clean(i.ceremony.location)
      const cem = clean(i.cemetery)
      return loc && !(cem && same(loc, cem)) ? loc : null
    })(),
    cemeteryName: cemetery?.name ?? clean(i.cemetery),
  }
}

/** Date (YYYY-MM-DD) and minutes since midnight in Poland. */
export function nowInPoland(now = new Date()): { date: string; minutes: number } {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Warsaw', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const h = Number(parts.find((x) => x.type === 'hour')?.value ?? 0)
  const m = Number(parts.find((x) => x.type === 'minute')?.value ?? 0)
  return { date: dayInPoland(0, now), minutes: h * 60 + m }
}

/** Minutes a ceremony stays in "upcoming" after its start time (it is still under way). */
export const CEREMONY_GRACE_MIN = 120

/** A ceremony from an earlier day, or today's whose start was more than CEREMONY_GRACE_MIN ago. */
export function ceremonyFinished(i: Pick<ListView, 'funeralDate' | 'funeralTime'>, now: { date: string; minutes: number }): boolean {
  if (!i.funeralDate) return false
  if (i.funeralDate < now.date) return true
  if (i.funeralDate > now.date || !i.funeralTime) return false
  const [h, m] = i.funeralTime.split(':').map(Number)
  return h * 60 + m + CEREMONY_GRACE_MIN <= now.minutes
}
