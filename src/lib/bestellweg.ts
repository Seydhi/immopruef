// Wie weit kommt jemand beim Bestellen? Gezählt wird, welcher Schritt erreicht ist, nie was jemand einträgt.
// Ein Schritt zählt je Besuch einmal und erst, wenn alle davor erreicht sind. Der Unterschied zwischen zwei
// Schritten ist damit genau die Zahl der Besuche, die dort enden. Auswertung: npm run absprung

/** In dieser Reihenfolge. Jeder Name muss auch in track.ts und in der Datenbankfunktion track_event stehen. */
export const SCHRITTE = [
  'start_geoeffnet',
  'formular_gesehen',
  'formular_gestartet',
  'inserat_eingetragen',
  'email_eingetragen',
  'zustimmung_gegeben',
  'bestellung_geklickt',
  'kasse_geoeffnet',
] as const
type Schritt = (typeof SCHRITTE)[number]

/** Womit jemand sein Inserat angibt: Link, Link von ImmoScout24 (dort erscheint ein Hinweis) oder Datei */
export type Inserat = 'link' | 'is24' | 'upload'

export interface Stand {
  gesehen: boolean
  /** Ein Feld oder ein Knopf im Formular wurde benutzt */
  angefasst: boolean
  /** null, solange kein lesbarer Link und keine Datei da ist */
  inserat: Inserat | null
  email: boolean
  zustimmung: boolean
}

/** Was im Formular steht */
export type Angaben = Pick<Stand, 'inserat' | 'email' | 'zustimmung'>

export type Hindernis =
  | 'fremder-link'
  | 'ohne-inserat'
  | 'ohne-email'
  | 'email-falsch'
  | 'ohne-zustimmung'
  | 'datei-abgelehnt'
  | 'hochladen-gescheitert'
  | 'kasse-gescheitert'

export const WEG = '/bestellung'

/** Was fehlt beim Klick auf „Bestellen“? `etwas` sagt, ob in den Feldern überhaupt etwas steht. */
export function fehlendes(s: Angaben, etwas: { inserat: boolean; email: boolean }): Hindernis[] {
  const fehlt: Hindernis[] = []
  if (!s.inserat) fehlt.push(etwas.inserat ? 'fremder-link' : 'ohne-inserat')
  if (!s.email) fehlt.push(etwas.email ? 'email-falsch' : 'ohne-email')
  if (!s.zustimmung) fehlt.push('ohne-zustimmung')
  return fehlt
}

/** Ein Besuch, vom Öffnen der Seite bis zum Schließen */
export function bestellweg(zaehle: (name: Schritt | 'zahlung_zurueck' | 'hindernis', pfad: string) => void) {
  let gezaehlt = 0
  const bis = (anzahl: number, zusatz: string | null = null) => {
    for (; gezaehlt < anzahl; gezaehlt++) zaehle(SCHRITTE[gezaehlt], gezaehlt >= 3 && zusatz ? `${WEG}/${zusatz}` : WEG)
  }
  return {
    stand(s: Stand) {
      bis(!s.gesehen && !s.angefasst ? 1 : !s.angefasst ? 2 : !s.inserat ? 3 : !s.email ? 4 : !s.zustimmung ? 5 : 6, s.inserat)
    },
    geklickt(inserat: Inserat) {
      bis(7, inserat)
    },
    kasse(inserat: Inserat, zahlungsart: string) {
      bis(8, `${inserat}/${zahlungsart}`)
    },
    /** Ohne Zahlung zurück. Der Weg bis zur Bezahlseite ist da schon gezählt, auch wenn die Seite neu geladen wurde. */
    zurueck() {
      zaehle('zahlung_zurueck', WEG)
      gezaehlt = SCHRITTE.length
    },
    hindernis(grund: Hindernis) {
      zaehle('hindernis', `${WEG}/${grund}`)
    },
  }
}
