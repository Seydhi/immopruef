import { type ReactNode, useState } from 'react'
import { type Eckdaten, kaufpreisfaktor, ohneBoden, ueblich, urteil } from '../../lib/check'
import { eur } from '../../lib/kaufnebenkosten'
import type { Stelle, Vergleich } from '../../lib/vergleich'
import { inOrt, zahl } from '../../lib/orte'
import Ortssuche from '../Ortssuche'
import type { Vergleichsstand } from './useVergleich'

const LINK = 'text-green hover:text-green-mid underline underline-offset-2'

/** Name, Preis und Balken. Alle Balken beginnen bei null und haben denselben Maßstab, sonst stimmt das Bild nicht. */
function Zeile({ name, zusatz, wert, leer, balken }: { name: string; zusatz?: string; wert?: string; leer?: string; balken?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-4">
      <dt className="text-sm text-ink">{name}{zusatz && <span className="text-ink-mid"> {zusatz}</span>}</dt>
      <dd className="ml-auto text-right text-ink-mid text-[13px] whitespace-nowrap">
        {wert ? <><strong className="text-lg font-semibold text-ink tabular-nums">{wert}&nbsp;€</strong> pro&nbsp;m²</> : leer}
      </dd>
      {balken && <dd className="w-full h-2.5 mt-1 flex rounded-full overflow-hidden bg-ink/5" aria-hidden="true">{balken}</dd>}
    </div>
  )
}

/** Der Preis des Angebots, direkt darunter was in der Gegend üblich ist */
function Preise({ e, v, ort, leer, ohne }: { e: Eckdaten; v: Vergleich | null; ort: string; leer: string; ohne: boolean }) {
  const angebot = Math.round(e.preis / e.flaeche)
  const unten = v ? v.mittel ?? v.spanne!.von : 0
  // Nach oben offen: Der Balken läuft aus, weil der Bericht kein Ende nennt
  const oben = v ? v.mittel ?? v.spanne!.bis ?? Math.max(unten * 1.3, angebot) : 0
  const breite = (n: number) => ({ width: `${(n / Math.max(angebot, oben)) * 100}%` })
  const mitBalken = !!v && !ohne
  return (
    <dl className="space-y-3">
      <Zeile name="Dieses Angebot" zusatz={ohne ? '(ohne Boden)' : undefined} wert={zahl(angebot)} balken={mitBalken && <div className="bg-gold" style={breite(angebot)} />} />
      <Zeile
        name={`Üblich ${ort}`} zusatz={ohne && v ? '(mit Boden)' : undefined} wert={v ? ueblich(v) : undefined} leer={leer}
        balken={mitBalken && (
          <>
            <div className="bg-green-mid" style={breite(unten)} />
            <div className={v.mittel || v.spanne!.bis ? 'bg-green-mid/45' : 'bg-gradient-to-r from-green-mid/60 to-transparent'} style={breite(oben - unten)} />
          </>
        )}
      />
    </dl>
  )
}

function Erklaerung({ v }: { v: Vergleich }) {
  if (v.median) return <>Üblich heißt: Das war {v.jahr} der mittlere Preis für {v.was}. Die Hälfte der {zahl(v.verkaeufe!)} Käufer hat weniger bezahlt, die Hälfte mehr.</>
  if (v.mittel) return <>Üblich heißt: So viel haben Käufer {v.jahr} im Durchschnitt für {v.was} bezahlt{v.verkaeufe && ` (${zahl(v.verkaeufe)} ${v.verkaeufe === 1 ? 'Verkauf' : 'Verkäufe'})`}.</>
  const { von, bis } = v.spanne!
  return (
    <>
      Üblich heißt: {bis ? (von ? 'In diesem Bereich' : 'Unter diesem Wert') : 'Über diesem Wert'} lag {v.jahr} der Durchschnitt für {v.was}.{' '}
      {bis ? 'Genauer nennt ihn der Bericht nicht.' : `Eine obere Grenze nennt der Bericht nicht.${v.offen ? ' Ob das Angebot teuer ist, lässt sich daran also nicht ablesen.' : ''}`}
    </>
  )
}

function Urteil({ v, e }: { v: Vergleich; e: Eckdaten }) {
  const { ab, mittel, spanne } = v, weit = Math.abs(ab) >= 3
  const summe = (qm: number) => Math.round((qm * e.flaeche) / 1000) * 1000
  const zumUeblichen = mittel ? `rund ${eur(summe(mittel))}` : spanne!.von && spanne!.bis ? `${zahl(summe(spanne!.von))} bis ${eur(summe(spanne!.bis))}` : ''
  return (
    <>
      {!v.offen && <p className="font-semibold text-ink mt-4">{urteil(v)}</p>}
      <p className={`text-sm text-ink-mid leading-relaxed ${v.offen ? 'mt-3' : 'mt-1'}`}>
        <Erklaerung v={v} />{weit && zumUeblichen && ` Zum üblichen Preis würden ${zahl(e.flaeche)}\u00a0m² ${zumUeblichen} kosten, hier sind es ${eur(e.preis)}.`}
      </p>
      {!v.offen && (
        <p className="text-sm text-ink-mid leading-relaxed mt-2">
          {ab > 15 ? `Eine gute Lage, ${e.art === 'haus' ? 'ein großes Grundstück' : 'eine gehobene Ausstattung'} oder eine frische Sanierung können das erklären. Lassen Sie sich den Grund zeigen. Fehlt er, haben Sie einen Ansatz für die Preisverhandlung.`
            : ab < -15 ? 'Ein niedriger Preis hat oft einen Grund. Fragen Sie nach Sanierungsbedarf, Mietverträgen, Erbbaurecht und Einträgen im Grundbuch.'
            : `${weit ? 'So ein Abstand ist nicht ungewöhnlich. ' : ''}Jetzt entscheiden Zustand und genaue Lage.`}
        </p>
      )}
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
  const ohne = ohneBoden(warnungen)
  const selbst = <>So schätzen Sie den Preis selbst ein: <a href={`${seite}/blog/quadratmeterpreis-bewerten`} className={LINK}>Quadratmeterpreis bewerten</a>.</>

  return (
    <div className="bg-white border border-gold/40 rounded-xl p-5 shadow-sm">
      <h2 className="font-display text-xl font-semibold text-ink mb-3">Der Preis im Vergleich</h2>
      <Preise
        e={e} v={v} ohne={ohne}
        ort={v ? inOrt(v.wo) : m && gewaehlt ? inOrt(m.stellenName(gewaehlt)) : 'in der Gegend'}
        leer={!m ? '…' : gewaehlt ? 'kein Vergleichswert' : 'erst den Ort wählen'}
      />

      {v && !ohne && <Urteil v={v} e={e} />}
      {v && ohne && (
        // Ein Abstand in Prozent wäre falsch
        <p className="text-sm text-ink-mid leading-relaxed mt-3">
          Im üblichen Preis ist der Boden enthalten, hier zahlen Sie ihn extra. Direkt vergleichen lassen sich die beiden Preise deshalb nicht. <Erklaerung v={v} />
        </p>
      )}
      {m && gewaehlt && !v && (
        <p className="text-sm text-ink-mid leading-relaxed mt-3">
          {orte ? <>{orte.text} {orte.url ? <a href={orte.url} target="_blank" rel="noopener noreferrer" className={LINK}>Zur Meldung der Stadt</a> : selbst}</>
            : e.art === 'haus' && e.haus === 'm' ? 'Für Mehrfamilienhäuser gibt es hier keinen Vergleichswert. Bei ihnen zählt die Miete.'
            : e.art === 'wohnung' && !gewaehlt.ort ? <>Für Wohnungen in dieser Region gibt es hier keinen amtlichen Vergleichspreis. {selbst}</>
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
        {v && <>Grundlage sind notarielle Kaufverträge, keine Angebotspreise. Quelle: {v.quelle}. <a {...(v.mehr.startsWith('/') ? { href: seite + v.mehr } : { href: v.mehr, target: '_blank', rel: 'noopener noreferrer' })} className={LINK}>Alle Zahlen</a></>}
        {gewaehlt && !suchen && <>{v && ' · '}<button type="button" onClick={() => setSuchen(true)} className={LINK}>Anderen Ort wählen</button></>}
      </p>
    </div>
  )
}
