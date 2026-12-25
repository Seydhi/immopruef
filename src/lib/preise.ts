// Unsere Preise für Texte und Bestellformular. Festgelegt sind sie in supabase/functions/_shared/preise.ts,
// dort liest auch die Kasse.
import { PAKETE, euro, euroGenau, type PaketName } from '../../supabase/functions/_shared/preise.ts'

/** Für Texte, zum Beispiel „ab {PREIS.einzel}“ */
export const PREIS = {
  einzel: euro(PAKETE.single.cent),
  zweier: euro(PAKETE.double.cent),
  dreier: euro(PAKETE.triple.cent),
  premium: euro(PAKETE.premium.cent),
}

interface PaketAnzeige {
  label: string
  urls: number
  price: string
  /** nur bei mehreren Objekten */
  jeAnalyse: string | null
  saving: string | null
}

function anzeige(paket: PaketName, label: string): PaketAnzeige {
  const { cent, objekte } = PAKETE[paket]
  const mehrere = objekte > 1
  return {
    label,
    urls: objekte,
    price: euroGenau(cent),
    jeAnalyse: mehrere ? euroGenau(cent / objekte) : null,
    // Abgerundet, damit die Ersparnis nie größer klingt, als sie ist
    saving: mehrere ? `${Math.floor(100 - (100 * cent) / (objekte * PAKETE.single.cent))}%` : null,
  }
}

export const PACKAGE_CONFIG: Record<PaketName, PaketAnzeige> = {
  single: anzeige('single', '1 Analyse'),
  double: anzeige('double', '2 Analysen'),
  triple: anzeige('triple', '3 Analysen'),
  premium: anzeige('premium', 'Premium-Report'),
}

/** Für Suchmaschinen (schema.org) */
export const ANGEBOTE = (Object.keys(PAKETE) as PaketName[]).map((paket) => ({
  '@type': 'Offer',
  name: PACKAGE_CONFIG[paket].label,
  price: (PAKETE[paket].cent / 100).toFixed(2),
  priceCurrency: 'EUR',
}))
