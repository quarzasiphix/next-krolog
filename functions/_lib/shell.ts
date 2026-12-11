import type { ObituaryEnv } from './obituaryApi'

/** The static page /nekrologi-szablon (Navbar, footer, an empty `detail` slot), built by Next. */
export async function shell(env: ObituaryEnv, request: Request): Promise<string> {
  const res = await env.ASSETS.fetch(new Request(new URL('/nekrologi-szablon', request.url).toString()))
  return res.ok ? res.text() : '<!DOCTYPE html><html lang="pl"><head><title>Nekrolog Łódź</title></head><body><main><div data-obituary-slot="detail"></div></main></body></html>'
}
