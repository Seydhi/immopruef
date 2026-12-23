import { useEffect, useState } from 'react'
import { type Eckdaten, ladeVergleich } from '../../lib/check'
import type { Stelle, Vergleich } from '../../lib/vergleich'

export interface Vergleichsstand {
  /** Preisdaten, null solange sie laden */
  m: typeof import('../../lib/vergleich') | null
  gewaehlt: Stelle | null
  waehle: (s: Stelle) => void
  v: Vergleich | null
}

/** Liegt beim ganzen Ergebnis und nicht in der Preiskarte, weil auch der kopierte Text den Vergleich nennt */
export function useVergleich(e: Eckdaten, stellen: Stelle[], onLand: (land: string) => void): Vergleichsstand {
  const [m, setM] = useState<Vergleichsstand['m']>(null)
  const [gewaehlt, setGewaehlt] = useState<Stelle | null>(stellen.length === 1 ? stellen[0] : null)
  useEffect(() => {
    let da = true
    void ladeVergleich().then((x) => { if (da) setM(x) })
    return () => { da = false }
  }, [])
  const waehle = (s: Stelle) => { setGewaehlt(s); if (m) onLand(m.stellenLand(s)) }
  return { m, gewaehlt, waehle, v: m && gewaehlt && m.vergleiche(gewaehlt, e) }
}
