// /nekrologi-lodz.md and /nekrologi-lodz.json: the directory's lists without page chrome.
import type { ObituaryEnv } from './obituaryApi'
import { loadHub } from './hub'
import { LIST_SCHEMA, listItemJson, listMarkdown } from './obituaryData'
import { BASE_PATH, SITE } from './obituaryModel'
import { dataHeaders } from './headers'

type Ctx = { request: Request; env: ObituaryEnv }

const INTRO = 'Najnowsze nekrologi i informacje o uroczystościach pogrzebowych w Łodzi i okolicach. Daty pogrzebów w strefie czasowej Europe/Warsaw.'

export async function hubCopy({ request, env }: Ctx, format: 'md' | 'json'): Promise<Response> {
  const url = new URL(request.url)
  if (url.search) return Response.redirect(`${url.origin}${url.pathname}`, 301)
  const canonical = `${SITE}${BASE_PATH}`
  const data = await loadHub(env, { q: null, dzien: null, cmentarz: null })
  if (data.unavailable) return new Response(JSON.stringify({ error: 'unavailable' }), { status: 503, headers: dataHeaders(request, 'json', canonical, { 'cache-control': 'no-store', 'retry-after': '120' }) })
  const upcomingIds = new Set(data.upcoming.map((i) => i.slug))
  const latest = data.latest.filter((i) => !upcomingIds.has(i.slug)).slice(0, 10)
  if (format === 'json') {
    const body = {
      schema: LIST_SCHEMA,
      data: {
        url: canonical,
        generated_at: new Date().toISOString(),
        today: data.today,
        timezone: 'Europe/Warsaw',
        upcoming: data.upcoming.map(listItemJson),
        latest: latest.map(listItemJson),
        archive_url: `${SITE}${BASE_PATH}/archiwum`,
        source: { publisher: { name: 'Nekrolog Łódź', url: `${SITE}/` }, data_source: 'KsięgaI' },
      },
    }
    return new Response(JSON.stringify(body), { headers: dataHeaders(request, 'json', canonical, { 'cache-control': 'public, max-age=60' }) })
  }
  const md = listMarkdown({
    title: 'Nekrologi Łódź',
    intro: INTRO,
    sections: [{ title: 'Nadchodzące pogrzeby', items: data.upcoming }, { title: 'Najnowsze nekrologi', items: latest }],
    canonical,
  }) + `- Archiwum nekrologów: ${SITE}${BASE_PATH}/archiwum\n`
  return new Response(md, { headers: dataHeaders(request, 'md', canonical, { 'cache-control': 'public, max-age=60' }) })
}
