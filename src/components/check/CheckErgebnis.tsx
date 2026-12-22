// Ergebnis des kostenlosen Checks, gleich auf der Website und in der Browser-Erweiterung.
import { useState } from 'react'
import { anfrage, jahrHinweis, kosten, punkteFuer, type Eckdaten, type Punkt } from '../../lib/check'
import type { Warnzeichen } from '../../lib/expose'
import type { Floskel } from '../../lib/maklersprache'
import { GREST, eur, grestSatzFor, pct } from '../../lib/kaufnebenkosten'
import { track } from '../../lib/track'
import type { Stelle } from '../../lib/vergleich'
import { Field, Row } from '../calcUi'
import Klartext from './Klartext'
import PreisImVergleich from './PreisImVergleich'

const KARTE = 'bg-white border border-ink/15 rounded-xl p-5 shadow-sm'
const H2 = 'font-display text-xl font-semibold text-ink'
const LINK = 'text-green hover:text-green-mid underline underline-offset-2'

function Kosten({ e, onLand }: { e: Eckdaten; onLand: (land: string) => void }) {
  const [ekProzent, setEkProzent] = useState(20)
  const [zins, setZins] = useState(4)
  const k = kosten(e)
  const darlehen = Math.max(0, k.gesamt - (e.preis * ekProzent) / 100)
  return (
    <div className={KARTE}>
      <h2 className={`${H2} mb-2`}>Was die Immobilie wirklich kostet</h2>
      {!e.land && (
        <div className="mb-3">
          <label htmlFor="ce-land" className="block text-sm text-ink mb-1.5">In welchem Bundesland liegt die Immobilie? Davon hängt die Grunderwerbsteuer ab.</label>
          <select id="ce-land" value="" onChange={(ev) => onLand(ev.target.value)} className="w-full bg-cream border border-gold rounded-lg px-3 py-2.5 text-sm text-ink focus:outline-none focus:border-green">
            <option value="" disabled>Bitte wählen</option>
            {GREST.map((g) => <option key={g.land} value={g.land}>{g.land}</option>)}
          </select>
        </div>
      )}
      {e.land && (
        <>
          <Row label="Grunderwerbsteuer" sub={`${e.land}, ${pct(grestSatzFor(e.land))}`} value={eur(k.grest)} />
          <Row label="Notar und Grundbuch" sub="ca. 2 % des Kaufpreises" value={eur(k.notar)} />
          {e.provision > 0 && <Row label="Maklerprovision" sub={pct(e.provision)} value={eur(k.makler)} />}
          <Row label="Gesamtkosten des Kaufs" sub={`Kaufpreis plus ${eur(k.neben)} Nebenkosten`} value={eur(k.gesamt)} strong />
          <div className="grid sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-ink/10">
            <Field label="Eigenkapital (Anteil am Kaufpreis)" value={ekProzent} onChange={setEkProzent} suffix="%" max={100} />
            <Field label="Sollzins" value={zins} onChange={setZins} suffix="%" step={0.1} max={15} />
          </div>
          <Row label="Monatsrate" sub={`Darlehen ${eur(darlehen)}, anfängliche Tilgung 2 %`} value={eur((darlehen * (zins + 2)) / 100 / 12)} strong />
        </>
      )}
    </div>
  )
}

function FehlendeAngaben({ e, da, ausText, ortsname, tipp }: { e: Eckdaten; da: Punkt[]; ausText: boolean; ortsname?: string; tipp?: string }) {
  const [kopiert, setKopiert] = useState('')
  const liste = punkteFuer(e.art, ausText)
  const fehlt = liste.filter((p) => !da.includes(p.id))
  const text = anfrage(fehlt.map((p) => p.frage), e, ortsname)
  const kopieren = () => navigator.clipboard.writeText(text).then(() => setKopiert(text), () => setKopiert('fehler'))
  return (
    <div className={KARTE}>
      <h2 className={`${H2} mb-1`}>
        {fehlt.length === 0 ? 'Die wichtigsten Angaben sind da' : `${fehlt.length} von ${liste.length} wichtigen Angaben ${fehlt.length === 1 ? 'fehlt' : 'fehlen'}`}
      </h2>
      {ausText && fehlt.length > 0 && <p className="text-[13px] text-ink-light leading-relaxed">Diese Punkte haben wir im Text nicht gefunden.{tipp && ` ${tipp}`}</p>}
      {fehlt.length > 0 ? (
        <>
          <ul className="space-y-3 mt-3">
            {fehlt.map((p) => (
              <li key={p.id} className="border-l-2 border-gold pl-3">
                <div className="text-sm font-medium text-ink">{p.label}</div>
                <p className="text-[13px] text-ink-mid leading-relaxed">{p.warum}</p>
                <p className="text-[13px] text-green leading-relaxed mt-0.5">Frage an den Makler: „{p.frage}“</p>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4">
            <button type="button" onClick={() => void kopieren()} className="border border-green text-green font-medium text-sm px-5 py-2.5 rounded-lg hover:bg-green/5 transition-colors">
              Fragen als Nachricht kopieren
            </button>
            <span role="status" className="text-sm text-ink-mid">
              {kopiert === text && 'Kopiert. Jetzt beim Makler einfügen.'}
              {kopiert === 'fehler' && 'Das hat nicht geklappt. Bitte markieren Sie die Fragen von Hand.'}
            </span>
          </div>
        </>
      ) : (
        <p className="text-sm text-ink-mid leading-relaxed">Gute Grundlage. Entscheidend ist jetzt, ob Preis, Lage und Zustand zusammenpassen.</p>
      )}
      {e.baujahr && jahrHinweis(e.baujahr) && <p className="text-sm text-ink-mid leading-relaxed mt-4 pt-3 border-t border-ink/10">{jahrHinweis(e.baujahr)}</p>}
    </div>
  )
}

export default function CheckErgebnis({ e, da, ausText = false, warnzeichen = [], floskeln = [], stellen = [], ortsname, seite = '', link, tipp, onLand }: {
  e: Eckdaten
  /** Angaben, die im Exposé stehen */
  da: Punkt[]
  ausText?: boolean
  warnzeichen?: Warnzeichen[]
  floskeln?: Floskel[]
  stellen?: Stelle[]
  ortsname?: string
  /** Vorsatz für Links, in der Erweiterung https://immopruef.de */
  seite?: string
  /** Adresse des Angebots, füllt das Bestellformular vor */
  link?: string
  /** Hinweis, wenn eine Angabe doch auf der Seite steht */
  tipp?: string
  onLand: (land: string) => void
}) {
  return (
    <div className="space-y-4">
      <PreisImVergleich e={e} stellen={stellen} ortsname={ortsname} warnungen={warnzeichen.map((w) => w.id)} seite={seite} onLand={onLand} />

      {warnzeichen.length > 0 && (
        <div className={KARTE}>
          <h2 className={`${H2} mb-3`}>Das fällt im Text auf</h2>
          <ul className="space-y-3">
            {warnzeichen.map((w) => (
              <li key={w.id} className="border-l-2 border-green-mid pl-3">
                <div className="text-sm font-medium text-ink">{w.titel}</div>
                <p className="text-[13px] text-ink-mid leading-relaxed">{w.text} <a href={`${seite}/blog/${w.artikel}`} className={LINK}>Mehr dazu</a></p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {floskeln.length > 0 && (
        <div className={KARTE}>
          <h2 className={`${H2} mb-1`}>Maklersprache im Klartext</h2>
          <p className="text-[13px] text-ink-light mb-3">Das kann hinter den Floskeln stecken. Ob es hier stimmt, klärt Ihre Nachfrage.</p>
          <Klartext floskeln={floskeln.slice(0, 5)} />
          <p className="text-[13px] mt-3"><a href={`${seite}/blog/maklersprache-glossar`} className={LINK}>Alle 50 Begriffe</a></p>
        </div>
      )}

      <FehlendeAngaben e={e} da={da} ausText={ausText} ortsname={ortsname} tipp={tipp} />
      <Kosten e={e} onLand={onLand} />

      <div className="bg-green text-cream rounded-xl p-6">
        <h2 className="font-display text-xl font-medium mb-2">Passt der Preis zu Zustand und Lage?</h2>
        <p className="text-cream/80 text-sm leading-relaxed mb-4">
          Der Sofort-Check kennt nur Durchschnittswerte. Die ImmoPrüf-Analyse liest das ganze Exposé, vergleicht den Preis
          mit regionalen Daten aus dem Internet, bewertet Standort, Energie und Risiken und schreibt Ihnen das Anschreiben
          für die Verhandlung.
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={`${seite}/#${link ? `angebot=${encodeURIComponent(link)}` : 'analyse-form'}`} onClick={() => track('check_zur_analyse')} className="inline-block bg-cream text-green font-medium text-sm px-6 py-3 rounded-lg hover:bg-cream/90 transition-colors">
            Analyse starten, ab 19&nbsp;€
          </a>
          <a href={`${seite}/beispiel-analyse`} className="inline-block border border-cream/40 text-cream text-sm px-6 py-3 rounded-lg hover:bg-cream/10 transition-colors">
            Beispiel ansehen
          </a>
        </div>
      </div>
    </div>
  )
}
