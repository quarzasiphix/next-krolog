import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, CalendarDays, ClipboardList, FileText, Printer, Receipt, ShieldCheck } from 'lucide-react'
import { SITE_URL } from '@/lib/constants'
import BreadcrumbSchema from '@/components/structured-data/BreadcrumbSchema'
import JsonLdScript from '@/components/structured-data/JsonLdScript'

const path='/system-dla-zakladu-pogrzebowego'
const product='https://www.ksiegai.pl/dla-zakladu-pogrzebowego/'
const productTracked=product+'?utm_source=nekrolog-lodz&utm_medium=referral&utm_campaign=modul_pogrzebowy'
const title='System dla zakładu pogrzebowego KsięgaI – klepsydry, zlecenia i KSeF'
const description='Poznaj KsięgaI, program do obsługi zakładów pogrzebowych tworzony przez Tovernet, partnera technologicznego Nekrolog Łódź. Zlecenia, druk klepsydr A4/A3 i fakturowanie KSeF.'
export const metadata: Metadata = {
  title: {absolute:title+' | Nekrolog Łódź'}, description,
  alternates:{canonical:SITE_URL+path},
  openGraph:{title,description,url:SITE_URL+path,type:'website'},
  robots:{index:true,follow:true},
}
const features=[
  {icon:ClipboardList,title:'Zlecenia i kartoteka spraw',text:'Dane osoby zmarłej i zlecającej, status realizacji, bieżące sprawy i archiwum.'},
  {icon:CalendarDays,title:'Ceremonie i terminy',text:'Planowanie uroczystości, cmentarz, terminy i lista spraw do załatwienia.'},
  {icon:Printer,title:'Klepsydry do druku',text:'Dane automatycznie pobierane ze zlecenia, szablony, własna stopka, historia wersji, A4 i A3, eksport PDF i PNG.'},
  {icon:Receipt,title:'Rozliczenia pogrzebów',text:'Powiązane faktury, wpłaty i prognoza dopłaty lub zwrotu na podstawie oczekiwanego zasiłku. Nie jest to potwierdzenie wypłaty świadczenia.'},
  {icon:FileText,title:'Faktury i KSeF',text:'Fakturowanie z kontekstu zlecenia w KsięgaI, z obsługą KSeF po skonfigurowaniu dostępu.'},
  {icon:ShieldCheck,title:'Uprawnienia i porządek w dokumentach',text:'Dostęp do wrażliwych danych zależny od uprawnień użytkownika; dokumenty powiązane ze sprawą.'},
]
const schema={'@context':'https://schema.org','@type':'WebPage',name:title,url:SITE_URL+path,description,inLanguage:'pl-PL',about:{'@type':'SoftwareApplication',name:'KsięgaI – moduł pogrzebowy',url:product,applicationCategory:'BusinessApplication',operatingSystem:'Web',provider:{'@type':'Organization',name:'Tovernet sp. z o.o.',url:'https://tovernet.online'}}}
export default function FuneralSoftwarePage(){
  return <>
    <BreadcrumbSchema items={[{name:'Strona Główna',url:'/'},{name:'System dla zakładu pogrzebowego'}]}/>
    <JsonLdScript data={schema}/>
    <section className="bg-gradient-to-b from-black/95 to-black/90 py-16 md:py-24"><div className="container mx-auto px-4 max-w-5xl">
      <p className="text-sm font-medium text-primary">Dla branży pogrzebowej · Partner technologiczny</p>
      <h1 className="mt-4 text-4xl md:text-5xl font-playfair text-white leading-tight">System dla zakładu pogrzebowego — KsięgaI</h1>
      <p className="mt-6 text-lg md:text-xl leading-relaxed text-gray-300 max-w-3xl">Zlecenia pogrzebowe, organizacja ceremonii, klepsydry do druku i fakturowanie w jednym programie. KsięgaI rozwija Tovernet, partner technologiczny Nekrolog Łódź, z uwzględnieniem rzeczywistych potrzeb branży pogrzebowej.</p>
      <div className="mt-8 flex flex-wrap gap-3"><a href={productTracked} className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-semibold text-black">Poznaj KsięgaI <ArrowRight className="h-5 w-5" aria-hidden/></a><Link href="/tovernet" className="rounded-md border border-primary/30 px-6 py-3 text-white">O partnerstwie technologicznym</Link></div>
    </div></section>
    <section className="bg-black/90 py-16"><div className="container mx-auto px-4 max-w-5xl">
      <h2 className="text-3xl font-playfair text-white">Co obejmuje moduł pogrzebowy?</h2>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{features.map(({icon:Icon,title,text})=><article key={title} className="rounded-lg border border-white/10 bg-black/30 p-5"><Icon className="h-6 w-6 text-primary" aria-hidden/><h3 className="mt-4 font-medium text-white">{title}</h3><p className="mt-2 text-sm leading-relaxed text-gray-300">{text}</p></article>)}</div>
    </div></section>
    <section className="bg-black/95 py-16"><div className="container mx-auto px-4 max-w-5xl"><div className="grid md:grid-cols-2 gap-8 items-start">
      <div><h2 className="text-3xl font-playfair text-white">Od kartoteki do gotowej klepsydry</h2><p className="mt-4 leading-relaxed text-gray-300">Pracownik przygotowuje zlecenie, wpisuje informacje o ceremonii, wybiera szablon i sprawdza podgląd. Nie musi ponownie przepisywać wszystkich danych do osobnego edytora. Gotowy dokument można wydrukować albo wyeksportować.</p><p className="mt-4 text-sm text-gray-400">Klepsydry nie są automatycznie publikowane w internecie. Dla rodzin dostępny jest również odrębny <Link href="/klepsydra" className="text-primary underline">generator klepsydry online</Link>.</p></div>
      <div className="rounded-lg border border-primary/20 bg-black/40 p-6"><p className="text-sm text-primary">Współpraca technologiczna</p><h3 className="mt-3 text-2xl font-playfair text-white">Nekrolog Łódź × Tovernet</h3><p className="mt-3 leading-relaxed text-gray-300">Tovernet odpowiada za rozwój technologiczny i infrastrukturę cyfrową zakładu. KsięgaI jest niezależnym produktem Tovernet dostępnym również dla innych zakładów. Nekrolog Łódź nie sprzedaje oprogramowania i nie świadczy usług księgowych.</p><a href={productTracked} className="mt-5 inline-flex gap-2 items-center text-primary underline">Funkcje, konto i kontakt z producentem <ArrowRight className="h-4 w-4"/></a></div>
    </div></div></section>
    <section className="bg-black py-12"><div className="container mx-auto px-4 max-w-5xl"><h2 className="text-2xl font-playfair text-white">Prowadzisz zakład pogrzebowy?</h2><p className="mt-3 text-gray-300">Zapytaj producenta o aktywację modułu i warunki wdrożenia. Informacje o współpracy transportowej z naszym zakładem znajdziesz na stronie <Link href="/dla-zakladow-pogrzebowych" className="text-primary underline">dla zakładów pogrzebowych</Link>.</p><a href={productTracked} className="mt-6 inline-flex gap-2 items-center rounded-md bg-primary px-6 py-3 font-semibold text-black">Przejdź do strony produktu <ArrowRight className="h-4 w-4"/></a></div></section>
  </>
}
