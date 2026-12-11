// Shared Polish-site information architecture. Existing URLs are intentionally preserved.
export type SiteLink = { label: string; href: string }
export type SiteGroup = { label: string; links: SiteLink[] }
export type PrimaryItem = SiteLink & { groups?: SiteGroup[] }

const funeral = { label: 'Organizacja i koszty pogrzebu', href: '/pogrzeb-lodz' }
const services = { label: 'Wszystkie usługi pogrzebowe', href: '/uslugi-pogrzebowe-lodz' }
const ceremony = { label: 'Ceremonie religijne i świeckie', href: '/uslugi/ceremonie-pogrzebowe-lodz' }
const cremation = { label: 'Kremacja', href: '/uslugi/krematorium-lodz' }
const noDeposit = { label: 'Pogrzeb bez zaliczki', href: '/pogrzeb-bez-zaliczki' }
const equipment = { label: 'Trumny, urny i kwiaty', href: '/asortyment' }
const music = { label: 'Oprawa muzyczna', href: '/uslugi/oprawa-muzyczna-lodz' }
const exhumation = { label: 'Ekshumacja', href: '/uslugi/ekshumacja-lodz' }
const domestic = { label: 'Odbiór i transport w Polsce', href: '/uslugi/transport-zmarlych-lodz' }
const international = { label: 'Sprowadzenie zmarłego z zagranicy', href: '/uslugi/sprowadzenie-zwlok-z-zagranicy' }
const partners = { label: 'Współpraca z zakładami pogrzebowymi', href: '/dla-zakladow-pogrzebowych' }
const english = { label: 'International transport (English)', href: '/repatriation-to-poland' }
const obituaries = { label: 'Nekrologi', href: '/nekrologi-lodz' }
const notice = { label: 'Stwórz klepsydrę online', href: '/klepsydra' }
const guide = { label: 'Wszystkie poradniki', href: '/poradnik' }
const firstSteps = { label: 'Co zrobić po śmierci bliskiej osoby?', href: '/poradnik/co-zrobic-po-smierci' }
const documents = { label: 'Dokumenty potrzebne do pogrzebu', href: '/poradnik/jakie-dokumenty-sa-potrzebne-aby-zorganizowac-pogrzeb' }
const benefit = { label: 'Zasiłek pogrzebowy', href: '/zus-zasilek-pogrzebowy-lodz' }
const deathCertificate = { label: 'Akt zgonu i USC', href: '/urzad-stanu-cywilnego-lodz' }
const cemeteries = { label: 'Cmentarze w Łodzi', href: '/cmentarze-lodz' }
const contact = { label: 'Kontakt', href: '/kontakt' }
const about = { label: 'O nas', href: '/o-nas' }
const area = { label: 'Gdzie działamy', href: '/obszar-dzialania' }

export const primaryNavigation: PrimaryItem[] = [
  { label: 'Organizacja pogrzebu', href: funeral.href, groups: [
    { label: 'Ceremonia i koszty', links: [funeral, ceremony, cremation, noDeposit, services] },
    { label: 'Wyposażenie i oprawa', links: [equipment, music, exhumation] },
  ] },
  { label: 'Transport zmarłych', href: international.href, groups: [
    { label: 'Transport', links: [domestic, international] },
    { label: 'Współpraca i język', links: [partners, english] },
  ] },
  obituaries,
  { label: 'Poradnik', href: guide.href, groups: [
    { label: 'Pierwsze kroki i formalności', links: [firstSteps, documents, benefit, deathCertificate] },
    { label: 'Przydatne informacje', links: [cemeteries, notice, guide] },
  ] },
  contact,
]

export const footerNavigation: SiteGroup[] = [
  { label: 'Usługi pogrzebowe', links: [funeral, services, ceremony, cremation, noDeposit, equipment, music, exhumation] },
  { label: 'Transport zmarłych', links: [domestic, international, partners, english] },
  { label: 'Informacje dla rodzin', links: [firstSteps, documents, benefit, deathCertificate, obituaries, notice, cemeteries, guide] },
  { label: 'Nasz zakład', links: [about, area, contact] },
]

export const legalNavigation: SiteLink[] = [
  { label: 'Polityka prywatności', href: '/polityka-prywatnosci' },
  { label: 'RODO', href: '/rodo' },
  { label: 'Regulamin', href: '/regulamin' },
  { label: 'Technologia: Tovernet', href: '/tovernet' },
]
