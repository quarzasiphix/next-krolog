'use client'

import { Phone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

// Shared fixed CTA; keep the existing phone-click analytics location.
function CallBar() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/25 bg-black/95 px-3 pt-2 shadow-lg backdrop-blur md:hidden"
      style={{ paddingBottom: 'calc(0.5rem + env(safe-area-inset-bottom))' }}
    >
      <a
        href="tel:+48602274661"
        data-phone-location="sticky_mobile_bar"
        className="flex w-full items-center justify-center gap-2 rounded-md bg-primary py-2.5 text-base font-semibold text-black"
      >
        <Phone className="h-5 w-5" aria-hidden />
        <span>Zadzwoń 24/7: 602 274 661</span>
      </a>
    </div>
  )
}

/** Show the fallback only after the homepage CTA has passed above the fixed header.
 * A CTA below the initial viewport is NOT a reason to show the bar.
 */
function HomepageCallBar() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const cta = document.getElementById('home-phone-cta')
    const header = document.getElementById('site-header')
    if (!cta) {
      // Preserve emergency access if the hero CTA is ever removed.
      setVisible(true)
      return
    }

    let frame = 0
    const update = () => {
      frame = 0
      const headerBottom = header?.getBoundingClientRect().bottom ?? 0
      const rect = cta.getBoundingClientRect()
      setVisible(rect.height > 0 && rect.bottom <= headerBottom)
    }
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(schedule) : null
    observer?.observe(cta)
    const hero = cta.closest('section')
    if (hero) observer?.observe(hero)
    if (header) observer?.observe(header)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer?.disconnect()
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return visible ? <CallBar /> : null
}

export default function MobileCallBar() {
  const pathname = usePathname()
  // Keep the existing always-available call bar on non-homepage routes.
  return pathname === '/' ? <HomepageCallBar /> : <CallBar />
}
