// Findet im Text eines Angebots, wo die Immobilie liegt. Auf Maklerseiten steht oft auch die Anschrift des
// Büros, die darf nicht gewinnen: Lieber bleibt der Ort offen, dann wählt der Besucher ihn selbst.
import { LAENDER, STADTSTAATEN, plzLaender, plzLand } from './plz.ts'

export interface Lage {
  plz?: string
  ort?: string
  land?: string
  /** Das Land steht nur irgendwo im Text, nicht beim Ort. Ein bekannter Ort geht dann vor. */
  landUnsicher: boolean
  /** Neben der Postleitzahl steht eine Straße mit Hausnummer */
  strasse: boolean
  /**
   * Ortsnamen aus Überschriften, wenn der Ort sonst nirgends steht oder nur in einer Anschrift, die auch dem Büro
   * gehören kann. Nur Vorschläge, ob es sie gibt, klärt vergleich.ts.
   */
  vielleicht: string[]
}

const LAND = [...LAENDER].sort((a, b) => b.length - a.length).join('|')
const landName = (s: string) => LAENDER.find((l) => l.toLowerCase() === s.toLowerCase())

// ---------- Ortsnamen

/** Diese Wörter nach einem Ortsnamen gehören nicht mehr dazu */
const KEIN_NAME = /^(?:(?:land)?kreis|lkr|ortsteil|stadtteil|bezirk|umgebung|nähe|region|deutschland|germany|objekt|immobilie|expos[eé]|provision|hausgeld|heizung|energie|ausstattung|beschreibung|telefon|tel(?![a-zäöüß])|fax|e-?mail|kauf|preis|zimmer|baujahr|wohn|grundst)|(?:lage|fläche|preis|wohnung|(?<!neu)haus|(?<!kyff)häuser|hälfte|villa|bungalow|apartment|penthouse|maisonette)$/i
const BINDEWORT = /^(?:am|an|auf|bei|beim|im|in|ob|vor|vorm|unter|zu|zum|zur|der|den|dem|[a-z]\.?)$/

/** „Furth mit einer Grundstücksgröße“ → „Furth“, „Neustadt an der Weinstraße“ bleibt */
function nurName(roh: string): string {
  const w = roh.replace(/ ?\(.*$/, '').split(' ').filter(Boolean)
  let ende = 1
  while (ende < w.length) {
    // Kleine Wörter zählen nur mit, wenn gleich danach wieder ein Name kommt
    const gross = BINDEWORT.test(w[ende]) ? w.findIndex((x, i) => i > ende && i <= ende + 2 && /^[A-ZÄÖÜ]/.test(x)) : ende
    if (gross < 0 || !/^(?:[A-ZÄÖÜ(/–-]|[a-z]\.\S)/.test(w[gross]) || KEIN_NAME.test(w[gross]) || (landName(w[gross]) && w[ende] !== 'bei')) break
    ende = gross + 1
  }
  return w.slice(0, ende).join(' ').replace(/[ .:/–-]+$/, '')
}

/** „Bayern - Eggenfelden“ (so schreibt es Kleinanzeigen) → Eggenfelden in Bayern, „Haus zum Kauf in Westerstede“ → Westerstede */
function deuteName(roh: string): { ort?: string; land?: string } {
  const teile = roh.replace(/^.*(?:haus|häuser|hälfte|wohnung|villa|bungalow|immobilie|objekt|kauf|verkaufen)[a-zäöüß]* in (?=(.))/i, (m, danach: string) => (/[A-ZÄÖÜ]/.test(danach) ? '' : m)).replace(/(?<=[a-zäöüß]{3})(?<!\bHann)\. .*$/, '').split(/ [-–] /).map(nurName).filter(Boolean)
  const land = landName(teile[0] ?? '')
  return { ort: (land && !STADTSTAATEN.includes(land) && teile[1]) || teile[0], land }
}

// ---------- Fundstellen bewerten

const ENDUNG = 'weg|allee|platz|gasse|ring|damm|ufer|chaussee|steig|pfad|hof|berg|graben|markt|kamp|stieg|feld|wall|park'
const GROSS = String.raw`[A-ZÄÖÜ][\wäöüß.-]{0,40}`
/** „12a“, aber nicht „5 Min.“, „200 m“ und „1 km“ */
const HAUSNUMMER = String.raw`(?!0+\b)(?!\d{1,3}(?: ?[-–] ?\d{1,3})? ?(?:(?:(?:Geh|Fuß|Auto)?[Mm]in(?:uten?)?|[Kk]m|[Mm]eter|[Kk]ilometer)(?![a-zäöüß])|m(?![\wäöüß])))\d{1,3} ?[a-zA-Z]?`
/** „Berliner Straße 12“, „Carl-Benz-Str. 21“, „Hinter der Kirche 2“ */
const MIT_NUMMER = String.raw`(?:(?![^\n\d]{0,60}(?:[Ss]tell|[Pp]ark)platz)${GROSS}(?: ${GROSS}){0,3}(?:[Ss]tra(?:ß|ss)e|STRA(?:ß|SS)E|[Ss]tr\.?|${ENDUNG}|[ -](?:[Ss]tra(?:ß|ss)e|STRA(?:ß|SS)E|[Ss]tr\.?|${ENDUNG.replace(/\b[a-z]/g, (b) => b.toUpperCase())}))`
  + String.raw`|(?:Am|An|Auf|Bei|Hinter|Im|In|Über|Unter|Vor|Zu|Zum|Zur)(?: de[rmn])?(?: [A-ZÄÖÜ][\wäöüß-]{1,40}){1,3}) ?${HAUSNUMMER}(?![\wäöüß])`
/** Nur direkt vor der Postleitzahl oder hinter dem Ort zählt auch „Sonnenhang 3“, aber nicht „Zimmer 5“ */
const OHNE_ENDUNG = String.raw`(?!(?:[\wäöüß-]*(?:zimmer|etagen?|geschoss|fläche|plätze|[Ss]tellplatz)|Anzahl|Bäder|Bild|Foto|Garagen?|Garten|Haus|Nr|Nummer|Objekt|Seite|Stock|Typ|Wohnung|WE|Whg|Block|Einheit|Flur|Wohneinheiten|Einheiten|Zimmer|Etagen?|Geschoss|Fläche|Gebäude|Aufgang|Eingang|Bauteil)(?![a-zäöüß]))`
  + String.raw`${GROSS}(?: ${GROSS}){0,3} ${HAUSNUMMER}`
const STRASSE = new RegExp([MIT_NUMMER, String.raw`(?:^|[\n,;|•·]) ?${OHNE_ENDUNG}(?: ?[-–/] ?\d{1,3} ?[a-zA-Z]?)?(?: ?, ?| ?\n ?| )(?:D-)?$`].join('|'))
/** „38518 Gifhorn, Birkenweg 7“ */
const HINTER_DEM_ORT = new RegExp(String.raw`(?<![\d.])(?:D-)?\d{5} [A-ZÄÖÜ][^\n\d|·]{1,50}(?:,| ?[|·]| [-–]) ?(?:${MIT_NUMMER}|${OHNE_ENDUNG})(?= ?(?:[-–/] ?\d|[,;|·.)]|\n|$))`, 'g')
const FIRMA = /(?<![\wäöüß])(?:g?mbh|ohg|kg|inh(?:aber(?:in)?)?|geschäftsführ(?:er(?:in)?|ung)|inc|llc|ltd|usa)(?![\wäöüß])|©/i
/** Telefon, Fax, E-Mail und Öffnungszeiten stehen unter der Anschrift eines Büros, nicht unter der des Objekts */
const ERREICHBAR = /(?<![\wäöüß])(?:tel(?:efon)?|(?:tele)?fax|mobil)(?![\wäöüß])|@|www\.|^e-?mail(?: ?(?:zentrale|direkt|adresse))?:?$|e-?mail: |^\(?(?:\+ ?\d|0)[\d ()/–-]{6,}$|^öffnungszeiten|^mo(?:ntags?|\.)? ?(?:[-–]|bis) ?(?:do|fr|sa|so)[a-z]*\.?[ ,:]{0,3}(?:von )?\d/im
/** Diese Wörter stehen in Namen von Maklern, Banken, Verwaltern und Gerichten */
const FIRMENWORT = /(?<![\wäöüß])(?:e\. ?K|gbr|lbs|real estate|re\/?max|von poll|notar(?:in|iat)?|amtsgericht|(?:bau)?sparkasse|(?:volks|raiffeisen|post|commerz|sparda-?|[a-z]{2,4}-|deutsche )bank)(?![\wäöüß-])|völkers|hausverwaltung|(?<!kein |keine |ohne )makler(?:büro|kontor|team)?(?![\wäöüß])|immobilien(?:büro|service|makler|vermittlung|cent(?:er|rum)|agentur|kontor|partner|verwaltung|beratung|gesellschaft|treuhand)/i
/** „Schmidt Immobilien“ oder „Immobilien Schmidt“ */
const NAME_IMMOBILIEN = /(?<!(?<![\wäöüß])(?:Unsere|Weitere|Alle|Neue|Aktuelle|Ähnliche|Andere|Verkaufte|Meine|Ihre)) (?:[\wÄÖÜäöüß-]*immobilien|I(?:mmobilien|MMOBILIEN))(?![\wäöüß])|I(?:mmobilien|MMOBILIEN) [A-ZÄÖÜ]/
/** „Sparkasse Musterstadt“ ist ein Name. „Sparkasse und Bäcker sind um die Ecke“ nicht, Namen kommen fast ohne kleine Wörter aus. */
function istFirma(zeile: string): boolean {
  const name = zeile.split(/[:»|·•] ?|(?<=[a-zäöüß]{4})\. /).filter(Boolean).pop() ?? ''
  return !/(?<![\wäöüß.-])(?!(?:und|von|vom|für|der|die|am|an|im|in)(?![a-zäöüß]))[a-zäöüß]{2,}/.test(name) && (FIRMENWORT.test(name) || NAME_IMMOBILIEN.test(name))
}
const BEIM_BUERO = /(?<![\wäöüß])(?:kontakt|anbieter|makler|ansprechpartner|anschrift|büro|filiale|firma|impressum)/i
const OBJEKT = /(?:^|[\n ])(?:objekt(?:adresse|anschrift|standort)?(?![a-zäöüß])|lage(?: des objekts)?|standort|belegenheit):?[ \n]{0,2}(?:[^\n]{0,45}(?:,|\n) ?)?$/i
/** „in guter Lage“ am Ende einer Überschrift beschriftet die Nummer darunter nicht */
const OBJEKT_ALS_ZEILE = /(?:^|\n) ?(?:objekt(?:adresse|anschrift|standort)?|lage(?: des objekts)?|standort|belegenheit):? ?\n? ?$/i
const ADRESSE = /(?:^|[\n ])(?:adresse|ort|stadt|plz[/, ]{1,3}ort):?[ \n]{0,2}(?:[^\n]{0,45}(?:,|\n) ?)?$/i
const OBJEKTWORT = /haus|häuser|hälfte|wohnung|villa|bungalow|apartment|penthouse|maisonette|zum kauf|zu verkaufen/i

/** Gehört die Anschrift zwischen von und bis dem Makler? 0 = nein, 1 = vielleicht, 5 = sicher */
function buero(text: string, von: number, bis: number): number {
  let davor = text.slice(Math.max(0, von - 90), von).split('\n').slice(-3).join('\n')
  davor = davor.slice(davor.match(/^[\s\S]*(?:objekt|lage|standort|adresse|anschrift):?[ \n]/i)?.[0].length ?? 0)
  const [zeile = '', eins = '', zwei = ''] = text.slice(bis, bis + 80).split('\n')
  if (FIRMA.test(davor) || ERREICHBAR.test(zeile) || ERREICHBAR.test(eins) || (!FIRMA.test(eins) && ERREICHBAR.test(zwei))) return 5
  const strasse = davor.match(STRASSE)
  // Der Name steht über der Straße oder in derselben Zeile davor
  const darueber = strasse && davor.slice(0, strasse.index).split('\n').map((z) => z.replace(/[ ,;–-]+$/, '')).filter((z) => z && !/^stra(?:ß|ss)e:?$/i.test(z)).pop()
  if (strasse && (ERREICHBAR.test(davor) || istFirma(darueber ?? '') || istFirma(strasse[0]))) return 5
  // „Kontakt“ im Menü über dem Titel des Angebots zählt nicht
  const nachTitel = davor.split('\n').reduce((rest, z) => (OBJEKTWORT.test(z) && !istFirma(z) ? '' : `${rest}\n${z}`), '')
  return BEIM_BUERO.test(nachTitel) ? (strasse ? 2 : 1) : 0
}

/** „Das Haus steht im“, „Straße:“ oder die Zeile „38518 Gifhorn“ direkt vor der Straße */
const HAUS_IN = new RegExp([
  String.raw`(?:haus|wohnung|hälfte|immobilie|objekt|villa|bungalow|gebäude|anwesen) (?:liegt|steht|befindet sich)(?: [a-zäöüß]+){0,2}? ?(?:(?<= )(?:im|in|in der|am|an der|auf dem|auf der) )?$`,
  String.raw`sie finden (?:das|die|ihre?|unsere?)(?: [a-zäöüß]+)? [a-zäöüß-]+ (?:im|in der|am|an der) $`,
  String.raw`(?:^|\n) ?(?:objekt)?(?:straße|strasse|adresse|anschrift)(?:,? ?\/? ?(?:haus)?(?:nr\.?|nummer))?:?[ \n]{1,2}$`,
  String.raw`(?:^|\n) ?(?:D-)?\d{5} [A-ZÄÖÜ][^\n]{1,50}\n ?$`,
].join('|'), 'i')
/** „Die Immobilie befindet sich am Lerchenborn 12c in Gifhorn“ */
const STRASSE_DES_HAUSES = new RegExp(String.raw`(?:[Hh]aus|[Ww]ohnung|[Hh]älfte|[Ii]mmobilie|[Oo]bjekt|[Vv]illa|[Bb]ungalow|[Gg]ebäude|[Aa]nwesen) (?:liegt|steht|befindet sich)(?: [a-zäöüß]+){0,2} (?:am|an der|im|in der|auf dem|auf der) ${OHNE_ENDUNG}(?= in [A-ZÄÖÜ])`)
/** Steht die Straße des Hauses irgendwo im Text? Unter „Kontakt“ oder dem Namen eines Maklers ist es die des Büros. */
function hausStrasse(text: string): boolean {
  const amHaus = (davor: string, von: number, bis: number) => !davor.split('\n').slice(-2).some((z) => BEIM_BUERO.test(z) || istFirma(z)) && !buero(text, von, bis)
  return STRASSE_DES_HAUSES.test(text) || [...text.matchAll(new RegExp(MIT_NUMMER, 'g'))].some((m) => {
    // „Straße Birkenweg 7“: Das erste Wort ist die Beschriftung
    const von = m.index + (m[0].match(/^(?:Stra(?:ß|ss)e|Adresse|Anschrift) (?=[A-ZÄÖÜ])/)?.[0].length ?? 0)
    const vor = text.slice(Math.max(0, von - 160), von), treffer = vor.match(HAUS_IN)
    return !!treffer && amHaus(vor.slice(0, treffer.index), von, m.index + m[0].length)
  }) || [...text.matchAll(HINTER_DEM_ORT)].some((m) => {
    const vor = text.slice(Math.max(0, m.index - 160), m.index), zeile = vor.split('\n').pop()!
    // „Der Supermarkt liegt in 38518 Gifhorn, Am Markt 3“ ist eine andere Adresse
    return (!/[a-zäöüß]/i.test(zeile) || OBJEKTWORT.test(zeile) || ADRESSE.test(zeile) || OBJEKT.test(zeile)) && amHaus(vor, m.index, m.index + m[0].length)
  })
}

/** „Gifhorn, 38518“, „Gifhorn / 38518“ und „Gifhorn (PLZ 38518)“ */
const ORT_DAVOR = /((?:[A-ZÄÖÜ][a-zäöüß]{2,}(?:-[A-ZÄÖÜ][a-zäöüß]+)*(?: (?:am|an der|im|in der|ob der|bei))? ){0,4}[A-ZÄÖÜ][a-zäöüß]{2,}(?:-[A-ZÄÖÜ][a-zäöüß]+)*) ?(?:,|\/|[-–]|\((?:PLZ:? ?)?)? ?$/
const NUMMERNWORT = /(?:postleitzahl|angebot|anzeige|aktenzeichen|kunde|datei|vertrag|haus|wohnung|immobilien?|neu|privat)$/i
function ortDavor(davor: string): string | undefined {
  const w = davor.match(ORT_DAVOR)?.[1].split(' ') ?? []
  while (w.length && KEIN_NAME.test(w[0])) w.shift()
  return w.length && !w.some((x) => KEIN_NAME.test(x) || NUMMERNWORT.test(x)) ? w.join(' ') : undefined
}

interface Fund { plz: string; ort?: string; land?: string; strasse: boolean; buero: number; punkte: number; stelle: number }
const NUMMER = /(?:nr|nummer|id|code|kennung|kennziffer|referenz|expos[eé]|objekt|aufrufe|besucher)[.:# ]*\n?$/i
/** „48291“ und darunter „Objekt-ID“, wenn dort nicht noch eine Nummer folgt. Ein Jahr ist keine. */
const NUMMER_DARUNTER = /^ ?\n ?[\wäöüÄÖÜ-]*(?:nr|nummer|id|code|kennung|referenz)\.?:? ?(?:$|\n ?(?!(?!(?:1[89]|20)\d\d ?(?:\n|$))\d{4,} ?(?:\n|$)))/i
/** „Objekt-Nr. 24937 Gepflegtes Haus“ und der hintere Teil von „08721 12345“ */
const KEINE_PLZ = /(?:nr|nummer|id|code|kennung|kennziffer|referenz)[.:# ]*$|(?<!\d)(?:\+|0)[\d ()/-]{2,20}$/i
/** Steht so ein Wort hinter der Zahl, ist sie keine Postleitzahl. „87600 Kaufbeuren“ bleibt eine. */
const KEIN_ORTSNAME = /^(?:(?:[a-zäöüé]+-)?(?:id|nr|nummer|code|kennung)|(?:objekt|immobilien|anbieter|referenz)[a-zäöü]*(?:id|nr|nummer|code|kennung)|herrn?|frau|haus|wohnung|zimmer|(?:kauf)?preis|kaltmiete|wohnfläche|grundstück|baujahr|objekt|immobilie|expos[eé]|telefon|tel|fax|e-?mail|provision|heizung|energie[a-zäöü]*|[a-zäöü]+(?:familienhaus|wohnung)|(?:doppel|reihen|bauern|land)[a-zäöü]*(?:haus|hälfte))(?![a-zäöüß-])/i
const FORMULARFELD = /^(?:telefon|e-?mail|land|plz|postleitzahl|straße|nachricht|name|vorname|bitte|datum|bundesland|stadt|ort)(?![a-zäöüß])/i
const BESCHRIFTET = /(?:^|\n) ?(?:stadt|ort|gemeinde|wohnort)(?: ?\/ ?(?:stadt|ort|gemeinde))?(?:: ?\n?|\n) ?([^\n,;|€\d]{2,45})/gi

/** „PLZ 38518“ und darunter „Ort Gifhorn“, ohne Doppelpunkt */
const ORT_IN_TABELLE = /(?<=(?:^|\n) ?(?:plz|postleitzahl) \d{5} ?\n ?(?:ort|stadt) )([^\n,;|€\d]{2,45})(?= ?(?:\n|$))/gi

/** Name neben „Stadt:“ oder „Ort:“ */
function beschrifteterOrt(text: string, von = 0, bis = text.length): string | undefined {
  const teil = text.slice(von, bis)
  for (const m of [...teil.matchAll(BESCHRIFTET), ...teil.matchAll(ORT_IN_TABELLE)]) {
    const i = von + m.index + m[0].length
    if (/^[A-ZÄÖÜ]/.test(m[1]) && !FORMULARFELD.test(m[1]) && buero(text, i - m[1].length, i) < 5) return deuteName(m[1]).ort
  }
}

function funde(text: string): Fund[] {
  const aus: Fund[] = []
  for (const m of text.matchAll(/(?<![\d.])(?:D-)?(\d{5})(?![\d/]|[.,]\d|-[A-Z\d]| ?(?:€|m²|%|\d))/g)) {
    const plz = m[1], von = m.index, bis = von + m[0].length
    const davor = text.slice(Math.max(0, von - 70), von), danach = text.slice(bis, bis + 60)
    if (/000$/.test(plz) || !plzLaender(plz).length || KEINE_PLZ.test(davor)) continue
    const klammer = /^\)/.test(danach) && davor.match(/([A-ZÄÖÜ][^\n,;|€\d()]{1,40}) ?\($/)
    const gelesen = (klammer || danach.match(/^ ([A-ZÄÖÜ][^\n,;|€\d]{1,50})/) || danach.match(/^, ?\n? ?([A-ZÄÖÜ][^\n,;|€\d]{1,40})/))?.[1]
    const name = (gelesen && !KEIN_ORTSNAME.test(gelesen) ? gelesen : undefined) ?? (/^ ?(?:[,.;|)\n]|$)/.test(danach) ? ortDavor(davor) : undefined)
    const beschriftet = /(?:plz|postleitzahl)(?:[/, ]{1,3}ort)?[:. ]{0,3}\n? ?$/i.test(davor)
    const allein = /(?:^|\n) ?$/.test(davor) && /^ ?(?:\n|$)/.test(danach)
    if (!name && !beschriftet && (!allein || NUMMER.test(davor) || NUMMER_DARUNTER.test(danach))) continue
    const zeile = text.slice(text.lastIndexOf('\n', von) + 1, bis) + danach.split('\n')[0]
    const beimBuero = buero(text, von, bis)
    const punkte = (beschriftet ? 4 : name ? 2 : 1) + (aus.length ? 0 : 1) + ((name ? OBJEKT : OBJEKT_ALS_ZEILE).test(davor) ? 3 : ADRESSE.test(davor) ? 2 : 0)
      + (zeile.length < 120 && OBJEKTWORT.test(zeile) ? 2 : 0) - beimBuero
    if (punkte > 0) aus.push({ plz, ...(name ? deuteName(name) : { ort: beschrifteterOrt(text, Math.max(0, von - 130), bis + 130) }), strasse: STRASSE.test(davor), buero: beimBuero, punkte, stelle: von })
  }
  return aus
}

// ---------- Ohne Postleitzahl

/** „GIFHORN, NIEDERSACHSEN“ als eigene Zeile oder am Ende einer Überschrift */
const ORT_UND_LAND = new RegExp(`(?:^|\\n|(?:haus|hälfte|wohnung|villa|bungalow),) ?([^\\n,;|€\\d]{2,40}), ?(${LAND})(?= ?(?:\\n|$|,))`, 'gi')
function ortUndLand(text: string, passend: (land?: string) => string | undefined): { ort?: string; land?: string; stelle: number } | undefined {
  const m = [...text.matchAll(ORT_UND_LAND)].find((x) => /^[A-ZÄÖÜ]/.test(x[1]) && passend(landName(x[2])))
  return m && { ort: deuteName(m[1]).ort, land: landName(m[2]), stelle: m.index }
}
/** „Einfamilienhaus zum Kauf in Gifhorn“ */
const IM_TITEL = /(?:haus|häuser|hälfte|wohnung|villa|bungalow|apartment|penthouse|maisonette|objekt|immobilie|loft)[a-zäöüß]{0,3}(?: [a-zäöüß-]{2,20}){0,3} in ([A-ZÄÖÜ][^\n,;|€\d:!?]{1,45})/gi
/** „Köln-Nähe“ ist nicht Köln. Andere Wörter wie „Traumlage“ stören nicht, einen Ort dieses Namens gibt es nicht. */
const KEIN_ORT = /-(?:nähe|umgebung|region|lage|blick|rand|stil|bauweise|qualität|standard)$/i

/** „Lage: Gifhorn“. Dahinter steht oft auch „ruhig und zentral“, deshalb nur ein Vorschlag. */
const LAGE = /(?:^|\n) ?(?:(?:[Oo]bjekt)?[Ss]tandort|[Ll]age(?: des Objekts)?)(?:: ?\n?|\n) ?([A-ZÄÖÜ][^\n,;|€\d.!?]{2,45})(?= ?(?:\n|$|,))/g

/** „Immobilien in Hannover“, „Haus kaufen in Peine“ und „Wir verkaufen Ihr Haus in Celle“ stehen im Menü oder werben für den Makler */
const WERBUNG = /(?:häuser|wohnungen|immobilien|objekte)(?![a-zäöüß])|(?<![a-zäöüß])(?:kaufen|verkaufen|mieten|vermieten|finden|suchen|gesucht)(?![a-zäöüß])|(?<![a-zäöüß])(?:ihre?[nmrs]?|alle|unsere?) [a-zäöüß-]*(?:haus|wohnung|immobilie|objekt) in /i

/** „Reihenhaus im Dahlienweg 17 in Hamm“: Ohne die Straße steht der Ort direkt hinter dem Haus */
const STRASSE_IM_SATZ = /,? (?:im|in|in der|am|an der|auf dem|auf der) [A-ZÄÖÜ][\wäöüß.-]*(?: [A-ZÄÖÜ][\wäöüß.-]*){0,3} \d{1,3} ?[a-z]?,?(?= in [A-ZÄÖÜ])/g
/** Kleine Anzeigen fangen oft mit dem Ort an: „Celle, ruhige Lage: 3-Zi.-ETW“ */
const ORT_VORN = /^\s*([A-ZÄÖÜ][a-zäöüß]+(?:[ -][A-ZÄÖÜ][a-zäöüß]+){0,2})(?=[,:]| [–-] )/
const KEIN_ORT_VORN = /(?:lage|haus|wohnung|hälfte|garten|objekt|immobilie|angebot|privat|verkaufe?|gelegenheit|bau|bungalow|villa|zimmer|neu)$/i

/** „Freiburg-Haslach“ allein in einer Zeile kurz über oder unter dem Preis. Ob es den Ort gibt, klärt vergleich.ts.
 *  Einzelne Wörter zählen nicht: Essen, Senden, Norden und Kalt sind Orte, aber auch Räume, Knöpfe und Angaben. */
const NUR_EIN_NAME = /^(?=.{5,40}$)[A-ZÄÖÜ][a-zäöüß]+\.?(?:(?:-| (?:(?:am|an|ob|im|in|bei|vor)(?: der)? )?)[A-ZÄÖÜ][a-zäöüß]+){1,3}$/
function nebenDemPreis(text: string): string[] {
  const preis = text.match(/(?<=^|\n) ?(?:(?:kauf|angebots)?preis:? ?\n? ?)?\d{2,3}(?:\.\d{3})+(?:,(?:\d\d|-+))? ?€/i)
  if (!preis) return []
  return [...text.slice(0, preis.index).split('\n').filter(Boolean).slice(-5), ...text.slice(preis.index! + preis[0].length).split('\n').slice(1, 3)].map((z) => z.trim()).filter((z) => NUR_EIN_NAME.test(z) && !KEIN_NAME.test(z))
}

/** streng: Es gibt schon eine Anschrift. Dagegen kommt nur die Überschrift eines einzelnen Angebots an. */
function vermuteteOrte(text: string, streng = false): string[] {
  const oben = text.slice(0, 1500).replace(STRASSE_IM_SATZ, ''), zeile = (m: RegExpMatchArray) => oben.slice(Math.max(oben.lastIndexOf('\n', m.index!) + 1, m.index! - 60), m.index! + m[0].length)
  // „Immobilien in Hannover“ meint nie ein einzelnes Angebot
  const namen = [...oben.matchAll(IM_TITEL)].filter((m) => /^[A-ZÄÖÜ]/.test(m[1]) && !/^(?:häuser|wohnungen|immobilien|objekte)(?![a-zäöüß])/i.test(m[0]) && !(streng && WERBUNG.test(zeile(m)))).map((m) => {
    const name = deuteName(m[1]).ort!, klammer = m[1].slice(name.length).match(/^ ?(\([A-ZÄÖÜ][a-zäöüß. ]{1,20}\))/)?.[1]
    return klammer && m[1].startsWith(name) ? `${name} ${klammer}` : name
  })
  if (!namen.length && !streng && text.length < 800) { const vorn = text.match(ORT_VORN)?.[1]; if (vorn && !KEIN_ORT_VORN.test(vorn)) namen.push(vorn) }
  if (!namen.length && !streng) namen.push(...nebenDemPreis(text))
  return [...new Set([...namen, ...[...text.matchAll(LAGE)].map((m) => deuteName(m[1]).ort!)])].filter((n) => !KEIN_ORT.test(n) && (!landName(n) || STADTSTAATEN.includes(n))).slice(0, 8)
}

// ---------- Bundesland

/** „10 Minuten bis Berlin“ und „bei Hamburg“ sagen nur, wo das Haus nicht steht */
const LAND_IM_TEXT = new RegExp(`(?<!(?:bei|[Nn]ahe|[Nn]ähe|nach|bis|vor|von|Richtung|Umland|Großraum|Raum|Stadtgrenze) )(?<![\\wäöüß-])(?:${LAND}|${LAND.toUpperCase()})(?![\\wäöüß-])`, 'g')
/** „Bundesland: Hessen“, aber nicht die Auswahlliste eines Formulars */
const LAND_BESCHRIFTET = new RegExp(`bundesland:?[ \\n]{1,2}(${LAND})(?= ?(?:\\n|$|,))(?! ?\\n ?(?:${LAND}))`, 'i')

/** Über einer Liste von Städten, in denen der Makler arbeitet */
const GEBIETE = /(?:standorte|regionen|filialen|büros|niederlassungen|gebiete|städte|orte)$/i
const ENTFERNT = /\d ?(?:min|km|std)|minuten|stunde|kilometer|erreich|anbindung|angebunden|pendl|speckgürtel|umland/i
const LAGE_DAVOR = /(?:^|[ |·•])(?:(?:objekt)?(?:lage|standort|adresse|ort)|stadt|gemeinde|bundesland)(?: des (?:objekts|hauses)| der (?:wohnung|immobilie))?:? ?$/i
/** Nennt diese Stelle Berlin, Hamburg oder Bremen als Lage? „Hamburg erreichen Sie in 40 Minuten“, „Amtsgericht Hamburg“ und der Sitz des Maklers tun das nicht. */
function stadtAlsLage(text: string, m: RegExpMatchArray): boolean {
  const von = m.index!, bis = von + m[0].length, zeilen = text.slice(Math.max(0, von - 200), von).split('\n')
  const vorn = zeilen.pop()!, darueber = zeilen.map((z) => z.trim()).filter(Boolean).pop() ?? '', hinten = text.slice(bis, bis + 200).split('\n')[0]
  const satzVorn = vorn.split(/[.!?] /).pop()!, satz = satzVorn + m[0] + hinten.split(/[.!?](?: |$)/)[0], teil = vorn.split(/ [|·•–-] /).pop()! + m[0] + hinten.split(/ [|·•–-] /)[0]
  if (buero(text, von, bis) === 5 || istFirma(teil)) return false
  if (LAGE_DAVOR.test(vorn.trim() ? vorn : darueber)) return !ENTFERNT.test(satz)
  // Allein in der Zeile, „Hamburg – Lokstedt: …“ und „Einfamilienhaus | Berlin | Garten“
  if (/(?:^|[|·•,(:–-]) ?$/.test(vorn) && /^ ?(?:$|[,:|·•()]|[–-] )/.test(hinten)) return !istFirma(darueber) && !GEBIETE.test(darueber)
  // „Hier wohnen Sie mitten in Berlin“
  return /(?:^| )in $/i.test(vorn) && !WERBUNG.test(teil) && (OBJEKTWORT.test(satzVorn) || !ENTFERNT.test(satz))
}

export function liesLage(text: string): Lage {
  const nachPlz = new Map<string, Fund[]>()
  for (const f of funde(text)) { if (!nachPlz.has(f.plz)) nachPlz.set(f.plz, []); nachPlz.get(f.plz)!.push(f) }
  const wert = (l: Fund[]) => Math.max(...l.map((f) => f.punkte)) + Math.min(3, l.length - 1) / 2
  let [treffer]: (Fund[] | undefined)[] = [...nachPlz.values()].sort((a, b) => wert(b) - wert(a))
  // Eine Straße ohne Beschriftung kann auch zum Büro gehören
  const fraglich = !!treffer?.every((f) => f.strasse && f.punkte < 4)
  const zeile = fraglich ? ortUndLand(text, (l) => l) : undefined
  const andererOrt = zeile?.ort && !treffer!.some((f) => f.ort && (f.ort.startsWith(zeile.ort!) || zeile.ort!.startsWith(f.ort))) ? zeile.ort : undefined
  // „Ratingen, Nordrhein-Westfalen“ steht oben, die Anschrift erst weit darunter: Dann ist es die des Büros
  if (andererOrt && treffer![0].stelle - zeile!.stelle > 1500) treffer = undefined
  const plz = treffer?.[0].plz
  const mitName = treffer?.filter((f) => f.ort).sort((a, b) => b.punkte - a.punkte)[0]
  const moeglich = plz ? plzLaender(plz) : LAENDER
  const passend = (l?: string) => (l && moeglich.includes(l) ? l : undefined)
  let { ort, land } = mitName ?? {}
  if (!ort) ort = beschrifteterOrt(text)
  if (!ort) { const m = ortUndLand(text, passend); if (m) ({ ort, land } = m) }
  const vermutet = ort ? [] : vermuteteOrte(text)
  const genannt = [...new Set([...text.matchAll(LAND_IM_TEXT)].filter((m) => { const l = landName(m[0])!; return !STADTSTAATEN.includes(l) || vermutet.includes(l) || stadtAlsLage(text, m) }).map((m) => landName(m[0])))].filter(passend)
  land ??= (plz && plzLand(plz)) ?? passend(landName(text.match(LAND_BESCHRIFTET)?.[1] ?? ''))
  return {
    plz, ort,
    land: land ?? (genannt.length === 1 ? genannt[0] : undefined),
    landUnsicher: !land && genannt.length === 1,
    strasse: hausStrasse(text) || treffer?.some((f) => f.strasse && !f.buero) || (!treffer && (text.slice(0, 1500).match(STRASSE_IM_SATZ) ?? []).some((s) => STRASSE.test(s))),
    vielleicht: !ort ? vermutet : fraglich ? [beschrifteterOrt(text) ?? [], andererOrt ?? [], vermuteteOrte(text, true)].flat().filter((n) => n !== ort) : [],
  }
}
