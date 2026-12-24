// Hauspreise je Landkreis als Preisklassen. Die Daten bereitet scripts/landkreise.mjs auf.
import roh from './landkreise.json'
import { jeQm, kennung, sucheName, zahl } from './orte'

/** h freistehendes Haus, r Reihenhaus oder Doppelhaushälfte */
export type Art = 'h' | 'r'
/** t Stadt, Landkreis … · teil Teilgebiet · l Bundesland · h/r niedrigste und höchste Preisklasse, -1 = kein Wert · f Flächen auf der Karte */
export interface Region { n: string; t?: string; teil?: string; l: number; h: [number, number]; r: [number, number]; f: number[] }

const DATEN = roh as unknown as {
  jahr: number; grenzen: Record<Art, number[]>; laender: string[]; regionen: Region[]
  /** je Kartenfläche: Region, Preisklasse freistehende Häuser, Preisklasse Reihenhäuser */
  flaechen: [number, number, number][]
}
export const { jahr: JAHR, laender: LAENDER, regionen: REGIONEN, flaechen: FLAECHEN } = DATEN

export const ARTEN: { id: Art; name: string; mehrere: string }[] = [
  { id: 'h', name: 'Freistehendes Haus', mehrere: 'freistehende Häuser' },
  { id: 'r', name: 'Reihenhaus, Doppelhaushälfte', mehrere: 'Reihenhäuser und Doppelhaushälften' },
]
export const stufen = (art: Art) => FLAECHEN.map((f) => f[art === 'h' ? 1 : 2])

/** Preisspanne in €/m². Ohne `bis` ist die oberste Klasse nach oben offen. */
export interface Spanne { von: number; bis?: number; text: string }
export function spanne([a, b]: [number, number], art: Art): Spanne | null {
  if (a < 0) return null
  const g = DATEN.grenzen[art], von = g[a], bis = g[b + 1], oben = g[g.length - 1]
  if (!bis) return { von, text: von === oben ? `über\u00a0${jeQm(oben)}` : `${zahl(von)} bis über\u00a0${jeQm(oben)}` }
  return { von, bis, text: von ? `${zahl(von)} bis ${jeQm(bis)}` : `unter\u00a0${jeQm(bis)}` }
}
export const legende = (art: Art) => {
  const g = DATEN.grenzen[art]
  return g.map((von, i) => (!i ? `unter ${zahl(g[1])}` : i === g.length - 1 ? `über ${zahl(von)}` : `${zahl(von)} bis ${zahl(g[i + 1])}`))
}

/** „Landkreis Gifhorn“, „Würzburg“, „Landkreis Barnim, Umland Berlin“ */
export const voll = (r: Region) => [r.t && r.t !== 'Stadt' ? `${r.t} ${r.n}` : r.n, r.teil].filter(Boolean).join(', ')
export const kennungVon = (r: Region) => kennung(voll(r))
export const regionMitKennung = (k: string) => {
  const i = k ? REGIONEN.findIndex((r) => kennungVon(r) === k.toLowerCase()) : -1
  return i < 0 ? null : i
}

/** Gebiete, in deren Wert teure Inseln und günstigeres Festland zusammenstecken */
export const INSELN_IM_WERT: Record<string, string> = {
  'Landkreis Aurich, Küste': 'Norderney, Juist und Baltrum',
  'Landkreis Friesland, Küste': 'Wangerooge',
  'Landkreis Wittmund, Küste': 'Langeoog und Spiekeroog',
  'Kreis Nordfriesland, Tourismuslagen': 'Sylt, Föhr und Amrum',
}
export const inselhinweis = (r: Region) => {
  const inseln = INSELN_IM_WERT[voll(r)]
  return inseln && `Im Wert stecken auch Häuser auf ${inseln}. Dort ist es viel teurer.`
}

/** Gefunden wird auch das Teilgebiet („Umland Berlin“), aber nicht, was ausdrücklich fehlt („ohne Stadt Fulda“) */
export const suchname = (r: Region) => (r.teil && !/^ohne|ohne /.test(r.teil) ? `${r.n} ${r.teil}` : r.n)
/** „LK Gifhorn“, „Kreis Gifhorn“ → „Gifhorn“ */
export const ohneKreiswort = (text: string) => text.trim().replace(/^(?:(?:land)?kreis|lkr?\.?|region) +(?=\S)/i, '')
export function sucheRegion(text: string): Region[] {
  const name = ohneKreiswort(text), kreis = name !== text.trim()
  return sucheName(name, REGIONEN, suchname, (r) => ((r.t === 'Stadt') === kreis ? 0 : 1))
}
