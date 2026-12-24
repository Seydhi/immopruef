// Gemeinsames für die Preiskarten: Farben, Namenssuche und Kennungen für die Adresszeile.

/** Sieben Stufen, je dunkler, desto teurer. Mit dem Farbprüfer auf Unterscheidbarkeit getestet (weißer Grund). */
export const FARBEN = ['#92beaa', '#76a791', '#5a9078', '#417861', '#2e604c', '#204938', '#153025']

export const zahl = (n: number) => n.toLocaleString('de-DE')
export const jeQm = (n: number) => `${zahl(n)}\u00a0€/m²`
/** Inseln ohne Brücke, nach Postleitzahl. Im amtlichen Bericht steckt fast jede mit Festland in einem Wert. */
export const INSELN: Record<number, string> = {
  18565: 'Hiddensee', 25849: 'Pellworm', 25859: 'Hooge', 25863: 'Langeneß', 25869: 'Gröde', 25938: 'Föhr', 25946: 'Amrum',
  25980: 'Sylt', 25992: 'Sylt', 25996: 'Sylt', 25997: 'Sylt', 25998: 'Sylt', 26465: 'Langeoog', 26474: 'Spiekeroog',
  26486: 'Wangerooge', 26548: 'Norderney', 26571: 'Juist', 26579: 'Baltrum', 26757: 'Borkum', 27498: 'Helgoland',
}
const AUF = new Set(Object.values(INSELN))
/** „in Neuss“, „auf Sylt“, „im Landkreis Gifhorn“, „im Märkischen Kreis“, „in der Region Hannover“ */
export const inOrt = (wo: string) =>
  AUF.has(wo) ? `auf ${wo}` : /^(?:Städter|R)egion /.test(wo) ? `in der ${wo}` : /kreis\b|^Regionalverband /i.test(wo) ? `im ${wo.replace(/er Kreis\b/, 'en Kreis')}` : `in ${wo}`

const glatt = (s: string) => s.toLowerCase().replace(/ß/g, 'ss')
const ascii = (s: string) => glatt(s).replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue')
const GEMERKT = new Map<string, string[]>()
/** „Köln“, „koeln“ und „koln“ finden dieselbe Stadt, „St. Augustin“ findet Sankt Augustin */
function formen(s: string): string[] {
  let f = GEMERKT.get(s)
  if (!f) {
    const worte = [ascii(s), glatt(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '')].map((x) => x.replace(/[^a-z0-9]+/g, ' ').trim())
    GEMERKT.set(s, f = [...new Set(worte.flatMap((x) => [x, x.replace(/\bst (?=.)/g, 'sankt ')]))])
  }
  return f
}
export const kennung = (name: string) => ascii(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
/** Zum Vergleichen: „St. Wendel“ und „Sankt Wendel“ sind derselbe Ort */
export const namensform = (name: string) => kennung(name).replace(/\bst-/g, 'sankt-')
/** „Frankfurt am Main“ → „Frankfurt“ und „am Main“ */
export const zerlegt = (n: string): [string, string] => {
  const i = n.search(/ ?[(/]| (?:am|an|im|in|a\.|b\.|bei|ob|vorm?) /)
  return i < 0 ? [n, ''] : [n.slice(0, i), n.slice(i)]
}

/** Beste Treffer zuerst: gleicher Name, dann gleicher Anfang, dann Wortanfang mitten im Namen */
export function sucheName<T>(text: string, liste: T[], name: (t: T) => string, gewicht: (t: T) => number, hoechstens = 8): T[] {
  const q = formen(text)
  if (!q[0]) return []
  const rang = (t: T) => {
    const f = formen(name(t))
    if (f.some((x) => q.includes(x))) return 0
    if (f.some((x) => q.some((y) => x.startsWith(y)))) return 1
    return f.some((x) => q.some((y) => x.includes(` ${y}`))) ? 2 : 9
  }
  return liste.map((t) => ({ t, r: rang(t) })).filter((x) => x.r < 9)
    .sort((a, b) => a.r - b.r || gewicht(b.t) - gewicht(a.t) || name(a.t).localeCompare(name(b.t), 'de')).slice(0, hoechstens).map((x) => x.t)
}
