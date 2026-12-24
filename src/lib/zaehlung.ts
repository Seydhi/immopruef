// „Nicht mitzählen“: Wer das in der Datenschutzerklärung wählt, zählt auf diesem Gerät nicht mehr mit.
// Auch für uns selbst gedacht, damit eigene Besuche nicht als abgesprungene Kunden dastehen.
const SCHLUESSEL = 'immopruef:nicht-zaehlen'
type Speicher = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

/** Der Zugriff scheitert, wenn der Browser das Speichern verbietet. */
export function zaehlungAus(speicher?: Speicher): boolean {
  try {
    return (speicher ?? window.localStorage).getItem(SCHLUESSEL) !== null
  } catch {
    return false
  }
}

/** Gibt zurück, was danach wirklich gilt: true = dieses Gerät wird nicht gezählt */
export function schalteZaehlung(aus: boolean, speicher?: Speicher): boolean {
  try {
    const s = speicher ?? window.localStorage
    if (aus) s.setItem(SCHLUESSEL, '1')
    else s.removeItem(SCHLUESSEL)
  } catch {
    // Speichern verboten: Es bleibt, wie es war.
  }
  return zaehlungAus(speicher)
}
