// Takt des Reels „Bitte nicht klicken“: Bild (NichtKlicken.tsx) und Ton (scripts/ton-mischen.mjs) richten sich beide danach.
// 80 Schläge je Minute, bei 30 Bildern je Sekunde also 22,5 Bilder je Schlag.
export const SCHLAG = 22.5

/** Schläge je Floskel: erst lesen, dann der Strich, dann der Rotstift. Lange Sätze des Sprechers brauchen mehr Platz */
const FLOSKEL_SCHLAEGE = [2.5, 2, 2, 2.5]
/** Szenen in Schlägen, so lang, dass der Sprecher zwischen den Sätzen rund 0,4 Sekunden Luft hat */
const LAENGE = { bad: 3.5, knopf: 3, klartext: FLOSKEL_SCHLAEGE.reduce((a, n) => a + n), preis: 4, eimer: 3, fehlt: 3, fragen: 4, ende: 5.5 }
export type Szene = keyof typeof LAENGE

/** Erstes Bild jeder Szene */
export const T = {} as Record<Szene, number>
/** Länge jeder Szene in Bildern */
export const DAUER = {} as Record<Szene, number>
let schlag = 0
for (const [name, laenge] of Object.entries(LAENGE) as [Szene, number][]) {
  T[name] = Math.round(schlag * SCHLAG)
  schlag += laenge
  DAUER[name] = Math.round(schlag * SCHLAG) - T[name]
}
export const NICHT_KLICKEN_FRAMES = Math.round(schlag * SCHLAG)

/** Erstes Bild jeder Floskel innerhalb der Szene, am Ende steht das Ende der letzten */
export const FLOSKEL = [0, 1, 2, 3, 4].map((i) => Math.round((LAENGE.bad + LAENGE.knopf + FLOSKEL_SCHLAEGE.slice(0, i).reduce((a, n) => a + n, 0)) * SCHLAG) - T.klartext)
export const STRICH = 14, SCHRIFT = 19

/** Zeitpunkte innerhalb der Szenen */
export const AB = { zettel: 22, aha: 50, pfeil: 9, ehrlich: 14, klick: 45, nachgerechnet: 11, teurer: 34, kreis: 16, inklusive: 23, luecke: 4, ups: 34, kopieren: 11, antworten: 38, duerfen: 22, endklick: 67 }
