// Postleitzahl → Bundesland. Eindeutig sind nur Leitregionen, die ganz in einem Land liegen.
// Dieselbe Tabelle steht in supabase/functions/analyze/index.ts, dort sind die Ausnahmen begründet.
const KURZ: Record<string, string> = {
  BW: 'Baden-Württemberg', BY: 'Bayern', BE: 'Berlin', BB: 'Brandenburg', HB: 'Bremen', HH: 'Hamburg', HE: 'Hessen', MV: 'Mecklenburg-Vorpommern',
  NI: 'Niedersachsen', NW: 'Nordrhein-Westfalen', RP: 'Rheinland-Pfalz', SL: 'Saarland', SN: 'Sachsen', ST: 'Sachsen-Anhalt', SH: 'Schleswig-Holstein', TH: 'Thüringen',
}
export const LAENDER = Object.values(KURZ)
export const STADTSTAATEN = ['Berlin', 'Bremen', 'Hamburg']

const EINDEUTIG: Record<string, string> = {
  SN: '02 08 09', BB: '03 15 16', BE: '10 11 12 13', ST: '39', TH: '98 99', MV: '18', HH: '20', SH: '24 25', NI: '26 27 30 31',
  NW: '32 33 40 41 42 44 45 46 47 50 51 52 58 59', HE: '35 60 61 64', RP: '54 56 67', BW: '70 71 72 73 75 77 78 79', BY: '80 81 82 83 84 85 86 87 90 91 92 93 94 95',
}
/** Hier entscheidet erst der Ortsname. Die Liste sagt nur, welche Länder überhaupt möglich sind. */
const GEMISCHT: Record<string, string> = {
  '01': 'SN BB', '04': 'SN TH BB ST', '06': 'ST TH SN', '07': 'TH SN ST', 14: 'BE BB ST', 17: 'MV BB', 19: 'MV BB NI', 21: 'HH NI SH', 22: 'HH SH', 23: 'SH MV',
  28: 'HB NI', 29: 'NI ST', 34: 'HE NI NW', 36: 'HE TH', 37: 'NI TH HE NW', 38: 'NI ST', 48: 'NW NI', 49: 'NI NW', 53: 'NW RP', 55: 'RP HE', 57: 'NW RP',
  63: 'HE BY', 65: 'HE RP', 66: 'SL RP', 68: 'BW HE', 69: 'BW HE', 74: 'BW BY', 76: 'BW RP', 88: 'BW BY', 89: 'BW BY', 96: 'BY TH', 97: 'BY BW',
}
const REGION = new Map([
  ...Object.entries(EINDEUTIG).flatMap(([land, liste]) => liste.split(' ').map((r) => [r, [KURZ[land]]] as [string, string[]])),
  ...Object.entries(GEMISCHT).map(([r, liste]) => [r, liste.split(' ').map((l) => KURZ[l])] as [string, string[]]),
])
/** Orte, die nicht zum Land ihrer Leitregion gehören, und Namen, die es nebenan noch einmal gibt (Halle, Neuenkirchen) */
const AUSNAHMEN: Record<string, string> = { 27498: 'SH', 12529: 'BB', 51598: 'RP', 59969: 'NW HE', 37620: 'NI', 49843: 'NI', 49586: 'NI', 49434: 'NI' }

/** Alle Länder, in denen diese Postleitzahl liegen kann */
export function plzLaender(plz: string): string[] {
  const n = Number(plz)
  if ((n >= 28195 && n <= 28779) || (n >= 27568 && n <= 27580)) return [KURZ.HB]
  return AUSNAHMEN[plz]?.split(' ').map((l) => KURZ[l]) ?? REGION.get(plz.slice(0, 2)) ?? []
}
export function plzLand(plz: string): string | undefined {
  const l = plzLaender(plz)
  return l.length === 1 ? l[0] : undefined
}
