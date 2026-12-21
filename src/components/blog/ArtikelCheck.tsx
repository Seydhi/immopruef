import { useState } from 'react'
import { Field, Row } from '../calcUi'
import { eur } from '../../lib/kaufnebenkosten'
import {
  absageKosten, leistbarerKaufpreis, MASSNAHMEN, pruefeHausgeld, sanierungskosten, type HausgeldStufe,
} from '../../lib/artikelrechner'
import { Auswahl, Chip, Hinweis, Rahmen } from './artikelCheckTeile'
import { centgenau, jeQm, mitZaehlung, spanne, tausend } from './artikelCheckHilfen'
import { ElternzeitCheck, KfwCheck, VorfaelligkeitsCheck, VormerkungCheck, ZinsbindungCheck, ZulagenCheck } from './ArtikelCheckKredit'
import { LaufendeKostenCheck, MietCheck, SonderumlageCheck } from './ArtikelCheckKosten'
import { ExposeCheckliste, NachfassNachricht, PromptBaukasten } from './ArtikelCheckText'

// Kleine Rechner direkt unter der Kurzantwort. Sie beantworten die Frage, mit der die meisten auf
// den Artikel kommen, und geben ihre Werte an den kostenlosen Check weiter. Alles läuft im Browser.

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
  { id: 1985, label: 'bis 1990' },
  { id: 2000, label: '1991 bis 2009' },
  { id: 2015, label: 'ab 2010' },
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
      <div className="mt-4">
        <Auswahl titel="Baujahr des Hauses" wert={baujahr} moeglich={BAUJAHRE} onChange={mitZaehlung(setBaujahr)} />
      </div>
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
      <Hinweis>
        Genauer mit Bundesland, Makler und laufenden Kosten rechnet der{' '}
        <a href="/budgetrechner" className="text-green underline underline-offset-2 hover:text-green-mid">Budgetrechner</a>.
      </Hinweis>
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
          <Chip key={m.id} aktiv={gewaehlt.includes(m.id)} onClick={() => umschalten(m.id)}>{m.label}</Chip>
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
      <Hinweis>
        Grundlage sind die Spannen aus der Tabelle unten für 140&nbsp;m². Bad und Wärmepumpe rechnen wir als Festbetrag, alles andere nach Wohnfläche.
      </Hinweis>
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
        <Row label="Absage vor dem Entwurf" sub="ohne Beratung durch den Notar" value={centgenau(r.vorEntwurf)} />
        <Row label="Absage nach dem fertigen Entwurf" sub="Entwurf ist vollständig verschickt" value={`rund\u00a0${eur(r.nachEntwurf)}`} strong />
      </div>
      <Hinweis>
        Notargebühren nach dem GNotKG mit 19&nbsp;% Umsatzsteuer, ohne Auslagen. Zahlen muss, wer den Entwurf beauftragt hat.
      </Hinweis>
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
    case 'zinsbindung-10-oder-15-jahre': return <ZinsbindungCheck />
    case 'vorfaelligkeitsentschaedigung': return <VorfaelligkeitsCheck />
    case 'auflassungsvormerkung-erklaert': return <VormerkungCheck />
    case 'bausparvertrag-immobilienkauf': return <ZulagenCheck />
    case 'kfw-wohneigentum-familien-2026': return <KfwCheck />
    case 'was-im-expose-fehlt': return <ExposeCheckliste />
    case 'chatgpt-expose-pruefen': return <PromptBaukasten />
    case 'immobilienkauf-mit-familie': return <ElternzeitCheck />
    case 'wohnung-kaufen-vermieten-kapitalanlage': return <MietCheck />
    case 'hausgeld-ruecklagen-sonderumlage': return <SonderumlageCheck />
    case 'nebenkosten-laufende-kosten': return <LaufendeKostenCheck />
    default: return null
  }
}
