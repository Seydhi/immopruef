// Tonplan zu „Du Idiot!“ (Schwager Ralf) für scripts/ton-mischen.mjs
import { ADRESSE, ANTWORT, DU, FRAGE, FUND, GUCK, HANDWERKER, IDIOT, JA, KANNST, LINK, NIX, POTENZIAL, RAT, SCHLAG, SCHWAGER_FRAMES, SUMME, T, TRAUM, WA } from '../../src/videos/schwager-takt.ts'

export { SCHLAG }
export const BILDER = SCHWAGER_FRAMES

/** Name, erstes Bild, spätestes Ende, wahlweise dB. Die Fenster sind so weit, dass kein Satz beschleunigt wird */
export const SAETZE = [
  ['Alter, du Idiot!', IDIOT, KANNST - 2, 1.5], ['Kannst wieder kein Exposé lesen, wa?', KANNST, T.haus - 2, 1],
  ['Traumhaus?', TRAUM, GUCK - 4], ['Guck mal in den Bericht!', GUCK, T.bericht - 2],
  ['Energieklasse G.', FUND[0], FUND[1] - 4], ['27 Prozent über dem Schnitt.', FUND[1], FUND[2] - 4], ['Und 105.000 Euro Sanierung!', FUND[2], T.potenzial - 2],
  ['Viel Potenzial?', POTENZIAL, JA - 4], ['Ja.', JA, HANDWERKER - 1], ['Für den Handwerker!', HANDWERKER, T.tipp],
  ['Nächstes Mal erst prüfen.', RAT, ADRESSE - 6], ['Immoprüf Punkt DE, Schrägstrich Check.', ADRESSE, NIX - 6], ['Der Sofort-Check kostet nix.', NIX, FRAGE], ['Frag nicht.', ANTWORT, SCHWAGER_FRAMES - 4],
]

export const geraeusche = (effekt) => {
  // Chat: Nachricht ploppt, Wutausbruch
  effekt(0, 'nachricht', -2)
  effekt(DU, 'einschlag', 1, { hall: 0.25 })
  effekt(KANNST, 'wusch', -12, { spitzeAuf: true })
  effekt(WA, 'einschlag', -4, { hall: 0.2 })
  // Gewitter über dem Traumhaus
  effekt(T.haus, 'donner', 3, { hall: 0.2, dauer: 2.6 })
  effekt(GUCK, 'blatt', -8, { spitzeAuf: true })
  // Bericht: jeder Fund ein Treffer
  effekt(T.bericht, 'wusch', -6, { spitzeAuf: true })
  effekt(FUND[0] + 8, 'filzstift', -9, { lage: 0.2 })
  effekt(FUND[1], 'stempel', -4, { duck: 3 })
  effekt(FUND[1] + 6, 'filzstift', -10, { lage: 0.1, tempo: 1.07 })
  effekt(FUND[2] - 14, 'wusch', -10, { spitzeAuf: true })
  effekt(FUND[2], 'stempel', -4, { duck: 3 })
  effekt(SUMME, 'kasse', -4, { lage: 0.15 })
  // Potenzial, mit Rotstift übersetzt
  effekt(T.potenzial, 'blatt', -3, { spitzeAuf: true })
  effekt(POTENZIAL + 6, 'kritzeln', -9, { lage: -0.1, dauer: 0.5 })
  effekt(JA, 'filzstift', -8, { lage: -0.3 })
  effekt(HANDWERKER, 'kritzeln', -9, { lage: 0.1, dauer: 0.6 })
  effekt(HANDWERKER + 22, 'einschlag', 0, { hall: 0.3 })
  // Zurück im Chat
  effekt(T.tipp, 'nachricht', -4)
  effekt(LINK, 'nachricht', -1)
  effekt(ADRESSE + 2, 'glocke', -12, { hall: 0.3 })
  effekt(NIX, 'stempel', -4, { duck: 2 })
  effekt(FRAGE, 'nachricht', 0, { tempo: 0.9 })
  effekt(ANTWORT - 6, 'nachricht', -2)
}

/** Musik musik-tuba-a, Einsatz = Schlag 16: davor schleicht nur die Tuba mit Fingerschnipsen, ab dem Einsatz voller Beat, Schlusston bei Schlag 45,5 */
export const musik = (spiele) => {
  const s = (bild) => bild / SCHLAG
  spiele(0, -s(T.bericht), s(T.bericht), 13, { hall: 0 })                            // Tuba schleicht unter der Sprachnachricht
  spiele(s(T.bericht), 0, s(T.potenzial) - s(T.bericht), 0, { hall: 0.5 })           // voller Beat unter dem Bericht
  spiele(s(JA) - 0.2, 12, s(T.tipp) - s(JA), 0, { hall: 0.4 })                       // kurz Stille vor „Ja.“
  spiele(s(T.tipp), 16, s(FRAGE) - s(T.tipp), -2, { hall: 0.4 })                     // Beat unter der Adresse
}
