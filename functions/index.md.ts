// /index.md: the build's Markdown copy of the homepage (scripts/export-markdown.mjs) with the live lists added,
// so AI assistants see the same "Nadchodzące pogrzeby" and "Najnowsze nekrologi" as the HTML. Noindex like every
// .md copy. API down or no channel: the static copy as it is.
import { loadHome } from './_lib/hub'
import { HOME_LATEST_LIMIT, HOME_UPCOMING_LIMIT } from './_lib/homeHtml'
import { mdListItem } from './_lib/obituaryData'
import type { ObituaryEnv } from './_lib/obituaryApi'

export const onRequestGet = async (ctx: { request: Request; env: ObituaryEnv }): Promise<Response> => {
  const url = new URL(ctx.request.url)
  const [asset, data] = await Promise.all([ctx.env.ASSETS.fetch(new Request(`${url.origin}/index.md`)), loadHome(ctx.env)])
  if (!asset.ok) return asset
  let md = await asset.text()
  const live = !data.missing && !data.unavailable
  if (live) {
    const section = (title: string, items: string[], empty: string) => `## ${title}\n\n${items.length ? items.join('\n') : empty}\n`
    md = md.trimEnd() + '\n\n' +
      section('Nadchodzące pogrzeby', data.upcoming.slice(0, HOME_UPCOMING_LIMIT).map(mdListItem), 'Nie ma zaplanowanych pogrzebów z opublikowanym nekrologiem.') + '\n' +
      section('Najnowsze nekrologi', data.latest.slice(0, HOME_LATEST_LIMIT).map(mdListItem), 'Nie ma jeszcze opublikowanych nekrologów.') +
      '\nWszystkie nekrologi: https://nekrolog-lodz.com/nekrologi-lodz (wersja Markdown: https://nekrolog-lodz.com/nekrologi-lodz.md)\n'
  }
  return new Response(md, {
    status: 200,
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'cache-control': live ? 'public, max-age=60' : 'no-store',
      'x-robots-tag': 'noindex',
      'x-content-type-options': 'nosniff',
      link: '<https://nekrolog-lodz.com/>; rel="canonical"',
    },
  })
}
