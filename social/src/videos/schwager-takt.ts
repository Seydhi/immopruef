// Takt des Reels „Schwager“: Bild (Schwager.tsx) und Ton (scripts/ton-plaene/schwager.mjs) richten sich beide danach.
// 90 Schläge je Minute, bei 30 Bildern je Sekunde also 20 Bilder je Schlag. Alle Zeitpunkte sind Bilder ab Beginn des Videos.
export const SCHLAG = 20

/** Erstes Bild jeder Szene, immer auf einem Schlag */
export const T = { chat: 0, haus: 160, bericht: 260, potenzial: 460, tipp: 580 }
export type Szene = keyof typeof T
export const SCHWAGER_FRAMES = 838

const namen = Object.keys(T) as Szene[]
/** Länge jeder Szene */
export const DAUER = Object.fromEntries(namen.map((n, i) => [n, (i + 1 < namen.length ? T[namen[i + 1]] : SCHWAGER_FRAMES) - T[n]])) as Record<Szene, number>

/** „Alter!“, „Du Idiot!“, „Kannst wieder kein“, „Exposé lesen,“, „wa?“, dann ist die Sprachnachricht zu Ende. Jedes Schild kommt mit seinem Wort */
export const ALTER = 2, DU = 27, KANNST = 78, LESEN = 103, WA = 128, MEMO_ENDE = 140
export const TRAUM = 168, GUCK = 213
/** Drei Funde im Bericht, zum dritten gehört noch die Gesamtsumme */
export const FUND = [262, 313, 381], SUMME = 431
/** „Viel Potenzial?“, „Ja.“, „Für den Handwerker!“ */
export const POTENZIAL = 467, JA = 512, HANDWERKER = 532
/** Schluss im Chat: Rat, Link, Adresse, „kostet nix“, Rückfrage, Musik stoppt, Antwort, letzter Ton */
export const RAT = 582, LINK = 618, ADRESSE = 630, NIX = 710, FRAGE = 752, STOPP = 760, ANTWORT = 780, SCHLUSS = 810
