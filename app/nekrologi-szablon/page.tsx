import { Metadata } from 'next'
import ObituarySlot from '@/components/ObituarySlot'

// Shell for one obituary and for the archive. functions/nekrologi-lodz/* serve this page at /nekrologi-lodz/<slug>
// and /nekrologi-lodz/archiwum with the content put into the slot, and write the title, description, robots and
// canonical tags. No canonical or robots here: a client render must never bring back a wrong canonical or a noindex.
// The shell's own URL is noindex through public/_headers. Never linked, kept out of sitemaps and the .md export.
export const metadata: Metadata = {
  title: { absolute: 'Nekrolog | Nekrolog Łódź' },
  description: 'Nekrolog',
  alternates: {},
}

export default function NekrologSzablonPage() {
  return <ObituarySlot name="detail" className="relative bg-[#10100f]" />
}
