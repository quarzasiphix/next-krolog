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

/** Markdown / JSON / iCalendar copies: never in the search index (the HTML page is canonical), linked back to it. */
export function dataHeaders(request: Request, type: 'md' | 'json' | 'ics', canonical: string | null, extra: Record<string, string> = {}): Record<string, string> {
  const contentType = { md: 'text/markdown; charset=utf-8', json: 'application/json; charset=utf-8', ics: 'text/calendar; charset=utf-8' }[type]
  return {
    ...htmlHeaders(request),
    'content-type': contentType,
    'x-robots-tag': 'noindex',
    'access-control-allow-origin': '*',
    'content-signal': 'search=yes, ai-input=yes, ai-train=no',
    ...(canonical ? { link: `<${canonical}>; rel="canonical"` } : {}),
    ...extra,
  }
}
