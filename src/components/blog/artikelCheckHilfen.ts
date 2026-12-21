// Zählung und Zahlenformate für die Rechner in den Ratgeberartikeln
import { eur } from '../../lib/kaufnebenkosten'
import { track } from '../../lib/track'

/** Setzt den Wert und zählt einmal je Seitenaufruf, dass der Rechner benutzt wurde. */
export function mitZaehlung<T>(setzen: (wert: T) => void) {
  return (wert: T) => {
    track('artikel_rechner')
    setzen(wert)
  }
}

export const jeQm = (n: number) =>
  `${n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}\u00a0€/m²`

export const prozent = (n: number, stellen = 2) =>
  `${n.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen })}\u00a0%`

export const centgenau = (n: number) => n.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })

export const tausend = (n: number) => eur(Math.round(n / 1000) * 1000)
export const hundert = (n: number) => eur(Math.round(n / 100) * 100)

/** „240 bis 360 €“: die Einheit steht nur einmal */
export const spanne = (von: number, bis: number) => `${Math.round(von).toLocaleString('de-DE')} bis ${eur(bis)}`
