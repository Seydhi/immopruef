// Was die Bezahlseite von Stripe zeigt: Name, Beschreibung und Preis des Pakets.
//
// Die Texte gehen bei jeder Bestellung mit. Früher standen sie nur in Stripe und wurden dort vergessen, als die
// Website geändert wurde. Der Umfang entspricht § 2 der AGB.
import { PAKETE, type PaketName } from '../_shared/preise.ts'

const QUICK_CHECK = 'Preisbewertung, Gesamtkosten, Energie, Modernisierung, Standort, Risiken, Finanzierung, Verhandlungstipps und Makleranschreiben.'
const HINWEIS = 'Von einer KI erstellt, ersetzt kein Gutachten.'

const TEXTE: Record<PaketName, { name: string; description: string }> = {
  single: {
    name: 'ImmoPrüf Quick-Check, 1 Immobilie',
    description: `Bericht per E-Mail: ${QUICK_CHECK} ${HINWEIS}`,
  },
  double: {
    name: 'ImmoPrüf Quick-Check, 2 Immobilien',
    description: `Zwei Berichte per E-Mail, jeder mit: ${QUICK_CHECK} ${HINWEIS}`,
  },
  triple: {
    name: 'ImmoPrüf Quick-Check, 3 Immobilien',
    description: `Drei Berichte per E-Mail, jeder mit: ${QUICK_CHECK} ${HINWEIS}`,
  },
  premium: {
    name: 'ImmoPrüf Premium-Report, 1 Immobilie',
    description: `Alles aus dem Quick-Check, dazu Wert-Einschätzung nach drei Verfahren, Standort-Dossier, Kaufen oder Mieten über 30 Jahre, steuerliche Hinweise und Vor-Kauf-Checkliste. ${HINWEIS}`,
  },
}

export function position(paket: PaketName) {
  return {
    price_data: { currency: 'eur', unit_amount: PAKETE[paket].cent, product_data: TEXTE[paket] },
    quantity: 1,
  }
}
