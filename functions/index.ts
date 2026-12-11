// Homepage: add live public notices to the static Next shell before hydration.
import { injectPage, renderHomeObituaries } from './_lib/obituaryHtml'
import { loadHub } from './_lib/hub'
import type { ObituaryEnv } from './_lib/obituaryApi'
import { htmlHeaders } from './_lib/headers'

type Ctx = { request: Request; env: ObituaryEnv }

export const onRequestGet = async ({ request, env }: Ctx): Promise<Response> => {
  const [asset, data] = await Promise.all([
    env.ASSETS.fetch(new Request(new URL('/', request.url).toString())),
    loadHub(env, { q: null, dzien: null, cmentarz: null }),
  ])
  const shell = await asset.text()
  const page = injectPage(shell, { slot: 'home', html: renderHomeObituaries(data) })
  // Revalidate public data on every homepage request; never serve a stale HTML snapshot after withdrawal.
  return new Response(page, { status: asset.status, headers: htmlHeaders(request, { 'cache-control': 'no-store' }) })
}
