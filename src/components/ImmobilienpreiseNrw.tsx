import { useCallback, useId, useMemo, useRef, useState } from 'react'
import { eur } from '../lib/kaufnebenkosten'
import karte from '../lib/nrw-karte.json'
import {
  ARTEN, BAUJAHRE, HINWEISE, JAHR, KREISE, LAND, ORTE, RANGLISTE, STUFEN,
  baujahre, gesamt, neubau, ortMitKennung, preisFuer, stufe, sucheOrt, type Art, type Ort,
} from '../lib/nrw'
import { inOrt, jeQm, kennung, zahl } from '../lib/orte'
import { PREIS } from '../lib/preise'
import { STAND_PREISE } from '../lib/quellen'
import { zahlMitEinheit } from '../lib/text'
import { track } from '../lib/track'
import { useSEO, faqSchema, breadcrumbSchema } from '../lib/useSEO'
import { mitZaehlung } from './blog/artikelCheckHilfen'
import { Auswahl, Ergebnis, Rahmen } from './blog/artikelCheckTeile'
import { Field, FaqSection, Row, type FaqItem } from './calcUi'
import Ortssuche from './Ortssuche'
import Preiskarte, { Kartentipp } from './Preiskarte'

const SEITE = 'https://immopruef.de/immobilienpreise-nrw'
const CSV = `/daten/immobilienpreise-nrw-${JAHR}.csv`
const BILD = `/daten/immobilienpreise-nrw-${JAHR}.png`
const VERKAEUFE = Object.values(LAND).reduce((s, w) => s + (w[0] ? w[0][0] : 0), 0)

const rund = (n: number, auf: number) => zahl(Math.round(n / auf) * auf)
/** „der Kreis Lippe“, „der Märkische Kreis“, „die Städteregion Aachen“; Städte bleiben ohne Artikel */
const mitArtikel = (n: string) => (/^Städteregion/.test(n) ? `die ${n}` : /kreis\b/i.test(n) ? `der ${n.replace(/er Kreis$/, 'e Kreis')}` : n)
const verkaeufe = (n: number) => `${zahl(n)} ${n === 1 ? 'Verkauf' : 'Verkäufe'}`

const LINK = 'text-green hover:text-green-mid underline underline-offset-2'
const H2 = 'font-display text-2xl font-semibold text-ink mt-10 mb-3 scroll-mt-20'
const P = 'text-sm text-ink-mid leading-relaxed mb-3'

const NACH_PREIS = [...KREISE].sort((a, b) => gesamt(b.w, 'f')![1] - gesamt(a.w, 'f')![1])
const TEUER = NACH_PREIS[0]
const GUENSTIG = NACH_PREIS.at(-1)!
const haus = gesamt(LAND, 'f')!
const wohnung = gesamt(LAND, 'w')!
const neueWohnung = neubau(LAND, 'w')!
const JE_BAUJAHR = { f: baujahre(LAND, 'f'), w: baujahre(LAND, 'w') }
const MAX_BAUJAHR = Math.max(...JE_BAUJAHR.f, ...JE_BAUJAHR.w)
const LEGENDE = [`unter ${zahl(STUFEN[0])}`, ...STUFEN.slice(1).map((s, i) => `${zahl(STUFEN[i])} bis ${zahl(s)}`), `ab ${zahl(STUFEN.at(-1)!)}`]
const STAEDTE = ['Köln', 'Düsseldorf', 'Dortmund', 'Essen', 'Münster', 'Bielefeld', 'Aachen', 'Bonn', 'Paderborn', 'Siegen', 'Krefeld', 'Hagen']
  .map((name) => ({ name, i: ORTE.findIndex((o) => o.n === name), klein: name === 'Krefeld' || name === 'Hagen' }))

/** Preise eines Ortes oder, ohne Auswahl, des ganzen Landes */
function Preisliste({ ort }: { ort: Ort | null }) {
  const kreis = ort && KREISE[ort.k]
  const hinweis = ort && HINWEISE[ort.i]
  const zeilen = ARTEN.map((a) => {
    const p = ort ? preisFuer(ort, a.id) : (() => { const g = gesamt(LAND, a.id)!; return { n: g[0], qm: g[1], flaeche: g[2], preis: g[3] * 1000, kreisweit: false } })()
    const imKreis = ort && kreis && !kreis.s && p && !p.kreisweit ? gesamt(kreis.w, a.id) : null
    const sub = !p ? 'weniger als drei Verkäufe im Jahr, deshalb kein Wert' : [
      p.kreisweit ? `kein eigener Wert, Durchschnitt im ${kreis!.n}` : verkaeufe(p.n),
      p.flaeche && p.preis ? `im Schnitt ${zahl(p.flaeche)}\u00a0m² für ${eur(p.preis)}` : p.flaeche ? `im Schnitt ${zahl(p.flaeche)}\u00a0m²` : '',
      imKreis ? `ganzer Kreis: ${jeQm(imKreis[1])}` : '',
    ].filter(Boolean).join(' · ')
    return { id: a.id, name: a.id === 'w' ? 'Eigentumswohnung, gebraucht' : a.name, wert: p ? jeQm(p.qm) : '–', sub }
  })
  const neu = ort ? neubau(ort.w, 'w') : neubau(LAND, 'w')
  return (
    <div className="mt-5">
      <h3 className="font-display text-lg font-semibold text-ink">
        {ort ? ort.n : 'Nordrhein-Westfalen insgesamt'}
        {kreis && !kreis.s && <span className="font-body text-sm font-normal text-ink-light"> · {kreis.n}</span>}
      </h3>
      <p className="text-[12px] text-ink-light mb-1">Durchschnitt je m² Wohnfläche, Verkäufe {JAHR}, Boden inbegriffen</p>
      {zeilen.map((z) => <Row key={z.id} label={z.name} sub={z.sub} value={z.wert} />)}
      {neu && <Row label="Eigentumswohnung, neu gebaut" sub={verkaeufe(neu[0])} value={jeQm(neu[1])} />}
      {hinweis && (
        <p className="text-[13px] text-ink-mid leading-relaxed mt-3">
          {zahlMitEinheit(hinweis.text)}{' '}
          {hinweis.url && <a href={hinweis.url} target="_blank" rel="noopener noreferrer" className={LINK}>Zur Meldung der Stadt</a>}
        </p>
      )}
    </div>
  )
}

function Vergleich({ ort, art, setArt, preis, setPreis, flaeche, setFlaeche }: {
  ort: Ort | null; art: Art; setArt: (a: Art) => void
  preis: number; setPreis: (n: number) => void; flaeche: number; setFlaeche: (n: number) => void
}) {
  const id = useId()
  const [klasse, setKlasse] = useState(-1)
  const angebot = Math.round(preis / flaeche)
  const a = ARTEN.find((x) => x.id === art)!
  const p = ort ? preisFuer(ort, art, klasse) : null
  const ab = p ? Math.round((angebot / p.qm - 1) * 100) : 0
  const wo = p && inOrt(p.gebiet)
  return (
    <div className="mt-6 pt-5 border-t border-ink/10">
      <h3 className="font-display text-lg font-semibold text-ink mb-3">Angebot vergleichen</h3>
      <Auswahl titel="Was wird angeboten?" wert={art} moeglich={ARTEN.map((x) => ({ id: x.id, label: x.name }))} onChange={setArt} />
      <div className="grid sm:grid-cols-3 gap-4 mt-4">
        <Field label="Kaufpreis" value={preis} onChange={setPreis} suffix="€" min={1000} max={50_000_000} step={5000} />
        <Field label="Wohnfläche" value={flaeche} onChange={setFlaeche} suffix="m²" min={10} max={2000} />
        <div>
          <label htmlFor={id} className="block text-[13px] font-medium text-ink-mid mb-1.5">Baujahr</label>
          <select
            id={id}
            value={klasse}
            onChange={(e) => setKlasse(Number(e.target.value))}
            className="w-full border border-ink/20 rounded-lg px-3 py-2.5 text-sm bg-cream focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green"
          >
            <option value={-1}>alle Baujahre</option>
            {BAUJAHRE.map((b, i) => <option key={b} value={i}>{b}</option>)}
          </select>
        </div>
      </div>
      <Ergebnis label="Das Angebot kostet" wert={jeQm(angebot)}>
        {!ort && 'Wählen Sie oben einen Ort, dann sehen Sie, was Käufer dort bezahlt haben.'}
        {ort && !p && `Für ${a.mehrere} in ${ort.n} liegt kein Wert vor.`}
        {p && (
          <>
            {Math.abs(ab) < 3 ? 'Das entspricht dem Durchschnitt' : <><strong className="text-ink">{Math.abs(ab)}&nbsp;% {ab > 0 ? 'mehr' : 'weniger'}</strong> als der Durchschnitt</>}{' '}
            {wo}: {jeQm(p.qm)} für {a.mehrere}{p.baujahr && ` mit Baujahr ${p.baujahr}`}, {verkaeufe(p.n)} im Jahr {JAHR}.
            {klasse >= 0 && !p.baujahr && ' Für dieses Baujahr gibt es keinen eigenen Wert, der Vergleich zeigt alle Baujahre zusammen.'}
            {p.n < 10 && ' Bei so wenigen Verkäufen kann ein einzelnes Objekt den Durchschnitt stark verschieben.'}
          </>
        )}
      </Ergebnis>
      {p && (
        <p className="text-sm text-ink-mid leading-relaxed mt-3">
          {ab > 15 && 'Fragen Sie, was den Aufpreis rechtfertigt: neue Heizung, gedämmtes Dach, großes Grundstück oder eine besonders gute Lage. Fehlen solche Gründe, haben Sie einen Ansatz für die Preisverhandlung.'}
          {ab <= 15 && ab >= -15 && 'Der Preis liegt im üblichen Rahmen. Jetzt entscheidet der Zustand: Stehen Dach, Heizung oder Fenster an, gehört das in Ihre Rechnung.'}
          {ab < -15 && 'Ein niedriger Preis hat oft einen Grund. Fragen Sie nach Sanierungsbedarf, Erbbaurecht, bestehenden Mietverträgen und Einträgen im Grundbuch.'}
        </p>
      )}
    </div>
  )
}

const zelle = (w: Parameters<typeof gesamt>[0], art: Art) => { const g = gesamt(w, art); return g ? zahl(g[1]) : '–' }

function Kreistabelle() {
  const [abc, setAbc] = useState(false)
  const liste = abc ? KREISE : NACH_PREIS
  const th = 'font-medium py-1.5 px-1 sm:px-2 text-right align-bottom'
  const td = 'py-1.5 px-1 sm:px-2 text-right text-ink-mid'
  return (
    <div className="bg-white border border-ink/15 rounded-xl p-4 sm:p-5 shadow-sm">
      <Auswahl titel="Reihenfolge" wert={abc ? 1 : 0} moeglich={[{ id: 0, label: 'Teuerste zuerst' }, { id: 1, label: 'Von A bis Z' }]} onChange={(v) => setAbc(v === 1)} />
      <table className="w-full text-[13px] sm:text-sm tabular-nums mt-4">
        <caption className="text-left text-[12px] text-ink-light mb-2">Euro je m² Wohnfläche, gebrauchte Objekte, Verkäufe {JAHR}</caption>
        <thead>
          <tr className="text-[11px] text-ink-light text-left border-b border-ink/10">
            <th className="font-medium py-1.5 pr-1 align-bottom">Kreis oder Stadt</th>
            <th className={th}>Haus, frei&shy;stehend</th>
            <th className={`${th} hidden sm:table-cell`}>Doppel&shy;haus&shy;hälfte, Reihen&shy;endhaus</th>
            <th className={`${th} hidden sm:table-cell`}>Reihen&shy;mittel&shy;haus</th>
            <th className={th}>Wohnung</th>
            <th className={`${th} hidden sm:table-cell`}>Wohnung, neu</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b border-ink/10 font-semibold text-ink">
            <td className="py-1.5 pr-1">NRW gesamt</td>
            {(['f', 'd', 'r', 'w'] as Art[]).map((a) => <td key={a} className={`py-1.5 px-1 sm:px-2 text-right ${a === 'd' || a === 'r' ? 'hidden sm:table-cell' : ''}`}>{zelle(LAND, a)}</td>)}
            <td className="py-1.5 px-1 sm:px-2 text-right hidden sm:table-cell">{zahl(neueWohnung[1])}</td>
          </tr>
          {liste.map((k) => (
            <tr key={k.n} className="border-b border-ink/5">
              <td className="py-1.5 pr-1 text-ink">{k.n}</td>
              <td className={`${td} font-medium !text-ink`}>{zelle(k.w, 'f')}</td>
              <td className={`${td} hidden sm:table-cell`}>{zelle(k.w, 'd')}</td>
              <td className={`${td} hidden sm:table-cell`}>{zelle(k.w, 'r')}</td>
              <td className={td}>{zelle(k.w, 'w')}{k.n === 'Dortmund' && '*'}</td>
              <td className={`${td} hidden sm:table-cell`}>{neubau(k.w, 'w') ? zahl(neubau(k.w, 'w')![1]) : '–'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-[12px] text-ink-light leading-relaxed mt-3">* {zahlMitEinheit(HINWEISE['05913000'].text)}</p>
    </div>
  )
}

function Rang({ titel, orte }: { titel: string; orte: Ort[] }) {
  return (
    <div className="bg-white border border-ink/15 rounded-xl p-4 shadow-sm">
      <h3 className="font-display text-lg font-semibold text-ink mb-2">{titel}</h3>
      <ol className="text-sm tabular-nums">
        {orte.map((o, i) => (
          <li key={o.i} className="flex justify-between gap-3 py-1.5 border-b border-ink/5 last:border-0">
            <span className="text-ink"><span className="inline-block w-6 text-ink-light">{i + 1}.</span>{o.n}</span>
            <span className="text-ink-mid whitespace-nowrap">{jeQm(gesamt(o.w, 'f')![1])}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** Balken in der Tabelle: Länge = Preis im Verhältnis zum höchsten Wert */
function Balken({ wert }: { wert: number }) {
  return (
    <span className="flex items-center gap-2">
      <span className="w-9 shrink-0 text-ink tabular-nums">{zahl(wert)}</span>
      <span className="grow"><span className="block h-3 rounded-r bg-green-mid" style={{ width: `${(wert / MAX_BAUJAHR) * 100}%` }} /></span>
    </span>
  )
}

function AlleOrte() {
  const th = 'font-medium py-1.5 px-1 text-right'
  const eintrag = (o: Ort, art: Art) => {
    const g = gesamt(o.w, art)
    return g ? <>{zahl(g[1])} <span className="text-ink-light text-[11px]">({zahl(g[0])})</span></> : '–'
  }
  return (
    <div className="space-y-2">
      {KREISE.map((k, i) => !k.s && (
        <details key={k.n} className="bg-white border border-ink/15 rounded-lg px-4 py-3">
          <summary className="cursor-pointer text-sm font-medium text-ink">
            {k.n} <span className="text-ink-light font-normal">({ORTE.filter((o) => o.k === i).length} Orte)</span>
          </summary>
          <table className="w-full text-[13px] tabular-nums mt-3">
            <thead>
              <tr className="text-[11px] text-ink-light text-left border-b border-ink/10">
                <th className="font-medium py-1.5 pr-1">Ort</th>
                <th className={th}>Haus, frei&shy;stehend</th>
                <th className={`${th} hidden sm:table-cell`}>Doppel&shy;haus&shy;hälfte, Reihen&shy;endhaus</th>
                <th className={th}>Wohnung</th>
              </tr>
            </thead>
            <tbody>
              {ORTE.map((o) => o.k === i && (
                <tr key={o.i} className="border-b border-ink/5">
                  <td className="py-1.5 pr-1 text-ink">{o.n}</td>
                  <td className="py-1.5 px-1 text-right text-ink-mid">{eintrag(o, 'f')}</td>
                  <td className="py-1.5 px-1 text-right text-ink-mid hidden sm:table-cell">{eintrag(o, 'd')}</td>
                  <td className="py-1.5 px-1 text-right text-ink-mid">{eintrag(o, 'w')}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {k.n === 'Kreis Recklinghausen' && <p className="text-[12px] text-ink-light leading-relaxed mt-2">{zahlMitEinheit(HINWEISE['05562036'].text)}</p>}
        </details>
      ))}
    </div>
  )
}

const FAQS: FaqItem[] = [
  {
    question: 'Was kostet ein Haus in NRW im Durchschnitt?',
    answer: `Ein gebrauchtes freistehendes Ein- oder Zweifamilienhaus kostete ${JAHR} im Durchschnitt ${zahl(haus[1])} € je m² Wohnfläche. Bei ${zahl(haus[2])} m² Wohnfläche waren das im Schnitt ${zahl(haus[3] * 1000)} €. Gebrauchte Doppelhaushälften und Reihenendhäuser lagen bei ${zahl(gesamt(LAND, 'd')![1])} € je m², Reihenmittelhäuser bei ${zahl(gesamt(LAND, 'r')![1])} €.`,
  },
  {
    question: 'Was kostet eine Eigentumswohnung in NRW?',
    answer: `Gebrauchte Eigentumswohnungen kosteten ${JAHR} im Durchschnitt ${zahl(wohnung[1])} € je m² Wohnfläche. Neu gebaute Wohnungen waren mit ${zahl(neueWohnung[1])} € je m² fast doppelt so teuer.`,
  },
  {
    question: 'Wo sind Häuser in NRW am günstigsten?',
    answer: `Am wenigsten kosteten freistehende Häuser ${JAHR} im ${GUENSTIG.n} mit ${zahl(gesamt(GUENSTIG.w, 'f')![1])} € je m² Wohnfläche. Danach folgen ${NACH_PREIS.slice(-4, -1).reverse().map((k) => `${mitArtikel(k.n)} (${zahl(gesamt(k.w, 'f')![1])} €)`).join(', ').replace(/, ([^,]*)$/, ' und $1')}.`,
  },
  {
    question: 'Steigen die Immobilienpreise in NRW wieder?',
    answer: 'Ja. Laut Grundstücksmarktbericht NRW 2026 wurden Ein- und Zweifamilienhäuser im Jahr 2025 im Schnitt 3 Prozent teurer, Eigentumswohnungen 7 Prozent. Die Zahl der Verkäufe stieg um 10 Prozent auf rund 124.000. In einzelnen Städten lief es anders: In Düsseldorf wurden freistehende Häuser 1,4 Prozent günstiger.',
  },
  {
    question: 'Warum sind Angebotspreise oft höher als diese Werte?',
    answer: 'In Anzeigen steht der Wunschpreis des Verkäufers. Hier stehen die Preise, die Käufer beim Notar tatsächlich vereinbart haben. Dazwischen liegt oft eine Verhandlung. Außerdem stehen in den Portalen auch Objekte, die zu diesem Preis nie verkauft werden.',
  },
]

const QUELLEN_NRW = [
  { label: 'Gutachterausschüsse NRW: Grundstücksmarktdaten 2026 (Verkäufe 2025)', url: 'https://www.opengeodata.nrw.de/produkte/infrastruktur_bauen_wohnen/boris/' },
  { label: 'Land NRW: Grundstücksmarktbericht 2026', url: 'https://www.land.nrw/pressemitteilung/grundstuecksmarktbericht-nordrhein-westfalen-2026-mehr-grundstueckskaeufe-preise' },
  { label: 'Stadt Düsseldorf: Immobilienwerte 2026', url: 'https://www.duesseldorf.de/medienportal/pressedienst-einzelansicht/pld/gutachterausschuss-stellt-boden-und-immobilienwerte-2026-vor' },
  { label: 'Gemeindegrenzen: Geobasis NRW', url: 'https://www.opengeodata.nrw.de/produkte/geobasis/vkg/dvg/dvg2/' },
  { label: '§ 195 BauGB (Kaufpreissammlung)', url: 'https://www.gesetze-im-internet.de/bbaug/__195.html' },
]

const JSON_LD = [
  {
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    '@id': `${SEITE}#daten`,
    name: `Immobilienpreise in Nordrhein-Westfalen ${JAHR} nach Städten und Gemeinden`,
    description: `Durchschnittliche Kaufpreise je Quadratmeter Wohnfläche für Ein- und Zweifamilienhäuser und Eigentumswohnungen in allen 396 Städten und Gemeinden in Nordrhein-Westfalen, getrennt nach Baujahr. Grundlage sind beurkundete Kaufverträge aus ${JAHR}, ausgewertet von den Gutachterausschüssen. Offensichtliche Eingabefehler sind bereinigt.`,
    url: SEITE,
    inLanguage: 'de-DE',
    temporalCoverage: String(JAHR),
    spatialCoverage: { '@type': 'AdministrativeArea', name: 'Nordrhein-Westfalen' },
    variableMeasured: ['Kaufpreis je m² Wohnfläche', 'Anzahl der Verkäufe', 'Wohnfläche', 'Kaufpreis'],
    creator: { '@id': 'https://immopruef.de/#organization' },
    isBasedOn: 'https://www.opengeodata.nrw.de/produkte/infrastruktur_bauen_wohnen/boris/GMD/',
    license: 'https://www.govdata.de/dl-de/zero-2-0',
    isAccessibleForFree: true,
    distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: `https://immopruef.de${CSV}` }],
  },
  faqSchema(FAQS),
  breadcrumbSchema([
    { name: 'Startseite', url: 'https://immopruef.de/' },
    { name: 'Immobilienpreise NRW', url: SEITE },
  ]),
]

export default function ImmobilienpreiseNrw() {
  const [wahl, setWahl] = useState<number | null>(() => ortMitKennung(window.location.hash.slice(1)))
  const [karteArt, setKarteArt] = useState<Art>('f')
  const [art, setArt] = useState<Art>('f')
  const [preis, setPreis] = useState(400_000)
  const [flaeche, setFlaeche] = useState(140)
  const oben = useRef<HTMLDivElement>(null)
  const ort = wahl === null ? null : ORTE[wahl]
  const aufKarte = ort && preisFuer(ort, karteArt)
  const stufen = useMemo(() => ORTE.map((o) => { const p = preisFuer(o, karteArt); return p ? stufe(p.qm) : -1 }), [karteArt])
  const tipp = useCallback((i: number) => {
    const o = ORTE[i], p = preisFuer(o, karteArt), k = KREISE[o.k]
    return <Kartentipp name={o.n} gebiet={k.s ? undefined : k.n} wert={p ? jeQm(p.qm) : 'kein Wert'} zusatz={p ? (p.kreisweit ? 'Wert des Kreises, kein eigener' : verkaeufe(p.n)) : undefined} />
  }, [karteArt])

  const waehle = (o: Ort) => {
    track('artikel_rechner')
    setWahl(ORTE.indexOf(o))
    window.history.replaceState(window.history.state, '', `#${kennung(o.n)}`)
  }

  useSEO({
    title: 'Immobilienpreise NRW: echte Kaufpreise für 396 Orte',
    description: `Was Häuser und Wohnungen in NRW wirklich kosten: amtliche Kaufpreise je m² für alle 396 Städte und Gemeinden, mit Karte, Baujahr und Vergleich.`,
    canonical: SEITE,
    image: BILD.replace('.png', '-teilen.png'),
    type: 'website',
    publishedTime: '2026-12-21',
    author: true,
    jsonLd: JSON_LD,
  })

  return (
    <div className="max-w-[680px] mx-auto">
      <header className="mb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight mb-3">
          Immobilienpreise in NRW: Was Käufer wirklich bezahlt haben
        </h1>
        <p className="text-ink-mid text-[15px] leading-relaxed">
          Gebrauchte freistehende Häuser kosteten in Nordrhein-Westfalen {JAHR} im Durchschnitt{' '}
          <strong className="text-ink">{zahl(haus[1])}&nbsp;€ je m² Wohnfläche</strong>, gebrauchte Eigentumswohnungen{' '}
          <strong className="text-ink">{zahl(wohnung[1])}&nbsp;€</strong>. Die Spanne ist groß: In {TEUER.n} zahlten
          Hauskäufer {zahl(gesamt(TEUER.w, 'f')![1])}&nbsp;€ je m², im {GUENSTIG.n} nur {zahl(gesamt(GUENSTIG.w, 'f')![1])}&nbsp;€.
          Grundlage sind rund {rund(VERKAEUFE, 1000)} beurkundete Verkäufe, keine Angebotspreise.
        </p>
      </header>

      <div ref={oben} className="scroll-mt-20">
        <Rahmen
          titel="Preise in Ihrem Ort nachschlagen"
          einleitung="Alle 396 Städte und Gemeinden, kostenlos und ohne Anmeldung."
          frage="Der Durchschnitt sagt nichts über Zustand, Lage und Unterlagen. Diese Punkte prüfen Sie als Nächstes:"
          werte={{ art: art === 'w' ? 'wohnung' : 'haus', preis, flaeche }}
        >
          <Ortssuche
            label="Stadt oder Gemeinde"
            platzhalter="zum Beispiel Ratingen"
            suche={sucheOrt}
            schluessel={(o) => o.i}
            name={(o) => o.n}
            onWahl={waehle}
            leer="Diesen Ort gibt es in der Liste nicht. Ortsteile finden Sie unter dem Namen der Stadt oder Gemeinde."
          />
          <Preisliste ort={ort} />
          <Vergleich ort={ort} art={art} setArt={mitZaehlung(setArt)} preis={preis} setPreis={mitZaehlung(setPreis)} flaeche={flaeche} setFlaeche={mitZaehlung(setFlaeche)} />
        </Rahmen>
      </div>

      <h2 id="karte" className={H2}>Karte: So unterschiedlich sind die Preise</h2>
      <p className={P}>
        Je dunkler die Fläche, desto höher der Preis. Tippen Sie auf einen Ort, um seine Werte zu sehen.
        Am teuersten ist es am Rhein zwischen Bonn und Düsseldorf und in Münster. Am günstigsten sind das Sauerland,
        das Siegerland und der Osten des Landes.
      </p>
      <div className="bg-white border border-ink/15 rounded-xl p-4 sm:p-5 shadow-sm">
        <Auswahl
          titel="Karte zeigt"
          wert={karteArt}
          moeglich={[{ id: 'f', label: 'Freistehende Häuser' }, { id: 'w', label: 'Eigentumswohnungen' }]}
          onChange={setKarteArt}
        />
        <div className="mt-4 -mx-2 sm:mx-0">
          <Preiskarte
            karte={karte}
            stufen={stufen}
            legende={LEGENDE}
            titel="Euro je m² Wohnfläche, gebraucht"
            beschreibung={`Karte von Nordrhein-Westfalen: Preis je Quadratmeter für ${karteArt === 'f' ? 'freistehende Häuser' : 'gebrauchte Wohnungen'} in 396 Städten und Gemeinden. Alle Werte stehen auch in den Tabellen auf dieser Seite.`}
            staedte={STAEDTE}
            gewaehlt={wahl === null ? [] : [wahl]}
            onWahl={(i) => waehle(ORTE[i])}
            tipp={tipp}
          />
        </div>
        <p role="status" className="text-sm text-ink-mid leading-relaxed mt-3 min-h-[2.75rem]">
          {ort ? (
            <>
              <strong className="text-ink">{ort.n}</strong>:{' '}
              {aufKarte ? `${jeQm(aufKarte.qm)}, ${aufKarte.kreisweit ? `Durchschnitt im ${KREISE[ort.k].n}` : verkaeufe(aufKarte.n)}` : 'kein Wert'}.{' '}
              <button type="button" onClick={() => oben.current?.scrollIntoView({ behavior: 'smooth' })} className={LINK}>Alle Werte und Vergleich ansehen</button>
            </>
          ) : 'Noch kein Ort ausgewählt.'}
        </p>
      </div>
      <p className="text-[12px] text-ink-light leading-relaxed mt-2">
        Orte ohne eigenen Wert zeigen den Durchschnitt ihres Kreises. Das betrifft {ORTE.filter((o) => preisFuer(o, karteArt)?.kreisweit).length} von 396 Orten.
      </p>

      <h2 id="kreise" className={H2}>Kreise und große Städte im Vergleich</h2>
      <Kreistabelle />

      <h2 className={H2}>Wo Häuser am meisten und am wenigsten kosten</h2>
      <p className={P}>
        Freistehende Ein- und Zweifamilienhäuser, gebraucht. Verglichen sind nur die {RANGLISTE.length} Orte
        mit mindestens 15 Verkäufen im Jahr {JAHR}.
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        <Rang titel="Die teuersten Orte" orte={RANGLISTE.slice(0, 10)} />
        <Rang titel="Die günstigsten Orte" orte={RANGLISTE.slice(-10).reverse()} />
      </div>

      <h2 className={H2}>So stark zählt das Baujahr</h2>
      <p className={P}>
        Ein freistehendes Haus aus den Jahren 2010 bis 2018 kostete im Schnitt{' '}
        {zahl(JE_BAUJAHR.f[0])}&nbsp;€ je m², eines aus der Zeit vor 1920 nur{' '}
        {zahl(JE_BAUJAHR.f[5])}&nbsp;€. Vergleichen Sie ein Angebot deshalb immer mit Häusern
        aus derselben Zeit.
      </p>
      <div className="bg-white border border-ink/15 rounded-xl p-4 sm:p-5 shadow-sm">
        <table className="w-full table-fixed text-[13px]">
          <caption className="text-left text-[12px] text-ink-light mb-2">Euro je m² Wohnfläche in ganz NRW, Verkäufe {JAHR}</caption>
          <thead>
            <tr className="text-[11px] text-ink-light text-left border-b border-ink/10">
              <th className="font-medium py-1.5 pr-2 w-[6.25rem] sm:w-32">Baujahr</th>
              <th className="font-medium py-1.5 pr-2 sm:pr-5">Haus, freistehend</th>
              <th className="font-medium py-1.5 pr-2 sm:pr-5">Wohnung</th>
            </tr>
          </thead>
          <tbody>
            {BAUJAHRE.map((b, i) => (
              <tr key={b} className="border-b border-ink/5">
                <td className="py-2 pr-1 text-ink whitespace-nowrap">{b}</td>
                <td className="py-2 pr-2 sm:pr-5"><Balken wert={JE_BAUJAHR.f[i]} /></td>
                <td className="py-2 pr-2 sm:pr-5"><Balken wert={JE_BAUJAHR.w[i]} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-[12px] text-ink-light leading-relaxed mt-3">
          Wohnungen ohne Düsseldorf und Dortmund, weil die Baujahre dort anders oder gar nicht erfasst sind.
        </p>
      </div>

      <h2 className={H2}>So nutzen Sie die Zahlen bei einem Angebot</h2>
      <ol className="list-decimal pl-5 space-y-2 text-sm text-ink-mid leading-relaxed">
        <li><strong className="text-ink">Preis je m² ausrechnen.</strong> Teilen Sie den Kaufpreis durch die Wohnfläche. Einbauküche und Möbel ziehen Sie vorher ab.</li>
        <li><strong className="text-ink">Richtig vergleichen.</strong> Nehmen Sie den Wert für Ihren Ort, die passende Hausart und das passende Baujahr.</li>
        <li><strong className="text-ink">Den Unterschied erklären.</strong> Ein neues Dach kostet oft 15.000 bis 30.000&nbsp;€, eine neue Heizung je nach System 8.000 bis 40.000&nbsp;€. Ist beides schon gemacht, darf das Haus mehr kosten. Steht es noch an, ist das ein Argument für einen niedrigeren Preis.</li>
        <li><strong className="text-ink">Die genaue Adresse prüfen.</strong> Innerhalb einer Stadt schwanken die Preise stark. Der kostenlose Preisrechner des Landes rechnet mit Lage und Ausstattung. Wie er funktioniert, steht im Ratgeber <a href="/blog/kostenlose-immobilienbewertung-serioes" className={LINK}>Kostenlose Immobilienbewertung</a>.</li>
      </ol>
      <p className={`${P} mt-3`}>
        Wie Sie aus dem Vergleich ein Gebot machen, lesen Sie unter{' '}
        <a href="/blog/kaufpreis-verhandeln-immobilie" className={LINK}>Kaufpreis verhandeln</a>. Den reinen Wert des
        Grundstücks finden Sie über die <a href="/bodenrichtwerte" className={LINK}>Bodenrichtwerte</a>.
      </p>

      <h2 className={H2}>Woher die Zahlen kommen und wo ihre Grenzen liegen</h2>
      <p className={P}>
        Notare müssen jeden Kaufvertrag über eine Immobilie an den örtlichen Gutachterausschuss schicken. So steht es in{' '}
        <a href="https://www.gesetze-im-internet.de/bbaug/__195.html" target="_blank" rel="noopener noreferrer" className={LINK}>§ 195 BauGB</a>.
        Die Ausschüsse werten die Verträge aus, das Land veröffentlicht die Ergebnisse. Darauf beruht diese Seite.
      </p>
      <ul className="list-disc pl-5 space-y-2 text-sm text-ink-mid leading-relaxed">
        <li>Es sind Durchschnittswerte. Ein saniertes Haus kostet mehr, eines mit alter Heizung und feuchtem Keller weniger.</li>
        <li>Der Preis je m² enthält immer das Grundstück.</li>
        <li>Freistehende Häuser zählen hier nur mit 350 bis 800&nbsp;m² Grundstück. Größere Grundstücke weist die Statistik nicht aus.</li>
        <li>Unter zehn Verkäufen kann ein einzelnes Haus den Durchschnitt stark verschieben. Unter drei Verkäufen gibt es keinen Wert.</li>
        <li>Die Verkäufe stammen aus {JAHR}. Die Zahlen für {JAHR + 1} erscheinen erst im Laufe des Jahres {JAHR + 2}.</li>
        <li>
          Offensichtliche Eingabefehler haben wir berichtigt oder weggelassen. Im Rhein-Erft-Kreis und in Paderborn haben
          wir den Preis je m² aus Kaufpreis und Wohnfläche neu berechnet, weil er in der Landesdatei stark gerundet oder
          ohne Boden angegeben ist.
        </li>
      </ul>

      <h2 id="orte" className={H2}>Alle Städte und Gemeinden nach Kreis</h2>
      <p className={P}>
        Euro je m² Wohnfläche, in Klammern die Zahl der Verkäufe {JAHR}. Ein Strich bedeutet weniger als drei Verkäufe oder keine Angabe.
        Kreisfreie Städte stehen in der <a href="#kreise" className={LINK}>Tabelle oben</a>.
      </p>
      <AlleOrte />

      <h2 className={H2}>Karte und Tabelle verwenden</h2>
      <p className={P}>
        Sie schreiben über den Immobilienmarkt in NRW? Karte und Tabelle dürfen Sie kostenlos verwenden. Als Quelle nennen
        Sie bitte „Gutachterausschüsse NRW, Auswertung: ImmoPrüf“ und verlinken diese Seite.
      </p>
      <ul className="list-disc pl-5 space-y-1 text-sm">
        <li><a href={BILD} className={LINK}>Karte als Bild (PNG)</a></li>
        <li><a href={CSV} className={LINK}>Alle Werte als Tabelle (CSV)</a></li>
      </ul>

      <FaqSection stand={STAND_PREISE} quellen={QUELLEN_NRW} title="Häufige Fragen zu Immobilienpreisen in NRW" items={FAQS} />

      <div className="mt-8 bg-green text-cream rounded-xl p-6 text-center">
        <h2 className="font-display text-xl font-medium mb-2">Ein Angebot in NRW im Blick?</h2>
        <p className="text-cream/80 text-sm mb-4">
          ImmoPrüf prüft das Exposé: Preis, fehlende Angaben, Sanierungskosten und Finanzierung. Ab {PREIS.einzel}, meist in rund 30&nbsp;Minuten.
        </p>
        <a
          href="/expose-pruefen-lassen"
          onClick={() => track('artikel_zur_analyse')}
          className="inline-block bg-cream text-green font-medium text-sm px-6 py-2.5 rounded-lg hover:bg-cream/90 transition-colors"
        >
          Exposé prüfen lassen
        </a>
      </div>
    </div>
  )
}
