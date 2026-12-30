// Takt des Reels „Schwager“: Bild (Schwager.tsx) und Ton (scripts/ton-plaene/schwager.mjs) richten sich beide danach.
// 90 Schläge je Minute, bei 30 Bildern je Sekunde also 20 Bilder je Schlag. Alle Zeitpunkte sind Bilder ab Beginn des Videos.
export const SCHLAG = 20

/** Erstes Bild jeder Szene */
export const T = { chat: 0, haus: 134, bericht: 240, potenzial: 440, tipp: 550 }
export type Szene = keyof typeof T
export const SCHWAGER_FRAMES = 806

const namen = Object.keys(T) as Szene[]
/** Länge jeder Szene */
export const DAUER = Object.fromEntries(namen.map((n, i) => [n, (i + 1 < namen.length ? T[namen[i + 1]] : SCHWAGER_FRAMES) - T[n]])) as Record<Szene, number>

/** „Alter, du Idiot!“ (IDIOT = das Schild, DU = das Wort), „Kannst wieder kein“, „Exposé lesen,“, „wa?“ */
export const IDIOT = 2, DU = 15, KANNST = 60, LESEN = 87, WA = 112
export const TRAUM = 143, GUCK = 188
/** Drei Funde im Bericht, zum dritten gehört noch die Gesamtsumme */
export const FUND = [241, 291, 359], SUMME = 409
/** „Viel Potenzial?“, „Ja.“, „Für den Handwerker!“ */
export const POTENZIAL = 446, JA = 490, HANDWERKER = 510
/** Schluss im Chat: Rat, Link, Adresse, „kostet nix“, Rückfrage, Antwort */
export const RAT = 554, LINK = 590, ADRESSE = 602, NIX = 682, FRAGE = 730, ANTWORT = 758
