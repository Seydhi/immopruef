// Kaufpreise in Nordrhein-Westfalen je Ort. Die Daten bereitet scripts/nrw-preise.mjs auf.
import roh from './nrw-preise.json'
import { kennung, sucheName } from './orte'

/** f freistehendes Haus, d Doppelhaushälfte oder Reihenendhaus, r Reihenmittelhaus, w Eigentumswohnung */
export type Art = 'f' | 'd' | 'r' | 'w'
/** Verkäufe, Preis je m² Wohnfläche */
type Kurz = [n: number, qm: number]
interface Wert {
  0: [n: number, qm: number, flaeche: number, tausend: number] | 0
  1: (Kurz | 0)[] | 0
  2: Kurz | 0
}
type Werte = Partial<Record<Art, Wert>>
/** s kreisfreie Stadt · u Gebiet des Kreis-Gutachterausschusses · e Städte mit eigenem Ausschuss · w ganzer Kreis */
export interface Kreis { n: string; s?: 1; u?: Werte; e?: string[]; w: Werte }
/** e eigener Gutachterausschuss, der Kreiswert gilt dort also nicht */
export interface Ort { i: string; n: string; k: number; e?: 1; w: Werte }

const DATEN = roh as unknown as { jahr: number; land: Werte; kreise: Kreis[]; orte: Ort[] }
export const { jahr: JAHR, land: LAND, kreise: KREISE, orte: ORTE } = DATEN

export const ARTEN: { id: Art; name: string; einzeln: string; mehrere: string }[] = [
  { id: 'f', name: 'Freistehendes Haus', einzeln: 'ein freistehendes Haus', mehrere: 'freistehende Häuser' },
  { id: 'd', name: 'Doppelhaushälfte, Reihenendhaus', einzeln: 'eine Doppelhaushälfte oder ein Reihenendhaus', mehrere: 'Doppelhaushälften und Reihenendhäuser' },
  { id: 'r', name: 'Reihenmittelhaus', einzeln: 'ein Reihenmittelhaus', mehrere: 'Reihenmittelhäuser' },
  { id: 'w', name: 'Eigentumswohnung', einzeln: 'eine gebrauchte Wohnung', mehrere: 'gebrauchte Wohnungen' },
]
export const BAUJAHRE = ['2010 bis 2018', '1995 bis 2009', '1975 bis 1994', '1950 bis 1974', '1920 bis 1949', 'bis 1919']

interface Hinweis { arten: Art[]; text: string; url?: string }
const SECHS_STAEDTE: Hinweis = {
  arten: ['f', 'd', 'r'],
  text: 'Die Zahl der Verkäufe gilt hier für sechs Städte zusammen: Castrop-Rauxel, Datteln, Haltern am See, Herten, Oer-Erkenschwick und Waltrop. Den Preis hat der Gutachterausschuss für jede Stadt einzeln umgerechnet.',
}
/** Besonderheiten einzelner Orte, Schlüssel = amtlicher Gemeindeschlüssel */
export const HINWEISE: Record<string, Hinweis> = {
  '05913000': {
    arten: ['w'],
    text: 'Für Wohnungen in Dortmund enthält die Landesdatei einen offensichtlichen Eingabefehler, deshalb fehlt der Wert. Die Stadt selbst nennt für Weiterverkäufe im ersten Halbjahr 2026 einen mittleren Preis von 2.245 €/m².',
    url: 'https://www.dortmund.de/newsroom/presse-mitteilungen/dortmunder-grundstuecksmarkt-erzielt-im-ersten-halbjahr-2026-mehr-umsatz.html',
  },
  ...Object.fromEntries(['05562004', '05562008', '05562016', '05562020', '05562028', '05562036'].map((ags) => [ags, SECHS_STAEDTE])),
}

export const gesamt = (w: Werte | undefined, art: Art) => w?.[art]?.[0] || null
export const neubau = (w: Werte | undefined, art: Art) => w?.[art]?.[2] || null
/** Preis je m² in jeder Baujahresklasse, Reihenfolge wie BAUJAHRE */
export const baujahre = (w: Werte, art: Art) => (w[art]?.[1] || []).map((k) => (k ? k[1] : 0))
const baujahr = (w: Werte | undefined, art: Art, klasse: number) => (w?.[art]?.[1] || [])[klasse] || null

export interface Preis { n: number; qm: number; flaeche?: number; preis?: number; gebiet: string; kreisweit: boolean; baujahr?: string }

/**
 * Preis für einen Ort. Ohne eigenen Wert gilt der Kreis, aber nur, wenn dessen Ausschuss für den
 * Ort zuständig ist. Mit Baujahr zuerst die passende Klasse, sonst alle Baujahre zusammen.
 */
export function preisFuer(ort: Ort, art: Art, klasse = -1): Preis | null {
  const kreis = KREISE[ort.k]
  const gebiete: [Werte | undefined, string, boolean][] = [[ort.w, ort.n, false]]
  if (!ort.e && !kreis.s) gebiete.push([kreis.u, kreis.n, true])
  for (const [w, gebiet, kreisweit] of klasse < 0 ? [] : gebiete) {
    const k = baujahr(w, art, klasse)
    if (k) return { n: k[0], qm: k[1], gebiet, kreisweit, baujahr: BAUJAHRE[klasse] }
  }
  for (const [w, gebiet, kreisweit] of gebiete) {
    const g = gesamt(w, art)
    if (g) return { n: g[0], qm: g[1], flaeche: g[2] || undefined, preis: g[3] * 1000 || undefined, gebiet, kreisweit }
  }
  return null
}

/** Untergrenzen der Kartenstufen in €/m²; die erste Stufe liegt darunter */
export const STUFEN = [1500, 2000, 2500, 3000, 3500, 4000]
export const stufe = (qm: number) => STUFEN.filter((s) => qm >= s).length

/** Ort aus der Adresse, zum Beispiel /immobilienpreise-nrw#ratingen */
export const ortMitKennung = (k: string) => {
  const i = k ? ORTE.findIndex((o) => kennung(o.n) === k.toLowerCase()) : -1
  return i < 0 ? null : i
}

/** Bei gleichem Rang steht der Ort mit mehr Verkäufen vorn */
export const verkaeufe = (o: Ort) => (gesamt(o.w, 'f')?.[0] ?? 0) + (gesamt(o.w, 'w')?.[0] ?? 0)
export const sucheOrt = (text: string) => sucheName(text, ORTE, (o) => o.n, verkaeufe)

/** Orte mit genug Verkäufen, nach Hauspreis sortiert, teuerste zuerst */
export const RANGLISTE = ORTE.filter((o) => (gesamt(o.w, 'f')?.[0] ?? 0) >= 15)
  .sort((a, b) => gesamt(b.w, 'f')![1] - gesamt(a.w, 'f')![1])
