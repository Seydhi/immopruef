import { useSEO, breadcrumbSchema, faqSchema } from '../lib/useSEO'
import { ANGEBOTE, PREIS } from '../lib/preise'
import { STAND_ANBIETER } from '../lib/quellen'
import { FaqSection, type FaqItem } from './calcUi'

// Beantwortet „Was kostet eine Immobilienanalyse?“. Wort und Preis stehen hier bewusst im selben Satz: Die KI-Antwort
// von Brave nennt bei solchen Fragen Anbieter mit einer eigenen Preisseite (nachgesehen am 25.12.2026).

const SEITE = 'https://immopruef.de/preise'

interface Karte { name: string; preis: string; zusatz: string; gutFuer: string; punkte: string[]; href: string; knopf: string }

const KARTEN: Karte[] = [
  {
    name: 'Exposé-Check',
    preis: '0 €',
    zusatz: 'ohne Anmeldung, ohne E-Mail',
    gutFuer: 'Zum Aussortieren vieler Angebote',
    punkte: [
      'Preis im Vergleich zu echten Verkäufen, wo es amtliche Zahlen gibt',
      'Kaufnebenkosten',
      'fehlende Angaben und Maklersprache',
      'Fragen an den Makler',
      'Ergebnis sofort',
    ],
    href: '/kostenloser-expose-check',
    knopf: 'Kostenlos prüfen',
  },
  {
    name: 'Quick-Check',
    preis: PREIS.einzel,
    zusatz: `zwei Immobilien ${PREIS.zweier}, drei ${PREIS.dreier}`,
    gutFuer: 'Bevor Sie besichtigen oder verhandeln',
    punkte: [
      'Preisvergleich mit Quellen',
      'alle Kaufnebenkosten',
      'Standort, Energie, Sanierung und Risiken',
      'Finanzierung in drei Varianten',
      'Verhandlungstipps und Schreiben an den Makler',
      'Ergebnis meist in 30 Minuten',
    ],
    href: '/#analyse-form',
    knopf: 'Analyse starten',
  },
  {
    name: 'Premium-Report',
    preis: PREIS.premium,
    zusatz: 'eine Immobilie',
    gutFuer: 'Bevor Sie ein Gebot abgeben',
    punkte: [
      'alles aus dem Quick-Check',
      'Wert nach drei Verfahren geschätzt',
      'Hinweise zu Hochwasser und Lärm',
      'Kaufen oder mieten über 30 Jahre',
      'Mietrendite und Tilgungsplan',
      'Checkliste vor dem Kauf, PDF zum Ausdrucken',
    ],
    href: '/#analyse-premium',
    knopf: 'Premium starten',
  },
]

// Spannen für KI-Analysen und Abos: Preise von neun anderen Anbietern, nachgesehen am Tag in STAND_ANBIETER.
// Sachverständige und Gutachten wie in den Artikeln bausachverstaendiger-hauskauf-kosten und immobilienbewertung-vergleich.
const ANDERE_WEGE = [
  { weg: 'Gratis-Rechner von Portal oder Makler', kosten: '0 €, oft gegen Ihre Kontaktdaten', bekommt: 'eine Preisspanne aus Lage, Größe und Baujahr', grenze: 'liest das Exposé nicht und nennt keine Risiken' },
  { weg: 'KI-Analyse einer Immobilie', kosten: `4 bis 99 €, bei uns ${PREIS.einzel}`, bekommt: 'einen Bericht aus Exposé oder Unterlagen', grenze: 'niemand war vor Ort' },
  { weg: 'Programm im Abo', kosten: '10 bis 60 € im Monat', bekommt: 'Rendite und Vergleich für viele Objekte', grenze: 'lohnt sich vor allem für Kapitalanleger' },
  { weg: 'Bausachverständiger', kosten: '300 bis 2.000 €', bekommt: 'ein Urteil über Dach, Keller, Feuchte und Schäden', grenze: 'braucht einen Termin im Haus' },
  { weg: 'Verkehrswertgutachten', kosten: 'meist 2.000 bis 5.000 €', bekommt: 'einen Wert, der vor Gericht und beim Finanzamt zählt', grenze: 'für einen Kauf selten nötig' },
]

const FAQS: FaqItem[] = [
  {
    question: 'Gibt es eine kostenlose Immobilienanalyse?',
    answer: `Ja, als ersten Überblick. Im Exposé-Check fügen Sie den Text des Angebots ein. Sie sehen sofort, was fehlt, was der Kauf insgesamt kostet und wie der Preis im Vergleich liegt, soweit es dazu amtliche Zahlen gibt. Eine Anmeldung ist nicht nötig. Der ausführliche Bericht zu Standort, Energie, Risiken und Finanzierung kostet ${PREIS.einzel}.`,
  },
  {
    question: 'Warum ist die Immobilienanalyse so günstig?',
    answer: 'Weil niemand zum Haus fährt. Eine KI liest das Exposé und sucht Vergleichspreise im Internet, Nebenkosten und Monatsrate rechnet ein festes Programm aus. Deshalb ersetzt eine günstige Immobilienanalyse auch keinen Sachverständigen: Feuchte Wände oder ein undichtes Dach sieht nur, wer vor Ort ist.',
  },
  {
    question: 'Ist das ein Abo?',
    answer: 'Nein. Sie zahlen einmal für die Analyse, die Sie bestellen. Nichts verlängert sich, und Sie müssen nichts kündigen. Ein Konto brauchen Sie auch nicht, nur eine E-Mail-Adresse für den Link zum Ergebnis.',
  },
  {
    question: 'Kommen noch Kosten dazu?',
    answer: 'Nein, es sind Endpreise. Ob Sie einen Link einfügen oder das Exposé als PDF hochladen, macht beim Preis keinen Unterschied. Nur die Pakete mit zwei oder drei Immobilien gehen ausschließlich mit Links.',
  },
  {
    question: 'Wie kann ich bezahlen?',
    answer: 'Mit PayPal, Karte, Klarna oder Apple Pay. Die Zahlung läuft über den Dienstleister Stripe, Ihre Kartendaten sehen wir nicht.',
  },
  {
    question: 'Wann lohnt sich der Premium-Report?',
    answer: `Wenn Sie kurz davor sind, ein Gebot abzugeben. Für ${PREIS.premium} schätzt er den Wert nach drei Verfahren, beschreibt den Standort genauer und vergleicht Kaufen und Mieten über 30 Jahre. Für die Frage, ob sich eine Besichtigung lohnt, reicht der Quick-Check.`,
  },
]

const spalte = 'px-4 py-2.5'

export default function Preise() {
  useSEO({
    title: `Immobilienanalyse ab ${PREIS.einzel}: Preise im Überblick`,
    description: `Was kostet eine Immobilienanalyse? Bei ImmoPrüf ${PREIS.einzel} für eine Immobilie, ${PREIS.zweier} für zwei, ${PREIS.dreier} für drei, Premium-Report ${PREIS.premium}. Ohne Abo, Exposé-Check kostenlos.`,
    canonical: SEITE,
    type: 'website',
    author: true,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Immobilienanalyse für Käufer',
        serviceType: 'Immobilienanalyse',
        provider: { '@type': 'Organization', name: 'ImmoPrüf', url: 'https://immopruef.de' },
        areaServed: 'DE',
        description: 'Analyse einer Immobilie vor dem Kauf aus Exposé-Link oder PDF: Preis, Kaufnebenkosten, Standort, Energie, Risiken und Finanzierung. Einmalige Zahlung, kein Abo.',
        offers: [
          { '@type': 'Offer', name: 'Exposé-Check', price: '0.00', priceCurrency: 'EUR', url: 'https://immopruef.de/kostenloser-expose-check' },
          ...ANGEBOTE.map((angebot) => ({ ...angebot, url: SEITE })),
        ],
      },
      faqSchema(FAQS),
      breadcrumbSchema([
        { name: 'Startseite', url: 'https://immopruef.de/' },
        { name: 'Preise', url: SEITE },
      ]),
    ],
  })

  return (
    <div className="max-w-[720px] mx-auto">
      <header className="mb-6">
        <h1 lang="de" className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight mb-3 hyphens-auto sm:hyphens-none">
          Was kostet eine Immobilienanalyse?
        </h1>
        <p className="text-ink-mid text-[15px] leading-relaxed">
          Eine Immobilienanalyse kostet bei ImmoPrüf {PREIS.einzel}. Zwei Analysen kosten zusammen {PREIS.zweier}, drei{' '}
          {PREIS.dreier}. Der ausführliche Premium-Report kostet {PREIS.premium}. Sie zahlen einmal, ohne Abo und ohne
          Konto. Der Exposé-Check für den ersten Überblick ist kostenlos.
        </p>
      </header>

      <section aria-label="Unsere Preise" className="mb-10">
        <div className="grid sm:grid-cols-3 gap-3">
          {KARTEN.map((k) => (
            <div key={k.name} className="bg-white border border-ink/10 rounded-xl p-5 flex flex-col">
              <h2 className="font-display text-lg font-medium text-ink">{k.name}</h2>
              <p className="font-display text-3xl font-semibold text-green mt-1 lining-nums">{k.preis}</p>
              <p className="text-[12.5px] text-ink-mid leading-snug mt-1 sm:min-h-[2.2rem]">{k.zusatz}</p>
              <p className="text-[13px] font-medium text-ink leading-snug mt-3 sm:min-h-[2.3rem]">{k.gutFuer}</p>
              <ul className="mt-3 space-y-1.5 text-[13px] text-ink-mid leading-snug">
                {k.punkte.map((p) => (
                  <li key={p} className="flex gap-2">
                    <span aria-hidden="true" className="text-green">✓</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
              <a href={k.href} className="mt-auto pt-4 text-green text-sm font-medium underline underline-offset-4 decoration-green/30 hover:decoration-green transition-colors">
                {k.knopf}
              </a>
            </div>
          ))}
        </div>
        <p className="text-[13px] text-ink-mid leading-relaxed mt-3">
          Alle Preise sind Endpreise. So sieht das Ergebnis aus:{' '}
          <a href="/beispiel-analyse" className="text-green underline">Beispiel Quick-Check</a> und{' '}
          <a href="/beispiel-premium-report" className="text-green underline">Beispiel Premium-Report</a>.
        </p>
      </section>

      <section className="mb-4">
        <h2 className="font-display text-xl font-semibold text-ink mb-2">Was kostet eine Immobilienanalyse bei anderen Anbietern?</h2>
        <p className="text-sm text-ink-mid leading-relaxed mb-3">
          Eine einzelne KI-Analyse kostet im Internet je nach Anbieter 4 bis 99&nbsp;€, große Pakete bis 299&nbsp;€. Programme
          für Kapitalanleger gibt es im Abo für 10 bis 60&nbsp;€ im Monat. Ein Mensch vor Ort kostet mehr, sieht aber auch mehr.
        </p>
        <div className="bg-white border border-ink/10 rounded-xl overflow-hidden">
          <table role="table" className="karten-handy w-full text-[13px] text-left">
            <thead role="rowgroup">
              <tr role="row" className="border-b border-ink/10 text-ink">
                <th role="columnheader" scope="col" className={`${spalte} font-medium`}>Weg</th>
                <th role="columnheader" scope="col" className={`${spalte} font-medium`}>Kosten</th>
                <th role="columnheader" scope="col" className={`${spalte} font-medium`}>Das bekommen Sie</th>
                <th role="columnheader" scope="col" className={`${spalte} font-medium`}>Grenze</th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {ANDERE_WEGE.map((w) => (
                <tr role="row" key={w.weg} className="border-b border-ink/5 last:border-0 align-top">
                  <td role="cell" className={`${spalte} font-medium text-ink`}>{w.weg}</td>
                  <td role="cell" data-label="Kosten" className={`${spalte} text-ink`}>{w.kosten}</td>
                  <td role="cell" data-label="Sie bekommen" className={`${spalte} text-ink-mid`}>{w.bekommt}</td>
                  <td role="cell" data-label="Grenze" className={`${spalte} text-ink-mid`}>{w.grenze}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[12.5px] text-ink-mid leading-relaxed mt-2">
          Für KI-Analysen und Abos haben wir am {STAND_ANBIETER.text} auf den Websites von neun anderen Anbietern
          nachgesehen. Was ein Fachmann vor Ort prüft, steht unter{' '}
          <a href="/blog/bausachverstaendiger-hauskauf-kosten" className="text-green underline">Bausachverständiger beim Hauskauf</a>.
          Welcher Weg wann passt, zeigt der Vergleich{' '}
          <a href="/blog/immobilienbewertung-vergleich" className="text-green underline">Gratis, KI oder Gutachter</a>.
        </p>
      </section>

      <FaqSection title="Häufige Fragen zu den Preisen" items={FAQS} stand={STAND_ANBIETER} />

      <div className="mt-8 bg-green text-cream rounded-xl p-6 text-center">
        <h2 className="font-display text-xl font-medium mb-2">Angebot gefunden?</h2>
        <p className="text-cream/80 text-sm mb-4">Link zum Inserat einfügen oder Exposé als PDF hochladen.</p>
        <a href="/#analyse-form" className="inline-block bg-cream text-green font-medium text-sm px-6 py-2.5 rounded-lg hover:bg-cream/90 transition-colors">
          Analyse starten, ab {PREIS.einzel}
        </a>
      </div>
    </div>
  )
}
