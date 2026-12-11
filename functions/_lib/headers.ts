// Pages applies public/_headers only to static assets, not to Function responses: repeat the site-wide
// security headers here, and keep preview deployments (*.pages.dev) out of search engines.
export function htmlHeaders(request: Request, extra: Record<string, string> = {}): Record<string, string> {
  const host = new URL(request.url).hostname
  return {
    'content-type': 'text/html; charset=utf-8',
    'x-content-type-options': 'nosniff',
    'x-frame-options': 'DENY',
    'referrer-policy': 'strict-origin-when-cross-origin',
    ...extra,
    ...(host.endsWith('.pages.dev') ? { 'x-robots-tag': 'noindex' } : {}),
  }
}
