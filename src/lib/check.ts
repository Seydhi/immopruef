// Was der kostenlose Check auswertet. Genutzt von /kostenloser-expose-check und von der Browser-Erweiterung.
import type { Angabe, Angebot, Hausart, Objekt } from './expose'
import { GRUNDBUCH_SATZ, MAKLER_DEFAULT, NOTAR_SATZ, eur, grestSatzFor } from './kaufnebenkosten'
import { zahl } from './orte'
import type { Stelle } from './vergleich'

export interface Eckdaten {
  art: Objekt
  haus: Hausart
  preis: number
  flaeche: number
  /** Leer, solange das Bundesland nicht feststeht */
  land: string
  baujahr?: number
  /** Käuferanteil in Prozent, 0 = ohne Makler */
  provision: number
  /** Kaltmiete im Monat */
  miete?: number
}

export const HAUSARTEN: { id: Hausart; label: string }[] = [
  { id: 'f', label: 'Freistehend' },
  { id: 'd', label: 'Doppelhaushälfte, Reihenendhaus' },
  { id: 'r', label: 'Reihenmittelhaus' },
  { id: 'm', label: 'Mehrfamilienhaus' },
]
const hausname = (h: Hausart) => (h === 'f' ? 'Freistehendes Haus' : HAUSARTEN.find((x) => x.id === h)!.label)

/** „Wohnung · Essen · 209.000 € · 76 m² · Baujahr 1965“ */
export const kurzfassung = (e: Eckdaten, ort?: string) =>
  [e.art === 'wohnung' ? 'Wohnung' : hausname(e.haus), ort, eur(e.preis), `${zahl(e.flaeche)}\u00a0m²`, e.baujahr && `Baujahr ${e.baujahr}`].filter(Boolean).join(' · ')

/** Reicht das für ein Ergebnis? */
export const vollstaendig = (e: Eckdaten) => e.preis >= 1000 && e.flaeche >= 5

export type Punkt = Angabe | 'fotos'
export interface Pruefpunkt { id: Punkt; label: string; nur?: Objekt; warum: string; frage: string }

const PUNKTE: Pruefpunkt[] = [
  { id: 'baujahr', label: 'Baujahr', warum: 'Ohne Baujahr lässt sich der Sanierungsbedarf kaum einschätzen.', frage: 'In welchem Jahr wurde das Gebäude errichtet, und was wurde seitdem wann modernisiert?' },
  { id: 'energie', label: 'Energiekennwert und Effizienzklasse', warum: 'Liegt ein Energieausweis vor, gehören die Werte in die Anzeige. Spätestens bei der Besichtigung muss er vorgelegt werden.', frage: 'Können Sie mir den vollständigen Energieausweis vorab schicken?' },
  { id: 'heizung', label: 'Alter der Heizung', warum: 'Eine Heizung hält meist 15 bis 25 Jahre. Das Alter entscheidet, ob bald ein Austausch ansteht.', frage: 'Wann wurde die Heizung eingebaut und zuletzt gewartet?' },
  { id: 'hausgeld', label: 'Hausgeld', nur: 'wohnung', warum: 'Das Hausgeld zahlen Sie jeden Monat zusätzlich zur Rate.', frage: 'Wie hoch ist das monatliche Hausgeld, und was ist darin enthalten?' },
  { id: 'ruecklage', label: 'Stand der Erhaltungsrücklage', nur: 'wohnung', warum: 'Eine kleine Rücklage bedeutet ein höheres Risiko für Sonderumlagen.', frage: 'Wie hoch ist die Erhaltungsrücklage, und sind Sonderumlagen beschlossen oder geplant?' },
  { id: 'protokolle', label: 'Hinweis auf Protokolle der Eigentümerversammlung', nur: 'wohnung', warum: 'In den Protokollen stehen geplante Sanierungen und Streitigkeiten.', frage: 'Kann ich die Protokolle der letzten drei Eigentümerversammlungen einsehen?' },
  { id: 'grundstueck', label: 'Grundstücksgröße', nur: 'haus', warum: 'Sie brauchen die Größe, um den Bodenwert vom Gebäudewert zu trennen.', frage: 'Wie groß ist das Grundstück laut Grundbuch?' },
  { id: 'dach', label: 'Alter von Dach und Fenstern', nur: 'haus', warum: 'Dach und Fenster gehören zu den teuersten Einzelposten einer Sanierung.', frage: 'Wann wurden Dach und Fenster zuletzt erneuert?' },
  { id: 'fotos', label: 'Fotos von Bad, Küche und Keller', warum: 'Fehlende Bilder sind oft ein Hinweis auf den Zustand dieser Räume.', frage: 'Können Sie mir Fotos von Bad, Küche, Keller und Heizungsraum schicken?' },
  { id: 'adresse', label: 'Genaue Adresse', warum: 'Erst mit der Adresse lassen sich Bodenrichtwert, Lärm und Hochwasserrisiko prüfen.', frage: 'Wie lautet die genaue Adresse des Objekts?' },
]
/** Fotos lassen sich aus dem Text nicht beurteilen, deshalb fallen sie dort weg */
export const punkteFuer = (art: Objekt, ausText: boolean) => PUNKTE.filter((p) => (!p.nur || p.nur === art) && !(ausText && p.id === 'fotos'))

export const jahrHinweis = (j: number): string | null => {
  if (j < 1500 || j > 2040) return null
  if (j < 1949) return 'Altbau vor 1949: Elektrik, Leitungen, Feuchtigkeit im Keller und Dämmung gezielt ansprechen.'
  if (j < 1978) return 'Baujahr vor der ersten Wärmeschutzverordnung (1977): Dämmstandard meist niedrig. Bis 1993 wurde außerdem Asbest verbaut.'
  if (j <= 1993) return 'Baujahr bis 1993: Asbesthaltige Baustoffe sind möglich. Fragen Sie nach Boden, Dach und Fassade.'
  if (j < 2002) return 'Baujahr 1994 bis 2001: Solide Substanz, aber Heizung, Fenster und Bad sind oft noch im Originalzustand.'
  return 'Baujahr ab 2002: Besserer Energiestandard. Prüfen Sie Wartung, Gewährleistung und Ausstattung.'
}

export function kosten({ preis, land, provision }: Pick<Eckdaten, 'preis' | 'land' | 'provision'>) {
  const grest = (preis * grestSatzFor(land)) / 100
  const notar = (preis * (NOTAR_SATZ + GRUNDBUCH_SATZ)) / 100
  const makler = (preis * provision) / 100
  const neben = grest + notar + makler
  return { grest, notar, makler, neben, gesamt: preis + neben }
}

/** Kaufpreis geteilt durch Jahresmiete, Stufen wie im Ratgeber zum Kaufpreisfaktor */
export function kaufpreisfaktor(preis: number, monatsmiete: number) {
  const faktor = preis / (monatsmiete * 12)
  return { faktor, urteil: faktor < 20 ? 'günstig' : faktor <= 25 ? 'fair' : faktor <= 30 ? 'teuer' : 'sehr teuer' }
}

/** Nachricht an den Makler, fertig zum Einfügen */
export function anfrage(fragen: string[], { art, preis }: Pick<Eckdaten, 'art' | 'preis'>, ort?: string): string {
  return `Guten Tag,

ich interessiere mich für ${art === 'wohnung' ? 'die Wohnung' : 'das Haus'}${ort ? ` in ${ort}` : ''} für ${eur(preis)}. Vor einer Besichtigung habe ich noch ${fragen.length === 1 ? 'eine Frage' : 'einige Fragen'}:

${fragen.map((f, i) => (fragen.length === 1 ? f : `${i + 1}. ${f}`)).join('\n')}

Vielen Dank und freundliche Grüße`
}

export interface Befund {
  angebot: Angebot
  /** Aus Postleitzahl oder Ortsname, undefined wenn beides nicht reicht */
  land?: string
  /** Vergleichsgebiete: eins = eindeutig, mehrere = Besucher wählt, keins = Besucher sucht */
  stellen: Stelle[]
}

/** Preisdaten und Leser werden erst geladen, wenn jemand sie braucht */
export const ladeVergleich = () => import('./vergleich')
export async function pruefeText(text: string): Promise<Befund> {
  const [{ liesExpose }, vergleich] = await Promise.all([import('./expose'), ladeVergleich()])
  const angebot = liesExpose(text.slice(0, 80_000))
  return { angebot, ...(angebot.status === 'angebot' ? vergleich.findeStellen(angebot) : { stellen: [] }) }
}

/** Was im Text steht, als Eingabe für das Ergebnis. Fehlt die Provision, gilt der übliche Satz. */
export const eckdaten = ({ angebot: a, land }: Befund): Eckdaten => ({
  art: a.art ?? 'haus', haus: a.haus ?? 'f', preis: a.preis ?? 0, flaeche: a.flaeche ?? 0, land: land ?? '',
  baujahr: a.baujahr, provision: a.provision ?? MAKLER_DEFAULT, miete: a.miete,
})

/** Nur ein Link statt des Textes? Dann die Adresse, sonst undefined. */
export function nurLink(text: string): string | undefined {
  const t = text.trim()
  return /^(?:https?:\/\/)?(?:[\w-]+\.)+[a-z]{2,}\/\S*$/i.test(t) ? t : undefined
}
