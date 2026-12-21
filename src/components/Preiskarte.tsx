import { memo, useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { FARBEN } from '../lib/orte'

/** Aus scripts/karte.mjs: Pfade und Mittelpunkte je Fläche, dazu die Grenzen der größeren Gebiete */
export interface KartenDaten { b: number; h: number; grenzen: string; flaechen: string[]; mitte: number[][] }

/** stufen: je Fläche der Index in FARBEN, -1 = kein Wert */
const Flaechen = memo(function Flaechen({ karte, stufen, muster }: { karte: KartenDaten; stufen: number[]; muster: string }) {
  return (
    <g stroke="#fff" strokeWidth="1" strokeLinejoin="round">
      {karte.flaechen.map((d, i) => <path key={i} data-i={i} d={d} fill={stufen[i] < 0 ? `url(#${muster})` : FARBEN[stufen[i]]} />)}
    </g>
  )
})

/**
 * Landkarte mit Preisstufen. Wer sie nicht sehen kann, findet dieselben Werte
 * in den Tabellen der Seite; darauf muss `beschreibung` hinweisen.
 */
export default function Preiskarte({ karte, stufen, legende, titel, beschreibung, staedte, gewaehlt, onWahl, tipp }: {
  karte: KartenDaten
  stufen: number[]
  legende: string[]
  titel: string
  beschreibung: string
  /** Fläche → Beschriftung; `klein` = am Handy ausblenden */
  staedte: { i: number; name: string; klein?: boolean }[]
  gewaehlt: number[]
  onWahl: (flaeche: number) => void
  tipp: (flaeche: number) => ReactNode
}) {
  const muster = useId()
  const rahmen = useRef<HTMLDivElement>(null)
  const [zeiger, setZeiger] = useState<{ i: number; x: number; y: number; breit: number } | null>(null)
  const flaecheAn = (e: { target: EventTarget }) => {
    const i = (e.target as Element).getAttribute?.('data-i')
    return i === null || i === undefined ? null : Number(i)
  }
  const bewegt = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const i = flaecheAn(e), r = rahmen.current!.getBoundingClientRect()
    setZeiger(i === null ? null : { i, x: e.clientX - r.left, y: e.clientY - r.top, breit: r.width })
  }

  return (
    <div>
      <div ref={rahmen} className="relative" onPointerMove={bewegt} onPointerLeave={() => setZeiger(null)}>
        <svg
          viewBox={`-6 -6 ${karte.b + 12} ${karte.h + 12}`}
          role="img"
          aria-label={beschreibung}
          className="w-full h-auto cursor-pointer select-none"
          onClick={(e) => { const i = flaecheAn(e); if (i !== null) onWahl(i) }}
        >
          <defs>
            <pattern id={muster} width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="9" height="9" fill="#f5f2eb" />
              <rect width="3" height="9" fill="#cfcabd" />
            </pattern>
          </defs>
          <Flaechen karte={karte} stufen={stufen} muster={muster} />
          <g pointerEvents="none" fill="none">
            <path d={karte.grenzen} stroke="#fff" strokeWidth="3" strokeLinejoin="round" />
            {zeiger && <path d={karte.flaechen[zeiger.i]} stroke="#1a1a18" strokeWidth="3" strokeLinejoin="round" />}
            {gewaehlt.length > 0 && <path d={gewaehlt.map((i) => karte.flaechen[i]).join('')} stroke="#b8975a" strokeWidth="6" strokeLinejoin="round" />}
            <g fill="#1a1a18" stroke="#fff" strokeWidth="6" strokeLinejoin="round" paintOrder="stroke" textAnchor="middle" className="text-[34px] sm:text-[20px] font-medium">
              {staedte.map(({ i, name, klein }) => (
                <text key={name} x={karte.mitte[i][0]} y={karte.mitte[i][1]} dy="0.35em" className={klein ? 'hidden sm:inline' : undefined}>{name}</text>
              ))}
            </g>
          </g>
        </svg>
        {zeiger && (
          <div
            className="absolute z-10 pointer-events-none bg-white border border-ink/15 rounded-lg shadow-md px-3 py-2 text-[13px] leading-snug w-52"
            style={{ left: Math.min(Math.max(zeiger.x + 14, 0), zeiger.breit - 210), top: zeiger.y + 18 }}
          >
            {tipp(zeiger.i)}
          </div>
        )}
      </div>
      <div className="mt-3">
        <div className="text-[12px] text-ink-mid mb-1.5">{titel}</div>
        <ul className="grid grid-cols-2 min-[420px]:grid-cols-4 gap-x-3 gap-y-1 text-[12px] text-ink-mid tabular-nums">
          {legende.map((l, i) => (
            <li key={l} className="flex items-center gap-1.5">
              <span className="inline-block w-3.5 h-3.5 rounded-sm shrink-0" style={{ background: FARBEN[i] }} />{l}
            </li>
          ))}
          <li className="flex items-center gap-1.5">
            <span className="inline-block w-3.5 h-3.5 rounded-sm shrink-0 border border-ink/15" style={{ background: 'repeating-linear-gradient(45deg,#cfcabd 0 2px,#f5f2eb 2px 5px)' }} />kein Wert
          </li>
        </ul>
      </div>
    </div>
  )
}

/** Inhalt des Hinweisfelds neben dem Mauszeiger */
export function Kartentipp({ name, gebiet, wert, zusatz }: { name: string; gebiet?: string; wert: string; zusatz?: string }) {
  return (
    <>
      <div className="font-semibold text-ink">{name}</div>
      {gebiet && <div className="text-ink-light text-[12px]">{gebiet}</div>}
      <div className="text-ink mt-1 tabular-nums">{wert}</div>
      {zusatz && <div className="text-ink-mid text-[12px]">{zusatz}</div>}
    </>
  )
}
