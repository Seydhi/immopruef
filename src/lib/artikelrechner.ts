// Rechenlogik der kleinen Rechner in den Ratgeberartikeln. Die Werte müssen zu den
// Tabellen im jeweiligen Artikel passen, sonst widerspricht sich die Seite selbst.
import { einfacheGebuehr, UST } from './gnotkg.ts'

/** Artikel, die statt des allgemeinen Hinweises einen eigenen Rechner zeigen (ArtikelCheck.tsx) */
export const ARTIKEL_MIT_RECHNER = new Set([
  'hausgeld-pro-qm',
  'wie-viel-haus-kann-ich-mir-leisten',
  'sanierungskosten-tabelle-2026',
  'hauskauf-absagen-vor-notartermin',
  'keine-rueckmeldung-makler',
  'zinsbindung-10-oder-15-jahre',
  'vorfaelligkeitsentschaedigung',
  'auflassungsvormerkung-erklaert',
  'bausparvertrag-immobilienkauf',
  'kfw-wohneigentum-familien-2026',
  'was-im-expose-fehlt',
  'chatgpt-expose-pruefen',
  'immobilienkauf-mit-familie',
  'wohnung-kaufen-vermieten-kapitalanlage',
  'hausgeld-ruecklagen-sonderumlage',
  'nebenkosten-laufende-kosten',
])

// ─── Hausgeld (Artikel „Hausgeld pro m²“) ───

export type HausgeldStufe = 'sehr-niedrig' | 'niedrig' | 'normal' | 'erhoeht' | 'hoch'

/** Angemessene Zuführung zur Erhaltungsrücklage in € je m² und Monat, nach Baujahr. */
export const ruecklageSatz = (baujahr: number): number => (baujahr <= 1990 ? 2 : baujahr < 2010 ? 1.5 : 1)

/** Heizkosten machen 15 bis 25 % des Hausgelds aus. Ohne sie liegt der übliche Bereich rund 20 % tiefer. */
const OHNE_HEIZUNG = 0.8

export function pruefeHausgeld({ hausgeld, flaeche, baujahr, heizungDrin }: {
  hausgeld: number; flaeche: number; baujahr: number; heizungDrin: boolean
}) {
  if (!(hausgeld > 0) || !(flaeche > 0)) return null
  const faktor = heizungDrin ? 1 : OHNE_HEIZUNG
  const jeQm = hausgeld / flaeche
  const vergleich = Math.round((jeQm / faktor) * 100) / 100
  const stufe: HausgeldStufe =
    vergleich < 2.5 ? 'sehr-niedrig' : vergleich < 3 ? 'niedrig' : vergleich <= 4.5 ? 'normal' : vergleich <= 6 ? 'erhoeht' : 'hoch'
  const satz = ruecklageSatz(baujahr)
  return { jeQm, stufe, von: 3 * faktor * flaeche, bis: 4.5 * faktor * flaeche, satz, ruecklage: satz * flaeche }
}

// ─── Leistbarer Kaufpreis (Artikel „Wie viel Haus kann ich mir leisten?“) ───

/** Rund 5 % Grunderwerbsteuer, 2 % Notar und Grundbuch, 3,57 % Makler; im Artikel mit „÷ 1,106“ gerechnet */
export const NEBENKOSTEN_ANNAHME = 0.106

export function leistbarerKaufpreis(netto: number, eigenkapital: number) {
  const rate = Math.max(0, netto) * 0.35
  const darlehen = (rate * 12) / 0.06 // 4 % Zins + 2 % Tilgung
  const kaufpreis = (darlehen + Math.max(0, eigenkapital)) / (1 + NEBENKOSTEN_ANNAHME)
  return { rate, darlehen, kaufpreis, nebenkosten: kaufpreis * NEBENKOSTEN_ANNAHME }
}

// ─── Sanierung (Artikel „Sanierungskosten 2026“) ───

export interface Massnahme { id: string; label: string; von: number; bis: number; nachFlaeche: boolean }

/** Spannen der Gewerke-Tabelle für ein Einfamilienhaus mit 140 m² Wohnfläche. tests/sanierungspreise.test.mjs vergleicht sie mit dem Artikel */
export const MASSNAHMEN: Massnahme[] = [
  { id: 'dach', label: 'Dach neu eindecken', von: 15000, bis: 30000, nachFlaeche: true },
  { id: 'fassade', label: 'Fassade dämmen', von: 22000, bis: 38000, nachFlaeche: true },
  { id: 'fenster', label: 'Fenster tauschen', von: 10000, bis: 25000, nachFlaeche: true },
  { id: 'waermepumpe', label: 'Wärmepumpe', von: 25000, bis: 40000, nachFlaeche: false },
  { id: 'bad', label: 'Bad sanieren', von: 15000, bis: 30000, nachFlaeche: false },
  { id: 'elektrik', label: 'Elektrik erneuern', von: 14000, bis: 24000, nachFlaeche: true },
  { id: 'leitungen', label: 'Wasserleitungen', von: 5000, bis: 15000, nachFlaeche: true },
  { id: 'boeden', label: 'Neue Böden', von: 6000, bis: 14000, nachFlaeche: true },
  { id: 'maler', label: 'Malerarbeiten', von: 5000, bis: 10000, nachFlaeche: true },
]

const auf500 = (n: number) => Math.round(n / 500) * 500

export function sanierungskosten(ids: string[], flaeche: number) {
  const faktor = Math.max(0, flaeche) / 140
  const gewaehlt = MASSNAHMEN.filter((m) => ids.includes(m.id))
  const summe = (feld: 'von' | 'bis') => gewaehlt.reduce((s, m) => s + m[feld] * (m.nachFlaeche ? faktor : 1), 0)
  const von = auf500(summe('von'))
  const bis = auf500(summe('bis'))
  return { von, bis, mitPuffer: auf500(bis * 1.15) }
}

// ─── Absage vor dem Notartermin (Artikel „Notartermin verschieben oder absagen“) ───

/** Nr. 21300 KV GNotKG: 20 €; Nr. 21302: volle 2,0-Gebühr, mindestens 120 €; je plus Umsatzsteuer, ohne Auslagen */
export function absageKosten(kaufpreis: number) {
  return {
    vorEntwurf: 20 * (1 + UST),
    nachEntwurf: Math.max(2 * einfacheGebuehr(kaufpreis), 120) * (1 + UST),
  }
}

// ─── Zinsbindung (Artikel „Zinsbindung 10 oder 15 Jahre“) ───

/** Restschuld nach so vielen Monatsraten, Zins in % pro Jahr */
export function restschuld(darlehen: number, zins: number, rate: number, monate: number): number {
  const i = zins / 1200
  if (i === 0) return Math.max(0, darlehen - rate * monate)
  const q = (1 + i) ** monate
  return Math.max(0, darlehen * q - (rate * (q - 1)) / i)
}

export interface Zinsangebot { darlehen: number; zins10: number; zins15: number; tilgung: number }

/**
 * Verglichen wird mit derselben Monatsrate (15-Jahres-Zins + Tilgung). Dann zeigt allein die Restschuld
 * nach 15 Jahren, welche Bindung günstiger war.
 */
export function vergleicheZinsbindung({ darlehen, zins10, zins15, tilgung }: Zinsangebot) {
  if (!(darlehen > 0) || !(zins10 > 0) || !(zins15 > 0) || !(tilgung > 0)) return null
  const rate = (darlehen * (zins15 + tilgung)) / 1200
  const nach10 = restschuld(darlehen, zins10, rate, 120)
  const nach15 = restschuld(darlehen, zins15, rate, 180)
  if (nach15 === 0) return null // vorher abbezahlt, dann stellt sich die Frage nicht

  // Anschlusszins, bei dem beide Varianten gleich viel Restschuld übrig lassen
  let unten = 0
  let oben = 30
  for (let n = 0; n < 50; n++) {
    const mitte = (unten + oben) / 2
    if (restschuld(nach10, mitte, rate, 60) < nach15) unten = mitte
    else oben = mitte
  }

  /** Vorteil der 15 Jahre in €; negativ heißt, 10 Jahre waren günstiger. Bei gefallenen Zinsen
   *  wird nach 10 Jahren und 6 Monaten gekündigt (§ 489 BGB) und zum neuen Zins weitergezahlt. */
  const vorteil15 = (anschluss: number) => {
    const mitAusstieg = restschuld(restschuld(darlehen, zins15, rate, 126), anschluss, rate, 54)
    return restschuld(nach10, anschluss, rate, 60) - Math.min(nach15, mitAusstieg)
  }
  return { rate, nach10, nach15, grenze: unten, vorteil15 }
}

// ─── Vorfälligkeitsentschädigung ───

/**
 * Zinsschaden der Bank: künftige Raten, abgezinst mit der Pfandbriefrendite, minus Restschuld.
 * Ersparte Risiko- und Verwaltungskosten gehen noch ab, das Ergebnis ist also eine Obergrenze.
 */
export function vorfaelligkeit({ schuld, zins, rate, jahre, sondertilgung, rendite }: {
  schuld: number; zins: number; rate: number; jahre: number; sondertilgung: number; rendite: number
}): number | null {
  if (!(schuld > 0) || !(rate > 0) || !(jahre > 0) || zins < 0 || rendite < 0) return null
  if (rate <= (schuld * zins) / 1200) return null // Rate deckt nicht einmal die Zinsen
  const monate = Math.round(jahre * 12)
  const abzinsung = (1 + rendite / 100) ** (1 / 12)
  let rest = schuld
  let barwert = 0
  for (let m = 1; m <= monate && rest > 0; m++) {
    const mitZins = rest * (1 + zins / 1200)
    let zahlung = Math.min(mitZins, rate + (m % 12 === 0 ? Math.max(0, sondertilgung) : 0))
    if (m === monate) zahlung = mitZins
    barwert += zahlung / abzinsung ** m
    rest = mitZins - zahlung
  }
  return Math.max(0, barwert - schuld)
}

// ─── Auflassungsvormerkung ───

/** Nr. 14150 KV GNotKG: halbe Gebühr für die Eintragung; Nr. 14152: 25 € für die Löschung. Ohne Umsatzsteuer. */
export function vormerkungKosten(kaufpreis: number) {
  const eintragung = einfacheGebuehr(kaufpreis) / 2
  const loeschung = eintragung > 0 ? 25 : 0
  return { eintragung, loeschung, summe: eintragung + loeschung }
}

// ─── Eigenheimrente ab 2027 (Artikel „Bausparvertrag“) ───

/** Zulagen je Jahr nach dem Altersvorsorgereformgesetz: 50 Cent je € bis 360 €, 25 Cent bis 1.800 €, je Kind 1 € je € bis 300 €. */
export function eigenheimrente(beitragImJahr: number, kinder: number) {
  const b = beitragImJahr >= 120 ? beitragImJahr : 0
  const grundzulage = 0.5 * Math.min(b, 360) + 0.25 * Math.min(Math.max(b - 360, 0), 1440)
  const kinderzulage = Math.max(0, kinder) * Math.min(b, 300)
  return { grundzulage, kinderzulage, summe: grundzulage + kinderzulage }
}

// ─── Elternzeit (Artikel „Haus kaufen mit Kindern“) ───

/** § 2 BEEG, vereinfacht: 67 % vom Netto, unter 1.000 € mehr, über 1.200 € schrittweise bis 65 %; 300 bis 1.800 € im Monat */
export function elterngeld(netto: number): number {
  const n = Math.max(0, netto)
  const satz = n < 1000 ? Math.min(100, 67 + (1000 - n) / 20) : n > 1200 ? Math.max(65, 67 - (n - 1200) / 20) : 67
  return Math.min(1800, Math.max(300, (n * satz) / 100))
}

/** Was im Monat übrig bleibt: heute, mit Elterngeld und danach mit nur einem Gehalt */
export function elternzeitBudget({ zuHause, arbeitet, ausgaben, wohnen }: {
  zuHause: number; arbeitet: number; ausgaben: number; wohnen: number
}) {
  const fest = arbeitet - ausgaben - wohnen
  const geld = elterngeld(zuHause)
  return { geld, heute: fest + zuHause, mitGeld: fest + geld, danach: fest }
}

// ─── KfW-Kredite für Familien (Programme 300 und 308) ───

export type KfwWeg = 'neubau' | 'neubau-qng' | 'altbau'

/** Höchstbeträge laut KfW nach Zahl der Kinder unter 18 (Index 0 = ein Kind) */
const KFW_HOECHST: Record<KfwWeg, number[]> = {
  neubau: [170000, 170000, 200000, 200000, 220000],
  'neubau-qng': [220000, 220000, 250000, 250000, 270000],
  altbau: [140000, 160000, 180000],
}

/** KfW-Konditionenanzeiger, gültig ab 17.12.2026: 25 Jahre Laufzeit, 3 Jahre tilgungsfrei, 10 Jahre fest */
export const KFW_ZINS_FAMILIEN = 0.42

/** Summe der Zinsen in den ersten 10 Jahren: 3 Jahre nur Zinsen, danach gleiche Raten bis zum 25. Jahr */
function zinsenInZehnJahren(betrag: number, zins: number): number {
  const i = zins / 1200
  const anlauf = betrag * i * 36
  const rate = i === 0 ? betrag / 264 : (betrag * i) / (1 - (1 + i) ** -264)
  return anlauf + rate * 84 - (betrag - restschuld(betrag, zins, rate, 84))
}

export function kfwFamilien(weg: KfwWeg, kinder: number, vergleichszins: number) {
  const n = Math.max(1, Math.round(kinder))
  const stufen = KFW_HOECHST[weg]
  const betrag = stufen[Math.min(n, stufen.length) - 1]
  const zinsenKfw = zinsenInZehnJahren(betrag, KFW_ZINS_FAMILIEN)
  const zinsenBank = zinsenInZehnJahren(betrag, vergleichszins)
  return { betrag, einkommen: 90000 + (n - 1) * 10000, zinsenKfw, zinsenBank, vorteil: zinsenBank - zinsenKfw }
}

// ─── Trägt sich die Wohnung selbst? (Artikel „Wohnung kaufen und vermieten“) ───

/** Was die Miete nach eigenen Kosten an Kredit trägt und was im Monat fehlt oder übrig bleibt */
export function mietcheck({ kaufpreis, nebenkosten, kaltmiete, kosten, eigenkapital, zins, tilgung }: {
  kaufpreis: number; nebenkosten: number; kaltmiete: number; kosten: number; eigenkapital: number; zins: number; tilgung: number
}) {
  const satz = (zins + tilgung) / 1200
  if (!(kaufpreis > 0) || !(kaltmiete > 0) || !(satz > 0)) return null
  const gesamt = kaufpreis * (1 + Math.max(0, nebenkosten) / 100)
  const darlehen = Math.max(0, gesamt - Math.max(0, eigenkapital))
  const uebrig = kaltmiete - Math.max(0, kosten)
  const rate = darlehen * satz
  const tragbar = Math.max(0, uebrig / satz)
  return {
    gesamt, darlehen, rate, uebrig, tragbar,
    ergebnis: uebrig - rate,
    noetigesEigenkapital: Math.max(0, gesamt - tragbar),
    netto: (uebrig * 1200) / gesamt,
    faktor: kaufpreis / (kaltmiete * 12),
  }
}

// ─── Sonderumlage (Artikel „Sonderumlage“) ───

/** Eigener Anteil: Kosten minus eingesetzte Rücklage, verteilt nach Miteigentumsanteil (§ 16 Abs. 2 WEG) */
export function sonderumlage({ kosten, ruecklage, anteil, alle }: { kosten: number; ruecklage: number; anteil: number; alle: number }) {
  if (!(kosten > 0) || !(anteil > 0) || !(alle > 0) || anteil > alle) return null
  const luecke = Math.max(0, kosten - Math.max(0, ruecklage))
  return { luecke, anteil: (luecke * anteil) / alle, prozent: (anteil / alle) * 100 }
}

// ─── Laufende Kosten im Monat (Artikel „Nebenkosten Haus und Wohnung“) ───

export type Heizart = 'gas' | 'oel' | 'fernwaerme' | 'waermepumpe' | 'pellets'

/** Heizspiegel 2026, Prognose für das Jahr 2026 mit Warmwasser: Haus mit 130 m², Wohnung mit 70 m² */
export const HEIZKOSTEN: Record<Heizart, { haus: number; wohnung: number }> = {
  gas: { haus: 1930, wohnung: 1120 },
  oel: { haus: 2745, wohnung: 1275 },
  fernwaerme: { haus: 2055, wohnung: 1310 },
  waermepumpe: { haus: 1300, wohnung: 735 },
  pellets: { haus: 1740, wohnung: 860 },
}

/** Stromspiegel 2025: kWh im Jahr ohne Warmwasser für ein bis vier Personen */
export const STROM_KWH = { haus: [1800, 2700, 3500, 3800], wohnung: [1200, 1900, 2400, 2600] }
/** BDEW-Strompreisanalyse, Durchschnitt 2026 */
export const STROMPREIS = 0.373
export const RUNDFUNK = 18.36
/** IW im Auftrag von Haus & Grund: Grundsteuer, Müll und Abwasser für vier Personen im Einfamilienhaus, mittlere Stadt */
export const GEBUEHREN_HAUS = 1367
/** Destatis 2025: 2,06 € je m³ und 107,43 € Grundpreis im Jahr; rund 37,5 m³ je Person */
export const trinkwasser = (personen: number): number => 107.43 + 2.06 * 37.5 * personen
/** Stiftung Warentest: sehr guter Tarif mit Elementarschutz für das Musterhaus in günstiger Lage */
export const GEBAEUDEVERSICHERUNG = 635
/** Betriebskostenspiegel des Mieterbunds: Schornstein 0,04 €, Grundsteuer 0,18 € je m² und Monat */
const SCHORNSTEIN = 0.04
const GRUNDSTEUER_WOHNUNG = 0.18

/** Alle Beträge in € je Monat */
export function laufendeKosten({ art, flaeche, heizung, personen, baujahr }: {
  art: 'haus' | 'wohnung'; flaeche: number; heizung: Heizart; personen: number; baujahr: number
}) {
  if (!(flaeche > 0)) return null
  const n = Math.min(4, Math.max(1, Math.round(personen)))
  const strom = (STROM_KWH[art][n - 1] * STROMPREIS) / 12
  if (art === 'wohnung') {
    const hausgeldVon = flaeche * 3
    const hausgeldBis = flaeche * 4.5
    const fest = flaeche * GRUNDSTEUER_WOHNUNG + strom + RUNDFUNK
    return { art, posten: { hausgeldVon, hausgeldBis, grundsteuer: flaeche * GRUNDSTEUER_WOHNUNG, strom, rundfunk: RUNDFUNK }, von: fest + hausgeldVon, bis: fest + hausgeldBis } as const
  }
  const heizen = (HEIZKOSTEN[heizung].haus / 130) * flaeche / 12
  const gebuehren = GEBUEHREN_HAUS / 12
  const wasser = trinkwasser(n) / 12
  const versicherung = GEBAEUDEVERSICHERUNG / 12
  const schornstein = heizung === 'waermepumpe' || heizung === 'fernwaerme' ? 0 : flaeche * SCHORNSTEIN
  const ruecklage = flaeche * ruecklageSatz(baujahr)
  const summe = heizen + gebuehren + wasser + versicherung + schornstein + strom + RUNDFUNK + ruecklage
  return { art, posten: { heizen, gebuehren, wasser, versicherung, schornstein, strom, rundfunk: RUNDFUNK, ruecklage }, summe } as const
}
