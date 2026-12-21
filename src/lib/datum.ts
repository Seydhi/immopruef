const MONATE: Record<string, string> = {
  Januar: '01', Februar: '02', März: '03', April: '04', Mai: '05', Juni: '06',
  Juli: '07', August: '08', September: '09', Oktober: '10', November: '11', Dezember: '12',
}

/**
 * "2026-12-21" → "2026-12-21T00:00:00+01:00", also Mitternacht deutscher Zeit. So liegt der
 * Zeitpunkt nie in der Zukunft (Google: keine Daten in der Zukunft angeben).
 * Gleiche Regel wie in scripts/artikel.mjs für den Feed.
 */
export function mitternacht(iso: string): string {
  const [jahr, monat, tag] = iso.split('-').map(Number)
  const letzterSonntag = (m: number) => 31 - new Date(Date.UTC(jahr, m - 1, 31)).getUTCDay()
  const sommerzeit = (monat > 3 && monat < 10) || (monat === 3 && tag > letzterSonntag(3)) || (monat === 10 && tag <= letzterSonntag(10))
  return `${iso}T00:00:00${sommerzeit ? '+02:00' : '+01:00'}`
}

/** Letzte Änderung unter mehreren Artikeln, für Übersichtsseiten (gleiche Regel wie in scripts/sitemap.mjs) */
export function neuesteAenderung(artikel: { date: string; updated?: string }[]): string | undefined {
  return artikel.map((a) => germanDateToIso(a.updated ?? a.date)).sort().at(-1)
}

/** "11. April 2026" → "2026-04-11T00:00:00+02:00" für Schema.org */
export function germanDateToIso(date: string): string {
  const m = date.match(/(\d+)\.\s*([A-Za-zäöüÄÖÜ]+)\s*(\d{4})/)
  if (!m || !MONATE[m[2]]) {
    // Festes Datum statt „heute“, sonst wechselt der Wert bei jedem Aufruf
    console.warn(`Datum nicht lesbar: "${date}", verwende 2026-01-01`)
    return mitternacht('2026-01-01')
  }
  return mitternacht(`${m[3]}-${MONATE[m[2]]}-${m[1].padStart(2, '0')}`)
}
