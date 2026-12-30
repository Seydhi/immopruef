import { useRef, useState, type ReactNode } from 'react'
import { QUELLEN } from '../lib/quellen'
import { useSEO, faqSchema, breadcrumbSchema } from '../lib/useSEO'
import { type Befund, type Eingabe, type Punkt, eckdaten, kurzfassung, nurLink, pruefeText, punkteFuer, vollstaendig } from '../lib/check'
import type { Objekt } from '../lib/expose'
import { GREST, MAKLER_DEFAULT } from '../lib/kaufnebenkosten'
import { PREIS } from '../lib/preise'
import { track } from '../lib/track'
import { isValidPropertyUrl } from '../lib/validation'
import CheckErgebnis from './check/CheckErgebnis'
import Eckdatenfelder from './check/Eckdatenfelder'
import { FaqSection, type FaqItem } from './calcUi'

// Kostenloser Sofort-Check: Lesen und Rechnen laufen ausschließlich im Browser, keine KI, keine Übertragung.

const SEITE = '/kostenloser-expose-check'
const PFAD_TEXT = `${SEITE}/text`
/** Zählt, was jemanden aufhält, nie den eingefügten Text */
const hindernis = (grund: string) => track('hindernis', `${SEITE}/${grund}`)
const CHROME_STORE = 'https://chromewebstore.google.com/detail/immopr%C3%BCf-immobilienangebo/onbghbohkmigfpogknafiedpcpcgfkhp'
/** Frei erfunden, damit man den Check ohne eigenes Angebot ausprobieren kann */
const BEISPIEL = `Vermietete Eigentumswohnung mit Balkon
45131 Essen - Rüttenscheid
Kaufpreis: 209.000 €
Wohnfläche: 76 m²
Zimmer: 3
Baujahr: 1965
Hausgeld: 295 €
Kaltmiete: 640 € im Monat
Gasheizung, Energieverbrauch 148 kWh/(m²*a), Klasse E
Provision: 3,57 %

Gepflegte Wohnung in verkehrsgünstiger Lage. Der Hobbyraum im Keller gehört dazu.`
const LINK = 'text-green hover:text-green-mid underline underline-offset-2'

/**
 * Vorbelegung aus einem Artikelrechner, zum Beispiel #art=wohnung&flaeche=80. Die Werte stehen
 * hinter dem #, der Browser schickt sie also nicht an den Server.
 */
function vorbelegung() {
  const p = new URLSearchParams(window.location.hash.slice(1))
  const zahl = (name: string, min: number, max: number) => {
    const n = Math.round(Number(p.get(name)))
    return n >= min && n <= max ? n : undefined
  }
  const art = p.get('art')
  return {
    art: art === 'haus' || art === 'wohnung' ? (art as Objekt) : undefined,
    preis: zahl('preis', 1000, 50_000_000),
    flaeche: zahl('flaeche', 5, 5000),
    land: GREST.find((g) => g.land === p.get('land'))?.land,
  }
}

const STANDARD: Eingabe = { art: 'wohnung', haus: 'f', preis: 350000, flaeche: 85, land: 'Nordrhein-Westfalen', provision: MAKLER_DEFAULT }

export default function SofortCheck() {
  const [start] = useState(vorbelegung)
  const ausArtikel = !!(start.art || start.preis || start.flaeche)
  const [e, setE] = useState<Eingabe>({ ...STANDARD, ...Object.fromEntries(Object.entries(start).filter(([, v]) => v)) })
  const [da, setDa] = useState<Punkt[]>([])
  const [vonHand, setVonHand] = useState(ausArtikel)
  const [text, setText] = useState('')
  const [meldung, setMeldung] = useState<ReactNode>(null)
  const [befund, setBefund] = useState<Befund | null>(null)
  const [fertig, setFertig] = useState(false)
  const [liest, setLiest] = useState(false)
  // Neuer Text oder neue Eingabe von Hand: Der Vergleich fängt dann wieder von vorn an
  const [runde, setRunde] = useState(0)
  const feld = useRef<HTMLTextAreaElement>(null)

  const aendere = (teil: Partial<Eingabe>) => {
    setE((alt) => ({ ...alt, ...teil }))
    if ('baujahr' in teil) setDa((alt) => alt.filter((x) => x !== 'baujahr'))
  }
  const zeige = () => {
    setFertig(true)
    setTimeout(() => document.getElementById('ergebnis')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  /** Was zum vorigen Angebot gehört, darf nicht im nächsten Ergebnis stehen */
  const vergiss = () => {
    setMeldung(null)
    setFertig(false)
    if (befund) { setBefund(null); setDa([]); setE(STANDARD) }
  }

  async function lies(roh: string) {
    vergiss()
    if (roh !== BEISPIEL) track('check_gestartet')
    const link = nurLink(roh)
    if (link) {
      hindernis('nur-link')
      setMeldung(
        <>
          Das ist nur der Link. Der kostenlose Check braucht den Text: Öffnen Sie das Angebot, kopieren Sie die ganze Seite und fügen Sie sie hier ein.{' '}
          {isValidPropertyUrl(link) && <>Die Analyse ab {PREIS.einzel} liest den Link selbst: <a href={`/#angebot=${encodeURIComponent(link)}`} onClick={() => track('check_zur_analyse')} className={LINK}>mit diesem Link starten</a>.</>}
        </>,
      )
      return
    }
    setLiest(true)
    const b = await pruefeText(roh).catch(() => null)
    setLiest(false)
    if (!b) {
      hindernis('lesen-gescheitert')
      return setMeldung('Das hat nicht geklappt. Bitte laden Sie die Seite neu und versuchen Sie es noch einmal.')
    }
    const { angebot: a } = b
    if (a.status !== 'angebot') {
      track('check_ergebnis', `${PFAD_TEXT}-${a.status}`)
      return setMeldung({
        nichts: 'In diesem Text haben wir kein Kaufangebot gefunden. Kopieren Sie am besten die ganze Seite des Angebots.',
        miete: 'Das sieht nach einem Mietangebot aus. Der Check ist für Wohnungen und Häuser, die verkauft werden.',
        liste: 'In diesem Text stehen mehrere Angebote. Öffnen Sie eines davon und kopieren Sie dessen Text.',
        projekt: 'Hier werden mehrere Wohnungen oder Häuser zusammen angeboten. Kopieren Sie nur den Text zu einer davon.',
        verkauft: 'Laut diesem Text ist das Objekt schon verkauft oder reserviert. Ein Preis steht nicht mehr da.',
        grundstueck: <>Hier wird ein Grundstück ohne Haus angeboten. Der Check ist für Wohnungen und Häuser, die verkauft werden. <a href="/blog/grundstueck-kaufen-worauf-achten" className={LINK}>Worauf Sie beim Kauf eines Grundstücks achten sollten</a></>,
      }[a.status])
    }
    setBefund(b)
    setRunde((n) => n + 1)
    setDa(a.da)
    const neu = eckdaten(b)
    setE(neu)
    if (vollstaendig(neu)) {
      track('check_ergebnis', roh === BEISPIEL ? `${SEITE}/beispiel` : PFAD_TEXT)
      return zeige()
    }
    hindernis('angabe-fehlt')
    setVonHand(true)
    if (a.preis && a.flaeche) return setMeldung('Wohnung oder Haus? Das haben wir im Text nicht gefunden. Bitte wählen Sie es unten aus.')
    setMeldung(`${a.preis ? 'Die Wohnfläche' : a.flaeche ? 'Den Preis' : 'Preis und Wohnfläche'} haben wir im Text nicht gefunden. Bitte unten eintragen.`)
  }

  async function ausZwischenablage() {
    if (text.trim()) return lies(text)
    track('check_gestartet')
    try {
      const t = await navigator.clipboard.readText()
      if (!t.trim()) throw new Error('leer')
      setText(t)
      await lies(t)
    } catch {
      hindernis('zwischenablage')
      feld.current?.focus()
      setMeldung('Fügen Sie den Text bitte selbst ein: am Computer mit Strg + V, am Handy lange in das Feld tippen und „Einfügen“ wählen.')
    }
  }

  const a = befund?.angebot
  const ortsname = a?.ort ?? a?.plz

  // Eine Quelle für sichtbaren FAQ-Abschnitt und FAQPage-JSON-LD (Text = Schema).
  const faqs: FaqItem[] = [
    {
      question: 'Kann ich ein Exposé kostenlos prüfen?',
      answer: 'Ja. Fügen Sie den Text des Angebots auf dieser Seite ein. Der Sofort-Check zeigt kostenlos und ohne Anmeldung, welche Angaben fehlen, vergleicht den Preis mit echten Verkäufen in der Region und berechnet Kaufnebenkosten und Monatsrate. Die passenden Fragen an den Makler bekommen Sie fertig formuliert dazu.',
    },
    {
      question: 'Woher kommt der Preisvergleich?',
      answer: 'Aus den Auswertungen der Gutachterausschüsse. Sie bekommen jeden notariellen Kaufvertrag. In Nordrhein-Westfalen vergleicht der Check Häuser und Wohnungen mit dem Durchschnitt Ihrer Gemeinde, auch nach Baujahr. Im übrigen Deutschland gibt es für Häuser eine Preisspanne je Landkreis. Für Wohnungen gibt es Werte in Niedersachsen, Sachsen-Anhalt und Berlin. In den übrigen Ländern fehlen sie bisher. Ortsnamen und Postleitzahlen stammen aus Wikidata, bei größeren Städten auch aus Wikipedia.',
    },
    {
      question: 'Was heißt „üblich“ beim Preisvergleich?',
      answer: 'Der Check zeigt zwei Preise untereinander: was ein Quadratmeter in diesem Angebot kostet und was Käufer in derselben Stadt oder demselben Landkreis üblicherweise bezahlt haben. Der zweite Wert gilt für das ganze Gebiet. Er kennt weder die Straße noch den Zustand. Ein höherer Preis ist also nicht automatisch zu hoch, aber der Verkäufer sollte ihn erklären können.',
    },
    {
      question: 'Von welchen Portalen kann ich den Text einfügen?',
      answer: 'Von allen. Der Check sucht im Text nach Preis, Wohnfläche, Baujahr und den anderen Angaben. Ob er von einem Immobilienportal, von der Website eines Maklers oder aus einem PDF stammt, spielt keine Rolle.',
    },
    {
      question: 'Gibt es den Exposé-Check auch als Browser-Erweiterung?',
      answer: 'Ja, für Chrome am Computer. Die Erweiterung „ImmoPrüf“ ist kostenlos und steht im Chrome Web Store. Sie öffnen ein Angebot, klicken auf das ImmoPrüf-Symbol und sehen das Ergebnis direkt daneben: Preis im Vergleich, fehlende Angaben, Maklersprache und Nebenkosten. Die Erweiterung liest die Seite erst nach Ihrem Klick und überträgt nichts.',
    },
    {
      question: 'Welche Angaben gehören in ein gutes Exposé?',
      answer: 'Neben Preis, Wohnfläche und Zimmerzahl vor allem Baujahr, Energiekennwert mit Effizienzklasse, Alter der Heizung, genaue Lage und Fotos aller Räume. Bei Wohnungen kommen Hausgeld und Erhaltungsrücklage dazu, bei Häusern Grundstücksgröße sowie der Zustand von Dach und Fenstern.',
    },
    {
      question: 'Was ist der Unterschied zur kostenpflichtigen Analyse?',
      answer: `Der Sofort-Check liest nur die Eckdaten und vergleicht sie mit Durchschnittswerten. Die Analyse ab ${PREIS.einzel} wertet das ganze Exposé aus, vergleicht den Preis mit regionalen Daten aus dem Internet, bewertet Standort, Energie und Risiken und erstellt ein Anschreiben für die Preisverhandlung.`,
    },
    {
      question: 'Werden meine Eingaben gespeichert?',
      answer: 'Nein. Der eingefügte Text wird nur in Ihrem Browser gelesen. Text, Preis, Fläche und alle anderen Eingaben werden weder übertragen noch gespeichert.',
    },
  ]

  useSEO({
    title: 'Exposé kostenlos prüfen: Sofort-Check für Käufer',
    description: 'Text aus dem Angebot einfügen und sofort sehen, was fehlt, ob der Preis zur Region passt und was Sie den Makler fragen sollten. Kostenlos, ohne Anmeldung.',
    canonical: 'https://immopruef.de/kostenloser-expose-check',
    type: 'website',
    author: true,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'Kostenloser Exposé-Check',
        url: 'https://immopruef.de/kostenloser-expose-check',
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'Web',
        inLanguage: 'de-DE',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        publisher: { '@id': 'https://immopruef.de/#organization' },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        name: 'ImmoPrüf: Immobilienangebote prüfen',
        description: 'Erweiterung für Chrome. Prüft ein geöffnetes Immobilienangebot auf Klick: Preis im Vergleich zu echten Verkäufen, fehlende Angaben und Nebenkosten.',
        url: 'https://immopruef.de/kostenloser-expose-check#chrome-erweiterung',
        installUrl: CHROME_STORE,
        applicationCategory: 'BrowserApplication',
        operatingSystem: 'Chrome',
        inLanguage: 'de-DE',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' },
        publisher: { '@id': 'https://immopruef.de/#organization' },
      },
      faqSchema(faqs),
      breadcrumbSchema([
        { name: 'Startseite', url: 'https://immopruef.de/' },
        { name: 'Kostenloser Exposé-Check', url: 'https://immopruef.de/kostenloser-expose-check' },
      ]),
    ],
  })

  const reiter = (aktiv: boolean) =>
    `px-4 py-2.5 rounded-lg text-sm font-medium border transition-colors ${aktiv ? 'bg-green text-cream border-green' : 'bg-white text-ink-mid border-ink/15 hover:border-green/50'}`

  return (
    <div className="max-w-[680px] mx-auto">
      <header className="mb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight mb-3">
          Exposé kostenlos prüfen: der Sofort-Check
        </h1>
        <p className="text-ink-mid text-sm leading-relaxed">
          Kopieren Sie den Text eines Angebots und fügen Sie ihn hier ein. Sie sehen sofort, wie der Preis im Vergleich zu
          echten Verkäufen liegt, welche Angaben fehlen, was die Maklersprache bedeuten kann und was Sie fragen sollten.
          Kostenlos, ohne Anmeldung, ohne E-Mail. Der Text bleibt in Ihrem Browser.
        </p>
        <div className="mt-4 bg-green text-cream rounded-xl px-5 py-4 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <p className="text-sm leading-relaxed">
            <strong className="font-medium">Lieber gleich der ganze Bericht?</strong>{' '}
            <span className="text-cream/80">Preis, Lage, Energie und Risiken Ihres Angebots.</span>
          </p>
          <div className="mt-3 sm:mt-0 flex items-center gap-4 shrink-0">
            <a href="/#analyse-form" onClick={() => track('check_zur_analyse', `${SEITE}/oben`)} className="inline-block bg-cream text-green font-medium text-sm px-5 py-3 rounded-lg hover:bg-cream/90 transition-colors whitespace-nowrap">{`Analyse starten, ab ${PREIS.einzel}`}</a>
            <a href="/beispiel-analyse" className="text-cream text-sm underline underline-offset-2 hover:text-cream/80 py-3">Beispiel</a>
          </div>
        </div>
      </header>

      <section onFocusCapture={(ev) => { if (ev.target.matches('input, textarea, select')) track('check_gestartet') }} className="bg-white border border-ink/15 rounded-xl p-5 shadow-sm">
        <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="So möchten Sie prüfen">
          <button type="button" className={reiter(!vonHand)} aria-pressed={!vonHand} onClick={() => setVonHand(false)}>Text einfügen</button>
          <button type="button" className={reiter(vonHand)} aria-pressed={vonHand} onClick={() => {
            // Nach einem fertigen Ergebnis beginnt hier ein neues Angebot. Zum Berichtigen gibt es dort „Angaben ändern“.
            if (befund && fertig && !vonHand) vergiss()
            setVonHand(true)
          }}>Selbst eintragen</button>
        </div>

        {!vonHand && (
          <>
            <label htmlFor="sc-text" className="block font-display text-lg font-medium text-ink mb-1">Text aus dem Angebot</label>
            <p className="text-[13px] text-ink-mid leading-relaxed mb-3">
              Am Computer: Angebot öffnen, <kbd className="font-body font-semibold">Strg + A</kbd>, dann <kbd className="font-body font-semibold">Strg + C</kbd>, hier <kbd className="font-body font-semibold">Strg + V</kbd>.
              Am Handy: lange auf den Text tippen, „Alles auswählen“, „Kopieren“. Auch Text aus einem PDF klappt.
            </p>
            <textarea
              id="sc-text"
              ref={feld}
              rows={6}
              maxLength={80000}
              value={text}
              onChange={(ev) => setText(ev.target.value)}
              onPaste={(ev) => { if (!text.trim()) void lies(ev.clipboardData.getData('text')) }}
              placeholder={'Reihenendhaus in ruhiger Straße\n312.000 €\n84307 Eggenfelden\nWohnfläche 128 m² …'}
              className="w-full border border-ink/20 rounded-lg px-3.5 py-3 text-base sm:text-sm leading-relaxed bg-cream focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-colors"
            />
            <button type="button" disabled={liest} onClick={() => void ausZwischenablage()} className="mt-3 w-full bg-green text-cream px-6 py-3.5 rounded-lg font-medium hover:bg-green-mid transition-colors disabled:opacity-60">
              {liest ? 'Wird gelesen …' : text.trim() ? 'Angebot prüfen' : 'Kopierten Text einfügen und prüfen'}
            </button>
            {!text.trim() && (
              <>
                <p className="mt-3 text-center text-sm text-ink-mid">
                  Gerade kein Angebot zur Hand?{' '}
                  <button type="button" onClick={() => { setText(BEISPIEL); void lies(BEISPIEL) }} className={LINK}>Mit einem Beispiel ausprobieren</button>
                </p>
                <p className="mt-2 text-center text-sm text-ink-mid hidden sm:block">
                  Sie prüfen mehrere Angebote? Ohne Kopieren geht es mit der <a href="#chrome-erweiterung" className={LINK}>Erweiterung für Chrome</a>.
                </p>
              </>
            )}
          </>
        )}

        <div role="status">{meldung && <p className="mt-3 text-sm text-ink leading-relaxed bg-cream border-l-2 border-gold px-3.5 py-2.5">{meldung}</p>}</div>

        {vonHand && (
          <div>
            {ausArtikel && !befund && <p className="text-[13px] text-ink-mid mb-3">Ihre Angaben sind schon eingetragen.</p>}
            <Eckdatenfelder e={e} makler={a?.provision} aendere={aendere} />

            <h2 className="font-display text-lg font-medium text-ink mt-6 mb-1">Was steht im Exposé?</h2>
            <p className="text-[13px] text-ink-light mb-3">{befund ? 'Was wir im Text gefunden haben, ist schon angehakt.' : 'Haken Sie an, was Sie dort finden.'}</p>
            <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2">
              {punkteFuer(e.art, !!befund, e.baujahr, a?.hinweise.some((h) => h.id === 'ohnegrund')).filter((p) => p.id !== 'baujahr').map((p) => (
                <label key={p.id} className="flex items-start gap-2 text-sm text-ink-mid">
                  <input type="checkbox" checked={da.includes(p.id)} onChange={(ev) => setDa(ev.target.checked ? [...da, p.id] : da.filter((x) => x !== p.id))} className="w-4 h-4 mt-0.5 accent-green shrink-0" />
                  {p.label}
                </label>
              ))}
            </div>
            <button
              type="button"
              disabled={!vollstaendig(e)}
              onClick={() => { setMeldung(null); track('check_gestartet'); track('check_ergebnis'); zeige() }}
              className="mt-6 w-full bg-green text-cream px-6 py-3.5 rounded-lg font-medium hover:bg-green-mid transition-colors disabled:opacity-50"
            >
              Kostenloses Ergebnis anzeigen
            </button>
          </div>
        )}
      </section>

      {fertig && vollstaendig(e) && (
        <section id="ergebnis" className="mt-6 scroll-mt-20" aria-label="Ergebnis">
          {a && (
            <div className="mb-4 px-1 text-sm text-ink-mid leading-relaxed" role="status">
              <span className="font-medium text-ink">{text === BEISPIEL ? 'Beispiel, frei erfunden: ' : 'Gelesen: '}</span>
              {kurzfassung(e, ortsname)}.{' '}
              {!vonHand && <button type="button" onClick={() => { setVonHand(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className={LINK}>Angaben ändern</button>}
            </div>
          )}
          <CheckErgebnis
            key={runde}
            e={e}
            da={da}
            ausText={!!befund}
            warnzeichen={a?.hinweise}
            floskeln={a?.floskeln}
            stellen={befund?.stellen}
            ortsname={ortsname}
            provisionAngenommen={!!a && a.provision === undefined}
            onLand={(land) => aendere({ land })}
          />
        </section>
      )}

      <section className="mt-8">
        <h2 className="font-display text-xl font-medium text-green mb-3">So nutzen Sie das Ergebnis</h2>
        <div className="space-y-3 text-sm text-ink-mid leading-relaxed">
          <p>
            <strong className="text-ink">Vor dem Anruf:</strong> Die fehlenden Angaben sind Ihre Gesprächsliste. Wer nach
            Heizungsalter, Rücklage oder Energieausweis fragt, bekommt oft schon am Telefon die Information, die über eine
            Besichtigung entscheidet. Welche Lücken besonders aufschlussreich sind, zeigt{' '}
            <a href="/blog/was-im-expose-fehlt" className="text-green hover:text-green-mid underline">Was im Exposé fehlt</a>.
          </p>
          <p>
            <strong className="text-ink">Vor der Finanzierung:</strong> Banken finanzieren die Nebenkosten selten mit. Der
            Betrag unter „Nebenkosten“ sollte deshalb als Eigenkapital vorhanden sein. Wie viel Immobilie insgesamt möglich
            ist, berechnet der <a href="/budgetrechner" className="text-green hover:text-green-mid underline">Budgetrechner</a>.
          </p>
          <p>
            <strong className="text-ink">Vor dem Preisgespräch:</strong> Ein Durchschnitt kennt weder Zustand noch Straße.
            Vergleichen Sie deshalb auch mit Objekten ähnlicher Größe in der Nähe. Alle Werte finden Sie auf den Karten{' '}
            <a href="/immobilienpreise-nrw" className="text-green hover:text-green-mid underline">Immobilienpreise in NRW</a> und{' '}
            <a href="/hauspreise-landkreise" className="text-green hover:text-green-mid underline">Hauspreise nach Landkreis</a>.
            Für Wohnungen hilft der Ratgeber{' '}
            <a href="/blog/quadratmeterpreis-bewerten" className="text-green hover:text-green-mid underline">Quadratmeterpreis bewerten</a>.
          </p>
        </div>
      </section>

      <section id="chrome-erweiterung" className="mt-10 scroll-mt-20">
        <h2 className="font-display text-xl font-medium text-green mb-3">Direkt im Angebot prüfen: die Erweiterung für Chrome</h2>
        <p className="text-sm text-ink-mid leading-relaxed">
          Wer am Computer viele Angebote ansieht, spart sich damit das Kopieren. Öffnen Sie ein Angebot und klicken Sie oben im
          Browser auf das ImmoPrüf-Symbol. Das Ergebnis erscheint gleich daneben: Preis im Vergleich, fehlende Angaben und Nebenkosten.
        </p>
        <figure className="my-4">
          <img
            src="/blog-img/chrome-erweiterung.webp"
            srcSet="/blog-img/chrome-erweiterung-680.webp 680w, /blog-img/chrome-erweiterung.webp 1360w"
            sizes="(min-width: 728px) 680px, calc(100vw - 48px)"
            width={1360}
            height={1000}
            loading="lazy"
            alt="Fenster der ImmoPrüf-Erweiterung neben einem Beispielangebot: Dieses Angebot 4.462 € pro m², üblich in Neuss 3.670 € pro m²"
            className="w-full h-auto rounded-xl border border-ink/15"
          />
          <figcaption className="mt-1.5 text-[12px] text-ink-light">Beispiel mit frei erfundenem Angebot</figcaption>
        </figure>
        <ul className="list-disc pl-5 space-y-1 text-sm text-ink-mid leading-relaxed">
          <li>Kostenlos und ohne Anmeldung</li>
          <li>Liest die Seite erst, wenn Sie klicken</li>
          <li>Rechnet in Ihrem Browser, überträgt nichts und speichert nichts (<a href="/datenschutz#browser-erweiterung" className={LINK}>Datenschutz</a>)</li>
        </ul>
        <a
          href={CHROME_STORE}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track('erweiterung_geklickt')}
          className="mt-4 inline-block w-full sm:w-auto text-center bg-green text-cream px-6 py-3 rounded-lg font-medium hover:bg-green-mid transition-colors"
        >
          Im Chrome Web Store ansehen
        </a>
        <p className="mt-2 text-[12px] text-ink-light leading-relaxed">
          Nur für Chrome am Computer. Am Handy nutzen Sie den Check oben auf dieser Seite. Chrome und Chrome Web Store sind Marken von Google LLC.
        </p>
      </section>

      <FaqSection quellen={QUELLEN.kaufnebenkosten} title="Häufige Fragen zum kostenlosen Exposé-Check" items={faqs} />
    </div>
  )
}
