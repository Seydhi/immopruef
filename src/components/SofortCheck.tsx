import { useRef, useState, type ReactNode } from 'react'
import { QUELLEN } from '../lib/quellen'
import { useSEO, faqSchema, breadcrumbSchema } from '../lib/useSEO'
import { type Befund, type Eckdaten, type Punkt, nurLink, pruefeText, punkteFuer } from '../lib/check'
import type { Hausart, Objekt } from '../lib/expose'
import { GREST, MAKLER_DEFAULT, eur, pct } from '../lib/kaufnebenkosten'
import { zahl } from '../lib/orte'
import { track } from '../lib/track'
import { isValidPropertyUrl } from '../lib/validation'
import { Auswahl } from './blog/artikelCheckTeile'
import CheckErgebnis from './check/CheckErgebnis'
import { Field, FaqSection, type FaqItem } from './calcUi'

// Kostenloser Sofort-Check: Lesen und Rechnen laufen ausschließlich im Browser, keine KI, keine Übertragung.

const HAUSARTEN: { id: Hausart; label: string }[] = [
  { id: 'f', label: 'Freistehend' },
  { id: 'd', label: 'Doppelhaushälfte, Reihenendhaus' },
  { id: 'r', label: 'Reihenmittelhaus' },
  { id: 'm', label: 'Mehrfamilienhaus' },
]
const PFAD_TEXT = '/kostenloser-expose-check/text'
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
Provision: 3,57 %`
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

const STANDARD: Eckdaten = { art: 'wohnung', haus: 'f', preis: 350000, flaeche: 85, land: 'Nordrhein-Westfalen', provision: MAKLER_DEFAULT }

export default function SofortCheck() {
  const [start] = useState(vorbelegung)
  const ausArtikel = !!(start.art || start.preis || start.flaeche)
  const [e, setE] = useState<Eckdaten>({ ...STANDARD, ...Object.fromEntries(Object.entries(start).filter(([, v]) => v)) })
  const [da, setDa] = useState<Punkt[]>([])
  const [baujahr, setBaujahr] = useState('')
  const [vonHand, setVonHand] = useState(ausArtikel)
  const [text, setText] = useState('')
  const [meldung, setMeldung] = useState<ReactNode>(null)
  const [befund, setBefund] = useState<Befund | null>(null)
  const [fertig, setFertig] = useState(false)
  const [liest, setLiest] = useState(false)
  // Neuer Text oder neue Eingabe von Hand: Der Vergleich fängt dann wieder von vorn an
  const [runde, setRunde] = useState(0)
  const feld = useRef<HTMLTextAreaElement>(null)

  const aendere = (teil: Partial<Eckdaten>) => setE((alt) => ({ ...alt, ...teil }))
  const zeige = () => {
    setFertig(true)
    setTimeout(() => document.getElementById('ergebnis')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50)
  }

  async function lies(roh: string) {
    setMeldung(null)
    setFertig(false)
    const link = nurLink(roh)
    if (link) {
      setMeldung(
        <>
          Das ist nur der Link. Der kostenlose Check braucht den Text: Öffnen Sie das Angebot, kopieren Sie die ganze Seite und fügen Sie sie hier ein.{' '}
          {isValidPropertyUrl(link) && <>Die Analyse ab 19&nbsp;€ liest den Link selbst: <a href={`/#angebot=${encodeURIComponent(link)}`} onClick={() => track('check_zur_analyse')} className={LINK}>mit diesem Link starten</a>.</>}
        </>,
      )
      return
    }
    setLiest(true)
    const b = await pruefeText(roh).catch(() => null)
    setLiest(false)
    if (!b) return setMeldung('Das hat nicht geklappt. Bitte laden Sie die Seite neu und versuchen Sie es noch einmal.')
    const { angebot: a } = b
    if (a.status !== 'angebot') {
      track('check_ergebnis', `${PFAD_TEXT}-${a.status}`)
      return setMeldung({
        nichts: 'In diesem Text haben wir kein Kaufangebot gefunden. Kopieren Sie am besten die ganze Seite des Angebots.',
        miete: 'Das sieht nach einem Mietangebot aus. Der Check ist für Wohnungen und Häuser, die verkauft werden.',
        liste: 'Das ist eine Trefferliste mit mehreren Angeboten. Öffnen Sie ein Angebot und kopieren Sie dessen Text.',
      }[a.status])
    }
    setBefund(b)
    setRunde((n) => n + 1)
    setDa(a.da)
    setBaujahr(a.baujahr ? String(a.baujahr) : '')
    setE({
      art: a.art ?? 'haus', haus: a.haus ?? 'f', preis: a.preis ?? 0, flaeche: a.flaeche ?? 0, land: b.land ?? '',
      baujahr: a.baujahr, provision: a.provision ?? MAKLER_DEFAULT, miete: a.miete,
    })
    if (a.preis && a.flaeche) {
      track('check_ergebnis', roh === BEISPIEL ? '/kostenloser-expose-check/beispiel' : PFAD_TEXT)
      return zeige()
    }
    setVonHand(true)
    setMeldung(`${a.preis ? 'Die Wohnfläche' : a.flaeche ? 'Den Preis' : 'Preis und Wohnfläche'} haben wir im Text nicht gefunden. Bitte unten eintragen.`)
  }

  async function ausZwischenablage() {
    if (text.trim()) return lies(text)
    try {
      const t = await navigator.clipboard.readText()
      if (!t.trim()) throw new Error('leer')
      setText(t)
      await lies(t)
    } catch {
      feld.current?.focus()
      setMeldung('Fügen Sie den Text bitte selbst ein: am Computer mit Strg + V, am Handy lange in das Feld tippen und „Einfügen“ wählen.')
    }
  }

  const setzeBaujahr = (t: string) => {
    const jahr = Number(t.replace(/\D/g, ''))
    const gueltig = jahr >= 1500 && jahr <= 2040
    setBaujahr(t.replace(/\D/g, ''))
    aendere({ baujahr: gueltig ? jahr : undefined })
    setDa((alt) => [...alt.filter((x) => x !== 'baujahr'), ...(gueltig ? ['baujahr' as const] : [])])
  }
  const vollstaendig = e.preis >= 1000 && e.flaeche >= 5
  const a = befund?.angebot

  // Eine Quelle für sichtbaren FAQ-Abschnitt und FAQPage-JSON-LD (Text = Schema).
  const faqs: FaqItem[] = [
    {
      question: 'Kann ich ein Exposé kostenlos prüfen?',
      answer: 'Ja. Fügen Sie den Text des Angebots auf dieser Seite ein. Der Sofort-Check zeigt kostenlos und ohne Anmeldung, welche Angaben fehlen, vergleicht den Preis mit echten Verkäufen in der Region und berechnet Kaufnebenkosten und Monatsrate. Die passenden Fragen an den Makler bekommen Sie fertig formuliert dazu.',
    },
    {
      question: 'Woher kommt der Preisvergleich?',
      answer: 'Aus den Auswertungen der Gutachterausschüsse. Sie bekommen jeden notariellen Kaufvertrag. Für Nordrhein-Westfalen vergleicht der Check mit dem Durchschnitt Ihrer Gemeinde, auch bei Wohnungen und nach Baujahr. Im übrigen Deutschland gibt es Preisklassen für Häuser je Landkreis.',
    },
    {
      question: 'Von welchen Portalen kann ich den Text einfügen?',
      answer: 'Von allen. Der Check sucht im Text nach Preis, Wohnfläche, Baujahr und den anderen Angaben. Ob er von einem Immobilienportal, von der Website eines Maklers oder aus einem PDF stammt, spielt keine Rolle.',
    },
    {
      question: 'Welche Angaben gehören in ein gutes Exposé?',
      answer: 'Neben Preis, Wohnfläche und Zimmerzahl vor allem Baujahr, Energiekennwert mit Effizienzklasse, Alter der Heizung, genaue Lage und Fotos aller Räume. Bei Wohnungen kommen Hausgeld und Erhaltungsrücklage dazu, bei Häusern Grundstücksgröße sowie der Zustand von Dach und Fenstern.',
    },
    {
      question: 'Was ist der Unterschied zur kostenpflichtigen Analyse?',
      answer: 'Der Sofort-Check liest nur die Eckdaten und vergleicht sie mit Durchschnittswerten. Die Analyse ab 19 € wertet das ganze Exposé aus, vergleicht den Preis mit regionalen Daten aus dem Internet, bewertet Standort, Energie und Risiken und erstellt ein Anschreiben für die Preisverhandlung.',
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
          Kopieren Sie den Text eines Angebots und fügen Sie ihn hier ein. Sie sehen sofort, welche Angaben fehlen, wie der
          Preis im Vergleich zu echten Verkäufen liegt und was Sie den Makler fragen sollten. Kostenlos, ohne Anmeldung,
          ohne E-Mail. Der Text bleibt in Ihrem Browser.
        </p>
      </header>

      <section className="bg-white border border-ink/15 rounded-xl p-5 shadow-sm">
        <div className="flex flex-wrap gap-2 mb-4" role="group" aria-label="So möchten Sie prüfen">
          <button type="button" className={reiter(!vonHand)} aria-pressed={!vonHand} onClick={() => setVonHand(false)}>Text einfügen</button>
          <button type="button" className={reiter(vonHand)} aria-pressed={vonHand} onClick={() => setVonHand(true)}>Selbst eintragen</button>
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
              <p className="mt-3 text-center text-sm text-ink-mid">
                Gerade kein Angebot zur Hand?{' '}
                <button type="button" onClick={() => { setText(BEISPIEL); void lies(BEISPIEL) }} className={LINK}>Mit einem Beispiel ausprobieren</button>
              </p>
            )}
          </>
        )}

        <div role="status">{meldung && <p className="mt-3 text-sm text-ink leading-relaxed bg-cream border-l-2 border-gold px-3.5 py-2.5">{meldung}</p>}</div>

        {vonHand && (
          <div>
            {ausArtikel && !befund && <p className="text-[13px] text-ink-mid mb-3">Ihre Angaben aus dem Ratgeber sind schon eingetragen.</p>}
            <Auswahl titel="Was wird angeboten?" wert={e.art} moeglich={[{ id: 'wohnung', label: 'Wohnung' }, { id: 'haus', label: 'Haus' }]} onChange={(art: Objekt) => aendere({ art })} />
            {e.art === 'haus' && <Auswahl titel="Welche Art von Haus?" wert={e.haus} moeglich={HAUSARTEN} onChange={(haus: Hausart) => aendere({ haus })} />}
            <div className="grid sm:grid-cols-2 gap-4 mt-4">
              <Field label="Kaufpreis" value={e.preis} onChange={(preis) => aendere({ preis })} suffix="€" step={5000} />
              <Field label="Wohnfläche" value={e.flaeche} onChange={(flaeche) => aendere({ flaeche })} suffix="m²" />
              <div>
                <label htmlFor="sc-baujahr" className="block text-[13px] font-medium text-ink-mid mb-1.5">Baujahr (falls angegeben)</label>
                <input id="sc-baujahr" type="text" inputMode="numeric" maxLength={4} value={baujahr} onChange={(ev) => setzeBaujahr(ev.target.value)} placeholder="z. B. 1975" className="w-full border border-ink/20 rounded-lg px-3.5 py-2.5 text-sm bg-cream focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-colors tabular-nums" />
              </div>
              <div>
                <label htmlFor="sc-land" className="block text-[13px] font-medium text-ink-mid mb-1.5">Bundesland</label>
                <select id="sc-land" value={e.land} onChange={(ev) => aendere({ land: ev.target.value })} className="w-full bg-cream border border-ink/15 rounded-lg px-3 py-2.5 text-sm text-ink focus:outline-none focus:border-green">
                  {!e.land && <option value="" disabled>Bitte wählen</option>}
                  {GREST.map((g) => <option key={g.land} value={g.land}>{g.land}</option>)}
                </select>
              </div>
            </div>
            <label className="flex items-center gap-2 mt-4 text-sm text-ink-mid">
              <input type="checkbox" checked={e.provision > 0} onChange={(ev) => aendere({ provision: ev.target.checked ? a?.provision || MAKLER_DEFAULT : 0 })} className="w-4 h-4 accent-green" />
              Kauf über Makler (Käuferanteil {pct(e.provision || a?.provision || MAKLER_DEFAULT)})
            </label>

            <h2 className="font-display text-lg font-medium text-ink mt-6 mb-1">Was steht im Exposé?</h2>
            <p className="text-[13px] text-ink-light mb-3">{befund ? 'Was wir im Text gefunden haben, ist schon angehakt.' : 'Haken Sie an, was Sie dort finden.'}</p>
            <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2">
              {punkteFuer(e.art, !!befund).filter((p) => p.id !== 'baujahr').map((p) => (
                <label key={p.id} className="flex items-start gap-2 text-sm text-ink-mid">
                  <input type="checkbox" checked={da.includes(p.id)} onChange={(ev) => setDa(ev.target.checked ? [...da, p.id] : da.filter((x) => x !== p.id))} className="w-4 h-4 mt-0.5 accent-green shrink-0" />
                  {p.label}
                </label>
              ))}
            </div>
            <button
              type="button"
              disabled={!vollstaendig}
              onClick={() => { setMeldung(null); track('check_ergebnis'); zeige() }}
              className="mt-6 w-full bg-green text-cream px-6 py-3.5 rounded-lg font-medium hover:bg-green-mid transition-colors disabled:opacity-50"
            >
              Kostenloses Ergebnis anzeigen
            </button>
          </div>
        )}
      </section>

      {fertig && vollstaendig && (
        <section id="ergebnis" className="mt-6 scroll-mt-20" aria-label="Ergebnis">
          {a && (
            <div className="mb-4 px-1 text-sm text-ink-mid leading-relaxed" role="status">
              <span className="font-medium text-ink">{text === BEISPIEL ? 'Beispiel, frei erfunden: ' : 'Gelesen: '}</span>
              {[e.art === 'wohnung' ? 'Wohnung' : HAUSARTEN.find((h) => h.id === e.haus)!.label.replace('Freistehend', 'Freistehendes Haus'), a.ort, eur(e.preis), `${zahl(e.flaeche)}\u00a0m²`, e.baujahr && `Baujahr ${e.baujahr}`].filter(Boolean).join(' · ')}.{' '}
              {!vonHand && <button type="button" onClick={() => { setVonHand(true); window.scrollTo({ top: 0, behavior: 'smooth' }) }} className={LINK}>Angaben ändern</button>}
            </div>
          )}
          <CheckErgebnis
            key={runde}
            e={e}
            da={da}
            ausText={!!befund}
            warnzeichen={a?.hinweise}
            stellen={befund?.stellen}
            ortsname={a?.ort}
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

      <FaqSection quellen={QUELLEN.kaufnebenkosten} title="Häufige Fragen zum kostenlosen Exposé-Check" items={faqs} />
    </div>
  )
}
