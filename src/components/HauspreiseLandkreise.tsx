import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import karte from '../lib/landkreise-karte.json'
import {
  ARTEN, FLAECHEN, JAHR, LAENDER, REGIONEN,
  kennungVon, legende, regionMitKennung, spanne, stufen, sucheRegion, voll, type Art, type Region,
} from '../lib/landkreise'
import { jeQm, zahl } from '../lib/orte'
import { PREIS } from '../lib/preise'
import { STAND_PREISE } from '../lib/quellen'
import { track } from '../lib/track'
import { useSEO, faqSchema, breadcrumbSchema } from '../lib/useSEO'
import { mitZaehlung } from './blog/artikelCheckHilfen'
import { Auswahl, Hinweis, Rahmen } from './blog/artikelCheckTeile'
import { FaqSection, Row, type FaqItem } from './calcUi'
import Ortssuche from './Ortssuche'
import Preiskarte, { Kartentipp } from './Preiskarte'
import Preisvergleich from './Preisvergleich'

const SEITE = 'https://immopruef.de/hauspreise-landkreise'
const BBSR = 'https://www.bbsr.bund.de/BBSR/DE/presse/presseinformationen/2026/immobilienmarktanalyse-gutachterausschuesse.html'
const AKOGA = 'https://redaktion-akoga.niedersachsen.de/startseite/download/daten_der_immobilienmarktberichte/download-daten-des-immobilienmarktberichtes-201850.html'
/** Bundesweit 2025, laut BBSR und AK OGA */
const BUND: Record<Art, number> = { h: 2420, r: 2470 }
const EINZELWERTE: [string, number][] = [
  ['München', 8650], ['Frankfurt am Main', 5240], ['Stuttgart', 5210], ['Hamburg', 4780],
  ['Salzlandkreis (Sachsen-Anhalt)', 880], ['Landkreis Mansfeld-Südharz (Sachsen-Anhalt)', 700], ['Kyffhäuserkreis (Thüringen)', 570],
]

const LINK = 'text-green hover:text-green-mid underline underline-offset-2'
const H2 = 'font-display text-2xl font-semibold text-ink mt-10 mb-3 scroll-mt-20'
const P = 'text-sm text-ink-mid leading-relaxed mb-3'
const Extern = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>{children}</a>
)

const STAEDTE = ['Berlin', 'Hamburg', 'München', 'Köln', 'Frankfurt am Main', 'Stuttgart', 'Leipzig', 'Dresden', 'Hannover', 'Bremen', 'Nürnberg', 'Rostock', 'Kassel', 'Erfurt', 'Freiburg im Breisgau']
  .map((n) => {
    const r = REGIONEN.find((x) => x.n === n && x.t === 'Stadt')!
    return { i: r.f[0], name: n.replace(' am Main', '').replace(' im Breisgau', ''), klein: ['Bremen', 'Kassel', 'Erfurt', 'Rostock', 'Leipzig'].includes(n) }
  })

/** Wo es im jeweiligen Land genauere amtliche Werte gibt */
const GENAUER: Record<string, ReactNode> = {
  'Nordrhein-Westfalen': <>Genaue Durchschnittspreise für jede Stadt und Gemeinde in NRW finden Sie unter <a href="/immobilienpreise-nrw" className={LINK}>Immobilienpreise in NRW</a>.</>,
  Hessen: <>Für Häuser ab Baujahr 1950 bietet das Land einen <Extern href="https://hvbg.hessen.de/immobilienwertermittlung/immobilien-preis-kalkulator">kostenlosen Preisrechner</Extern>.</>,
  Berlin: <>Einen Wert für eine bestimmte Lage liefert die amtliche <Extern href="https://www.berlin.de/gutachterausschuss/marktinformationen/immobilienpreis-info/">Immobilienpreis-Info</Extern>.</>,
  Brandenburg: <>Mit amtlichen Vergleichsfaktoren können Sie den Preis selbst ausrechnen. Ein Beispiel steht unter <a href="/blog/kostenlose-immobilienbewertung-serioes" className={LINK}>Kostenlose Immobilienbewertung</a>.</>,
  Niedersachsen: <>Einen Wert für ein bestimmtes Haus liefert der <Extern href="https://immobilienmarkt.niedersachsen.de/immobilienpreiskalkulator">amtliche Preisrechner</Extern> für 20&nbsp;€ je Abfrage.</>,
  Hamburg: <>Einen Wert für ein bestimmtes Haus gibt es beim Gutachterausschuss für 30,94&nbsp;€. Mehr dazu unter <a href="/blog/kostenlose-immobilienbewertung-serioes" className={LINK}>Kostenlose Immobilienbewertung</a>.</>,
}
const SONST = <>Genauere Zahlen stehen im Marktbericht des örtlichen Gutachterausschusses. Den Wert des Grundstücks finden Sie kostenlos über die <a href="/bodenrichtwerte" className={LINK}>Bodenrichtwerte</a>.</>

function Preisliste({ region }: { region: Region | null }) {
  const land = region && LAENDER[region.l]
  return (
    <div className="mt-5">
      <h3 className="font-display text-lg font-semibold text-ink">
        {region ? voll(region) : 'Deutschland insgesamt'}
        {region && land !== region.n && <span className="font-body text-sm font-normal text-ink-light"> · {land}</span>}
      </h3>
      <p className="text-[12px] text-ink-light mb-1">
        {region ? `Durchschnitt je m² Wohnfläche, Verkäufe ${JAHR}` : 'Mittlerer Preis je m² Wohnfläche, Verkäufe 2025'}
      </p>
      {ARTEN.map((a) => (
        <Row key={a.id} label={a.name} value={region ? spanne(region[a.id], a.id)?.text ?? 'kein Wert' : jeQm(BUND[a.id])} />
      ))}
      {region && region.h[0] < 0 && <Hinweis>Für diese Region widersprechen sich die amtliche Datei und der gedruckte Bericht. Deshalb zeigen wir hier keinen Wert.</Hinweis>}
      {region && region.f.length > 1 && <Hinweis>Der Bericht teilt den Kreis in {region.f.length} Gebiete mit eigenen Preisen. Welches wo liegt, sehen Sie auf der <a href="#karte" className={LINK}>Karte</a>.</Hinweis>}
      {region && ['Baden-Württemberg', 'Sachsen'].includes(land!) && <Hinweis>In {land} fehlen dem Bericht viele Meldungen. Ein Teil der Werte ist deshalb geschätzt.</Hinweis>}
      {region && <Hinweis>{GENAUER[land!] ?? SONST}</Hinweis>}
    </div>
  )
}

function Landtabelle({ land }: { land: number }) {
  const liste = REGIONEN.filter((r) => r.l === land)
  const zelle = (r: Region, art: Art) => spanne(r[art], art)?.text.replace(/\u00a0€\/m²/, '') ?? '–'
  return (
    <details className="bg-white border border-ink/15 rounded-lg px-4 py-3">
      <summary className="cursor-pointer text-sm font-medium text-ink">
        {LAENDER[land]} <span className="text-ink-light font-normal">({liste.length} {liste.length === 1 ? 'Region' : 'Regionen'})</span>
      </summary>
      {LAENDER[land] === 'Nordrhein-Westfalen' && (
        <p className="text-[13px] text-ink-mid mt-2">Genaue Werte für alle 396 Städte und Gemeinden stehen unter <a href="/immobilienpreise-nrw" className={LINK}>Immobilienpreise in NRW</a>.</p>
      )}
      <table className="w-full text-[13px] tabular-nums mt-3">
        <thead>
          <tr className="text-[11px] text-ink-light text-left border-b border-ink/10">
            <th className="font-medium py-1.5 pr-2">Region</th>
            <th className="font-medium py-1.5 px-1 text-right">Haus, frei&shy;stehend</th>
            <th className="font-medium py-1.5 pl-1 text-right">Reihen&shy;haus, Doppel&shy;haus&shy;hälfte</th>
          </tr>
        </thead>
        <tbody>
          {liste.map((r) => (
            <tr key={kennungVon(r)} className="border-b border-ink/5 align-top">
              <td className="py-1.5 pr-2 text-ink">
                {r.n}
                {(r.t || r.teil) && <span className="block text-[11px] text-ink-light leading-snug">{[r.t, r.teil].filter(Boolean).join(', ')}</span>}
              </td>
              <td className="py-1.5 px-1 text-right text-ink-mid">{zelle(r, 'h')}</td>
              <td className="py-1.5 pl-1 text-right text-ink-mid">{zelle(r, 'r')}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

const FAQS: FaqItem[] = [
  {
    question: 'Was kostet ein Haus in Deutschland im Durchschnitt?',
    answer: `Gebrauchte freistehende Ein- und Zweifamilienhäuser kosteten 2025 im mittleren Preissegment ${zahl(BUND.h)} € je m² Wohnfläche. Ein Haus mit 140 m² kommt damit auf rund 339.000 €. Reihenhäuser und Doppelhaushälften lagen bei ${zahl(BUND.r)} € je m².`,
  },
  {
    question: 'Wo sind Häuser in Deutschland am teuersten?',
    answer: 'Am meisten zahlen Hauskäufer in München und im Süden Bayerns. In München kostete ein Haus 2025 im Durchschnitt 8.650 € je m² Wohnfläche, in Frankfurt am Main 5.240 €, in Stuttgart 5.210 € und in Hamburg 4.780 €. Allein in Bayern lagen elf Städte und Landkreise über dem Hamburger Preis. Im Jahr davor stand laut Immobilienmarktbericht der Landkreis Miesbach mit 9.450 € noch vor der Stadt München.',
  },
  {
    question: 'In welchem Landkreis sind Häuser am günstigsten?',
    answer: 'Besonders wenig kosteten Häuser 2025 im Kyffhäuserkreis in Thüringen mit 570 € je m² Wohnfläche. Im Landkreis Mansfeld-Südharz waren es 700 €, im Salzlandkreis 880 €. Prüfen Sie bei so niedrigen Preisen besonders genau, was saniert werden muss.',
  },
  {
    question: 'Steigen die Hauspreise wieder?',
    answer: 'Ja, aber ungleich. Reihenhäuser und Doppelhaushälften wurden 2025 rund 4 Prozent teurer, freistehende Häuser weniger als 1 Prozent. Insgesamt wurden 8 Prozent mehr Kaufverträge über Immobilien geschlossen als im Jahr davor.',
  },
  {
    question: 'Warum steht hier eine Spanne und kein genauer Preis?',
    answer: 'Der amtliche Bericht nennt je Landkreis nur eine Preisklasse. Genaue Durchschnittswerte veröffentlichen die örtlichen Gutachterausschüsse in ihren Marktberichten. Für Nordrhein-Westfalen zeigen wir sie auf einer eigenen Seite, für jede Stadt und Gemeinde.',
  },
]

const QUELLEN = [
  { label: `AK OGA, Immobilienmarktbericht Deutschland 2025, Marktdaten ${JAHR} (eigene Darstellung)`, url: AKOGA },
  { label: 'BBSR und AK OGA: Immobilienmarkt 2025, Mitteilung vom 24. Juni 2026', url: BBSR },
  { label: '§ 195 BauGB (Kaufpreissammlung)', url: 'https://www.gesetze-im-internet.de/bbaug/__195.html' },
]

const JSON_LD = [
  faqSchema(FAQS),
  breadcrumbSchema([
    { name: 'Startseite', url: 'https://immopruef.de/' },
    { name: 'Hauspreise nach Landkreis', url: SEITE },
  ]),
]

export default function HauspreiseLandkreise() {
  const [wahl, setWahl] = useState<number | null>(() => regionMitKennung(window.location.hash.slice(1)))
  const [karteArt, setKarteArt] = useState<Art>('h')
  const [art, setArt] = useState<Art>('h')
  const [preis, setPreis] = useState(400_000)
  const [flaeche, setFlaeche] = useState(140)
  const oben = useRef<HTMLDivElement>(null)
  const region = wahl === null ? null : REGIONEN[wahl]

  const waehle = (r: Region) => {
    track('artikel_rechner')
    setWahl(REGIONEN.indexOf(r))
    window.history.replaceState(window.history.state, '', `#${kennungVon(r)}`)
  }
  const karteStufen = useMemo(() => stufen(karteArt), [karteArt])
  const tipp = useCallback((i: number) => {
    const [nr, h, r] = FLAECHEN[i], reg = REGIONEN[nr], k = karteArt === 'h' ? h : r
    return <Kartentipp name={voll(reg)} gebiet={LAENDER[reg.l] === reg.n ? undefined : LAENDER[reg.l]} wert={spanne([k, k], karteArt)?.text ?? 'kein Wert'} />
  }, [karteArt])

  useSEO({
    title: 'Hauspreise nach Landkreis: Karte mit echten Kaufpreisen',
    description: 'Was Käufer für Häuser wirklich zahlten: Preise je m² für alle Landkreise und Städte in Deutschland, mit Karte und Vergleich für Ihr Angebot.',
    canonical: SEITE,
    image: '/daten/hauspreise-landkreise-teilen.png',
    type: 'website',
    publishedTime: '2026-12-21',
    author: true,
    jsonLd: JSON_LD,
  })

  return (
    <div className="max-w-[680px] mx-auto">
      <header className="mb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-ink leading-tight mb-3">
          Hauspreise nach Landkreis: Was Käufer wirklich bezahlt haben
        </h1>
        <p className="text-ink-mid text-[15px] leading-relaxed">
          Gebrauchte freistehende Häuser kosteten in Deutschland 2025 im mittleren Preissegment{' '}
          <strong className="text-ink">{zahl(BUND.h)}&nbsp;€ je m² Wohnfläche</strong>, Reihenhäuser und Doppelhaushälften{' '}
          <strong className="text-ink">{zahl(BUND.r)}&nbsp;€</strong>. Die Unterschiede sind riesig: In München zahlten Käufer im
          Durchschnitt 8.650&nbsp;€ je m², im Kyffhäuserkreis in Thüringen 570&nbsp;€. Hier sehen Sie, wo Ihr Landkreis
          steht. Grundlage sind beurkundete Kaufverträge, keine Angebotspreise.
        </p>
      </header>

      <div ref={oben} className="scroll-mt-20">
        <Rahmen
          titel="Hauspreise in Ihrem Landkreis nachschlagen"
          einleitung="Alle Landkreise und kreisfreien Städte, kostenlos und ohne Anmeldung."
          frage="Der Durchschnitt sagt nichts über Zustand, Lage und Unterlagen. Diese Punkte prüfen Sie als Nächstes:"
          werte={{ art: 'haus', preis, flaeche }}
        >
          <Ortssuche
            label="Landkreis oder Stadt"
            platzhalter="zum Beispiel Rosenheim"
            suche={sucheRegion}
            schluessel={kennungVon}
            name={voll}
            onWahl={waehle}
            leer="Dazu gibt es keinen Eintrag. Suchen Sie nach dem Landkreis, zu dem der Ort gehört."
          />
          <Preisliste region={region} />
          <div className="mt-6 pt-5 border-t border-ink/10">
            <h3 className="font-display text-lg font-semibold text-ink mb-3">Angebot vergleichen</h3>
            <Preisvergleich region={region} art={art} setArt={mitZaehlung(setArt)} preis={preis} setPreis={mitZaehlung(setPreis)} flaeche={flaeche} setFlaeche={mitZaehlung(setFlaeche)} />
          </div>
        </Rahmen>
      </div>

      <h2 id="karte" className={H2}>Karte: Hauspreise in ganz Deutschland</h2>
      <p className={P}>
        Je dunkler die Fläche, desto höher der Preis. Am teuersten ist der Süden Bayerns, dazu kommen die großen Städte
        und ihr Umland. Am wenigsten kosten Häuser in weiten Teilen von Sachsen-Anhalt, Thüringen und
        Sachsen. Tippen Sie auf eine Region, um ihre Werte zu sehen.
      </p>
      <div className="bg-white border border-ink/15 rounded-xl p-4 sm:p-5 shadow-sm">
        <Auswahl
          titel="Karte zeigt"
          wert={karteArt}
          moeglich={[{ id: 'h', label: 'Freistehende Häuser' }, { id: 'r', label: 'Reihenhäuser und Doppelhaushälften' }]}
          onChange={setKarteArt}
        />
        <div className="mt-4 -mx-2 sm:mx-0">
          <Preiskarte
            karte={karte}
            stufen={karteStufen}
            legende={legende(karteArt)}
            titel={`Euro je m² Wohnfläche, gebraucht, Verkäufe ${JAHR}`}
            beschreibung="Karte von Deutschland: Preis je Quadratmeter für gebrauchte Häuser in allen Landkreisen und kreisfreien Städten. Alle Werte stehen auch in den Tabellen auf dieser Seite."
            staedte={STAEDTE}
            gewaehlt={region?.f ?? []}
            onWahl={(i) => waehle(REGIONEN[FLAECHEN[i][0]])}
            tipp={tipp}
          />
        </div>
        <p role="status" className="text-sm text-ink-mid leading-relaxed mt-3 min-h-[2.75rem]">
          {region ? (
            <>
              <strong className="text-ink">{voll(region)}</strong>: {spanne(region[karteArt], karteArt)?.text ?? 'kein Wert'}.{' '}
              <button type="button" onClick={() => oben.current?.scrollIntoView({ behavior: 'smooth' })} className={LINK}>Alle Werte und Vergleich ansehen</button>
            </>
          ) : 'Noch keine Region ausgewählt.'}
        </p>
      </div>
      <p className="text-[12px] text-ink-light leading-relaxed mt-2">
        Quelle: AK OGA, Immobilienmarktbericht Deutschland 2025, Marktdaten (CSV), eigene Darstellung. Umrisse: © GeoBasis-DE/BKG.
      </p>

      <h2 className={H2}>Teuerste und günstigste Beispiele 2025</h2>
      <p className={P}>
        Für einige Städte und Kreise nennt der <Extern href={BBSR}>Bericht der Gutachterausschüsse für 2025</Extern> genaue
        Durchschnittspreise für Ein- und Zweifamilienhäuser.
      </p>
      <div className="bg-white border border-ink/15 rounded-xl p-4 sm:p-5 shadow-sm">
        <table className="w-full text-sm tabular-nums">
          <thead>
            <tr className="text-[11px] text-ink-light text-left border-b border-ink/10">
              <th className="font-medium py-1.5 pr-2">Stadt oder Kreis</th>
              <th className="font-medium py-1.5 px-2 text-right">Preis je m²</th>
              <th className="font-medium py-1.5 pl-2 text-right">Haus mit 140 m²</th>
            </tr>
          </thead>
          <tbody>
            {EINZELWERTE.map(([ort, wert]) => (
              <tr key={ort} className="border-b border-ink/5">
                <td className="py-2 pr-2 text-ink">{ort}</td>
                <td className="py-2 px-2 text-right text-ink-mid whitespace-nowrap">{zahl(wert)}&nbsp;€</td>
                <td className="py-2 pl-2 text-right text-ink-mid whitespace-nowrap">{zahl(wert * 140)}&nbsp;€</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="tabellen" className={H2}>Hauspreise aller Landkreise nach Bundesland</h2>
      <p className={P}>Euro je m² Wohnfläche, gebrauchte Häuser, Durchschnitt der Verkäufe {JAHR}. Tippen Sie auf ein Bundesland.</p>
      <div className="space-y-2">
        {LAENDER.map((l, i) => <Landtabelle key={l} land={i} />)}
      </div>

      <h2 className={H2}>Woher die Zahlen kommen und wo ihre Grenzen liegen</h2>
      <p className={P}>
        Jeder Kaufvertrag über eine Immobilie geht an den örtlichen Gutachterausschuss, so verlangt es{' '}
        <Extern href="https://www.gesetze-im-internet.de/bbaug/__195.html">§ 195 BauGB</Extern>. Der Arbeitskreis der Oberen
        Gutachterausschüsse (AK OGA) fasst die Ergebnisse alle zwei Jahre im Immobilienmarktbericht Deutschland zusammen
        und stellt die <Extern href={AKOGA}>Daten je Region</Extern> bereit. Darauf beruht diese Seite.
      </p>
      <ul className="list-disc pl-5 space-y-2 text-sm text-ink-mid leading-relaxed">
        <li>Der Bericht nennt je Region eine Preisklasse. Sie gibt an, wo der Durchschnitt liegt. Einzelne Häuser kosten deutlich mehr oder weniger. Für ein Wertgutachten eignen sich die Zahlen nicht, darauf weist der Bericht selbst hin.</li>
        <li>Gerechnet wird Kaufpreis geteilt durch Wohnfläche. Das Grundstück steckt also mit im Preis.</li>
        <li>Nicht jeder Ausschuss meldet Preise. Fehlende Werte schätzt der Bericht mit statistischen Verfahren. In Baden-Württemberg lagen {JAHR} nur für 17&nbsp;% der Fläche gemeldete Hauspreise vor, in Sachsen für 41&nbsp;%.</li>
        <li>Die Preisklassen je Region gelten für {JAHR}. Bundesweit stiegen die Preise 2025 um weniger als 1&nbsp;% bei freistehenden Häusern und um rund 4&nbsp;% bei Reihenhäusern und Doppelhaushälften.</li>
        <li>Gebrauchte Wohnungen fehlen hier. In der Datei weichen diese Werte vom gedruckten Bericht ab.</li>
      </ul>

      <h2 className={H2}>Vom Landkreis zum Preis für ein bestimmtes Haus</h2>
      <ol className="list-decimal pl-5 space-y-2 text-sm text-ink-mid leading-relaxed">
        <li><strong className="text-ink">Preis je m² ausrechnen.</strong> Teilen Sie den Kaufpreis durch die Wohnfläche und vergleichen Sie ihn mit Ihrer Region.</li>
        <li><strong className="text-ink">Genauer nachsehen.</strong> In Hessen, NRW und einigen anderen Ländern gibt es amtliche Preisrechner für einzelne Adressen. Alle stehen unter <a href="/blog/kostenlose-immobilienbewertung-serioes" className={LINK}>Kostenlose Immobilienbewertung</a>.</li>
        <li><strong className="text-ink">Zustand einrechnen.</strong> Stehen Dach, Heizung oder Fenster an, zählt das zum Preis dazu. Übliche Beträge finden Sie in der <a href="/blog/sanierungskosten-tabelle-2026" className={LINK}>Tabelle der Sanierungskosten</a>.</li>
        <li><strong className="text-ink">Verhandeln.</strong> Mit Vergleichspreis und Sanierungskosten haben Sie zwei Argumente, die sich belegen lassen. Wie Sie vorgehen, steht unter <a href="/blog/kaufpreis-verhandeln-immobilie" className={LINK}>Kaufpreis verhandeln</a>.</li>
      </ol>

      <FaqSection stand={STAND_PREISE} quellen={QUELLEN} title="Häufige Fragen zu Hauspreisen" items={FAQS} />

      <div className="mt-8 bg-green text-cream rounded-xl p-6 text-center">
        <h2 className="font-display text-xl font-medium mb-2">Ein bestimmtes Haus im Blick?</h2>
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
