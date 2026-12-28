// Tonplan zu „Zu blöd, um ein Exposé zu checken?“ für scripts/ton-mischen.mjs
import { ADRESSE, DREI, EINS, ENDKLICK, ERLAUBT, FRAGE, HAKEN, KLICK, KNOPF, NOTE, SCHLAG, T, TEXT, WENDE, ZU_BLOED_FRAMES } from '../../src/videos/zubloed-takt.ts'

export { SCHLAG }
export const BILDER = ZU_BLOED_FRAMES

/** Name, erstes Bild, spätestes Ende, wahlweise dB. Die Fenster sind so weit, dass kein Satz beschleunigt wird */
export const SAETZE = [
  ['Zu blöd, um ein Exposé zu checken?', 1, 70], ['Kleiner Test.', T.test, 108],
  ['Liebhaberobjekt.', T.frage1 - 2, 148], ['Zum Verlieben, oder?', FRAGE[0].kreuz, 184], ['Falsch (1)', FRAGE[0].falsch + 1, 208, 2.5], ['Ihre Bank liebt es nicht.', FRAGE[0].richtig, 250],
  ['Sofort bezugsfrei.', T.frage2, 297], ['Glück gehabt?', FRAGE[1].kreuz, 325], ['Falsch (2)', FRAGE[1].falsch + 1, 347, 2.5], ['Steht leer.', FRAGE[1].richtig, 374], ['Fragen Sie mal, warum.', FRAGE[1].zusatz, 412],
  ['389.000 Euro.', T.frage3 + 1, 482], ['Der Endpreis?', FRAGE[2].kreuz, 514], ['Falsch (3)', FRAGE[2].falsch + 1, 539, 2.5], ['Eher 436.000.', FRAGE[2].richtig, 604],
  ['Null von drei.', T.note + 1, NOTE], ['Aber Sie sind nicht zu blöd.', WENDE.bloed, 724], ['Exposés wollen verkaufen.', WENDE.verkaufen, 784], ['Nicht erklären.', WENDE.erklaeren, 818],
  ['Dafür gibt es unseren Sofort-Check.', T.check + 1, 884], ['Text rein.', TEXT, KLICK - 6, 1.5], ['Fertig.', KLICK + 6, HAKEN[0] - 2], ['Drei von drei.', DREI, EINS - 2],
  ['Kostenlos.', T.ende, ADRESSE - 8], ['Auf immopruef.de/check.', ADRESSE, KNOPF - 8], ['Den Knopf finden Sie aber, oder?', KNOPF, ENDKLICK],
]

export const geraeusche = (effekt) => {
  // Tafel und Blatt
  effekt(0, 'einschlag', 2, { hall: 0.25 })
  effekt(66, 'schulglocke', -7, { hall: 0.2, dauer: 0.9 })
  effekt(T.test + 2, 'blatt', 2, { spitzeAuf: true })
  // Drei Fragen: Blatt, Kreuz, Buzzer mit Stempel, Rotstift
  FRAGE.forEach(({ ab, kreuz, falsch, richtig, zusatz }, i) => {
    if (i) effekt(ab, 'wusch', -7, { spitzeAuf: true })
    effekt(ab + 2, 'filzstift', -9, { lage: -0.2, tempo: [1, 1.07, 0.95][i] })
    effekt(kreuz, 'kritzeln', -11, { lage: -0.4, dauer: 0.35 })
    effekt(falsch, 'stempel', 0, { duck: 4 })
    effekt(falsch, 'falsch', -9, { lage: 0.15, dauer: 0.45 })
    effekt(richtig, 'kritzeln', -9, { lage: -0.2, tempo: [1, 0.95, 1.06][i], dauer: 0.5 })
    if (zusatz !== richtig) effekt(zusatz, 'kritzeln', -9, { lage: 0.1, dauer: 0.5 })
  })
  effekt(FRAGE[2].richtig + 34, 'kasse', -6, { lage: 0.2 })
  // Setzen, sechs
  effekt(T.note, 'wusch', -7, { spitzeAuf: true })
  effekt(NOTE, 'einschlag', 4, { hall: 0.3 })
  effekt(NOTE, 'stempel', 2)
  effekt(NOTE + 10, 'ups', -5, { lage: 0.2, tempo: 1.35, dauer: 0.8 })
  // Zerknüllt und weg damit
  effekt(T.wende - 3, 'zerknuellen', 0, { dauer: 0.7 })
  effekt(T.wende + 14, 'wusch', -5, { lage: 0.4, spitzeAuf: true })
  effekt(WENDE.verkaufen, 'kritzeln', -13, { lage: -0.2, dauer: 0.6 })
  effekt(WENDE.erklaeren + 12, 'filzstift', -6, { lage: 0.3 })
  // Hilfsmittel erlaubt, Text einfügen, Tipp auf den Knopf, drei Haken
  effekt(T.check + 4, 'wusch', -8, { spitzeAuf: true })
  effekt(ERLAUBT - 8, 'filzstift', -9, { lage: 0.1 })
  effekt(TEXT, 'mausklick', -3)
  effekt(TEXT + 3, 'blatt', -9, { spitzeAuf: true })
  effekt(KLICK - 1, 'spannung', -8, { endetAuf: true, dauer: 2.4 })
  effekt(KLICK, 'mausklick', 5)
  effekt(KLICK + 2, 'einschlag', 1, { hall: 0.3 })
  HAKEN.forEach((b, i) => effekt(b, 'richtig', -3, { lage: -0.2 + i * 0.2, tempo: 2 ** ((i * 2) / 12), dauer: 0.6 }))
  effekt(DREI, 'stempel', 0, { duck: 3 })
  effekt(EINS, 'einschlag', 1, { hall: 0.2 })
  effekt(EINS, 'glocke', -8, { hall: 0.3 })
  // Schluss
  effekt(T.ende, 'stempel', -3, { duck: 2 })
  effekt(ADRESSE, 'wusch', -9, { spitzeAuf: true })
  effekt(ENDKLICK, 'mausklick', 6)
  effekt(ENDKLICK + 3, 'glocke', -7, { hall: 0.4 })
}

/** Musik musik-quiz-b, Einsatz = Schlag 8: Ticken bis Schlag -1, Groove 0 bis 24, zweiter Teil ab 64, Schlusstöne bei 24 und 80 */
export const musik = (spiele) => {
  const s = (bild) => bild / SCHLAG
  spiele(0, -8, 3, 14, { hall: 0 })                                 // Uhr tickt unter der Frage
  spiele(3, -1, 5, 0, { hall: 0 })                                  // Auftakt, erster Takt
  spiele(8, 0, s(NOTE) - 8 + 2, 0)                                  // Groove bis zum Schlusston auf der Sechs
  spiele(s(KLICK) - 9, -8, 8, 12, { hall: 0 })                      // die Uhr tickt weiter
  spiele(s(KLICK) - 1, 63, 17, 1, { hall: 0 })                      // Auftakt, voller Beat ab dem Tipp auf den Knopf
  spiele(s(ENDKLICK), 80, 2.5, 1)                                   // Schlusston auf dem letzten Klick
}
