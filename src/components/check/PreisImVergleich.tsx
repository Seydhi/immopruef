import { useState } from 'react'
import { type Eckdaten, abstand, kaufpreisfaktor, ohneBoden } from '../../lib/check'
import { eur } from '../../lib/kaufnebenkosten'
import type { Stelle, Vergleich } from '../../lib/vergleich'
import { jeQm, zahl } from '../../lib/orte'
import Ortssuche from '../Ortssuche'
import type { Vergleichsstand } from './useVergleich'

const LINK = 'text-green hover:text-green-mid underline underline-offset-2'

/** Durchschnitt oder Preisklasse als Balken, das Angebot als Punkt darauf */
function Skala({ v }: { v: Vergleich }) {
  const von = v.durchschnitt ?? v.spanne!.von, bis = v.durchschnitt ?? v.spanne!.bis ?? von * 1.6
  const links = Math.min(v.angebot, von || bis) * 0.72, rechts = Math.max(v.angebot, bis) * 1.12
  const x = (n: number) => Math.min(100, Math.max(0, ((n - links) / (rechts - links)) * 100))
  const mitte = (n: number) => ({ left: `clamp(4.2rem, ${x(n)}%, calc(100% - 4.2rem))` })
  const name = v.durchschnitt ? `Durchschnitt ${zahl(v.durchschnitt)}` : `Durchschnitt ${v.spanne!.text.replace(/\u00a0€\/m²/, '')}`
  return (
    <div className="relative h-[86px] mt-4 text-[12px] tabular-nums" aria-hidden="true">
      <div className="absolute top-0 -translate-x-1/2 font-semibold text-ink whitespace-nowrap" style={mitte(v.angebot)}>Angebot {zahl(v.angebot)}</div>
      <div className="absolute inset-x-0 top-[38px] h-2 rounded-full bg-ink/10" />
      <div className="absolute top-[34px] h-4 rounded-sm bg-green-mid" style={{ left: `calc(${x(von)}% - 2px)`, width: v.durchschnitt ? 4 : `calc(${x(bis) - x(von)}% + 4px)` }} />
      <div className="absolute top-[32px] w-5 h-5 -translate-x-1/2 rounded-full bg-gold border-[3px] border-white shadow" style={{ left: `${x(v.angebot)}%` }} />
      <div className="absolute top-[62px] -translate-x-1/2 text-ink-mid whitespace-nowrap" style={mitte((von + bis) / 2)}>{name}</div>
    </div>
  )
}

const klasse = ({ spanne }: Vergleich) => (spanne!.bis && spanne!.von ? `zwischen ${spanne!.text.replace(' bis ', ' und ')}` : spanne!.text)

/** Im Durchschnitt steckt der Boden, im Angebot nicht. Ein Abstand in Prozent wäre dann falsch. */
function OhneBoden({ v }: { v: Vergleich }) {
  return (
    <>
      <p className="text-sm text-ink-mid leading-relaxed mt-2">
        {v.durchschnitt ? <>Der Durchschnitt für {v.was} in {v.wo} lag {v.jahr} bei {jeQm(v.durchschnitt)}.</> : <>Der Durchschnitt für {v.was} liegt hier {klasse(v)} ({v.wo}, {v.jahr}).</>}
      </p>
      <p className="text-sm text-ink-mid leading-relaxed mt-2">Darin ist der Boden enthalten, hier zahlen Sie ihn extra. Direkt vergleichen lassen sich die beiden Preise deshalb nicht.</p>
    </>
  )
}

function Urteil({ v, e }: { v: Vergleich; e: Eckdaten }) {
  const { ab, durchschnitt } = v
  const stark = (t: string) => <strong className="text-ink">{t}</strong>
  const summe = (qm: number) => eur(Math.round((qm * e.flaeche) / 1000) * 1000)
  return (
    <>
      <p className="text-sm text-ink-mid leading-relaxed mt-1">
        {durchschnitt ? (
          <>
            {Math.abs(ab) < 3 ? 'Das entspricht dem Durchschnitt' : <>Das sind {stark(`${Math.abs(ab)}\u00a0% ${ab > 0 ? 'mehr' : 'weniger'}`)} als der Durchschnitt</>}{' '}
            in {v.wo}: {jeQm(durchschnitt)} für {v.was}, {zahl(v.verkaeufe!)} {v.verkaeufe === 1 ? 'Verkauf' : 'Verkäufe'} im Jahr {v.jahr}.
          </>
        ) : (
          <>
            Der Durchschnitt für {v.was} liegt hier {klasse(v)} ({v.wo}, {v.jahr}).{' '}
            {abstand(v) && <>Das Angebot liegt {stark(abstand(v))}.</>}
            {v.offen && 'Eine obere Grenze nennt der Bericht nicht. Ob das Angebot teuer ist, lässt sich daran also nicht ablesen.'}
          </>
        )}{' '}
        {durchschnitt && Math.abs(ab) >= 3 && `Zum Durchschnitt gerechnet kosten ${zahl(e.flaeche)}\u00a0m² rund ${summe(durchschnitt)}.`}
      </p>
      <p className="text-sm text-ink-mid leading-relaxed mt-2">
        {ab > 15 && `Eine gute Lage, ${e.art === 'haus' ? 'ein großes Grundstück' : 'eine gehobene Ausstattung'} oder eine frische Sanierung können das erklären. Lassen Sie sich den Grund zeigen. Fehlt er, haben Sie einen Ansatz für die Preisverhandlung.`}
        {ab < -15 && 'Ein niedriger Preis hat oft einen Grund. Fragen Sie nach Sanierungsbedarf, Mietverträgen, Erbbaurecht und Einträgen im Grundbuch.'}
        {ab >= -15 && ab <= 15 && !v.offen && 'Der Preis liegt im üblichen Rahmen. Jetzt entscheiden Zustand und genaue Lage.'}
      </p>
      {v.hinweis && <p className="text-[13px] text-ink-mid leading-relaxed mt-2">{v.hinweis}</p>}
    </>
  )
}

const ortsfrage = (name?: string) => (!name ? 'Welche Region passt?' : /^\d/.test(name) ? `Welche Region passt zu ${name}?` : `Wo liegt ${name}?`)

/**
 * Vergleicht das Angebot mit bezahlten Preisen. Den Ort bringt entweder der gelesene Text mit,
 * oder der Besucher sucht ihn hier selbst.
 */
export default function PreisImVergleich({ e, stand, stellen, ortsname, warnungen, seite }: {
  e: Eckdaten
  stand: Vergleichsstand
  stellen: Stelle[]
  /** So steht der Ort im Angebot, oder nur die Postleitzahl */
  ortsname?: string
  warnungen: string[]
  /** Vorsatz für Links, in der Erweiterung https://immopruef.de */
  seite: string
}) {
  const { m, gewaehlt, v } = stand
  const [suchen, setSuchen] = useState(false)
  const waehle = (s: Stelle) => { stand.waehle(s); setSuchen(false) }
  const orte = m && gewaehlt && m.ortshinweis(gewaehlt, e.art, e.haus)
  const faktor = e.miete ? kaufpreisfaktor(e.preis, e.miete) : null
  const zumOrt = suchen || (!gewaehlt && stellen.length < 2)

  return (
    <div className="bg-white border border-gold/40 rounded-xl p-5 shadow-sm">
      <h2 className="font-display text-xl font-semibold text-ink mb-2">Der Preis im Vergleich</h2>
      <div className="text-[13px] text-ink-mid">Das Angebot kostet je m² Wohnfläche</div>
      <div className="font-display text-2xl font-semibold text-ink tabular-nums">{jeQm(Math.round(e.preis / e.flaeche))}</div>

      {v && (ohneBoden(warnungen) ? <OhneBoden v={v} /> : <><Skala v={v} /><Urteil v={v} e={e} /></>)}
      {m && gewaehlt && !v && (
        <p className="text-sm text-ink-mid leading-relaxed mt-2">
          {orte ? <>{orte.text} {orte.url && <a href={orte.url} target="_blank" rel="noopener noreferrer" className={LINK}>Zur Meldung der Stadt</a>}</>
            : e.art === 'haus' && e.haus === 'm' ? 'Für Mehrfamilienhäuser gibt es hier keinen Vergleichswert. Bei ihnen zählt die Miete.'
            : e.art === 'wohnung' && !gewaehlt.ort ? <>Für Wohnungen in dieser Region gibt es hier keinen amtlichen Vergleichspreis. So schätzen Sie den Preis selbst ein: <a href={`${seite}/blog/quadratmeterpreis-bewerten`} className={LINK}>Quadratmeterpreis bewerten</a>.</>
            : 'Für diese Region liegt kein Wert vor, weil dort zu wenig verkauft wurde.'}
        </p>
      )}
      {faktor && (
        <p className="text-sm text-ink-mid leading-relaxed mt-3 pt-3 border-t border-ink/10">
          Bei {eur(e.miete!)} Kaltmiete im Monat kostet das Angebot <strong className="text-ink">{faktor.faktor.toLocaleString('de-DE', { maximumFractionDigits: 1 })} Jahresmieten</strong>. {warnungen.includes('erbbau') ? 'Den Erbbauzins müssen Sie von der Miete noch abziehen.' : `Das gilt als ${faktor.urteil}.`}{' '}
          <a href={`${seite}/blog/kaufpreisfaktor-mietrendite`} className={LINK}>Was der Kaufpreisfaktor sagt</a>
        </p>
      )}

      {m && !gewaehlt && !suchen && stellen.length > 1 && (
        <fieldset className="mt-4">
          <legend className="text-[13px] font-medium text-ink-mid mb-1.5">{ortsfrage(ortsname)}</legend>
          <div className="flex flex-wrap gap-2">
            {stellen.map((s) => (
              <button key={m.stellenName(s)} type="button" onClick={() => waehle(s)} className="px-3.5 py-2 rounded-lg text-sm text-left font-medium border bg-white text-green border-green/40 hover:border-green transition-colors">
                {m.stellenName(s)}
              </button>
            ))}
            <button type="button" onClick={() => setSuchen(true)} className={`px-1 py-2 text-sm ${LINK}`}>Anderer Ort</button>
          </div>
        </fieldset>
      )}
      {m && zumOrt && (
        <div className="mt-4">
          <Ortssuche
            label={ortsname && !gewaehlt ? ortsfrage(ortsname) : 'Ort, Postleitzahl oder Landkreis'}
            platzhalter="z. B. Gifhorn oder 38518"
            suche={(t) => m.sucheStelle(t, e.land || undefined)}
            schluessel={(s) => m.stellenLand(s) + m.trefferName(s)}
            name={m.trefferName}
            onWahl={waehle}
            leer="Nichts gefunden. Bei einem Ortsteil hilft der Name der Gemeinde oder die Postleitzahl."
          />
        </div>
      )}

      <p className="text-[12px] text-ink-light leading-relaxed mt-3">
        {v && <>Grundlage sind notarielle Kaufverträge, keine Angebotspreise. Quelle: {v.quelle}. <a href={seite + v.mehr} className={LINK}>Alle Zahlen</a></>}
        {gewaehlt && !suchen && <>{v && ' · '}<button type="button" onClick={() => setSuchen(true)} className={LINK}>Anderen Ort wählen</button></>}
      </p>
    </div>
  )
}
