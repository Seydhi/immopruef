// Takt des Reels „Bitte nicht klicken“: Bild (NichtKlicken.tsx) und Ton (scripts/ton-nichtklicken.mjs) richten sich beide danach.
// 80 Schläge je Minute, bei 30 Bildern je Sekunde also 22,5 Bilder je Schlag.
export const SCHLAG = 22.5

const LAENGE = { bad: 3, knopf: 3, klartext: 8, preis: 3, eimer: 3, fehlt: 3, fragen: 4, ende: 5 }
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

/** Eine Floskel dauert zwei Schläge: erst lesen, dann der Strich, dann der Rotstift */
export const FLOSKEL = 2 * SCHLAG
export const STRICH = 14, SCHRIFT = 19

/** Zeitpunkte innerhalb der Szenen */
export const AB = { zettel: 22, aha: 45, pfeil: 9, ehrlich: 14, klick: 45, nachgerechnet: 11, teurer: 24, kreis: 16, inklusive: 23, luecke: 4, ups: 34, kopieren: 11, antworten: 45, endklick: 56 }
