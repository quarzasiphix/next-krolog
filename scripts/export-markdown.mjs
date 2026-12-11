// Post-build: write a Markdown copy of every indexable exported page, for AI assistants and LLM crawlers.
//
//   out/index.html                    -> out/index.md                    (https://nekrolog-lodz.com/index.md)
//   out/pogrzeb-lodz.html             -> out/pogrzeb-lodz.md
//   out/uslugi/krematorium-lodz.html  -> out/uslugi/krematorium-lodz.md
//
// Each HTML page also gets <link rel="alternate" type="text/markdown" href="..."> so agents can find its copy.
// Only the page's <main> content is converted (no menu, footer or scripts). Pages marked noindex are skipped.
// No dependencies: Next's static export is well-formed, so a small tag scanner is enough.
//
// Usage: node scripts/export-markdown.mjs [outDir] [siteUrl]

import { readdirSync, readFileSync, writeFileSync, statSync, existsSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { pathToFileURL } from 'node:url'

const BUSINESS_FOOTER =
  'Nekrolog Łódź – rodzinny zakład pogrzebowy Jolanty Kostowskiej, ul. Legionów 48, 90-702 Łódź. ' +
  'Telefon całodobowy: +48 602 274 661.'

// nekrologi-szablon: obituary shell, filled per request by functions/ (docs/KSIEGAI-OBITUARIES.md)
const SKIP_FILES = new Set(['404.html', '500.html', '_not-found.html', 'nekrologi-szablon.html'])
const DROP_ELEMENTS = ['script', 'style', 'noscript', 'template', 'svg', 'nav', 'iframe', 'form', 'button', 'video', 'picture']
const BLOCK = new Set([
  'p', 'div', 'section', 'article', 'header', 'footer', 'aside', 'ul', 'ol', 'table', 'thead', 'tbody',
  'blockquote', 'figure', 'figcaption', 'details', 'summary', 'dl', 'address', 'main', 'hr',
])

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…' }

export function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
    if (code[0] === '#') {
      const n = code[1].toLowerCase() === 'x' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10)
      return Number.isFinite(n) ? String.fromCodePoint(n) : match
    }
    return ENTITIES[code.toLowerCase()] ?? match
  })
}

function attr(tag, name) {
  const m = tag.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, 'i'))
  return m ? decodeEntities(m[2] ?? m[3] ?? '') : undefined
}

function meta(html, re) {
  const m = html.match(re)
  return m ? decodeEntities(m[1]).trim() : ''
}

function stripElements(html) {
  let out = html.replace(/<!--[\s\S]*?-->/g, '')
  for (const name of DROP_ELEMENTS) {
    out = out.replace(new RegExp(`<${name}\\b[\\s\\S]*?</${name}>`, 'gi'), ' ')
  }
  // Elements hidden from everyone (e.g. sr-only duplicates are kept; aria-hidden decorations are not).
  return out.replace(/<(span|div|p)\b[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/gi, ' ')
}

function absolute(href, siteUrl) {
  if (!href || href.startsWith('#') || href.startsWith('javascript:')) return ''
  if (/^(https?:|tel:|mailto:)/i.test(href)) return href
  return siteUrl + (href.startsWith('/') ? href : `/${href}`)
}

/** Convert the inner HTML of <main> to Markdown. */
export function htmlToMarkdown(html, siteUrl) {
  const src = stripElements(html)
  const out = []
  const lists = [] // stack of { ordered, n }
  const links = [] // stack of { href, start }
  let table = null // { rows: string[][], row: string[] | null, cell: string[] | null }
  let pre = 0
  // Set right after a list marker: blocks are suppressed and a numeric badge repeating the number is dropped.
  let marker = null

  const write = (s) => {
    if (table?.cell) table.cell.push(s)
    else out.push(s)
  }
  const block = () => {
    if (!marker) write('\n\n')
  }
  const lastChar = () => {
    const buf = table?.cell ?? out
    for (let i = buf.length - 1; i >= 0; i--) if (buf[i]) return buf[i][buf[i].length - 1]
    return ''
  }

  const re = /<(\/?)([a-z][a-z0-9]*)\b([^>]*)>|([^<]+)/gi
  let m
  while ((m = re.exec(src))) {
    const [, closing, rawName, , text] = m
    if (text !== undefined) {
      const t = decodeEntities(text)
      if (marker && !pre) {
        if (!t.trim()) continue
        if (t.trim().replace(/\.$/, '') === marker) {
          marker = ' ' // badge consumed; keep suppressing blocks until the item's real content
          continue
        }
        marker = null
      }
      write(pre ? t : t.replace(/\s+/g, ' '))
      continue
    }
    const name = rawName.toLowerCase()
    const tag = m[0]

    if (/^h[1-6]$/.test(name) && lists.length) {
      // A heading inside a list item (e.g. numbered steps) becomes the item's bold lead-in.
      write('**')
      if (!closing) marker = null
    } else if (/^h[1-6]$/.test(name)) {
      write(closing ? '\n\n' : `\n\n${'#'.repeat(Number(name[1]))} `)
    } else if (name === 'li') {
      if (!closing) {
        const list = lists[lists.length - 1]
        const indent = '  '.repeat(Math.max(0, lists.length - 1))
        const n = list?.ordered ? ++list.n : 0
        write(`\n\n${indent}${n ? `${n}.` : '-'} `)
        marker = n ? String(n) : '-'
      } else {
        marker = null
      }
    } else if (name === 'dt') {
      write(closing ? '**: ' : '\n- **')
    } else if (name === 'dd') {
      // inline after its <dt>
    } else if (name === 'ul' || name === 'ol') {
      if (closing) lists.pop()
      else lists.push({ ordered: name === 'ol', n: 0 })
      block()
    } else if (name === 'br') {
      write('  \n')
    } else if (name === 'strong' || name === 'b') {
      write('**')
    } else if (name === 'a') {
      if (!closing) {
        marker = null
        if (lastChar() === ')') write(' · ')
        links.push({ href: absolute(attr(tag, 'href'), siteUrl), start: table?.cell ? table.cell.length : out.length })
        write('[')
      } else {
        const link = links.pop()
        const buf = table?.cell ?? out
        const label = buf.slice(link.start + 1).join('').replace(/\s+/g, ' ').trim()
        buf.length = link.start
        if (!label) continue
        write(link.href ? `[${label}](${link.href})` : label)
      }
    } else if (name === 'pre') {
      pre += closing ? -1 : 1
      write(closing ? '\n```\n\n' : '\n\n```\n')
    } else if (name === 'table') {
      if (!closing) table = { rows: [], row: null, cell: null }
      else if (table) {
        const rows = table.rows.filter((r) => r.some((c) => c))
        table = null
        if (rows.length) {
          const width = Math.max(...rows.map((r) => r.length))
          const fmt = (r) => `| ${Array.from({ length: width }, (_, i) => (r[i] ?? '').replace(/\|/g, '\\|')).join(' | ')} |`
          out.push('\n\n' + [fmt(rows[0]), `|${' --- |'.repeat(width)}`, ...rows.slice(1).map(fmt)].join('\n') + '\n\n')
        }
      }
    } else if (table && name === 'tr') {
      if (!closing) table.row = []
      else if (table.row) {
        table.rows.push(table.row)
        table.row = null
      }
    } else if (table && (name === 'td' || name === 'th')) {
      if (!closing) table.cell = []
      else if (table.cell) {
        table.row?.push(table.cell.join('').replace(/\s+/g, ' ').trim())
        table.cell = null
      }
    } else if (name === 'span' && closing) {
      write(' ') // badges and labels are often adjacent spans; extra spaces are collapsed below
    } else if (BLOCK.has(name)) {
      block()
    }
  }

  return out
    .join('')
    .split('\n')
    .map((line) => line.replace(/[ \t]+$/g, (s) => (s === '  ' ? s : '')).replace(/^[ \t]+(?=[^-\d\s])/, ''))
    .join('\n')
    .replace(/\*\*\s*\*\*/g, '')
    .replace(/(\S) {2,}(?=\S)/g, '$1 ')
    .replace(/^(#{1,6}) +$/gm, '')
    .replace(/^- *$/gm, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Returns the Markdown document for one exported page, or null when the page should not get one. */
export function pageToMarkdown(html, { siteUrl, path }) {
  if (/<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html)) return null
  const start = html.search(/<main\b/i)
  const end = html.lastIndexOf('</main>')
  if (start < 0 || end < start) return null

  const title = meta(html, /<title>([^<]*)<\/title>/i)
  const description = meta(html, /<meta[^>]+name="description"[^>]+content="([^"]*)"/i)
  const canonical = meta(html, /<link[^>]+rel="canonical"[^>]+href="([^"]*)"/i) || siteUrl + (path === '/' ? '' : path)
  const body = htmlToMarkdown(html.slice(html.indexOf('>', start) + 1, end), siteUrl)
  if (!body) return null

  const yaml = (v) => JSON.stringify(v)
  return [
    '---',
    `title: ${yaml(title)}`,
    description ? `description: ${yaml(description)}` : null,
    `url: ${canonical}`,
    `language: ${meta(html, /<html[^>]*\slang="([^"]+)"/i) || 'pl'}`,
    '---',
    '',
    body,
    '',
    '---',
    '',
    BUSINESS_FOOTER,
    `Źródło: ${canonical}`,
    '',
  ]
    .filter((line) => line !== null)
    .join('\n')
}

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) return name === '_next' ? [] : walk(full)
    return name.endsWith('.html') ? [full] : []
  })
}

export function exportMarkdown(outDir, siteUrl) {
  let written = 0
  for (const file of walk(outDir)) {
    const rel = relative(outDir, file).split(sep).join('/')
    if (SKIP_FILES.has(rel)) continue
    const route = rel === 'index.html' ? '/' : `/${rel.replace(/(\/index)?\.html$/, '')}`
    const mdRel = route === '/' ? 'index.md' : `${route.slice(1)}.md`
    const html = readFileSync(file, 'utf8')
    const markdown = pageToMarkdown(html, { siteUrl, path: route })
    if (!markdown) continue

    writeFileSync(join(outDir, mdRel), markdown, 'utf8')
    if (!html.includes('type="text/markdown"')) {
      const link = `<link rel="alternate" type="text/markdown" href="/${mdRel}"/>`
      writeFileSync(file, html.replace('</head>', `${link}</head>`), 'utf8')
    }
    written++
  }
  return written
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const outDir = process.argv[2] || join(process.cwd(), 'out')
  const siteUrl = (process.argv[3] || process.env.NEXT_PUBLIC_SITE_URL || 'https://nekrolog-lodz.com').replace(/\/$/, '')
  if (!existsSync(outDir)) {
    console.error(`[export-markdown] ${outDir} not found`)
    process.exit(1)
  }
  console.log(`[export-markdown] wrote ${exportMarkdown(outDir, siteUrl)} Markdown pages`)
}
