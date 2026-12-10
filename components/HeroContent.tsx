const HeroContent = () => {
  return (
    <div className="relative z-10 container mx-auto px-4 flex flex-col items-center justify-center text-center text-white">
      <div className="hero-copy max-w-[62rem] mx-auto">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-black/35 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
          <span>Kontakt 24/7</span>
          <span className="h-1 w-1 rounded-full bg-primary/70" />
          <span>Zakład pogrzebowy Łódź i pomoc bez zaliczki</span>
        </div>

        <h1 className="text-4xl md:text-5xl lg:text-6xl font-playfair mb-4 leading-tight">
          Nekrolog Łódź – zakład pogrzebowy w Łodzi{' '}
          <span className="mt-2 block text-primary">pogrzeby bez zaliczki, całodobowa pomoc 24/7</span>
        </h1>

        <div className="w-16 h-[1px] bg-primary/40 mx-auto mb-6"></div>

        <h2 className="mx-auto max-w-[54rem] text-xl md:text-2xl mb-8 leading-relaxed text-gray-300/90 font-normal">
          Organizujemy pogrzeby w Łodzi i okolicach – tradycyjne i kremacyjne, pomagamy w formalnościach oraz wspieramy rodziny 24/7 bez kosztów z góry.
        </h2>

        <div className="mb-10 flex flex-col items-center justify-center gap-4">
          <div className="flex flex-col items-center justify-center gap-4 md:flex-row">
            <a href="tel:+48602274661" className="button-primary flex items-center justify-center gap-3" data-phone-location="hero">
              <span>+48 602 274 661</span>
            </a>
            <a
              href="/pogrzeb-lodz"
              className="inline-flex items-center justify-center rounded-md border border-primary/40 bg-black/35 px-6 py-4 font-medium text-white transition-all duration-200 hover:border-primary hover:bg-primary/10"
            >
              Jak zorganizować pogrzeb i ile kosztuje
            </a>
            <a
              href="/pogrzeb-bez-zaliczki"
              className="inline-flex items-center justify-center rounded-md border border-white/20 bg-black/20 px-6 py-4 font-medium text-gray-100 transition-all duration-200 hover:border-primary/40 hover:text-white"
            >
              Jak działa pogrzeb bez zaliczki
            </a>
          </div>
          <p className="text-sm font-medium text-white">
            Telefon odbieramy całą dobę. Biuro: ul. Legionów 48, Łódź.{' '}
            <a href="/uslugi/sprowadzenie-zwlok-z-zagranicy" className="text-gray-300 underline hover:text-white">Sprowadzenie zmarłego z zagranicy</a>
          </p>
        </div>

        <ol className="mx-auto mb-10 grid max-w-3xl gap-2 text-left text-sm text-gray-300 sm:grid-cols-3">
          <li className="rounded-md border border-white/10 bg-black/35 px-4 py-3"><span className="text-primary font-semibold">1.</span> Lekarz stwierdza zgon i wystawia kartę zgonu</li>
          <li className="rounded-md border border-white/10 bg-black/35 px-4 py-3"><span className="text-primary font-semibold">2.</span> Dzwonisz do nas – przyjeżdżamy o każdej porze</li>
          <li className="rounded-md border border-white/10 bg-black/35 px-4 py-3"><span className="text-primary font-semibold">3.</span> Formalnościami i ceremonią zajmujemy się my</li>
        </ol>

        <p className="mx-auto max-w-[58rem] text-[16px] md:text-[17px] mb-10 text-gray-300/85 leading-loose mt-6">
          Jesteśmy rodzinną firmą prowadzoną przez Jolantę Kostowską. Po telefonie przyjeżdżamy po zmarłego, a potem załatwiamy za rodzinę akt zgonu w USC, termin na cmentarzu i w parafii oraz wniosek o zasiłek pogrzebowy. Rodzina decyduje o ceremonii – resztą zajmujemy się my.
        </p>

        <div className="mx-auto mb-10 grid max-w-5xl gap-3 text-left md:grid-cols-4">
          <div className="glass-card rounded-lg p-4">
            <p className="mb-2 text-xs uppercase tracking-[0.18em] text-primary/80">Ceremonia</p>
            <p className="text-sm leading-6 text-gray-200">Kompleksowa organizacja pogrzebu, kremacji i oprawy ceremonii w Łodzi i okolicach.</p>
          </div>
          <div className="glass-card rounded-lg p-4">
            <p className="mb-2 text-xs uppercase tracking-[0.18em] text-primary/80">Formalności</p>
            <p className="text-sm leading-6 text-gray-200">Pomoc w dokumentach, kontakcie z cmentarzem, krematorium, parafią i urzędami.</p>
          </div>
          <div className="glass-card rounded-lg p-4">
            <p className="mb-2 text-xs uppercase tracking-[0.18em] text-primary/80">Rozliczenie</p>
            <p className="text-sm leading-6 text-gray-200">Możliwość organizacji pogrzebu bez zaliczki i bez kosztów z góry dla rodziny.</p>
          </div>
          <div className="glass-card rounded-lg p-4">
            <p className="mb-2 text-xs uppercase tracking-[0.18em] text-primary/80">Transport</p>
            <p className="text-sm leading-6 text-gray-200">Dodatkowo organizujemy transport zmarłych w Polsce oraz sprowadzenie zwłok z zagranicy do Polski.</p>
          </div>
        </div>

        <div className="glass-card p-8 rounded-lg mx-auto max-w-sm text-center">
          <address className="not-italic text-gray-400 text-sm mb-4">Legionów 48, 90-702 Łódź</address>
          <a
            href="https://maps.app.goo.gl/96nCspWXwt5VYqkp6"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 bg-primary/10 border border-primary/30 text-primary px-6 py-3 rounded-md font-medium hover:bg-primary/20 transition-all duration-200 hover:scale-105"
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            Zobacz na mapie
          </a>
        </div>
      </div>
    </div>
  );
};

export default HeroContent;
