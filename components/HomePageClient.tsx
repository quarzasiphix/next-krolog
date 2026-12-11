import Link from 'next/link'
import { ArrowRight, MapPin, Phone, Star } from 'lucide-react'
import { BUSINESS_INFO } from '@/lib/constants'
import { RATING } from '@/lib/reputation'
import { cemeteries } from '@/lib/cemeteries'
import { IMAGES } from '@/assets/images'
import ObituarySlot from '@/components/ObituarySlot'

// Homepage: compact hero, then the live obituary sections (rendered on the server by functions/index.ts into the
// `home` slot), then services, pricing, cemeteries and the funeral home. doc/HOMEPAGE.md.

const phone = 'tel:' + BUSINESS_INFO.phone.replace(/\s/g, '')
const transportPhone = 'tel:' + BUSINESS_INFO.secondaryPhone.replace(/\s/g, '')
const section = 'mx-auto max-w-6xl px-5 py-10 sm:px-8 md:py-12'
const heading = 'font-playfair text-3xl leading-tight text-white md:text-4xl'
const linkStyle = 'inline-flex min-h-11 items-center gap-2 font-medium text-primary hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'
const primaryButton = 'inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-center text-lg font-semibold text-black hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary'
const secondaryButton = 'inline-flex min-h-12 items-center justify-center rounded-md border border-white/30 px-5 py-3 text-center font-medium text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary'

const services = [
  { title: 'Pogrzeby tradycyjne', href: '/uslugi/ceremonie-pogrzebowe-lodz', description: 'Ceremonia w kościele, kaplicy lub domu pogrzebowym i pochówek w trumnie.' },
  { title: 'Pogrzeby urnowe', href: '/uslugi/krematorium-lodz#pogrzeb-urnowy', description: 'Pochówek urny w grobie, kolumbarium lub grobie rodzinnym.' },
  { title: 'Kremacja', href: '/uslugi/krematorium-lodz', description: 'Kremacja przed ceremonią lub po niej, z pomocą w formalnościach.' },
  { title: 'Organizacja pogrzebu', href: '/pogrzeb-lodz', description: 'Od pierwszego telefonu po ceremonię: krok po kroku, bez zaliczki.' },
  { title: 'Formalności pogrzebowe', href: '/formalnosci-pogrzebowe-lodz', description: 'Akt zgonu w USC, termin na cmentarzu, zasiłek pogrzebowy ZUS lub KRUS.' },
  { title: 'Transport zmarłych w Polsce', href: '/uslugi/transport-zmarlych-lodz', description: 'Odbiór zmarłego całodobowo i przewóz na terenie kraju.' },
  { title: 'Międzynarodowy transport zmarłych', href: '/uslugi/sprowadzenie-zwlok-z-zagranicy', description: 'Sprowadzenie zmarłego z zagranicy do Polski, z dokumentami.' },
]

// Orientation only, rounded from the market averages cited on /pogrzeb-lodz#koszty (kb.pl, 04.2026): not a price list.
const ownCosts: Array<[string, string]> = [
  ['Organizacja pogrzebu i obsługa ceremonii', 'ok. 3 000–3 500 zł'],
  ['Trumna (od sosnowej do dębowej)', 'ok. 1 500–5 500 zł'],
  ['Przygotowanie zmarłego', 'ok. 500 zł'],
  ['Chłodnia (48 godzin)', 'ok. 200 zł'],
]
const otherCosts: Array<[string, string]> = [
  ['Opłaty kancelaryjne cmentarza', 'ok. 600 zł'],
  ['Msza lub ceremonia w parafii', 'ok. 1 300 zł'],
  ['Miejsce lub otwarcie grobu', 'według cennika cmentarza'],
]

const cemeteryLinks = Object.values(cemeteries).map((c) => ({ slug: c.slug, name: c.name.replace(/ w Łodzi/, ''), district: c.district }))

export default function HomePageClient() {
  return (
    <div className="relative bg-black">
      <section id="home" className="relative isolate overflow-hidden pt-20">
        <div aria-hidden className="absolute inset-0 -z-20 bg-cover bg-center" style={{ backgroundImage: `url(${IMAGES.church})` }} />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-black via-black/90 to-black/60" />
        <div className="mx-auto max-w-6xl px-5 py-8 sm:px-8 md:py-12">
          <div className="max-w-3xl">
            <p className="mb-3 text-sm font-medium tracking-wide text-primary">Rodzinny zakład pogrzebowy od {BUSINESS_INFO.foundedYear} roku</p>
            <h1 className="font-playfair text-4xl leading-tight text-white sm:text-5xl">Nekrolog Łódź – zakład pogrzebowy w Łodzi</h1>
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-gray-200">Pomożemy Państwu zorganizować pogrzeb i dopełnić formalności. Odbieramy telefon o każdej porze, również w niedziele i święta.</p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a id="home-phone-cta" href={phone} data-phone-location="hero" className={primaryButton}><Phone className="h-5 w-5" aria-hidden /> {BUSINESS_INFO.phone} · całą dobę</a>
              <Link href="/poradnik/co-zrobic-po-smierci" className={secondaryButton}>Co zrobić po śmierci bliskiej osoby?</Link>
            </div>
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-base text-gray-200">
              <li><Link href="/pogrzeb-bez-zaliczki" className="hover:underline">Pogrzeb bez zaliczki</Link></li>
              <li><Link href="/obszar-dzialania" className="hover:underline">Łódź i okolice</Link></li>
              <li><a href={BUSINESS_INFO.mapUrl} target="_blank" rel="noopener noreferrer" className="hover:underline"><MapPin className="mr-1 inline h-4 w-4 text-primary" aria-hidden />ul. Legionów 48, 90-702 Łódź</a></li>
            </ul>
          </div>
        </div>
      </section>

      {/* Nadchodzące pogrzeby + Najnowsze nekrologi: server-rendered by functions/index.ts. */}
      <ObituarySlot name="home" className="bg-black" />

      <section id="services" aria-labelledby="services-title" className="scroll-mt-24 border-y border-white/10 bg-[#0b0b0b]">
        <div className={section}>
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h2 id="services-title" className={heading}>Usługi pogrzebowe w Łodzi</h2>
            <a href={phone} data-phone-location="homepage_services" className={linkStyle}><Phone className="h-4 w-4" aria-hidden /> Zadzwoń: {BUSINESS_INFO.phone}</a>
          </div>
          <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
            {services.map(({ title, href, description }) => (
              <li key={title} className="border-t border-white/10">
                <Link href={href} className="group flex items-start justify-between gap-4 py-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                  <span>
                    <span className="block font-playfair text-xl text-white group-hover:text-primary">{title}</span>
                    <span className="mt-1 block text-base leading-relaxed text-gray-300">{description}</span>
                  </span>
                  <ArrowRight className="mt-1.5 h-5 w-5 shrink-0 text-gray-400 group-hover:text-primary" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
            <Link href="/uslugi-pogrzebowe-lodz" className={linkStyle}>Wszystkie usługi <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <Link href="/asortyment" className={linkStyle}>Trumny, urny i kwiaty <ArrowRight className="h-4 w-4" aria-hidden /></Link>
            <Link href="/klepsydra" className={linkStyle}>Stwórz klepsydrę online <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          </div>
        </div>
      </section>

      <section id="koszty" aria-labelledby="costs-title" className="scroll-mt-24">
        <div className={section}>
          <h2 id="costs-title" className={heading}>Ile kosztuje pogrzeb w Łodzi?</h2>
          <p className="mt-3 max-w-3xl text-base leading-relaxed text-gray-300">Koszt zależy od rodzaju pogrzebu, trumny lub urny, cmentarza i dodatków. Poniższe kwoty są orientacyjne, zaokrąglone ze średnich cen rynkowych w Łodzi. Ostateczną cenę ustalamy indywidualnie i podajemy przed podpisaniem umowy.</p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {[
              { title: 'Usługi zakładu pogrzebowego', rows: ownCosts },
              { title: 'Opłaty cmentarza, parafii i inne', rows: otherCosts },
            ].map((t) => (
              <div key={t.title}>
                <h3 className="text-lg font-semibold text-white">{t.title}</h3>
                <dl className="mt-2 divide-y divide-white/10 border-y border-white/10">
                  {t.rows.map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2.5 text-base">
                      <dt className="text-gray-300">{k}</dt>
                      <dd className="shrink-0 text-right text-white">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
          <p className="mt-4 max-w-3xl text-base text-gray-300">Opłaty cmentarza i parafii pobierają ich kancelarie, nie zakład pogrzebowy. Zasiłek pogrzebowy ZUS lub KRUS wynosi 7000 zł (zgony od 1 stycznia 2026 r.); <Link href="/pogrzeb-bez-zaliczki" className="text-primary underline">pogrzeb rozliczamy bez zaliczki</Link>.</p>
          <Link href="/pogrzeb-lodz#koszty" className={linkStyle + ' mt-3'}>Szczegółowy przewodnik po kosztach pogrzebu <ArrowRight className="h-4 w-4" aria-hidden /></Link>
        </div>
      </section>

      <section id="cmentarze" aria-labelledby="cemeteries-title" className="scroll-mt-24 border-y border-white/10 bg-[#0b0b0b]">
        <div className={section}>
          <h2 id="cemeteries-title" className={heading}>Cmentarze w Łodzi</h2>
          <p className="mt-3 max-w-3xl text-base text-gray-300">Adresy, kancelarie, godziny otwarcia i dojazd. Na stronie cmentarza widać też zaplanowane tam pogrzeby.</p>
          <ul className="mt-5 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
            {cemeteryLinks.map((c) => (
              <li key={c.slug} className="border-t border-white/10">
                <Link href={`/cmentarze-lodz/${c.slug}`} className="flex min-h-11 flex-col justify-center py-2.5 hover:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                  <span className="text-base font-medium text-white">{c.name}</span>
                  <span className="text-sm text-gray-400">{c.district}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link href="/cmentarze-lodz" className={linkStyle + ' mt-3'}>Wszystkie cmentarze w Łodzi <ArrowRight className="h-4 w-4" aria-hidden /></Link>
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

      <section id="about" className="scroll-mt-24 border-t border-white/10">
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
