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

/** Spannen der Gewerke-Tabelle für ein Einfamilienhaus mit 140 m² Wohnfläche */
export const MASSNAHMEN: Massnahme[] = [
  { id: 'dach', label: 'Dach neu eindecken', von: 15000, bis: 30000, nachFlaeche: true },
  { id: 'fassade', label: 'Fassade dämmen', von: 15000, bis: 40000, nachFlaeche: true },
  { id: 'fenster', label: 'Fenster tauschen', von: 10000, bis: 25000, nachFlaeche: true },
  { id: 'waermepumpe', label: 'Wärmepumpe', von: 18000, bis: 35000, nachFlaeche: false },
  { id: 'bad', label: 'Bad sanieren', von: 12000, bis: 20000, nachFlaeche: false },
  { id: 'elektrik', label: 'Elektrik erneuern', von: 8000, bis: 15000, nachFlaeche: true },
  { id: 'leitungen', label: 'Wasserleitungen', von: 8000, bis: 15000, nachFlaeche: true },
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
