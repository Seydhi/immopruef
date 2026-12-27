// Takt des Reels „Zu blöd, um ein Exposé zu checken?“: Bild (ZuBloed.tsx) und Ton (scripts/ton-plaene/zubloed.mjs) richten sich beide danach.
// 90 Schläge je Minute, bei 30 Bildern je Sekunde also 20 Bilder je Schlag. Alle Zeitpunkte sind Bilder ab Beginn des Videos.
export const SCHLAG = 20

/** Erstes Bild jeder Szene */
export const T = { tafel: 0, test: 80, frage1: 120, frage2: 260, frage3: 420, note: 610, wende: 670, klick: 820, ende: 1050 }
export type Szene = keyof typeof T
export const ZU_BLOED_FRAMES = 1190

const namen = Object.keys(T) as Szene[]
/** Länge jeder Szene */
export const DAUER = Object.fromEntries(namen.map((n, i) => [n, (i + 1 < namen.length ? T[namen[i + 1]] : ZU_BLOED_FRAMES) - T[n]])) as Record<Szene, number>

/** Je Frage: Kreuz mit dem Kugelschreiber, Stempel „Falsch“, richtige Antwort, Zusatz mit dem Rotstift */
export const FRAGE = [
  { ab: T.frage1, kreuz: 152, falsch: 190, richtig: 211, zusatz: 211 },
  { ab: T.frage2, kreuz: 301, falsch: 330, richtig: 349, zusatz: 379 },
  { ab: T.frage3, kreuz: 485, falsch: 520, richtig: 542, zusatz: 542 },
]
export const NOTE = 640, WENDE = { bloed: 672, verkaufen: 731, erklaeren: 783 }, ERLAUBT = 838, KLICK = 900, HAKEN = [930, 950, 980], DREI = 990, EINS = 1020, KNOPF = 1079, ENDKLICK = 1140
