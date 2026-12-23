// Text aus einem PDF: Die Zeilen enden mitten im Satz, lange Wörter sind getrennt. Hier kommt zusammen, was sicher
// zusammengehört. Überschriften, Beschriftungen und Aufzählungen bleiben eigene Zeilen. Prüfungen: tests/umbruch.test.mjs

/** Nach diesen Wörtern geht ein Satz immer weiter */
const FUELLWOERTER = 'der die das den dem des ein eine einer eines einem einen kein keine keiner keinem keinen und oder sowie bzw mit von vom im in ins am an auf aus bei beim zu zum zur für nach seit bis um über unter vor hinter neben zwischen durch gegen ohne wegen trotz ist sind war waren wird wurde wurden hat haben hatte erhielt bekam als wie auch nur noch sehr so sich es sie wir ihr ihre ihren ihrem ihrer unser unsere unserem unseren dieser diese dieses diesem diesen dass wenn weil da aber etwa rund ca knapp ungefähr beträgt betragen liegt liegen steht stehen umfasst misst kostet weder nicht bereits schon inklusive neue neuer neues neuen neuem'.split(' ').join('|')
const NACH_FUELLWORT = new RegExp(String.raw`,$|(?<![\wäöüß])(?:${FUELLWOERTER})$`, 'i')
/** „in ruhiger“ und „eine frisch gestrichene“, aber nicht „in Neuenkirchen“, „und Garten“, „für alle“ und „nach hinten“ */
const NACH_EIGENSCHAFT = /(?<![\wäöüß])(?:[Dd](?:er|ie|as|en|em|es)|(?:[Kk]e|[Ee])ine[mnrs]?|[Mm]it|[Vv]o[nm]|[Ii][mn]|[Aa][mn]|[Aa]u[fs]|[Bb]eim?|[Zz]u[mr]|[Ff]ür|[Nn]ach|[Ss]eit|[Üü]ber|[Uu]nter|[Dd]urch|[Oo]hne|und|oder|sehr|leicht|rund|\d) (?:[a-zäöüß-]+ )?(?!(?:alle[mnrs]?|beide[mnrs]?|hinten|vorne|außen|innen|oben|unten|heute)$)[a-zäöüß-]+e[mnrs]?$/
/** „in einem Haus mit 14“ und „aus dem Jahr“ */
const NACH_ZAHL = /(?<![\wäöüß])(?:(?:mit|von|für|in|auf|aus|um|über|rund|etwa|genau|nur|knapp|fast|und) (?:ca\. )?\d{1,3}(?:\.\d{3})*(?:,\d+)?|(?:im|vom|dem|den|seit) jahre?n?)$/i
/** Ein Punkt mitten in der Zeile, dahinter fängt ein Satz an und hört nicht auf. Abkürzungen beenden keinen Satz. */
const ANGEFANGEN = /(?:(?<!in[kc]l|zzgl|exkl|evtl|schl|onatl|nfl|zfl|rdst)(?<=[A-Za-zÄÖÜäöüß]{4})|[)€%]|\d{3})[.!?] [A-ZÄÖÜ].*[^.!?:;)]$/
const KUERZEL = /(?<![\wäöüß])(?:bzw|inkl|zzgl|rd|nr|bj|wohnfl|wfl|gr(?:un)?dst|gst|mtl|max|mind)\.$/i
/** So fängt keine neue Angabe an: „… muss umfassend modernisiert / werden“ */
const WEITER_VORN = /^(?:und|oder|sowie|bzw|werden|wird|wurden?|worden|sind|ist|sein|hat|haben|waren?|kann|können|muss|müssen)(?![a-zäöüß])/
const EINHEIT_VORN = /^(?:€|EUR|Euro|m²|qm|m2|%)(?![\wäöüß/]| ?\d)/
/** „ca. 140 m²“ unter einer Überschrift ist eine eigene Angabe */
const NEUE_ANGABE = /^(?:ca|rd|ab|bis|von|zzgl|inkl|mtl)(?![a-zäöüß])\.? ?[\d(]/
/** Klein geschriebene Wörter. Überschriften und Beschriftungen haben kaum welche. */
const woerter = (zeile: string) => zeile.match(/(?<![\wäöüß-])(?!(?:ca|inkl|zzgl|mtl|qm)(?![\wäöüß]))[a-zäöüß]{2,}(?![\wäöüß-])/g)?.length ?? 0

const MONAT = '(?:Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember)'
/** „zum 31. / Dezember 2025“ und „31. Dezember / 2025“ */
const IM_DATUM = new RegExp(String.raw`(?<!\d)\d{1,2}\.\n${MONAT}(?![a-zäöüß])|(?<!\d)\d{1,2}\. ${MONAT}\n(?:19|20)\d\d(?!\d)`)

/** Die Zeile davor ist voll. Geht ihr Satz in der nächsten weiter? */
function gehtWeiter(vor: string, z: string): boolean {
  const n = woerter(vor), lang = vor.length >= 35, zahl = /^\d/.test(z)
  if (zahl && KUERZEL.test(vor)) return true
  if (lang && /^[a-zäöüß]/.test(z) && !/[.!?:;]$/.test(vor) && !NEUE_ANGABE.test(z) && (n || ANGEFANGEN.test(vor))) return true
  // „Dachgeschosswohnung mit“ kann auch eine abgeschnittene Überschrift sein
  if (n && (n > 1 || woerter(z)) && (NACH_FUELLWORT.test(vor) || /\([^)]*$/.test(vor))) return true
  return n > 1 && (WEITER_VORN.test(z) || (zahl && /[€:]$|(?<![a-zäöüß])ca\.$/.test(vor)) || NACH_ZAHL.test(vor) || (lang && (z[0] === '(' || NACH_EIGENSCHAFT.test(vor) || ANGEFANGEN.test(vor))))
}

export function ohneUmbrueche(text: string): string {
  const zeilen = text.split('\n').map((z) => z.trim())
  let aus = zeilen[0]
  for (let i = 1; i < zeilen.length; i++) {
    const vor = zeilen[i - 1], z = zeilen[i]
    if (/[a-zäöüß]-$/.test(vor) && /^[a-zäöüß]/i.test(z) && !/^(?:und|oder|bzw|sowie)(?![a-zäöüß])/.test(z)) {
      // „Denkmal- / schutz“ wird ein Wort, „Gas- / Zentralheizung“ behält den Strich
      aus = (/^[a-zäöüß]/.test(z) ? aus.slice(0, -1) : aus) + z
      continue
    }
    // In eine volle Zeile hätte das nächste Wort nicht mehr gepasst
    const breite = Math.max(...zeilen.slice(Math.max(0, i - 3), i + 3).map((x) => x.length))
    const voll = !!z && breite <= 140 && vor.length >= 22 && vor.length + 1 + z.split(' ', 1)[0].length > breite * 0.8
    aus += ((/\d$/.test(vor) && EINHEIT_VORN.test(z)) || IM_DATUM.test(`${vor.slice(-16)}\n${z.slice(0, 12)}`) || (voll && gehtWeiter(vor, z)) ? ' ' : '\n') + z
  }
  return aus
}
