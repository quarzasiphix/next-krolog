import { spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { generateAgentArtifacts } from './generate-agent-discovery.mjs'

const root = process.cwd()

// Fail fast if public/_redirects would exceed Cloudflare Pages limits (silently skipped lines otherwise).
const redirectCheck = spawnSync(process.execPath, [join(root, 'scripts', 'check-redirects.mjs')], {
  stdio: 'inherit',
})
if (redirectCheck.status !== 0) {
  process.exit(redirectCheck.status ?? 1)
}

// Refresh the Google rating before building (writes lib/data/google-rating.json).
// Never fails the build — the script keeps the last good value on any error.
const ratingResult = spawnSync(process.execPath, [join(root, 'scripts', 'fetch-google-rating.mjs')], {
  stdio: 'inherit',
})
if (ratingResult.status !== 0) {
  console.warn('[next-build] fetch-google-rating exited non-zero; continuing with cached rating.')
}

const primaryNodeModules = join(root, 'node_modules')
const fallbackNodeModules = join(root, '.deps-fresh', 'node_modules')
const activeNodeModules = existsSync(join(primaryNodeModules, 'next', 'package.json'))
  ? primaryNodeModules
  : fallbackNodeModules

const nextBin = join(activeNodeModules, 'next', 'dist', 'bin', 'next')
const pathKey = process.platform === 'win32' ? 'Path' : 'PATH'

const result = spawnSync(process.execPath, [nextBin, 'build'], {
  stdio: 'inherit',
  env: {
    ...process.env,
    NODE_PATH: [activeNodeModules, process.env.NODE_PATH]
      .filter(Boolean)
      .join(process.platform === 'win32' ? ';' : ':'),
    [pathKey]: [join(activeNodeModules, '.bin'), process.env[pathKey], process.env.PATH]
      .filter(Boolean)
      .join(process.platform === 'win32' ? ';' : ':'),
  },
})

if ((result.status ?? 1) === 0) {
  const outDir = join(root, 'out')
  const sitemapDir = join(outDir, 'sitemap')
  const sitemapIndexPath = join(outDir, 'sitemap.xml')
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nekrolog-lodz.com'
  const stylesheetLine = `<?xml-stylesheet type="text/xsl" href="${siteUrl}/sitemap.xsl"?>`

  const injectStylesheet = (filePath) => {
    if (!existsSync(filePath)) {
      return
    }

    const source = readFileSync(filePath, 'utf8')

    if (source.includes('<?xml-stylesheet')) {
      return
    }

    const updated = source.replace(
      '<?xml version="1.0" encoding="UTF-8"?>',
      `<?xml version="1.0" encoding="UTF-8"?>\n${stylesheetLine}`
    )

    writeFileSync(filePath, updated, 'utf8')
  }

  injectStylesheet(sitemapIndexPath)

  if (existsSync(sitemapDir)) {
    const sitemapFiles = readdirSync(sitemapDir)
      .filter((file) => file.endsWith('.xml'))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))

    sitemapFiles.forEach((file) => {
      injectStylesheet(join(sitemapDir, file))
    })
  }
  // Agent discovery first (JSON companions, agent-data, api-catalog, skills, llms.txt index),
  // then the Markdown copy of every page (export-markdown.mjs owns *.md and /index.md).
  await generateAgentArtifacts({ root, outDir, activeNodeModules })

  // Markdown copy of every indexable page for AI assistants (/index.md, /pogrzeb-lodz.md, ...).
  const markdownResult = spawnSync(process.execPath, [join(root, 'scripts', 'export-markdown.mjs'), outDir, siteUrl], {
    stdio: 'inherit',
  })
  if (markdownResult.status !== 0) {
    console.error('[next-build] export-markdown failed')
    process.exit(markdownResult.status ?? 1)
  }
}

process.exit(result.status ?? 1)
