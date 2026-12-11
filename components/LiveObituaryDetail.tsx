'use client'

import { useEffect, useState, type MouseEvent } from 'react'

type Detail = { path: string; html: string; title: string; description: string; canonical: string; robots: string }
declare global {
  interface Window { __NEKROLOG_DETAIL__?: Detail }
}

const ROOT = '/nekrologi-lodz'
const ERROR_HTML = '<section class="mx-auto max-w-2xl px-4 py-10"><h1 class="text-xl font-semibold">Nekrolog chwilowo niedostępny</h1><p class="mt-2">Spróbuj ponownie za chwilę.</p><a class="mt-4 inline-block underline" href="/nekrologi-lodz">Wszystkie nekrologi</a></section>'

function initialDetail(): Detail | null {
  if (typeof window === 'undefined') return null
  const seed = window.__NEKROLOG_DETAIL__
  return seed?.path === window.location.pathname ? seed : null
}

export default function LiveObituaryDetail() {
  // Unlike the empty static export, the browser already has the exact SSR
  // content. React therefore does not replace it with an empty element.
  const [detail, setDetail] = useState<Detail | null>(initialDetail)

  useEffect(() => {
    const path = window.location.pathname
    if (!/^\/nekrologi-lodz\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path)) return
    let disposed = false
    let active: AbortController | null = null
    let timer: ReturnType<typeof setTimeout> | undefined
    const visible = () => document.visibilityState === 'visible'

    async function refresh() {
      if (disposed || active || !visible()) return
      if (timer) clearTimeout(timer)
      const controller = new AbortController()
      active = controller
      const deadline = setTimeout(() => controller.abort(), 10_000)
      try {
        const response = await fetch(path + '?live=1', {
          cache: 'no-store', signal: controller.signal, headers: { accept: 'application/json' },
        })
        if (![200, 404, 410, 503].includes(response.status) || !response.headers.get('content-type')?.includes('application/json')) {
          throw new Error('Invalid obituary response')
        }
        const data = await response.json() as Detail
        if (data.path !== path || typeof data.html !== 'string' || typeof data.title !== 'string' ||
            typeof data.description !== 'string' || typeof data.canonical !== 'string' || typeof data.robots !== 'string') {
          throw new Error('Invalid obituary content')
        }
        if (!disposed) setDetail(previous => previous?.html === data.html && previous.title === data.title &&
          previous.description === data.description && previous.canonical === data.canonical && previous.robots === data.robots ? previous : data)
      } catch {
        if (!disposed) setDetail({ path, html: ERROR_HTML, title: 'Nekrolog chwilowo niedostępny | Nekrolog Łódź',
          description: 'Nekrolog chwilowo niedostępny.', canonical: window.location.origin + ROOT, robots: 'noindex, follow' })
      } finally {
        clearTimeout(deadline)
        active = null
        if (!disposed && visible()) timer = setTimeout(refresh, 30_000)
      }
    }

    function onVisibility() {
      if (visible()) void refresh()
      else if (timer) clearTimeout(timer)
    }

    void refresh()
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('focus', onVisibility)
    window.addEventListener('pageshow', onVisibility)
    return () => {
      disposed = true
      active?.abort()
      if (timer) clearTimeout(timer)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('focus', onVisibility)
      window.removeEventListener('pageshow', onVisibility)
    }
  }, [])

  useEffect(() => {
    if (!detail) return
    document.title = detail.title
    for (const [name, content] of [['description', detail.description], ['robots', detail.robots]]) {
      let tag = document.head.querySelector<HTMLMetaElement>('meta[name="' + name + '"]')
      if (!tag) { tag = document.createElement('meta'); tag.name = name; document.head.appendChild(tag) }
      tag.content = content
    }
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical) }
    canonical.href = detail.canonical
  }, [detail])

  async function onClick(event: MouseEvent<HTMLDivElement>) {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>('[data-share]') : null
    if (!button) return
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: window.location.href })
      else if (navigator.clipboard) { await navigator.clipboard.writeText(window.location.href); button.textContent = 'Skopiowano link' }
    } catch { /* canceled share or unavailable clipboard */ }
  }

  return <div data-obituary-slot="detail" className="relative bg-[#10100f]" onClick={onClick} dangerouslySetInnerHTML={{ __html: detail?.html ?? '' }} suppressHydrationWarning />
}
