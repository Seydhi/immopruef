// Ton zum Reel „Bitte nicht klicken“. Jeder Klang ist hier berechnet: keine fremden Aufnahmen, keine fremde Musik, keine Stimme.
// node scripts/ton-nichtklicken.mjs  →  public/ton/nicht-klicken.wav (vor dem Rendern einmal ausführen)
// Die Zeitpunkte kommen aus src/videos/nichtklicken-takt.ts, damit Bild und Ton zusammenbleiben.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { AB, FLOSKEL, NICHT_KLICKEN_FRAMES, SCHLAG, SCHRIFT, STRICH, T } from '../src/videos/nichtklicken-takt.ts'

const R = 48000, ENDE = Math.round((NICHT_KLICKEN_FRAMES / 30) * R), TAU = 2 * Math.PI
const links = new Float64Array(ENDE), rechts = new Float64Array(ENDE), raum = new Float64Array(ENDE)

// ---------- Werkzeug

let saat = 7
const rauschen = () => { saat = (Math.imul(saat, 1664525) + 1013904223) >>> 0; return saat / 2 ** 31 - 1 }
const klang = (sekunden, f) => { const aus = new Float64Array(Math.round(sekunden * R)); for (let i = 0; i < aus.length; i++) aus[i] = f(i / R); return aus }
const aus = (t, tau) => (t < 0 ? 0 : Math.exp(-t / tau))
const bogen = (q) => (q <= 0 || q >= 1 ? 0 : Math.sin(Math.PI * q))
/** Sinus mit beweglicher Tonhöhe */
const schwinger = () => { let p = 0; return (hz) => { p += (TAU * hz) / R; return Math.sin(p) } }
/** Filter mit beweglicher Frequenz: tief, band oder hoch */
const filter = (art) => {
  let a = 0, b = 0
  return (x, hz, q = 0.8) => {
    const g = Math.tan((Math.PI * Math.min(hz, R * 0.45)) / R), k = 1 / q, a1 = 1 / (1 + g * (g + k)), v3 = x - b, v1 = a1 * a + g * a1 * v3, v2 = b + g * a1 * a + g * g * a1 * v3
    a = 2 * v1 - a; b = 2 * v2 - b
    return art === 'tief' ? v2 : art === 'band' ? k * v1 : x - k * v1 - v2
  }
}
/** Klang ab einem Bild einmischen: Lautstärke, Lage (-1 links bis 1 rechts), Anteil im Raum */
const setze = (bild, ton, laut, lage = 0, hall = 0) => {
  const ab = Math.round((bild / 30) * R), w = ((lage + 1) * Math.PI) / 4, l = Math.cos(w) * Math.SQRT2 * laut, r = Math.sin(w) * Math.SQRT2 * laut
  for (let i = 0; i < ton.length && ab + i < ENDE; i++) { links[ab + i] += ton[i] * l; rechts[ab + i] += ton[i] * r; raum[ab + i] += ton[i] * laut * hall }
}

// ---------- Klänge

/** Einschlag: unten Druck, dazu Holz und Knacken, damit ihn auch ein Handy wiedergibt */
const rums = () => {
  const s = schwinger(), f = filter('band'), holz = [[215, 0.5, 0.045], [437, 0.55, 0.05], [871, 0.38, 0.034]]
  return klang(0.55, (t) => Math.tanh(1.5 * (0.6 * s(50 + 150 * aus(t, 0.03)) * aus(t, 0.11) + holz.reduce((a, [hz, laut, tau]) => a + laut * Math.sin(TAU * hz * t) * aus(t, tau), 0) + 1.5 * f(rauschen(), 1700) * aus(t, 0.022))) * Math.min(1, t / 0.0015))
}
const tropfen = (hoehe) => { const s = schwinger(); return klang(0.3, (t) => s(hoehe * (640 + 980 * (1 - aus(t, 0.03)))) * Math.min(1, t / 0.002) * aus(t, 0.036)) }
/** Filzstift auf Papier, je Strich ein kurzer Bogen */
const kritzeln = (sekunden, striche) => {
  const f = filter('band'), art = Array.from({ length: striche }, () => [2900 + 1300 * rauschen(), 0.75 + 0.25 * rauschen()])
  return klang(sekunden, (t) => { const n = (t / sekunden) * striche, i = Math.min(striche - 1, Math.floor(n)), q = n - i; return f(rauschen(), art[i][0] * (0.8 + 0.4 * q), 1.3) * bogen(q) ** 0.6 * art[i][1] })
}
const strich = () => { const f = filter('band'); return klang(0.2, (t) => f(rauschen(), 1300 + 5200 * (t / 0.2), 1.5) * bogen(t / 0.2) ** 0.7) }
const mausklick = () => { const f = filter('band'), tick = (t) => aus(t, 0.0032); return klang(0.16, (t) => 2.4 * f(rauschen(), 3300, 1.4) * (tick(t) + 0.6 * tick(t - 0.08)) + 0.5 * Math.sin(TAU * 1700 * t) * tick(t)) }
const wusch = (sekunden) => { const f = filter('band'); return klang(sekunden, (t) => f(rauschen(), 320 + 3600 * bogen((t / sekunden) * 0.92) ** 2, 1) * bogen(t / sekunden) ** 2) }
const plopp = (hz) => { const s = schwinger(); return klang(0.12, (t) => s(hz * (1 + 0.9 * aus(t, 0.012))) * Math.min(1, t / 0.001) * aus(t, 0.028)) }
/** Gezupfte Saite nach Karplus und Strong, kurz gedämpft wie ein Pizzicato */
const zupfen = (hz) => {
  const n = Math.round(R / hz - 0.5), saite = new Float64Array(n + 1), weich = filter('tief'), koerper = filter('band')
  for (let i = 0; i <= n; i++) saite[i] = weich(rauschen(), 2600)
  const anschlag = saite.slice(), versatz = Math.round(n * 0.18)
  for (let i = 0; i <= n; i++) saite[i] = anschlag[i] - anschlag[(i + versatz) % (n + 1)]
  const g = 10 ** (-3 / (hz * 0.55)); let p = 0
  return klang(0.6, (t) => { const y = saite[p], nach = (p + 1) % (n + 1); saite[p] = g * 0.5 * (saite[p] + saite[nach]); p = nach; return (y + 0.9 * koerper(y, 330, 1.2)) * (1 - bogen(Math.max(0, t - 0.3) / 0.6)) * (t > 0.59 ? 0 : 1) })
}
const trommel = () => { const s = schwinger(), f = filter('tief'); return klang(0.32, (t) => Math.tanh(1.5 * (0.75 * s(54 + 95 * aus(t, 0.028)) * aus(t, 0.09) + 0.45 * Math.sin(TAU * 390 * t) * aus(t, 0.022) + 0.8 * f(rauschen(), 3600) * aus(t, 0.007))) * Math.min(1, t / 0.001)) }
const klatschen = () => { const f = filter('band'); return klang(0.3, (t) => f(rauschen(), 1650, 0.9) * (0.8 * aus(t, 0.004) + 0.8 * aus(t - 0.011, 0.004) + aus(t - 0.023, 0.055))) }
const becken = (tau) => { const f = filter('hoch'); return klang(tau * 6, (t) => f(rauschen(), 7200) * Math.min(1, t / 0.001) * aus(t, tau)) }
const tom = (hz) => { const s = schwinger(), f = filter('band'); return klang(0.4, (t) => Math.tanh(1.4 * (s(hz * (1 + 0.45 * aus(t, 0.03))) * aus(t, 0.11) + 0.4 * Math.sin(TAU * hz * 1.59 * t) * aus(t, 0.07) + 0.35 * Math.sin(TAU * hz * 2.7 * t) * aus(t, 0.045) + 1.2 * f(rauschen(), 1900) * aus(t, 0.014))) * Math.min(1, t / 0.001)) }
/** „Oh-oh“: zwei weiche Töne, der zweite tiefer */
const ohoh = () => {
  const o = [1, 2, 3, 4].map(() => schwinger())
  return klang(0.52, (t) => { const zwei = t > 0.19, d = zwei ? t - 0.19 : t, hz = zwei ? 261.6 * (1 - 0.05 * d) : 329.6; return o.reduce((s, x, i) => s + x(hz * (i + 1)) * [1, 0.55, 0.3, 0.12][i], 0) * 0.6 * bogen(d / (zwei ? 0.33 : 0.15)) ** 0.5 })
}
const glocke = (hz) => klang(1.6, (t) => [[1, 1, 0.55], [2, 0.42, 0.3], [2.76, 0.22, 0.2], [5.4, 0.1, 0.08]].reduce((s, [v, a, tau]) => s + a * Math.sin(TAU * hz * v * t) * aus(t, tau), 0) * Math.min(1, t / 0.0015))

// ---------- Ablauf

const E3 = 164.81, halb = (n) => E3 * 2 ** (n / 12)
const ACHTEL = SCHLAG / 2
/** Schleichende Tonfolge in e-Moll, Halbtonschritte ab E3, null = Pause */
const LAUF = [0, null, 3, null, 7, null, 6, 5, 3, null, 0, null, -2, -1, 0, null]
const melodie = (ab, achtel, start = 0) => { for (let i = 0; i < achtel; i++) { const n = LAUF[(start + i) % LAUF.length]; if (n !== null) { setze(ab + i * ACHTEL, zupfen(halb(n)), 0.62, -0.25, 0.1); if (i % 4 === 0) setze(ab + i * ACHTEL, zupfen(halb(n - 12)), 0.5, 0.1) } } }
const takt = (ab, schlaege, erster = 0) => {
  for (let i = 0; i < schlaege; i++) {
    const b = ab + i * SCHLAG
    if ((i + erster) % 2) setze(b, klatschen(), 0.5, 0.05, 0.12); else setze(b, trommel(), 0.62)
    setze(b, becken(0.012), 0.1, 0.3); setze(b + ACHTEL, becken(i % 4 === 3 ? 0.05 : 0.016), 0.16, 0.3)
  }
}

// Das Bad: Einschlag, Tropfen im Raum
setze(0, rums(), 0.75, 0, 0.25)
for (const [b, h] of [[10, 1], [33, 0.84], [57, 1.12]]) setze(T.bad + b, tropfen(h), 0.5, 0.35, 0.9)
setze(T.bad + AB.zettel, rums(), 0.5)
setze(T.bad + AB.aha, kritzeln(0.17, 3), 0.7, 0.2)

// Der Knopf: auf Zehenspitzen bis zum Klick, dann reißt es ab
setze(T.knopf, rums(), 0.6)
;[0, 3, 5, 6].forEach((n, i) => setze(T.knopf + i * ACHTEL, zupfen(halb(n)), 0.7, -0.2, 0.15))
setze(T.knopf + AB.pfeil - 5, kritzeln(0.42, 3), 0.48, 0.45)
setze(T.knopf + AB.ehrlich, kritzeln(0.4, 9), 0.48, -0.3)
setze(T.knopf + AB.klick, mausklick(), 1.6)
setze(T.knopf + AB.klick + 2, rums(), 0.8, 0, 0.2)
setze(T.knopf + AB.klick + 3, wusch(0.6), 0.5)

// Rotstift: Zettel, Strich, Handschrift
takt(T.klartext, 8); melodie(T.klartext, 16)
for (let i = 0; i < 4; i++) {
  const b = T.klartext + i * FLOSKEL
  setze(b, rums(), 0.42)
  setze(b + STRICH, strich(), 0.8, 0.15)
  setze(b + SCHRIFT, kritzeln(0.33, 8), 0.55, -0.2)
}

// Der Preis
takt(T.preis, 3); melodie(T.preis, 6)
setze(T.preis, rums(), 0.75)
setze(T.preis + AB.nachgerechnet, rums(), 0.4)
setze(T.preis + AB.teurer - 6, kritzeln(0.28, 2), 0.5)
setze(T.preis + AB.teurer, rums(), 0.8)

// Der Eimer: Musik aus, Tropfen, Tusch
setze(T.eimer - 3, wusch(0.45), 0.4)
setze(T.eimer, tropfen(0.9), 0.4, 0.3, 0.9)
setze(T.eimer + 9, rums(), 0.45)
setze(T.eimer + AB.kreis, kritzeln(0.26, 2), 0.55, -0.1)
setze(T.eimer + AB.inklusive, kritzeln(0.3, 10), 0.52, -0.2)
setze(T.eimer + AB.inklusive + 14, tom(262), 0.6, -0.15, 0.1)
setze(T.eimer + AB.inklusive + 18, tom(175), 0.72, 0.1, 0.1)
setze(T.eimer + AB.inklusive + 26, becken(0.26), 0.8, 0.15, 0.15); setze(T.eimer + AB.inklusive + 26, trommel(), 0.2)

// Was fehlt: fünf Mal Plopp, dann „Oh-oh“
takt(T.fehlt, 3)
for (let i = 0; i < 5; i++) { setze(T.fehlt + (i + 1) * AB.luecke, plopp(330 * 2 ** (i / 6)), 0.5, -0.2 + i * 0.1); setze(T.fehlt + (i + 1) * AB.luecke, trommel(), 0.22) }
setze(T.fehlt + AB.ups, ohoh(), 0.3, 0.25, 0.15)

// Die Fragen
takt(T.fragen, 4, 1); melodie(T.fragen, 8)
setze(T.fragen + AB.kopieren, mausklick(), 1.6)
setze(T.fragen + AB.kopieren + 2, wusch(0.4), 0.45)
setze(T.fragen + AB.antworten, rums(), 0.5); setze(T.fragen + AB.antworten, kritzeln(0.45, 12), 0.55, -0.1)

// Schluss: Stille, Klick, Glocke
setze(T.ende, rums(), 0.75, 0, 0.2); setze(T.ende, zupfen(halb(0)), 0.7, 0, 0.3); setze(T.ende, zupfen(halb(-12)), 0.7, 0, 0.2)
setze(T.ende + 11, rums(), 0.45)
setze(T.ende + 20, plopp(392), 0.4); setze(T.ende + 28, plopp(494), 0.4)
setze(T.ende + AB.endklick, mausklick(), 1.6)
setze(T.ende + AB.endklick + 2, glocke(1318.5), 0.13, 0.1, 0.4)

// ---------- Raum, Pegel, Ausgabe

/** Kleiner gekachelter Raum (Hall nach Schroeder) */
const halle = (ein, versatz) => {
  const kamm = [1215, 1293, 1390, 1476].map((n) => ({ b: new Float64Array(n + versatz), p: 0, d: 0 })), durch = [605, 480].map((n) => ({ b: new Float64Array(n + versatz), p: 0 }))
  return ein.map((x) => {
    let s = 0
    for (const k of kamm) { const y = k.b[k.p]; k.d = y * 0.75 + k.d * 0.25; k.b[k.p] = x + k.d * 0.8; k.p = (k.p + 1) % k.b.length; s += y }
    s *= 0.25
    for (const a of durch) { const y = a.b[a.p]; a.b[a.p] = s + y * 0.5; a.p = (a.p + 1) % a.b.length; s = y - s * 0.5 }
    return s
  })
}
const hl = halle(raum, 0), hr = halle(raum, 23), daten = Buffer.alloc(44 + ENDE * 4)
/** Weiche Grenze mit Luft nach oben, denn beim Umwandeln in AAC wachsen die Spitzen */
const spitze = (x) => Math.tanh(x * 1.25) * 0.72
for (let i = 0; i < ENDE; i++) {
  const rand = Math.min(1, (ENDE - i) / (0.25 * R))
  daten.writeInt16LE(Math.round(spitze(links[i] + hl[i]) * rand * 32767), 44 + i * 4)
  daten.writeInt16LE(Math.round(spitze(rechts[i] + hr[i]) * rand * 32767), 46 + i * 4)
}
daten.write('RIFF', 0); daten.writeUInt32LE(36 + ENDE * 4, 4); daten.write('WAVEfmt ', 8); daten.writeUInt32LE(16, 16); daten.writeUInt16LE(1, 20); daten.writeUInt16LE(2, 22)
daten.writeUInt32LE(R, 24); daten.writeUInt32LE(R * 4, 28); daten.writeUInt16LE(4, 32); daten.writeUInt16LE(16, 34); daten.write('data', 36); daten.writeUInt32LE(ENDE * 4, 40)
const ordner = path.join(path.dirname(fileURLToPath(import.meta.url)), '../public/ton'); fs.mkdirSync(ordner, { recursive: true })
fs.writeFileSync(path.join(ordner, 'nicht-klicken.wav'), daten)
console.log('Ton fertig:', (ENDE / R).toFixed(1), 's')
