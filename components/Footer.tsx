'use client'

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { Phone, Mail, MapPin } from 'lucide-react'
import { BUSINESS_INFO } from '@/lib/constants'
import { footerNavigation, legalNavigation } from '@/lib/primary-navigation'

const linkClass = 'inline-block rounded py-1 text-[15px] leading-snug text-gray-300 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'

export default function Footer() {
  const tovernetMountRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const mount = tovernetMountRef.current
    if (!mount || mount.querySelector('script')) return
    const script = document.createElement('script')
    script.src = 'https://tovernet.online/embed/footer-strip.js'
    script.async = true
    script.dataset.client = 'nekrolog-lodz'
    mount.appendChild(script)
  }, [])

  return (
    <footer className="border-t border-white/10 bg-[#0b0b0b] text-white" data-nosnippet>
      <div className="mx-auto max-w-6xl px-5 pb-8 pt-10 sm:px-8">
        <div className="flex flex-col gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link href="/" className="font-playfair text-2xl font-bold"><span className="text-primary">Nekrolog</span> Łódź</Link>
            <p className="mt-2 text-sm text-gray-300">Rodzinny zakład pogrzebowy od {BUSINESS_INFO.foundedYear} roku.</p>
            <a href={BUSINESS_INFO.mapUrl} target="_blank" rel="noopener noreferrer" className={linkClass + ' mt-2'}><MapPin className="mr-1 inline h-4 w-4 text-primary" aria-hidden /> Legionów 48, 90-702 Łódź</a>
            <p className="text-sm text-gray-400">Biuro: pon.–pt. 8:00–16:00, sob. 9:00–13:00</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-8">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Organizacja pogrzebów · 24/7</p>
              <a href={'tel:' + BUSINESS_INFO.phone.replace(/\s/g, '')} data-phone-location="footer_primary" className="inline-flex items-center gap-2 text-lg font-semibold text-primary"><Phone className="h-4 w-4" aria-hidden />{BUSINESS_INFO.phone}</a>
            </div>
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Transport międzynarodowy · 24/7</p>
              <a href={'tel:' + BUSINESS_INFO.secondaryPhone.replace(/\s/g, '')} data-phone-location="footer_international" className="inline-flex items-center gap-2 text-lg font-semibold text-primary"><Phone className="h-4 w-4" aria-hidden />{BUSINESS_INFO.secondaryPhone}</a>
            </div>
            <a href={'mailto:' + BUSINESS_INFO.email} className={linkClass + ' sm:col-span-2 break-all'}><Mail className="mr-2 inline h-4 w-4 text-primary" aria-hidden />{BUSINESS_INFO.email}</a>
          </div>
        </div>
        <nav aria-label="Nawigacja w stopce" className="grid grid-cols-1 gap-7 py-8 min-[400px]:grid-cols-2 lg:grid-cols-4">
          {footerNavigation.map(group => (
            <div key={group.label}>
              <h2 className="mb-3 text-lg font-medium">{group.label}</h2>
              <ul className="space-y-1">
                {group.links.map(link => <li key={link.href}><Link className={linkClass} href={link.href}>{link.label}</Link></li>)}
                {group.label === 'Nasz zakład' && <>
                  <li><a className={linkClass} href={BUSINESS_INFO.googleBusinessUrl} target="_blank" rel="noopener noreferrer">Opinie w Google</a></li>
                  <li><a className={linkClass} href={BUSINESS_INFO.facebookUrl} target="_blank" rel="noopener noreferrer">Facebook</a></li>
                </>}
              </ul>
            </div>
          ))}
        </nav>
        <div className="border-t border-white/10 pt-5">
          <div className="flex flex-wrap gap-x-5 gap-y-1">
            {legalNavigation.map(link => <Link key={link.href} href={link.href} className="py-2 text-sm text-gray-400 hover:text-primary">{link.label}</Link>)}
          </div>
          <p className="mt-3 text-xs text-gray-400">&copy; {new Date().getFullYear()} {BUSINESS_INFO.legalName}. Wszelkie prawa zastrzeżone.</p>
        </div>
      </div>
      <div ref={tovernetMountRef} />
    </footer>
  )
}
