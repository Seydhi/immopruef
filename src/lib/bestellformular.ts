// Merkt sich die Eingaben im Bestellformular, solange jemand auf der Bezahlseite ist. Wer dort umkehrt,
// zum Beispiel um eine andere Zahlungsart zu wählen, muss nichts neu eintippen.
// Der Speicher gehört zum Browser-Tab und ist weg, sobald man ihn schließt (Datenschutzerklärung, Abschnitt 8).
// Die beiden Zustimmungen gehören nicht dazu, die gibt man vor jeder Bestellung neu.
import { PACKAGE_CONFIG } from './preise.ts'
import type { Package } from './types.ts'

export type Zahlungsart = 'paypal' | 'andere'

export interface Eingaben {
  paket: Package
  links: string[]
  eingabe: 'link' | 'upload'
  email: string
  eigenkapital: string
  haushaltsnetto: string
  nutzung: '' | 'selbstnutzung' | 'vermietung'
  zahlungsart: Zahlungsart
}

type Speicher = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>
const SCHLUESSEL = 'immopruef:formular'

/** Der Zugriff scheitert, wenn der Browser das Speichern verbietet. Dann geht es ohne weiter. */
function versuche<T>(zugriff: () => T): T | null {
  try {
    return zugriff()
  } catch {
    return null
  }
}

/**
 * Kommt jemand von der Bezahlseite zurück? Entweder über ihren Pfeil, das steht in der Adresse, oder über
 * „Zurück“ im Browser, wenn der die Seite dabei neu lädt. Das tun viele Browser in Apps wie Instagram.
 */
export function vonDerKasseZurueck(adresse: string, navigation?: string): boolean {
  return /[?&]payment=cancelled\b/.test(adresse) || navigation === 'back_forward'
}

export function formularMerken(e: Eingaben, speicher?: Speicher): void {
  const { paket, links, eingabe, email, eigenkapital, haushaltsnetto, nutzung, zahlungsart } = e
  versuche(() => (speicher ?? window.sessionStorage).setItem(SCHLUESSEL, JSON.stringify({ paket, links, eingabe, email, eigenkapital, haushaltsnetto, nutzung, zahlungsart })))
}

export function formularVergessen(speicher?: Speicher): void {
  versuche(() => (speicher ?? window.sessionStorage).removeItem(SCHLUESSEL))
}

export function gemerktesFormular(speicher?: Speicher): Eingaben | null {
  const roh = versuche(() => JSON.parse((speicher ?? window.sessionStorage).getItem(SCHLUESSEL) ?? 'null') as Record<string, unknown> | null)
  if (!roh || typeof roh.paket !== 'string' || !Object.hasOwn(PACKAGE_CONFIG, roh.paket)) return null
  const paket = roh.paket as Package
  const text = (wert: unknown) => (typeof wert === 'string' ? wert : '')
  const links: unknown[] = Array.isArray(roh.links) ? roh.links : []
  return {
    paket,
    links: Array.from({ length: PACKAGE_CONFIG[paket].urls }, (_, i) => text(links[i])),
    eingabe: roh.eingabe === 'upload' ? 'upload' : 'link',
    email: text(roh.email),
    eigenkapital: text(roh.eigenkapital),
    haushaltsnetto: text(roh.haushaltsnetto),
    nutzung: roh.nutzung === 'selbstnutzung' || roh.nutzung === 'vermietung' ? roh.nutzung : '',
    zahlungsart: roh.zahlungsart === 'paypal' ? 'paypal' : 'andere',
  }
}
