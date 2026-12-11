// Machine-readable copies of a public obituary: JSON (versioned contract), Markdown, JSON-LD and iCalendar.
// All four read the same ObituaryView as the HTML page (obituaryModel.ts), so they never disagree.
// Contract: docs/OBITUARY-PUBLIC-CONTRACT.md. Unknown values are null in JSON and left out everywhere else.
import { BASE_PATH, SITE, SITE_NAME, STATUS_LABEL, plDate, plDayDate, type ListView, type ObituaryView, type Stage } from './obituaryModel'

export const OBITUARY_SCHEMA = 'nekrolog-lodz/obituary@1'
export const LIST_SCHEMA = 'nekrolog-lodz/obituary-list@1'
export const CEMETERY_SCHEMA = 'nekrolog-lodz/cemetery@1'

const PUBLISHER = { name: SITE_NAME, url: `${SITE}/` }
const FUNERAL_HOME_ID = `${SITE}#funeral-home`

export const links = (v: { path: string }) => ({
  html: `${SITE}${v.path}`,
  markdown: `${SITE}${v.path}.md`,
  json: `${SITE}${v.path}.json`,
})

// ─── JSON ──────────────────────────────────────────────────────────────────────────────────────────────────────

const stageJson = (s: Stage) => ({
  kind: s.key.replace(/-\d+$/, ''),
  label: s.label,
  date: s.date,
  time: s.time,
  start: s.start,
  timezone: 'Europe/Warsaw',
  place: s.place,
  address: s.address,
  cemetery: s.cemetery ? { slug: s.cemetery.slug, name: s.cemetery.name, url: `${SITE}${s.cemetery.path}` } : null,
  geo: s.geo ? { latitude: s.geo.lat, longitude: s.geo.lng, approximate: s.geo.approximate } : null,
  status: s.status,
})

export function obituaryJson(v: ObituaryView) {
  return {
    schema: OBITUARY_SCHEMA,
    data: {
      id: v.id,
      slug: v.slug,
      url: v.url,
      canonical_url: v.url,
      name: { full: v.name, first: v.firstName, last: v.lastName, maiden: v.maidenName },
      birth_date: v.birthDate,
      death_date: v.deathDate,
      age: v.age,
      funeral: {
        status: v.status,
        status_label: STATUS_LABEL[v.status],
        note: v.statusNote,
        date: v.funeralDate,
        time: v.funeralTime,
        timezone: 'Europe/Warsaw',
        stages: v.stages.map(stageJson),
        details: v.extra,
      },
      cemetery: v.cemetery
        ? { slug: v.cemetery.slug, name: v.cemetery.name, official_name: v.cemetery.officialName, address: v.cemetery.address, url: `${SITE}${v.cemetery.path}` }
        : null,
      cemetery_name: v.cemeteryName,
      city: v.city,
      text: { intro: v.texts.intro, body: v.texts.body, family_message: v.texts.familyMessage, closing: v.texts.closing },
      photo_url: v.photo?.url ?? null,
      klepsydra_url: v.klepsydraUrl,
      klepsydra_image: v.klepsydraImage,
      organizer: v.organizer,
      published_at: v.publishedAt,
      updated_at: v.updatedAt,
      source: { publisher: PUBLISHER, data_source: 'KsięgaI', canonical_url: v.url },
      links: { ...links(v), calendar: v.stages.some((s) => s.date) ? `${SITE}${v.path}.ics` : null },
    },
  }
}

export const listItemJson = (i: ListView) => ({
  slug: i.slug,
  url: `${SITE}${i.path}`,
  name: i.name,
  death: i.deathLine || null,
  funeral: { date: i.funeralDate, time: i.funeralTime, place: i.place, status: i.status },
  cemetery: i.cemetery ? { slug: i.cemetery.slug, name: i.cemetery.name, url: `${SITE}${i.cemetery.path}` } : null,
  photo_url: i.photo,
  published_at: i.publishedAt,
  links: links(i),
})

// ─── Markdown ──────────────────────────────────────────────────────────────────────────────────────────────────

/** Text from the API in Markdown: no markup can be injected, line breaks are kept. */
export function mdText(v: string): string {
  return v.replace(/\r/g, '').replace(/([\\`*_[\]<>#|])/g, '\\$1')
}
const mdLine = (label: string, value: string | null | undefined) => (value ? `- ${label}: ${value}\n` : '')
const mdParas = (v: string) => mdText(v).split(/\n{2,}/).map((p) => p.trim()).filter(Boolean).join('\n\n')

function stageMd(s: Stage): string {
  return `### ${mdText(s.label)}\n\n` +
    (s.status !== 'scheduled' ? mdLine('Status', STATUS_LABEL[s.status]) : '') +
    mdLine('Data', s.date ? plDayDate(s.date) : null) +
    mdLine('Godzina', s.time) +
    mdLine('Miejsce', s.place ? mdText(s.place) : null) +
    mdLine('Adres', s.address ? mdText(s.address) : null) +
    (s.cemetery ? `- Cmentarz: [${mdText(s.cemetery.name)}](${SITE}${s.cemetery.path})\n` : '')
}

export function obituaryMarkdown(v: ObituaryView): string {
  const texts = [v.texts.intro, v.texts.body, v.texts.familyMessage, v.texts.closing].filter((t): t is string => !!t)
  return `# ${mdText(v.name)} — nekrolog\n\n` +
    `## Informacje o zmarłym\n\n` +
    mdLine('Imię i nazwisko', mdText(v.name)) +
    mdLine('Nazwisko rodowe', v.maidenName ? mdText(v.maidenName) : null) +
    mdLine('Data urodzenia', v.birthDate ? plDate(v.birthDate) : null) +
    mdLine('Data śmierci', v.deathDate ? plDate(v.deathDate) : null) +
    mdLine('Wiek', v.age != null ? `${v.age} ${v.age === 1 ? 'rok' : 'lat'}` : null) +
    `\n## Informacje o pogrzebie\n\n` +
    (v.status !== 'scheduled' ? `**${STATUS_LABEL[v.status]}.**${v.statusNote ? ` ${mdText(v.statusNote)}` : ''}\n\n` : '') +
    mdLine('Data', v.funeralDate ? plDayDate(v.funeralDate) : null) +
    mdLine('Godzina', v.funeralTime) +
    (v.cemetery ? `- Cmentarz: [${mdText(v.cemetery.name)}](${SITE}${v.cemetery.path})\n` : mdLine('Cmentarz', v.cemeteryName ? mdText(v.cemeteryName) : null)) +
    mdLine('Miejscowość', v.city ? mdText(v.city) : null) +
    mdLine('Adres cmentarza', v.cemeteryAddress ? mdText(v.cemeteryAddress) : v.cemetery?.address) +
    (!v.funeralDate && !v.funeralTime && !v.cemeteryName && !v.cemetery ? 'Nie podano szczegółów uroczystości.\n' : '') +
    (v.stages.length ? `\n## Przebieg uroczystości\n\n${v.stages.map(stageMd).join('\n')}` : '') +
    (v.extra ? `\n${mdParas(v.extra)}\n` : '') +
    (texts.length ? `\n## Treść nekrologu\n\n${texts.map(mdParas).join('\n\n')}\n` : '') +
    (v.klepsydraUrl ? `\n## Klepsydra\n\n- [Zobacz klepsydrę](${v.klepsydraUrl})\n` : '') +
    `\n## Źródło\n\n` +
    `- Wydawca: [${SITE_NAME}](${SITE}/)\n` +
    mdLine('Nekrolog przygotował', v.organizer ? mdText(v.organizer.name) + (v.organizer.phone ? `, tel. ${mdText(v.organizer.phone)}` : '') : null) +
    mdLine('Data publikacji', v.publishedAt?.slice(0, 10)) +
    mdLine('Ostatnia aktualizacja', v.updatedAt?.slice(0, 10)) +
    `- Adres kanoniczny: ${v.url}\n` +
    `- Wszystkie nekrologi: ${SITE}${BASE_PATH}\n`
}

/** One Markdown list line: linked name, death line, funeral date and time, status, cemetery page or place. */
export const mdListItem = (i: ListView) =>
    `- [${mdText(i.name)}](${SITE}${i.path})` +
    (i.deathLine ? ` — ${mdText(i.deathLine)}` : '') +
    (i.funeralDate ? `; pogrzeb ${plDayDate(i.funeralDate)}${i.funeralTime ? `, godz. ${i.funeralTime}` : ''}` : '') +
    (i.status !== 'scheduled' ? ` (${STATUS_LABEL[i.status].toLowerCase()})` : '') +
    (i.cemetery ? `, [${mdText(i.cemetery.name)}](${SITE}${i.cemetery.path})` : i.place ? `, ${mdText(i.place)}` : '')

export function listMarkdown(p: { title: string; intro: string; sections: Array<{ title: string; items: ListView[] }>; canonical: string }): string {
  const item = mdListItem
  return `# ${p.title}\n\n${p.intro}\n\n` +
    p.sections.map((s) => `## ${s.title}\n\n${s.items.length ? s.items.map(item).join('\n') : 'Brak opublikowanych nekrologów.'}\n`).join('\n') +
    `\n## Źródło\n\n- Wydawca: [${SITE_NAME}](${SITE}/)\n- Adres kanoniczny: ${p.canonical}\n`
}

// ─── JSON-LD ───────────────────────────────────────────────────────────────────────────────────────────────────

const EVENT_STATUS = { scheduled: 'https://schema.org/EventScheduled', postponed: 'https://schema.org/EventPostponed', cancelled: 'https://schema.org/EventCancelled' } as const

function placeLd(s: Stage) {
  const geo = s.geo && !s.geo.approximate ? { geo: { '@type': 'GeoCoordinates', latitude: s.geo.lat, longitude: s.geo.lng } } : {}
  if (s.cemetery) return { '@type': ['Place', 'Cemetery'], '@id': `${SITE}${s.cemetery.path}#cemetery`, name: s.cemetery.name, address: s.cemetery.address, url: `${SITE}${s.cemetery.path}`, ...geo }
  if (s.geo) return { '@type': ['Place', 'Cemetery'], name: s.geo.name, ...(s.geo.address ? { address: s.geo.address } : {}), ...geo }
  return { '@type': 'Place', name: s.place ?? s.address, ...(s.address ? { address: s.address } : {}) }
}

/** WebPage + Article (the obituary) + Person (the deceased) + one Event per dated, placed ceremony stage. */
export function obituaryJsonLd(v: ObituaryView): object {
  const pageId = `${v.url}#webpage`
  const personId = `${v.url}#person`
  const articleId = `${v.url}#obituary`
  const organizerId = v.organizer ? `${v.url}#organizer` : null
  const body = [v.texts.intro, v.texts.body, v.texts.familyMessage, v.texts.closing].filter(Boolean).join('\n\n')
  const events = v.stages
    .filter((s) => s.start && (s.place || s.address || s.cemetery))
    .map((s, i) => ({
      '@type': 'Event',
      '@id': `${v.url}#event-${i + 1}`,
      name: `${s.label} – ${v.name}`,
      startDate: s.start,
      eventStatus: EVENT_STATUS[s.status],
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: placeLd(s),
      about: { '@id': personId },
      ...(organizerId ? { organizer: { '@id': organizerId } } : {}),
      url: v.url,
    }))
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage', '@id': pageId, url: v.url, name: `${v.name} – nekrolog i informacje o pogrzebie`, inLanguage: 'pl-PL',
        isPartOf: { '@type': 'WebSite', '@id': `${SITE}/#website`, name: SITE_NAME, url: `${SITE}/` },
        mainEntity: { '@id': articleId }, about: { '@id': personId },
        ...(v.publishedAt ? { datePublished: v.publishedAt } : {}), ...(v.updatedAt ? { dateModified: v.updatedAt } : {}),
        breadcrumb: {
          '@type': 'BreadcrumbList',
          itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Strona główna', item: `${SITE}/` },
            { '@type': 'ListItem', position: 2, name: 'Nekrologi Łódź', item: `${SITE}${BASE_PATH}` },
            { '@type': 'ListItem', position: 3, name: v.name, item: v.url },
          ],
        },
      },
      {
        '@type': 'Article', '@id': articleId, headline: `${v.name} – nekrolog`, inLanguage: 'pl-PL', url: v.url,
        mainEntityOfPage: { '@id': pageId }, about: { '@id': personId },
        ...(body ? { articleBody: body } : {}),
        ...(v.photo ? { image: v.photo.url } : {}),
        ...(v.publishedAt ? { datePublished: v.publishedAt } : {}), ...(v.updatedAt ? { dateModified: v.updatedAt } : {}),
        publisher: { '@type': 'Organization', '@id': FUNERAL_HOME_ID, name: SITE_NAME, url: `${SITE}/` },
      },
      {
        '@type': 'Person', '@id': personId, name: v.name,
        ...(v.firstName ? { givenName: v.firstName } : {}), ...(v.lastName ? { familyName: v.lastName } : {}),
        ...(v.birthDate ? { birthDate: v.birthDate } : {}), ...(v.deathDate ? { deathDate: v.deathDate } : {}),
        ...(v.photo ? { image: v.photo.url } : {}),
      },
      ...(v.organizer && organizerId
        ? [{ '@type': 'FuneralHome', '@id': organizerId, name: v.organizer.name, ...(v.organizer.phone ? { telephone: v.organizer.phone } : {}), ...(v.organizer.url ? { url: v.organizer.url } : {}) }]
        : []),
      ...events,
    ],
  }
}

export function listJsonLd(p: { url: string; name: string; description: string; items: ListView[] }): object {
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${p.url}#collection`,
    url: p.url,
    name: p.name,
    description: p.description,
    inLanguage: 'pl-PL',
    isPartOf: { '@id': `${SITE}/#website` },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: p.items.length,
      itemListElement: p.items.map((i, n) => ({ '@type': 'ListItem', position: n + 1, url: `${SITE}${i.path}`, name: i.name })),
    },
  }
}

/** JSON for a <script> element: "<" is escaped so no value can close the tag. */
export const ldScript = (data: object) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`

// ─── iCalendar (RFC 5545), Europe/Warsaw ───────────────────────────────────────────────────────────────────────

const VTIMEZONE = [
  'BEGIN:VTIMEZONE', 'TZID:Europe/Warsaw',
  'BEGIN:DAYLIGHT', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0200', 'TZNAME:CEST', 'DTSTART:19700329T020000', 'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'TZOFFSETFROM:+0200', 'TZOFFSETTO:+0100', 'TZNAME:CET', 'DTSTART:19701025T030000', 'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
  'END:VTIMEZONE',
]

const icsText = (v: string) => v.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Lines longer than 75 octets are folded (RFC 5545 §3.1). */
function fold(line: string): string {
  const bytes = new TextEncoder().encode(line)
  if (bytes.length <= 75) return line
  const out: string[] = []
  let cur = ''
  let len = 0
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length
    if (len + n > (out.length ? 74 : 75)) { out.push(cur); cur = ''; len = 0 }
    cur += ch
    len += n
  }
  out.push(cur)
  return out.join('\r\n ')
}

const addDays = (iso: string, n: number) => {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10).replace(/-/g, '')
}

/** One VEVENT per dated stage. Returns null when nothing has a date. */
export function obituaryIcs(v: ObituaryView, now = new Date()): string | null {
  const dated = v.stages.filter((s) => s.date && s.status !== 'cancelled')
  if (!dated.length) return null
  const stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const events = dated.flatMap((s, i) => {
    const d = s.date!.replace(/-/g, '')
    const when = s.time
      ? (() => {
          const [h, m] = s.time.split(':').map(Number)
          const end = `${String(Math.min(h + 1, 23)).padStart(2, '0')}${String(m).padStart(2, '0')}00`
          return [`DTSTART;TZID=Europe/Warsaw:${d}T${s.time.replace(':', '')}00`, `DTEND;TZID=Europe/Warsaw:${d}T${end}`]
        })()
      : [`DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${addDays(s.date!, 1)}`]
    const location = [s.place, s.address ?? s.cemetery?.address].filter(Boolean).join(', ')
    return [
      'BEGIN:VEVENT',
      `UID:${v.id}-${i + 1}@nekrolog-lodz.com`,
      `DTSTAMP:${stamp}`,
      ...when,
      `SUMMARY:${icsText(`${s.label}: ${v.name}`)}`,
      ...(location ? [`LOCATION:${icsText(location)}`] : []),
      `DESCRIPTION:${icsText(`Nekrolog: ${v.url}`)}`,
      `URL:${v.url}`,
      ...(s.status === 'postponed' ? ['STATUS:TENTATIVE'] : ['STATUS:CONFIRMED']),
      'END:VEVENT',
    ]
  })
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Nekrolog Lodz//Nekrologi//PL', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', ...VTIMEZONE, ...events, 'END:VCALENDAR']
    .map(fold).join('\r\n') + '\r\n'
}
