// Preis-Check im Artikel „Ist das Haus überteuert?“
import { useState } from 'react'
import { JAHR, LAENDER, kennungVon, sucheRegion, voll, type Art, type Region } from '../../lib/landkreise'
import Ortssuche from '../Ortssuche'
import Preisvergleich from '../Preisvergleich'
import { mitZaehlung } from './artikelCheckHilfen'
import { Hinweis, Rahmen } from './artikelCheckTeile'

const LINK = 'text-green underline underline-offset-2 hover:text-green-mid'

export default function ArtikelCheckPreis() {
  const [region, setRegion] = useState<Region | null>(null)
  const [art, setArt] = useState<Art>('h')
  const [preis, setPreis] = useState(420_000)
  const [flaeche, setFlaeche] = useState(140)
  const inNrw = region && LAENDER[region.l] === 'Nordrhein-Westfalen'

  return (
    <Rahmen
      titel="Preis-Check: Ist das Haus zu teuer?"
      einleitung="Suchen Sie Ihren Landkreis und tragen Sie Preis und Wohnfläche ein. Sie sehen dann, was Käufer dort bezahlt haben."
      frage="Was kostet der Kauf insgesamt? Der kostenlose Check zeigt Nebenkosten, Monatsrate und welche Angaben im Exposé fehlen."
      werte={{ art: 'haus', preis, flaeche }}
    >
      <Ortssuche
        label="Landkreis oder Stadt"
        platzhalter="zum Beispiel Rosenheim"
        suche={sucheRegion}
        schluessel={kennungVon}
        name={voll}
        onWahl={mitZaehlung(setRegion)}
        leer="Dazu gibt es keinen Eintrag. Suchen Sie nach dem Landkreis, zu dem der Ort gehört."
      />
      {region && <p className="text-sm text-ink mt-3">Verglichen wird mit: <strong>{voll(region)}</strong></p>}
      <div className="mt-5">
        <Preisvergleich region={region} art={art} setArt={mitZaehlung(setArt)} preis={preis} setPreis={mitZaehlung(setPreis)} flaeche={flaeche} setFlaeche={mitZaehlung(setFlaeche)} />
      </div>
      <Hinweis>
        Der Durchschnitt gilt für alle Baujahre zusammen. Für ein altes, unsaniertes Haus ist der übliche Preis niedriger.{' '}
        {inNrw
          ? <>Für jeden Ort in NRW gibt es die <a href="/immobilienpreise-nrw" className={LINK}>Preise auch nach Baujahr</a>.</>
          : <>Karte und alle Werte: <a href={`/hauspreise-landkreise${region ? `#${kennungVon(region)}` : ''}`} className={LINK}>Hauspreise nach Landkreis</a>.</>}
      </Hinweis>
      <Hinweis>
        Quelle:{' '}
        <a href="https://redaktion-akoga.niedersachsen.de/startseite/download/daten_der_immobilienmarktberichte/download-daten-des-immobilienmarktberichtes-201850.html" target="_blank" rel="noopener noreferrer" className={LINK}>AK OGA, Immobilienmarktbericht Deutschland 2025</a>,
        Verkäufe {JAHR}.
      </Hinweis>
    </Rahmen>
  )
}
