// Liest die Eckdaten aus dem Text eines Immobilienangebots, zum Beispiel aus einem Portal kopiert oder aus einem PDF.
// Läuft nur auf dem Gerät des Besuchers, nichts wird übertragen. Prüfungen: npm test
import { liesLage } from './angebotsort.ts'
import { type Floskel, uebersetze } from './maklersprache.ts'
import { ohneUmbrueche } from './umbrueche.ts'

export type Objekt = 'wohnung' | 'haus'
/** f freistehendes Haus, d Doppelhaushälfte oder Reihenendhaus, r Reihenmittelhaus, m Mehrfamilienhaus */
export type Hausart = 'f' | 'd' | 'r' | 'm'
export type Angabe = 'baujahr' | 'energie' | 'heizung' | 'hausgeld' | 'ruecklage' | 'protokolle' | 'grundstueck' | 'dach' | 'dachjahr' | 'fensterjahr' | 'adresse' | 'baubeschreibung' | 'festpreis'
/** stelle: der Satz oder die Zeile aus dem Angebot */
export interface Warnzeichen { id: string; titel: string; text: string; artikel: string; stelle?: string }

export interface Angebot {
  /**
   * angebot: erkannt · miete: Mietangebot · liste: Trefferliste · projekt: mehrere Wohnungen zusammen
   * verkauft: schon verkauft und ohne Preis · nichts: kein Angebot gefunden
   */
  status: 'angebot' | 'miete' | 'liste' | 'projekt' | 'verkauft' | 'grundstueck' | 'nichts'
  art?: Objekt
  haus?: Hausart
  /** So heißt ein Haus der Art d im Angebot */
  bauform?: 'Doppelhaushälfte' | 'Reihenendhaus'
  preis?: number
  flaeche?: number
  grundstueck?: number
  baujahr?: number
  /** Euro im Monat */
  hausgeld?: number
  /** Kaltmiete in Euro im Monat */
  miete?: number
  /** Käuferanteil in Prozent, 0 = provisionsfrei */
  provision?: number
  energieklasse?: string
  plz?: string
  ort?: string
  land?: string
  /** Das Land steht nur irgendwo im Text, nicht beim Ort */
  landUnsicher: boolean
  /** Ortsnamen aus Überschriften, falls der Ort sonst nirgends steht. Nur Vorschläge für vergleich.ts. */
  vielleicht: string[]
  /** Alles, was im Text wie ein Landkreis aussieht. Welcher stimmt, klärt vergleich.ts. */
  kreise: string[]
  /** Was im Text steht. Alles andere fehlt im Angebot. */
  da: Angabe[]
  hinweise: Warnzeichen[]
  floskeln: Floskel[]
}

// ---------- Text vorbereiten

const UMLAUTE: [RegExp, string][] = [[/flaeche/gi, 'fläche'], [/grundstueck/gi, 'grundstück'], [/haelfte/gi, 'hälfte'], [/ruecklage/gi, 'rücklage'], [/kaeufer/gi, 'käufer'], [/waerme/gi, 'wärme']]
const EINHEIT = String.raw`€|m²|qm|m2`
const KLEINES_WORT = /^(?:am|an|auf|aus|bei|beim|das|dem|den|der|die|ein|für|im|in|ist|mit|ob|und|von|vor|zu|zum|zur)$/i
/** Viele Seiten zeigen Beschriftungen in GROSSBUCHSTABEN, und so stehen sie auch im gelesenen Text.
    „60313 FRANKFURT AM MAIN“ wird zu „60313 Frankfurt am Main“, Kürzel wie EBK bleiben. */
const ohneVersalien = (text: string) => text.replace(/(?<![\wäöüßÄÖÜ])[A-ZÄÖÜ]{2,}(?![\wäöüßÄÖÜ])/g, (wort: string, von: number) => {
  const klein = KLEINES_WORT.test(wort)
  if (klein && /[\wäöüßÄÖÜ] $/.test(text.slice(Math.max(0, von - 2), von))) return wort.toLowerCase()
  return klein || wort.length > 3 ? wort[0] + wort.slice(1).toLowerCase() : wort
})
/** Bringt alle Schreibweisen auf „449.000 €“ und „140 m²“ */
const glaetten = (text: string) => ohneVersalien(ohneUmbrueche(UMLAUTE.reduce((t, [falsch, richtig]) => t.replace(falsch, richtig), text)
  .replace(/M²/g, 'm²').replace(/\r\n?/g, '\n').replace(/\u00ad ?\n/g, '').replace(/[\u00ad\u200b-\u200f\u2060\ufeff]/g, '').replace(/[\u00a0\u2000-\u200a\u202f\u3000\t]/g, ' ').replace(/[\u2010\u2011]/g, '-'))
  .replace(/(?<![a-zäöüß])(?:EUR|Euro)(?![a-zäöüß])/gi, '€').replace(/(\d) ?(?:qm²?|m2|m ?\^ ?2|m ²|quadratmetern?)(?![\wäöüß])/gi, '$1 m²')
  .replace(/(\d)['’](?=\d{3}(?!\d))/g, '$1.').replace(/(?<![\d.,])\d{1,3}(?:,\d{3})+(?= ?€)/g, (n) => n.replace(/,/g, '.'))
  .replace(/(\d) (?=,[-–])/g, '$1')
  .replace(/(?<![\d.,])(\d{2,5}(?:,\d{1,3})?) ?(?:T ?€|TEUR|Tsd\.? ?€|[Tt]ausend €)/g, (_, n: string) => `${Math.round(zahl(n)).toLocaleString('de-DE')}.000 €`)
  .replace(/(?<![\d.,])(\d{1,3}(?:[.,]\d{1,4})?) ?(?:ha|Hektar)(?![\wäöüß])/g, (_, n: string) => `${Math.round(zahl(n) * 10_000).toLocaleString('de-DE')} m²`)
  // „Kaufpreis (€): 449.000“, „Kaufpreis €: 449.000“ und „Wohnfläche in m²“ mit der Zahl dahinter
  .replace(new RegExp(`(?:\\((${EINHEIT})\\)|(?<![\\wäöüß])in (${EINHEIT})|(?<=[a-zäöüß] )(${EINHEIT})(?=:))( ?:? ?\\n? ?)(\\d[\\d.,]*)(?! ?(?:€|m²|\\d|[.,]\\d))`, 'gi'), (_, a: string, b: string, c: string, zwischen: string, n: string) => `${zwischen}${n} ${(a ?? b ?? c) === '€' ? '€' : 'm²'}`)
  .replace(/(?<![\d,–-] ?)€ ?(\d[\d.]*(?:,(?:\d{2}|-+))?)/g, '$1 €')
  .replace(/ {2,}/g, ' ').replace(/ ?\n[ \n]*/g, '\n'))

const RECHNER = /(?:finanz|kredit|budget|darlehen|hypothek|tilgung|zins|raten|kosten)\w*rechner/i
const RECHNERZEILE = /^ ?(?:[\d.,]+ ?(?:€|%|jahre?|monate?)?)?$|preis|eigenkapital|notar|grundbuch|steuer|makler|provision|darlehen|kredit|zins|tilgung|rate|laufzeit|kosten|gesamt|finanz|berechn/i
/** Ein Finanzierungsrechner auf der Seite bringt eigene Beispielwerte mit. Ein bloßer Link dorthin stört nicht. */
const ohneRechner = (text: string) => {
  const zeilen = text.split('\n'), aus: string[] = []
  for (let i = 0; i < zeilen.length; i++) {
    let ende = i
    // Texte aus einem PDF haben oft gar keine Zeilenumbrüche
    const rechner = zeilen[i].length < 300 && RECHNER.test(zeilen[i])
    if (rechner) while (ende < i + 40 && ende + 1 < zeilen.length && zeilen[ende + 1].length < 80 && RECHNERZEILE.test(zeilen[ende + 1])) ende++
    const block = zeilen.slice(i, ende + 1).join('\n')
    if (rechner && /eigenkapital/i.test(block) && /zins|tilgung|rate|darlehen/i.test(block)) i = ende
    else aus.push(zeilen[i])
  }
  return aus.join('\n')
}

const ABKUERZUNG = /\b(ca|bj|inkl|incl|zzgl|lt|bzw|etwa|nr|str|mind|max|evtl|jh|usw)\. ?/gi
/** Was seit dem letzten Satzende kam. Der Punkt in „rd. 62.000 €“ beendet keinen Satz. */
const letzterSatz = (text: string) => text.replace(ABKUERZUNG, '$1 ').replace(/\b(rd|mwst|ust|gem|insg|ges|mtl)\. ?/gi, '$1 ').split(/\n|[.!?] /).pop()!
const saetze = (text: string) => text.replace(ABKUERZUNG, '$1 ')
  // „1988 kam der Anbau dazu. In diesem Zuge wurde das Dach erneuert“: Das Jahr gilt auch für den zweiten Satz
  .replace(/(?<!\d)((?:19|20)\d\d)(?!\d)([^.!?\n\d]{0,170}[.!][ \n])In diesem (?:Zuge?|Zusammenhang|Rahmen)(?= [^.!?\n]{0,30}(?:wurden?|haben|hat|erhielt)(?![a-zäöüß]))/g, '$1$2$1')
  // „1996 saniert. Dabei wurden Dach und Fenster erneuert“: Das Jahr steht im Satz davor
  .replace(/[.!][ \n](?=(?:Dabei|Damals|Hierbei|Gleichzeitig|Zeitgleich|In diesem Zug|Im Zuge) [^.!?\n]{0,30}(?:wurden?|haben|hat|erhielt)(?![a-zäöüß]))/g, ' ')
  // „Baujahr Heizung“ und das Jahr stehen in Tabellen oft untereinander
  .replace(/(bau(?:jahr)?(?![a-zäöüß])[^\n\d]{0,40})\n(?=(?:19|20)\d\d(?!\d))/gi, '$1 ')
  .split(/\n|[.!?;•✅] ?(?=\s|$)|[.!?;] (?=[A-ZÄÖÜ])/).map((s) => s.trim()).filter(Boolean)

/** „1.250.000,00“, „449 000“, „128,40“ und „96.40“ */
const zahl = (s: string) => {
  const t = s.replace(/ /g, '')
  return Number(/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t) ? t.replace(/\./g, '').replace(',', '.') : t.replace(',', '.'))
}

/** Mehrere Fundstellen stimmen ab, bei Gleichstand gewinnt die erste */
class Wahl {
  private stimmen = new Map<number, number>()
  ja(n: number, gewicht: number, von: number, bis: number) {
    if (n >= von && n <= bis) this.stimmen.set(n, (this.stimmen.get(n) ?? 0) + gewicht)
  }
  get beste(): number | undefined {
    const [erster] = [...this.stimmen].filter(([, s]) => s > 0).sort((a, b) => b[1] - a[1])
    return erster?.[0]
  }
}
const alle = (text: string, re: RegExp) => [...text.matchAll(re)]

// ---------- Beschriftung und Wert in getrennten Zeilen

type Feld = 'preis' | 'wohnen' | 'grund' | 'baujahr' | 'baujahrAusweis' | 'hausgeld' | 'ruecklage' | 'miete' | 'provision' | 'sonst'
type Einheit = '€' | 'm²' | 'zahl' | 'jahr' | '%'
const BESCHRIFTUNG: [RegExp, Feld, Einheit][] = [
  [/^(?:kauf|angebots|verkaufs|fest)?preis$/i, 'preis', '€'],
  [/^(?:gesamt)?wohn(?:fläche|fl\.?)$|^wfl\.?$/i, 'wohnen', 'm²'],
  [/^(?:grundst(?:ück(?:s-?(?:fläche|fl\.?|grö(?:ß|ss)e|gr\.?))?|\.(?:-?(?:fläche|fl\.?|größe|gr\.?))?)|grdst\.?|grund)$/i, 'grund', 'm²'],
  [/^(?:nutz|garten|keller|balkon|terrassen|gewerbe|büro|gesamt|vermietbare )[\wäöüß/ -]*fläche$/i, 'sonst', 'm²'],
  [/^baujahr(?: ?\(.*\))?$/i, 'baujahr', 'jahr'],
  [/^baujahr (?:lt|laut|gemäß|gem)\.? (?:energie|e-?)ausweis$/i, 'baujahrAusweis', 'jahr'],
  [/^(?:letzte )?(?:modernisierung|sanierung)$|^modernisiert$|^baujahr (?:der )?(?:anlagentechnik|haustechnik|heizung\w*)$|^(?:anlagentechnik|haustechnik|heizung\w*) baujahr$/i, 'sonst', 'jahr'],
  [/^(?:monatliches )?(?:haus|wohn)geld(?: ?\(?(?:(?:pro|im) monat|mtl\.?|monatlich|\/ ?monat)\)?)?$/i, 'hausgeld', '€'],
  [/^(?:stand (?:der )?)?(?:instandhaltungs|erhaltungs)?rücklagen?(?:,? ?\(?(?:stand:?|zum|per|am) (?:\d{1,2}[./]){0,2}\d{4}\)?)?$/i, 'ruecklage', '€'],
  [/^(?:netto-?)?kaltmiete(?: (?:pro|im) monat| mtl\.?| monatlich)?$/i, 'miete', '€'],
  [/^(?:(?:käufer|makler)-?)?(?:provision|courtage)(?: \(?für (?:den )?käufer\)?)?$/i, 'provision', '%'],
  [/^(?:warmmiete|nebenkosten|heizkosten|kaution|(?:kauf)?preis (?:für |je |pro )?(?:den |die |einen )?(?:garage|carport|tiefgarage[a-z]*|(?:tg-|außen)?stellplatz).*)$/i, 'sonst', '€'],
  [/^(?:zi\.?|zimmer|schlafzimmer|badezimmer|bäder|etagen?|etagenzahl|geschosse)$/i, 'sonst', 'zahl'],
]
/** gross: „449.000“ oder „449000“ ist auch ohne € ein Preis, „38518“ könnte eine Postleitzahl sein */
interface Zeile { feld?: Feld; einheit: Einheit; wert?: number; gross?: boolean }

function deute(zeile: string): Zeile | null {
  const w = zeile.match(/^(?:ca\.? ?|ab )?(\d{1,3}(?: \d{3})+|\d[\d.,]*?)(?:[.,](?:-+|–))? ?(€|m²)?(?: ?vh?b)?$/i)
  if (w) return { einheit: (w[2] as Einheit | undefined) ?? 'zahl', wert: zahl(w[1]), gross: /[. ]\d{3}|\d{6}/.test(w[1]) }
  if (/^\d(?:[.,]\d{1,3})? ?%(?! ?\d)[^%]{0,60}(?:%[^%]{0,20})?$/.test(zeile)) return { einheit: '%', wert: liesProvision('Provision ' + zeile) ?? 0 }
  const name = zeile.replace(/ ?\(?\bca\b\.?\)?/i, '').replace(/ ?[:*]$/, '').trim()
  const b = BESCHRIFTUNG.find(([re]) => re.test(name))
  return b ? { feld: b[1], einheit: b[2] } : null
}
/** Ohne Einheit muss die Zahl zur Beschriftung passen */
const OHNE_EINHEIT: Record<Einheit, (w: number, gross?: boolean) => boolean> = {
  '€': (w, gross) => !!gross && w >= 10_000, 'm²': (w) => w >= 20 && w <= 5000, zahl: (w) => w <= 60, jahr: (w) => w >= 1500 && w <= 2040, '%': () => false,
}
/** 2 = der Wert passt samt Einheit zur Beschriftung, 1 = nur der Größe nach, 0 = gar nicht */
function passung(b: Zeile, w?: Zeile | null): 0 | 1 | 2 {
  if (!w || w.feld) return 0
  if (b.einheit === w.einheit) return b.einheit !== 'zahl' || w.wert! <= 60 ? 2 : 0
  return w.einheit !== 'zahl' || !OHNE_EINHEIT[b.einheit](w.wert!, w.gross) ? 0 : b.einheit === 'jahr' ? 2 : 1
}

interface Lesart { punkte: number; aus: [Feld, number][]; /** Zeile des zuletzt vergebenen Werts */ bis: number }
/**
 * Bei Kleinanzeigen steht der Wert unter der Beschriftung, bei ImmoScout24 oben auf der Seite darüber und weiter unten
 * daneben. Es gewinnt die Lesart, bei der am meisten zusammenpasst. Jeder Wert zählt nur einmal, jeder Wechsel kostet.
 */
const GANZER_SATZ = /^(?:\S+ ){3,}\S+[.!?]$/
function paare(zeilen: string[]): [Feld, number][] {
  const z = zeilen.map(deute)
  const aus: [Feld, number][] = []
  // Spalten: erst alle Beschriftungen, dann alle Werte, oder umgekehrt. Jeder Wert steht dann gleich weit unter oder über seiner Beschriftung.
  for (let i = 0; i < z.length; i++) {
    if (!z[i]?.feld) continue
    const reihe = [i]
    // Ein ganzer Satz oder ein zweiter Kaufpreis gehört nicht mehr zur selben Spalte, sondern zum Rechner weiter unten
    for (let k = i + 1; k < i + 30 && k < z.length && z[k]?.wert === undefined && !GANZER_SATZ.test(zeilen[k]) && !(z[k]?.feld === 'preis' && reihe.some((j) => z[j]!.feld === 'preis')); k++) if (z[k]?.feld) reihe.push(k)
    // Es gilt der Abstand, bei dem die meisten Paare aufgehen
    let paar: { ab: number; block: number[] } = { ab: 0, block: [i] }
    for (let n = 4; n <= 61 && reihe.length > 1; n++) {
      const weit = n >> 1, ab = n % 2 ? -weit : weit
      if (!passung(z[i]!, z[i + ab])) continue
      const block = reihe.filter((k) => k < i + weit), ende = block[block.length - 1]
      if (block.length > paar.block.length && block.every((k) => passung(z[k]!, z[k + ab])) && !(ab > 0 ? z.slice(ende + 1, ende + ab + 1) : z.slice(i + ab, i)).some((x) => x?.feld)) paar = { ab, block }
    }
    if (paar.ab) for (const k of paar.block) { aus.push([z[k]!.feld!, z[k + paar.ab]!.wert!]); z[k] = z[k + paar.ab] = null }
  }
  const mit = ({ punkte, aus, bis }: Lesart, b: Zeile, zeile: number, wechsel: number): Lesart => {
    const p = zeile === bis ? 0 : passung(b, z[zeile])
    return { punkte: punkte + p - wechsel, aus: p ? [...aus, [b.feld!, z[zeile]!.wert!]] : aus, bis: p ? zeile : bis }
  }
  const bessere = (a: Lesart, b: Lesart) => (b.punkte > a.punkte ? b : a)
  let unten: Lesart = { punkte: 0, aus: [], bis: -1 }, oben = unten
  z.forEach((b, i) => {
    if (b?.feld) [unten, oben] = [bessere(mit(unten, b, i + 1, 0), mit(oben, b, i + 1, 1)), bessere(mit(oben, b, i - 1, 0), mit(unten, b, i - 1, 1))]
  })
  return [...aus, ...bessere(unten, oben).aus]
}

// ---------- Einzelne Angaben

const BETRAG = String.raw`(?<![\d.,])(\d{1,3}(?:\.\d{3})+|\d{1,3}(?: \d{3})+|\d{2,9})(?:,\d{1,2}|[.,](?:-+|–))?`
const M2 = String.raw`(?<![\d.,])(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d{1,6}(?:[.,]\d{1,2})?) ?m²`

/** Beträge mit diesen Wörtern davor sind nicht der Kaufpreis */
const ANDERER_BETRAG = /(?:pro|je|\/) ?m²|quadratmeterpreis|m²-?preis|nebenkosten|gesamt(?!(?:kauf)?preis)|notar(?!vertrag)|grundbuch|steuer|provision|courtage|\brate|finanzier|darlehen|kredit|eigenkapital|einmalzahlung|miet(?!er(?:n|in)?(?![a-zäöüß])|s?haus|wohnhaus)|hausgeld|wohngeld|rücklage|umlage|modernis|sanier|renovier|investi|erschließ|bodenrichtwert|förder|zuschuss|spar|versicher|strom(?!b)|kaution/i
/** So viel wie eine Wohnung kostet davon nichts: „Einfamilienhaus, Garage, 320.000 €“ */
const KLEINES = /garage|stellpl|carport|küche|inventar/i, KLEINES_BIS = 60_000
/** „Das Bad wurde 2021 für 28.000 € erneuert“ und „über 85.000 € investiert“ */
const AUFWAND = /^[^.!?\n€]{0,60}(?<![a-zäöüß])(?:investiert|gesteckt|aufgewendet|ausgegeben)(?![a-zäöüß])/i
const ERNEUERT = /^[^.!?\n€]{0,60}(?<![a-zäöüß])(?:erneuert|modernisiert|saniert|renoviert)(?![a-zäöüß])/i
/** „Der Mehrwert gegenüber … liegt bei 100.000 €“ */
const ANDERER_WERT = /(?:mehr|markt|boden|sach|ertrags|versicherungs|gebäude|grundstücks)wert[^€\n]*$/i
/** Dasselbe als eigene Zeile darüber. Ein Titel wie „Neu sanierte Wohnung mit Garage“ zählt nicht. */
const ANDERE_ZEILE = /^(?:geschätzte |monatliche |voraussichtliche )?(?:gesamt\w*|(?:kauf)?nebenkosten|notar\w*|grunderwerbsteuer|grundbuch\w*|(?:makler|käufer)?provision|courtage|\w*rate|\w*darlehen\w*|kredit\w*|eigenkapital|quadratmeterpreis|(?:kauf)?preis ?(?:pro|je|\/) ?m²|[\w-]*miete|mieteinnahmen?|(?:haus|wohn)geld|\w*rücklage|kaution)(?: ?\(.*\))?:?$/i
const KLEINE_ZEILE = /^(?:preis (?:für |je )?)?(?:garage|stellplatz)[\w/ ]*(?: ?\(.*\))?:?$/i
const PREISWORT = /(?<![a-zäöüß])(?:kauf|angebots|verkaufs|fest)?preis(?:e|vorstellung)?(?![a-zäöüß])[^€\d\n]*$|verhandlungsbasis[^€\d\n]*$|(?<![a-zäöüß])vh?b:? ?$/i
/** „Kaufpreis inkl. Garage“ und „Haus, Garage, Garten“ meinen alles zusammen */
const DABEI = /(?:(?<![a-zäöüß])(?:inkl|incl|einschl|samt|mit|und|sowie)[a-zäöüß]*\.? (?:[\wäöüß]+ )?|(?<=(?:haus|wohnung|hälfte|villa|bungalow)[^.;:\n]{0,60}), ?(?=[^ ,]+,))[\wäöüß-]*(?:garage|stellpl|carport|küche|inventar)[\wäöüß-]*/gi
/** „Vermietete Wohnung“ und „provisionsfrei“ beschreiben das Angebot. „Modernisiert für 40.000 €“ nennt dagegen den Betrag dazu. */
const BEIWORT = /(?<![a-zäöüß])(?:(?:provisions|courtage|makler)freie?|(?:ohne|keine) (?:zusätzliche )?(?:käufer|makler)?(?:provision|courtage)|(?:sanierungs|renovierungs|modernisierungs)(?:bedürftige?|fähige?|bedarf|objekt)|investitionsobjekt|energiespar[a-zäöüß]*|[a-zäöü]{0,12}(?:mietet|saniert|renoviert|modernisiert)(?:e|(?= ?(?:[,;|)–-]|$))))[rsnm]?(?![a-zäöüß])/gi
const leer = (s: string) => ' '.repeat(s.length)
/** „349.000 € Kaufpreis“, aber nicht „Garage 20.000 € Kaufpreis 349.000 €“ */
const PREISWORT_DANACH = /^ (?:kauf|angebots|verkaufs|fest)?preis(?![\wäöüß/])(?![: ]{0,3}(?:ca\.? )?\d[\d.,-]* ?(?:€|\n|$))/i
/** Gilt nur unter Bedingungen oder enthält noch etwas anderes, zählt aber, wenn sonst kein Preis dasteht */
const NEBENPREIS = /(?:sofortkauf|gesamt(?:kauf)?)preis[^€\d\n]*$/i

/** Werte einer Suche: „0 € - 900.000 €“, „bis 500.000 €“, „max. Kaufpreis 500.000 €“, aber nicht „315.000 € bis 690.000 €“. Und „Verkaufsvolumen 35 Mio. €“ im Kopf der Seite. */
const REGLER = /(?<![\d.,])0 ?€? ?(?:-|–|bis(?: zu)?) ?$|(?<!\d ?€? ?)(?<![a-zäöüß])bis(?: zu)?:? ?$|preis:? ?(?:max(?:\.|imal)?|höchstens):? ?$|(?<![a-zäöüß])max(?:\.|imaler?)? (?:kauf)?preis:? ?$|(?:volumen|umsatz)[^€\n]{0,20}$/i
/** „100.000 € bis 500.000 €“: Bei einem einzelnen Angebot steht der Preis noch einmal allein da */
const BIS_DANACH = /^ ?(?:-|–|bis(?: zu)?) ?(?:ca\.? ?)?\d/i, BIS_DAVOR = /\d ?(?:€|m²)? ?(?:-|–|bis(?: zu)?) ?(?:ca\.? ?)?$/i
/** „90.000 € Eigenkapital“, aber nicht „Kaufpreis 300.000 € Eigenkapital 60.000 €“ */
const WORT_DANACH = /^ (?:(?:kauf)?preis (?:für |je )?(?:den |die |einen )?(?:garage|carport|tiefgarage|(?:tg-|außen)?stellplatz)|eigenkapital|darlehen|kredit|(?:kauf)?nebenkosten|\w*miete|mieteinnahmen|\w*rücklage|provision)(?![\wäöüß])(?![: ]{0,3}(?:ca\.? )?\d)/i

/** „Provision vom Kaufpreis“ nennt ihn nur nebenbei */
const NUR_BEZUG = /(?<![a-zäöüß])(?:vom|des|zum|am|den|dem|im) (?:[a-zäöüß]+en )?$/i
/** genannt: steht dort als Kaufpreis oder mit „VB“ */
interface Betrag { n: number; index: number; ende: number; gewicht: number; fremd: boolean; genannt: boolean; spanne: boolean }
/** Was zwischen altem und neuem Preis steht: nichts, „-7 %“, „Preis gesenkt“ oder „neu:“ */
const REDUZIERT = /^\s*(?:\(? ?[-−–] ?\d{1,2}(?:,\d{1,2})? ?% ?\)?|(?:preis )?(?:gesenkt|reduziert)!?|(?:jetzt|neu)(?: nur)?:?)?\s*$/i
/** Alle Beträge ab 10.000 €, die der Kaufpreis sein könnten, mit ihrem Gewicht. Unter null: gehört zu etwas anderem. */
function betraege(text: string): Betrag[] {
  const aus: Betrag[] = [], anderer = /versteigerung/i.test(text) ? ANDERER_WERT : new RegExp(`${ANDERER_WERT.source}|verkehrswert[^€\\n]*$`, 'i')
  let alt = false
  for (const m of alle(text, new RegExp(String.raw`(?:${BETRAG}|(?<![\d.,])(\d{1,2}(?:,\d{1,3})?) ?(?:mio|million)[\wäöü.]*) ?€(?! ?(?:\/|pro |je |p\.|mtl|monatl|im monat|jährl))( ?vh?b\b)?`, 'gi'))) {
    const n = m[2] ? Math.round(zahl(m[2]) * 1_000_000) : zahl(m[1])
    if (n < 10_000) continue
    const ende = m.index + m[0].length, zeilenanfang = text.lastIndexOf('\n', m.index) + 1
    const zeile = text.slice(Math.max(zeilenanfang, m.index - 160), m.index)
    if (REGLER.test(zeile)) continue
    // Nur was seit dem letzten Betrag kam: „Garage 20.000 €, Kaufpreis 300.000 €“
    const preisDanach = PREISWORT_DANACH.test(text.slice(ende, ende + 40))
    const davor = zeile.replace(DABEI, leer).replace(BEIWORT, leer).slice(-45).replace(preisDanach ? /^.*[€|•·]/ : /^.*€/, '')
    const zeileDavor = text.slice(text.lastIndexOf('\n', zeilenanfang - 2) + 1, Math.max(0, zeilenanfang - 1))
    const ab = davor.search(PREISWORT)
    // „mit Garage, Kaufpreis …“ meint das Haus, „Garage (Preis …)“ die Garage
    // Ein Satz weiter vorn sagt nichts über den Betrag: „Strom und Wasser liegen an. 62.000 € VB“
    const teil = ab < 0 ? letzterSatz(davor) : davor.slice(davor.slice(0, ab).search(/[^,.;•|]*$/)), danach = text.slice(ende, ende + 80)
    const zeileFuer = (re: RegExp) => !davor.trim() && !zeile.trim() && re.test(zeileDavor.slice(-80).trim())
    const fremd = ANDERER_BETRAG.test(ab < 0 || NUR_BEZUG.test(davor.slice(0, ab)) ? teil : davor.slice(ab)) || (ab < 0 && anderer.test(zeile))
      || (WORT_DANACH.test(danach) && !/preis[: ]*$/i.test(davor))
      || AUFWAND.test(danach) || (ERNEUERT.test(danach) && /(?<![a-zäöüß])(?:wurden?|haben|hat)(?![a-zäöüß])/i.test(davor))
      || zeileFuer(ANDERE_ZEILE) || (n < KLEINES_BIS && (KLEINES.test(teil) || zeileFuer(KLEINE_ZEILE)))
    const alterPreis = /\b(?:statt|bisher|vorher|zuvor|ursprünglich|alter preis):? ?$/i.test(davor) || (/\bvon ?$/i.test(davor) && /^ ?(?:auf|jetzt|nun)\b/i.test(text.slice(ende, ende + 8)))
    const allein = !zeile.trim() && /^ ?(?:\n|$)/.test(text.slice(ende, ende + 3))
    const wort = NEBENPREIS.test(davor) ? 1 : ab >= 0 || preisDanach ? 5 : alt && /\b(?:jetzt|nun|nur noch|auf|neuer preis):? ?$/i.test(davor) ? 3 : 0
    const spanne = BIS_DANACH.test(danach) || BIS_DAVOR.test(zeile)
    const neu: Betrag = { n, index: m.index, ende, fremd, genannt: wort > 0 || !!m[3], gewicht: wort + (m[3] ? 3 : 0) + (allein ? 2 : 0) + (aus.length ? 0 : 1) - (fremd || alterPreis ? 9 : 0), spanne }
    // „Kaufpreis: 345.000 € 320.000 €“: Der höhere von zweien direkt nebeneinander ist durchgestrichen
    const letzter = aus[aus.length - 1]
    if (letzter && !fremd && !letzter.fremd && n >= 50_000 && n !== letzter.n && Math.min(n, letzter.n) > 0.6 * Math.max(n, letzter.n) && REDUZIERT.test(text.slice(letzter.ende, m.index))) {
      const [gilt, weg] = n < letzter.n ? [neu, letzter] : [letzter, neu]
      gilt.gewicht = Math.max(gilt.gewicht, weg.gewicht); gilt.genannt ||= weg.genannt; weg.gewicht = -9
    }
    aus.push(neu)
    alt = alterPreis
  }
  return aus
}

/** Danach ist jeder Betrag etwas anderes, außer er heißt selbst Kaufpreis */
const AUF_ANFRAGE = /(?<![a-zäöüß])(?:kauf)?preis[: ]*\n? ?(?:auf (?:an|nach)frage|vh?b|n\. ?v\.|nach vereinbarung|(?:auf )?verhandlungsbasis)(?![a-zäöüß])(?!\)?[: ]*\n? ?\d)/i
function liesPreis(text: string, felder: [Feld, number][], geld: Betrag[]): number | undefined {
  const wahl = new Wahl()
  const ja = (n: number, gewicht: number) => wahl.ja(n, gewicht, 10_000, 50_000_000)
  for (const [f, n] of felder) if (f === 'preis') ja(n, 4)
  // Steht der Betrag irgendwo als Kaufpreis da, stört es nicht, wenn auch das Darlehen so hoch ist
  const beschriftet = new Set([...felder.filter(([f]) => f === 'preis').map(([, n]) => n), ...geld.filter((b) => b.gewicht >= 5).map((b) => b.n)])
  const anfrage = text.search(AUF_ANFRAGE)
  // Eine Spanne ist der Preis eines Projekts. Steht daneben ein einzelner Kaufpreis, stammt sie aus einer Suche.
  const einzeln = beschriftet.size > 0 && geld.some((b) => !b.spanne && beschriftet.has(b.n))
  for (const b of geld) if (!(b.spanne && einzeln) && (!b.fremd || !beschriftet.has(b.n)) && (b.genannt || anfrage < 0 || b.index < anfrage)) ja(b.n, b.gewicht)
  // Ohne €: „Kaufpreis: 449.000“
  for (const m of alle(text, /(?<![a-zäöüß])(?:kauf|angebots|verkaufs|fest)?preis(?:vorstellung)?(?: ?\(vh?b\))?[: ]{1,2}(\d{1,3}(?:\.\d{3})+|\d{1,3}(?: \d{3})+|\d{6,8})(?:,\d\d)?(?! ?(?:€|m²|[\d.,%/]|(?:-|–|bis) ?\d))/gi)) ja(zahl(m[1]), 3)
  return wahl.beste
}

const WOHNWORT = String.raw`(?:wohnfläche|wohnfl\b\.?|wfl\b\.?)`
const GRUNDWORT = String.raw`(?:grundst(?:ück(?:s-?(?:fläche|größe|grösse|gr\b\.?|areal|fl\b\.?))?|\.)|(?<![a-zäöüß])gr(?:d|dst|st)(?![a-zäöüß])\.?(?:-?fl(?![a-zäöüß])\.?)?)`
/** „760 m² Grund“. „Im Grund 45“ ist dagegen eine Straße, deshalb zählt das Wort nur neben einer Fläche. */
const FLAECHE_ODER_WORT = new RegExp(`(${WOHNWORT})|(${GRUNDWORT}|(?<![a-zäöüß])grund(?![a-zäöüß]))|(nutzfläche|gartenfläche)|${M2}`, 'gi')
/** Zwischen Wort und Fläche: „Grundstück: ca. 760 m²“, „Das Grundstück hat eine Größe von 760 m²“, „Wohnfläche (inkl. 50 % Balkon) 78 m²“ */
const NUR_FUELLWORT = /^(?:[ :]|\(?\bca\b\.?\)?|(?:von|beträgt|rund|etwa|circa|ungefähr|knapp|mit|über|insgesamt|gesamt|ist|hat|misst|umfasst|verfügt|liegt|bei|einer?|(?:gesamt)?(?:größe|fläche))(?![a-zäöüß])|\(?ink?l\.? [\wäöüß/% ]{2,40}(?:\)|(?=:))|\((?:nach|laut|lt\.?|gemäß|gem\.?) [\wäöüß ]{2,20}\))*$/i
/** „Grundstück mit 40 m² Terrasse“ und „Grundstück mit 140 m² Wohnfläche“ sagen nichts über das Grundstück */
const VON_ETWAS_ANDEREM = /^ (?:[a-zäöüß]+e[nsmr]? )?(?:wohnfl|wfl|nutzfl|wohnhaus|haus|wohnung|bungalow|terrasse|garten|halle|garage|werkstatt|keller|stall|scheune|pool|teich|wald|wiese|acker)/i
/** Zwischen Fläche und Wort: „760 m² großen, eingewachsenen Grundstück“, „760 m² Süd-West-Grundstück“ */
const BEIWORT_GRUND = /^ (?:Große[nsm]? )?(?:[a-zäöüß-]{2,20}e[nsmr]?,? ){0,3}[\wäöüß-]{0,25}$/
const BEIWORT_WOHNEN = /^ (?:(?:große[nsm]?|reine[rn]?|beheizte[rn]?|gesamte[rn]?|großzügige[rn]?|nutzbare[rn]?|anrechenbare[rn]?) ){0,2}(?:gesamt)?$/i
const HAUSTEIL = String.raw`(?:(?:(?:erd|ober|dach|unter)geschoss|einlieger|souterrain|ferien)(?:s?wohnung)?|(?<![a-zäöüß])(?:(?:eg|og|dg|ug)(?![a-zäöüß])|(?:obere|untere|erste|zweite|kleine|große)[nr]? wohnung))`
const TEIL_DAVOR = new RegExp(`^(.*)${HAUSTEIL}(.*)$`, 'i')
const TEIL_DANACH = new RegExp(`^,? (?:(?:je|pro) (?:wohnung|wohneinheit|einheit|etage)|(?:im|in der|auf dem|der) ${HAUSTEIL})`, 'i')
/**
 * Gilt die Fläche nur für eine Wohnung oder ein Geschoss? „Die Erdgeschosswohnung hat 112 m²“ und „8 Wohnungen mit je 64 m²“,
 * aber nicht „Im Erd- und Obergeschoss 140 m²“ und „Haus mit Einliegerwohnung 180 m²“
 */
function nurEinTeil(davor: string, danach: string): boolean {
  if (TEIL_DANACH.test(danach)) return true
  const je = davor.match(/(?<![a-zäöüß])(?:je|jeweils|pro)(?![a-zäöüß])([^,;]*)$/i)
  if (je) return !/haus|hälfte/i.test(je[1])
  const [, vorTeil, nachTeil] = davor.match(TEIL_DAVOR) ?? []
  if (nachTeil === undefined || /[,;]|haus|hälfte|gebäude|immobilie|objekt|gesamt|zusammen|etagen|ebenen/i.test(nachTeil)) return false
  if (/(?:[/+&]|(?<![a-zäöüß])(?:und|bis)(?: (?!eine[rm]? )[a-zäöüß]+)?) ?$/i.test(vorTeil)) return false
  return /(?:mit|von|:)(?: (?:ca|rund|etwa|knapp|gut|über))? ?$/i.test(nachTeil) || !/(?<![a-zäöüß])(?:mit|inkl\.?|samt|plus)(?: [a-zäöüß-]+)? $/i.test(vorTeil)
}

/** „Wohnfläche 140 m² Grundstück 800 m²“ oder „140 m² Wohnfläche 800 m² Grundstück“: In einer Reihe steht der Wert immer auf derselben Seite. Als Drittes: Gilt er nur für einen Teil des Hauses? */
function flaechenreihen(text: string): [Feld, number, boolean][] {
  const aus: [Feld, number, boolean][] = []
  let reihe: { feld?: Feld; wert: number; von: number; ende: number }[] = []
  const lies = () => {
    // Vorn ein Wert: Dann steht er vor seinem Wort, außer hinter dem Wort kommt ein Doppelpunkt
    const wertZuerst = !reihe[0]?.feld && !(reihe.length % 2 && /^ ?:/.test(text.slice(reihe[1]?.ende)))
    const ab = reihe[0]?.feld || wertZuerst ? 0 : 1
    for (let i = ab; i + 1 < reihe.length; i += 2) { const [a, b] = wertZuerst ? [reihe[i + 1], reihe[i]] : [reihe[i], reihe[i + 1]], ende = Math.max(a.ende, b.ende); aus.push([a.feld!, b.wert, nurEinTeil(letzterSatz(text.slice(Math.max(0, b.von - 90), b.von)), text.slice(ende, ende + 40))]) }
  }
  for (const m of text.matchAll(FLAECHE_ODER_WORT)) {
    const feld: Feld | undefined = m[1] ? 'wohnen' : m[2] ? 'grund' : m[3] ? 'sonst' : undefined
    const letzter = reihe[reihe.length - 1], zwischen = letzter ? text.slice(letzter.ende, Math.min(m.index, letzter.ende + 60)) : ''
    const passt = feld ? (feld === 'grund' ? BEIWORT_GRUND : BEIWORT_WOHNEN).test(zwischen) : NUR_FUELLWORT.test(zwischen) && !(/ (?:mit|hat|über) /i.test(zwischen) && VON_ETWAS_ANDEREM.test(text.slice(m.index + m[0].length, m.index + m[0].length + 40)))
    if (!letzter || !letzter.feld === !feld || !passt) { lies(); reihe = [] }
    // „80 m² bis 200 m²“ gehört zu einer Suche oder zu mehreren Wohnungen
    const ende = m.index + m[0].length, bereich = !feld && (BIS_DANACH.test(text.slice(ende, ende + 15)) || BIS_DAVOR.test(text.slice(Math.max(0, m.index - 15), m.index)))
    reihe.push({ feld, wert: feld || bereich ? 0 : zahl(m[4]), von: m.index, ende })
  }
  lies()
  return aus
}

function liesFlaeche(text: string, zeilen: string[], felder: [Feld, number][], feld: 'wohnen' | 'grund', art?: Objekt): number | undefined {
  const [min, max] = feld === 'wohnen' ? [10, 3000] : [20, 200_000]
  const wort = feld === 'wohnen' ? WOHNWORT : GRUNDWORT
  const wahl = new Wahl()
  for (const [f, n] of felder) if (f === feld) wahl.ja(n, 3, min, max)
  const reihen = flaechenreihen(text).filter(([f]) => f === feld)
  // Im Haus zählt nur die Fläche für alles. In „Die Dachgeschosswohnung hat 89 m²“ ist die Wohnung selbst gemeint.
  for (const [, n, teil] of reihen) if (!teil || art !== 'haus') wahl.ja(n, 2, min, max)
  // Ohne Einheit nur am Zeilenende: „Wohnfläche: 140“
  for (const m of alle(text, new RegExp(String.raw`${wort}[: ]{1,3}(?:ca\.? )?(\d{2,4}(?:,\d{1,2})?)(?= ?(?:\n|$))`, 'gi'))) if (OHNE_EINHEIT['m²'](zahl(m[1]))) wahl.ja(zahl(m[1]), 1, min, max)
  if (feld === 'grund') for (const m of alle(text, new RegExp(String.raw`${GRUNDWORT}, (?:ca\.? )?${M2} groß`, 'gi'))) wahl.ja(zahl(m[1]), 2, min, max)
  if (feld === 'grund') return wahl.beste
  // Immowelt nennt die Wohnfläche oben ohne Beschriftung: „179 m²“
  const zeile = zeilen.findIndex((z, i) => /^(?:ca\. ?)?\d[\d.,]* ?m²$/.test(z) && ![zeilen[i - 1], zeilen[i + 1]].some((n) => n && deute(n)?.feld))
  const ohne = zeile < 0 ? undefined : zahl(zeilen[zeile].replace(/^ca\. ?| ?m²/g, ''))
  if (wahl.beste) {
    const nurTeile = !!reihen.length && reihen.every(([, , teil]) => teil) && !zeilen.slice(0, zeile).some((z) => new RegExp(WOHNWORT, 'i').test(z))
    return ohne && ohne > wahl.beste && nurTeile ? ohne : wahl.beste
  }
  for (const re of [
    // Der erste von zwei Werten bei „Wohn-/Nutzfläche: 140 m² / 60 m²“
    String.raw`wohn(?:fläche)?-? ?\/ ?nutzfläche[: ]*(?:ca\.? )?(\d{2,4}(?:,\d{1,2})?)(?: ?m²)? ?\/ ?(?:ca\.? )?\d`,
    String.raw`${WOHNWORT}(?:(?!nutz|keller|garage)[^\n]){0,90}?(?:gesamt|zusammen|summe)[: ]{1,3}(?:ca\.? )?${M2}`,
    String.raw`(?:^|\n) ?(?:gesamt)?fläche[: ]{1,2}(?:ca\.? )?${M2}`,
  ]) {
    const m = text.match(new RegExp(re, 'i'))
    if (m && zahl(m[1]) >= min) return zahl(m[1])
  }
  return ohne
}

/** Kurze Texte nennen oft nur eine Fläche: „Wohnung 2, 84 m², 845.000 €“ */
function einzigeFlaeche(text: string, art?: Objekt): number | undefined {
  const anderes = 'grund|garten|balkon|terrasse|loggia|keller|nutz|garage|hof|halle|laden|büro'
  const davor = new RegExp(`(?:${anderes})[^,;\\n]{0,20}$`, 'i'), danach = new RegExp(`^ ?(?:große[nmrs]? |an )?(?:${anderes})`, 'i')
  const [erste, ...weitere] = new Set(alle(text, new RegExp(M2, 'gi'))
    .filter((m) => !(art === 'haus' && nurEinTeil(letzterSatz(text.slice(Math.max(0, m.index - 90), m.index)), text.slice(m.index + m[0].length, m.index + m[0].length + 40).replace(/^ wohnfläche/i, '')))
      && !davor.test(text.slice(Math.max(0, m.index - 40), m.index)) && !danach.test(text.slice(m.index + m[0].length, m.index + m[0].length + 30)))
    .map((m) => zahl(m[1])).filter((n) => n >= 15 && n <= 500))
  return weitere.length ? undefined : erste
}

/** Bauteile mit eigenem Baujahr. Dachau, Fensterbach und Pfaffenhofen sind Orte. */
const TECHNIK = 'heizung|therme|kessel(?!s)|wärmepumpe|wärmeerz|brennwert|brenner|(?<!h)ofen|kamin|(?:anlagen|haus)technik|photovoltaik|pv[- ]|solar|klimaanlage|wallbox|pool|aufzug'
const TEIL = `${TECHNIK}|garage|carport|wintergarten|anbau|schuppen|scheune|(?<![a-zäöüß])(?:lager|maschinen)?halle|nebengebäude|gartenhaus|dach(?!au|gescho|wohn)|fenster(?!bach)|küche|bäder|(?<![a-zäöüß])bad(?:ezimmer)?(?![a-zäöüß])|elektrik`
const IST_TECHNIK = new RegExp(TECHNIK, 'i'), IST_TEIL = new RegExp(TEIL, 'i')
/** „Garage (Baujahr 1999)“ und „Fenster aus dem Jahr 2004“, aber nicht „Haus mit Garage, erbaut 1978“ */
const VOM_TEIL = new RegExp(`(?:${TEIL})[a-zäöüß-]* ?\\($|^(?:(?:die|das|der) )?[a-zäöüß-]*(?:${TEIL})[a-zäöüß-]*(?::|[^,:]{0,40}$)`, 'i')
const DIREKT_VOM_TEIL = new RegExp(`(?:${TEIL})[a-zäöüß-]*(?: (?:stamm(?:t|en)|ist|sind|wurden?|komm(?:t|en)))? ?$`, 'i')
const HAUSWORT = /(?<!garten|gäste|pool|neben|gewächs|bade)(?:haus|wohnung|villa|bungalow|hälfte)(?![a-zäöüß])|(?<![a-zäöüß])(?:EFH|DHH|ZFH|MFH|REH|RMH|ETW)(?![a-zäöüß])|\d ?(?:zi\.|zimmer)/i
const TATWORT = /(?<![a-zäöüß])(?:wird|werden|wurden?|hat|haben|ist|sind|sorgt|erfolgt|verfügt|gehör(?:t|en)|besitzt|bietet|befinde[tn]|kommt|läuft)(?![a-zäöüß])/i
/**
 * Wie sicher ist „…, Baujahr 1985“ das Haus? Bei „Neue Gastherme, Bj. 2016“ gar nicht. „Haus mit Garage (Baujahr 1985)“ und
 * „EFH, Garage, Keller, Bj. 1985“ meinen das Haus, „Heizungsart: Gas, Baujahr: 1985“ meistens auch.
 */
function gewichtBaujahr(vor: string, doppelpunkt: boolean): number {
  const teile = vor.replace(/(?<![\wäöüß])Bad (?=[A-ZÄÖÜ])/g, '').split(/,(?!\d)|\/| [-–] /).map((x) => x.trim()).filter(Boolean), letztes = teile[teile.length - 1] ?? ''
  if (!IST_TEIL.test(letztes) || (!TATWORT.test(vor) && teile.some((x) => HAUSWORT.test(x)))) return 3
  if (doppelpunkt && /^[^:]{2,30}: ?[^: ]/.test(vor)) return 0.5
  return IST_TECHNIK.test(letztes) || teile.every((x) => IST_TEIL.test(x)) ? 0 : 3
}
function liesBaujahr(text: string, felder: [Feld, number][]): number | undefined {
  const wahl = new Wahl()
  const ja = (jahr: string | number, gewicht: number) => wahl.ja(Number(jahr), gewicht, 1500, 2040)
  const satzanfang = (m: RegExpMatchArray) => text.slice(Math.max(0, m.index! - 80), m.index).split(/[\n!?•|]|\. /).pop()!.trimStart()
  for (const [f, n] of felder) if (f === 'baujahr') ja(n, 3); else if (f === 'baujahrAusweis') ja(n, 1)
  for (const m of alle(text, /\b(?:baujahr|bj\b\.?)([^\d\n]{0,45}?)(?:(?:0?[1-9]|1[0-2])[./])?(\d{4})(?!\d)/gi)) {
    // „Baujahr der Heizung 2015“ und „Baujahr vor 1949“ sagen nicht, wann das Haus gebaut wurde
    if (IST_TEIL.test(m[1]) || /(?<![a-zäöüß])(?:vor|nach|bis) $/i.test(m[1])) continue
    // „1984 Baujahr | …“: Das Jahr steht vor dem Wort
    if (/^[^|•·]{0,30}[|•·]/.test(m[1]) && /\d{4} (?:[\wäöüß-]+ )?$/.test(text.slice(Math.max(0, m.index - 30), m.index))) continue
    ja(m[2], Math.min(gewichtBaujahr(satzanfang(m), /^ ?:/.test(m[1])), /energieausweis/i.test(m[1]) ? 1 : 3))
  }
  // „1984 Baujahr“
  for (const m of alle(text, /(?:^|[\n|•·]) ?(\d{4}) baujahr(?= ?(?:$|[\n|•·]))/gi)) ja(m[1], 3)
  for (const m of alle(text, /(?<![\d.,-] ?)(\d{4}) baujahr(?![\wäöüß])(?!:? ?(?:heiz|anlagen|haustech|laut|lt|gem|[\wäöüß. ]{0,12}(?:1[5-9]|20)\d\d(?![\d.])))/gi)) ja(m[1], 1)
  for (const m of alle(text, /(?<!neben|garten|gäste|pool|garagen|gewächs|treppen|photovoltaik|pv-|solar|heizungs|klima|alarm|außen)(?:haus|gebäude|immobilie|objekt|wohnung|anlage)[^\d.\n]{0,40}?(\d{4}) (?:erbaut|errichtet|gebaut|fertiggestellt)/gi)) ja(m[1], 1)
  for (const m of alle(text, /(?<![a-zäöüß])(?:erbaut|errichtet|gebaut|fertiggestellt|aus dem (?:bau)?jahre?)(?: im jahre?| in| um| ca\.?)* (\d{4})(?!\d)/gi)) if (!VOM_TEIL.test(satzanfang(m)) && !DIREKT_VOM_TEIL.test(satzanfang(m))) ja(m[1], 1)
  for (const m of alle(text, /(?<![a-zäöüß])(?:erbaut|errichtet|gebaut|fertiggestellt) (?:wurden?|ist) ([^\d.\n]{2,40}?)(\d{4})(?!\d)/gi)) if (!VOM_TEIL.test(m[1])) ja(m[2], 1)
  for (const m of alle(text, /(?<!\d)(\d{4}) (?:erbaut|errichtet|gebaut|fertiggestellt)e[nrms]? (?:[\wäöüß-]+ ){0,2}[\wäöüß-]*(?:haus|häuser|hälfte|gebäude|wohnung|wohnanlage|immobilie|villa|bungalow)/gi)) ja(m[1], 1)
  // „1978 in massiver Bauweise errichtet“
  for (const m of alle(text, /(?<!\d)(\d{4})(?: [Ii]n (?:[a-zäöüß-]+ )?[A-ZÄÖÜ][a-zäöüß-]+| als [A-ZÄÖÜ][a-zäöüß-]+)? (?:erbaut|errichtet|gebaut|fertiggestellt)(?![a-zäöüß])/g)) if (!VOM_TEIL.test(satzanfang(m)) && !DIREKT_VOM_TEIL.test(satzanfang(m))) ja(m[1], 1)
  // „Altbau von 1912“ und „Fertigstellung: Sommer 2027“
  for (const m of alle(text, /(?<![a-zäöüß-])(?:(?:alt|neu|platten|fachwerk|massiv|ziegel|backstein|klinker)bau|villa|bungalow|[a-zäöüß-]{0,30}(?:hälfte|(?<!garten|gäste|neben|bade|treppen|gewächs)haus)) (?:aus|von|anno) (?:ca\.? )?(\d{4})(?!\d| bis)/gi)) ja(m[1], 1)
  if (!wahl.beste) for (const m of alle(text, /(?<![a-zäöüß])(?:fertigstellung(?:sjahr)?|bezugsfertig)(?! der (?:sanier|modern|renov))[^\d\n]{0,25}(?:\d{1,2}[./] ?|q[1-4]\/? ?|[1-4]\. ?quartal )?((?:19|20)\d\d)(?!\d)/gi)) ja(m[1], 1)
  return wahl.beste
}

/** Das Dach selbst, nicht „unter dem Dach“ oder „Solaranlage auf dem Dach“ */
const DACH = /(?:(?<![a-zäöü]|unter[ms] |(?:unter|auf) (?:dem|einem|das) )|(?<=(?<![a-zäöü])(?:flach|sattel|walm|krüppelwalm|pult|spitz|steil|mansarden?|zelt|reet|stroh|ziegel|schiefer|blech|haus|haupt)))dach(?!geschoss|boden|terrasse|schräg|studio|ausbau|fenster|fläche|garten|zimmer|balken|kammer)/gi

/** „Gasheizung, Fenster 2015 erneuert“: Das Jahr gehört zu den Fenstern. „Heizung, Dach und Fenster 2015“ meint dagegen alle. */
const ANDERER_TEIL = /, ?(?:neue[nrs]? )?(?:fenster|dach|bad|bäder|küche|fassade|elektrik|leitungen|haustür|garage|carport|böden)(?![^.]*(?<![a-zäöüß])(?:und|sowie)(?![a-zäöüß]))/i
const GEBAUT = /(?<!ein|um|aus|an)(?:ge|er)baut|errichtet|gültig|baujahr (?:des|der (?:immobilie|wohnung))/i
const BAUTEIL = /(?<![a-zäöüß-])(?:[a-zäöüß]*fenster|dach(?!geschoss|ausbau|boden)|bad(?:ezimmer)?(?![a-zäöüß])|bäder|küche|fassade|elektrik|leitungen|haustür|garage|carport|böden|[a-zäöüß-]*(?:heizung|therme|kessel))/i
/** „Bei der Sanierung 2001 wurden Dach, Fenster, Elektrik und die Heizung erneuert“: Das Jahr vorn gilt für alles, was folgt. „2016 saniert und mit Gasheizung“ sagt dagegen nichts über die Heizung. */
const GILT_FUER_ALLE = /(?<![a-zäöüß])(?:wurden?|erhielt(?:en)?|bekam(?:en)?|haben|hat)(?![a-zäöüß])/i
const NEUER_GEDANKE = /(?<![a-zäöüß])(?:mit|gibt|ist|sind|verfügt|besitzt|liegt|läuft|(?:be|ge)?heizt|bleibt|älter|nicht|außer|ohne)(?![a-zäöüß])/i
/** „Heizung Bj. 1978“ und „Heizung (1978)“ */
const DIREKT_DAHINTER = /^[a-zäöüß-]+(?: ?(?:&|und) ?(?:dach|fenster|heizung|therme|bad|bäder|elektrik|fassade))* ?[:(]? ?(?:(?:von|aus|seit|erneuert|einbau|bj\.?|baujahr)(?: dem jahr)? ?)?$/i
/** „Dach, Fenster: Baujahr 2001“ */
const LISTE_MIT_JAHR = /^[a-zäöüß-]+(?: ?(?:,|\/|&|und) ?[a-zäöüß-]+){1,3} ?: ?(?:(?:baujahr|bj\.?|von|aus) ?)?(?:19[5-9]|20[0-4])\d(?!\d)/i
/** „vor 5 Jahren erneuert“, aber nicht „vor 8 Jahren gekauft“ */
const VOR_JAHREN = String.raw`(?<![a-zäöüß])(?:vor (?:etwa |rund |gut |knapp |circa |ca\.? ?)?(?:\d{1,2}|einem|zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|zwölf|fünfzehn|zwanzig|wenigen) jahr(?:en)?|(?:im )?(?:letzten?|vorigen|vergangenen|dieses)s? jahre?)(?![a-zäöüß])`
const SEIT_JAHREN = new RegExp(`^[^.,;]{0,50}${VOR_JAHREN}`, 'i'), VORN_JAHREN = new RegExp(`${VOR_JAHREN} (?:wurden?|kam(?:en)?|haben wir|erhielt(?:en)?|bekam(?:en)?|gab es)(?: [a-zäöüß-]+){0,3} ?$`, 'i')
const GEKAUFT = /gekauft|erworben|gezogen|übernommen|geerbt|gewartet|geprüft|gereinigt/i
/**
 * Steht bei Heizung, Dach oder Fenstern ein Jahr oder das Alter? „1975 gebaut und mit Ölheizung“ zählt nicht,
 * „Baujahr: 1978 Heizung: Gas“ auch nicht: Da ist das Jahr das Baujahr des Hauses.
 */
function jahrGenannt(saetze: string[], wort: RegExp, baujahr?: number): boolean {
  const jahr = String.raw`(?<!\d)((?:19[5-9]|20[0-4])\d)(?!\d)`
  return saetze.some((satz) => alle(satz, wort).some((m) => {
    const danach = satz.slice(m.index, m.index + 200), davor = satz.slice(Math.max(0, m.index - 35), m.index)
    if (/^[^.,;\d]{0,60}(?:(?:aus dem|vom|von) baujahr|original|im originalzustand|bauzeitlich|zustand des baujahre?s|so alt wie (?:das|die) (?:haus|gebäude|wohnung))(?![a-zäöüß])/i.test(danach) || LISTE_MIT_JAHR.test(danach)) return true
    if (!GEKAUFT.test(danach.split(/[.,;]/)[0]) && (SEIT_JAHREN.test(danach) || VORN_JAHREN.test(satz.slice(Math.max(0, m.index - 60), m.index)))) return true
    const vorn = satz.slice(Math.max(0, m.index - 200), m.index).match(new RegExp(`^(.*)${jahr}(.*)$`))
    if (vorn && Number(vorn[2]) !== baujahr && !BAUTEIL.test(vorn[1]) && !NEUER_GEDANKE.test(vorn[3]) && !GEBAUT.test(vorn[3]) && (GILT_FUER_ALLE.test(vorn[3].slice(0, 60)) || GILT_FUER_ALLE.test(vorn[1].slice(-30)))) return true
    if (/^[^,;]{0,40}?(?<!\d)\d{1,2} jahre? (?:alt|jung)(?![a-zäöüß])/i.test(danach) && !/(?:haus|wohnung|gebäude|hälfte) mit [^,]{0,30}$/i.test(davor)) return true
    const nach = danach.match(new RegExp(`^(.{0,60}?)${jahr}(.{0,12})`)), vor = davor.match(new RegExp(`^(.*)${jahr}(.*)$`))
    if (nach && !GEBAUT.test(nach[1] + nach[3]) && !ANDERER_TEIL.test(nach[1]) && (Number(nach[2]) !== baujahr || DIREKT_DAHINTER.test(nach[1]))) return true
    // „Fenster 2018, Heizung älter“: Das Jahr gehört zu den Fenstern
    return !!vor && !GEBAUT.test(vor[3]) && Number(vor[2]) !== baujahr && !(vor[3].includes(',') && ANDERER_TEIL.test(', ' + vor[1]))
  }))
}

/** Eine Zeile wie „Modernisierungen 2019:“, „Kernsanierung 1996/1997“ oder nur „2019“ */
const JAHR_ALS_KOPF = /^(?=.{4,90}$)([^\d:]*)(?<!\d)((?:19[5-9]|20[0-4])\d)(?!\d)(?: ?[-–/] ?\d{2,4})?\)?([^\d:]{0,60})(:?)$/
const ARBEITEN = /sanier|modernis|renovier|erneuer|umbau|umgebaut|maßnahme|arbeiten|investi|instand/i
const STICHPUNKT = /^[-–•·*✓✔►▪»>+] ?(?=[^\d\s])/
/** Unter „Modernisierungen 2019:“ gilt das Jahr für jeden Punkt der Liste */
function unterJahr(text: string): string[] {
  const zeilen = text.split('\n').map((z) => z.trim()).filter(Boolean), aus: string[] = []
  zeilen.forEach((z, i) => {
    const kopf = z.match(JAHR_ALS_KOPF)
    if (!kopf || STICHPUNKT.test(z)) return
    const arbeiten = ARBEITEN.test(kopf[1] + kopf[3])
    // „Baujahr“ und „1975“ stehen oft untereinander. Dann ist das Jahr ein Wert und keine Überschrift.
    if (!arbeiten && (!/^(?:im jahr|in)? ?$/i.test(kopf[1]) || kopf[3].trim() || (!kopf[4] && /^(?!.*\d).*(?::$|jahr|sanier|modernis|renovier|verfügbar|bezug)/i.test(zeilen[i - 1] ?? '')))) return
    const punkte = STICHPUNKT.test(zeilen[i + 1] ?? '')
    if (!punkte && !(arbeiten && kopf[4])) return
    for (const p of zeilen.slice(i + 1, i + 16)) {
      if (punkte ? !STICHPUNKT.test(p) : p.length > 60 || /[:.]/.test(p)) break
      if (!/(?:19|20)\d\d/.test(p)) aus.push(`${kopf[2]} wurden ${p.replace(STICHPUNKT, '')}`)
    }
  })
  return aus
}

const KREIS = String.raw`(?<![\wäöüß-])[A-ZÄÖÜ][\wäöüß]{1,30}(?:-[A-ZÄÖÜ]?[\wäöüß]{1,30}){0,4}(?: (?:am|an der|im|in der|a\. ?d\.) [A-ZÄÖÜ][\wäöüß]{1,30})?`

/** „zzgl. MwSt.“ direkt nach dem Prozentsatz, aber nicht „inkl. MwSt. zzgl. Notar“ */
const OHNE_STEUER = /^(?:(?!inkl|einschl)[^%]){0,45}?(?:zzgl|zuzüglich|plus|\+)[^%]{0,8}(?:%[^%]{0,3})?[^%]{0,25}(?<![a-zäöüß])(?:mwst|mehrwertst|ust|umsatzst)|^ ?netto(?![a-zäöüß])/i
/** Verkauf ohne Makler. Überschriften wie „Ohne Makler verkaufen?“ und „Immobilien von privat gesucht“ zählen nicht. */
const VON_PRIVAT = new RegExp([
  String.raw`(?<!oder |immobilien? |häuser |wohnungen |angebote |anzeigen |auch |(?<![a-zäöüß])kauf(?:en)? )(?<![a-zäöüß])von privat(?! (?:oder|und|gesucht|(?:ver|an)?kaufen|mieten)|[a-zäöüß?])`,
  String.raw`(?<!oder )(?<![a-zäöüß])(?:ohne|keine?) makler(?:anfragen|anrufe|gebühr(?:en)?|kosten)?(?! (?:(?:zu |selbst )?(?:ver)?kaufen)|[a-zäöüß?])`,
  String.raw`makler(?:anfragen|anrufe)?(?: sind)? (?:zwecklos|unerwünscht|nicht erwünscht|bitte nicht)`, String.raw`(?<![a-zäöüß])makler (?:ist|sind) (?:keiner?|nicht) (?:dabei|beteiligt)`,
  String.raw`(?<!(?:immobilien?|häuser|wohnungen|angebote|anzeigen|objekte) )(?<![a-zäöüß])direkt (?:vom|von den|durch (?:den|die)) eigentümer(?:in|n)?(?![a-zäöüß?]| (?:gesucht|kaufen))`, String.raw`(?<![a-zäöüß])privatverkauf(?= ?(?:$|[\n,.;!|)–-]))`,
].join('|'), 'i')
/** „Vermittlungsprovision 3.000,- €“ */
const MINDESTENS = new RegExp(String.raw`(?<![a-zäöüß])(?:mindestens|mind\.?|min\.?)(?: jedoch| aber)?,? ${BETRAG} ?€`, 'i')
const FESTE_PROVISION = new RegExp(String.raw`(?<![a-zäöüß-])(?!gesamt|verkäufer|innen|mindest)[\wäöüß-]{0,20}(?:provision|courtage):?(?: (?:für|des|vom|den|der|die|käufers?|erwerbers?|beträgt|ist|in|höhe|von|i\.? ?h\.? ?v\.?|pauschal[a-z]*|fest[a-z]*|einmalig[a-z]*|ca\.?|nur):?){0,6} ?${BETRAG} ?€`, 'gi')
function liesProvision(text: string, felder: [Feld, number][] = [], preis?: number): number | undefined {
  const flach = text.replace(/\n/g, ' ').replace(/(?<=\d) ?(?:prozent|v\. ?h\.)(?![a-zäöüß])/gi, ' %')
    // „inkl. 19 % MwSt.: 3,57 %“: Der Steuersatz stört beim Lesen
    .replace(/(?<![\d.,])(?:16|19)(?:,0+)? ?% ?(?=[^%\d]{0,12}(?:mwst|mehrwertst|ust\b|umsatzst))/gi, '')
    .replace(/(?<![a-zäöüß])prov\.?-?frei(?![a-zäöüß])/gi, 'provisionsfrei').replace(/(?<![a-zäöüß])prov\.(?![a-zäöüß])/gi, 'Provision')
    .replace(/(?<![a-zäöüß-])(?:(?:makler|vermittlungs|erfolgs)?-?honorar|(?:makler|vermittlungs)-?(?:gebühr(?:en)?|kosten|entgelt))(?![a-zäöüß-])/gi, 'Provision')
  /** Fester Betrag samt Mehrwertsteuer. Bei kleinen Preisen ist er oft deutlich mehr als 3,57 %. */
  const alsSatz = (m: RegExpMatchArray, ende: number) => {
    const b = zahl(m[1]) * (OHNE_STEUER.test(flach.slice(ende, ende + 90)) ? 1.19 : 1)
    return preis && b >= 500 && b <= Math.max(preis * 0.08, Math.min(6000, preis * 0.25)) ? Math.round((b / preis) * 1e6) / 1e4 : undefined
  }
  const saetzeProzent = [
    ...alle(flach, /(?<![a-zäöüß-])(käufer[\wäöü-]*|(?!gesamt|verkäufer|innen)[\wäöüß-]{0,20}(?:provision|courtage)(?!sfrei))([^%€]{0,90}?)(?<![\d.,])(\d(?:[.,]\d{1,3})?) ?%(?! (?:soll)?zins)/gi)
      // Der Satz gehört zum letzten Wort davor: „provisionsfrei, Grunderwerbsteuer 5 %“
      .filter((m) => /(?:provision|courtage)(?!sfrei)|(?<![a-zäöüß])je(?:weils)?(?![a-zäöüß])/i.test(m[1] + m[2]) && !/gesamt|verkäuferprov|steuer|notar|grundbuch|nebenkosten|zins|tilgung|eigenkapital|rendite/i.test(m[2])),
    ...alle(flach, /()()(?<![\d.,])(\d(?:[.,]\d{1,3})?) ?% (?:inkl\. mwst\. )?(?:[|•·] )?(?:(?:käufer|makler)?-?(?:provision|courtage)(?!sfrei)|käuferanteil)/gi),
  ]
    // „3 % zzgl. MwSt.“ sind 3,57 %
    .map((m) => {
      const ende = m.index + m[0].length, danach = flach.slice(ende, ende + 90), n = zahl(m[3]) * (OHNE_STEUER.test(danach) ? 1.19 : 1)
      if (n < 4.8) return { n, ende }
      // „7,14 %, je zur Hälfte von Käufer und Verkäufer“ und „7,14 % (jeweils 3,57 %)“
      const anteil = danach.match(/^[^%]{0,40}(?<![a-zäöüß])je(?:weils)? (?:ca\.? )?(\d(?:[.,]\d{1,3})?) ?%/i)
      return { n: anteil ? zahl(anteil[1]) : /hälftig|zur hälfte|zu gleichen teilen/i.test(danach) ? n / 2 : n, ende }
    })
    .map((p) => ({ ...p, n: Math.round(p.n * 1000) / 1000 })).filter(({ n }) => n >= 0.5 && n <= 7.2)
  if (saetzeProzent.length) {
    // „3,57 %, mindestens 3.570 €“
    const [{ n, ende }] = saetzeProzent, m = flach.slice(ende, ende + 90).match(MINDESTENS)
    return Math.max(n, (m && alsSatz(m, ende + m.index! + m[0].length)) ?? 0)
  }
  const frei = /(?<!verkäufer )(?:provisions|courtage|makler)frei|keine (?:zusätzliche )?(?:käufer|makler)?(?:provision|courtage)|ohne (?:zusätzliche )?(?:käufer|makler)?(?:provision|courtage)|(?:provision|courtage)(?: für (?:den )?käufer)?:? ?(?:nein|keine|0(?:,0+)? ?%)(?! angabe|[a-zäöüß\d])|(?<!verkäufer-?)(?:provision|courtage)[^.,;%]{0,40}? (?:fällt[^.,;%]{0,25} nicht an|entfällt)(?![a-zäöüß])/i.test(flach) || VON_PRIVAT.test(text)
  if (frei) return 0
  return alle(flach, FESTE_PROVISION).map((m) => alsSatz(m, m.index + m[0].length)).find((n) => n) ?? felder.find(([f, n]) => f === 'provision' && n)?.[1]
}

/** „im Jahr“, „jährlich“ und „p. a.“, aber nicht „Baujahr“, „im Jahr 2023 erhöht“ und „jährlich steigend“ */
const JAEHRLICH = /^jahres|(?:pro|im|je|\/|\() ?jahr(?![a-zäöüß]| ?(?:19|20)\d\d)|jährlich(?![a-zäöüß]| (?:steig|ange|anp|erhöh|index))|^jährlich|p\. ?a\b/i
function liesHausgeld(text: string, felder: [Feld, number][]): number | undefined {
  const wort = '(?:haus|wohn)geld(?![a-zäöüß])'
  const danach = (zwischen: string) => alle(text, new RegExp(String.raw`${wort}(${zwischen})${BETRAG} ?€([^€\n]{0,18})`, 'gi')).map((m) => zahl(m[2]) / (JAEHRLICH.test(m[1] + '€' + m[3]) ? 12 : 1))
  const lesarten = [
    ...felder.filter(([f]) => f === 'hausgeld').map(([, n]) => n),
    // Dazwischen darf ein Datum stehen: „Hausgeld (Stand 2026): 285 €“
    ...danach('(?:[^\\d€\\n|]|(?<!\\d)(?:\\d{1,2}[./]){0,2}20\\d\\d(?!\\d)){0,40}'),
    ...alle(text, new RegExp(String.raw`${BETRAG} ?€ (?:monatliches )?${wort}`, 'gi')).map((m) => zahl(m[1])),
    ...danach('[^\\d€\\n|]{0,40}[\\n|] ?(?:ca\\.? )?'),
    // „Hausgeld: 285“ ohne €, aber nicht „Hausgeld 2026“
    ...alle(text, new RegExp(String.raw`${wort}(?: ?\([^)\n]{0,20}\)| (?:pro|im) monat)?(?:[: ]{1,3}|:? ?\n ?)(?:ca\.? )?(?!20\d\d(?!\d))(\d{2,4})(?:,(?:\d{2}|-+|–))?(?= ?(?:\n|$|mtl|monatl|pro monat|im monat|\/ ?monat))`, 'gi')).map((m) => zahl(m[1])).filter((n) => n >= 50 && n <= 2500),
  ]
  return lesarten.map((n) => Math.round(n)).find((n) => n >= 20 && n <= 5000)
}

function liesMiete(text: string, felder: [Feld, number][], preis?: number, art?: Objekt): number | undefined {
  const wort = String.raw`((?:jährliche[nr]? )?(?:jahres[\wäöü-]*miete|(?:netto|kalt|ist|monats)[\wäöü-]*miete|mieteinnahmen?|mieterträge?))`
  const danach = (zwischen: string) => alle(text, new RegExp(String.raw`${wort}(${zwischen})${BETRAG} ?€(?! ?(?:\/|pro|je) ?m²)([^€]{0,18})`, 'gi')).map((m) => [zahl(m[3]), JAEHRLICH.test(m[1] + m[2] + '€' + m[4])] as const)
  const lesarten = [
    ...felder.filter(([f]) => f === 'miete').map(([, n]) => [n, false] as const),
    ...danach('[^€\\n|]{0,60}?'),
    ...alle(text, new RegExp(String.raw`${BETRAG} ?€ ${wort}([^€\n|]{0,18})`, 'gi')).map((m) => [zahl(m[1]), JAEHRLICH.test(m[2] + m[3])] as const),
    // Höchstens ein Zeilenumbruch dazwischen, sonst gehört der Betrag zu etwas anderem
    ...danach('[^€\\n]{0,60}?[\\n|][^€\\n]{0,30}?'),
    ...alle(text, new RegExp(String.raw`${BETRAG} ?€\n${wort}([^€\n|]{0,18})`, 'gi')).map((m) => [zahl(m[1]), JAEHRLICH.test(m[2] + m[3])] as const),
  ]
  // „KM 435 €“ und „vermietet für 580 € kalt“. Im Haus kann das auch nur eine von mehreren Wohnungen sein. Klein geschrieben sind es Kilometer.
  for (const m of alle(text, new RegExp(String.raw`(?<![A-Za-zÄÖÜäöüß]|\d |\d)(?:(J)(?:NKM|nkm)|N?KM)[: ]{1,3}(?:ca\.? )?${BETRAG} ?€`, 'g'))) if (m[1] || art === 'wohnung') lesarten.push([zahl(m[2]), !!m[1]])
  if (art === 'wohnung') for (const m of alle(text, new RegExp(String.raw`${BETRAG} ?€(?: ?(?:\/ ?|pro |im )monat| mtl\.?| monatlich)? (?:netto)?kalt(?![a-zäöüß])`, 'gi'))) lesarten.push([zahl(m[1]), false])
  // „Mieteinnahmen: 24.000 €“ kann im Monat oder im Jahr heißen. Mehr als ein Viertel des Kaufpreises im Jahr zahlt niemand.
  return lesarten.flatMap(([n, jahr]) => (jahr ? [n / 12, ...(preis ? [n] : [])] : preis ? [n, n / 12] : n <= 5000 ? [n] : [])).map((n) => Math.round(n))
    .find((n) => n >= 80 && n <= 30_000 && !(preis && (n * 48 > preis || n * 2000 < preis)))
}

/** Ein Name je Haustyp: „2-Familien-Haus“ → „Zweifamilienhaus“, „RMH“ → „Reihenmittelhaus“, „Haus mit 6 Wohnungen“ → „6-Familienhaus“ */
const VIELE = 'drei|vier|fünf|sechs|sieben|acht|neun|zehn|[3-9]|[1-9]\\d'
const TYPNAMEN: [RegExp, string][] = [
  [/(?<![\wäöüß-])(?:(?:1|ein) ?-?(?: ?\/ ?| bis | oder | ?))?(?:2|zwei)[- ]?familien-?(?:wohn)?haus/gi, 'Zweifamilienhaus'],
  [/(?<![\wäöüß-])(?:1|ein)[- ]?familien-(?:wohn)?haus|(?<![\wäöüß-])1[- ]?familienhaus/gi, 'Einfamilienhaus'],
  [/(?<![\wäöüß-])(?:wohn)?haus mit (?:2|zwei) (?:[a-zäöüß]+en )?(?:wohnungen|(?:wohn)?einheiten|parteien)/gi, 'Zweifamilienhaus'],
  [new RegExp(`(?<![\\wäöüß-])(?:wohn)?haus mit (${VIELE}) (?:[a-zäöüß]+en )?(?:wohnungen|(?:wohn)?einheiten|parteien)`, 'gi'), '$1-Familienhaus'],
  [/(?:end|eck)reihenhaus|reihen-(?:end|eck)haus|reihenhaus ?\((?:end|eck)haus\)/gi, 'Reihenendhaus'], [/mittelreihenhaus|reihen-mittelhaus/gi, 'Reihenmittelhaus'],
  [/(?<![\wäöüß-])miet(?:s|wohn)haus/gi, 'Mehrfamilienhaus'],
  ...Object.entries({ EFH: 'Einfamilienhaus', ZFH: 'Zweifamilienhaus', DHH: 'Doppelhaushälfte', REH: 'Reihenendhaus', RMH: 'Reihenmittelhaus', MFH: 'Mehrfamilienhaus' }).map(([kurz, name]) => [new RegExp(`(?<![\\wäöüß-])${kurz}(?![\\wäöüß])`, 'g'), name] as [RegExp, string]),
]
/** „EG-Wohnung 110 m², OG-Wohnung 91 m²“ und „Wohnung 1“ bei einem Haus sind Teile davon. Bei einer Wohnung steht sie selbst zuerst da. */
const TEILWOHNUNG = /(?<![a-zäöüß])(?:(EG|OG|DG|UG|(?:erd|ober|dach|unter|hoch)geschoss|parterre|souterrain|anbau|einlieger|obere|untere)[- ]?(?:wohnung|whg\.?)|(?:wohnung|whg\.?|WE|wohneinheit) (?:im (?:\d\. ?)?(EG|OG|DG|UG|(?:erd|ober|dach|unter)geschoss|souterrain|anbau)|(oben|unten|links|rechts|\d{1,2}(?![\d.,]|[ -]?(?:zi|raum|m²|€)))))(?![a-zäöüß])/gi
/** „Das Reihenhaus nebenan“ und „die benachbarte Doppelhaushälfte“ */
const NACHBARHAUS = /(?<![\wäöüß-])[\wäöüß-]{0,30}(?:haus|hälfte|wohnung)(?:es)? (?:nebenan|de[rs] nachbarn?|in der (?:nachbarschaft|umgebung))(?![a-zäöüß])|(?:benachbarte|angrenzende)[nrs]? [\wäöüß-]{0,30}(?:haus|hälfte|wohnung)(?![a-zäöüß])/gi
function typtext(text: string): string {
  const t = TYPNAMEN.reduce((s, [re, name]) => s.replace(re, name), text).replace(NACHBARHAUS, leer), teile = alle(t, TEILWOHNUNG)
  const haus = alle(t, /(?<![a-zäöüß])(?:(?:ein|zwei|mehr)familienhaus|(?:doppel|reihen)[a-zäöüß]*haus|(?:(?<!\d)\d{1,2}|drei|vier|fünf|sechs|sieben|acht|neun|zehn)-?(?:familien|parteien)-?haus)/gi).find((m) => !VERWEIS.test(t.slice(Math.max(0, m.index - 50), m.index)))
  const zusammen = haus && haus.index < teile[0]?.index && new Set(teile.map((m) => (m[1] ?? m[2] ?? m[3]).toLowerCase())).size > 1
  return zusammen ? t.replace(TEILWOHNUNG, leer) : t
}

/** Drei und mehr Wohnungen. „Wohnung in einem 6-Parteienhaus“ ist trotzdem eine Wohnung. */
const GROESSERES_HAUS = /(?<!(?<![a-zäöü])(?:in|im|des|dem|einem|einer|eines|diesem) (?:[\wäöüß-]+e[mnr] ){0,2})(?:(?:drei|vier|fünf|sechs|sieben|acht|neun|zehn|(?<!\d)(?:[3-9]|[1-9]\d))-?(?:familien|parteien)-?haus|(?<![\d-])(?:[3-9]|[1-9]\d)-FH\b|wohn- ?(?:und|\/|&) ?geschäftshaus)/gi
const WOHNEINHEITEN = /(?<![\d.,])(?:drei|vier|fünf|sechs|sieben|acht|neun|zehn|[3-9]|[1-9]\d) wohneinheiten/gi

/** „im Zweifamilienhaus“, „das Haus“, „die Wohnung oben“: beschreibt nur das Drumherum, nicht was verkauft wird */
const VERWEIS = /(?<![a-zäöüß])(?:in|im|am|ins|zum|des|dem|das|einem|eine[rs]|diese[mrs]?|die|der|beiden?|jeder?) (?:[\wäöüß-]+e[mnrs]?,? ){0,2}$/i
/** Nur „im Zweifamilienhaus“ oder „in der Wohnung“. „Diese Dachgeschosswohnung“ meint dagegen oft das Angebot selbst. */
const UMFELD = /(?<![a-zäöüß])(?:in|im|am|ins|zum|des|eines) (?:(?:der|dem|den|einer|einem|diese[mr]) )?(?:[\wäöüß-]+e[mnrs]?,? ){0,2}$/i
const WOHNUNG = /(?<![a-zäöüß])(?:(?!einlieger|ferien|miet|zweit)[a-zäöüß\d-]{1,30}wohnung|maisonette|penthouse|(?:mikro|mini|studenten|senioren)?-?app?arte?ment|loft|ETW|Whg)(?![a-zäöüß])/gi
const HAUS = /(?<![a-zäöüß])(?:[a-zäöüß\d-]{0,20}(?:(?:ein|zwei)familienhaus|doppelhaus(?:hälfte)?|haushälfte|reihen[a-zäöü]{0,12}haus|bungalow|villa|town ?house|tiny ?house|(?:kaffeemühlen|stadt|fachwerk|siedlungs|architekten|land|bauern|holz|block|fertig|massiv|ketten|atrium|guts|herren|ferien|einzel|schweden|friesen|reetdach|forst|pfarr|kapitäns|wochenend|mehrgenerationen)haus)|(?:rest|bauern|aussiedler|(?:drei|vier)(?:seit(?:en)?|kant))hof|hofstelle|hofreite)(?![a-zäöüß])/gi
/** Ganze Häuser mit Mietern. „Wohn- und Geschäftshaus“ steht oft auch bei einzelnen Wohnungen. */
const ZINSHAUS = /mehrfamilienhaus (?:zum kauf|zu verkaufen)|(?<!wohn- ?(?:und|\/|&) ?)geschäftshaus|zinshaus|renditeobjekt/gi
/** „Objekttypen: Etagenwohnung, Wohnung“. Folgt gleich die nächste Art, ist es die Auswahl einer Suche. */
const OBJEKTTYP = /(?:objekt|immobilien)-?(?:art|typ)(?:en)?(?![a-zäöüß])[: ]*\n? ?([^\n]{3,60})(?!\n ?(?:haus|häuser|wohnung|wohnungen|grundstücke?|gewerbe[a-zäöü]*) ?(?:\n|$))/gi

/** text: vorbereitet mit typtext */
function liesArt(text: string, grundstueck?: number): Objekt | undefined {
  const ohne = (vorher: RegExp, re: RegExp) => alle(text, re).filter((m) => !vorher.test(text.slice(Math.max(0, m.index - 50), m.index)))
  const n = (re: RegExp) => ohne(VERWEIS, re).length
  // Kommt beides gleich oft vor, geht es meist um das, was zuerst genannt wird
  const genannt = (vorher: RegExp, wohnung: RegExp, haus: RegExp) => {
    const w = ohne(vorher, wohnung), h = ohne(vorher, haus)
    return mehr(w.length, h.length) ?? (w.length ? (w[0].index < h[0].index ? 'wohnung' : 'haus') : undefined)
  }
  const MFH = /(?<![a-zäöüß])mehrfamilienhaus(?![a-zäöüß])/gi, grossesHaus = ohne(VERWEIS, MFH)
  const hat = (re: RegExp) => Number(re.test(text))
  const typen = alle(text, OBJEKTTYP).map((m) => [/wohnung|maisonette|penthouse|app?arte?ment|loft/i, /haus|häuser|villa|bungalow|hof\b/i].map((re) => re.test(m[1])))
  const typ = (i: 0 | 1) => (typen.some((x) => x[i] && !x[1 - i]) ? 3 : 0)
  const mehr = (w: number, h: number) => (w === h ? undefined : w > h ? 'wohnung' : 'haus')
  return mehr(typ(0) + 3 * hat(/wohnungstyp/i) + hat(/(?:haus|wohn)geld/i) + n(WOHNUNG), typ(1) + hat(/haustyp/i) + hat(/grundstücksfläche/i) + n(HAUS) + alle(text, ZINSHAUS).length + alle(text, GROESSERES_HAUS).length)
    ?? genannt(VERWEIS, /(?<![a-zäöüß])(?:ferien)?wohnung(?![a-zäöüß])/gi, /(?<![a-zäöüß])(?:wohn)?haus(?![a-zäöüß])/gi)
    // Im Titel steht es für das Angebot, weiter unten beschreibt es oft nur das Gebäude einer Wohnung
    ?? (grossesHaus[0]?.index < 300 ? 'haus' : undefined)
    ?? (!grundstueck && /(?<![a-zäöüß])etage:? ?\n? ?\d|\d\. ?etage(?![a-zäöüß])/i.test(text) ? 'wohnung' : undefined)
    ?? genannt(UMFELD, WOHNUNG, HAUS)
    ?? genannt(UMFELD, /(?<![a-zäöüß])wohnung(?![a-zäöüß])/gi, /(?<![a-zäöüß])haus(?![a-zäöüß])/gi)
    ?? (grossesHaus.length ? 'haus' : undefined)
    ?? mehr(Number(/\bwohnung\b|(?<![\d,])\d(?:,5)? ?ZKBB?(?![a-zäöüß])/i.test(text)), Number(/\bhaus\b|(?<![a-zäöüß])(?:passiv|energiespar|niedrigenergie|(?:kfw-?)?effizienz)haus(?![a-zäöüß])/i.test(text) || ohne(UMFELD, MFH).length > 0))
}

function liesHausart(text: string): Hausart | undefined {
  const n = (re: RegExp) => alle(text, re).length
  const treffer: [Hausart, number][] = [
    ['d', n(/doppelhaus|(?<!doppel)haushälfte|reihen(?:end|eck)haus/gi)],
    ['r', n(/reihen(?:mittel)?haus/gi)],
    ['f', n(/(?:ein|zwei)familienhaus|freistehend|bungalow|\bvilla\b|(?:bauern|land|mehrgenerationen)haus|resthof/gi)],
    ['m', n(/mehrfamilienhaus|geschäftshaus|zinshaus|renditeobjekt/gi) + 3 * n(GROESSERES_HAUS) + 3 * n(WOHNEINHEITEN)],
  ]
  const [bester] = treffer.sort((a, b) => b[1] - a[1])
  return bester[1] ? bester[0] : undefined
}

const liesBauform = (text: string) => (alle(text, /reihen(?:end|eck)haus/gi).length > alle(text, /doppelhaus|haushälfte/gi).length ? 'Reihenendhaus' : 'Doppelhaushälfte')

// ---------- Warnzeichen

/** „ca. 74 m²“ und „3. OG“ beenden keinen Satz */
const SATZENDE = /\n|(?<=(?:[\wäöüß€)%]{3}|\d ?[€%])[.!?]) (?=[A-ZÄÖÜ„])/g
/** Der Satz oder die Zeile zu einer Fundstelle. So sieht jeder selbst, was im Angebot steht. */
function textstelle(text: string, m: RegExpMatchArray): string {
  const von = m.index! + m[0].search(/\S/), bis = m.index! + m[0].length, ab = Math.max(0, von - 300), stueck = text.slice(ab, bis + 300), enden = alle(stueck, SATZENDE)
  const start = enden.filter((e) => e.index + e[0].length <= von - ab).pop()
  const davor = stueck.slice(start ? start.index + start[0].length : 0, von - ab), danach = stueck.slice(bis - ab, enden.find((e) => e.index >= bis - ab)?.index)
  return ((davor.length > 70 ? `… ${davor.slice(-70).replace(/^\S* /, '')}` : davor) + text.slice(von, bis).replace(/\s+/g, ' ') + (danach.length > 80 ? `${danach.slice(0, 80).replace(/ \S*$/, '')} …` : danach)).trim().replace(/^[-–•·*✓✔►▪»>+] /, '')
}

/** „die andere Hälfte wird vermietet“, „war zuletzt vermietet“: Heute wohnt dort kein Mieter */
const NICHT_VERMIETET = (vor: string, nach: string) => /\b(?:war|waren|zuletzt|früher|ehemals)\b(?:(?!\bist\b)[^.!?\n])*$/i.test(vor)
  || /\bhaben\b[^.!?\n]*\berfolgreich $/i.test(vor)
  || /^(?: (?:oder|und) [\wäöüß]+)*(?: [\wäöüß]+)? (?:werden|wird|würden?)\b/i.test(nach)
  || (/\b(?:wird|werden|würden?) (?:[\wäöüß]+ )?$/i.test(vor) && !/^ (?:verkauft|übergeben|angeboten|veräußert)/i.test(nach))
  || /\bwurden?\b[^.!?\n]{0,20}\bbis\b(?:[^.!?\n]|(?<=\d)\.)*$/i.test(vor)
  || (/\bbisher $/i.test(vor) && /^[^.!?\n]{0,60}(?:bezugsfrei|leer|frei(?= |$))/i.test(nach))
  // „haben wir bis 2023 an Gäste vermietet“, aber nicht „haben wir bis 2028 fest vermietet“
  || /\bhatten?\b[^.!?\n]*$/i.test(vor)
  || (/\b(?:haben?|hat)\b[^.!?\n]*$/i.test(vor) && Number(vor.match(/\bbis (?:[a-zäöüß]+ )?(\d{4})(?!\d)[^.!?\n]*$/i)?.[1] ?? 9999) <= DIESES_JAHR)

/** „Das Wohnrecht ist erloschen“ und „Asbest wurde 2010 entfernt“, aber nicht „wurde noch nicht entfernt“ */
const erledigt = (wie: string) => {
  const re = new RegExp(String.raw`^[^.!?\n]{0,40}(?<![a-zäöüß])(?:ist|sind|wurden?) (?:(?!noch|nicht)[^.!?\n]){0,30}(?:${wie})(?![a-zäöüß])`, 'i')
  return (_: string, nach: string) => re.test(nach)
}
const [GELOESCHT, ENTSORGT] = [erledigt('erloschen|gelöscht|aufgehoben'), erledigt('entfernt|entsorgt|beseitigt|saniert')]
/** „Die Werkstatt ist ideal für Handwerker“ wirbt für die Werkstatt. „Haus mit Garage für Handwerker“ meint das Haus. */
const WERKSTATT = (vor: string, _: string, wort: string) => {
  // „Hier muss nichts renoviert werden“
  if (/(?<![a-zäöüß])(?:nichts?|kein[a-zäöüß]*)(?![a-zäöüß])/i.test(wort)) return true
  const satz = vor.split(/[.!?\n]/).pop()!
  return /handwerker|bastler/i.test(wort) && (/(?:werkstatt|werkbank|werkraum|hobby(?:raum|keller)|halle|scheune)(?![a-zäöüß])/i.test(satz)
    || (/(?:garage|keller|schuppen|dachboden)(?![a-zäöüß])/i.test(satz) && !/haus|wohnung|hälfte|immobilie|objekt|villa|bungalow/i.test(satz)))
}

/** „Die Ölheizung wurde durch eine Wärmepumpe ersetzt“ und „statt der Ölheizung“ */
const OEL_WEG = (vor: string, nach: string) => /(?<![a-zäöüß])(?:statt|anstatt|anstelle|ehemalige[nrs]?|frühere[nrs]?)(?: [\wäöüß]+){0,2} $/i.test(vor)
  || /^[a-zäöüß]* (?:ist|wurden?)\b[^.!?\n]{0,60}(?:\b(?:durch|gegen) (?![^.!?\n]{0,30}öl)[^.!?\n]{0,60}(?:ersetzt|getauscht)|\b(?:entfernt|ausgebaut|stillgelegt|demontiert|entsorgt))/i.test(nach)

/** „Hilfe bei drohender Zwangsversteigerung“ ist Werbung */
const VERSTEIGERUNG_VERMEIDEN = (vor: string, nach: string) => /(?:drohende[nrs]?|statt|(?:droht|wenden|vermeiden|verhindern)[^.\n]{0,20}) (?:(?:der|die|einer|eine) )?$/i.test(vor) || /^ (?:vermeiden|verhindern|abwenden|stoppen|droht)/i.test(nach)

/** „Preis zzgl. Grundstück“ und „Grundstück nicht enthalten“ */
const OHNE_GRUNDSTUECK = new RegExp([
  String.raw`(?:ohne|zzgl\.?|zuzüglich|exkl\.?|exklusive) (?:(?:d[ae][sm]|die|der) )?(?:[\wäöüß-]+(?:,| und| sowie) (?:(?:d[ae][sm]|die|der) )?){0,3}(?:baugrundstück|grundstück|bauplatz)(?![a-zäöüß])`,
  String.raw`(?<![a-zäöüß])(?:bau)?grundstück (?:ist )?nicht (?:im [a-zäöü]*preis )?(?:enthalten|inklusive|inbegriffen|bestandteil|dabei)`,
].join('|'), 'gi')
const DIESES_JAHR = new Date().getFullYear()
/** So schreiben Hausbaufirmen. Unter einem fertigen Haus wirbt damit nur der Makler. */
const AUF_IHREM_GRUNDSTUECK = /\b(?:bauen|errichten|realisieren)\b[^.\n]{0,50} auf ihrem (?:[a-zäöüß]+en )?(?:bau)?grundstück(?![a-zäöüß])|auf ihrem (?:[a-zäöüß]+en )?(?:bau)?grundstück[^.\n]{0,20} (?:errichtet|gebaut|realisiert)(?![a-zäöüß])/i
const GRUNDSTUECKSSUCHE = /grundstückssuche|such(?:e|en)\b[^.\n]{0,25}(?:passenden|geeigneten|richtigen) (?:bau)?grundstück(?![a-zäöüß])/i
const HAUSBAU = /neubau|schlüsselfertig|festpreis|musterhaus|bodenplatte|bauzeit|ausbauhaus|hausbau|leistungsbeschreibung|effizienzhaus/i
const nurHausbau = (text: string, grundstueck?: number, baujahr?: number) => !(baujahr && baujahr < DIESES_JAHR)
  && (AUF_IHREM_GRUNDSTUECK.test(text) || (!grundstueck && GRUNDSTUECKSSUCHE.test(text) && HAUSBAU.test(text)))

const WARNZEICHEN: (Warnzeichen & { wort: RegExp; nicht?: (vor: string, nach: string, wort: string) => boolean })[] = [
  { id: 'erbbau', wort: /erbbau|erbpacht/gi, titel: 'Erbbaurecht', artikel: 'erbbaurecht-erbpacht-kaufen', text: 'Sie kaufen nur das Gebäude. Für das Grundstück zahlen Sie jedes Jahr Erbbauzins, und der Vertrag läuft irgendwann aus.' },
  { id: 'ohnegrund', wort: OHNE_GRUNDSTUECK, nicht: (vor) => /(?:angrenzende|benachbarte|weitere|zweite|zusätzliche|hintere|separate)[nrs]? $/i.test(vor), titel: 'Preis ohne Grundstück', artikel: 'grundstueck-kaufen-worauf-achten', text: 'Der Preis gilt nur für das Haus. Das Grundstück kaufen Sie extra, dazu kommen Baunebenkosten wie Erdarbeiten und Anschlüsse.' },
  { id: 'versteigerung', wort: /(?:zwangs|teilungs)versteigerung/gi, nicht: VERSTEIGERUNG_VERMEIDEN, titel: 'Versteigerung', artikel: 'zwangsversteigerung-immobilie-kaufen', text: 'Sie bieten beim Amtsgericht und kaufen ohne Gewährleistung. Oft können Sie das Haus vorher nicht von innen ansehen.' },
  { id: 'bieter', wort: /bieterverfahren|gegen gebot|gebotsverfahren|höchstgebot/gi, titel: 'Bieterverfahren', artikel: 'bieterverfahren-immobilie', text: 'Der genannte Preis ist nur der Anfang. Legen Sie Ihre Obergrenze fest, bevor Sie bieten.' },
  { id: 'wohnrecht', wort: /nie(?:ß|ss)brauch|\bwohn(?:ungs)?recht|leibrente/gi, nicht: GELOESCHT, titel: 'Wohnrecht oder Nießbrauch', artikel: 'wohnrecht-niessbrauch-immobilie-kaufen', text: 'Jemand anderes darf dort weiter wohnen oder die Miete behalten. Lassen Sie sich den Eintrag im Grundbuch zeigen.' },
  { id: 'vermietet', wort: /(?<![a-zäöüß])(?:teil-?|voll-?)?vermietete?[nrs]?(?![a-zäöüß])/gi, nicht: NICHT_VERMIETET, titel: 'Vermietet', artikel: 'vermietete-wohnung-kaufen', text: 'Der Mietvertrag geht auf Sie über. Selbst einziehen können Sie oft erst nach Jahren.' },
  { id: 'teileigentum', wort: /\bteileigentum\b/gi, titel: 'Teileigentum', artikel: 'teilungserklaerung-pruefen', text: 'Diese Räume sind laut Teilungserklärung nicht zum Wohnen bestimmt. Fragen Sie nach, ob Wohnen dort erlaubt ist.' },
  { id: 'umlage', wort: /sonderumlage/gi, titel: 'Sonderumlage', artikel: 'hausgeld-ruecklagen-sonderumlage', text: 'Fragen Sie, wie hoch sie ist und wer sie bezahlt: der Verkäufer oder Sie.' },
  { id: 'denkmal', wort: /denkmal(?:schutz|geschützt|objekt|immobilie)|(?<![a-zäöüß])(?:bau|einzel|kultur)denkmal/gi, titel: 'Denkmalschutz', artikel: 'denkmalschutz-immobilie-kaufen', text: 'Fenster, Dach und Fassade dürfen Sie nur mit Genehmigung ändern. Dafür gibt es Steuervorteile.' },
  { id: 'sanierung', wort: /(?:sanierungs|renovierungs|modernisierungs|erneuerungs)(?:bedürftig|bedarf|bed\.|stau)|(?:instandhaltungs|instandsetzungs|reparatur|unterhaltungs|investitions)(?:rück)?stau|handwerkliche[ms] geschick|in die jahre gekommen|(?<![a-zäöüß])(?:bad|bäder|badezimmer|[a-zäöüß]*(?:elektrik|technik|heizung|fenster)|therme|dach|leitungen|fassade|böden|küche)(?: [a-zäöüß,]+){0,3} (?:veraltet(?! war)|(?:muss|müssen|müssten?|sollten?) (?:(?!nichts? )[^.!?\n ]+ ){0,8}(?:erneuert|ausgetauscht|getauscht|ersetzt|modernisiert|saniert|renoviert) werden)|(?<![a-zäöüß])(?:san|renov|modern)\. ?-?bed(?:ürftig|\.)|(?:(?<![a-zäöüß])(?:muss|müssen|müssten?)|(?<=[a-zäöüß,] )sollten?)(?![a-zäöüß])(?:(?! nichts? )[^.!?\n]){0,60} (?:saniert|renoviert|modernisiert) werden|für (?:[\wäöüß-]+(?:,| und| oder) ){0,3}(?:heim|hobby)?handwerker|handwerker(?:haus|objekt| aufgepasst)|achtung[,:]? handwerker|bastler/gi, nicht: WERKSTATT, titel: 'Renovierungsbedarf', artikel: 'sanierungskosten-tabelle-2026', text: 'Das steht schon im Angebot. Holen Sie vor dem Kauf Preise von Handwerkern ein.' },
  { id: 'feuchte', wort: /(?<!luft-?)feucht(?!raum|räume|biotop|wiese|gebiet|igkeits(?:sensor|sperre|schutz|gesteuert|geführt|geregelt|regel)|e(?:geführt|gesteuert|geregelt|sensor|schutz))|(?<![a-zäöüß])schimmel(?!frei)|wasserschaden/gi, nicht: (vor) => /\b(?:falls|wenn|sollte) [^.!?\n]{0,30}$/i.test(vor), titel: 'Feuchtigkeit oder Schimmel', artikel: 'schimmel-feuchtigkeit-hauskauf', text: 'Das Angebot erwähnt Feuchtigkeit. Klären Sie die Ursache, bevor Sie über den Preis sprechen.' },
  { id: 'asbest', wort: /asbest|eternit/gi, nicht: (vor, nach) => /asbestfreie[nrms]? $/i.test(vor) || ENTSORGT(vor, nach), titel: 'Asbest', artikel: 'asbest-im-haus-erkennen', text: 'Das Angebot nennt Asbest oder Eternit. Ausbau und Entsorgung kosten extra.' },
  { id: 'hochwasser', wort: /hochwasser|überschwemmungsgebiet/gi, nicht: (vor, nach) => /\bvor $/i.test(vor) && /^(?: [\wäöüß]+)? (?:geschützt|sicher)/i.test(nach), titel: 'Hochwasser', artikel: 'hochwasser-risiko-immobilie-pruefen', text: 'Sehen Sie sich die Gefahrenkarte an und fragen Sie nach der Versicherung gegen Naturgefahren.' },
  { id: 'oel', wort: /öl-?(?:(?:zentral|brennwert|niedertemperatur)-?)?(?:heizung|kessel|therme|brenner|tank)|(?:energieträger|befeuerung(?:sart)?|heizung(?:sart)?|brennstoff)(?: der heizung)?(?: ist|:)?\s{1,2}(?:mit )?(?:heiz)?öl(?![a-zäöüß])|(?:zentral|etagen)heizung[,:]?\s?\(?(?:heiz)?öl(?![a-zäöüß])|(?:be|ge)heizt (?:[^.,!?\n]{0,30} )?mit (?:heiz)?öl(?![a-zäöüß])/gi, nicht: OEL_WEG, titel: 'Ölheizung', artikel: 'heizungsarten-vergleich-kosten', text: 'Fragen Sie nach Alter und Verbrauch. Der Tausch gehört in Ihre Rechnung.' },
  { id: 'nachtspeicher', wort: /nachtspeicher/gi, nicht: OEL_WEG, titel: 'Nachtspeicherheizung', artikel: 'heizungsarten-vergleich-kosten', text: 'Hier wird mit Strom geheizt. Fragen Sie nach Alter und Verbrauch. Der Tausch gehört in Ihre Rechnung.' },
]
const VERNEINT = /(?:\b(?:kein|keine[nrms]?|nicht|nie|niemals|ohne|un|weder|frei von|außerhalb)\b[^.,;\n]{0,14}|\bweder [^.,;\n]{1,30} noch |\bun)$/i
/** „Vermietet: Nein“, „Sonderumlage: keine“ und „Sonderumlagen sind nicht geplant“, aber nicht „vermietet. Keine Käuferprovision“ */
const VERNEINT_DANACH = /^[a-zäöüß]*(?:(?:frei|sicher)(?:e[nrms]?)?(?![a-zäöüß])| ?:? ?\n? ?(?:nein|nicht (?:vorhanden|bekannt|vorgesehen)|kein(?:e[rs]?)?(?= ?(?:$|[\n.,;(]))|[-–](?= ?(?:$|\n)))(?![a-zäöüß])|: ?kein|(?: im [\wäöüß]+| (?:und|oder|sowie) [\wäöüß]+)? (?:ist|sind|besteht|bestehen|liegt|liegen|steht|stehen|fallen|gibt es|gab es|wurden?)(?: (?:derzeit|aktuell|zurzeit|momentan|bisher|bislang|hier|dort|noch|uns|laut verkäufer)){0,2} (?:nicht(?! (?:entfernt|entsorgt|beseitigt|behoben|gelöscht|erloschen|aufgehoben|saniert))|nie(?:mals)?|keine?|weder)(?![a-zäöüß]))/i
/** „Gibt es Schimmel?“ in den häufigen Fragen eines Maklers ist kein Hinweis */
const FRAGE = /^[^.!?\n]*\?/

const VERKAUFT = /(?:^|\n) ?(?:(?:(?:objekt|vermarktungs)?status|(?:kauf)?preis):? ?\n? ?(?:bereits )?|(?:aktuell|derzeit|momentan|zurzeit|bereits|schon|leider) )(?:verkauft|reserviert)(?![a-zäöüß])|(?:ist|wurde) (?:(?:bereits|schon|inzwischen|leider|aktuell|zurzeit|derzeit|momentan|erfolgreich) )+(?:verkauft|reserviert)|(?:haus|wohnung|objekt|immobilie|hälfte|villa) ist (?:verkauft|reserviert)(?![a-zäöüß])|dies(?:es (?:haus|objekt|angebot)|e (?:wohnung|immobilie)) (?:ist (?:(?:zurzeit|zur zeit|derzeit|momentan|aktuell|leider) ){0,2}nicht(?: mehr)? verfügbar|haben wir (?:(?:bereits|schon|leider|gerade|erfolgreich) ){0,2}(?:verkauft|reserviert|vermittelt))(?![a-zäöüß])/gi
/** „Die Doppelhaushälfte nebenan ist bereits verkauft“, „Haus 1 ist schon verkauft“ und „Der zweite Stellplatz ist schon verkauft“ */
const NICHT_DIESES = /(?<![a-zäöüß])(?:haus|wohnung|whg|hälfte|einheit|grundstück|parzelle) (?:nr\.? ?)?(?:\d{1,2}|[a-e]) $|^ ?\d{1,2} $|nebenan|nachbar|(?<![a-zäöüß])(?:andere|erste|zweite|übrige|benachbarte|weitere)[nrs]? |^ ?(?:die|der|das|eine?) (?:[a-zäöüß]+e[nrs]? )?(?:[a-zäöüß]*garage|carport|stellplatz)(?![a-zäöüß])/i
const MENUEPUNKT = /^[a-zäöüß-]{3,20}(?: [a-zäöüß-]{2,20})?$/i
/** „Doppelhaushälfte mit Garten – VERKAUFT“, aber nicht „75 % verkauft“ */
const AM_ENDE = /^(.{12,}?) ?[–—|•·:,(-] ?(?:bereits |leider )?(?:verkauft|reserviert)\)?!?$/i
/**
 * Entweder steht es im Text oder als Schild bei Titel und Bild. Schilder weiter unten gehören zu anderen Angeboten,
 * „Verkauft“ zwischen anderen Menüpunkten zählt auch nicht.
 */
function verkauft(text: string): string | undefined {
  const satz = alle(text, VERKAUFT).find((m) => !NICHT_DIESES.test(text.slice(Math.max(0, m.index - 80), m.index).split(/[.!?\n]/).pop()!))
  if (satz) return textstelle(text, satz)
  const erster = text.search(/\d ?(?:€|m²)/)
  const oben = text.slice(0, (erster < 0 ? 600 : erster) + 500).split('\n').map((z) => z.trim()).filter(Boolean)
  return oben.find((z, i) => /^(?:verkauft|reserviert)(?:!?$| ?[:!•|–-] ?\S)/i.test(z)
    && !/^\S+ ?: ?nein/i.test(z) && (z.length > 11 || ![oben[i - 1], oben[i + 1]].every((n) => n && MENUEPUNKT.test(n))))
    ?? oben.find((z) => TITELZEILE.test(z.match(AM_ENDE)?.[1] ?? ''))
}
const WEG: Warnzeichen = { id: 'verkauft', titel: 'Schon verkauft oder reserviert', artikel: 'reservierungsgebuehr-immobilie', text: 'So steht es auf der Seite. Fragen Sie nach, ob das Angebot noch zu haben ist.' }

/** Ein Baudenkmal braucht keinen Energieausweis, dann fehlt er auch nicht. Die Antwort steht oft erst unter „Energieausweis“. */
const OHNE_AUSWEIS = new RegExp([
  String.raw`energieausweis(?:typ|art)?:?\n?[^.\n]{0,60}(?:nicht (?:erforderlich|notwendig|nötig|vorgeschrieben|benötigt)|entfällt|keine pflicht|unterliegt nicht|muss nicht (?:vorgelegt|erstellt|vorliegen))`,
  'kein energieausweis (?:erforderlich|notwendig|nötig|vorgeschrieben|benötigt)', String.raw`(?:braucht|benötigt)[^.\n]{0,40} keinen energieausweis`,
  'keine (?:pflicht zum energieausweis|(?:energie)?ausweispflicht)', '(?:ausweispflicht|pflicht zum energieausweis) (?:befreit|ausgenommen)', '(?:befreit|ausgenommen) von der (?:energie)?ausweispflicht',
].join('|'), 'i')

const MENUEWORT = new RegExp('^(?:' + [
  'start(?:seite)?', 'home', 'über uns', 'unternehmen', 'team', 'karriere', 'jobs?', 'aktuelles', 'news(?:letter)?', 'blog', 'magazin', 'ratgeber', 'tipps', 'faq', 'referenzen', 'leistungen', 'services?', 'standorte',
  'kontakt(?:formular)?', 'impressum', 'datenschutz(?:erklärung|hinweise)?', 'agb', 'suchauftrag', 'merkliste', 'login', 'anmelden', 'registrieren', '(?:bau)?finanzierung', 'hausverwaltung', 'vermietung', 'wertermittlung',
  '(?:(?:kauf|miet|immobilien)-?)?angebote', '(?:(?:immobilien?|haus|häuser|wohnung(?:en)?|grundstücke?) ?)?(?:kaufen|mieten|verkaufen|vermieten|bewerten|bewertung|suche|s?verkauf)',
].join('|') + ')$', 'i')
/** „Erbpacht“ zwischen „Immobilien verkaufen“ und „Über uns“ ist ein Menüpunkt und sagt nichts über dieses Angebot */
function imMenue(text: string, m: RegExpMatchArray): boolean {
  const von = m.index! + m[0].search(/\S/), ab = text.lastIndexOf('\n', von) + 1, bis = text.indexOf('\n', m.index! + m[0].length), ende = bis < 0 ? text.length : bis
  const zeile = text.slice(ab, ende).trim()
  if (zeile.length > 60 || /[:.!?\d]/.test(zeile)) return false
  if (zeile.split(/[ |•·»›/]+/).filter((w) => MENUEWORT.test(w)).length > 1) return true
  if (TITELZEILE.test(zeile)) return false
  /** Menüpunkte auf einer Seite der Zeile, bis dort etwas anderes beginnt */
  const zaehle = (zeilen: string[]) => {
    let n = 0
    for (const z of zeilen.map((x) => x.trim()).filter(Boolean).slice(0, 8)) if (MENUEWORT.test(z)) n++; else if (z.length > 60 || /[€²:.!?\d]/.test(z) || TITELZEILE.test(z)) break
    return n
  }
  const davor = zaehle(text.slice(Math.max(0, ab - 500), ab).split('\n').reverse()), danach = zaehle(text.slice(ende, ende + 500).split('\n'))
  return davor > 0 && danach > 0 && davor + danach > 2
}

/** hausbau: Der Anbieter baut auf dem Grundstück des Käufers, auch wenn das nicht beim Preis steht */
const warnzeichen = (text: string, art?: Objekt, hausbau = false): Warnzeichen[] => WARNZEICHEN
  .flatMap(({ id, wort, nicht, titel, artikel, text: t }) => {
    const treffer = alle(text, wort).filter((m) => {
      const vor = text.slice(Math.max(0, m.index - 45), m.index), nach = text.slice(m.index + m[0].length, m.index + 200)
      return !VERNEINT.test(vor.slice(-45)) && !VERNEINT_DANACH.test(nach) && !FRAGE.test(nach) && !nicht?.(vor, nach, m[0]) && !imMenue(text, m)
    })
    // „Vermietet“ unter der Überschrift „Vermietet“ sagt nichts Neues, ein ganzer Satz mehr als ein Wort aus der Tabelle
    const stellen = treffer.map((m) => textstelle(text, m)).filter((s) => s.toLowerCase() !== titel.toLowerCase()), stelle = stellen.find((s) => /^(?=.{25}).*[.!?]$/.test(s)) ?? stellen[0]
    return treffer.length || (hausbau && id === 'ohnegrund') ? [{ id, titel, artikel, text: t, stelle }] : []
  })
  // Beim Erbbaurecht steht das schon in der anderen Warnung
  .filter(({ id }, _, liste) => id !== 'ohnegrund' || (art !== 'wohnung' && !liste.some((w) => w.id === 'erbbau')))

// ---------- Nur dieses eine Angebot

const OBJEKTE = '(?:kauf|neubau|immobilien|top-?|referenz)?(?:immobilien|anzeigen|inserate|objekte|angebote|häuser|wohnungen|projekte|empfehlungen)'
/** „Weitere interessante Objekte“, „Immobilien in der Nähe“ und „Das könnte Sie auch interessieren“ */
const FREMDES = new RegExp('\\n ?(?:' + [
  `(?:(?:entdecken|hier finden|finden|sehen) sie )?(?:noch |bereits |zuletzt )?(?:ähnliche|weitere|vergleichbare|passende|neue(?:ste)?|aktuelle|interessante|empfohlene|alternative|andere|verwandte|vorgeschlagene|verkaufte|unsere|alle|mehr|top)[ -](?:[a-zäöüß]+e[nrs]? ){0,2}(?:top-)?${OBJEKTE}(?![a-zäöüß])`,
  `${OBJEKTE} (?:in der (?:nähe|umgebung|nachbarschaft)|für sie)`, 'referenz(?:en|objekte)',
  '(?:(?:das|dies|diese[rs]?)(?: [a-zäöüß]+)? )?(?:könnten?|dürften?) (?:dich|dir|sie|ihnen)', '(?:kunden|nutzer|interessenten|besucher|andere)(?: [a-zäöüß]+)? (?:sahen|haben|interessier)',
  'auch interessant', 'aktuell bei uns im verkauf', 'neu eingetroffen', 'zuletzt angesehen', 'mehr (?:von|aus) ',
].join('|') + ')(?=[^\\n€²]{0,70}(?:\\n|$))', 'gi')
/** „Gepflegtes Reihenhaus in Celle“, aber nicht „Haustyp: Reihenhaus“ und kein ganzer Satz */
const TITELZEILE = /^(?![^:]{2,30}: )(?!.*[.!?]$)(?=.{6,110}$).*(?:haus|häuser|hälfte|wohnung|villa|bungalow|apartment|penthouse|maisonette|loft|hof)(?![a-zäöüß])/i
const TYPFELD = /^(?:haus|wohnungs|objekt|immobilien|gebäude)-?(?:typ|art)(?:en)?:?$|^kategorie:?$/i
const kaufpreise = (geld: Betrag[]) => geld.filter((b) => b.n >= 50_000 && !b.fremd && b.gewicht > -5)

/** Steht hier schon ein Angebot? „ab 80 m²“, „0 m² - 400 m²“ und „12.000 m² vermittelt“ sind keins. */
const mitFlaeche = (text: string) => alle(text, new RegExp(M2, 'g')).some((m) => {
  const davor = text.slice(Math.max(0, m.index - 15), m.index), n = zahl(m[1])
  return n >= 15 && n <= 1000 && !BIS_DAVOR.test(davor) && !/(?<![a-zäöüß])(?:ab|bis|von|min|max|mindestens|höchstens)\.? ?$/i.test(davor) && !BIS_DANACH.test(text.slice(m.index + m[0].length, m.index + m[0].length + 15))
})
/**
 * Wo beginnt nach einer Überschrift wie „Ähnliche Immobilien“ ein fremdes Angebot? Dieselben Worte stehen auch im Menü.
 * Deshalb zählt sie nur, wenn davor schon ein Angebot stand und dahinter ein neuer Preis oder ein neuer Titel kommt.
 */
function unterUeberschrift(text: string, geld: Betrag[]): number {
  const preise = kaufpreise(geld)
  for (const m of alle(text, FREMDES)) {
    const davor = text.slice(0, m.index), danach = text.slice(m.index + 1, m.index + 700)
    if (!preise.some((b) => !b.spanne && b.index < m.index) && !mitFlaeche(davor)) continue
    const folgen = preise.filter((b) => b.index > m.index && b.index < m.index + 700), bekannt = (b: Betrag) => preise.some((c) => c.index < m.index && c.n === b.n)
    const neuerTitel = danach.split('\n').slice(1, 8).some((z) => TITELZEILE.test(z.trim()) && !davor.includes(z.trim()))
    // Derselbe Preis kommt vor. Dann verraten Überschrift und Fläche das andere Angebot.
    const flaechen = (t: string) => alle(t, new RegExp(M2, 'g')).map((f) => zahl(f[1])), neu = flaechen(danach)[0], alt = flaechen(davor)
    if (folgen.some((b) => !bekannt(b)) || (neuerTitel && (!folgen.length || (neu && alt.length && !alt.some((f) => Math.abs(f - neu) <= 1))))) return m.index
  }
  return text.length
}
/**
 * Ohne solche Überschrift hilft der Aufbau: Ein neuer Titel mit eigenem Preis und eigener Fläche ist ein anderes Angebot.
 * Folgt es so dicht wie die nächsten aufeinander, ist die ganze Seite eine Übersicht.
 */
function naechstesAngebot(text: string, geld: Betrag[], preis?: number): { ab: number; uebersicht: boolean } | undefined {
  const preise = kaufpreise(geld), anfrage = text.match(AUF_ANFRAGE), genannt = preise.find((b) => b.n === preis)
  const ohnePreis = !!anfrage && !(genannt && genannt.index < anfrage.index!) && mitFlaeche(text.slice(0, genannt?.index))
  const eigener = ohnePreis ? { n: 0, index: anfrage.index!, ende: anfrage.index! + anfrage[0].length } : genannt
  if (!eigener || !preise.some((b) => b.n !== eigener.n && b.index > eigener.index)) return undefined
  const zeilen = text.split('\n'), beginn: number[] = []
  zeilen.reduce((pos, z) => { beginn.push(pos); return pos + z.length + 1 }, 0)
  const nummer = (i: number) => { let [a, b] = [0, beginn.length - 1]; while (a < b) { const m = (a + b + 1) >> 1; if (beginn[m] <= i) a = m; else b = m - 1 } return a }
  const titel = (p: number, nach: number) => [p, p - 1, p - 2, p - 3, p - 4, p - 5, p + 1, p + 2].find((k) => k > nach && k < zeilen.length && TITELZEILE.test(zeilen[k].trim()) && !TYPFELD.test(zeilen[k - 1]?.trim() ?? ''))
  const flaechen = alle(text, new RegExp(M2, 'g')).map((m) => ({ n: zahl(m[1]), index: m.index }))
  const anfaenge: number[] = [], dort = nummer(eigener.index), eigenerTitel = titel(dort, -1) ?? dort
  // Das eigene Angebot endet frühestens nach Titel, Preis und erster Fläche
  let erste: { index: number } | undefined, letzte = Math.max(dort, eigenerTitel, flaechen.length ? nummer(flaechen[0].index) : 0)
  for (const b of preise) {
    const p = nummer(b.index), t = b.n === eigener.n || b.index < eigener.index ? undefined : titel(p, letzte)
    if (t === undefined) continue
    const ab = beginn[Math.min(t, p)], ende = beginn[p + 7] ?? text.length, vorher = flaechen.filter((x) => x.index < (anfaenge[0] ?? ab))
    if (!vorher.length || !flaechen.some((x) => x.index >= ab && x.index < ende && x.n >= 15 && x.n <= 1000 && !vorher.some((v) => v.n === x.n) && !/(?:grund|nutz|garten|keller)[a-zäöüß]*[: \n]*(?:ca\.? )?$/i.test(text.slice(Math.max(0, x.index - 30), x.index)))) continue
    erste ??= vorher[0]
    anfaenge.push(ab)
    letzte = Math.max(t, p)
  }
  if (!erste) return undefined
  const [ab, danach] = anfaenge, eigenerAnfang = beginn[Math.min(eigenerTitel, dort)]
  const dazwischen = text.slice(Math.max(eigener.ende, erste.index), ab)
  return { ab, uebersicht: danach ? ab - eigenerAnfang < 1.8 * (danach - ab) : dazwischen.length < 160 && dazwischen.split('\n').length <= 5 }
}

// ---------- Alles zusammen

/** Viele Preise dicht hintereinander. Unter einem einzelnen Angebot kommen weitere erst nach der Beschreibung. */
function istListe(text: string, geld: Betrag[]): boolean {
  const preise = geld.filter((b) => b.n >= 50_000 && b.gewicht > -5)
  const luecke = preise.findIndex((b, i) => i > 0 && b.index - preise[i - 1].index > 900)
  const dicht = luecke < 0 ? preise : preise.slice(0, luecke)
  if (new Set(dicht.map((b) => b.n)).size < 5) return false
  const flaechen = alle(text.slice(Math.max(0, dicht[0].index - 300), dicht[dicht.length - 1].index + 300), new RegExp(M2, 'g'))
  return new Set(flaechen.map((m) => m[1])).size >= 5
}
/** Alte Maklerseiten zeigen mehrere Angebote mit voller Beschreibung untereinander, jedes mit „Kaufpreis“ und „Wohnfläche“ */
function mehrereVolle(text: string): boolean {
  const werte = (wort: string, wert: string, min: number) => new Set(alle(text, new RegExp(String.raw`(?:^|\n) ?${wort}[: \n]{1,3}(?:ca\.? )?${wert}`, 'gi')).map((m) => zahl(m[1])).filter((n) => n >= min)).size
  return werte('(?:kauf|verkaufs|angebots)preis', `${BETRAG} ?€`, 50_000) > 2 && werte('wohnfläche', M2, 20) > 2
}
/** „615.000 € – 1.300.000 €“ oder „ab 315.000 €“, dazu eine Spanne bei der Fläche oder „18 Eigentumswohnungen“ */
function istProjekt(text: string, preis: number): boolean {
  const spanne = (vorn: string) => String.raw`${vorn} ?(?:-|–|bis(?: zu)?) ?(?:ca\.? ?)?`
  const preise = alle(text, new RegExp(`\\bab ${BETRAG} ?€|${spanne(`${BETRAG} ?€?`)}${BETRAG} ?€`, 'gi')).filter((m) => [m[1], m[2], m[3]].some((n) => n && zahl(n) === preis))
  if (preise.some((m) => m[1]) && /(?<!\d)(?:[3-9]|[1-9]\d{1,2}) (?:[a-zäöüß]+e[nr]? )?(?:eigentums|neubau|reihen|doppel|einfamilien|stadt)[a-zäöüß]*(?:wohnungen|häuser|hälften)|(?:wohnfläche|größe|wohnungen)n? ?(?:ca\.? )?ab \d{2,3}(?:,\d+)? ?m²/i.test(text)) return true
  return preise.length > 0
    && alle(text, new RegExp(String.raw`${spanne(String.raw`(?<![\d.,])(\d{2,3}(?:,\d+)?) ?(?:m²)?`)}(\d{2,3}(?:,\d+)?) ?m²`, 'gi')).some((m) => zahl(m[1]) >= 15 && zahl(m[1]) < zahl(m[2]))
}

/** „Baugrundstück in Gifhorn“. Ein Haus „auf großem Baugrundstück“ nennt Wohnfläche, Baujahr oder Zimmer. */
const BAUPLATZ = /(?<![a-zäöüß])(?:(?:wohn)?bau(?:grundstück|platz|land)(?![a-zäöüß])|(?:objekt|immobilien)-?(?:art|typ)[: ]*\n? ?(?:bau|wohn)?grundstück(?![a-zäöüß])|grundstück(?: [\wäöüß-]+){0,3} (?:zu verkaufen|zum kauf)(?![a-zäöüß]))/i
const HAUSANGABE = /wohnfl|(?<![a-zäöüß])wfl|(?<!\d)\d{1,2}(?:,5)?[ -]?(?:zimmer|zi\.)|zimmer:? ?\n? ?\d/i

/** „Baugenehmigung für ein Haus mit 140 m² Wohnfläche“: Dieses Haus gibt es noch nicht */
const NUR_GEPLANT = /zeichnung|entw(?:u|ü)rf|planung|(?<![a-zäöüß])pl(?:a|ä)ne?n?(?![a-zäöüß])|bauvoranfrage|baugenehmigung|bebau|möglich|denkbar|könnten?(?![a-zäöüß])|erlaubt|zulässig/i
/** Kein Kaufpreis, dafür Warmmiete und Kaution. „Vermietete Wohnung zu verkaufen, Preis auf Anfrage“ ist keine Mietanzeige. */
function istMietanzeige(text: string): boolean {
  if (/kaufpreis|verkaufspreis|zu verkaufen|zum (?:kauf|verkauf)|kapitalanlage/i.test(text)) return /kaltmiete/i.test(text) && /zu vermieten|zur miete|zum mieten|mietwohnung/i.test(text.slice(0, 400))
  const miete = /kaltmiete|warmmiete|\d ?€ (?:kalt|warm)(?![a-zäöüß])/i.test(text)
  return miete && (/kaution/i.test(text) || (/kaltmiete/i.test(text) && /warmmiete/i.test(text)) || /zu vermieten|zur miete|zum mieten|mietwohnung|(?<![a-zäöüß])vermieten?(?![a-zäöüß])|nachmieter|untermiete|zwischenmiete|wg-zimmer/i.test(text.slice(0, 400)))
}
function statusVon(text: string, liste: boolean, projekt: boolean, weg: boolean, bauplatz: boolean, art?: Objekt, preis?: number, flaeche?: number): Angebot['status'] {
  if (liste) return 'liste'
  if (!preis && istMietanzeige(text)) return 'miete'
  if (bauplatz) return 'grundstueck'
  if ((!preis && !flaeche) || (!art && !/wohnfläche|wohnung|haus|immobilie|zimmer|grundstück/i.test(text))) return 'nichts'
  return preis ? (projekt ? 'projekt' : 'angebot') : weg ? 'verkauft' : 'angebot'
}

export function liesExpose(roh: string): Angebot {
  const ganz = ohneRechner(glaetten(roh)), betraegeGanz = betraege(ganz)
  let text = ganz.slice(0, unterUeberschrift(ganz, betraegeGanz)), geld = betraegeGanz.filter((b) => b.index < text.length)
  const inZeilen = (s: string) => s.split(/\n| [|•·] /).map((z) => z.trim()).filter(Boolean)
  let zeilen = inZeilen(text), felder = paare(zeilen), preis = liesPreis(text, felder, geld)
  const projekt = !!preis && istProjekt(text, preis)
  const anderes = projekt ? undefined : naechstesAngebot(text, geld, preis), liste = istListe(text, geld) || !!anderes?.uebersicht
  if (anderes) {
    text = text.slice(0, anderes.ab); zeilen = inZeilen(text); felder = paare(zeilen)
    geld = geld.filter((b) => b.index < anderes.ab); preis = liesPreis(text, felder, geld)
  }
  const satz = saetze(text), mitJahr = [...satz, ...unterJahr(text)]

  const grundstueck = liesFlaeche(text, zeilen, felder, 'grund')
  const baujahr = liesBaujahr(text, felder)
  const typen = typtext(text), art = liesArt(typen, grundstueck), haus = art === 'haus' ? liesHausart(typen) : undefined
  const flaeche = liesFlaeche(text, zeilen, felder, 'wohnen', art) ?? (preis ? einzigeFlaeche(text, art) : undefined)
  const lage = liesLage(text)
  const weg = verkauft(text)
  const kreise = [
    ...alle(text, new RegExp(String.raw`(?:Landkreis|Lkr\.?|\bLK|\bKreis)(?::? |:?\n ?)(${KREIS})`, 'g')).map((m) => m[1]),
    ...alle(text, new RegExp(String.raw`(${KREIS}) \(Kreis\)`, 'g')).map((m) => m[1]),
    ...alle(text, /(?<![\wäöüß-])(?!Landkreis|Umkreis)[A-ZÄÖÜ][\wäöüß]{1,30}(?:-[A-ZÄÖÜ][\wäöüß]{1,30}){0,3}-?[Kk]reis(?![\wäöüß])/g).map((m) => m[0]),
  ]

  const hausgeld = liesHausgeld(text, felder)
  const energieklasse = text.match(/(?:[Ee]nergie|[Ee]ffizienz)?[Kk]lasse(?: ist)?[: \n]*(A\+{1,2}|[A-H])(?![\wäöüß+])/)?.[1]
  const energie = /\d ?kwh ?(?:\/|pro|je)? ?\(? ?(?:m|qm|quadratm)/i.test(text) || (!!energieklasse && /energie|effizienz|kwh/i.test(text))
    || OHNE_AUSWEIS.test(text)
    // „Bedarfsausweis, 145 kWh“, „EA-V, 112 kWh“ und „Energiekennwert 145“
    || /(?:bedarfs|verbrauchs|energie)ausweis[^.\n]{0,40}\d ?kwh|(?<![\wäöüß])EA-?[BV], ?\d{2,3}(?:,\d+)? ?kwh|(?:energiekennwert|endenergie(?:bedarf|verbrauch)|(?:bedarfs|verbrauchs)kennwert)[^\d\n]{0,20}\n? ?\d{2,3}(?![\d.])/i.test(text)
  // Die Zuführung ist nicht der Stand der Rücklage, deshalb erst ab 1.000 €. In „Rücklage vorhanden, Kaufpreis 298.000 €“ fehlt er auch.
  const ruecklage = alle(text, new RegExp(String.raw`(?<!zuführung (?:zur|in die|an die) [a-zäöüß]{0,20})rücklage(?:(?!preis|garage|platz|hausgeld|zuführ)[^€\n]){0,90}?${BETRAG} ?€|${BETRAG} ?€ (?:in der )?\w*rücklage`, 'gi')).some((m) => zahl(m[1] ?? m[2]) >= 1000) || felder.some(([f, n]) => f === 'ruecklage' && n >= 1000)

  const hinweise = warnzeichen(text, art, nurHausbau(text, grundstueck, baujahr)), ohneGrund = hinweise.some((h) => h.id === 'ohnegrund')
  const dachjahr = jahrGenannt(mitJahr, DACH, baujahr), fensterjahr = jahrGenannt(mitJahr, /(?<!dach|keller)fenster/gi, baujahr)
  const da: Record<Angabe, boolean> = {
    baujahr: !!baujahr,
    // Vor dem Bau gibt es noch keinen Energieausweis, dann zählt der zugesagte Standard
    energie: energie || ((ohneGrund || (baujahr ?? 0) > DIESES_JAHR) && /effizienzhaus|passivhaus|(?<![a-zäöüß])(?:kfw|EH)[ -]?(?:40|55|70)(?!\d)/i.test(text)),
    heizung: /fernwärme/i.test(text) || jahrGenannt(mitJahr, /heizung|therme|brennwert|brenner|wärmepumpe|kessel|anlagentechnik|wärmeerzeuger/gi, baujahr),
    hausgeld: !!hausgeld,
    ruecklage,
    // Trocknungs- und Übergabeprotokolle sind etwas anderes
    protokolle: /(?<![a-zäöüß])(?:(?:eigentümer|versammlungs|beschluss)[a-zäöüß]*)?protokoll(?!ier)|niederschrift(?:en)? (?:[a-zäöüß]+ ){1,4}[a-zäöüß]*versammlung/i.test(text),
    // Gehört das Grundstück nicht dazu, fehlt auch seine Größe nicht
    grundstueck: !!grundstueck || ohneGrund,
    dach: dachjahr && fensterjahr, dachjahr, fensterjahr,
    adresse: lage.strasse,
    baubeschreibung: /(?:bau|leistungs)beschreibung/i.test(text),
    festpreis: /(?<!kein(?:e|en)? )(?:festpreis|preisgarantie)/i.test(text),
  }
  return {
    status: statusVon(text, liste || (!projekt && mehrereVolle(text)), projekt, !!weg, !baujahr && BAUPLATZ.test(text) && (/grundstücksart/i.test(text) || !HAUSANGABE.test(satz.filter((s) => !NUR_GEPLANT.test(s)).join('\n'))), art, preis, flaeche),
    art, haus, bauform: haus === 'd' ? liesBauform(typen) : undefined,
    preis, flaeche, grundstueck, baujahr,
    hausgeld,
    miete: liesMiete(text, felder, preis, art), provision: liesProvision(text, felder, preis), energieklasse,
    plz: lage.plz, ort: lage.ort, land: lage.land, landUnsicher: lage.landUnsicher, vielleicht: lage.vielleicht, kreise: [...new Set(kreise)],
    da: (Object.keys(da) as Angabe[]).filter((k) => da[k]),
    hinweise: weg ? [{ ...WEG, stelle: weg.length > 160 ? `${weg.slice(0, 150).replace(/ \S*$/, '')} …` : weg }, ...hinweise] : hinweise,
    floskeln: uebersetze(text).filter((f) => !f.warnzeichen),
  }
}

/** „Details“ und „Preise“ stecken oft in eingeklappten Reitern. Steht dort derselbe Kaufpreis, gehören die Angaben zum selben Angebot. */
export function mitReitern(a: Angebot, reiter: Angebot): Angebot {
  if (!a.preis || reiter.preis !== a.preis) return a
  const { flaeche, grundstueck, baujahr, hausgeld, miete, provision } = reiter
  return { ...a, ...Object.fromEntries(Object.entries({ flaeche, grundstueck, baujahr, hausgeld, miete, provision }).filter(([k, v]) => v !== undefined && a[k as keyof Angebot] === undefined)) }
}
