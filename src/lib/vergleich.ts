// Sucht zu einem Angebot den amtlichen Vergleichspreis: in NRW je Gemeinde, sonst je Landkreis. Für Wohnungen außerhalb von NRW siehe wohnungen.ts.
// Wird erst geladen, wenn jemand ein Ergebnis sieht. Preise und Ortsliste sind zusammen rund 300 KB groß.
import type { Angebot, Hausart, Objekt } from './expose'
import { GEMEINDEN, type Gemeinde, type Stelle, mitPlz } from './gemeinden'
import * as kreise from './landkreise'
import * as nrw from './nrw'
import { kennung, namensform, sucheName, zerlegt } from './orte'
import { LAENDER, STADTSTAATEN, plzLaender } from './plz'
import { wohnungspreis } from './wohnungen'

export type { Stelle } from './gemeinden'
const NRW = 'Nordrhein-Westfalen'
export const stellenName = (s: Stelle) => (s.ort ? s.ort.n : s.insel ?? kreise.voll(s.region))
export const stellenLand = (s: Stelle) => (s.ort ? NRW : kreise.LAENDER[s.region.l])

// ---------- Ort finden

const VORSATZ = /^(?:(?:Hanse|Universitäts|Landeshaupt|Luther|Kreis)?stadt|Gemeinde|Markt) (?=[A-ZÄÖÜ])/
const worte = (s: string): string[] => s.toLowerCase().match(/[a-zäöüß]{4,}/g) ?? []
/** „(Westf.)“ passt zu „in Westfalen“ */
const gleicherZusatz = (a: string, b: string) => worte(a).some((x) => worte(b).some((y) => x.startsWith(y) || y.startsWith(x)))
const eindeutig = (l: Gemeinde[]) => new Set(l.map((g) => stellenName(g.stelle))).size === 1

/** Alle Orte dieses Namens: „Frankfurt“ findet beide, „Frankfurt (Oder)“ nur einen und „Berg am Laim“ keinen der Orte namens Berg */
function gleicheNamen(gelesen: string, liste: Gemeinde[]): Gemeinde[] {
  const [name, zusatz] = zerlegt(gelesen), ganz = namensform(gelesen), stamm = namensform(name)
  const genau = liste.filter((g) => g.k.includes(ganz))
  if (zusatz && genau.length) return genau
  const alle = liste.filter((g) => g.stamm === stamm)
  if (!zusatz) return [...new Set([...genau, ...alle])]
  const passend = alle.filter((g) => gleicherZusatz(zusatz, g.zusatz))
  return passend.length ? passend : eindeutig(alle) ? alle : []
}

/** „Köln-Ehrenfeld“ → „Köln“ und „Münster (Wolbeck)“ → „Münster“, aber „Berg am Laim“ wird nicht zu „Berg“ */
const kuerzer = (name: string) => name.match(/^(.*?) ?\(/)?.[1] ?? (zerlegt(name)[1] ? '' : name.match(/^(.*)[ -][^ -]*$/)?.[1] ?? '')

/** Lässt so lange hinten Wörter weg, bis ein Name passt */
function treffer(gelesen: string, liste: Gemeinde[], gekuerzt: (l: Gemeinde[], name: string) => Gemeinde[] = (l) => l): Gemeinde[] {
  // „Markt Schwaben“ heißt so, „Markt Pfeffenhausen“ nicht
  for (const anfang of new Set([gelesen, gelesen.replace(VORSATZ, '')])) {
    for (let rest = anfang.trim(); rest; rest = kuerzer(rest)) {
      const hier = gleicheNamen(rest, liste), gut = rest === anfang.trim() ? hier : gekuerzt(hier, rest)
      if (gut.length) return gut
    }
  }
  return []
}

/** „Mühldorf“ meint auch den Landkreis Mühldorf am Inn */
const gleicherKreis = (kreis: string, genannt: string) => [kreis, zerlegt(kreis)[0]].some((x) => namensform(x) === namensform(genannt))

/** Nennt das Angebot ein Bundesland oder einen Landkreis, bleiben nur die übrig, die dazu passen */
function eingrenzen(liste: Gemeinde[], land: string | undefined, genannt: string[]): Gemeinde[] {
  const nur = (l: Gemeinde[], passt: (g: Gemeinde) => boolean) => { const x = l.filter(passt); return x.length ? x : l }
  const kreis = (s: Stelle) => (s.ort ? nrw.KREISE[s.ort.k].n : s.region.n)
  // „In 90 Minuten sind Sie in Hamburg“ macht aus dem Dorf Langenhorn keinen Stadtteil
  return nur(nur(liste, (g) => g.plz.length > 0 && stellenLand(g.stelle) === land), (g) => genannt.some((k) => gleicherKreis(kreis(g.stelle), k)))
}

/** So viele Gebiete stehen höchstens zur Wahl, sonst hilft nur die Suche von Hand */
const HOECHSTENS = 6
const grossstadt = (l: Gemeinde[], name: string) => l.filter((g) => g.stadt && g.k.includes(namensform(name)))

/** Ohne Postleitzahl zählt nur der Name. „Münster“ meint die Großstadt, bei „Halle“ muss der Besucher wählen. */
function nachName(name: string, liste: Gemeinde[], genannt: string[], land?: string): Gemeinde[] {
  const alle = eingrenzen(treffer(name, liste, (l, kurz) => { const g = grossstadt(l, kurz); return g.length ? g : eindeutig(l) ? l : [] }), land, [])
  const stadt = grossstadt(alle, name)
  const nur = stadt.length ? stadt : eingrenzen(alle, undefined, genannt)
  return new Set(nur.map((g) => stellenName(g.stelle))).size > HOECHSTENS ? [] : nur
}

/** n fehlt, wenn das Angebot nur den Landkreis nennt */
type Fund = Pick<Gemeinde, 'stelle'> & Partial<Pick<Gemeinde, 'n'>>
type Lage = Pick<Angebot, 'plz' | 'ort' | 'land' | 'kreise'> & Partial<Pick<Angebot, 'vielleicht' | 'landUnsicher'>>

function suche({ plz, ort, land, landUnsicher, kreise: genannt, vielleicht = [] }: Lage): Fund[] {
  // Namen aus Überschriften zählen nur, wenn es den Ort gibt
  const namen = ort ? [ort] : vielleicht
  const moeglich = land && !landUnsicher ? [land] : plz ? plzLaender(plz) : LAENDER
  const hier = plz ? mitPlz(plz).filter((g) => plzLaender(plz).includes(stellenLand(g.stelle))) : []
  if (hier.length) {
    const genau = namen.flatMap((n) => treffer(n, hier))
    if (genau.length) return genau
    // Den Ort gibt es nebenan, aber nicht mit dieser Nummer: Dann kann die Liste eine zweite Nummer des Ortes nicht kennen
    const nebenan = ort ? GEMEINDEN.filter((g) => g.k.includes(namensform(ort)) && g.plz.some(([von]) => Math.floor(von / 1000) === Math.floor(Number(plz) / 1000))) : []
    return eingrenzen([...hier, ...nebenan], land, genannt)
  }
  const liste = GEMEINDEN.filter((g) => moeglich.includes(stellenLand(g.stelle)))
  const jeName = namen.map((n) => nachName(n, liste, genannt, land)).filter((l) => l.length)
  // „Hamburg“ und „Eppendorf“ in zwei Überschriften meinen beide Hamburg
  const gemeinsam = jeName[0]?.filter((g) => jeName.every((l) => l.some((x) => x.stelle === g.stelle))) ?? []
  if (jeName.length) return gemeinsam.length ? gemeinsam : jeName.flat()
  // Ein Name, den es zu oft gibt, meint keinen Landkreis: „Neustadt“
  const frei = namen.filter((n) => !liste.some((g) => g.stamm === namensform(zerlegt(n)[0])))
  // Kein bekannter Ort, aber vielleicht ein Stadtstaat oder ein Landkreis
  const regionen = kreise.REGIONEN.filter((r) => kreise.LAENDER[r.l] !== NRW && moeglich.includes(kreise.LAENDER[r.l]))
  if (land && STADTSTAATEN.includes(land) && !(landUnsicher && (ort || frei.length < namen.length))) return regionen.filter((r) => r.n === land).map((region) => ({ n: land, stelle: { region } }))
  for (const name of [...genannt, ...frei]) {
    const passend = regionen.filter((r) => r.t !== 'Stadt' && (genannt.includes(name) ? gleicherKreis(r.n, name) : namensform(r.n) === namensform(name)))
    if (passend.length) return passend.map((region) => ({ stelle: { region } }))
  }
  return []
}

/** Die Anschrift kann dem Büro gehören: Nennt die Überschrift einen anderen Ort in der Gegend, stehen beide zur Wahl */
function ausDemTitel({ plz, ort, vielleicht = [] }: Lage, gefunden: Fund[]): Gemeinde[] {
  if (!plz || !ort || !gefunden.length) return []
  const land = stellenLand(gefunden[0].stelle)
  const gegend = GEMEINDEN.filter((g) => stellenLand(g.stelle) === land && g.plz.some(([von]) => Math.floor(von / 1e4) === Number(plz[0])))
  const titel = vielleicht.flatMap((n) => treffer(n, gegend))
  return titel.some((t) => gefunden.some((g) => g.n === t.n)) ? [] : titel
}

const rang = (s: Stelle) => (s.ort || s.region.t === 'Stadt' ? 0 : 1)
/** Eine Stelle ist eindeutig, bei mehreren muss der Besucher wählen, bei keiner selbst suchen */
export function findeStellen(lage: Lage): { ort?: string; land?: string; stellen: Stelle[]; zweiOrte: boolean } {
  const adresse = suche(lage), titel = ausDemTitel(lage, adresse), gefunden = [...adresse, ...titel], namen = new Set(gefunden.map((g) => g.n))
  const staemme = new Set(gefunden.map((g) => g.n && zerlegt(g.n)[0]))
  const stellen = [...new Map(gefunden.map((g) => [stellenName(g.stelle), g.stelle])).values()]
    .sort((a, b) => rang(a) - rang(b) || stellenName(a).localeCompare(stellenName(b), 'de'))
  const laender = [...new Set(stellen.map(stellenLand))]
  return {
    // „Höchst“ und „Höchst im Odenwald“: Die Frage heißt dann „Wo liegt Höchst?“
    ort: titel.length ? undefined : lage.ort ?? (namen.size === 1 ? gefunden[0].n : staemme.size === 1 ? [...staemme][0] : undefined),
    // „In 20 Minuten sind Sie in Hamburg“ macht aus einem unbekannten Ort kein Hamburg
    land: laender.length ? (laender.length === 1 ? laender[0] : undefined) : lage.landUnsicher && STADTSTAATEN.includes(lage.land!) ? undefined : lage.land,
    stellen,
    zweiOrte: titel.length > 0,
  }
}

// ---------- Suche von Hand

/** Außerhalb von NRW steht der Ort mit seinem Kreis da: „Laatzen (Region Hannover, Großraum Hannover)“ */
export const trefferName = (s: Stelle) => (s.gemeinde ? `${s.gemeinde} (${stellenName(s)})` : stellenName(s))
const alsTreffer = ({ n, stelle, stadt }: Gemeinde): Stelle => (stadt || stellenName(stelle) === n ? stelle : { ...stelle, gemeinde: n })
/** Große Orte stehen weiter oben. Außerhalb von NRW zeigt die Zahl der Postleitzahlen, wie groß ein Ort ist. */
const gewicht = ({ stelle, stadt, plz }: Gemeinde) => (stadt ? 1e6 : 0) + (stelle.ort && plz.length ? nrw.verkaeufe(stelle.ort) : plz.reduce((n, [von, bis]) => n + bis - von + 1, 0))

interface Eintrag { name: string; gewicht: number; stelle: Stelle }
const KREISE: Eintrag[] = kreise.REGIONEN.filter((r) => kreise.LAENDER[r.l] !== NRW && r.t !== 'Stadt')
  .flatMap((region) => [kreise.suchname(region), kreise.voll(region)].map((name) => ({ name, gewicht: 0, stelle: { region } })))
const SUCHLISTE: Eintrag[] = [
  ...KREISE,
  ...GEMEINDEN.flatMap((g) => [...new Set([g.n, g.stadt ? stellenName(g.stelle) : g.n])].map((name) => ({ name, gewicht: gewicht(g), stelle: alsTreffer(g) }))),
]
const suchen = (text: string, liste: Eintrag[]) => sucheName(text, liste, (x) => x.name, (x) => x.gewicht, 80).map((x) => x.stelle)

/** Findet Orte, Landkreise und Postleitzahlen. Liegt das Land fest, stehen dessen Orte vorn. */
export function sucheStelle(text: string, land?: string): Stelle[] {
  const eingabe = text.trim(), plz = eingabe.match(/(?<!\d)\d{5}(?!\d)|^\d{1,4}$/)?.[0]
  let gefunden: Stelle[]
  if (plz) {
    const hier = mitPlz(plz), genau = treffer(eingabe.replace(plz, '').replace(/^[\s,]+|[\s,]+$/g, ''), hier)
    gefunden = (genau.length ? genau : hier).sort((a, b) => gewicht(b) - gewicht(a)).map(alsTreffer)
  } else {
    const ohne = kreise.ohneKreiswort(eingabe)
    gefunden = suchen(eingabe, SUCHLISTE)
    if (!gefunden.length && ohne !== eingabe) gefunden = suchen(ohne, KREISE)
    if (!gefunden.length && ohne !== eingabe) gefunden = suchen(ohne, SUCHLISTE)
    // „Köln-Ehrenfeld“ steht so nicht in der Liste
    if (!gefunden.length) gefunden = nachName(ohne, GEMEINDEN, []).map(alsTreffer)
  }
  gefunden = [...new Map(gefunden.map((s) => [trefferName(s), s])).values()]
  // „Gifhorn (Landkreis Gifhorn)“ genügt, der Landkreis allein führt zum selben Gebiet
  const doppelt = (s: Stelle) => !!s.region && !s.gemeinde && gefunden.some((x) => x.region === s.region && x.gemeinde && kennung(x.gemeinde) === kennung(s.region.n))
  const vorn = (s: Stelle) => (stellenLand(s) === land ? 0 : 1)
  return gefunden.filter((s) => !doppelt(s)).sort((a, b) => vorn(a) - vorn(b)).slice(0, 8)
}

// ---------- Preis vergleichen

export interface Vergleich {
  /** Preis des Angebots je m² */
  angebot: number
  wo: string
  /** „freistehende Häuser“, „gebrauchte Wohnungen mit Baujahr 1950 bis 1974“ */
  was: string
  jahr: number
  /** Durchschnitt oder bei `median` der mittlere Preis. Fehlt er, steht in `spanne` die Preisklasse, in der der Durchschnitt liegt. */
  mittel?: number
  median?: boolean
  verkaeufe?: number
  spanne?: kreise.Spanne
  /** Abstand in Prozent zum Durchschnitt oder zur nächsten Grenze der Preisklasse, 0 = innerhalb */
  ab: number
  /** Preisklasse nach oben offen: Ob das Angebot teuer ist, lässt sich nicht ablesen */
  offen?: boolean
  hinweis?: string
  /** Seite mit allen Zahlen, auf immopruef.de oder beim Amt */
  mehr: string
  /** Quellenvermerk, steht immer direkt beim Vergleich */
  quelle: string
}

/** Hier prägen die Inseln den Wert so stark, dass er auch für Sankt Peter-Ording oder Esens nicht passt */
const INSELN_UEBERWIEGEN = ['Kreis Nordfriesland, Tourismuslagen', 'Landkreis Wittmund, Küste']

/** Untergrenzen der Baujahresklassen, Reihenfolge wie in nrw.BAUJAHRE */
const KLASSEN = [2010, 1995, 1975, 1950, 1920, 0]
const DIESES_JAHR = new Date().getFullYear()

export function vergleiche(s: Stelle, { haus = 'f', ...a }: { art: Objekt; haus?: Hausart; baujahr?: number; preis: number; flaeche: number }): Vergleich | null {
  const angebot = Math.round(a.preis / a.flaeche)
  if (a.art === 'haus' && haus === 'm') return null
  const prozent = (grenze: number, runden = Math.round) => runden(((angebot - grenze) * 100) / grenze) + 0
  const bj = a.baujahr

  if (s.ort) {
    const art: nrw.Art = a.art === 'wohnung' ? 'w' : (haus as nrw.Art)
    const { mehrere } = nrw.ARTEN.find((x) => x.id === art)!
    const basis = { angebot, jahr: nrw.JAHR, mehr: `/immobilienpreise-nrw#${kennung(s.ort.n)}`, quelle: 'Gutachterausschüsse NRW, Grundstücksmarktdaten 2026' }
    const neu = bj && bj >= DIESES_JAHR - 1 ? nrw.neubau(s.ort.w, art) : null
    if (neu) return { ...basis, wo: s.ort.n, was: mehrere.replace('gebrauchte', '').trim() + ' im Neubau', mittel: neu[1], verkaeufe: neu[0], ab: prozent(neu[1]) }
    const p = nrw.preisFuer(s.ort, art, bj ? KLASSEN.findIndex((ab) => bj >= ab) : -1)
    if (!p) return null
    return {
      ...basis, wo: p.gebiet, was: mehrere + (p.baujahr ? ` mit Baujahr ${p.baujahr}` : ''), mittel: p.qm, verkaeufe: p.n, ab: prozent(p.qm),
      hinweis: [
        p.kreisweit && `Für ${s.ort.n} allein gibt es keinen Wert, verglichen ist mit dem ganzen Kreis.`,
        bj && !p.baujahr && 'Für dieses Baujahr gibt es keinen eigenen Wert, verglichen ist mit allen Baujahren.',
        bj && bj > 2018 && p.baujahr && 'Jünger ist keine Gruppe im Bericht. Neuere Gebäude kosten meist mehr.',
        p.n < 10 && 'Bei so wenigen Verkäufen kann ein einzelnes Objekt den Durchschnitt stark verschieben.',
      ].filter(Boolean).join(' ') || undefined,
    }
  }

  if (s.insel) return null
  if (a.art === 'wohnung') {
    const w = wohnungspreis(s.region, bj)
    return w && { ...w, angebot, ab: prozent(w.mittel) }
  }
  const art: kreise.Art = haus === 'f' ? 'h' : 'r'
  const spanne = kreise.spanne(s.region[art], art)
  if (!spanne || INSELN_UEBERWIEGEN.includes(kreise.voll(s.region))) return null
  return {
    angebot, wo: stellenName(s), was: kreise.ARTEN.find((x) => x.id === art)!.mehrere, jahr: kreise.JAHR, spanne,
    // Zur Grenze hin gerundet, damit „mindestens“ stimmt
    ab: spanne.bis && angebot > spanne.bis ? prozent(spanne.bis, Math.trunc) : angebot < spanne.von ? prozent(spanne.von, Math.trunc) : 0,
    offen: !spanne.bis && angebot >= spanne.von,
    hinweis: [kreise.inselhinweis(s.region), bj && bj > 2018 && 'Der Wert gilt für gebrauchte Häuser aller Baujahre. Neuere Gebäude kosten meist mehr.'].filter(Boolean).join(' ') || undefined,
    mehr: `/hauspreise-landkreise#${kreise.kennungVon(s.region)}`,
    quelle: 'AK OGA, Immobilienmarktbericht Deutschland 2025', // Wortlaut gibt die Redaktion vor
  }
}

/**
 * Warum ein Wert fehlt oder was an ihm besonders ist. Dortmund: Er fehlt in den Landesdaten, die Stadt nennt selbst einen.
 * Inseln: Der Wert eines Gebiets, zu dem auch Festland gehört, macht aus jedem Angebot auf Sylt ein viel zu teures.
 */
export function ortshinweis(s: Stelle, art: Objekt, haus: Hausart = 'f'): { text: string; url?: string } | undefined {
  if (s.ort) {
    const h = nrw.HINWEISE[s.ort.i]
    return h?.arten.includes(art === 'wohnung' ? 'w' : (haus as nrw.Art)) ? h : undefined
  }
  if (art === 'wohnung' || haus === 'm') return undefined
  if (s.insel === 'Borkum') return { text: 'Auf Borkum werden nur wenige Häuser verkauft, deshalb schwankt der amtliche Wert von Jahr zu Jahr stark. Zum Vergleich taugt er nicht.' }
  if (s.insel) return { text: `Der amtliche Wert gilt hier für Insel und Festland zusammen. Für Häuser auf ${s.insel} passt er deshalb nicht.` }
  const gebiet = kreise.voll(s.region)
  return INSELN_UEBERWIEGEN.includes(gebiet) ? { text: `Im amtlichen Wert stecken hier auch Häuser auf ${kreise.INSELN_IM_WERT[gebiet]}. Für das Festland passt er deshalb nicht.` } : undefined
}
