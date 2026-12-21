// Ländervergleich im Artikel zur Grunderwerbsteuer: Steuer und Nebenkosten für den eigenen Kaufpreis
import { useId, useState } from 'react'
import { eur, pct } from '../../lib/kaufnebenkosten'
import { GRUNDBUCH_SATZ, GUENSTIGSTER, MAKLER_DEFAULT, NOTAR_SATZ, REGIO, TEUERSTER, nkQuote } from '../../lib/regional'
import { Field, Row } from '../calcUi'
import { mitZaehlung } from './artikelCheckHilfen'
import { Ergebnis, Hinweis, Rahmen } from './artikelCheckTeile'

const NOTAR_GRUNDBUCH = NOTAR_SATZ + GRUNDBUCH_SATZ
const tagMonatJahr = (iso: string) => iso.split('-').map(Number).reverse().join('.')
/** § 11 Abs. 2 GrEStG: auf volle Euro abrunden */
const steuer = (preis: number, satz: number) => Math.floor((preis * satz) / 100)
const anteil = (preis: number, satz: number) => (preis * satz) / 100

/** Alte Adressen wie /kaufnebenkosten-niedersachsen leiten auf #niedersachsen weiter */
const landAusAdresse = () => REGIO.find((r) => r.slug === window.location.hash.slice(1))?.land ?? 'Nordrhein-Westfalen'

export default function ArtikelCheckLaender() {
  const id = useId()
  const [land, setLand] = useState(landAusAdresse)
  const [preis, setPreis] = useState(400_000)
  const gewaehlt = REGIO.find((r) => r.land === land) ?? REGIO[0]
  const eigene = steuer(preis, gewaehlt.satz)
  const waehle = mitZaehlung(setLand)

  return (
    <Rahmen
      titel="Ihr Bundesland im Vergleich"
      einleitung="Tragen Sie den Kaufpreis ein und wählen Sie das Land, in dem die Immobilie liegt. Sie sehen Steuer und Nebenkosten für alle 16 Bundesländer."
      frage="Passt das Angebot zu Ihrem Budget? Der kostenlose Check zeigt die Monatsrate und welche Angaben im Exposé fehlen."
      werte={{ preis, land }}
    >
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={id} className="block text-[13px] font-medium text-ink-mid mb-1.5">Bundesland</label>
          <select
            id={id}
            value={land}
            onChange={(e) => waehle(e.target.value)}
            className="w-full border border-ink/20 rounded-lg px-3 py-2.5 text-sm bg-cream focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-colors"
          >
            {REGIO.map((r) => <option key={r.slug} value={r.land}>{r.land}</option>)}
          </select>
        </div>
        <Field label="Kaufpreis" value={preis} onChange={mitZaehlung(setPreis)} suffix="€" step={10_000} max={50_000_000} />
      </div>

      <Ergebnis label={`Grunderwerbsteuer: ${gewaehlt.land}`} wert={eur(eigene)}>
        {pct(gewaehlt.satz)} vom Kaufpreis.{' '}
        {gewaehlt.seit ? `Dieser Satz gilt seit dem ${tagMonatJahr(gewaehlt.seit)}.` : 'Bayern hat ihn nie geändert.'}
        {land === 'Hessen' && ' Wer dort zum ersten Mal ein Eigenheim kauft und selbst einzieht, kann über das Hessengeld einen Teil zurückbekommen.'}
      </Ergebnis>
      <div className="mt-2">
        <Row label="Notar und Grundbuch" sub={`rund ${pct(NOTAR_GRUNDBUCH)}`} value={eur(anteil(preis, NOTAR_GRUNDBUCH))} />
        <Row label="Nebenkosten ohne Makler" value={eur(eigene + anteil(preis, NOTAR_GRUNDBUCH))} strong />
        <Row label="Nebenkosten mit Makler" sub={`Ihr Anteil, häufig ${pct(MAKLER_DEFAULT)}`} value={eur(eigene + anteil(preis, NOTAR_GRUNDBUCH + MAKLER_DEFAULT))} strong />
      </div>

      <h3 className="text-sm font-semibold text-ink mt-5 mb-1.5">Gleicher Preis im Nachbarland</h3>
      <ul className="grid sm:grid-cols-2 gap-x-6 text-sm text-ink-mid">
        {gewaehlt.nachbarn.map((name) => {
          const n = REGIO.find((r) => r.land === name)!
          const mehr = steuer(preis, n.satz) - eigene
          return (
            <li key={n.slug} className="flex justify-between gap-3 border-b border-ink/8 py-1.5">
              <span>{n.land}</span>
              <span className="tabular-nums whitespace-nowrap text-ink">
                {mehr === 0 ? 'gleich viel' : `${eur(Math.abs(mehr))} ${mehr > 0 ? 'mehr' : 'weniger'}`}
              </span>
            </li>
          )
        })}
      </ul>

      <h3 className="text-sm font-semibold text-ink mt-6 mb-1.5">Alle 16 Bundesländer bei {eur(preis)} Kaufpreis</h3>
      <table className="w-full text-[13px] sm:text-sm tabular-nums">
        <thead>
          <tr className="text-[12px] text-ink-mid text-left border-b border-ink/15 align-bottom">
            <th className="font-medium py-1.5 pr-1">Bundesland</th>
            <th className="font-medium py-1.5 px-1 text-right">Steuersatz</th>
            <th className="hidden sm:table-cell font-medium py-1.5 px-1 text-right">gilt seit</th>
            <th className="font-medium py-1.5 px-1 text-right">Steuer</th>
            <th className="font-medium py-1.5 pl-1 text-right">Neben&shy;kosten*</th>
          </tr>
        </thead>
        <tbody>
          {REGIO.map((r) => (
            <tr key={r.slug} className={`border-b border-ink/8 ${r === gewaehlt ? 'bg-green-light font-medium text-ink' : 'text-ink-mid'}`}>
              <td className="py-1.5 pr-1 sm:pl-1 text-ink">{r.land}</td>
              <td className="py-1.5 px-1 text-right whitespace-nowrap">{pct(r.satz)}</td>
              <td className="hidden sm:table-cell py-1.5 px-1 text-right whitespace-nowrap">{r.seit ? tagMonatJahr(r.seit) : 'nie geändert'}</td>
              <td className="py-1.5 px-1 text-right whitespace-nowrap">{eur(steuer(preis, r.satz))}</td>
              <td className="py-1.5 pl-1 text-right whitespace-nowrap">{eur(steuer(preis, r.satz) + anteil(preis, NOTAR_GRUNDBUCH))}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Hinweis>
        * Steuer, Notar und Grundbuch, ohne Makler: {pct(nkQuote(GUENSTIGSTER.satz, false))} bis {pct(nkQuote(TEUERSTER.satz, false))} vom Kaufpreis.
        Notar und Grundbuch sind hier geschätzt. Genau nach Gebührentabelle rechnet der <a href="/notarkosten-rechner" className="text-green underline underline-offset-2 hover:text-green-mid">Notarkosten-Rechner</a>.
      </Hinweis>
    </Rahmen>
  )
}
