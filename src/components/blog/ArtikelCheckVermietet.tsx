// Zwei Rechner im Artikel „Vermietete Wohnung kaufen“: üblicher Preis mit Mieter und frühester eigener Einzug
import { useId, useState } from 'react'
import { eur, GREST } from '../../lib/kaufnebenkosten'
import { SPERRFRISTEN, SPERRFRIST_GESETZ, dauer, kuendigungsfrist, preisMitMieter, wartezeit } from '../../lib/vermietet'
import { Field, Row } from '../calcUi'
import { mitZaehlung, prozent, tausend } from './artikelCheckHilfen'
import { Auswahl, Ergebnis, Hinweis, KopierText, Rahmen } from './artikelCheckTeile'

// ─── Üblicher Preis mit Mieter ───

export default function ArtikelCheckVermietet() {
  const [frei, setFrei] = useState(300_000)
  const [miete, setMiete] = useState(750)
  const [verlangt, setVerlangt] = useState(280_000)
  const r = preisMitMieter(frei, miete)
  const zuViel = r && verlangt > 0 ? verlangt - r.preis : 0

  return (
    <Rahmen
      titel="Ist der Abschlag für den Mieter groß genug?"
      einleitung="Je weniger Miete die Wohnung bringt, desto billiger muss sie sein. Rechnen Sie nach, was üblich ist."
      frage="Passt auch der Rest? Der kostenlose Check zeigt Quadratmeterpreis, Nebenkosten und fehlende Angaben im Exposé."
      werte={{ art: 'wohnung', ...(verlangt >= 1000 ? { preis: verlangt } : {}) }}
    >
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
        <Field label="Preis einer ähnlichen freien Wohnung" value={frei} onChange={mitZaehlung(setFrei)} suffix="€" step={10_000} />
        <Field label="Kaltmiete im Monat" value={miete} onChange={mitZaehlung(setMiete)} suffix="€" step={50} />
        <Field label="Verlangter Preis mit Mieter" value={verlangt} onChange={mitZaehlung(setVerlangt)} suffix="€" step={10_000} />
      </div>
      <div aria-live="polite">
        {!r ? (
          <p className="text-sm text-ink-mid mt-4">Bitte tragen Sie den Preis einer freien Wohnung und die Kaltmiete ein.</p>
        ) : r.rendite < 1 ? (
          <p className="text-sm text-ink-mid mt-4">
            Die Miete bringt weniger als 1&nbsp;% vom Preis im Jahr. Dafür gibt es keine Vergleichswerte. Haben Sie die Kaltmiete für einen ganzen Monat eingetragen?
          </p>
        ) : (
          <>
            <Ergebnis label="Üblicher Preis mit Mieter" wert={`rund ${tausend(r.preis)}`}>
              Die Jahresmiete beträgt {prozent(r.rendite, 1)} vom Preis der freien Wohnung.{' '}
              {r.abschlag < 0.5
                ? 'Bei so viel Miete ist kein Abschlag üblich.'
                : `Dann ist eine vermietete Wohnung im Schnitt ${prozent(r.abschlag, 0)} billiger.`}
            </Ergebnis>
            {verlangt > 0 && (
              <Row
                label={zuViel > 0 ? 'Das Angebot liegt darüber um' : 'Das Angebot liegt darunter um'}
                value={tausend(Math.abs(zuViel))}
                strong
              />
            )}
            {zuViel >= 1000 && (
              <KopierText
                text={`Die Wohnung ist für ${eur(miete)} kalt im Monat vermietet. Das sind im Jahr ${prozent(r.rendite, 1)} vom Preis einer freien Wohnung (${eur(frei)}). Nach der Formel des Gutachterausschusses Hamburg wären mit Mieter rund ${tausend(r.preis)} üblich. Verlangt werden ${eur(verlangt)}. Können wir über den Preis sprechen?`}
                knopf="Text für die Verhandlung kopieren"
              />
            )}
          </>
        )}
      </div>
      <Hinweis>
        Die Formel stammt vom Gutachterausschuss Hamburg und beruht auf 2.815 Verkäufen. In anderen Städten kann der Abschlag kleiner oder größer sein. Weicht die Miete stark vom Mietspiegel ab, passt das Ergebnis nicht mehr genau.
      </Hinweis>
    </Rahmen>
  )
}

// ─── Frühester eigener Einzug ───

type Zuerst = 'mieter' | 'aufteilung'
const REIHENFOLGE: { id: Zuerst; label: string }[] = [
  { id: 'mieter', label: 'Erst der Mieter, dann die Aufteilung' },
  { id: 'aufteilung', label: 'Erst die Aufteilung, dann der Mieter' },
]

export function EinzugCheck() {
  const id = useId()
  const [zuerst, setZuerst] = useState<Zuerst>('mieter')
  const [land, setLand] = useState('Nordrhein-Westfalen')
  const [seit, setSeit] = useState(6)
  const waehleLand = mitZaehlung(setLand)
  const regel = SPERRFRISTEN.find((s) => s.land === land)
  const jahre = regel?.jahre ?? SPERRFRIST_GESETZ
  const frist = kuendigungsfrist(seit + (zuerst === 'mieter' ? jahre : 0))

  return (
    <Rahmen
      titel="Wann könnten Sie frühestens einziehen?"
      einleitung="Entscheidend ist, ob das Haus schon in Eigentumswohnungen aufgeteilt war, als der Mieter einzog. Das Datum der Aufteilung steht in der Teilungserklärung."
    >
      <Auswahl titel="Was war zuerst da?" wert={zuerst} moeglich={REIHENFOLGE} onChange={mitZaehlung(setZuerst)} />
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4 mt-4">
        <div>
          <label htmlFor={id} className="block text-[13px] font-medium text-ink-mid mb-1.5">Bundesland</label>
          <select
            id={id}
            value={land}
            onChange={(e) => waehleLand(e.target.value)}
            className="w-full border border-ink/20 rounded-lg px-3 py-2.5 text-sm bg-cream focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-colors"
          >
            {GREST.map((g) => <option key={g.land} value={g.land}>{g.land}</option>)}
          </select>
        </div>
        <Field label="Der Mieter wohnt dort seit" value={seit} onChange={mitZaehlung(setSeit)} suffix="Jahren" max={80} />
      </div>
      <div aria-live="polite">
        {zuerst === 'mieter' ? (
          <Ergebnis label="Früheste Zeit bis zum Auszug des Mieters" wert={dauer(wartezeit(jahre, seit))}>
            {jahre} Jahre Sperrfrist und danach {frist} Monate Kündigungsfrist, gerechnet ab dem Eintrag des neuen Eigentümers im Grundbuch.
            {regel && !regel.ganzesLand && (
              ` Die lange Frist gilt in ${regel.wo}. Im übrigen Land sind es ${dauer(wartezeit(SPERRFRIST_GESETZ, seit))}.`
            )}
          </Ergebnis>
        ) : (
          <Ergebnis label="Früheste Zeit bis zum Auszug des Mieters" wert={dauer(frist)}>
            Eine Sperrfrist gibt es in diesem Fall nicht. Kündigen können Sie, sobald Sie als Eigentümer im Grundbuch stehen. Ab dann läuft die Kündigungsfrist von {frist} Monaten.
          </Ergebnis>
        )}
      </div>
      <Hinweis>
        Das ist der früheste Zeitpunkt, keine Zusage. Sie müssen die Wohnung wirklich für sich, Ihre Familie oder Ihren Haushalt brauchen. Der Mieter kann widersprechen, wenn der Auszug für ihn eine besondere Härte wäre. Fragen Sie im Einzelfall einen Anwalt für Mietrecht.
      </Hinweis>
    </Rahmen>
  )
}
