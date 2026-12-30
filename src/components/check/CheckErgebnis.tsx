// Ergebnis des kostenlosen Checks, gleich auf der Website und in der Browser-Erweiterung.
import { useState, type ReactNode } from 'react'
import { anfrage, imBau, jahrHinweis, kosten, offenePunkte, ohneBoden, punkteFuer, zusammenfassung, type Eckdaten, type Pruefpunkt, type Punkt } from '../../lib/check'
import type { Warnzeichen } from '../../lib/expose'
import type { Floskel } from '../../lib/maklersprache'
import { GREST, eur, grestSatzFor, pct } from '../../lib/kaufnebenkosten'
import { PREIS } from '../../lib/preise'
import { track } from '../../lib/track'
import type { Stelle } from '../../lib/vergleich'
import { Field, Row } from '../calcUi'
import Klartext from './Klartext'
import PreisImVergleich from './PreisImVergleich'
import { useVergleich } from './useVergleich'

const KARTE = 'bg-white border border-ink/15 rounded-xl p-5 shadow-sm'
const H2 = 'font-display text-xl font-semibold text-ink'
const LINK = 'text-green hover:text-green-mid underline underline-offset-2'
const KNOPF = 'px-3 py-1.5 rounded-lg text-[13px] font-medium text-left border bg-white text-green border-green/40 hover:border-green transition-colors'

/** text ist kopiert, bis er sich ändert */
function useKopie(text: string) {
  const [stand, setStand] = useState('')
  return {
    kopieren: () => void navigator.clipboard.writeText(text).then(() => setStand(text), () => setStand('fehler')),
    kopiert: stand === text,
    fehler: stand === 'fehler',
  }
}

/** Das Ergebnis ist länger als ein Bildschirm. Diese Knöpfe sagen das Wichtigste und springen dorthin. */
function Ueberblick({ ziele, children }: { ziele: { id: string; text: string }[]; children: ReactNode }) {
  return (
    <div className="flex flex-wrap gap-2">
      <nav aria-label="Ergebnis auf einen Blick" className="contents">
        {ziele.map((z) => (
          <button key={z.id} type="button" onClick={() => document.getElementById(z.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className={KNOPF}>
            {z.text}&nbsp;<span aria-hidden="true">↓</span>
          </button>
        ))}
      </nav>
      {children}
    </div>
  )
}

function ErgebnisKopieren({ text }: { text: string }) {
  const { kopieren, kopiert, fehler } = useKopie(text)
  const meldung = kopiert ? 'Ergebnis kopiert' : fehler ? 'Kopieren hat nicht geklappt' : ''
  return (
    <>
      <button type="button" onClick={kopieren} className={`${KNOPF} inline-flex items-center gap-1.5`}>
        <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true"><path d="M5.5 5.5h8v8h-8zM10.5 5.5v-3h-8v8h3" /></svg>
        {meldung || 'Ergebnis kopieren'}
      </button>
      {/* Eine Meldung im Knopf lesen Vorleseprogramme nicht vor */}
      <span role="status" className="sr-only">{meldung}</span>
    </>
  )
}

function Kosten({ e, angenommen, warnungen, seite, onLand }: { e: Eckdaten; angenommen: boolean; warnungen: string[]; seite: string; onLand: (land: string) => void }) {
  const [ekProzent, setEkProzent] = useState(20)
  const [zins, setZins] = useState(4)
  const k = kosten(e, warnungen), ohneGrund = warnungen.includes('ohnegrund'), versteigerung = warnungen.includes('versteigerung')
  // Steuer, Notar und Makler hängen am Grundstück. Gehört es nicht dazu, lassen sie sich nicht ausrechnen.
  const darlehen = Math.max(0, (ohneGrund ? e.preis : k.gesamt) - (e.preis * ekProzent) / 100)
  return (
    <div className={KARTE} id="ce-kosten">
      <h2 className={`${H2} mb-2`}>Was die Immobilie wirklich kostet</h2>
      {ohneGrund && (
        <div className="text-sm text-ink-mid leading-relaxed space-y-2">
          <p>Der Preis gilt nur für das Haus. Dazu kommen:</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>das Grundstück mit Grunderwerbsteuer, Notar und Grundbuch</li>
            <li>Baunebenkosten, etwa für Erdarbeiten, Anschlüsse und Vermessung</li>
          </ul>
          <p>Bekommen Sie Haus und Grundstück als Paket, zahlen Sie die Grunderwerbsteuer auch auf das Haus. <a href={`${seite}/blog/grunderwerbsteuer-2026-bundeslaender`} className={LINK}>Wann das gilt</a></p>
        </div>
      )}
      {!e.land && !ohneGrund && (
        <div className="mb-3">
          <label htmlFor="ce-land" className="block text-sm text-ink mb-1.5">In welchem Bundesland liegt die Immobilie? Davon hängt die Grunderwerbsteuer ab.</label>
          <select id="ce-land" value="" onChange={(ev) => onLand(ev.target.value)} className="w-full bg-cream border border-gold rounded-lg px-3 py-2.5 text-sm text-ink focus:outline-none focus:border-green">
            <option value="" disabled>Bitte wählen</option>
            {GREST.map((g) => <option key={g.land} value={g.land}>{g.land}</option>)}
          </select>
        </div>
      )}
      {e.land && !ohneGrund && (
        <>
          <Row label="Grunderwerbsteuer" sub={`${e.land}, ${pct(grestSatzFor(e.land))}`} value={eur(k.grest)} />
          {versteigerung ? <Row label="Gericht und Grundbuch" sub="rund 0,7 % des Gebots" value={eur(k.notar)} /> : <Row label="Notar und Grundbuch" sub="ca. 2 % des Kaufpreises" value={eur(k.notar)} />}
          {k.makler > 0 && <Row label="Maklerprovision" sub={pct(e.provision) + (angenommen ? ', der übliche Satz. Im Angebot haben wir keinen gefunden.' : '')} value={eur(k.makler)} />}
          <Row label="Gesamtkosten des Kaufs" sub={`${versteigerung ? 'Verkehrswert' : 'Kaufpreis'} plus ${eur(k.neben)} Nebenkosten`} value={eur(k.gesamt)} strong />
        </>
      )}
      {(e.land || ohneGrund) && (
        <>
          <div className="grid sm:grid-cols-2 gap-4 mt-4 pt-4 border-t border-ink/10">
            <Field label="Eigenkapital (Anteil am Kaufpreis)" value={ekProzent} onChange={setEkProzent} suffix="%" max={100} />
            <Field label="Sollzins" value={zins} onChange={setZins} suffix="%" step={0.1} max={15} />
          </div>
          <Row label={ohneGrund ? 'Monatsrate nur für das Haus' : 'Monatsrate'} sub={`Darlehen ${eur(darlehen)}, anfängliche Tilgung 2 %`} value={eur((darlehen * (zins + 2)) / 100 / 12)} strong />
        </>
      )}
    </div>
  )
}

function FehlendeAngaben({ e, fehlt, von, ausText, warnungen, ortsname, tipp }: { e: Eckdaten; fehlt: Pruefpunkt[]; von: number; ausText: boolean; warnungen: string[]; ortsname?: string; tipp?: string }) {
  const ohneGrund = warnungen.includes('ohnegrund')
  const { kopieren, kopiert, fehler } = useKopie(anfrage(fehlt.map((p) => p.frage), e, ortsname, imBau(e.baujahr, ohneGrund)))
  // Bei einer Versteigerung gibt es niemanden, den man anschreiben könnte
  const wen = warnungen.includes('versteigerung') ? undefined : ohneGrund ? 'Anbieter' : 'Makler'
  return (
    <div className={KARTE} id="ce-fehlt">
      <h2 className={`${H2} mb-1`}>
        {fehlt.length === 0 ? 'Die wichtigsten Angaben sind da' : `${fehlt.length} von ${von} wichtigen Angaben ${fehlt.length === 1 ? 'fehlt' : 'fehlen'}`}
      </h2>
      {ausText && fehlt.length > 0 && <p className="text-[13px] text-ink-light leading-relaxed">Diese Punkte haben wir im Text nicht gefunden.{tipp && ` ${tipp}`}</p>}
      {fehlt.length > 0 ? (
        <>
          <ul className="space-y-3 mt-3">
            {fehlt.map((p) => (
              <li key={p.id} className="border-l-2 border-gold pl-3">
                <div className="text-sm font-medium text-ink">{p.label}</div>
                <p className="text-[13px] text-ink-mid leading-relaxed">{p.warum}</p>
                {wen && <p className="text-[13px] text-green leading-relaxed mt-0.5">Frage an den {wen}: „{p.frage}“</p>}
              </li>
            ))}
          </ul>
          {!wen && <p className="text-sm text-ink-mid leading-relaxed mt-4">Schauen Sie im Gutachten nach. Meist finden Sie es bei der Bekanntmachung auf <a href="https://www.zvg-portal.de" target="_blank" rel="noopener noreferrer" className={LINK}>zvg-portal.de</a>.</p>}
          {wen && <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-4">
            <button type="button" onClick={kopieren} className="border border-green text-green font-medium text-sm px-5 py-2.5 rounded-lg hover:bg-green/5 transition-colors">
              Fragen als Nachricht kopieren
            </button>
            <span role="status" className="text-sm text-ink-mid">
              {kopiert && `Kopiert. Jetzt beim ${wen} einfügen.`}
              {fehler && 'Das hat nicht geklappt. Bitte markieren Sie die Fragen von Hand.'}
            </span>
          </div>}
        </>
      ) : (
        <p className="text-sm text-ink-mid leading-relaxed">Gute Grundlage. Entscheidend ist jetzt, ob Preis, Lage und Zustand zusammenpassen.</p>
      )}
      {e.baujahr && jahrHinweis(e.baujahr) && <p className="text-sm text-ink-mid leading-relaxed mt-4 pt-3 border-t border-ink/10">{jahrHinweis(e.baujahr)}</p>}
    </div>
  )
}

export default function CheckErgebnis({ e, da, ausText = false, warnzeichen = [], floskeln = [], stellen = [], ortsname, provisionAngenommen = false, seite = '', bestellung = 'analyse-form', quelle, tipp, onLand }: {
  e: Eckdaten
  /** Angaben, die im Exposé stehen */
  da: Punkt[]
  ausText?: boolean
  warnzeichen?: Warnzeichen[]
  floskeln?: Floskel[]
  stellen?: Stelle[]
  ortsname?: string
  /** Das Angebot nennt keine Provision, gerechnet wird mit dem üblichen Satz */
  provisionAngenommen?: boolean
  /** Vorsatz für Links, in der Erweiterung https://immopruef.de */
  seite?: string
  /** So öffnet sich das Bestellformular: angebot=<Link>, analyse-upload oder analyse-form */
  bestellung?: string
  /** Adresse des Angebots, steht im kopierten Ergebnis */
  quelle?: string
  /** Hinweis, wenn eine Angabe doch auf der Seite steht */
  tipp?: string
  onLand: (land: string) => void
}) {
  const warnungen = warnzeichen.map((w) => w.id)
  const punkte = punkteFuer(e.art, ausText, e.baujahr, warnungen.includes('ohnegrund'))
  const fehlt = offenePunkte(punkte, e.baujahr ? [...da, 'baujahr'] : da)
  const klartext = floskeln.slice(0, 5)
  const stand = useVergleich(e, stellen, onLand)
  const text = zusammenfassung(e, {
    ort: ortsname, auffaellig: warnzeichen.map((w) => w.titel), fehlt: fehlt.map((p) => p.label), quelle, warnungen,
    vergleich: ohneBoden(warnungen) ? null : stand.v,
  })
  const weitere = warnzeichen.length - 1
  const ziele = [
    warnzeichen.length > 0 && { id: 'ce-auffaellig', text: warnzeichen[0].titel + (weitere > 0 ? ` und ${weitere} ${weitere === 1 ? 'weiterer Punkt' : 'weitere Punkte'}` : '') },
    fehlt.length > 0 && { id: 'ce-fehlt', text: fehlt.length === 1 ? '1 Angabe fehlt' : `${fehlt.length} Angaben fehlen` },
    klartext.length > 0 && { id: 'ce-klartext', text: klartext.length === 1 ? '1 Floskel übersetzt' : `${klartext.length} Floskeln übersetzt` },
    { id: 'ce-kosten', text: 'Nebenkosten und Rate' },
  ].filter((z) => !!z)
  return (
    // Auf der Website verdeckt die feste Kopfzeile den Anfang, in der Erweiterung gibt es keine
    <div className={`space-y-4 ${seite ? '[&>[id]]:scroll-mt-3' : '[&>[id]]:scroll-mt-20'}`}>
      <Ueberblick ziele={ziele}><ErgebnisKopieren text={text} /></Ueberblick>
      <PreisImVergleich e={e} stand={stand} stellen={stellen} ortsname={ortsname} warnungen={warnungen} seite={seite} />

      {/* Das Ergebnis ist am Handy gut vier Bildschirme lang, der Kasten am Ende käme für viele zu spät. */}
      {!seite && (
        <div className="bg-white border border-green/40 rounded-xl px-5 py-4 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <p className="text-sm text-ink leading-relaxed">Der Sofort-Check vergleicht nur mit Durchschnittswerten. Die Analyse bewertet auch Lage, Energie und Risiken.</p>
          <a href={`/#${bestellung}`} onClick={() => track('check_zur_analyse')} className="mt-3 sm:mt-0 inline-block shrink-0 bg-green text-cream font-medium text-sm px-5 py-3 rounded-lg hover:bg-green-mid transition-colors whitespace-nowrap">{`Analyse starten, ab ${PREIS.einzel}`}</a>
        </div>
      )}

      {warnzeichen.length > 0 && (
        <div className={KARTE} id="ce-auffaellig">
          <h2 className={`${H2} mb-3`}>Das fällt im Text auf</h2>
          <ul className="space-y-3">
            {warnzeichen.map((w) => (
              <li key={w.id} className="border-l-2 border-green-mid pl-3">
                <div className="text-sm font-medium text-ink">{w.titel}</div>
                {w.stelle && <p className="text-[13px] text-ink leading-relaxed break-words">„{w.stelle}“</p>}
                <p className="text-[13px] text-ink-mid leading-relaxed">{w.text} <a href={`${seite}/blog/${w.artikel}`} className={LINK}>Mehr dazu</a></p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {klartext.length > 0 && (
        <div className={KARTE} id="ce-klartext">
          <h2 className={`${H2} mb-1`}>Maklersprache im Klartext</h2>
          <p className="text-[13px] text-ink-light mb-3">Das kann hinter den Floskeln stecken. Ob es hier stimmt, klärt Ihre Nachfrage.</p>
          <Klartext floskeln={klartext} />
          <p className="text-[13px] mt-3"><a href={`${seite}/blog/maklersprache-glossar`} className={LINK}>Alle 50 Begriffe</a></p>
        </div>
      )}

      <FehlendeAngaben e={e} fehlt={fehlt} von={punkte.length} ausText={ausText} warnungen={warnungen} ortsname={ortsname} tipp={tipp} />
      <Kosten e={e} angenommen={provisionAngenommen} warnungen={warnungen} seite={seite} onLand={onLand} />

      <div className="bg-green text-cream rounded-xl p-6">
        <h2 className="font-display text-xl font-medium mb-2">Passt der Preis zu Zustand und Lage?</h2>
        <p className="text-cream/80 text-sm leading-relaxed mb-4">
          Der Sofort-Check kennt nur Durchschnittswerte. Die ImmoPrüf-Analyse liest das ganze Exposé, vergleicht den Preis
          mit regionalen Daten aus dem Internet, bewertet Standort, Energie und Risiken und schreibt Ihnen das Anschreiben
          für die Verhandlung.
          {bestellung === 'analyse-upload' && ' Das Angebot laden Sie dort als PDF oder Foto hoch. Ein PDF bekommen Sie über „Drucken“ und „Als PDF speichern“.'}
        </p>
        <div className="flex flex-wrap gap-3">
          <a href={`${seite}/#${bestellung}`} onClick={() => track('check_zur_analyse')} className="inline-block bg-cream text-green font-medium text-sm px-6 py-3 rounded-lg hover:bg-cream/90 transition-colors">
            {/* In der Erweiterung ohne Preis: Dort laufen alte Fassungen noch lange weiter. */}
            {seite ? 'Analyse starten' : `Analyse starten, ab ${PREIS.einzel}`}
          </a>
          <a href={`${seite}/beispiel-analyse`} className="inline-block border border-cream/40 text-cream text-sm px-6 py-3 rounded-lg hover:bg-cream/10 transition-colors">
            Beispiel ansehen
          </a>
        </div>
      </div>
    </div>
  )
}
