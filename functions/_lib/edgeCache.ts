// Edge cache for obituary pages: a fresh copy for 60 s, plus a "last good" copy used only when the KsięgaI API is
// down. A withdrawn obituary (410) deletes its last good copy, so it is never served again.
const FRESH = 60
const LAST_GOOD = 6 * 3600

type CacheLike = { match(k: Request): Promise<Response | undefined>; put(k: Request, r: Response): Promise<void>; delete(k: Request): Promise<boolean> }
const cache = (): CacheLike | null => (typeof caches !== 'undefined' ? ((caches as unknown as { default: CacheLike }).default ?? null) : null)

const key = (url: string, kind: 'fresh' | 'good') => new Request(`${url.split('#')[0]}${url.includes('?') ? '&' : '?'}__ob=${kind}`)

export async function cachedFresh(url: string): Promise<Response | null> {
  return (await cache()?.match(key(url, 'fresh'))) ?? null
}

export async function cachedLastGood(url: string): Promise<Response | null> {
  return (await cache()?.match(key(url, 'good'))) ?? null
}

/** Stores a 200 response (fresh + last good). Call through waitUntil. */
export async function remember(url: string, html: string, headers: Record<string, string>): Promise<void> {
  const c = cache()
  if (!c) return
  await Promise.all([
    c.put(key(url, 'fresh'), new Response(html, { headers: { ...headers, 'cache-control': `public, max-age=${FRESH}` } })),
    c.put(key(url, 'good'), new Response(html, { headers: { ...headers, 'cache-control': `public, max-age=${LAST_GOOD}` } })),
  ])
}

export async function forget(url: string): Promise<void> {
  const c = cache()
  if (!c) return
  await Promise.all([c.delete(key(url, 'fresh')), c.delete(key(url, 'good'))])
}
