// Validates public/_redirects against Cloudflare Pages limits.
//
// Pages accepts 2000 static + 100 dynamic rules. A rule counts as dynamic when it
// has a splat (*) or placeholder (:name) — and so does EVERY rule after the first
// dynamic one. Beyond 100 dynamic rules Pages silently skips the rest of the file
// (this dropped 152 lines in production until 2026-12). Host-level sources
// (https://www...) are not supported in _redirects at all.
//
// Usage: node scripts/check-redirects.mjs   (exit 1 on any problem)

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

const file = join(process.cwd(), 'public', '_redirects')
const problems = []
const sources = new Map()
let firstDynamic = -1
let total = 0

readFileSync(file, 'utf8')
  .split('\n')
  .forEach((raw, index) => {
    const line = raw.trim()
    const lineNo = index + 1
    if (!line || line.startsWith('#')) return

    const [source, destination, status] = line.split(/\s+/)
    total += 1

    if (!destination) problems.push(`line ${lineNo}: missing destination`)
    if (status && !/^(301|302|303|307|308|200|404)!?$/.test(status)) {
      problems.push(`line ${lineNo}: unexpected status "${status}"`)
    }
    if (/^https?:\/\//.test(source)) {
      problems.push(`line ${lineNo}: host-level source "${source}" is not supported; use a Cloudflare Redirect Rule`)
    }

    const isDynamic = source.includes('*') || /\/:[A-Za-z]/.test(source)
    if (isDynamic && firstDynamic === -1) firstDynamic = total
    if (!isDynamic && firstDynamic !== -1) {
      problems.push(`line ${lineNo}: static rule "${source}" after a dynamic rule counts as dynamic; move splat rules to the end`)
    }

    if (sources.has(source)) problems.push(`line ${lineNo}: duplicate source "${source}" (first on line ${sources.get(source)})`)
    else sources.set(source, lineNo)

    if (destination && source.replace(/\/$/, '') === destination.replace(/\/$/, '') && source === destination) {
      problems.push(`line ${lineNo}: redirect loop "${source}" -> "${destination}"`)
    }
  })

const dynamicCount = firstDynamic === -1 ? 0 : total - firstDynamic + 1
const staticCount = total - dynamicCount
if (dynamicCount > 100) problems.push(`${dynamicCount} dynamic rules (limit 100)`)
if (staticCount > 2000) problems.push(`${staticCount} static rules (limit 2000)`)

if (problems.length) {
  console.error(`[check-redirects] ${problems.length} problem(s) in public/_redirects:`)
  for (const problem of problems) console.error(`  - ${problem}`)
  process.exit(1)
}
console.log(`[check-redirects] OK: ${staticCount} static + ${dynamicCount} dynamic rules`)
