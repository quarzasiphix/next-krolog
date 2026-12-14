// During snapshot rollout do not let an old HTML/JSON/media cache outlive the projection's visibility bound.
import type { ObituaryEnv } from './_lib/obituaryApi'
import { snapshotEnabled } from './_lib/obituaryProjection'

export async function onRequest(ctx: { request: Request; env: ObituaryEnv; next(): Promise<Response> }) {
  const response = await ctx.next()
  if (!snapshotEnabled(ctx.env)) return response
  const headers = new Headers(response.headers)
  headers.set('cache-control', 'no-store')
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers })
}
