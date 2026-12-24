// Alle Gemeinden mit Postleitzahlen und dem Gebiet, dessen Kaufpreise für sie gelten. Die Daten bereitet scripts/gemeinden.mjs auf.
import roh from './gemeinden.json'
import stadtteile from './stadtteile.json'
import * as kreise from './landkreise'
import * as nrw from './nrw'
import { INSELN, namensform, zerlegt } from './orte'

/** Gebiet in den Preisdaten: in NRW eine Gemeinde, sonst eine Stadt oder ein Landkreis. Liegt der Ort auf einer Insel, steht sie dabei. */
export type Stelle = ({ ort: nrw.Ort; region?: undefined; insel?: undefined } | { region: kreise.Region; ort?: undefined; insel?: string }) & { gemeinde?: string }

export interface Gemeinde {
  n: string
  /** Zum Vergleichen der ganze Name und der Name ohne Zusatz: „frankfurt-am-main“, „frankfurt“ */
  k: string[]
  stamm: string
  zusatz: string
  stelle: Stelle
  /** Eine Stadt, für die es eigene Preise gibt */
  stadt: boolean
  /** Jeweils erste und letzte Nummer, leer bei Stadtteilen */
  plz: [number, number][]
}

const eintrag = (n: string, stelle: Stelle): Gemeinde => {
  const [stamm, zusatz] = zerlegt(n)
  return { n, k: [namensform(n)], stamm: namensform(stamm), zusatz, stelle, stadt: false, plz: [] }
}

const ZIELE = new Map<string, Stelle>([
  ...nrw.ORTE.map((ort) => [ort.i, { ort }] as [string, Stelle]),
  ...kreise.REGIONEN.map((region) => [kreise.voll(region), { region }] as [string, Stelle]),
])

/** Alle Orte einer Insel teilen sich eine Stelle: „Nieblum“ und „Wyk auf Föhr“ → Föhr */
const INSELSTELLEN = new Map<string, Stelle>()
const INSEL_PLZ = Object.entries(INSELN).map(([plz, name]) => [Number(plz), name] as const)
function aufInsel(stelle: Stelle, von: number, bis: number): Stelle {
  const insel = INSEL_PLZ.find(([plz]) => von <= plz && bis >= plz)?.[1]
  if (!insel || !stelle.region) return stelle
  if (!INSELSTELLEN.has(insel)) INSELSTELLEN.set(insel, { region: stelle.region, insel })
  return INSELSTELLEN.get(insel)!
}

/** „38518Gifhorn|6Sassenburg“: Vor jedem Namen steht der Abstand zur vorigen Nummer, „10115-4084“ ist ein Bereich */
function lies([ziel, text]: [string, string]): Gemeinde[] {
  const stelle = ZIELE.get(ziel)!, aus = new Map<string, Gemeinde>()
  // In den Preisdaten heißt „Frankenthal“ „Frankenthal (Pfalz)“
  const eigene = stelle.region?.t === 'Stadt' ? stelle.region.n : undefined
  let von = 0
  for (const teil of text.split('|')) {
    const [, weiter, laenge, namen] = teil.match(/^(\d+)(?:-(\d+))?(.*)$/)!
    von += Number(weiter)
    for (const n of stelle.ort ? [stelle.ort.n] : namen.split(',')) {
      if (!aus.has(n)) {
        const g = eintrag(n, aufInsel(stelle, von, von + Number(laenge ?? 0)))
        g.stadt = stelle.ort ? !!nrw.KREISE[stelle.ort.k].s : !!eigene && namensform(zerlegt(eigene)[0]) === g.stamm
        if (g.stadt && eigene) g.k.push(namensform(eigene))
        aus.set(n, g)
      }
      aus.get(n)!.plz.push([von, von + Number(laenge ?? 0)])
    }
  }
  return [...aus.values()]
}
/**
 * Dazu Stadtteile großer Städte, die so heißen wie anderswo eine Gemeinde. Ohne sie wäre „Haus in Eppendorf“
 * immer das Dorf in Sachsen und nie der Stadtteil von Hamburg.
 */
export const GEMEINDEN = [
  ...Object.entries(roh as Record<string, string>).flatMap(lies),
  ...Object.entries(stadtteile as Record<string, string>).flatMap(([ziel, namen]) => namen.split(',').map((n) => eintrag(n, ZIELE.get(ziel)!))),
]

/** Auch mit dem Anfang einer Postleitzahl: „3851“ */
export function mitPlz(anfang: string): Gemeinde[] {
  const erste = Number(anfang.padEnd(5, '0')), letzte = Number(anfang.padEnd(5, '9'))
  return GEMEINDEN.filter((g) => g.plz.some(([von, bis]) => von <= letzte && bis >= erste))
}
/** Stadt mit eigenem Wert, in NRW kreisfrei */
