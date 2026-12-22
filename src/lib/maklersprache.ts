// Übersetzt Floskeln aus Immobilienangeboten in Klartext. Alle 50 Begriffe erklärt das Glossar
// /blog/maklersprache-glossar. Läuft nur auf dem Gerät des Besuchers. Prüfungen: npm test

export interface Floskel {
  /** So steht es im Angebot */
  zitat: string
  klartext: string
  /** Im Exposé-Check steht das schon unter „Das fällt im Text auf“ */
  warnzeichen?: true
}

const ANFANG = String.raw`(?<![\wäöüß-])`
/** Adjektiv in jeder Form, groß oder klein. Folgt direkt ein Hauptwort, gehört es zum Zitat. */
const adjektiv = (...staemme: string[]) => new RegExp(
  `${ANFANG}(?:${staemme.map((s) => `[${s[0].toUpperCase()}${s[0]}]${s.slice(1)}`).join('|')})(?:e[nrsm]?)?(?![\\wäöüß])(?: [A-ZÄÖÜ][\\wäöüß-]+)?`,
)

/** Das Wichtigste zuerst: was Geld kostet, dann Preis und Lage, zuletzt Größe und Stimmung */
const FLOSKELN: [RegExp, string, true?][] = [
  [/(?:sanierungs(?:bedürftig|bedarf|stau))[a-z]*/i, 'Hier geht es an die Substanz. Lassen Sie die Kosten vor dem Kauf schätzen.', true],
  [/(?:modernisierungs(?:bedürftig|bedarf|stau))[a-z]*/i, 'Die Technik ist veraltet, zum Beispiel Heizung, Fenster oder Leitungen. Das wird schnell teuer.', true],
  [/(?:renovierungs(?:bedürftig|bedarf|stau))[a-z]*/i, 'Böden, Wände und Farbe sind fällig. Fragen Sie, ob es dabei bleibt.', true],
  [/(?:(?:ideal|perfekt|geeignet) )?für (?:[\wäöüß-]+(?:,| und| oder) ){0,3}(?:heim|hobby)?handwerker|handwerker(?:haus|objekt)|(?:für )?bastler[a-z]*/i, 'Viel Eigenleistung nötig, oft nicht sofort bewohnbar.', true],
  [/(?:(?:viel|gro(?:ß|ss)es|hohes|enormes|reichlich|mit) )?(?<![\wäöüß-])poten[tz]ial(?![\wäöüß])(?: für [\wäöüß]+(?: eigenen?)? [\wäöüß]+)?|raum für eigene ideen|nach eigenen vorstellungen/i, 'Heißt oft: Hier ist viel zu tun. Die Kosten dafür tragen Sie.'],
  [new RegExp(`${ANFANG}liebhaber(?:objekt|stück)[a-z]*`, 'i'), 'Schwer mit anderen Häusern zu vergleichen. Auch die Bank tut sich mit der Bewertung schwer.'],
  [/charme (?:der|vergangener|aus den) [\wäöüß]+(?: jahre)?/i, 'Heißt oft: Vieles ist noch original. Planen Sie Geld für Erneuerungen ein.'],
  [adjektiv(...['saniert', 'modernisiert', 'renoviert', 'erneuert'].flatMap((s) => [`teil${s}`, `teilweise ${s}`])), 'Einiges ist neu, der Rest ist alt. Lassen Sie sich eine Liste mit Jahreszahlen geben.'],
  [adjektiv('gut erhalten'), 'Heißt oft: Stand des Baujahrs. Fragen Sie, was seitdem erneuert wurde.'],
  [adjektiv('gepflegt'), 'Sauber und bewohnbar. Wie alt Heizung, Dach und Leitungen sind, sagt das Wort nicht.'],
  [/(?:solide|gute|massive|intakte)[nr]? bausubstanz/i, 'Sagt nichts über Heizung, Leitungen, Dämmung und Feuchtigkeit.'],
  [new RegExp(`${adjektiv('kernsaniert').source}|Kernsanierung`), 'Gut, wenn es belegt ist. Fragen Sie nach Jahr, Umfang und Rechnungen.'],
  [adjektiv('verkehrsgünstig'), 'Kann eine laute Straße oder Bahnstrecke bedeuten. Fahren Sie zu verschiedenen Zeiten hin.'],
  [/bieterverfahren|gegen gebot/i, 'Der genannte Preis ist nur der Anfang. Legen Sie Ihre Obergrenze vorher fest.', true],
  [/(?<![\wäöüßÄÖÜ])VB(?![\wäöüßÄÖÜ])|Verhandlungsbasis/, 'Der Verkäufer rechnet mit einem Gegenangebot.'],
  [/(?:für )?schnellentschlossen[a-z]*/i, 'Das soll Druck machen. Nehmen Sie sich Zeit für die Unterlagen.'],
  [/hobby(?:raum|räume|keller)[a-z]*/i, 'Meist kein Wohnraum. Fragen Sie, ob er bei der Wohnfläche mitgezählt ist.'],
  [new RegExp(`${adjektiv('ausbaufähig').source}|Ausbau(?:reserve|potenzial)[a-z]*`), 'Noch nicht ausgebaut. Um Genehmigung, Statik und Kosten kümmern Sie sich.'],
  [adjektiv('unverbaubar'), 'Keine Garantie. Was nebenan gebaut werden darf, steht im Bebauungsplan.'],
  [adjektiv('aufstrebend'), 'Heute noch nicht gefragt. Ob sich das ändert, weiß niemand.'],
  [new RegExp(`${adjektiv('idyllisch').source}|ländliche[nrs]? (?:Lage|Idylle|Umgebung)`), 'Ohne Auto kann es hier schwierig werden. Prüfen Sie Arzt, Schule und Bus.'],
  [/(?<![\wäöüß-])[Rr]uhige[nrsm]? (?:(?:und|aber|,) (?:[\wäöüß]+ ){1,2})?(?:Wohn|Rand|Orts)?(?:[Ll]age|[Uu]mgebung)(?![\wäöüß])|[Rr]uhig gelegen[a-z]*/, 'Kann auch abgelegen heißen. Testen Sie die Wege zu Arbeit, Schule und Einkauf.'],
  [/(?:ideale?|perfekte?|attraktive?|sichere?|lukrative?|solide?|rentable?)[nrs]? (?:kapitalanlage|geldanlage|anlageobjekt|renditeobjekt)/i, 'Rechnen Sie mit der Miete, die heute gezahlt wird, nicht mit der erhofften.'],
  [/(?:sofort|kurzfristig) (?:bezugsfrei|beziehbar|frei|verfügbar)/i, 'Steht wohl leer. Fragen Sie, seit wann und warum.'],
  [/kompakt geschnitten[a-z]*|(?:gemütlich|schnuckelig)e[sn]? (?:wohnung|haus|häuschen|apartment|appartement|heim)/i, 'Heißt oft: klein. Sehen Sie sich die Größe der einzelnen Zimmer an.'],
  [adjektiv('lichtdurchflutet'), 'Fragen Sie nach der Himmelsrichtung und sehen Sie sich die Räume am Tag an.'],
  [/(?:begehrte|beliebte|gefragte|bevorzugte|gesuchte)[nrsm]? (?:wohn|stadt|orts)?(?:lage|gegend|viertel|gebiet)[a-z]*/i, 'Eine Behauptung. Ob sie stimmt, zeigen nur Vergleichspreise.'],
  [adjektiv('zentrumsnah', 'stadtnah', 'citynah', 'innenstadtnah'), 'Ein dehnbarer Begriff. Messen Sie die Gehminuten auf der Karte.'],
  [adjektiv('großzügig geschnitten'), 'Rechnen Sie nach, wie viele Quadratmeter jedes Zimmer hat.'],
]

/** Jede Floskel einmal, mit dem Wortlaut aus dem Text */
export const uebersetze = (text: string): Floskel[] => {
  const glatt = text.replace(/[\u00a0\u202f\t]/g, ' ')
  return FLOSKELN.flatMap(([wort, klartext, warnzeichen]) => {
    const zitat = glatt.match(wort)?.[0]
    return zitat ? [{ zitat, klartext, ...(warnzeichen && { warnzeichen }) }] : []
  })
}
