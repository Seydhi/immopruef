// Anonyme Zählung ohne Cookies, ohne Kennung und ohne Speicherung auf dem Gerät.
// Übertragen werden nur: Ereignisname, aufgerufener Pfad (ohne Parameter) und die
// Domain, von der jemand kommt. Keine IP-Speicherung, kein Nutzerprofil.
// Beschrieben in der Datenschutzerklärung, Abschnitt "Anonyme Reichweitenzählung". Wer dort die Zählung
// ausschaltet, zählt nicht mit. Neue Namen brauchen auch einen Platz in der Datenbankfunktion track_event.
import { eingerichtet, rpc } from './supabase'
import { zaehlungAus } from './zaehlung'

export type TrackEvent =
  | 'seite'
  | 'artikel_rechner'
  | 'artikel_zum_check'
  | 'artikel_zur_analyse'
  | 'check_gestartet'
  | 'check_ergebnis'
  | 'check_zur_analyse'
  | 'erweiterung_geklickt'
  | 'start_geoeffnet'
  | 'start_geblieben'
  | 'formular_gesehen'
  | 'formular_gestartet'
  | 'inserat_eingetragen'
  | 'email_eingetragen'
  | 'zustimmung_gegeben'
  | 'bestellung_unvollstaendig'
  | 'bestellung_geklickt'
  | 'kasse_geoeffnet'
  | 'zahlung_zurueck'
  | 'hindernis'

const SEEN = new Set<string>()

function refDomain(): string {
  // Links aus der Browser-Erweiterung haben keine Herkunft und tragen deshalb eine Marke
  if (/[#&?]von=erweiterung\b/.test(window.location.href)) return 'erweiterung'
  try {
    const h = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, '') : ''
    return h === window.location.hostname.replace(/^www\./, '') ? 'intern' : h.slice(0, 80)
  } catch {
    return ''
  }
}

export function track(name: TrackEvent, path = window.location.pathname): void {
  // Nicht zählen: Prerendering, automatisierte Browser, lokale Entwicklung, wer es nicht möchte
  if (!eingerichtet || navigator.webdriver || window.location.hostname !== 'immopruef.de' || zaehlungAus()) return
  const key = name + path
  if (SEEN.has(key)) return // jedes Ereignis je Seite nur einmal pro Seitenaufruf
  SEEN.add(key)
  // keepalive: Die Zählung geht auch durch, wenn der Klick die Seite verlässt.
  void rpc('track_event', { p_name: name, p_path: path.slice(0, 120), p_ref: refDomain() }, true).catch(() => undefined)
}
