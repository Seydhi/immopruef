// Liest die Eckdaten aus dem Text eines Immobilienangebots, zum Beispiel aus einem Portal kopiert oder aus einem PDF.
// Läuft nur auf dem Gerät des Besuchers, nichts wird übertragen. Prüfungen: npm test
import { type Floskel, uebersetze } from './maklersprache.ts'
import { LAENDER, STADTSTAATEN, plzLand } from './plz.ts'

export type Objekt = 'wohnung' | 'haus'
/** f freistehendes Haus, d Doppelhaushälfte oder Reihenendhaus, r Reihenmittelhaus, m Mehrfamilienhaus */
export type Hausart = 'f' | 'd' | 'r' | 'm'
export type Angabe = 'baujahr' | 'energie' | 'heizung' | 'hausgeld' | 'ruecklage' | 'protokolle' | 'grundstueck' | 'dach' | 'adresse'
export interface Warnzeichen { id: string; titel: string; text: string; artikel: string }

export interface Angebot {
  /** angebot: erkannt · miete: Mietangebot · liste: Trefferliste · nichts: kein Angebot gefunden */
  status: 'angebot' | 'miete' | 'liste' | 'nichts'
  art?: Objekt
  haus?: Hausart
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
  /** Alles, was im Text wie ein Landkreis aussieht. Welcher stimmt, klärt vergleich.ts. */
  kreise: string[]
  /** Was im Text steht. Alles andere fehlt im Angebot. */
  da: Angabe[]
  hinweise: Warnzeichen[]
  floskeln: Floskel[]
}

// ---------- Text vorbereiten

const glaetten = (text: string) => text
  .replace(/[\u00ad\u200b]/g, '').replace(/[\u00a0\u202f\u2009\t]/g, ' ').replace(/\r\n?/g, '\n')
  .replace(/\b(?:EUR|Euro)\b/gi, '€').replace(/(\d) ?(?:qm|m2)\b/gi, '$1 m²')
  .replace(/(?<![\d,–-] ?)€ ?(\d[\d.]*(?:,(?:\d{2}|-+))?)/g, '$1 €')
  .replace(/ {2,}/g, ' ')

/** Ab hier zeigen die Portale fremde Angebote */
const FREMDES = /\n ?(?:andere anzeigen des anbieters|das könnte (?:dich|sie|ihnen)|ähnliche (?:immobilien|anzeigen|objekte|angebote|häuser|wohnungen)|weitere (?:immobilien|anzeigen|objekte|angebote)|vergleichbare (?:immobilien|objekte))/i
const nurDiesesAngebot = (text: string) => {
  const ab = text.search(FREMDES)
  return ab > 150 ? text.slice(0, ab) : text
}

const ABKUERZUNG = /\b(ca|bj|inkl|incl|zzgl|lt|bzw|etwa|nr|str|mind|max|evtl|jh|usw)\. ?/gi
const saetze = (text: string) => text.replace(ABKUERZUNG, '$1 ').split(/\n|[.!?;•✅] ?(?=\s|$)|[.!?;] (?=[A-ZÄÖÜ])/).map((s) => s.trim()).filter(Boolean)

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

type Feld = 'preis' | 'wohnen' | 'grund' | 'baujahr' | 'hausgeld' | 'sonst'
type Einheit = '€' | 'm²' | 'zahl' | 'jahr'
const BESCHRIFTUNG: [RegExp, Feld, Einheit][] = [
  [/^(?:kauf|angebots|verkaufs|fest)?preis$/i, 'preis', '€'],
  [/^wohn(?:fläche|fl\.?)$|^wfl\.?$/i, 'wohnen', 'm²'],
  [/^grundst(?:ück|ücksfläche|ücksgröße|\.)$/i, 'grund', 'm²'],
  [/^(?:nutz|garten|keller|balkon|terrassen|gewerbe|büro|gesamt|vermietbare )[\wäöüß/ -]*fläche$/i, 'sonst', 'm²'],
  [/^baujahr(?: ?\(.*\))?$/i, 'baujahr', 'jahr'],
  [/^(?:haus|wohn)geld$/i, 'hausgeld', '€'],
  [/^(?:zi\.?|zimmer|schlafzimmer|badezimmer|bäder|etagen?|etagenzahl|geschosse)$/i, 'sonst', 'zahl'],
]
interface Zeile { feld?: Feld; einheit: Einheit; wert?: number }

function deute(zeile: string): Zeile | null {
  const w = zeile.match(/^(?:ca\.? ?|ab )?(\d{1,3}(?: \d{3})+|\d[\d.,]*) ?(€|m²)?(?: ?vh?b)?$/i)
  if (w) return { einheit: (w[2] as Einheit | undefined) ?? 'zahl', wert: zahl(w[1]) }
  const name = zeile.replace(/ ?\(?\bca\b\.?\)?/i, '').replace(/ ?[:*]$/, '').trim()
  const b = BESCHRIFTUNG.find(([re]) => re.test(name))
  return b ? { feld: b[1], einheit: b[2] } : null
}
const gehoertZu = (b: Zeile, w: Zeile) => b.einheit === w.einheit
  || (w.einheit === 'zahl' && (b.einheit === 'jahr' ? w.wert! >= 1500 && w.wert! <= 2040 : b.einheit === 'zahl' && w.wert! <= 60))

/** Bei Kleinanzeigen steht der Wert unter der Beschriftung, bei ImmoScout24 oben auf der Seite darüber */
function paare(zeilen: string[]): [Feld, number][] {
  const z = zeilen.map(deute)
  const aus: [Feld, number][] = []
  for (let i = 0; i < z.length;) {
    let ende = i
    while (z[ende] && z[ende + 1] && !z[ende]!.feld !== !z[ende + 1]!.feld) ende += 1
    const folge = z.slice(i, ende + 1) as Zeile[]
    const lesart = (wertUnten: boolean) => folge.flatMap((b, k): [Feld, number][] => {
      const w = b?.feld && folge[wertUnten ? k + 1 : k - 1]
      return w && gehoertZu(b, w) ? [[b.feld!, w.wert!]] : []
    })
    const [unten, oben] = [lesart(true), lesart(false)]
    aus.push(...(oben.length > unten.length ? oben : unten))
    i = ende + 1
  }
  return aus
}

// ---------- Einzelne Angaben

const BETRAG = String.raw`(?<![\d.,])(\d{1,3}(?:\.\d{3})+|\d{1,3}(?: \d{3})+|\d{2,9})(?:,(?:\d{1,2}|-+|–))?`
const M2 = String.raw`(?<![\d.,])(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d{1,4}(?:[.,]\d{1,2})?) ?m²`
const FUELLWORT = String.raw`(?:[ :]|\(?\bca\b\.?\)?|von|beträgt|rund|etwa|circa|mit|über|insgesamt)*`

/** Beträge mit diesen Wörtern davor sind nicht der Kaufpreis */
const ANDERER_BETRAG = /nebenkosten|gesamt|notar|grundbuch|steuer|provision|courtage|\brate|finanzier|darlehen|kredit|eigenkapital|miet|hausgeld|wohngeld|rücklage|umlage|modernis|sanier|renovier|investi|garage|stellpl|carport|küche|inventar|erschließ|bodenrichtwert|förder|zuschuss|spar|versicher|strom|kaution/i
/** Dasselbe als eigene Zeile darüber. Ein Titel wie „Neu sanierte Wohnung mit Garage“ zählt nicht. */
const ANDERE_ZEILE = /^(?:geschätzte |monatliche |voraussichtliche )?(?:gesamt\w*|(?:kauf)?nebenkosten|notar\w*|grunderwerbsteuer|grundbuch\w*|(?:makler|käufer)?provision|courtage|\w*rate|\w*darlehen\w*|kredit\w*|eigenkapital|[\w-]*miete|mieteinnahmen?|(?:haus|wohn)geld|\w*rücklage|kaution|(?:preis (?:für |je )?)?(?:garage|stellplatz)[\w/ ]*)(?: ?\(.*\))?:?$/i
const PREISWORT = /(?:kauf|angebots|verkaufs|fest)?preis(?:vorstellung)?\b[^€\d\n]*$|verhandlungsbasis[^€\d\n]*$/i

function liesPreis(text: string, felder: [Feld, number][]): number | undefined {
  const wahl = new Wahl()
  const ja = (n: number, gewicht: number) => wahl.ja(n, gewicht, 10_000, 50_000_000)
  for (const [f, n] of felder) if (f === 'preis') ja(n, 4)
  let erster = true
  for (const m of alle(text, new RegExp(String.raw`(?:${BETRAG}|(?<![\d.,])(\d{1,2}(?:,\d{1,3})?) ?(?:mio|million)[\wäöü.]*) ?€(?! ?(?:\/|pro |je |p\.|mtl|monatl|im monat|jährl))( ?vh?b\b)?`, 'gi'))) {
    const n = m[2] ? Math.round(zahl(m[2]) * 1_000_000) : zahl(m[1])
    if (n < 10_000) continue
    const zeilenanfang = text.lastIndexOf('\n', m.index) + 1
    const davor = text.slice(Math.max(zeilenanfang, m.index - 45), m.index)
    const allein = !davor.trim() && /^ ?(?:\n|$)/.test(text.slice(m.index + m[0].length))
    const zeileDavor = text.slice(text.lastIndexOf('\n', zeilenanfang - 2) + 1, Math.max(0, zeilenanfang - 1))
    const fremd = ANDERER_BETRAG.test(davor) || (!davor.trim() && ANDERE_ZEILE.test(zeileDavor.trim()))
    ja(n, (PREISWORT.test(davor) ? 5 : 0) + (m[3] ? 3 : 0) + (allein ? 2 : 0) + (erster ? 1 : 0) - (fremd ? 9 : 0))
    erster = false
  }
  return wahl.beste
}

function liesFlaeche(text: string, zeilen: string[], felder: [Feld, number][], feld: 'wohnen' | 'grund'): number | undefined {
  const [min, max] = feld === 'wohnen' ? [10, 3000] : [20, 200_000]
  const wort = feld === 'wohnen' ? String.raw`(?:wohnfläche|wohnfl\b\.?|wfl\b\.?)` : String.raw`grundstück(?:s(?:fläche|größe))?`
  const wahl = new Wahl()
  for (const [f, n] of felder) if (f === feld) wahl.ja(n, 3, min, max)
  for (const m of alle(text, new RegExp(`${wort}${FUELLWORT}${M2}`, 'gi'))) wahl.ja(zahl(m[1]), 2, min, max)
  for (const m of alle(text, new RegExp(String.raw`${M2} (?:große[nsm]? |reine )?${wort}`, 'gi'))) wahl.ja(zahl(m[1]), 2, min, max)
  if (wahl.beste || feld === 'grund') return wahl.beste
  // Immowelt nennt die Wohnfläche oben ohne Beschriftung: „179 m²“
  const ohne = zeilen.find((z, i) => /^\d[\d.,]* ?m²$/.test(z) && ![zeilen[i - 1], zeilen[i + 1]].some((n) => n && deute(n)?.feld))
  return ohne ? zahl(ohne.replace(/ ?m²/, '')) : undefined
}

/** Auch „Baujahr der Heizung“ und „Baujahr Anlagentechnik“ kommen vor, gemeint ist das Haus */
const TEIL_DES_HAUSES = /heiz|kessel|therme|anlagentechnik|wärmeerz|fenster|dach|küche|\bbad/i
function liesBaujahr(text: string, felder: [Feld, number][]): number | undefined {
  const wahl = new Wahl()
  const ja = (jahr: string | number, gewicht: number) => wahl.ja(Number(jahr), gewicht, 1500, 2040)
  for (const [f, n] of felder) if (f === 'baujahr') ja(n, 3)
  for (const m of alle(text, /\b(?:baujahr|bj\b\.?)([^\d\n]{0,45}?)(\d{4})(?!\d)/gi)) if (!TEIL_DES_HAUSES.test(m[1])) ja(m[2], /energieausweis/i.test(m[1]) ? 1 : 3)
  for (const m of alle(text, /(?:haus|gebäude|immobilie|objekt|wohnung|anlage)[^\d.\n]{0,40}?(\d{4}) (?:erbaut|errichtet|gebaut|fertiggestellt)/gi)) ja(m[1], 1)
  for (const m of alle(text, /(?:erbaut|errichtet|gebaut|fertiggestellt|aus dem (?:bau)?jahre?)(?: im jahre?| in| um| ca\.?)* (\d{4})(?!\d)/gi)) ja(m[1], 1)
  return wahl.beste
}

/** Das Dach selbst, nicht „unter dem Dach“ oder „Solaranlage auf dem Dach“ */
const DACH = /(?<![a-zäöü]|unter[ms] |(?:unter|auf) (?:dem|einem|das) )dach(?!geschoss|boden|terrasse|schräg|studio|ausbau|fenster|fläche|garten|zimmer|balken|kammer)/gi

/** Steht bei Heizung, Dach oder Fenstern ein Jahr? „1975 gebaut und mit Ölheizung“ zählt nicht. */
function jahrGenannt(saetze: string[], wort: RegExp): boolean {
  const jahr = String.raw`(?<!\d)(?:19[5-9]\d|20[0-4]\d)(?!\d)`
  return saetze.some((satz) => alle(satz, wort).some((m) => {
    const nach = satz.slice(m.index).match(new RegExp(`^(.{0,60}?)${jahr}`))
    const vor = satz.slice(Math.max(0, m.index - 35), m.index).match(new RegExp(`${jahr}(.*)$`))
    return [nach, vor].some((t) => t && !/(?:ge|er)baut|errichtet|gültig|baujahr (?:des|der (?:immobilie|wohnung))/i.test(t[1]))
  }))
}

function liesOrt(text: string) {
  const vorn = text.match(/(?<!\d|\.)(\d{5}) ([A-ZÄÖÜ][^\n,;|€\d]{1,50})/)
  const hinten = text.match(/([A-ZÄÖÜ][^\n,;|€\d()]{1,40}) ?\((\d{5})\)/)
  const m = vorn && (!hinten || vorn.index! <= hinten.index!) ? { plz: vorn[1], name: vorn[2], index: vorn.index! } : hinten && { plz: hinten[2], name: hinten[1], index: hinten.index! }
  if (!m) return null
  const teile = m.name.replace(/(?<=[a-zäöüß]{3})\. .*$/, '').split(/ [-–] /).map((t) => t.replace(/ ?\(.*$/, '').replace(/[ .:]+$/, '').trim())
  const landVorn = LAENDER.includes(teile[0]) && !STADTSTAATEN.includes(teile[0])
  return { plz: m.plz, index: m.index, ort: (landVorn && teile[1]) || teile[0], land: LAENDER.includes(teile[0]) ? teile[0] : undefined }
}

const LAND_IM_TEXT = new RegExp(`(?<![\\wäöüß-])(?:${[...LAENDER].sort((a, b) => b.length - a.length).join('|')})(?![\\wäöüß-])`, 'g')
const STRASSE = /(?:[A-ZÄÖÜ][\wäöüß.-]*(?: [A-ZÄÖÜ][\wäöüß.-]*){0,3}(?:straße|strasse|str\.|weg|allee|platz|gasse|ring|damm|ufer|chaussee|steig|pfad|hof|berg|graben|markt|kamp|stieg|feld|wall|park)|(?:Am|An der|An den|Im|In der|In den|Auf der|Auf dem|Zum|Zur) [A-ZÄÖÜ][\wäöüß-]+) ?\d{1,3} ?[a-zA-Z]?(?![\wäöüß])/
const KREIS = String.raw`[A-ZÄÖÜ][\wäöüß]+(?:-[A-ZÄÖÜ]?[\wäöüß]+)*(?: (?:am|an der|im|in der|a\. ?d\.) [A-ZÄÖÜ][\wäöüß]+)?`

function liesProvision(text: string): number | undefined {
  const flach = text.replace(/\n/g, ' ')
  const saetzeProzent = alle(flach, /(käufer[\wäöü-]*|(?:makler)?provision|courtage)([^%€]{0,90}?)(?<![\d.,])(\d(?:[.,]\d{1,3})?) ?%/gi)
    .filter((m) => /provision|courtage/i.test(m[1] + m[2])).map((m) => zahl(m[3])).filter((n) => n >= 0.5 && n <= 7.2)
  if (saetzeProzent.length) return saetzeProzent[0]
  return /(?:provisions|courtage|makler)frei|keine (?:zusätzliche )?(?:käufer|makler)?(?:provision|courtage)|ohne (?:zusätzliche )?(?:käufer|makler)?(?:provision|courtage)|von privat zu verkaufen/i.test(flach) ? 0 : undefined
}

function liesMiete(text: string): number | undefined {
  for (const m of alle(text.replace(/\n/g, ' '), new RegExp(String.raw`(jahres[\wäöü-]*miete|(?:netto|kalt|ist|monats)[\wäöü-]*miete|mieteinnahmen?|mieterträge?)([^€]{0,60}?)${BETRAG} ?€([^€]{0,18})`, 'gi'))) {
    const jaehrlich = /jahr|jährl|p\. ?a\b/i.test(m[1] + m[2] + m[4])
    const monat = Math.round(zahl(m[3]) / (jaehrlich ? 12 : 1))
    if (monat >= 80 && monat <= 30_000) return monat
  }
  return undefined
}

function liesArt(text: string): Objekt | undefined {
  const w = alle(text, /wohnungstyp|eigentumswohnung|(?:etagen|dachgeschoss|erdgeschoss|souterrain)wohnung|maisonette|penthouse|apartment|\bETW\b|zimmer-? ?wohnung|hausgeld|wohngeld/gi).length
  const h = alle(text, /haustyp|(?:ein|zwei)familienhaus|doppelhaus|\bDHH\b|\bEFH\b|reihen[a-zäöü]*haus|bungalow|\bvilla\b|(?:bauern|land)haus|resthof|grundstücksfläche|mehrfamilienhaus (?:zum kauf|zu verkaufen)|geschäftshaus|zinshaus|renditeobjekt/gi).length
  if (w !== h) return w > h ? 'wohnung' : 'haus'
  return /\bhaus\b/i.test(text) ? 'haus' : /\bwohnung\b/i.test(text) ? 'wohnung' : undefined
}

function liesHausart(text: string): Hausart | undefined {
  const n = (re: RegExp) => alle(text, re).length
  const treffer: [Hausart, number][] = [
    ['d', n(/doppelhaus|\bDHH\b|reihen(?:end|eck)haus|\bREH\b/gi)],
    ['r', n(/reihen(?:mittel)?haus|\bRMH\b/gi)],
    ['f', n(/(?:ein|zwei)familienhaus|freistehend|bungalow|\bvilla\b|(?:bauern|land)haus|resthof|\bEFH\b/gi)],
    ['m', n(/mehrfamilienhaus|geschäftshaus|zinshaus|renditeobjekt|\bMFH\b/gi)],
  ]
  const [bester] = treffer.sort((a, b) => b[1] - a[1])
  return bester[1] ? bester[0] : undefined
}

// ---------- Warnzeichen

const WARNZEICHEN: (Warnzeichen & { wort: RegExp })[] = [
  { id: 'erbbau', wort: /erbbau|erbpacht/gi, titel: 'Erbbaurecht', artikel: 'erbbaurecht-erbpacht-kaufen', text: 'Sie kaufen nur das Gebäude. Für das Grundstück zahlen Sie jedes Jahr Erbbauzins, und der Vertrag läuft irgendwann aus.' },
  { id: 'versteigerung', wort: /(?:zwangs|teilungs)versteigerung/gi, titel: 'Versteigerung', artikel: 'zwangsversteigerung-immobilie-kaufen', text: 'Sie bieten beim Amtsgericht und kaufen ohne Gewährleistung. Oft können Sie das Haus vorher nicht von innen ansehen.' },
  { id: 'bieter', wort: /bieterverfahren|gegen gebot|gebotsverfahren|höchstgebot/gi, titel: 'Bieterverfahren', artikel: 'bieterverfahren-immobilie', text: 'Der genannte Preis ist nur der Anfang. Legen Sie Ihre Obergrenze fest, bevor Sie bieten.' },
  { id: 'wohnrecht', wort: /nie(?:ß|ss)brauch|\bwohn(?:ungs)?recht|leibrente/gi, titel: 'Wohnrecht oder Nießbrauch', artikel: 'wohnrecht-niessbrauch-immobilie-kaufen', text: 'Jemand anderes darf dort weiter wohnen oder die Miete behalten. Lassen Sie sich den Eintrag im Grundbuch zeigen.' },
  { id: 'vermietet', wort: /\bvermietete?[nrs]?\b(?! werden)/gi, titel: 'Vermietet', artikel: 'vermietete-wohnung-kaufen', text: 'Der Mietvertrag geht auf Sie über. Selbst einziehen können Sie oft erst nach Jahren.' },
  { id: 'teileigentum', wort: /\bteileigentum\b/gi, titel: 'Teileigentum', artikel: 'teilungserklaerung-pruefen', text: 'Diese Räume sind laut Teilungserklärung nicht zum Wohnen bestimmt. Fragen Sie nach, ob Wohnen dort erlaubt ist.' },
  { id: 'umlage', wort: /sonderumlage/gi, titel: 'Sonderumlage', artikel: 'hausgeld-ruecklagen-sonderumlage', text: 'Fragen Sie, wie hoch sie ist und wer sie bezahlt: der Verkäufer oder Sie.' },
  { id: 'denkmal', wort: /denkmal(?:schutz|geschützt|objekt|immobilie)/gi, titel: 'Denkmalschutz', artikel: 'denkmalschutz-immobilie-kaufen', text: 'Fenster, Dach und Fassade dürfen Sie nur mit Genehmigung ändern. Dafür gibt es Steuervorteile.' },
  { id: 'sanierung', wort: /(?:sanierungs|renovierungs|modernisierungs)(?:bedürftig|bedarf|stau)|für (?:[\wäöüß-]+(?:,| und| oder) ){0,3}(?:heim|hobby)?handwerker|handwerker(?:haus|objekt)|bastler/gi, titel: 'Renovierungsbedarf', artikel: 'sanierungskosten-tabelle-2026', text: 'Das steht schon im Angebot. Holen Sie vor dem Kauf Preise von Handwerkern ein.' },
  { id: 'feuchte', wort: /feucht(?!raum|biotop)|schimmel|wasserschaden/gi, titel: 'Feuchtigkeit oder Schimmel', artikel: 'schimmel-feuchtigkeit-hauskauf', text: 'Das Angebot erwähnt Feuchtigkeit. Klären Sie die Ursache, bevor Sie über den Preis sprechen.' },
  { id: 'asbest', wort: /asbest|eternit/gi, titel: 'Asbest', artikel: 'asbest-im-haus-erkennen', text: 'Das Angebot nennt Asbest oder Eternit. Ausbau und Entsorgung kosten extra.' },
  { id: 'hochwasser', wort: /hochwasser|überschwemmungsgebiet/gi, titel: 'Hochwasser', artikel: 'hochwasser-risiko-immobilie-pruefen', text: 'Sehen Sie sich die Gefahrenkarte an und fragen Sie nach der Versicherung gegen Naturgefahren.' },
  { id: 'oel', wort: /öl-?(?:zentral)?heizung|ölkessel|öltank|nachtspeicher|energieträger:? öl\b/gi, titel: 'Ölheizung oder Nachtspeicher', artikel: 'heizungsarten-vergleich-kosten', text: 'Fragen Sie nach Alter und Verbrauch. Der Tausch gehört in Ihre Rechnung.' },
]
const VERNEINT = /(?:\b(?:kein|keine[nrms]?|nicht|ohne|un)\b[^.,;\n]{0,14}|\bun)$/i
const warnzeichen = (text: string): Warnzeichen[] => WARNZEICHEN
  .filter(({ wort }) => alle(text, wort).some((m) => !VERNEINT.test(text.slice(Math.max(0, m.index - 25), m.index))))
  .map(({ id, titel, artikel, text: t }) => ({ id, titel, artikel, text: t }))

// ---------- Alles zusammen

function statusVon(text: string, zeilen: string[], preis?: number, flaeche?: number): Angebot['status'] {
  const verschieden = (re: RegExp) => new Set(zeilen.filter((z) => re.test(z))).size
  if (verschieden(/^\d{2,3}\.\d{3} ?€/) >= 5 && verschieden(/^\d[\d.,]* ?m²/) >= 5) return 'liste'
  if (!preis && /kaltmiete/i.test(text) && /warmmiete|kaution/i.test(text)) return 'miete'
  if ((!preis && !flaeche) || !/wohnfläche|wohnung|haus|immobilie|zimmer|grundstück/i.test(text)) return 'nichts'
  return 'angebot'
}

export function liesExpose(roh: string): Angebot {
  const ganz = glaetten(roh)
  const text = nurDiesesAngebot(ganz)
  const zeilen = text.split('\n').map((z) => z.trim()).filter(Boolean)
  const felder = paare(zeilen)
  const satz = saetze(text)

  const preis = liesPreis(text, felder)
  const flaeche = liesFlaeche(text, zeilen, felder, 'wohnen')
  const grundstueck = liesFlaeche(text, zeilen, felder, 'grund')
  const baujahr = liesBaujahr(text, felder)
  const art = liesArt(text)
  const ort = liesOrt(text)
  const laender = [...new Set(alle(text, LAND_IM_TEXT).map((m) => m[0]))]
  const kreise = [
    ...alle(text, new RegExp(String.raw`(?:Landkreis|Lkr\.?|\bLK|\bKreis) (${KREIS})`, 'g')).map((m) => m[1]),
    ...alle(text, new RegExp(String.raw`(${KREIS}) \(Kreis\)`, 'g')).map((m) => m[1]),
    ...alle(text, /(?<![\wäöüß-])(?!Landkreis|Umkreis)[A-ZÄÖÜ][\wäöüß]+(?:-[A-ZÄÖÜ][\wäöüß]+)*-?[Kk]reis(?![\wäöüß])/g).map((m) => m[0]),
  ]

  const hausgeld = felder.find(([f, n]) => f === 'hausgeld' && n >= 20)?.[1]
    ?? zahl(text.match(new RegExp(String.raw`(?:haus|wohn)geld[^\d€]{0,40}${BETRAG} ?€`, 'i'))?.[1] ?? 'x')
  const energieklasse = text.match(/(?:[Ee]nergie|[Ee]ffizienz)?[Kk]lasse(?: ist)?[: \n]*(A\+{1,2}|[A-H])(?![\wäöüß+])/)?.[1]
  const energie = /\d ?kwh ?\/? ?\(?m/i.test(text) || (!!energieklasse && /energie/i.test(text))
    || /energieausweis[^.\n]{0,60}(?:nicht (?:erforderlich|notwendig|nötig)|entfällt)/i.test(text)
  // Die monatliche Zuführung ist nicht der Stand der Rücklage, deshalb erst ab 1.000 €
  const ruecklage = alle(text, new RegExp(String.raw`rücklage[^€\n]{0,60}?${BETRAG} ?€|${BETRAG} ?€ (?:in der )?\w*rücklage`, 'gi')).some((m) => zahl(m[1] ?? m[2]) >= 1000)

  const da: Record<Angabe, boolean> = {
    baujahr: !!baujahr,
    energie,
    heizung: /fernwärme/i.test(text) || jahrGenannt(satz, /heizung|therme|brennwert|wärmepumpe|kessel|anlagentechnik|wärmeerzeuger/gi),
    hausgeld: hausgeld >= 20,
    ruecklage,
    protokolle: /protokoll/i.test(text),
    grundstueck: !!grundstueck,
    dach: jahrGenannt(satz, DACH) && jahrGenannt(satz, /fenster/gi),
    adresse: !!ort && STRASSE.test(text.slice(Math.max(0, ort.index - 70), ort.index)),
  }
  return {
    status: statusVon(text, zeilen, preis, flaeche),
    art, haus: art === 'haus' ? liesHausart(text) : undefined,
    preis, flaeche, grundstueck, baujahr,
    hausgeld: hausgeld >= 20 ? hausgeld : undefined,
    miete: liesMiete(text), provision: liesProvision(text), energieklasse,
    plz: ort?.plz, ort: ort?.ort, kreise: [...new Set(kreise)],
    land: ort?.land ?? (ort && plzLand(ort.plz)) ?? (laender.length === 1 ? laender[0] : undefined),
    da: (Object.keys(da) as Angabe[]).filter((k) => da[k]),
    hinweise: warnzeichen(text),
    floskeln: uebersetze(text).filter((f) => !f.warnzeichen),
  }
}
