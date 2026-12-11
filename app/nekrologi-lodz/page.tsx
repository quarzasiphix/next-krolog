import { Metadata } from 'next'
import Link from 'next/link'
import { Phone, ArrowRight, ChevronDown } from 'lucide-react'
import { SITE_URL } from '@/lib/constants'
import FAQSchema from '@/components/structured-data/FAQSchema'
import BreadcrumbSchema from '@/components/structured-data/BreadcrumbSchema'
import { BreadcrumbController } from '@/components/breadcrumb-context'
import ObituarySlot from '@/components/ObituarySlot'

const APP_URL = 'https://klepsydra.nekrolog-lodz.com'

export const metadata: Metadata = {
  title: {
    absolute: 'Nekrologi Łódź – najnowsze nekrologi i pogrzeby | Nekrolog Łódź',
  },
  description:
    'Najnowsze nekrologi i informacje o uroczystościach pogrzebowych w Łodzi i okolicach. Nadchodzące pogrzeby, wyszukiwarka po nazwisku, archiwum nekrologów i cmentarze.',
  keywords: [
    'nekrologi łódź',
    'łódź nekrologi',
    'nekrologi internetowe łódź',
    'e-nekrologi łódź',
    'ogłoszenia pogrzebowe łódź',
    'klepsydra łódź nekrologi',
    'nekrologi cmentarz doły',
    'nekrologi cmentarz zarzew',
    'zawiadomienie o pogrzebie łódź',
  ],
  alternates: { canonical: `${SITE_URL}/nekrologi-lodz` },
  openGraph: {
    title: 'Nekrologi Łódź – Ogłoszenia Pogrzebowe i Klepsydry',
    description:
      'Aktualne ogłoszenia pogrzebowe w Łodzi. Wyszukaj nekrolog i sprawdź informacje o uroczystości.',
    url: `${SITE_URL}/nekrologi-lodz`,
    type: 'website',
  },
  robots: { index: true, follow: true },
}

const faqData = [
  {
    question: 'Gdzie szukać nekrologów z Łodzi?',
    answer:
      'Nekrologi z Łodzi publikowane są w prasie lokalnej, na portalach z ogłoszeniami pogrzebowymi oraz jako drukowane klepsydry wywieszane przy kościołach, na klatkach schodowych i przy bramach cmentarzy – m.in. Doły, Zarzew, Radogoszcz, Mania, Kurczaki i Stary Cmentarz. Zakład Pogrzebowy Nekrolog Łódź pomaga rodzinie przygotować i rozpowszechnić takie ogłoszenie.',
  },
  {
    question: 'Jak zamieścić nekrolog w Łodzi?',
    answer:
      'Treść nekrologu można przygotować samodzielnie w darmowym generatorze klepsydry online (klepsydra.nekrolog-lodz.com) albo zlecić jej redakcję zakładowi pogrzebowemu. Nekrolog prasowy zamieszcza się przez redakcję wybranego tytułu, a klepsydry drukujemy i wywieszamy w okolicy zamieszkania oraz przy właściwym cmentarzu.',
  },
  {
    question: 'Czym różni się nekrolog od klepsydry?',
    answer:
      'Nekrolog to ogłoszenie o śmierci w prasie lub internecie. Klepsydra to drukowane zawiadomienie wywieszane w przestrzeni publicznej. Treść bywa taka sama – informuje o osobie zmarłej oraz o dacie, godzinie i miejscu uroczystości pogrzebowej.',
  },
  {
    question: 'Czy pomoc w przygotowaniu nekrologu jest płatna?',
    answer:
      'Darmowy generator klepsydry online jest bezpłatny dla rodzin. Redakcja treści i druk klepsydr wchodzą w zakres organizacji pogrzebu, którą prowadzimy bez kosztów z góry – z rozliczeniem z zasiłku pogrzebowego ZUS lub KRUS. Publikacja nekrologu w prasie to osobna opłata redakcji.',
  },
  {
    question: 'Czy przygotowujecie e-nekrologi i klepsydry online?',
    answer:
      'Tak. Poza tradycyjnymi klepsydrami pomagamy zamieścić informację o pogrzebie w formie elektronicznej. Bezpłatny generator klepsydry online udostępniamy pod adresem klepsydra.nekrolog-lodz.com.',
  },
]

const breadcrumbs = [
  { name: 'Strona Główna', url: '/' },
  { name: 'Nekrologi Łódź' },
]

const cemeteryLinks: [string, string][] = [
  ['Cmentarz Doły', '/cmentarze-lodz/doly'],
  ['Cmentarz Zarzew', '/cmentarze-lodz/zarzew'],
  ['Cmentarz Radogoszcz (św. Rocha)', '/cmentarze-lodz/radogoszcz'],
  ['Stary Cmentarz (Ogrodowa)', '/cmentarze-lodz/stary'],
  ['Cmentarz na Mani', '/cmentarze-lodz/mania'],
  ['Cmentarz na Kurczakach', '/cmentarze-lodz/kurczaki'],
]

const helpLinks: [string, string][] = [
  ['Co zrobić po śmierci bliskiej osoby', '/poradnik/co-zrobic-po-smierci'],
  ['Organizacja pogrzebu w Łodzi', '/pogrzeb-lodz'],
  ['Kremacja w Łodzi', '/uslugi/krematorium-lodz'],
  ['Sprowadzenie zmarłego z zagranicy', '/uslugi/sprowadzenie-zwlok-z-zagranicy'],
  ['Zasiłek pogrzebowy ZUS', '/zus-zasilek-pogrzebowy-lodz'],
  ['Kontakt z zakładem pogrzebowym', '/kontakt'],
]

export default function NekrologiLodzPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/nekrologi-lodz#webpage`,
    url: `${SITE_URL}/nekrologi-lodz`,
    name: 'Nekrologi Łódź – Ogłoszenia Pogrzebowe i Klepsydry',
    description:
      'Aktualne ogłoszenia pogrzebowe w Łodzi, wyszukiwarka nekrologów, informacje o cmentarzach i generator klepsydry.',
    inLanguage: 'pl-PL',
    isPartOf: { '@id': `${SITE_URL}/#website` },
    about: { '@id': `${SITE_URL}/#funeral-home` },
    dateModified: '2026-12-11',
    // The live list (CollectionPage + ItemList) is added by the Function inside the hub slot.
  }

  return (
    <>
      <FAQSchema faqs={faqData} name="Nekrologi Łódź FAQ" />
      <BreadcrumbSchema items={breadcrumbs} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <BreadcrumbController overrides={[{ segment: 'nekrologi-lodz', label: 'Nekrologi Łódź' }]} />

      <div className="relative bg-[#10100f]">
        <section className="mx-auto max-w-[60rem] px-5 pb-5 pt-10 md:pt-12">
          <h1 className="font-playfair text-4xl font-normal leading-tight text-[#f5f2eb] md:text-5xl">Nekrologi Łódź</h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-[#c9c5bc]">
            Najnowsze nekrologi i informacje o uroczystościach pogrzebowych w Łodzi i okolicach.
          </p>
        </section>

        {/* functions/nekrologi-lodz/index.ts fills this slot in the first response (filters, upcoming, latest). */}
        <ObituarySlot name="hub" className="relative bg-[#10100f]" />

        <section className="mx-auto max-w-[65rem] border-t border-white/10 px-5 py-10 md:py-12">
          <div className="grid gap-8 md:grid-cols-2 md:gap-12">
            <div>
              <h2 className="mb-3 font-playfair text-2xl text-[#f5f2eb]">Chcesz zamieścić nekrolog?</h2>
              <p className="mb-4 text-base leading-relaxed text-[#b8b6b0]">
                Pomożemy przygotować ogłoszenie pogrzebowe i opublikować je za zgodą rodziny.
              </p>
              <div className="flex flex-col items-start gap-3">
                <a href="tel:+48602274661" className="inline-flex min-h-11 items-center gap-2 text-base font-medium text-[#d7ba78] hover:underline">
                  <Phone className="h-4 w-4" aria-hidden /> 602 274 661
                </a>
                <a href={`${APP_URL}/generator`} className="inline-flex min-h-11 items-center gap-2 rounded-md border border-white/15 px-4 py-2 text-sm text-[#f5f2eb] hover:border-[#d7ba78]">
                  Darmowy generator klepsydry <ArrowRight className="h-4 w-4" aria-hidden />
                </a>
              </div>
            </div>
            <div>
              <h2 className="mb-3 font-playfair text-2xl text-[#f5f2eb]">Cmentarze w Łodzi</h2>
              <p className="mb-4 text-base text-[#b8b6b0]">Adresy, informacje i kontakt do kancelarii cmentarnych.</p>
              <ul className="divide-y divide-white/10">
                {cemeteryLinks.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="flex min-h-11 items-center justify-between gap-3 py-2 text-sm text-[#e2ded6] hover:text-[#d7ba78]">
                      {label}<ArrowRight className="h-4 w-4 shrink-0 text-[#d7ba78]" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-[65rem] border-t border-white/10 px-5 py-10 md:py-12" aria-labelledby="pomoc">
          <h2 id="pomoc" className="mb-3 font-playfair text-2xl text-[#f5f2eb]">Pomoc po śmierci bliskiej osoby</h2>
          <ul className="grid gap-x-8 sm:grid-cols-2">
            {helpLinks.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="flex min-h-11 items-center text-base text-[#e2ded6] underline underline-offset-4 hover:text-[#d7ba78]">{label}</Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mx-auto max-w-[65rem] border-t border-white/10 px-5 py-10 md:py-12">
          <h2 className="mb-5 font-playfair text-2xl text-[#f5f2eb] md:text-3xl">Pytania o nekrologi i klepsydry</h2>
          <div className="divide-y divide-white/10">
            {faqData.map((faq) => (
              <details key={faq.question} className="group py-1">
                <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 text-base font-medium text-[#e2ded6] [&::-webkit-details-marker]:hidden">
                  {faq.question}<ChevronDown className="h-4 w-4 shrink-0 text-[#d7ba78] transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="max-w-3xl pb-4 text-base leading-relaxed text-[#b8b6b0]">{faq.answer}</p>
              </details>
            ))}
          </div>
          <Link href="/klepsydra-lodz" className="mt-5 inline-flex items-center gap-2 text-sm text-[#d7ba78] hover:underline">Więcej o klepsydrach <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </section>
      </div>
    </>
  )
}
