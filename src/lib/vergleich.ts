// Sucht zu einem Angebot den amtlichen Vergleichspreis: in NRW je Gemeinde, sonst je Landkreis.
// Wird erst geladen, wenn jemand ein Ergebnis sieht, die Preisdaten sind zusammen rund 140 KB groß.
import type { Angebot, Hausart, Objekt } from './expose'
import * as kreise from './landkreise'
import * as nrw from './nrw'
import { kennung } from './orte'
import { LAENDER, STADTSTAATEN, plzLaender } from './plz'

const NRW = 'Nordrhein-Westfalen'
export type Stelle = { ort: nrw.Ort; region?: undefined } | { region: kreise.Region; ort?: undefined }
export const stellenName = (s: Stelle) => (s.ort ? s.ort.n : kreise.voll(s.region))
export const stellenLand = (s: Stelle) => (s.ort ? NRW : kreise.LAENDER[s.region.l])

// ---------- Ort finden

const VORSATZ = /^(?:(?:Hanse|Universitäts|Landeshaupt|Luther|Kreis)?stadt|Gemeinde|Markt|OT) (?=[A-ZÄÖÜ])/
/** „Frankfurt am Main“ → „Frankfurt“ und „am Main“ */
const zerlegt = (n: string) => {
  const i = n.search(/ ?[(/]| (?:am|an|im|in|a\.|bei|ob|vor) /)
  return i < 0 ? [n, ''] : [n.slice(0, i), n.slice(i)]
}
const worte = (s: string): string[] => s.toLowerCase().match(/[a-zäöüß]{4,}/g) ?? []
/** „Frankfurt“ passt zu „Frankfurt am Main“, aber „Neustadt (Wied)“ nicht zu „Neustadt an der Weinstraße“ */
function gleicherOrt(gelesen: string, name: string): boolean {
  const [a, zusatzA] = zerlegt(gelesen), [b, zusatzB] = zerlegt(name)
  if (kennung(a) !== kennung(b)) return false
  if (zusatzA && zusatzB) return worte(zusatzA).some((w) => worte(zusatzB).includes(w))
  return a !== 'Neustadt' || zusatzA === zusatzB
}

/** Lässt so lange hinten Wörter weg, bis ein Name passt: „Köln-Ehrenfeld“ → „Köln“ */
function treffer<T>(gelesen: string | undefined, liste: T[], name: (t: T) => string): T[] {
  let rest = gelesen?.replace(VORSATZ, '').trim() ?? ''
  while (rest) {
    const genau = liste.filter((t) => kennung(name(t)) === kennung(rest))
    if (genau.length) return genau
    const fast = liste.filter((t) => gleicherOrt(rest, name(t)))
    if (fast.length) return fast
    const kuerzer = rest.replace(/[ -][^ -]*$/, '')
    rest = kuerzer === rest ? '' : kuerzer
  }
  return []
}

/** Eine Stelle ist eindeutig, bei mehreren muss der Besucher wählen, bei keiner selbst suchen */
export function findeStellen({ plz, ort, land, kreise: genannt }: Pick<Angebot, 'plz' | 'ort' | 'land' | 'kreise'>): { land?: string; stellen: Stelle[] } {
  const moeglich = land ? [land] : plz ? plzLaender(plz) : LAENDER
  if (moeglich.includes(NRW)) {
    const orte = treffer(ort, nrw.ORTE, (o) => o.n)
    if (orte.length || land === NRW) return { land: NRW, stellen: orte.map((o) => ({ ort: o })) }
  }
  const regionen = kreise.REGIONEN.filter((r) => kreise.LAENDER[r.l] !== NRW && moeglich.includes(kreise.LAENDER[r.l]))
  const suche = (name: string | undefined, stadt: boolean) => treffer(name, regionen.filter((r) => (r.t === 'Stadt') === stadt), (r) => r.n)
  let gefunden = suche(land && STADTSTAATEN.includes(land) ? (plz?.startsWith('275') ? 'Bremerhaven' : land) : ort, true)
  for (const name of [...genannt, ort]) if (!gefunden.length) gefunden = suche(name, false)
  return { land: land ?? (gefunden[0] && kreise.LAENDER[gefunden[0].l]), stellen: gefunden.map((region) => ({ region })) }
}

/** Suche von Hand. Liegt das Land fest, stehen dessen Orte vorn. */
export function sucheStelle(text: string, land?: string): Stelle[] {
  const orte = land && land !== NRW ? [] : nrw.sucheOrt(text).map((ort): Stelle => ({ ort }))
  const regionen = kreise.sucheRegion(text).filter((r) => kreise.LAENDER[r.l] !== NRW).map((region): Stelle => ({ region }))
  const vorn = (s: Stelle) => (stellenLand(s) === land ? 0 : 1)
  return [...orte, ...regionen].sort((a, b) => vorn(a) - vorn(b)).slice(0, 8)
}

// ---------- Preis vergleichen

export interface Vergleich {
  /** Preis des Angebots je m² */
  angebot: number
  wo: string
  /** „freistehende Häuser“, „gebrauchte Wohnungen mit Baujahr 1950 bis 1974“ */
  was: string
  jahr: number
  /** NRW: genauer Durchschnitt aus n Verkäufen. Sonst: Preisklasse, in der der Durchschnitt liegt. */
  durchschnitt?: number
  verkaeufe?: number
  spanne?: kreise.Spanne
  /** Abstand in Prozent zum Durchschnitt oder zur nächsten Grenze der Preisklasse, 0 = innerhalb */
  ab: number
  /** Preisklasse nach oben offen: Ob das Angebot teuer ist, lässt sich nicht ablesen */
  offen?: boolean
  hinweis?: string
  mehr: string
}

/** Untergrenzen der Baujahresklassen, Reihenfolge wie in nrw.BAUJAHRE */
const KLASSEN = [2010, 1995, 1975, 1950, 1920, 0]
const DIESES_JAHR = new Date().getFullYear()

export function vergleiche(s: Stelle, a: { art: Objekt; haus: Hausart; baujahr?: number; preis: number; flaeche: number }): Vergleich | null {
  const angebot = Math.round(a.preis / a.flaeche)
  if (a.art === 'haus' && a.haus === 'm') return null
  const prozent = (grenze: number) => Math.round((angebot / grenze - 1) * 100)
  const bj = a.baujahr

  if (s.ort) {
    const art: nrw.Art = a.art === 'wohnung' ? 'w' : (a.haus as nrw.Art)
    const { mehrere } = nrw.ARTEN.find((x) => x.id === art)!
    const basis = { angebot, jahr: nrw.JAHR, mehr: `/immobilienpreise-nrw#${kennung(s.ort.n)}` }
    const neu = bj && bj >= DIESES_JAHR - 1 ? nrw.neubau(s.ort.w, art) : null
    if (neu) return { ...basis, wo: s.ort.n, was: mehrere.replace('gebrauchte', '').trim() + ' im Neubau', durchschnitt: neu[1], verkaeufe: neu[0], ab: prozent(neu[1]) }
    const p = nrw.preisFuer(s.ort, art, bj ? KLASSEN.findIndex((ab) => bj >= ab) : -1)
    if (!p) return null
    return {
      ...basis, wo: p.gebiet, was: mehrere + (p.baujahr ? ` mit Baujahr ${p.baujahr}` : ''), durchschnitt: p.qm, verkaeufe: p.n, ab: prozent(p.qm),
      hinweis: [
        p.kreisweit && `Für ${s.ort.n} allein gibt es keinen Wert, verglichen ist mit dem ganzen Kreis.`,
        bj && !p.baujahr && 'Für dieses Baujahr gibt es keinen eigenen Wert, der Durchschnitt umfasst alle Baujahre.',
        bj && bj > 2018 && p.baujahr && 'Jünger ist keine Gruppe im Bericht. Neuere Gebäude kosten meist mehr.',
        p.n < 10 && 'Bei so wenigen Verkäufen kann ein einzelnes Objekt den Durchschnitt stark verschieben.',
      ].filter(Boolean).join(' ') || undefined,
    }
  }

  if (a.art === 'wohnung') return null
  const art: kreise.Art = a.haus === 'f' ? 'h' : 'r'
  const spanne = kreise.spanne(s.region[art], art)
  if (!spanne) return null
  return {
    angebot, wo: stellenName(s), was: kreise.ARTEN.find((x) => x.id === art)!.mehrere, jahr: kreise.JAHR, spanne,
    ab: spanne.bis && angebot > spanne.bis ? prozent(spanne.bis) : angebot < spanne.von ? prozent(spanne.von) : 0,
    offen: !spanne.bis && angebot >= spanne.von,
    hinweis: bj && bj > 2018 ? 'Der Wert gilt für gebrauchte Häuser aller Baujahre. Neuere Gebäude kosten meist mehr.' : undefined,
    mehr: `/hauspreise-landkreise#${kreise.kennungVon(s.region)}`,
  }
}

/** Dortmund: Der Wert fehlt in den Landesdaten, die Stadt nennt selbst einen */
export const ortshinweis = (s: Stelle, art: Objekt, haus: Hausart) => {
  const h = s.ort && nrw.HINWEISE[s.ort.i]
  return h && h.arten.includes(art === 'wohnung' ? 'w' : (haus as nrw.Art)) ? h : undefined
}
