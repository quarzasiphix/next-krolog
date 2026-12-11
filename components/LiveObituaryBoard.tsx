'use client'

import { useEffect, useRef } from 'react'

const REFRESH_MS = 30_000
const ERROR_HTML = '<section class="mx-auto max-w-[65rem] px-5 pb-10 pt-2"><h2 class="text-xl font-semibold">Nekrologi</h2><p class="mt-2 text-gray-300">Lista nekrologów jest chwilowo niedostępna. Spróbuj ponownie za chwilę.</p></section>'
const EMPTY = { __html: '' }

// Pages Functions inject the first render into this otherwise empty static slot.
// React owns the wrapper, but not its HTML. Refresh only that HTML, not the page.
export default function LiveObituaryBoard() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const slot = ref.current
    if (!slot) return
    let stopped = false
    let inFlight: AbortController | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    let lastHtml: string | null = null

    function replace(html: string) {
      if (!slot || html === lastHtml) return
      const input = slot.querySelector<HTMLInputElement>('#ob-q')
      const value = input?.value
      const focused = input && document.activeElement === input
      const selection = focused ? [input.selectionStart, input.selectionEnd] : null
      const link = document.activeElement instanceof HTMLAnchorElement && slot.contains(document.activeElement)
        ? document.activeElement.getAttribute('href') : null
      // Only our same-origin endpoint can supply HTML; it uses the shared,
      // escaped server renderer. Never interpolate API values into HTML here.
      slot.innerHTML = html
      lastHtml = html
      const next = slot.querySelector<HTMLInputElement>('#ob-q')
      if (next && value !== undefined) {
        next.value = value
        if (focused) {
          next.focus({ preventScroll: true })
          if (selection && selection[0] !== null && selection[1] !== null) {
            try { next.setSelectionRange(selection[0], selection[1]) } catch { /* search inputs vary by browser */ }
          }
        }
      } else if (link) {
        Array.from(slot.querySelectorAll<HTMLAnchorElement>('a')).find(a => a.getAttribute('href') === link)?.focus({ preventScroll: true })
      }
    }

    const isVisible = () => document.visibilityState === 'visible'

    async function refresh() {
      if (stopped || inFlight || !isVisible()) return
      if (timer) clearTimeout(timer)
      const controller = new AbortController()
      inFlight = controller
      const deadline = setTimeout(() => controller.abort(), 10_000)
      try {
        const url = new URL('/nekrologi-lodz', window.location.origin)
        url.searchParams.set('live', '1')
        const q = new URLSearchParams(window.location.search).get('q')
        if (q) url.searchParams.set('q', q)
        const response = await fetch(url, {
          cache: 'no-store',
          headers: { accept: 'application/json' },
          signal: controller.signal,
        })
        if (!response.headers.get('content-type')?.includes('application/json')) throw new Error('Unexpected refresh response')
        const body: { html?: unknown } = await response.json()
        if (!response.ok && response.status !== 503) throw new Error('Refresh failed')
        if (typeof body.html !== 'string') throw new Error('Missing board')
        if (!stopped) replace(body.html)
      } catch {
        // Do not continue displaying an unverified list after a failed refresh.
        if (!stopped) replace(ERROR_HTML)
      } finally {
        clearTimeout(deadline)
        inFlight = null
        if (!stopped && isVisible()) timer = setTimeout(refresh, REFRESH_MS)
      }
    }

    function onVisibility() {
      if (isVisible()) void refresh()
      else if (timer) clearTimeout(timer)
    }

    void refresh()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', onVisibility)
    window.addEventListener('pageshow', onVisibility)
    return () => {
      stopped = true
      inFlight?.abort()
      if (timer) clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', onVisibility)
      window.removeEventListener('pageshow', onVisibility)
    }
  }, [])

  return <div ref={ref} data-obituary-slot="hub" className="relative bg-[#10100f]" dangerouslySetInnerHTML={EMPTY} suppressHydrationWarning />
}
