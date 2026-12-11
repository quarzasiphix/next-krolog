// Static AI discovery artifacts for the public website. No database or private records.
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createRequire } from 'node:module'

const SITE = 'https://nekrolog-lodz.com'
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“' }
export function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, key) => {
    if (key[0] !== '#') return entities[key] ?? whole
    const n = key[1].toLowerCase() === 'x' ? Number.parseInt(key.slice(2), 16) : Number(key.slice(1))
    return n > 0 && n <= 0x10ffff && !(n >= 0xd800 && n <= 0xdfff) ? String.fromCodePoint(n) : whole
  })
}
const attr = (tag, name) => {
  const match = new RegExp('\\s' + name + '\\s*=\\s*(?:"([^"]*)"|\\x27([^\\x27]*)\\x27|([^\\s>]+))', 'i').exec(tag)
  return match ? decode(match[1] ?? match[2] ?? match[3]) : ''
}
const strip = html => html.replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style|template|noscript|svg)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
const text = html => decode(strip(html).replace(/<[^>]*>/g, ' ')).replace(/\s+/g, ' ').trim()
const mdEscape = value => String(value ?? '').replace(/[\\\x60*_[\]<>|~]/g, '\\$&').replace(/^\s*([#>+-]|\d+[.)])(?=\s|$)/gm, '\\$1')
const tags = (html, name) => [...html.matchAll(new RegExp('<' + name + '\\b[^>]*>', 'gi'))].map(m => m[0])

// Only parse the known, generated Next.js HTML, not arbitrary remote HTML.
// Never include scripts, navigation, footer, inputs, or hydration payloads.
export function extractPage(html) {
  const canonical = tags(html, 'link').find(t => attr(t, 'rel') === 'canonical')
  const description = tags(html, 'meta').find(t => attr(t, 'name') === 'description')
  const noindex = tags(html, 'meta').some(t => /^(robots|googlebot)$/i.test(attr(t, 'name')) && /\bnoindex\b/i.test(attr(t, 'content')))
  const start = /<main\b[^>]*>/i.exec(html)
  const end = html.toLowerCase().lastIndexOf('</main>')
  const main = start && end > start.index ? html.slice(start.index + start[0].length, end) : ''
  const cleaned = strip(main)
    .replace(/<(?:form|button|select|textarea)\b[^>]*>[\s\S]*?<\/(?:form|button|select|textarea)\s*>/gi, '')
    .replace(/<(?:input|iframe)\b[^>]*>/gi, '')
  const sections = []
  let current = { heading: null, paragraphs: [] }
  // Heading markers preserve semantic sections; block boundaries preserve lists and paragraphs.
  const chunks = cleaned.split(/(<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]\s*>)/gi)
  for (const chunk of chunks) {
    if (/^<h[1-6]\b/i.test(chunk)) {
      if (current.heading || current.paragraphs.length) sections.push(current)
      current = { heading: text(chunk), paragraphs: [] }
    } else {
      const blocks = chunk.replace(/<\/?(?:p|li|dt|dd|tr|td|th|div|section|article|ul|ol|br|blockquote|address)\b[^>]*>/gi, '\n').split('\n')
      current.paragraphs.push(...blocks.map(text).filter(Boolean))
    }
  }
  if (current.heading || current.paragraphs.length) sections.push(current)
  const faq = []
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)) {
    if (attr('<script ' + match[1] + '>', 'type') !== 'application/ld+json') continue
    try {
      const json = JSON.parse(match[2])
      const nodes = Array.isArray(json) ? json : [json, ...(Array.isArray(json?.['@graph']) ? json['@graph'] : [])]
      for (const node of nodes) {
        if (node?.['@type'] !== 'FAQPage') continue
        for (const q of Array.isArray(node.mainEntity) ? node.mainEntity : []) {
          const question = q?.name, answer = q?.acceptedAnswer?.text
          if (typeof question === 'string' && typeof answer === 'string' && !faq.some(x => x.question === question)) faq.push({ question, answer })
        }
      }
    } catch { /* malformed unrelated schema must not expose raw script content */ }
  }
  return {
    canonical: canonical ? attr(canonical, 'href') : null, noindex,
    title: text(html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''),
    description: description ? attr(description, 'content') : null, sections, faq,
  }
}
const urlFor = path => SITE + path
// JSON companions live at <page>/index.json. Markdown copies come from scripts/export-markdown.mjs
// (<page>.md, homepage /index.md), so there is one Markdown copy per page.
const companion = (path, ext) => ext === 'md'
  ? urlFor(path === '/' ? '/index.md' : path + '.md')
  : urlFor((path === '/' ? '' : path) + '/index.' + ext)
const pageKind = path => path.startsWith('/cmentarze-lodz/') ? 'cemetery' : path.startsWith('/uslugi/') ? 'service' : path.startsWith('/poradnik/') ? 'guide' : path.startsWith('/asortyment/') ? 'assortment' : 'information'
const publicPath = path => path === '/' || /^\/(?:cmentarze-lodz|uslugi|poradnik|asortyment)(?:\/[a-z0-9-]+)?$/.test(path) || /^\/(?:zaklad-pogrzebowy-lodz|nekrolog-lodz|nekrologi-lodz|klepsydra(?:-lodz)?|pogrzeb-lodz|uslugi-pogrzebowe-lodz|pogrzeb-bez-zaliczki|o-nas|kontakt|obszar-dzialania|formalnosci-pogrzebowe-lodz|urzad-stanu-cywilnego-lodz|zus-zasilek-pogrzebowy-lodz|dla-zakladow-pogrzebowych|repatriation-to-poland)$/.test(path)

export function renderMarkdown(record) {
  const lines = [
    '---', 'title: ' + JSON.stringify(record.title), 'canonical: ' + JSON.stringify(record.canonical_url),
    'json: ' + JSON.stringify(record.json_url), 'language: ' + JSON.stringify(record.language),
    '---', '# ' + mdEscape(record.title), '', record.description ? mdEscape(record.description) : '',
    '', 'Źródło: ' + record.canonical_url, 'Dane JSON: ' + record.json_url,
    'Treść informacyjna zakładu pogrzebowego; informacje o cmentarzach należy potwierdzić u zarządcy. Brak danych nie oznacza braku usługi.',
  ]
  const c = record.cemetery
  if (c) {
    lines.push('', '## Dane cmentarza', '', '- Nazwa: ' + mdEscape(c.officialName), '- Adres: ' + mdEscape(c.address),
      '- Dzielnica: ' + mdEscape(c.district), '- Rodzaj: ' + mdEscape(c.typeLabel), '- Zarządca: ' + mdEscape(c.manager),
      '- Ostatnia weryfikacja danych w serwisie: ' + c.lastVerified,
      '- Bramy (lato): ' + mdEscape(c.gateHours.summer), '- Bramy (zima): ' + mdEscape(c.gateHours.winter))
    if (c.coordinates) lines.push('- Współrzędne: ' + c.coordinates.lat + ', ' + c.coordinates.lng + (c.coordinates.approximate ? ' (przybliżone)' : ''))
    for (const office of [c.office, c.secondaryOffice].filter(Boolean)) {
      lines.push('', '### ' + mdEscape(office.name), '', '- Adres: ' + mdEscape(office.address), '- Telefon: ' + mdEscape(office.phone ?? 'nie podano'))
      if (office.phoneNote) lines.push('- Uwagi: ' + mdEscape(office.phoneNote))
      for (const h of office.hours) lines.push('- ' + mdEscape(h.days) + ': ' + mdEscape(h.hours))
    }
    lines.push('', '### Źródła informacji', '', ...c.sources.map(s => '- ' + mdEscape(s.label) + ': ' + s.url))
  }
  for (const section of record.sections) {
    if (section.heading) lines.push('', '## ' + mdEscape(section.heading))
    for (const p of section.paragraphs) lines.push('', mdEscape(p))
  }
  if (record.faq.length) {
    lines.push('', '## Pytania i odpowiedzi')
    for (const item of record.faq) lines.push('', '### ' + mdEscape(item.question), '', mdEscape(item.answer))
  }
  return lines.join('\n') + '\n'
}

const write = (out, path, value) => {
  const dest = join(out, path.replace(/^\//, ''))
  mkdirSync(dirname(dest), { recursive: true })
  writeFileSync(dest, typeof value === 'string' ? value : JSON.stringify(value, null, 2) + '\n', 'utf8')
}
const response = (description, schema = { type: 'object' }) => ({ description, content: { 'application/json': { schema } } })
export async function generateAgentArtifacts({ root, outDir, activeNodeModules }) {
  // Both source modules are self-contained TS data; transpile with the already-installed compiler.
  const require = createRequire(join(root, 'package.json'))
  const ts = require(join(activeNodeModules, 'typescript'))
  const loadData = async path => {
    const source = readFileSync(join(root, path), 'utf8')
    const { outputText } = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } })
    return import('data:text/javascript;base64,' + Buffer.from(outputText).toString('base64'))
  }
  const [{ cemeteries }, { generateSitemapEntries }, { BUSINESS_INFO }] = await Promise.all([
    loadData('lib/cemeteries.ts'), loadData('lib/sitemap-registry.ts'), loadData('lib/constants.ts'),
  ])
  const entries = generateSitemapEntries(SITE)
  const records = []
  for (const entry of entries) {
    const path = new URL(entry.url).pathname.replace(/\/$/, '') || '/'
    if (!publicPath(path)) continue
    const candidates = path === '/' ? ['index.html'] : [path.slice(1) + '.html', path.slice(1) + '/index.html']
    const file = candidates.map(p => join(outDir, p)).find(existsSync)
    if (!file) { console.warn('[agent-discovery] missing exported page:', path); continue }
    let html = readFileSync(file, 'utf8')
    const page = extractPage(html)
    if (page.noindex || !page.canonical || page.canonical.replace(/\/$/, '') !== urlFor(path).replace(/\/$/, '') || !page.title || !page.sections.length) {
      console.warn('[agent-discovery] skipped noncanonical/noindex/empty page:', path); continue
    }
    const kind = pageKind(path)
    const cemetery = kind === 'cemetery' ? cemeteries[path.split('/').at(-1)] : null
    if (kind === 'cemetery' && !cemetery) throw new Error('Missing cemetery source: ' + path)
    const record = {
      schema_version: '1.0', kind, title: page.title, description: page.description, language: path === '/repatriation-to-poland' ? 'en' : 'pl-PL',
      canonical_url: page.canonical, markdown_url: companion(path, 'md'), json_url: companion(path, 'json'),
      last_modified: cemetery?.lastVerified ?? new Date(entry.lastModified).toISOString(),
      source: 'public website of Nekrolog Łódź', sections: page.sections, faq: page.faq,
      ...(cemetery ? { cemetery } : {}),
    }
    const prefix = path === '/' ? '' : path
    write(outDir, prefix + '/index.json', record)
    // The Markdown alternate link is added by export-markdown.mjs.
    const links = '<link rel="alternate" type="application/json" href="' + record.json_url + '">' +
      '<link rel="describedby" type="text/plain" href="/llms.txt"><link rel="api-catalog" href="/.well-known/api-catalog">'
    if (!html.includes('</head>')) throw new Error('Missing HTML head: ' + path)
    html = html.replace('</head>', links + '</head>')
    writeFileSync(file, html, 'utf8')
    const { sections, faq, cemetery: unused, ...summary } = record
    records.push(summary)
  }
  for (const path of ['/', '/cmentarze-lodz', '/pogrzeb-lodz', '/poradnik/co-zrobic-po-smierci', '/nekrologi-lodz', ...Object.keys(cemeteries).map(s => '/cmentarze-lodz/' + s)]) {
    if (!records.some(r => r.canonical_url.replace(/\/$/, '') === urlFor(path).replace(/\/$/, ''))) throw new Error('Missing required agent companion: ' + path)
  }
  const business = {
    name: BUSINESS_INFO.name, legal_name: BUSINESS_INFO.legalName, nip: BUSINESS_INFO.nip,
    address: BUSINESS_INFO.address, phone: BUSINESS_INFO.phone, secondary_phone: BUSINESS_INFO.secondaryPhone,
    email: BUSINESS_INFO.email, service_area: BUSINESS_INFO.areaServed, services: BUSINESS_INFO.services,
    phone_availability: '24/7', pricing: 'individual quote; no upfront payment may be arranged with ZUS/KRUS funeral benefit settlement',
    canonical_url: SITE + '/', contact_url: SITE + '/kontakt',
  }
  write(outDir, '/agent-data/index.json', { schema_version: '1.0', business, pages: records, notices: { status: 'not_available', explanation: 'Informacje o nekrologach i klepsydrach są poradnikowe. Ten katalog nie zawiera aktualnych terminów pogrzebów ani akt rodzin.' } })
  write(outDir, '/agent-data/cemeteries.json', { schema_version: '1.0', cemeteries: Object.values(cemeteries).map(c => ({ ...c, canonical_url: urlFor('/cmentarze-lodz/' + c.slug), markdown_url: companion('/cmentarze-lodz/' + c.slug, 'md'), json_url: companion('/cmentarze-lodz/' + c.slug, 'json') })) })
  const paths = {
    '/agent-data/index.json': { get: { operationId: 'getPublicIndex', summary: 'Public page directory and funeral home contact', responses: { '200': response('Public directory') } } },
    '/agent-data/cemeteries.json': { get: { operationId: 'listCemeteries', summary: 'Published cemetery facts, sources and verification dates', responses: { '200': response('Cemetery directory') } } },
  }
  records.forEach((r, i) => { paths[new URL(r.json_url).pathname] = { get: { operationId: 'getPage' + (i + 1), summary: r.title, responses: { '200': response('Public page data') } } } })
  const api = SITE + '/agent-data/openapi.json'
  write(outDir, '/agent-data/openapi.json', { openapi: '3.1.0', info: { title: 'Nekrolog Łódź public information', version: '1.0.0', description: 'Read-only static public files. No live search, private cases, actual funeral schedule, or write operations.' }, servers: [{ url: SITE }], paths })
  write(outDir, '/.well-known/api-catalog', { linkset: [{ anchor: SITE + '/agent-data/', 'service-desc': [{ href: api, type: 'application/vnd.oai.openapi+json;version=3.1' }], 'service-doc': [{ href: SITE + '/llms.txt', type: 'text/plain' }] }] })
  const skillName = 'find-funeral-information'
  const skillPath = '/.well-known/agent-skills/' + skillName + '/SKILL.md'
  const skill = '---\nname: ' + skillName + '\ndescription: Read published cemetery facts and funeral guidance in Łódź.\n---\n# Find funeral information in Łódź\n\nRead ' + SITE + '/agent-data/index.json for the public page index and ' + SITE + '/agent-data/cemeteries.json for addresses, office and gate hours, sources and last verification dates. Follow the relevant JSON or Markdown link. Cite the canonical HTML page and distinguish cemetery management from funeral services. Confirm current hours and arrangements directly; do not infer availability, actual funeral schedules, personal information or prices. For individual arrangements, use the public contact information. Do not send personal data to this read-only directory.\n'
  write(outDir, skillPath, skill)
  write(outDir, '/.well-known/agent-skills/index.json', { skills: [{ name: skillName, type: 'skill-md', description: 'Read published cemetery facts and funeral guidance in Łódź.', url: skillPath, digest: 'sha256:' + createHash('sha256').update(skill).digest('hex') }] })
  const llmsPath = join(outDir, 'llms.txt')
  if (!existsSync(llmsPath)) throw new Error('Missing llms.txt')
  const appendix = '\n## Machine-readable page index (generated at build)\n\n' + records.map(r => '- [' + mdEscape(r.title) + '](' + r.markdown_url + '): JSON ' + r.json_url).join('\n') + '\n'
  writeFileSync(llmsPath, readFileSync(llmsPath, 'utf8') + appendix)
  console.log('[agent-discovery] generated ' + records.length + ' public HTML/Markdown/JSON sets')
  return records
}
