'use client'

import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { usePostHog } from 'posthog-js/react'

// Holds HTML that a Pages Function rendered into this static page (functions/, docs/KSIEGAI-OBITUARIES.md).
//
// Rules, because these pages must never lose valid server-rendered content:
// - The first render reads the slot's HTML from the server DOM, so hydration (and any client re-render React may
//   fall back to) keeps exactly what the server sent. The static build itself has an empty slot.
// - Nothing replaces non-empty server HTML. There is no background polling: the edge cache is 60 s and a reload
//   shows the current state.
// - Only when the slot is empty (a client-side navigation loaded the static page without the Function) does it fetch
//   the same URL and take the slot from that response. A failed fetch shows a reload link, never an empty list.
// - Buttons in the HTML (share, print) and analytics use one delegated click handler: inline scripts would not run
//   after a client render. Analytics carry the action only: no names, slugs or search text.

type SlotName = 'hub' | 'detail' | 'cemetery' | 'home'

const selector = (name: SlotName) => `[data-obituary-slot="${name}"]`

type Head = { title: string; meta: Array<[string, string]>; canonical: string | null }

/** The <head> values the Function wrote (title, description, robots, canonical, Open Graph). */
function serverHead(): Head | null {
  if (typeof document === 'undefined') return null
  const meta = Array.from(document.head.querySelectorAll<HTMLMetaElement>('meta[name="description"],meta[name="robots"],meta[property^="og:"]'))
    .map((m): [string, string] => [m.getAttribute('name') ? `name=${m.name}` : `property=${m.getAttribute('property')}`, m.content])
  return { title: document.title, meta, canonical: document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href ?? null }
}

/** Puts the server's head values back if a client render replaced them with the shell's defaults. */
function restoreHead(h: Head) {
  if (document.title !== h.title) document.title = h.title
  for (const [key, content] of h.meta) {
    const [attr, value] = key.split('=')
    const all = document.head.querySelectorAll<HTMLMetaElement>(`meta[${attr}="${value}"]`)
    all.forEach((m, i) => (i === 0 ? m.content !== content && (m.content = content) : m.remove()))
    if (!all.length) {
      const m = document.createElement('meta')
      m.setAttribute(attr, value)
      m.content = content
      document.head.appendChild(m)
    }
  }
  if (h.canonical) {
    const links = document.head.querySelectorAll<HTMLLinkElement>('link[rel="canonical"]')
    links.forEach((l, i) => (i === 0 ? l.href !== h.canonical && (l.href = h.canonical!) : l.remove()))
  }
}

function serverHtml(name: SlotName): string {
  if (typeof document === 'undefined') return ''
  return document.querySelector(selector(name))?.innerHTML ?? ''
}

const FALLBACK = '<div class="mx-auto max-w-[60rem] px-5 py-6 text-[#c9c5bc]"><p>Nie udało się wczytać listy. <a class="underline" href="">Odśwież stronę</a></p></div>'

export default function ObituarySlot({ name, className }: { name: SlotName; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const printFrame = useRef<HTMLIFrameElement | null>(null)
  const printing = useRef(false)
  useEffect(() => () => { printFrame.current?.remove() }, [])
  const [html, setHtml] = useState<string>(() => serverHtml(name))
  // Read during the first render, before React touches the DOM. Only the detail shell's head is rewritten.
  const [head] = useState<Head | null>(() => (name === 'detail' && serverHtml(name) ? serverHead() : null))
  const posthog = usePostHog()

  useEffect(() => {
    if (!head) return
    restoreHead(head)
    // Next applies the shell's metadata after hydration (title "Nekrolog | Nekrolog Łódź"), later than this
    // effect. Keep the server's values while the page is open. restoreHead only writes what differs, so its own
    // writes settle after one pass.
    const observer = new MutationObserver(() => restoreHead(head))
    observer.observe(document.head, { subtree: true, childList: true, characterData: true, attributes: true })
    return () => observer.disconnect()
  }, [head])

  useEffect(() => {
    if (html) return
    const controller = new AbortController()
    fetch(window.location.href, { signal: controller.signal, headers: { accept: 'text/html' }, credentials: 'same-origin' })
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((text) => {
        const doc = new DOMParser().parseFromString(text, 'text/html')
        // An empty slot in the response is deliberate (no funerals for a cemetery, no channel set up): keep it empty.
        setHtml(doc.querySelector(selector(name))?.innerHTML ?? '')
      })
      .catch(() => {
        if (!controller.signal.aborted && name !== 'cemetery') setHtml(FALLBACK)
      })
    return () => controller.abort()
    // Runs once per mounted page; `html` is only the initial value here.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name])

  // Search outcome, without the searched text.
  useEffect(() => {
    const root = ref.current?.querySelector<HTMLElement>('[data-ob-page="search"]')
    if (!root || !posthog) return
    const params = new URLSearchParams(window.location.search)
    posthog.capture('obituary_search', {
      results: Number(root.dataset.obResults ?? 0),
      has_results: root.dataset.obResults !== '0',
      by_name: params.has('q'),
      by_day: params.get('dzien') ?? null,
      by_cemetery: params.has('cmentarz'),
    })
  }, [html, posthog])

  // Print the published SVG/image in its own document, never the raw SVG URL or the
  // obituary page. A small safety margin prevents fractional page overflow in Chromium.
  async function printKlepsydra(link: HTMLAnchorElement) {
    if (printing.current) return
    const status = ref.current?.querySelector<HTMLElement>('[data-klepsydra-print-status]')
    const image = ref.current?.querySelector<HTMLImageElement>('.ob-kl img')
    if (!image) return
    printing.current = true
    link.setAttribute('aria-busy', 'true')
    if (status) {
      status.hidden = false
      status.textContent = 'Przygotowywanie klepsydry do druku…'
    }
    printFrame.current?.remove()
    const frame = document.createElement('iframe')
    frame.title = 'Wydruk klepsydry'
    frame.setAttribute('aria-hidden', 'true')
    frame.tabIndex = -1
    Object.assign(frame.style, {
      position: 'fixed', left: '-10000px', top: '0',
      width: '297mm', height: '210mm', border: '0',
    })
    document.body.appendChild(frame)
    printFrame.current = frame
    const clean = () => {
      frame.remove()
      if (printFrame.current === frame) printFrame.current = null
    }
    try {
      const doc = frame.contentDocument
      const win = frame.contentWindow
      if (!doc || !win) throw new Error('Print document unavailable')
      doc.title = image.alt || 'Klepsydra'
      const style = doc.createElement('style')
      style.textContent = `
        @page { size: A4 landscape; margin: 10mm; }
        html, body { margin: 0; padding: 0; background: white; }
        img { display: block; width: 100%; max-width: 275mm; height: 187mm;
          margin: 0 auto; object-fit: contain; break-inside: avoid;
          page-break-inside: avoid; }
      `
      doc.head.appendChild(style)
      const printImage = doc.createElement('img')
      printImage.alt = image.alt
      // The image URL is already validated and escaped by the obituary renderer.
      const loaded = new Promise<void>((resolve, reject) => {
        printImage.onload = () => resolve()
        printImage.onerror = () => reject(new Error('Print image unavailable'))
      })
      printImage.src = image.currentSrc || image.src
      doc.body.appendChild(printImage)
      await loaded
      if (typeof printImage.decode === 'function') await printImage.decode()
      if (printFrame.current !== frame) return
      if (status) { status.hidden = true; status.textContent = '' }
      // Keep the frame alive until afterprint; removing it immediately can blank
      // the preview in browsers whose print dialog is non-blocking.
      win.addEventListener('afterprint', clean, { once: true })
      win.focus()
      win.print()
    } catch {
      clean()
      if (status) {
        status.hidden = false
        status.textContent = 'Nie udało się przygotować klepsydry. Spróbuj ponownie.'
      }
    } finally {
      printing.current = false
      link.removeAttribute('aria-busy')
    }
  }

  async function onClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target instanceof Element ? event.target : null
    const tracked = target?.closest<HTMLElement>('[data-ob-track]')
    if (tracked && posthog) posthog.capture('obituary_action', { action: tracked.dataset.obTrack, page: name })
    const noticePrint = target?.closest<HTMLAnchorElement>('[data-print-klepsydra]')
    if (noticePrint) {
      event.preventDefault()
      await printKlepsydra(noticePrint)
      return
    }
    if (target?.closest('[data-print]')) {
      window.print()
      return
    }
    const share = target?.closest<HTMLButtonElement>('[data-share]')
    if (!share) return
    try {
      if (navigator.share) await navigator.share({ title: document.title, url: window.location.href })
      else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href)
        share.textContent = 'Skopiowano link'
      }
    } catch {
      /* share sheet closed or clipboard unavailable */
    }
  }

  return (
    <div
      ref={ref}
      data-obituary-slot={name}
      className={className}
      onClick={onClick}
      dangerouslySetInnerHTML={{ __html: html }}
      suppressHydrationWarning
    />
  )
}
