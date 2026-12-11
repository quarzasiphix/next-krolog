import { Metadata } from 'next'

// Shell for one obituary. functions/nekrologi-lodz/[slug].ts serves this page at /nekrologi-lodz/<slug> with the
// obituary from KsięgaI put into the slot, and replaces the title, description, robots and canonical tags.
// Never linked, kept out of sitemaps and the .md export, noindex on its own.
export const metadata: Metadata = {
  title: { absolute: 'Nekrolog | Nekrolog Łódź' },
  description: 'Nekrolog',
  robots: { index: false, follow: true },
}

export default function NekrologSzablonPage() {
  return (
    <div data-obituary-slot="detail" dangerouslySetInnerHTML={{ __html: '' }} suppressHydrationWarning />
  )
}
