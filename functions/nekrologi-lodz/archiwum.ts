// /nekrologi-lodz/archiwum[?strona=N]: every published obituary, newest first, 20 per page.
// Each page is a plain link from the previous one (crawlable), self-canonical and indexable; a page past the end is 404.
import { listObituaries, type ObituaryEnv } from '../_lib/obituaryApi'
import { injectPage, plainHead, renderArchive, renderUnavailable } from '../_lib/obituaryHtml'
import { BASE_PATH, SITE, toListView } from '../_lib/obituaryModel'
import { cachedFresh, remember } from '../_lib/edgeCache'
import { snapshotEnabled } from '../_lib/obituaryProjection'
import { htmlHeaders } from '../_lib/headers'
import { shell } from '../_lib/shell'

type Ctx = { request: Request; env: ObituaryEnv; waitUntil(p: Promise<unknown>): void }

const PER_PAGE = 20
const MAX_PAGE = 50 // the API pages through at most 1000 entries

export const onRequestGet = async (ctx: Ctx): Promise<Response> => {
  const { request, env } = ctx
  const url = new URL(request.url)
  const raw = url.searchParams.get('strona')
  const page = raw && /^\d{1,3}$/.test(raw) ? Number(raw) : 1
  const cleanSearch = page > 1 ? `?strona=${page}` : ''
  if (url.search !== cleanSearch) return Response.redirect(`${url.origin}${BASE_PATH}/archiwum${cleanSearch}`, 301)
  if (page > MAX_PAGE) return new Response('Nie znaleziono', { status: 404, headers: htmlHeaders(request, { 'x-robots-tag': 'noindex' }) })

  const fresh = snapshotEnabled(env) ? null : await cachedFresh(request.url)
  if (fresh) return fresh

  const r = await listObituaries(env, { sort: 'published_desc', limit: String(PER_PAGE), ...(page > 1 ? { cursor: String((page - 1) * PER_PAGE) } : {}) })
  const canonical = `${SITE}${BASE_PATH}/archiwum${cleanSearch}`
  const title = `Archiwum nekrologów Łódź${page > 1 ? ` – strona ${page}` : ''}`
  if (r.kind === 'error' || r.kind === 'gone') {
    const html = injectPage(await shell(env, request), { slot: 'detail', html: renderUnavailable(), head: plainHead(title, 'Archiwum nekrologów chwilowo niedostępne.', canonical, 'noindex, follow') })
    return new Response(html, { status: 503, headers: htmlHeaders(request, { 'cache-control': 'no-store', 'retry-after': '120', 'x-robots-tag': 'noindex' }) })
  }
  const items = r.kind === 'ok' ? r.data.map(toListView) : []
  if (page > 1 && !items.length) return new Response('Nie znaleziono', { status: 404, headers: htmlHeaders(request, { 'x-robots-tag': 'noindex' }) })
  const hasNext = r.kind === 'ok' && !!r.next && page < MAX_PAGE
  const prevNext = [
    page > 1 ? `<link rel="prev" href="${SITE}${BASE_PATH}/archiwum${page > 2 ? `?strona=${page - 1}` : ''}">` : '',
    hasNext ? `<link rel="next" href="${SITE}${BASE_PATH}/archiwum?strona=${page + 1}">` : '',
  ].join('')
  const html = injectPage(await shell(env, request), {
    slot: 'detail',
    html: renderArchive({ items, page, hasNext }),
    // An empty archive (no channel yet) stays out of the index.
    head: plainHead(title, 'Archiwum nekrologów z Łodzi i okolic: wszystkie opublikowane nekrologi i informacje o pogrzebach, od najnowszych.', canonical, items.length ? 'index, follow' : 'noindex, follow', prevNext),
  })
  const headers = htmlHeaders(request, { 'cache-control': 'public, max-age=60', ...(items.length ? {} : { 'x-robots-tag': 'noindex' }) })
  if (!snapshotEnabled(env)) ctx.waitUntil(remember(request.url, html, headers))
  return new Response(html, { status: 200, headers })
}
