import { PREIS } from '../../lib/preise'

interface HeroSectionProps {
  onCta: () => void
}

export default function HeroSection({ onCta }: HeroSectionProps) {
  return (
    <section className="text-center py-12 sm:py-16 px-4">
      <h1 lang="de" className="font-display text-[1.625rem] sm:text-4xl md:text-5xl font-semibold text-green leading-tight mb-4 max-w-3xl mx-auto hyphens-auto sm:hyphens-none text-balance break-words [word-break:break-word]">
        Immobilie vor dem Kauf prüfen lassen{' '}
        <span className="block text-xl sm:text-3xl md:text-4xl mt-1 font-medium">
          Preis, Nebenkosten und Risiken kennen, bevor Sie unterschreiben
        </span>
      </h1>
      <p className="text-ink-mid text-base sm:text-lg font-light max-w-2xl mx-auto mb-4 leading-relaxed">
        Link zum Inserat einfügen oder Exposé als PDF hochladen. Sie erhalten per E-Mail: Preisvergleich mit der Region, alle Kaufnebenkosten, Risiken, offene Fragen und ein fertiges Schreiben für die Preisverhandlung.
      </p>
      <p className="text-ink-light text-sm sm:text-base font-light max-w-xl mx-auto mb-8 leading-relaxed">
        Unabhängig vom Makler, mit Quellenangaben und klar markierten Schätzwerten.
      </p>
      <div className="mx-auto flex max-w-xs flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
        <button
          onClick={onCta}
          className="border-2 border-green bg-green text-cream px-6 py-3 rounded-lg font-medium text-base hover:border-green-mid hover:bg-green-mid active:scale-[0.98] transition-all shadow-sm"
        >
          Exposé jetzt prüfen, ab {PREIS.einzel}
        </button>
        <a
          href="/kostenloser-expose-check"
          className="border-2 border-green bg-white text-green px-6 py-3 rounded-lg font-medium text-base hover:bg-green hover:text-cream active:scale-[0.98] transition-all"
        >
          Kostenlos testen
        </a>
      </div>
      <p className="mt-3 text-sm text-ink-mid">
        Kostenlos: Text aus dem Angebot einfügen, Ergebnis sofort sehen, ohne Anmeldung
      </p>
      <div className="mt-6 flex items-center justify-center gap-6 text-xs text-ink-light">
        <span className="flex items-center gap-1.5">
          <svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="10"/></svg>
          Analyse ab {PREIS.einzel}
        </span>
        <span className="flex items-center gap-1.5">
          <svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="10"/></svg>
          Ergebnis per E-Mail
        </span>
        <span className="flex items-center gap-1.5">
          <svg aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M9 12l2 2 4-4"/><circle cx="12" cy="12" r="10"/></svg>
          Kein Account nötig
        </span>
      </div>
      {/* Definitionssatz: eine in sich geschlossene Aussage darüber, was ImmoPrüf ist
          (für Leser und für KI-Suchsysteme zitierbar). Bewusst klein und unter dem CTA. */}
      <p className="text-ink-light text-[13px] max-w-2xl mx-auto mt-6 leading-relaxed">
        ImmoPrüf (immopruef.de) erstellt Immobilienanalysen für Käufer und Kapitalanleger in Deutschland: Aus einem
        Exposé-Link oder PDF entsteht eine KI-gestützte Ersteinschätzung zu Preis, Kaufnebenkosten, Standort, Risiken und
        Finanzierung. Eine Immobilienanalyse kostet {PREIS.einzel}, zwei kosten {PREIS.zweier}, drei {PREIS.dreier}, der Premium-Report {PREIS.premium}, ohne Abo.
        ImmoPrüf arbeitet nur für Käufer und gibt keine Daten an Makler weiter.{' '}
        <a href="/preise" className="underline underline-offset-2 hover:text-ink-mid">Alle Preise</a>
      </p>
    </section>
  )
}
