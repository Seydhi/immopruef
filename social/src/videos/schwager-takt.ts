// Takt des Reels „Schwager“: Bild (Schwager.tsx) und Ton (scripts/ton-plaene/schwager.mjs) richten sich beide danach.
// 90 Schläge je Minute, bei 30 Bildern je Sekunde also 20 Bilder je Schlag. Alle Zeitpunkte sind Bilder ab Beginn des Videos.
export const SCHLAG = 20

/** Erstes Bild jeder Szene, immer auf einem Schlag */
export const T = { chat: 0, haus: 140, bericht: 240, potenzial: 440, tipp: 560 }
export type Szene = keyof typeof T
export const SCHWAGER_FRAMES = 818

const namen = Object.keys(T) as Szene[]
/** Länge jeder Szene */
export const DAUER = Object.fromEntries(namen.map((n, i) => [n, (i + 1 < namen.length ? T[namen[i + 1]] : SCHWAGER_FRAMES) - T[n]])) as Record<Szene, number>

/** „Alter, du Idiot!“ (IDIOT = das Schild, DU = das Wort), „Kannst wieder kein“, „Exposé lesen,“, „wa?“ */
export const IDIOT = 2, DU = 15, KANNST = 60, LESEN = 87, WA = 112
export const TRAUM = 148, GUCK = 193
/** Drei Funde im Bericht, zum dritten gehört noch die Gesamtsumme */
export const FUND = [242, 293, 361], SUMME = 411
/** „Viel Potenzial?“, „Ja.“, „Für den Handwerker!“ */
export const POTENZIAL = 447, JA = 492, HANDWERKER = 512
/** Schluss im Chat: Rat, Link, Adresse, „kostet nix“, Rückfrage, Musik stoppt, Antwort, letzter Ton */
export const RAT = 562, LINK = 598, ADRESSE = 610, NIX = 690, FRAGE = 732, STOPP = 740, ANTWORT = 760, SCHLUSS = 790
