import type { Metadata } from 'next'
import { BUSINESS_INFO, SITE_URL } from '@/lib/constants'

type JsonLdObject = Record<string, unknown>

type LocalMetadataConfig = {
  title: string
  path: string
  description: string
  keywords?: string[]
  ogTitle?: string
  ogDescription?: string
  index?: boolean
}

type ServiceJsonLdConfig = {
  name: string
  description: string
  path: string
  areaServed?: string[]
  availableLanguages?: string[]
}

type BreadcrumbItem = {
  name: string
  url?: string
}

type FaqItem = {
  question: string
  answer: string
}

function normalizeText(value: string) {
  return value
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

export function buildCanonicalUrl(path = '/') {
  const normalized = !path || path === '/' ? '' : path.replace(/\/+$/, '')
  const prefixed = normalized.startsWith('/') || normalized === '' ? normalized : `/${normalized}`
  return `${SITE_URL}${prefixed || '/'}`
}

// Short brand suffix keeps titles near the ~60-char SERP limit; page titles already carry "Łódź".
export function buildSeoTitle(title: string, template = 'Nekrolog Łódź') {
  return title.includes(template) || title.includes('Zakład Pogrzebowy Łódź') ? title : `${title} | ${template}`
}

export function buildMetaDescription(parts: Array<string | null | undefined>) {
  const cleaned = parts
    .filter((part): part is string => Boolean(part && part.trim()))
    .map((part) => part.trim().replace(/\.\s*$/, ''))

  // Add parts in priority order while the snippet stays within ~160 chars (SERP truncation);
  // the first part is always kept.
  const MAX = 160
  let out = ''
  for (const part of cleaned) {
    const next = out ? `${out}. ${part}` : part
    if (out && next.length + 1 > MAX) break
    out = next
  }
  return out ? `${out}.` : ''
}

export function buildOpenGraphFields({
  title,
  description,
  path,
}: {
  title: string
  description: string
  path: string
}): NonNullable<Metadata['openGraph']> {
  return {
    type: 'website',
    locale: 'pl_PL',
    url: buildCanonicalUrl(path),
    siteName: 'Nekrolog Łódź',
    title,
    description,
    images: [
      {
        url: `${SITE_URL}${BUSINESS_INFO.imagePath}`,
        width: 1200,
        height: 630,
        alt: title,
      },
    ],
  }
}

export function buildLocalMetadata({
  title,
  path,
  description,
  keywords = [],
  ogTitle,
  ogDescription,
  index = true,
}: LocalMetadataConfig): Metadata {
  const resolvedTitle = buildSeoTitle(title)

  return {
    title: { absolute: resolvedTitle },
    description,
    keywords,
    alternates: {
      canonical: buildCanonicalUrl(path),
    },
    openGraph: buildOpenGraphFields({
      title: ogTitle || resolvedTitle,
      description: ogDescription || description,
      path,
    }),
    twitter: {
      card: 'summary_large_image',
      title: ogTitle || resolvedTitle,
      description: ogDescription || description,
      images: [`${SITE_URL}${BUSINESS_INFO.imagePath}`],
    },
    robots: {
      index,
      follow: true,
    },
  }
}

export function buildWebPageJsonLd({
  name,
  description,
  path,
}: {
  name: string
  description: string
  path: string
}): JsonLdObject {
  const url = buildCanonicalUrl(path)

  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: 'pl-PL',
    about: {
      '@id': `${SITE_URL}/#funeral-home`,
    },
    isPartOf: {
      // Full WebSite node is emitted once site-wide from the layout.
      '@id': `${SITE_URL}/#website`,
      url: SITE_URL,
      name: 'Nekrolog Łódź',
    },
  }
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: BUSINESS_INFO.legalName,
    legalName: BUSINESS_INFO.legalName,
    url: SITE_URL,
    telephone: BUSINESS_INFO.phone,
    email: BUSINESS_INFO.email,
    taxID: BUSINESS_INFO.nip,
    sameAs: BUSINESS_INFO.sameAs,
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS_INFO.address.streetAddress,
      addressLocality: BUSINESS_INFO.address.addressLocality,
      addressRegion: BUSINESS_INFO.address.addressRegion,
      postalCode: BUSINESS_INFO.address.postalCode,
      addressCountry: BUSINESS_INFO.address.addressCountry,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: BUSINESS_INFO.phone,
        contactType: 'customer service',
        availableLanguage: ['pl'],
      },
      {
        '@type': 'ContactPoint',
        telephone: BUSINESS_INFO.secondaryPhone,
        contactType: 'emergency',
        availableLanguage: ['pl', 'en', 'de', 'fr'],
      },
    ],
  }
}

export function buildFuneralHomeJsonLd({
  description,
  path = '/',
}: {
  description: string
  path?: string
}) {
  const url = buildCanonicalUrl(path)

  return {
    '@context': 'https://schema.org',
    '@type': ['FuneralHome', 'LocalBusiness'],
    '@id': `${SITE_URL}/#funeral-home`,
    name: BUSINESS_INFO.name,
    alternateName: [BUSINESS_INFO.name, BUSINESS_INFO.googleBusinessName, 'Zakład Pogrzebowy Nekrolog Łódź', 'Nekrolog Jolanta Kostowska'],
    legalName: BUSINESS_INFO.legalName,
    taxID: BUSINESS_INFO.nip,
    url,
    image: `${SITE_URL}${BUSINESS_INFO.imagePath}`,
    telephone: BUSINESS_INFO.phone,
    email: BUSINESS_INFO.email,
    priceRange: BUSINESS_INFO.priceRange,
    sameAs: BUSINESS_INFO.sameAs,
    hasMap: BUSINESS_INFO.mapUrl,
    description,
    parentOrganization: {
      '@id': `${SITE_URL}/#organization`,
    },
    address: {
      '@type': 'PostalAddress',
      streetAddress: BUSINESS_INFO.address.streetAddress,
      addressLocality: BUSINESS_INFO.address.addressLocality,
      addressRegion: BUSINESS_INFO.address.addressRegion,
      postalCode: BUSINESS_INFO.address.postalCode,
      addressCountry: BUSINESS_INFO.address.addressCountry,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: BUSINESS_INFO.geo.latitude,
      longitude: BUSINESS_INFO.geo.longitude,
    },
    areaServed: BUSINESS_INFO.areaServed.map((name) => ({
      '@type': 'City',
      name,
    })),
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: BUSINESS_INFO.openingHours.opens,
        closes: BUSINESS_INFO.openingHours.closes,
      },
    ],
    foundingDate: String(BUSINESS_INFO.foundedYear),
    slogan: 'Pogrzeb bez zaliczki – rozliczenie z zasiłku pogrzebowego ZUS/KRUS',
    paymentAccepted: ['Gotówka', 'Przelew bankowy', 'Rozliczenie z zasiłku pogrzebowego ZUS/KRUS'],
    currenciesAccepted: 'PLN',
    knowsAbout: [
      'organizacja pogrzebu',
      'kremacja',
      'transport zmarłych',
      'międzynarodowy transport zwłok',
      'ekshumacja',
      'formalności pogrzebowe',
      'zasiłek pogrzebowy ZUS i KRUS',
      'oprawa florystyczna i muzyczna ceremonii',
    ],
    makesOffer: BUSINESS_INFO.services.map((service) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: service },
      priceCurrency: 'PLN',
      availability: 'https://schema.org/InStock',
    })),
    // No aggregateRating/review here: Google ignores self-serving LocalBusiness review markup and the
    // count drifts from the live Google profile. Reviews stay visible on the page instead.
  }
}

export function buildWebSiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: SITE_URL,
    name: 'Nekrolog Łódź',
    alternateName: BUSINESS_INFO.legalName,
    inLanguage: 'pl-PL',
    publisher: { '@id': `${SITE_URL}/#organization` },
  }
}

export function buildBreadcrumbJsonLd(items: BreadcrumbItem[]) {
  const normalizedItems = items.filter((item) => normalizeText(item.name).length > 0)

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: normalizedItems.map((item, index) => {
      const resolvedUrl = item.url ? buildCanonicalUrl(item.url) : undefined

      const listItem: Record<string, unknown> = {
        '@type': 'ListItem',
        position: index + 1,
        name: normalizeText(item.name),
      }

      if (resolvedUrl) {
        listItem.item = {
          '@id': resolvedUrl,
          name: normalizeText(item.name),
        }
      }

      return listItem
    }),
  }
}

export function buildFaqJsonLd({
  faqs,
  path,
  name,
}: {
  faqs: FaqItem[]
  path: string
  name?: string
}) {
  const pageUrl = buildCanonicalUrl(path)
  const normalizedFaqs = faqs
    .map((faq) => ({
      question: normalizeText(faq.question),
      answer: normalizeText(faq.answer),
    }))
    .filter((faq) => faq.question.length > 0 && faq.answer.length > 0)

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    name: name || `FAQ - ${path === '/' ? 'Strona główna' : path}`,
    url: pageUrl,
    mainEntity: normalizedFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function buildServiceJsonLd({
  name,
  description,
  path,
  areaServed = BUSINESS_INFO.areaServed,
  availableLanguages = ['pl', 'en', 'de', 'fr', 'nl', 'it'],
}: ServiceJsonLdConfig): JsonLdObject {
  const url = buildCanonicalUrl(path)

  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    '@id': `${url}#service`,
    name,
    serviceType: name,
    category: 'Usługi pogrzebowe',
    description,
    url,
    areaServed: areaServed.map((city) => ({
      '@type': 'City',
      name: city,
    })),
    availableLanguage: availableLanguages,
    // Reference the single canonical business entity defined in the site @graph
    // instead of re-embedding its address/geo/hours on every service page.
    provider: { '@id': `${SITE_URL}/#funeral-home` },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'PLN',
      description: 'Indywidualna wycena usługi. W wielu przypadkach możliwa organizacja bez kosztów z góry.',
      availability: 'https://schema.org/InStock',
    },
  }
}

export function stringifyJsonLd(data: JsonLdObject | JsonLdObject[]) {
  return JSON.stringify(data)
}
