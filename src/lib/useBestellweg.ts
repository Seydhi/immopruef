import { useEffect, useState, type RefObject } from 'react'
import { WEG, bestellweg, type Angaben } from './bestellweg'
import { track } from './track'

/** Gilt für den ganzen Besuch, auch wenn jemand zwischendurch eine andere Seite öffnet. */
export const weg = bestellweg(track)

/** Beobachtet das Bestellformular und zählt, wie weit jemand kommt. `zurueck` = kommt gerade von der Bezahlseite. */
export function useBestellweg(formular: RefObject<HTMLElement | null>, { inserat, email, zustimmung }: Angaben, zurueck: boolean) {
  const [gesehen, setGesehen] = useState(false)
  const [benutzt, setBenutzt] = useState(false)
  const angefasst = benutzt || inserat === 'upload' // Dateien kann man auch ohne Klick hineinziehen

  useEffect(() => {
    if (zurueck) return weg.zurueck()
    const t = setTimeout(() => { if (!document.hidden) track('start_geblieben', WEG) }, 10_000)
    return () => clearTimeout(t)
  }, [zurueck])

  useEffect(() => {
    weg.stand({ gesehen, angefasst, inserat, email, zustimmung })
  }, [gesehen, angefasst, inserat, email, zustimmung])

  useEffect(() => {
    const f = formular.current
    if (!f) return
    // Gesehen heißt: eine Sekunde lang gut im Bild. Schnelles Vorbeiscrollen zählt nicht.
    let t: number | undefined
    const blick = new IntersectionObserver(([e]) => {
      window.clearTimeout(t)
      if (e.isIntersecting) t = window.setTimeout(() => setGesehen(true), 1000)
    }, { rootMargin: '0px 0px -30% 0px' })
    blick.observe(f)
    const beiFokus = (e: FocusEvent) => { if (e.target instanceof HTMLInputElement) setBenutzt(true) }
    const beiKlick = (e: MouseEvent) => { if (e.target instanceof Element && e.target.closest('button, [role="button"]')) setBenutzt(true) }
    f.addEventListener('focusin', beiFokus)
    f.addEventListener('click', beiKlick)
    return () => {
      window.clearTimeout(t)
      blick.disconnect()
      f.removeEventListener('focusin', beiFokus)
      f.removeEventListener('click', beiKlick)
    }
  }, [formular])
}
