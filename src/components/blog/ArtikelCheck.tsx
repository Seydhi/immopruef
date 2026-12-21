import { useId, useState, type ReactNode } from 'react'
import { Field, Row } from '../calcUi'
import { eur } from '../../lib/kaufnebenkosten'
import { track } from '../../lib/track'
import {
  absageKosten, leistbarerKaufpreis, MASSNAHMEN, pruefeHausgeld, sanierungskosten, type HausgeldStufe,
} from '../../lib/artikelrechner'

// Kleine Rechner direkt unter der Kurzantwort. Sie beantworten die Frage, mit der die meisten auf
// den Artikel kommen, und geben ihre Werte an den kostenlosen Check weiter. Alles läuft im Browser.

const chip = (aktiv: boolean) =>
  `px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors ${aktiv ? 'bg-green text-cream border-green' : 'bg-white text-ink-mid border-ink/15 hover:border-green/50'}`

/** Setzt den Wert und zählt einmal je Seitenaufruf, dass der Rechner benutzt wurde. */
function mitZaehlung<T>(setzen: (wert: T) => void) {
  return (wert: T) => {
    track('artikel_rechner')
    setzen(wert)
  }
}

const jeQm = (n: number) =>
  `${n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0€/m²`

const tausend = (n: number) => eur(Math.round(n / 1000) * 1000)

/** „240 bis 360 €“: die Einheit steht nur einmal */
const spanne = (von: number, bis: number) => `${Math.round(von).toLocaleString('de-DE')} bis ${eur(bis)}`

/** Werte stehen hinter dem #, werden also nie an den Server übertragen. */
const zumCheck = (werte: Record<string, string | number>) => {
  const p = new URLSearchParams(Object.entries(werte).map(([k, v]) => [k, String(v)])).toString()
  return `/kostenloser-expose-check${p ? `#${p}` : ''}`
}

function Rahmen({ titel, einleitung, children, frage, werte = {} }: {
  titel: string; einleitung: string; children: ReactNode; frage: string; werte?: Record<string, string | number>
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className="mb-8 bg-white border border-gold/40 rounded-xl p-5 shadow-sm">
      <h2 id={id} className="font-display text-xl font-semibold text-ink leading-snug mb-1">{titel}</h2>
      <p className="text-ink-mid text-sm leading-relaxed mb-4">{einleitung}</p>
      {children}
      <div className="mt-4 pt-4 border-t border-ink/10">
        <p className="text-sm text-ink leading-relaxed mb-3">{frage}</p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <a
            href={zumCheck(werte)}
            onClick={() => track('artikel_zum_check')}
            className="inline-block bg-green text-cream font-medium text-sm px-5 py-2.5 rounded-lg hover:bg-green-mid transition-colors"
          >
            Kostenlos weiterprüfen
          </a>
          <a
            href="/expose-pruefen-lassen"
            onClick={() => track('artikel_zur_analyse')}
            className="text-sm text-green underline underline-offset-2 hover:text-green-mid"
          >
            Exposé auswerten lassen, ab 19&nbsp;€
          </a>
        </div>
      </div>
    </section>
  )
}

// ─── Hausgeld ───

const STUFEN: Record<HausgeldStufe, { titel: string; text: string; farbe: string }> = {
  'sehr-niedrig': {
    titel: 'Verdächtig niedrig', farbe: 'text-red-700',
    text: 'Meist fließt dann zu wenig in die Rücklage, und später droht eine Sonderumlage. Lassen Sie sich Kontostand und Protokolle zeigen.',
  },
  niedrig: {
    titel: 'Eher niedrig', farbe: 'text-amber-800',
    text: 'Plausibel bei einem jungen, einfachen Haus ohne Aufzug. Fragen Sie, wie viel davon in die Rücklage geht.',
  },
  normal: {
    titel: 'Im üblichen Bereich', farbe: 'text-green',
    text: 'Fragen Sie trotzdem, wie viel davon in die Rücklage geht und wie hoch ihr Kontostand ist.',
  },
  erhoeht: {
    titel: 'Erhöht', farbe: 'text-amber-800',
    text: 'Aufzug, Tiefgarage oder eine hohe Rücklage erklären das oft. Trifft nichts davon zu, prüfen Sie die Abrechnung.',
  },
  hoch: {
    titel: 'Hoch', farbe: 'text-red-700',
    text: 'Lassen Sie sich die letzte Abrechnung Posten für Posten erklären und fragen Sie nach geplanten Sanierungen.',
  },
}

const BAUJAHRE = [
  { jahr: 1985, label: 'bis 1990' },
  { jahr: 2000, label: '1991 bis 2009' },
  { jahr: 2015, label: 'ab 2010' },
]

function HausgeldCheck() {
  const [hausgeld, setHausgeld] = useState(320)
  const [flaeche, setFlaeche] = useState(80)
  const [baujahr, setBaujahr] = useState(1985)
  const [heizungDrin, setHeizungDrin] = useState(true)
  const r = pruefeHausgeld({ hausgeld, flaeche, baujahr, heizungDrin })
  const stufe = r && STUFEN[r.stufe]

  return (
    <Rahmen
      titel="Hausgeld-Rechner: Ist Ihr Wert normal?"
      einleitung="Tragen Sie die Zahlen aus dem Exposé oder der Abrechnung ein. Die Eingaben bleiben in Ihrem Browser."
      frage="Passt auch der Kaufpreis? Der kostenlose Check zeigt Quadratmeterpreis, Nebenkosten, Monatsrate und welche Angaben im Exposé fehlen."
      werte={{ art: 'wohnung', ...(flaeche > 0 ? { flaeche } : {}) }}
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Hausgeld im Monat" value={hausgeld} onChange={mitZaehlung(setHausgeld)} suffix="€" step={10} />
        <Field label="Wohnfläche" value={flaeche} onChange={mitZaehlung(setFlaeche)} suffix="m²" />
      </div>
      <fieldset className="mt-4">
        <legend className="text-[13px] font-medium text-ink-mid mb-1.5">Baujahr des Hauses</legend>
        <div className="flex flex-wrap gap-2">
          {BAUJAHRE.map((b) => (
            <button key={b.jahr} type="button" className={chip(baujahr === b.jahr)} aria-pressed={baujahr === b.jahr} onClick={() => mitZaehlung(setBaujahr)(b.jahr)}>
              {b.label}
            </button>
          ))}
        </div>
      </fieldset>
      <label className="flex items-center gap-2 mt-4 text-sm text-ink-mid">
        <input type="checkbox" checked={heizungDrin} onChange={(e) => mitZaehlung(setHeizungDrin)(e.target.checked)} className="w-4 h-4 accent-green shrink-0" />
        Heizung ist im Hausgeld enthalten
      </label>

      <div aria-live="polite" className="[&>div:last-child]:border-b-0">
        {r && stufe && (
          <>
            <div className="mt-4 bg-cream rounded-lg p-4">
              <div className="flex flex-wrap items-baseline gap-x-3">
                <span className="font-display text-2xl font-semibold text-ink tabular-nums">{jeQm(r.jeQm)}</span>
                <span className={`font-medium ${stufe.farbe}`}>{stufe.titel}</span>
              </div>
              <p className="text-sm text-ink-mid leading-relaxed mt-1">{stufe.text}</p>
            </div>
            <Row
              label={`Üblich bei ${flaeche.toLocaleString('de-DE')}\u00a0m²`}
              sub={`${jeQm(r.von / flaeche)} bis ${jeQm(r.bis / flaeche)}${heizungDrin ? '' : ', ohne Heizung'}`}
              value={spanne(r.von, r.bis)}
            />
            <Row label="Richtwert für die Rücklage" sub={`${jeQm(r.satz)}, im Hausgeld enthalten`} value={eur(r.ruecklage)} />
          </>
        )}
      </div>
    </Rahmen>
  )
}

// ─── Leistbarer Kaufpreis ───

function BudgetCheck() {
  const [netto, setNetto] = useState(4000)
  const [eigenkapital, setEigenkapital] = useState(50000)
  const r = leistbarerKaufpreis(netto, eigenkapital)
  const preis = Math.round(r.kaufpreis / 1000) * 1000

  return (
    <Rahmen
      titel="Rechner: Ihr möglicher Kaufpreis"
      einleitung="Zwei Zahlen genügen. Die Eingaben bleiben in Ihrem Browser."
      frage="Schon ein Angebot in dieser Preisklasse? Der kostenlose Check zeigt Quadratmeterpreis, Nebenkosten in Ihrem Bundesland und welche Angaben im Exposé fehlen."
      werte={preis >= 1000 ? { preis } : {}}
    >
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
        <Field label="Haushaltsnetto im Monat" value={netto} onChange={mitZaehlung(setNetto)} suffix="€" step={100} />
        <Field label="Eigenkapital" value={eigenkapital} onChange={mitZaehlung(setEigenkapital)} suffix="€" step={5000} />
      </div>
      <div aria-live="polite">
        <div className="mt-4 bg-cream rounded-lg p-4">
          <div className="text-[13px] text-ink-mid">Möglicher Kaufpreis</div>
          <div className="font-display text-2xl font-semibold text-green tabular-nums">rund {eur(preis)}</div>
        </div>
        <Row label="Monatsrate" sub="35 % vom Netto" value={eur(r.rate)} />
        <Row label="Darlehen" sub="4 % Zins und 2 % Tilgung" value={tausend(r.darlehen)} />
        <Row label="Kaufnebenkosten" sub="10,6 % vom Kaufpreis, schon abgezogen" value={tausend(r.nebenkosten)} />
      </div>
      <p className="text-[13px] text-ink-mid leading-relaxed mt-3">
        Genauer mit Bundesland, Makler und laufenden Kosten rechnet der{' '}
        <a href="/budgetrechner" className="text-green underline underline-offset-2 hover:text-green-mid">Budgetrechner</a>.
      </p>
    </Rahmen>
  )
}

// ─── Sanierungskosten ───

function SanierungsCheck() {
  const [flaeche, setFlaeche] = useState(140)
  const [gewaehlt, setGewaehlt] = useState<string[]>(['fenster', 'bad', 'elektrik'])
  const r = sanierungskosten(gewaehlt, flaeche)
  const umschalten = (id: string) =>
    mitZaehlung(setGewaehlt)(gewaehlt.includes(id) ? gewaehlt.filter((g) => g !== id) : [...gewaehlt, id])

  return (
    <Rahmen
      titel="Sanierungskosten überschlagen"
      einleitung="Wählen Sie, was am Haus gemacht werden muss. Die Eingaben bleiben in Ihrem Browser."
      frage="Haus schon gefunden? Der kostenlose Check zeigt, was der Kauf insgesamt kostet und welche Angaben zum Zustand im Exposé fehlen."
      werte={{ art: 'haus', ...(flaeche > 0 ? { flaeche } : {}) }}
    >
      <div className="max-w-[220px]">
        <Field label="Wohnfläche" value={flaeche} onChange={mitZaehlung(setFlaeche)} suffix="m²" step={5} />
      </div>
      <div className="flex flex-wrap gap-2 mt-4" role="group" aria-label="Maßnahmen">
        {MASSNAHMEN.map((m) => (
          <button key={m.id} type="button" className={chip(gewaehlt.includes(m.id))} aria-pressed={gewaehlt.includes(m.id)} onClick={() => umschalten(m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      <div className="mt-4 bg-cream rounded-lg p-4" aria-live="polite">
        {r.bis > 0 ? (
          <>
            <div className="text-[13px] text-ink-mid">Voraussichtliche Kosten</div>
            <div className="font-display text-2xl font-semibold text-ink tabular-nums">{spanne(r.von, r.bis)}</div>
            <p className="text-sm text-ink-mid leading-relaxed mt-1">
              Mit 15&nbsp;% Reserve für Überraschungen sollten Sie bis zu {eur(r.mitPuffer)} einplanen.
            </p>
          </>
        ) : (
          <p className="text-sm text-ink-mid">Wählen Sie mindestens eine Maßnahme aus.</p>
        )}
      </div>
      <p className="text-[13px] text-ink-mid leading-relaxed mt-3">
        Grundlage sind die Spannen aus der Tabelle unten für 140&nbsp;m². Bad und Wärmepumpe rechnen wir als Festbetrag, alles andere nach Wohnfläche.
      </p>
    </Rahmen>
  )
}

// ─── Absage vor dem Notartermin ───

function AbsageCheck() {
  const [preis, setPreis] = useState(350000)
  const r = absageKosten(preis)

  return (
    <Rahmen
      titel="Was kostet Ihre Absage?"
      einleitung="Tragen Sie den Kaufpreis ein. Die Eingabe bleibt in Ihrem Browser."
      frage="Sie zögern wegen Preis oder Zustand? Der kostenlose Check zeigt Quadratmeterpreis, Gesamtkosten und die offenen Fragen, bevor Sie sich entscheiden."
      werte={preis >= 1000 ? { preis } : {}}
    >
      <div className="max-w-[260px]">
        <Field label="Kaufpreis" value={preis} onChange={mitZaehlung(setPreis)} suffix="€" step={10000} />
      </div>
      <div className="mt-3" aria-live="polite">
        <Row label="Termin nur verschieben" sub="der Kauf findet später statt" value="0 €" />
        <Row label="Absage vor dem Entwurf" sub="ohne Beratung durch den Notar" value={r.vorEntwurf.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })} />
        <Row label="Absage nach dem fertigen Entwurf" sub="Entwurf ist vollständig verschickt" value={`rund\u00a0${eur(r.nachEntwurf)}`} strong />
      </div>
      <p className="text-[13px] text-ink-mid leading-relaxed mt-2">
        Notargebühren nach dem GNotKG mit 19&nbsp;% Umsatzsteuer, ohne Auslagen. Zahlen muss, wer den Entwurf beauftragt hat.
      </p>
    </Rahmen>
  )
}

// ─── Nachricht an den Makler ───

type Lage = 'anfrage' | 'besichtigung' | 'letzter'

const LAGEN: { id: Lage; label: string }[] = [
  { id: 'anfrage', label: 'Nach der Anfrage' },
  { id: 'besichtigung', label: 'Nach der Besichtigung' },
  { id: 'letzter', label: 'Letzter Versuch' },
]

function nachricht(lage: Lage, objekt: string, finanzierung: boolean): { betreff: string; text: string } {
  // In Anführungszeichen gesetzt, damit der Satz mit jedem Titel stimmt
  const o = objekt.trim() || '[Titel oder Adresse]'
  const bank = finanzierung ? ' Die Finanzierung ist mit meiner Bank besprochen.' : ''
  if (lage === 'besichtigung') {
    return {
      betreff: `Nach der Besichtigung: ${o}`,
      text: `Guten Tag,

vielen Dank für die Besichtigung am [Datum]. Ich interessiere mich weiter für Ihr Angebot „${o}“.${bank}

Für meine Entscheidung brauche ich noch den Grundbuchauszug, den Energieausweis und eine Liste der letzten Modernisierungen. Können Sie mir die Unterlagen schicken?

Wie ist der Stand, und bis wann soll die Entscheidung fallen?

Sie erreichen mich unter [Telefonnummer], am besten [Uhrzeit].

Viele Grüße
[Name]`,
    }
  }
  if (lage === 'letzter') {
    return {
      betreff: `Letzte Nachfrage: ${o}`,
      text: `Guten Tag,

ich interessiere mich für Ihr Angebot „${o}“ und habe Ihnen schon zweimal geschrieben. Ist die Immobilie noch zu haben?${bank}

Wenn ich bis [Datum] nichts von Ihnen höre, gehe ich davon aus, dass sie vergeben ist. Wird sie später wieder frei, freue ich mich über einen Anruf unter [Telefonnummer].

Viele Grüße
[Name]`,
    }
  }
  return {
    betreff: `Nachfrage: ${o}`,
    text: `Guten Tag,

ich interessiere mich für Ihr Angebot „${o}“ und habe Ihnen am [Datum] geschrieben. Ist die Immobilie noch verfügbar?${bank}

Für eine Besichtigung passt mir zum Beispiel [Tag und Uhrzeit] oder [Tag und Uhrzeit].

Falls schon jemand anderes den Zuschlag hat, genügt mir eine kurze Nachricht. Sie erreichen mich unter [Telefonnummer], am besten [Uhrzeit].

Viele Grüße
[Name]`,
  }
}

function NachfassNachricht() {
  const id = useId()
  const [lage, setLage] = useState<Lage>('anfrage')
  const [objekt, setObjekt] = useState('')
  const [finanzierung, setFinanzierung] = useState(true)
  const [kopiert, setKopiert] = useState<'ja' | 'nein' | null>(null)
  const n = nachricht(lage, objekt, finanzierung)

  const kopieren = async () => {
    track('artikel_rechner')
    try {
      await navigator.clipboard.writeText(n.text)
      setKopiert('ja')
    } catch {
      setKopiert('nein')
    }
  }
  const aendern = <T,>(setzen: (wert: T) => void) => (wert: T) => {
    setKopiert(null)
    mitZaehlung(setzen)(wert)
  }

  return (
    <Rahmen
      titel="Fertige Nachricht an den Makler"
      einleitung="Wählen Sie Ihre Lage, kopieren Sie den Text und ergänzen Sie die Angaben in Klammern."
      frage="Nutzen Sie die Wartezeit: Der kostenlose Check zeigt, welche Angaben im Exposé fehlen, und formuliert die passenden Fragen für Ihre nächste Nachricht."
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="Ihre Lage">
        {LAGEN.map((l) => (
          <button key={l.id} type="button" className={chip(lage === l.id)} aria-pressed={lage === l.id} onClick={() => aendern(setLage)(l.id)}>
            {l.label}
          </button>
        ))}
      </div>
      <label htmlFor={id} className="block text-[13px] font-medium text-ink-mid mt-4 mb-1.5">Titel oder Adresse der Immobilie</label>
      <input
        id={id}
        type="text"
        maxLength={80}
        value={objekt}
        onChange={(e) => aendern(setObjekt)(e.target.value)}
        placeholder="z. B. 3-Zimmer-Wohnung, Lindenstraße 5"
        className="w-full border border-ink/20 rounded-lg px-3.5 py-2.5 text-sm bg-cream focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-colors"
      />
      <label className="flex items-center gap-2 mt-3 text-sm text-ink-mid">
        <input type="checkbox" checked={finanzierung} onChange={(e) => aendern(setFinanzierung)(e.target.checked)} className="w-4 h-4 accent-green shrink-0" />
        Finanzierung ist mit der Bank besprochen
      </label>
      <div className="mt-4 bg-cream rounded-lg p-4 text-sm text-ink leading-relaxed">
        <p className="break-words"><span className="text-ink-mid">Betreff:</span> {n.betreff}</p>
        <p className="whitespace-pre-line break-words mt-3">{n.text}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">
        <button type="button" onClick={() => void kopieren()} className="border border-green text-green font-medium text-sm px-5 py-2.5 rounded-lg hover:bg-green/5 transition-colors">
          Nachricht kopieren
        </button>
        <span role="status" className="text-sm text-ink-mid">
          {kopiert === 'ja' && 'Kopiert. Jetzt nur noch einfügen.'}
          {kopiert === 'nein' && 'Das hat nicht geklappt. Bitte markieren Sie den Text und kopieren Sie ihn von Hand.'}
        </span>
      </div>
    </Rahmen>
  )
}

/** Welcher Artikel welchen Rechner zeigt; die Slugs stehen in ARTIKEL_MIT_RECHNER. */
export default function ArtikelCheck({ slug }: { slug: string }) {
  switch (slug) {
    case 'hausgeld-pro-qm': return <HausgeldCheck />
    case 'wie-viel-haus-kann-ich-mir-leisten': return <BudgetCheck />
    case 'sanierungskosten-tabelle-2026': return <SanierungsCheck />
    case 'hauskauf-absagen-vor-notartermin': return <AbsageCheck />
    case 'keine-rueckmeldung-makler': return <NachfassNachricht />
    default: return null
  }
}
