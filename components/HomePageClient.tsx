import Link from 'next/link'
import { ArrowRight, BookOpen, Flower2, MapPin, Phone, Search, Truck, Star } from 'lucide-react'
import { BUSINESS_INFO } from '@/lib/constants'
import { RATING } from '@/lib/reputation'
import { IMAGES } from '@/assets/images'

const phone = 'tel:' + BUSINESS_INFO.phone.replace(/\s/g, '')
const transportPhone = 'tel:' + BUSINESS_INFO.secondaryPhone.replace(/\s/g, '')
const section = 'mx-auto max-w-6xl px-5 py-12 sm:px-8 md:py-16'
const heading = 'font-playfair text-3xl leading-tight text-white md:text-4xl'
const linkStyle = 'inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
const primaryButton = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-center font-semibold text-black hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary'
const secondaryButton = 'inline-flex min-h-12 items-center justify-center rounded-md border border-white/30 px-5 py-3 text-center font-medium text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
const journeys = [
  { title: 'Organizacja pogrzebu', href: '/pogrzeb-lodz', description: 'Pogrzeb tradycyjny lub z kremacją, wybór ceremonii i pomoc w formalnościach.', icon: Flower2 },
  { title: 'Transport zmarłych', href: '/uslugi/sprowadzenie-zwlok-z-zagranicy', description: 'Sprowadzenie zmarłego z zagranicy i transport na terenie Polski.', icon: Truck },
  { title: 'Nekrologi', href: '/nekrologi-lodz', description: 'Ogłoszenia pogrzebowe oraz informacje o terminach i miejscach ceremonii.', icon: BookOpen },
  { title: 'Cmentarze w Łodzi', href: '/cmentarze-lodz', description: 'Adresy, informacje praktyczne i lokalizacje łódzkich cmentarzy.', icon: MapPin },
]

export default function HomePageClient() {
  return (
    <div className="relative bg-black">
      <section id="home" className="relative isolate overflow-hidden pt-20">
        <div aria-hidden className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: `url(${IMAGES.church})` }} />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/90 to-black/55" />
        <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-24 lg:py-28">
          <div className="max-w-3xl">
            <p className="mb-4 text-sm font-medium tracking-wide text-primary">Rodzinny zakład pogrzebowy od {BUSINESS_INFO.foundedYear} roku</p>
            <h1 className="font-playfair text-4xl leading-tight text-white sm:text-5xl lg:text-6xl">Nekrolog Łódź – zakład pogrzebowy w Łodzi</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-gray-200 md:text-xl">Pomożemy Państwu zorganizować pogrzeb i dopełnić formalności. Jesteśmy dostępni przez całą dobę, również w niedziele i święta.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href={phone} data-phone-location="hero" className={primaryButton.replace("inline-flex", "hidden md:inline-flex")}><Phone className="h-5 w-5" aria-hidden /> 602 274 661 · 24/7</a>
              <Link href="/poradnik/co-zrobic-po-smierci" className={secondaryButton}>Co zrobić po śmierci bliskiej osoby?</Link>
            </div>
            <p className="mt-5 text-sm text-gray-300">Pogrzeb bez zaliczki · Łódź i okolice · ul. Legionów 48</p>
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-24 border-y border-white/10 bg-[#0b0b0b]">
        <div className={section}>
          <h2 className={heading}>W czym możemy pomóc?</h2>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            {journeys.map(({ title, href, description, icon: Icon }) => (
              <Link key={href} href={href} className="group flex items-start gap-4 rounded-lg border border-white/15 bg-white/[0.025] p-5 hover:border-primary/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary md:p-6">
                <Icon className="mt-1 h-6 w-6 shrink-0 text-primary" aria-hidden />
                <div className="min-w-0 flex-1">
                  <h3 className="font-playfair text-xl text-white group-hover:text-primary">{title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-gray-300">{description}</p>
                </div>
                <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-gray-400 group-hover:text-primary" aria-hidden />
              </Link>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-x-6 gap-y-1">
            <Link href="/uslugi-pogrzebowe-lodz" className={linkStyle}>Wszystkie usługi <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <Link href="/uslugi/transport-zmarlych-lodz" className={linkStyle}>Odbiór zmarłych i transport krajowy <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <Link href="/asortyment" className={linkStyle}>Trumny, urny i kwiaty <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
        </div>
      </section>

      <section id="no-upfront-costs" className="scroll-mt-24">
        <div className={section}>
          <div className="grid gap-5 rounded-lg border border-primary/25 bg-primary/[0.05] p-6 md:grid-cols-[1fr_auto] md:items-center md:p-8">
            <div>
              <h2 className={heading}>Pogrzeb bez zaliczki</h2>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-gray-200">Nie wymagamy wpłaty z góry. Pomagamy w rozliczeniu zasiłku pogrzebowego ZUS lub KRUS. Jeśli koszt przekracza zasiłek lub zasiłek nie przysługuje, ustalamy rozliczenie z rodziną przed zawarciem umowy.</p>
            </div>
            <Link href="/pogrzeb-bez-zaliczki" className={linkStyle}>Jak wygląda rozliczenie? <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
        </div>
      </section>

      <section id="nekrologi" className="scroll-mt-24 border-y border-white/10 bg-[#0b0b0b]">
        <div className={section}>
          <h2 className={heading}>Nekrologi w Łodzi</h2>
          <p className="mt-3 max-w-2xl text-base text-gray-300">Znajdź ogłoszenie pogrzebowe lub przygotuj zawiadomienie o uroczystości.</p>
          <form action="/nekrologi-lodz" method="get" className="mt-6 max-w-2xl">
            <label htmlFor="obituary-search" className="mb-2 block text-sm font-medium text-gray-200">Imię lub nazwisko zmarłego</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input id="obituary-search" name="q" type="search" required placeholder="Wpisz imię lub nazwisko" className="min-h-12 min-w-0 flex-1 rounded-md border border-white/20 bg-black px-4 text-base text-white placeholder:text-gray-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" />
              <button type="submit" className={primaryButton}><Search className="h-5 w-5" aria-hidden /> Szukaj nekrologu</button>
            </div>
          </form>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
            <Link href="/nekrologi-lodz" className={linkStyle}>Zobacz nekrologi <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <Link href="/klepsydra" className={linkStyle}>Stwórz klepsydrę online <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-24">
        <div className={section}>
          <h2 className={heading}>Rodzinna firma od {BUSINESS_INFO.foundedYear} roku</h2>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-gray-300">Zakład pogrzebowy prowadzi Jolanta Kostowska. Pomagamy rodzinom w Łodzi i okolicach – od pierwszego telefonu, przez dokumenty i ustalenia z cmentarzem, aż po przygotowanie ceremonii zgodnej z życzeniami bliskich.</p>
          <Link href="/o-nas" className={linkStyle + ' mt-3'}>Poznaj nasz zakład <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
      </section>

      <section id="reviews" className="scroll-mt-24 border-y border-white/10 bg-[#0b0b0b]">
        <div className={section}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className={heading}>Opinie rodzin</h2>
            <a href={BUSINESS_INFO.googleBusinessUrl} target="_blank" rel="noopener noreferrer" className={linkStyle}><Star className="h-5 w-5 fill-current" aria-hidden />{RATING.ratingValue.toLocaleString('pl-PL')} / 5 · Google ({RATING.reviewCount})</a>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {BUSINESS_INFO.reviews.slice(0, 2).map(review => (
              <figure key={review.authorName} className="rounded-lg border border-white/10 p-5 md:p-6">
                <blockquote className="text-base leading-relaxed text-gray-200">„{review.reviewBody}”</blockquote>
                <figcaption className="mt-4 text-sm text-gray-400">{review.authorName}</figcaption>
              </figure>
            ))}
          </div>
          <a href={BUSINESS_INFO.googleBusinessUrl} target="_blank" rel="noopener noreferrer" className={linkStyle + ' mt-4'}>Przeczytaj opinie w Google <ArrowRight className="h-4 w-4" aria-hidden /></a>
        </div>
      </section>

      <section id="contact" className="scroll-mt-24">
        <div className={section}>
          <h2 className={heading}>Jesteśmy do Państwa dyspozycji</h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <p className="text-sm text-gray-400">Organizacja pogrzebów · 24/7</p>
              <a href={phone} data-phone-location="homepage_contact_primary" className="text-xl font-semibold text-primary hover:underline">{BUSINESS_INFO.phone}</a>
            </div>
            <div>
              <p className="text-sm text-gray-400">Transport międzynarodowy · 24/7</p>
              <a href={transportPhone} data-phone-location="homepage_contact_international" className="text-xl font-semibold text-primary hover:underline">{BUSINESS_INFO.secondaryPhone}</a>
            </div>
            <div>
              <p className="text-sm text-gray-400">Biuro w Łodzi</p>
              <a href={BUSINESS_INFO.mapUrl} target="_blank" rel="noopener noreferrer" className="text-lg text-white hover:underline">Legionów 48, 90-702 Łódź</a>
            </div>
          </div>
          <Link href="/kontakt" className={linkStyle + ' mt-5'}>Godziny otwarcia, dojazd i formularz kontaktowy <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
      </section>
    </div>
  )
}
