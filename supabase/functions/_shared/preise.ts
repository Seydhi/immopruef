// Alle Pakete und Preise, an genau einer Stelle. Hier lesen das Bestellformular, die Texte der Website
// (über src/lib/preise.ts), die Kasse und die Bestellmail. In Stripe selbst ist kein Preis hinterlegt.
//
// Preis ändern: hier anpassen und `npm test` starten. Die Tests nennen die wenigen Dateien, in denen der Preis
// als Zahl steht. Das Vorschaubild für geteilte Links baut `node scripts/og-bild.mjs` neu.
//
// Reihenfolge beim Veröffentlichen: Die Kasse darf nie mehr verlangen, als die Website anzeigt.
//   Preis gesenkt oder neues Paket: zuerst die Funktionen create-checkout und stripe-webhook, dann die Website.
//   Preis erhöht: zuerst die Website, dann die Funktionen.

export type PaketName = 'single' | 'double' | 'triple' | 'premium'

export interface Paket {
  /** Endpreis in Cent, die Umsatzsteuer ist enthalten */
  cent: number
  objekte: number
}

export const PAKETE: Record<PaketName, Paket> = {
  single: { cent: 900, objekte: 1 },
  double: { cent: 1400, objekte: 2 },
  triple: { cent: 1900, objekte: 3 },
  premium: { cent: 3900, objekte: 1 },
}

const mitStellen = (cent: number, stellen: number) => (cent / 100).toFixed(stellen).replace('.', ',') + '\u00a0€'

/** Für Kasse, Formular und Mail: „9,00 €“ */
export const euroGenau = (cent: number) => mitStellen(cent, 2)

/** Für Texte, volle Beträge ohne Nachkommastellen: „9 €“ */
export const euro = (cent: number) => mitStellen(cent, cent % 100 === 0 ? 0 : 2)
