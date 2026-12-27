// Tonplan zu „Bitte nicht klicken“ für scripts/ton-mischen.mjs
import { AB, FLOSKEL, NICHT_KLICKEN_FRAMES, SCHLAG, SCHRIFT, STRICH, T } from '../../src/videos/nichtklicken-takt.ts'

export { SCHLAG }
export const BILDER = NICHT_KLICKEN_FRAMES

// ---------- Stimme: jeder Satz landet auf seinem Text im Bild. Name, erstes Bild, spätestes Ende, wahlweise dB

const klick = T.knopf + AB.klick, rot = (i) => T.klartext + FLOSKEL[i] + SCHRIFT - 3

export const SAETZE = [
  ['Für das hier?', T.bad + 12, T.bad + 46], ['Aha.', T.bad + 54, T.knopf - 3, 2], ['Bitte nicht klicken.', T.knopf + 6, klick - 3],
  ['Der Handwerker sind Sie.', rot(0) - 3, rot(1) - 10], ['Viel zu tun.', rot(1), rot(2) - 10, 3], ['Ohrstöpsel mitbringen?', rot(2), rot(3) - 12], ['Bitte nicht nachrechnen.', rot(3) - 2, T.preis - 4],
  ['Zu spät.', T.preis + 6, T.preis + AB.teurer - 3, 1.5], ['43 Prozent teurer.', T.preis + AB.teurer + 6, T.eimer, -1.5], ['Der Eimer ist inklusive.', T.eimer + 10, T.fehlt - 13],
  ['Und was fehlt?', T.fehlt + 2, T.fehlt + AB.ups - 6], ['Ups.', T.fehlt + AB.ups + 2, T.fragen - 3, 1.5], ['Viel Spaß beim Antworten!', T.fragen + AB.antworten - 2, T.ende - 8],
  ['Okay.', T.ende + 1, T.ende + 19, 2], ['Jetzt dürfen Sie klicken.', T.ende + AB.duerfen + 5, T.ende + AB.endklick - 3],
]

/** Geräusche. stimmdatei: Es wird gesprochen, dann sind einige leiser */
export const geraeusche = (effekt, stimmdatei) => {
  // Das Bad: Einschlag, Tropfen in den Eimer
  effekt(0, 'einschlag', 4, { hall: 0.25 })
  effekt(T.bad + 8, 'tropfen', -3, { lage: 0.3, hall: 0.5, dauer: 2.2 })
  effekt(T.bad + AB.zettel, 'stempel', 0)
  effekt(T.bad + AB.aha, 'kritzeln', -6, { lage: 0.2, dauer: 0.45 })
  // Der Knopf: Spannung, die genau beim Klick abreißt
  effekt(T.knopf, 'stempel', 2)
  effekt(T.knopf + AB.pfeil - 5, 'filzstift', -4, { lage: 0.4 })
  effekt(T.knopf + AB.ehrlich, 'kritzeln', -4, { lage: -0.3, dauer: 0.6 })
  effekt(klick - 1, 'spannung', -2, { endetAuf: true, dauer: 2.4 })
  effekt(klick, 'mausklick', 5)
  effekt(klick + 2, 'einschlag', 3, { hall: 0.3 })
  effekt(klick + 12, 'wusch', 0, { spitzeAuf: true })
  // Rotstift: jede Floskel landet, wird gestrichen und übersetzt
  for (let i = 0; i < 4; i++) {
    const b = T.klartext + FLOSKEL[i]
    effekt(b, 'stempel', 0, { duck: 3 })
    effekt(b + STRICH, 'filzstift', stimmdatei ? -1 : 2, { lage: 0.2, tempo: [1, 1.06, 0.95, 1.1][i], duck: 4 })
    effekt(b + SCHRIFT, 'kritzeln', stimmdatei ? -5 : -2, { lage: -0.2, tempo: [1, 0.95, 1.07, 1][i], dauer: 0.45 })
  }
  // Der Preis
  effekt(T.preis, 'einschlag', stimmdatei ? 0 : 3, { duck: 5 })
  effekt(T.preis + AB.nachgerechnet, 'stempel', stimmdatei ? -4 : 0, { duck: 2 })
  effekt(T.preis + AB.teurer, 'kasse', 3, { duck: 6 })
  effekt(T.preis + AB.teurer, 'einschlag', 0)
  // Der Eimer: Musik weg, Eimer fällt, Tusch
  effekt(T.eimer + 2, 'tropfen', -5, { lage: 0.3, hall: 0.6, dauer: 0.7 })
  effekt(T.eimer + 9, 'stempel', 0)
  effekt(T.eimer + AB.kreis, 'eimer', -1, { lage: -0.15, hall: 0.2, dauer: 0.7 })
  effekt(T.fehlt - 12, 'tusch', 2, { hall: 0.1, dauer: 1.1 })
  // Was fehlt: fünf Stempel, dann „Ups“
  for (let i = 0; i < 5; i++) effekt(T.fehlt + (i + 1) * AB.luecke, 'stempel', stimmdatei ? -3 : 1, { lage: -0.2 + i * 0.1, tempo: 2 ** (i / 12), dauer: 0.16, duck: 2 })
  effekt(T.fehlt + AB.ups + (stimmdatei ? 16 : 0), 'ups', -2, { lage: 0.25, tempo: 1.2, duck: 7 })
  // Die Fragen
  effekt(T.fragen + AB.kopieren, 'mausklick', 5, { duck: 4 })
  effekt(T.fragen + AB.kopieren + 7, 'wusch', -1, { spitzeAuf: true })
  effekt(T.fragen + AB.antworten, 'stempel', 2, { duck: 3 })
  effekt(T.fragen + AB.antworten + 3, 'kritzeln', -2, { lage: -0.1, dauer: 0.6 })
  // Schluss: „Jetzt dürfen Sie klicken.“ Klick, Musik aus, Glocke
  effekt(T.ende, 'einschlag', 3, { duck: 5 })
  effekt(T.ende + AB.endklick, 'mausklick', 6)
  effekt(T.ende + AB.endklick + 3, 'glocke', -7, { hall: 0.4 })
}

/** Musik: Schlag im Bild, Schläge nach dem Einsatz der Musik, Länge in Schlägen, dB */
export const musik = (spiele) => {
  const schlag = (bild) => bild / SCHLAG
  spiele(0, -1 - schlag(klick), schlag(klick), 3, { hall: 0 })                             // Vorspiel bis zum Klick
  spiele(schlag(klick), -1, schlag(T.eimer - klick), 0)                    // Auftakt auf dem Klick, voller Beat ab der ersten Floskel, Schluss beim Eimer
  spiele(schlag(T.fehlt), 12, 10, 0)                                       // zurück bis zum Schlussschlag vor „Jetzt dürfen Sie klicken“
}
