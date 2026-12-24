// Amtliche Preise für Eigentumswohnungen außerhalb von NRW, soweit jeder sie nutzen darf. Für die übrigen Länder fehlt so eine Quelle.
//   Niedersachsen   Online-Auswertung „Mittlere Preise, Eigentumswohnungen“ 2026: Median, Käufe von November 2024 bis Oktober 2025
//   Sachsen-Anhalt  „Aktuelle Grundstücksmarktbeobachtungen, Eigentumswohnungen“ vom 06.03.2026: Median
//   Berlin          Immobilienmarktbericht 2025/2026: Durchschnitt aller einzeln verkauften Wohnungen, dazu der für neu gebaute
import roh from './wohnungen.json'
import { LAENDER, type Region, voll } from './landkreise'

/** Zahl der Verkäufe (0 = nicht genannt), Preis je m², Jahr, falls es vom Bericht abweicht */
type Wert = [number, number, number?]
interface Land { jahr: number; ab: number[]; orte: Record<string, (Wert | 0)[]>; neubau?: number }
const DATEN = roh as unknown as Record<string, Land>

const QUELLEN: Record<string, { mehr: string; quelle: string }> = {
  Niedersachsen: {
    mehr: 'https://www.gag.niedersachsen.de/grundstuecksmarktinformationen/2026/mittlerepreise/eigentumswohnungen',
    quelle: '© Oberer Gutachterausschuss für Grundstückswerte Niedersachsen 2026, dl-de/by-2-0 (www.govdata.de/dl-de/by-2-0), https://immobilienmarkt.niedersachsen.de', // Wortlaut gibt das Amt vor
  },
  'Sachsen-Anhalt': {
    mehr: 'https://lvermgeo.sachsen-anhalt.de/datei/anzeigen/id/652942,501/Aktuelle_Grundstuecksmarktbeobachtungen_-_Eigentumswohnungen_06.03.2026.pdf',
    quelle: '© GeoBasis-DE / LVermGeo ST 2026, dl-de/by-2-0 (www.govdata.de/dl-de/by-2-0)', // Wortlaut gibt das Amt vor
  },
  Berlin: {
    mehr: 'https://www.berlin.de/sen/stadt/presse/pressemeldungen/pressemitteilung.1699073.php',
    quelle: 'Gutachterausschuss für Grundstückswerte in Berlin, Immobilienmarktbericht 2025/2026',
  },
}
const INSELN = ['Aurich', 'Friesland', 'Leer', 'Wittmund']
const NEUER = 'Neuere Gebäude kosten meist mehr.'

export interface Wohnungspreis { wo: string; was: string; jahr: number; mittel: number; verkaeufe?: number; median?: boolean; hinweis?: string; mehr: string; quelle: string }

/** Teilgebiete eines Landkreises teilen sich dessen Wert. `wo` nennt dann den ganzen Landkreis. */
export function wohnungspreis(r: Region, baujahr?: number): Wohnungspreis | null {
  const land = LAENDER[r.l], daten = DATEN[land]
  if (!daten) return null
  const anfang = (name: string) => name.split(',')[0], wo = daten.orte[voll(r)] ? voll(r) : Object.keys(daten.orte).find((o) => anfang(o) === anfang(voll(r)))
  if (!wo) return null
  const { jahr, ab, neubau, orte: { [wo]: werte } } = daten
  const ergebnis = (was: string, [n, mittel, sonst]: Wert, ...hinweise: (string | false | undefined)[]) =>
    ({ wo, was, jahr: sonst ?? jahr, mittel, verkaeufe: n || undefined, hinweis: hinweise.filter(Boolean).join(' ') || undefined, ...QUELLEN[land] })

  if (land === 'Berlin') {
    if (baujahr && baujahr >= new Date().getFullYear() - 1) return ergebnis('neu gebaute Eigentumswohnungen', [0, neubau!])
    return ergebnis('Eigentumswohnungen vom Altbau bis zum Neubau', werte[0] as Wert, 'Der Wert gilt für ganz Berlin. Zwischen den Bezirken sind die Unterschiede groß.')
  }
  const klasse = baujahr ? ab.filter((von) => baujahr >= von).length - 1 : -1
  const eigen = klasse < 0 ? 0 : werte[klasse + 1], wert = eigen || (werte[0] as Wert)
  const bis = ab[klasse + 1] - 1
  const alle = ab.length ? 'gebrauchte Wohnungen aller Baujahre' : 'Eigentumswohnungen aller Baujahre'
  return {
    ...ergebnis(
      eigen ? `Wohnungen mit Baujahr ${!klasse ? `bis ${bis}` : bis ? `${ab[klasse]} bis ${bis}` : `ab ${ab[klasse]}`}` : alle, wert,
      klasse >= 0 && !eigen && 'Für dieses Baujahr gibt es keinen eigenen Wert, verglichen ist mit allen Baujahren.',
      !eigen && !!baujahr && baujahr > 2010 && NEUER,
      wert[0] < 10 && 'Bei so wenigen Verkäufen ist der Wert unsicher.',
      INSELN.includes(r.n) && 'Auf den Inseln sind Wohnungen viel teurer als auf dem Festland.',
    ),
    median: true,
  }
}
