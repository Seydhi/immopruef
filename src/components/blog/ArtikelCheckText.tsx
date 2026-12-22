// Textvorlagen zum Kopieren: Nachrichten an den Makler und ein Prompt für KI-Chatbots
import { useState } from 'react'
import { Auswahl, Chip, KopierText, Rahmen, Textfeld } from './artikelCheckTeile'
import { mitZaehlung } from './artikelCheckHilfen'

// ─── Keine Rückmeldung vom Makler ───

type Lage = 'anfrage' | 'besichtigung' | 'letzter'

const LAGEN: { id: Lage; label: string }[] = [
  { id: 'anfrage', label: 'Nach der Anfrage' },
  { id: 'besichtigung', label: 'Nach der Besichtigung' },
  { id: 'letzter', label: 'Letzter Versuch' },
]

const TITEL_ODER_ADRESSE = '[Titel oder Adresse]'

function nachricht(lage: Lage, objekt: string, finanzierung: boolean): { betreff: string; text: string } {
  // In Anführungszeichen gesetzt, damit der Satz mit jedem Titel stimmt
  const o = objekt.trim() || TITEL_ODER_ADRESSE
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

export function NachfassNachricht() {
  const [lage, setLage] = useState<Lage>('anfrage')
  const [objekt, setObjekt] = useState('')
  const [finanzierung, setFinanzierung] = useState(true)
  const n = nachricht(lage, objekt, finanzierung)

  return (
    <Rahmen
      titel="Fertige Nachricht an den Makler"
      einleitung="Wählen Sie Ihre Lage, kopieren Sie den Text und ergänzen Sie die Angaben in Klammern."
      frage="Nutzen Sie die Wartezeit: Der kostenlose Check zeigt, welche Angaben im Exposé fehlen, und formuliert die passenden Fragen für Ihre nächste Nachricht."
    >
      <div className="flex flex-wrap gap-2" role="group" aria-label="Ihre Lage">
        {LAGEN.map((l) => (
          <Chip key={l.id} aktiv={lage === l.id} onClick={() => mitZaehlung(setLage)(l.id)}>{l.label}</Chip>
        ))}
      </div>
      <Textfeld label="Titel oder Adresse der Immobilie" wert={objekt} onChange={mitZaehlung(setObjekt)} platzhalter="z. B. 3-Zimmer-Wohnung, Lindenstraße 5" />
      <label className="flex items-center gap-2 mt-3 text-sm text-ink-mid">
        <input type="checkbox" checked={finanzierung} onChange={(e) => mitZaehlung(setFinanzierung)(e.target.checked)} className="w-4 h-4 accent-green shrink-0" />
        Finanzierung ist mit der Bank besprochen
      </label>
      <KopierText betreff={n.betreff} text={n.text} knopf="Nachricht kopieren" />
    </Rahmen>
  )
}

// ─── Was im Exposé fehlt ───

type Art = 'wohnung' | 'haus'

const ARTEN: { id: Art; label: string }[] = [
  { id: 'wohnung', label: 'Eigentumswohnung' },
  { id: 'haus', label: 'Haus' },
]

const ANGABEN: { id: string; label: string; bitte: string; nur?: Art }[] = [
  { id: 'modernisierung', label: 'Modernisierungen mit Jahr', bitte: 'eine Liste der Modernisierungen mit Jahreszahl (Dach, Fenster, Heizung, Elektrik, Leitungen)' },
  { id: 'heizung', label: 'Alter der Heizung', bitte: 'das Baujahr der Heizung und das letzte Protokoll des Schornsteinfegers' },
  { id: 'energie', label: 'Kompletter Energieausweis', bitte: 'den vollständigen Energieausweis' },
  { id: 'flaeche', label: 'Wohnflächenberechnung', bitte: 'die Wohnflächenberechnung und den Grundriss mit Maßen' },
  { id: 'hausgeld', label: 'Aufteilung des Hausgelds', bitte: 'die letzte Hausgeldabrechnung und den aktuellen Wirtschaftsplan', nur: 'wohnung' },
  { id: 'ruecklage', label: 'Stand der Rücklage', bitte: 'den Stand der Erhaltungsrücklage', nur: 'wohnung' },
  { id: 'protokolle', label: 'Protokolle der Eigentümer', bitte: 'die Protokolle der letzten drei Eigentümerversammlungen', nur: 'wohnung' },
  { id: 'teilung', label: 'Teilungserklärung', bitte: 'die Teilungserklärung mit der Gemeinschaftsordnung', nur: 'wohnung' },
  { id: 'kosten', label: 'Laufende Kosten', bitte: 'die Kosten der letzten zwei Jahre für Heizung, Wasser, Grundsteuer und Versicherung', nur: 'haus' },
  { id: 'baulasten', label: 'Baulasten und Wegerechte', bitte: 'eine Auskunft zu Baulasten und Wegerechten', nur: 'haus' },
  { id: 'erschliessung', label: 'Erschließungskosten', bitte: 'einen Nachweis, dass die Erschließungskosten bezahlt sind', nur: 'haus' },
  { id: 'grundbuch', label: 'Grundbuchauszug', bitte: 'einen aktuellen Grundbuchauszug' },
  { id: 'mieter', label: 'Vermietet oder frei', bitte: 'die Angabe, ob die Immobilie vermietet ist oder wann sie frei wird' },
  { id: 'provision', label: 'Höhe der Provision', bitte: 'die Höhe der Käuferprovision einschließlich Mehrwertsteuer' },
]

export function ExposeCheckliste() {
  const [art, setArt] = useState<Art>('wohnung')
  const [objekt, setObjekt] = useState('')
  const [fehlt, setFehlt] = useState<string[]>(['modernisierung', 'heizung', 'ruecklage', 'protokolle'])
  const sichtbar = ANGABEN.filter((a) => !a.nur || a.nur === art)
  const gewaehlt = sichtbar.filter((a) => fehlt.includes(a.id))
  const umschalten = (id: string) => mitZaehlung(setFehlt)(fehlt.includes(id) ? fehlt.filter((f) => f !== id) : [...fehlt, id])
  const o = objekt.trim() || TITEL_ODER_ADRESSE

  return (
    <Rahmen
      titel="Was fehlt in Ihrem Exposé?"
      einleitung="Tippen Sie an, was nicht im Exposé steht. Daraus entsteht die fertige Nachricht an den Makler."
      frage="Oder Sie überlassen uns die Suche: Der kostenlose Check zeigt fehlende Angaben, die Auswertung liest das ganze Exposé und schreibt das Anschreiben dazu."
      werte={{ art }}
    >
      <Auswahl titel="Art der Immobilie" wert={art} moeglich={ARTEN} onChange={mitZaehlung(setArt)} />
      <fieldset className="mt-4">
        <legend className="text-[13px] font-medium text-ink-mid mb-1.5">Das fehlt</legend>
        <div className="flex flex-wrap gap-2">
          {sichtbar.map((a) => (
            <Chip key={a.id} aktiv={fehlt.includes(a.id)} onClick={() => umschalten(a.id)}>{a.label}</Chip>
          ))}
        </div>
      </fieldset>
      <Textfeld label="Titel oder Adresse der Immobilie" wert={objekt} onChange={mitZaehlung(setObjekt)} platzhalter="z. B. 3-Zimmer-Wohnung, Lindenstraße 5" />
      {gewaehlt.length > 0 ? (
        <KopierText
          betreff={`Fehlende Angaben: ${o}`}
          text={`Guten Tag,

vielen Dank für das Exposé „${o}“. Für meine Prüfung fehlen mir noch:

${gewaehlt.map((a) => `- ${a.bitte}`).join('\n')}

Können Sie mir das vor der Besichtigung schicken? Wenn etwas nicht vorliegt, genügt ein kurzer Hinweis.

Viele Grüße
[Name]`}
          knopf="Nachricht kopieren"
        />
      ) : (
        <p className="text-sm text-ink-mid mt-4">Wählen Sie mindestens eine Angabe aus.</p>
      )}
    </Rahmen>
  )
}

// ─── Prompt für ChatGPT, Claude und Gemini ───

type Zweck = 'selbst' | 'vermieten'

const ZWECKE: { id: Zweck; label: string }[] = [
  { id: 'selbst', label: 'Selbst einziehen' },
  { id: 'vermieten', label: 'Vermieten' },
]

function prompt(art: Art, zweck: Zweck, ort: string): string {
  const o = ort.trim() || '[Ort und Bundesland]'
  const wohnung = art === 'wohnung'
  const schritte = [
    `Lies das Exposé und trage in eine Tabelle ein: Kaufpreis, Wohnfläche, Baujahr, Energieklasse, Heizung mit Baujahr, Modernisierungen mit Jahr${wohnung ? ', Hausgeld, Stand der Rücklage' : ', Grundstücksgröße'}, Provision. Steht etwas nicht darin, schreibe „fehlt“. Rate nicht.`,
    'Rechne den Preis je m² und die Kaufnebenkosten für das Bundesland aus. Zeige den Rechenweg.',
    `Suche im Internet nach dem Bodenrichtwert und nach aktuellen Vergleichsangeboten für ${o}. Nenne zu jeder Zahl die Quelle mit Link und Datum. Findest du nichts, sage das.`,
    ...(zweck === 'vermieten'
      ? ['Rechne die Brutto- und die Nettomietrendite aus. Nutze dafür nur eine Miete, die im Exposé steht oder die du mit einer Quelle belegst.']
      : []),
    'Nenne Formulierungen im Exposé, die etwas offen lassen oder beschönigen, und erkläre, was dahinterstecken kann.',
    'Schreibe zehn Fragen an den Makler, die wichtigste zuerst.',
  ]
  return `Du hilfst mir als Käufer, ein Immobilienangebot in Deutschland zu prüfen. Es geht um ${wohnung ? 'eine Eigentumswohnung' : 'ein Haus'} in ${o}. Ich will ${zweck === 'selbst' ? 'selbst einziehen' : 'vermieten'}. Das Exposé hänge ich als PDF an.

Arbeite in dieser Reihenfolge:
${schritte.map((s, i) => `${i + 1}. ${s}`).join('\n')}

Trenne in jeder Antwort klar: Was steht im Exposé, was ist mit einer Quelle belegt, was schätzt du selbst?`
}

export function PromptBaukasten() {
  const [art, setArt] = useState<Art>('wohnung')
  const [zweck, setZweck] = useState<Zweck>('selbst')
  const [ort, setOrt] = useState('')

  return (
    <Rahmen
      titel="Fertiger Prompt für ChatGPT, Claude und Gemini"
      einleitung="Drei Angaben genügen. Kopieren Sie den Text in den Chatbot und hängen Sie das Exposé als PDF an."
      frage="Ohne Prompt geht es auch: Fügen Sie den Text des Angebots in den kostenlosen Check ein. Er zeigt fehlende Angaben und vergleicht den Preis mit amtlichen Zahlen."
      werte={{ art }}
    >
      <Auswahl titel="Art der Immobilie" wert={art} moeglich={ARTEN} onChange={mitZaehlung(setArt)} />
      <Auswahl titel="Ihr Ziel" wert={zweck} moeglich={ZWECKE} onChange={mitZaehlung(setZweck)} />
      <Textfeld label="Ort und Bundesland" wert={ort} onChange={mitZaehlung(setOrt)} platzhalter="z. B. Leipzig, Sachsen" />
      <KopierText text={prompt(art, zweck, ort)} knopf="Prompt kopieren" />
    </Rahmen>
  )
}
