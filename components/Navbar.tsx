'use client'

import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { Menu, Phone, ChevronDown } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetDescription, SheetTrigger } from '@/components/ui/sheet'
import { NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger } from '@/components/ui/navigation-menu'
import { primaryNavigation } from '@/lib/primary-navigation'
import { BUSINESS_INFO } from '@/lib/constants'

const primaryTel = 'tel:' + BUSINESS_INFO.phone.replace(/\s/g, '')
const secondaryTel = 'tel:' + BUSINESS_INFO.secondaryPhone.replace(/\s/g, '')
const focus = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary'

export default function Navbar() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [desktopValue, setDesktopValue] = useState('')
  const close = () => { setOpen(false); setExpanded(null) }
  useEffect(() => { setOpen(false); setExpanded(null); setDesktopValue('') }, [pathname])
  useEffect(() => {
    const media = window.matchMedia('(min-width: 1280px)')
    const handle = () => { if (media.matches) { setOpen(false); setExpanded(null) } else setDesktopValue('') }
    media.addEventListener('change', handle)
    return () => media.removeEventListener('change', handle)
  }, [])

  const isCurrent = (href: string) => pathname === href || pathname?.startsWith(href + '/')

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/95 backdrop-blur">
      <div className="mx-auto flex h-20 max-w-screen-2xl items-center justify-between gap-2 px-4 sm:px-6 xl:gap-6">
        <Link href="/" aria-label="Nekrolog Łódź – strona główna" className={'shrink-0 rounded ' + focus}>
          <span className="block font-playfair text-xl font-bold leading-tight text-white sm:text-2xl"><span className="text-primary">Nekrolog</span> Łódź</span>
          <span className="block text-xs text-gray-300">Zakład pogrzebowy</span>
        </Link>

        <NavigationMenu aria-label="Nawigacja główna" value={desktopValue} onValueChange={setDesktopValue} className="hidden xl:flex">
          <NavigationMenuList className="gap-1">
            {primaryNavigation.map(item => (
              <NavigationMenuItem key={item.href}>
                {item.groups ? (
                  <>
                    <NavigationMenuTrigger className="bg-transparent px-3 text-base text-white hover:bg-white/5 focus:bg-white/5">{item.label}</NavigationMenuTrigger>
                    <NavigationMenuContent className="bg-[#111]">
                      <div className="grid w-[350px] gap-4 p-4">
                        {item.groups.map(group => (
                          <div key={group.label}>
                            <p className="mb-1 px-2 text-xs font-semibold uppercase tracking-wide text-gray-400">{group.label}</p>
                            <ul>
                              {group.links.map(link => (
                                <li key={link.href}>
                                  <NavigationMenuLink asChild>
                                    <Link href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined} onClick={() => setDesktopValue('')} className={'block rounded px-2 py-2 text-[15px] leading-snug text-gray-100 hover:bg-white/5 hover:text-primary ' + focus}>{link.label}</Link>
                                  </NavigationMenuLink>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </NavigationMenuContent>
                  </>
                ) : (
                  <NavigationMenuLink asChild>
                    <Link href={item.href} aria-current={isCurrent(item.href) ? 'page' : undefined} className={'block rounded px-3 py-2 text-base font-medium hover:text-primary ' + (isCurrent(item.href) ? 'text-primary ' : 'text-white ') + focus}>{item.label}</Link>
                  </NavigationMenuLink>
                )}
              </NavigationMenuItem>
            ))}
          </NavigationMenuList>
        </NavigationMenu>

        <div className="ml-auto hidden shrink-0 xl:block">
          <p className="text-xs text-gray-400">Pomoc całodobowa</p>
          <a href={primaryTel} data-phone-location="navbar_desktop_primary" className={'flex items-center gap-2 rounded text-lg font-semibold text-primary ' + focus}><Phone className="h-4 w-4" aria-hidden />602 274 661</a>
        </div>

        <a href={primaryTel} data-phone-location="navbar_mobile_header" aria-label="Zadzwoń 24/7: 602 274 661" className={'ml-auto inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md bg-primary px-2.5 text-sm font-semibold text-black xl:hidden ' + focus}>
          <Phone className="h-4 w-4" aria-hidden /> Zadzwoń
        </a>
        <Sheet open={open} onOpenChange={value => { setOpen(value); if (!value) setExpanded(null) }}>
          <SheetTrigger asChild>
            <button type="button" aria-label="Otwórz menu" className={'flex h-11 w-11 shrink-0 items-center justify-center rounded text-white xl:hidden ' + focus}><Menu className="h-6 w-6" aria-hidden /></button>
          </SheetTrigger>
          <SheetContent side="right" className="w-full overflow-y-auto overscroll-contain border-white/10 bg-[#111] px-5 pb-8 pt-12 text-white sm:max-w-md">
            <SheetTitle className="font-playfair text-2xl">Nekrolog Łódź</SheetTitle>
            <SheetDescription className="mt-1 text-gray-300">Zakład pogrzebowy · pomoc 24/7</SheetDescription>
            <nav aria-label="Menu mobilne" className="mt-5 border-t border-white/10">
              {primaryNavigation.map((item, index) => (
                <div key={item.href} className="border-b border-white/10">
                  {item.groups ? (
                    <>
                      <button type="button" aria-expanded={expanded === item.href} aria-controls={'mobile-nav-' + index} onClick={() => setExpanded(expanded === item.href ? null : item.href)} className={'flex min-h-14 w-full items-center justify-between gap-3 rounded py-3 text-left text-lg font-medium ' + focus}>
                        {item.label}<ChevronDown aria-hidden className={'h-5 w-5 shrink-0 text-gray-400 ' + (expanded === item.href ? 'rotate-180' : '')} />
                      </button>
                      <div id={'mobile-nav-' + index} hidden={expanded !== item.href} className="space-y-4 pb-4 pl-3">
                        {item.groups.map(group => (
                          <div key={group.label}>
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">{group.label}</p>
                            {group.links.map(link => <Link key={link.href} href={link.href} onClick={close} aria-current={isCurrent(link.href) ? 'page' : undefined} className={'flex min-h-11 items-center rounded py-2 text-base leading-snug text-gray-200 hover:text-primary ' + focus}>{link.label}</Link>)}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : <Link href={item.href} onClick={close} aria-current={isCurrent(item.href) ? 'page' : undefined} className={'flex min-h-14 items-center rounded py-3 text-lg font-medium ' + focus}>{item.label}</Link>}
                </div>
              ))}
            </nav>
            <div className="mt-6 space-y-3">
              <a href={primaryTel} data-phone-location="navbar_mobile_primary" className={'flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-3 font-semibold text-black ' + focus}><Phone className="h-5 w-5" aria-hidden />602 274 661 · 24/7</a>
              <a href={secondaryTel} data-phone-location="navbar_mobile_international" className={'block rounded py-2 text-sm text-gray-300 ' + focus}>Transport międzynarodowy: 602 270 050</a>
              <p className="text-sm text-gray-400">Legionów 48, Łódź</p>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  )
}
