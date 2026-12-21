// Daten je Bundesland: Grunderwerbsteuer (Satz, Verlauf, Stichtag), Nachbarländer und Nebenkostenquote.
// Die geltenden Sätze stehen nur in kaufnebenkosten.ts.
import { GREST, NOTAR_SATZ, GRUNDBUCH_SATZ, MAKLER_DEFAULT } from './kaufnebenkosten'

export interface Regio {
  land: string
  slug: string
  satz: number
  /** Seit wann der heutige Satz gilt, null = nie geändert */
  seit: string | null
  /** Alle Änderungen seit 2007: [Jahr, neuer Satz]. Davor galten überall 3,5 %. */
  verlauf: [number, number][]
  nachbarn: string[]
}

const DATEN: Record<string, Pick<Regio, 'slug' | 'seit' | 'verlauf' | 'nachbarn'>> = {
  'Baden-Württemberg': { slug: 'baden-wuerttemberg', seit: '2011-11-05', verlauf: [[2011, 5]], nachbarn: ['Bayern', 'Hessen', 'Rheinland-Pfalz'] },
  'Bayern': { slug: 'bayern', seit: null, verlauf: [], nachbarn: ['Baden-Württemberg', 'Hessen', 'Thüringen', 'Sachsen'] },
  'Berlin': { slug: 'berlin', seit: '2014-01-01', verlauf: [[2007, 4.5], [2012, 5], [2014, 6]], nachbarn: ['Brandenburg'] },
  'Brandenburg': { slug: 'brandenburg', seit: '2015-07-01', verlauf: [[2011, 5], [2015, 6.5]], nachbarn: ['Berlin', 'Mecklenburg-Vorpommern', 'Niedersachsen', 'Sachsen', 'Sachsen-Anhalt'] },
  'Bremen': { slug: 'bremen', seit: '2025-07-01', verlauf: [[2011, 4.5], [2014, 5], [2025, 5.5]], nachbarn: ['Niedersachsen'] },
  'Hamburg': { slug: 'hamburg', seit: '2023-01-01', verlauf: [[2009, 4.5], [2023, 5.5]], nachbarn: ['Niedersachsen', 'Schleswig-Holstein'] },
  'Hessen': { slug: 'hessen', seit: '2014-08-01', verlauf: [[2013, 5], [2014, 6]], nachbarn: ['Baden-Württemberg', 'Bayern', 'Niedersachsen', 'Nordrhein-Westfalen', 'Rheinland-Pfalz', 'Thüringen'] },
  'Mecklenburg-Vorpommern': { slug: 'mecklenburg-vorpommern', seit: '2019-07-01', verlauf: [[2012, 5], [2019, 6]], nachbarn: ['Brandenburg', 'Niedersachsen', 'Schleswig-Holstein'] },
  'Niedersachsen': { slug: 'niedersachsen', seit: '2014-01-01', verlauf: [[2011, 4.5], [2014, 5]], nachbarn: ['Brandenburg', 'Bremen', 'Hamburg', 'Hessen', 'Mecklenburg-Vorpommern', 'Nordrhein-Westfalen', 'Sachsen-Anhalt', 'Schleswig-Holstein', 'Thüringen'] },
  'Nordrhein-Westfalen': { slug: 'nordrhein-westfalen', seit: '2015-01-01', verlauf: [[2011, 5], [2015, 6.5]], nachbarn: ['Hessen', 'Niedersachsen', 'Rheinland-Pfalz'] },
  'Rheinland-Pfalz': { slug: 'rheinland-pfalz', seit: '2012-03-01', verlauf: [[2012, 5]], nachbarn: ['Baden-Württemberg', 'Hessen', 'Nordrhein-Westfalen', 'Saarland'] },
  'Saarland': { slug: 'saarland', seit: '2015-01-01', verlauf: [[2011, 4], [2012, 4.5], [2013, 5.5], [2015, 6.5]], nachbarn: ['Rheinland-Pfalz'] },
  'Sachsen': { slug: 'sachsen', seit: '2023-01-01', verlauf: [[2023, 5.5]], nachbarn: ['Bayern', 'Brandenburg', 'Sachsen-Anhalt', 'Thüringen'] },
  'Sachsen-Anhalt': { slug: 'sachsen-anhalt', seit: '2012-03-01', verlauf: [[2010, 4.5], [2012, 5]], nachbarn: ['Brandenburg', 'Niedersachsen', 'Sachsen', 'Thüringen'] },
  'Schleswig-Holstein': { slug: 'schleswig-holstein', seit: '2014-01-01', verlauf: [[2012, 5], [2014, 6.5]], nachbarn: ['Hamburg', 'Mecklenburg-Vorpommern', 'Niedersachsen'] },
  'Thüringen': { slug: 'thueringen', seit: '2024-01-01', verlauf: [[2011, 5], [2017, 6.5], [2024, 5]], nachbarn: ['Bayern', 'Hessen', 'Niedersachsen', 'Sachsen', 'Sachsen-Anhalt'] },
}

export const REGIO: Regio[] = GREST.map((g) => ({ ...g, ...DATEN[g.land] }))

/** Kaufnebenkosten in Prozent des Kaufpreises */
export function nkQuote(satz: number, mitMakler: boolean): number {
  return satz + NOTAR_SATZ + GRUNDBUCH_SATZ + (mitMakler ? MAKLER_DEFAULT : 0)
}

export const GUENSTIGSTER = REGIO.reduce((a, b) => (b.satz < a.satz ? b : a))
export const TEUERSTER = REGIO.reduce((a, b) => (b.satz > a.satz ? b : a))

export { NOTAR_SATZ, GRUNDBUCH_SATZ, MAKLER_DEFAULT }
