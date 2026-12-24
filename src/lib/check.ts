// Was der kostenlose Check auswertet. Genutzt von /kostenloser-expose-check und von der Browser-Erweiterung.
import type { Angabe, Angebot, Hausart, Objekt } from './expose'
import { GRUNDBUCH_SATZ, MAKLER_DEFAULT, NOTAR_SATZ, eur, grestSatzFor } from './kaufnebenkosten'
import { inOrt, zahl } from './orte'
import type { Stelle, Vergleich } from './vergleich'

export interface Eckdaten {
  art: Objekt
  /** Leer, wenn das Angebot nur „Haus“ sagt. Verglichen wird dann mit freistehenden Häusern. */
  haus?: Hausart
  /** So nennt das Angebot ein Haus der Art d */
  bauform?: Angebot['bauform']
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
/** Frisch gelesen oder noch in Arbeit: Ob Wohnung oder Haus, steht nicht in jedem Text */
export type Eingabe = Omit<Eckdaten, 'art'> & { art?: Objekt }

export const HAUSARTEN: { id: Hausart; label: string }[] = [
  { id: 'f', label: 'Freistehend' },
  { id: 'd', label: 'Doppelhaushälfte, Reihenendhaus' },
  { id: 'r', label: 'Reihenmittelhaus' },
  { id: 'm', label: 'Mehrfamilienhaus' },
]
const hausname = ({ haus: h, bauform }: Eingabe) => (!h ? 'Haus' : h === 'f' ? 'Freistehendes Haus' : h === 'd' ? bauform ?? 'Doppelhaushälfte oder Reihenendhaus' : HAUSARTEN.find((x) => x.id === h)!.label)

/** „Wohnung · Essen · 209.000 € · 76 m² · Baujahr 1965“ */
export const kurzfassung = (e: Eingabe, ort?: string) =>
  [e.art === 'wohnung' ? 'Wohnung' : e.art && hausname(e), ort, e.preis >= 1000 && eur(e.preis), e.flaeche >= 5 && `${zahl(e.flaeche)}\u00a0m²`, e.baujahr && `Baujahr ${e.baujahr}`].filter(Boolean).join(' · ')

/** Reicht das für ein Ergebnis? */
export const vollstaendig = (e: Eingabe): e is Eckdaten => !!e.art && e.preis >= 1000 && e.flaeche >= 5

export type Punkt = Angabe | 'fotos'
/** bau: nur vor der Fertigstellung (true) oder nur danach (false) */
export interface Pruefpunkt { id: Punkt; label: string; nur?: Objekt; bau?: boolean; warum: string; frage: string }

const PUNKTE: Pruefpunkt[] = [
  { id: 'baujahr', label: 'Baujahr', warum: 'Ohne Baujahr lässt sich der Sanierungsbedarf kaum einschätzen.', frage: 'In welchem Jahr wurde das Gebäude errichtet, und was wurde seitdem wann modernisiert?' },
  { id: 'energie', bau: false, label: 'Energiekennwert und Effizienzklasse', warum: 'Liegt ein Energieausweis vor, gehören die Werte in die Anzeige. Spätestens bei der Besichtigung muss er vorgelegt werden.', frage: 'Können Sie mir den vollständigen Energieausweis vorab schicken?' },
  { id: 'energie', bau: true, label: 'Energiestandard', warum: 'Einen Energieausweis gibt es erst für das fertige Gebäude.', frage: 'Welchen Energiestandard bekommt das Gebäude, und steht er im Vertrag?' },
  { id: 'baubeschreibung', bau: true, label: 'Bau- und Leistungsbeschreibung', warum: 'Nur sie sagt, was im Preis steckt, etwa Bodenplatte, Malerarbeiten und Böden.', frage: 'Können Sie mir die Bau- und Leistungsbeschreibung schicken?' },
  { id: 'festpreis', bau: true, label: 'Festpreis', warum: 'Ohne Festpreis zahlen Sie mehr, wenn die Baukosten steigen.', frage: 'Ist das ein Festpreis, und wie lange gilt er?' },
  { id: 'heizung', bau: false, label: 'Alter der Heizung', warum: 'Eine Heizung hält meist 15 bis 25 Jahre. Das Alter entscheidet, ob bald ein Austausch ansteht.', frage: 'Wann wurde die Heizung eingebaut und zuletzt gewartet?' },
  { id: 'hausgeld', label: 'Hausgeld', nur: 'wohnung', warum: 'Das Hausgeld zahlen Sie jeden Monat zusätzlich zur Rate.', frage: 'Wie hoch ist das monatliche Hausgeld, und was ist darin enthalten?' },
  { id: 'ruecklage', bau: false, label: 'Stand der Erhaltungsrücklage', nur: 'wohnung', warum: 'Eine kleine Rücklage bedeutet ein höheres Risiko für Sonderumlagen.', frage: 'Wie hoch ist die Erhaltungsrücklage, und sind Sonderumlagen beschlossen oder geplant?' },
  { id: 'protokolle', bau: false, label: 'Hinweis auf Protokolle der Eigentümerversammlung', nur: 'wohnung', warum: 'In den Protokollen stehen geplante Sanierungen und Streitigkeiten.', frage: 'Kann ich die Protokolle der letzten drei Eigentümerversammlungen einsehen?' },
  { id: 'grundstueck', label: 'Grundstücksgröße', nur: 'haus', warum: 'Sie brauchen die Größe, um den Bodenwert vom Gebäudewert zu trennen.', frage: 'Wie groß ist das Grundstück laut Grundbuch?' },
  { id: 'dach', bau: false, label: 'Alter von Dach und Fenstern', nur: 'haus', warum: 'Dach und Fenster gehören zu den teuersten Einzelposten einer Sanierung.', frage: 'Wann wurden Dach und Fenster zuletzt erneuert?' },
  { id: 'fotos', bau: false, label: 'Fotos von Bad, Küche und Keller', warum: 'Fehlende Bilder sind oft ein Hinweis auf den Zustand dieser Räume.', frage: 'Können Sie mir Fotos von Bad, Küche, Keller und Heizungsraum schicken?' },
  { id: 'adresse', label: 'Genaue Adresse', warum: 'Erst mit der Adresse lassen sich Bodenrichtwert, Lärm und Hochwasserrisiko prüfen.', frage: 'Wie lautet die genaue Adresse des Objekts?' },
]
/** Jünger als zehn Jahre: Heizung, Dach und Fenster sind dann höchstens so alt wie das Haus */
const jung = (baujahr?: number) => !!baujahr && baujahr >= new Date().getFullYear() - 10
/** Das Gebäude ist noch nicht fertig */
export const imBau = (baujahr?: number, ohneGrund = false) => ohneGrund || (baujahr ?? 0) > new Date().getFullYear()
/** Baut eine Firma auf dem Grundstück des Käufers, zählt nur, was im Bauvertrag steht */
const BAUVERTRAG: Punkt[] = ['energie', 'baubeschreibung', 'festpreis']
/** Fotos lassen sich aus dem Text nicht beurteilen, deshalb fallen sie dort weg */
export const punkteFuer = (art: Objekt | undefined, ausText: boolean, baujahr?: number, ohneGrund = false) => PUNKTE.filter((p) =>
  (!p.nur || p.nur === art) && (p.bau ?? imBau(baujahr, ohneGrund)) === imBau(baujahr, ohneGrund) && (ohneGrund ? BAUVERTRAG.includes(p.id) : p.id !== 'festpreis')
  && !(ausText && p.id === 'fotos') && !(jung(baujahr) && (p.id === 'heizung' || p.id === 'dach')))

const NUR_FENSTER = { label: 'Alter der Fenster', warum: 'Neue Fenster gehören zu den teuersten Einzelposten einer Sanierung.', frage: 'Wann wurden die Fenster zuletzt erneuert?' }
const NUR_DACH = { label: 'Alter des Dachs', warum: 'Ein neues Dach gehört zu den teuersten Einzelposten einer Sanierung.', frage: 'Wann wurde das Dach zuletzt erneuert?' }
/** Was im Angebot fehlt. Steht nur das Alter des Dachs da, fehlt noch das der Fenster. */
export function offenePunkte(punkte: Pruefpunkt[], da: Punkt[]): Pruefpunkt[] {
  const dach = da.includes('dachjahr'), fenster = da.includes('fensterjahr')
  return punkte.filter((p) => !da.includes(p.id) && !(p.id === 'dach' && dach && fenster))
    .map((p) => (p.id === 'dach' && (dach || fenster) ? { ...p, ...(dach ? NUR_FENSTER : NUR_DACH) } : p))
}

export const jahrHinweis = (j: number): string | null => {
  if (j < 1500 || j > 2040) return null
  if (imBau(j)) return 'Das Gebäude ist noch nicht fertig. Achten Sie im Vertrag auf Baubeschreibung, Fertigstellungstermin und Zahlungen nach Baufortschritt.'
  if (j < 1949) return 'Altbau vor 1949: Elektrik, Leitungen, Feuchtigkeit im Keller und Dämmung gezielt ansprechen.'
  if (j < 1978) return 'Baujahr vor der ersten Wärmeschutzverordnung (1977): Dämmstandard meist niedrig. Bis 1993 wurde außerdem Asbest verbaut.'
  if (j <= 1993) return 'Baujahr bis 1993: Asbesthaltige Baustoffe sind möglich. Fragen Sie nach Boden, Dach und Fassade.'
  if (j < 2002) return 'Baujahr 1994 bis 2001: Solide Substanz, aber Heizung, Fenster und Bad sind oft noch im Originalzustand.'
  return 'Baujahr ab 2002: Besserer Energiestandard. Prüfen Sie Wartung, Gewährleistung und Ausstattung.'
}

/** Zuschlag und Grundbuch bei einer Versteigerung, laut Merkblatt im Ratgeber zur Zwangsversteigerung */
const GERICHT_SATZ = 0.7
/** warnungen: Bei einer Versteigerung gibt es weder Kaufvertrag beim Notar noch Makler */
export function kosten({ preis, land, provision }: Pick<Eckdaten, 'preis' | 'land' | 'provision'>, warnungen: string[] = []) {
  const versteigerung = warnungen.includes('versteigerung')
  const grest = (preis * grestSatzFor(land)) / 100
  const notar = (preis * (versteigerung ? GERICHT_SATZ : NOTAR_SATZ + GRUNDBUCH_SATZ)) / 100
  const makler = versteigerung ? 0 : (preis * provision) / 100
  const neben = grest + notar + makler
  return { grest, notar, makler, neben, gesamt: preis + neben }
}

/** „2.540“, „2.250 bis 2.500“ oder „über 3.500“ */
export const ueblich = ({ mittel, spanne }: Vergleich) => (mittel ? zahl(mittel) : spanne!.text.replace(/\u00a0€\/m²$/, ''))
const PRO_QM = '\u00a0€ pro\u00a0m²'

/** Ein ganzer Satz. Leer, wenn der Bericht keine obere Grenze nennt. */
export function urteil({ angebot, ab, mittel, spanne, offen }: Vergleich): string {
  if (offen) return ''
  if (Math.abs(ab) < 3) {
    if (mittel) return 'Das Angebot ist etwa so teuer wie üblich.'
    return `Das Angebot liegt ${spanne!.bis && angebot > spanne!.bis ? 'knapp über dem' : angebot < spanne!.von ? 'knapp unter dem' : 'im'} üblichen Bereich.`
  }
  if (ab > 100) return 'Das Angebot ist mehr als doppelt so teuer wie üblich.'
  // Von einer Preisklasse ist nur die Grenze bekannt, der Durchschnitt liegt irgendwo dahinter
  return `Das Angebot ist ${mittel ? '' : 'mindestens '}${Math.abs(ab)}\u00a0% ${ab > 0 ? 'teurer' : 'günstiger'} als üblich.`
}

/** Beim Erbbaurecht und bei vielen Hausbaufirmen gehört der Boden nicht zum Preis. Der Vergleich wäre schief. */
export const ohneBoden = (warnungen: string[]) => warnungen.some((id) => id === 'erbbau' || id === 'ohnegrund')

/** Das Ergebnis als kurzer Text, etwa für Partner oder Familie */
export function zusammenfassung(e: Eckdaten, { ort, vergleich: v, auffaellig, fehlt, quelle, warnungen = [] }: {
  ort?: string
  vergleich?: Vergleich | null
  auffaellig: string[]
  fehlt: string[]
  /** Adresse des Angebots */
  quelle?: string
  /** Ohne Grundstück lassen sich die Nebenkosten nicht ausrechnen, bei einer Versteigerung sind es andere */
  warnungen?: string[]
}): string {
  return [
    kurzfassung(e, ort),
    `Dieses Angebot: ${zahl(Math.round(e.preis / e.flaeche))}${PRO_QM}`,
    v && `Üblich ${inOrt(v.wo)}: ${ueblich(v)}${PRO_QM} (${v.median ? 'mittlerer Preis' : 'Durchschnitt'} ${v.jahr} für ${v.was})`,
    v && urteil(v),
    auffaellig.length > 0 && `Fällt auf: ${auffaellig.join(', ')}`,
    fehlt.length > 0 && `Fehlt noch: ${fehlt.join(', ')}`,
    e.land && !warnungen.includes('ohnegrund') && `Mit Nebenkosten: ${eur(kosten(e, warnungen).gesamt)}`,
    quelle,
    v && `Quelle für den üblichen Preis: ${v.quelle}`,
    'Geprüft mit https://immopruef.de/kostenloser-expose-check',
  ].filter(Boolean).join('\n')
}

/** Kaufpreis geteilt durch Jahresmiete, Stufen wie im Ratgeber zum Kaufpreisfaktor */
export function kaufpreisfaktor(preis: number, monatsmiete: number) {
  const faktor = preis / (monatsmiete * 12)
  return { faktor, urteil: faktor < 20 ? 'günstig' : faktor <= 25 ? 'fair' : faktor <= 30 ? 'teuer' : 'sehr teuer' }
}

/** Nachricht an den Makler, fertig zum Einfügen */
export function anfrage(fragen: string[], { art, preis }: Pick<Eckdaten, 'art' | 'preis'>, ort?: string, bau = false): string {
  return `Guten Tag,

ich interessiere mich für ${art === 'wohnung' ? 'die Wohnung' : 'das Haus'}${ort ? ` in ${ort}` : ''} für ${eur(preis)}. ${bau ? 'Vorab' : 'Vor einer Besichtigung'} habe ich noch ${fragen.length === 1 ? 'eine Frage' : 'einige Fragen'}:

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
/** umfeld: die ganze Seite, wenn nur ein Teil davon geprüft wird. Art und Ort stehen oft nur dort. */
export async function pruefeText(text: string, umfeld?: Angebot): Promise<Befund> {
  const [{ liesExpose }, vergleich] = await Promise.all([import('./expose'), ladeVergleich()])
  const angebot = liesExpose(text.slice(0, 80_000))
  if (umfeld && !angebot.art) Object.assign(angebot, { art: umfeld.art, haus: umfeld.haus, bauform: umfeld.bauform })
  if (umfeld && !angebot.plz && !angebot.ort) {
    const { plz, ort, land, landUnsicher, vielleicht, kreise } = umfeld
    Object.assign(angebot, { plz, ort, land, landUnsicher, vielleicht, kreise })
  }
  if (angebot.status !== 'angebot') return { angebot, stellen: [] }
  const { ort, land, stellen, zweiOrte } = vergleich.findeStellen(angebot)
  // Die Anschrift ist dann vielleicht die des Büros
  if (zweiOrte) Object.assign(angebot, { plz: undefined, da: angebot.da.filter((x) => x !== 'adresse') })
  return { angebot: { ...angebot, ort }, land, stellen }
}

/** Was im Text steht, als Eingabe für das Ergebnis. Fehlt die Provision, gilt der übliche Satz. */
export const eckdaten = ({ angebot: a, land }: Befund): Eingabe => ({
  art: a.art, haus: a.haus, bauform: a.bauform, preis: a.preis ?? 0, flaeche: a.flaeche ?? 0, land: land ?? '',
  baujahr: a.baujahr, provision: a.provision ?? MAKLER_DEFAULT, miete: a.miete,
})

/** Nur ein Link statt des Textes? Dann die Adresse, sonst undefined. */
export function nurLink(text: string): string | undefined {
  const t = text.trim()
  return /^(?:https?:\/\/)?(?:[\w-]+\.)+[a-z]{2,}\/\S*$/i.test(t) ? t : undefined
}
