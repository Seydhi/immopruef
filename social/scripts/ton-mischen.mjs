// Ton zum Reel „Bitte nicht klicken“: legt Musik, Geräusche und Stimme von ElevenLabs auf die Zeitpunkte des Bildes.
// node scripts/ton-mischen.mjs <Ordner mit Rohdateien> [Ausgabe.wav] [Name der Musikdatei] [Stimme.mp3] [--nur-musik]
// Zur Stimme gehört eine Datei Stimme.json mit { "saetze": […], "grenzen": [Sekunden zwischen den Sätzen, oder [Ende, nächster Anfang]] }.
// Mit "ersatz": { "Satz": "andere Aufnahme" } kommt ein einzelner Satz aus einer anderen Datei im selben Ordner.
// Findet das Skript den Einsatz der Musik falsch, hilft eine Datei <Name>.json mit { "bpm": 80, "einsatz": 5.12 }.
// Die Zeitpunkte kommen aus src/videos/nichtklicken-takt.ts, damit Bild und Ton zusammenbleiben.
import { execFile, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { promisify } from 'node:util'
import { AB, FLOSKEL, NICHT_KLICKEN_FRAMES, SCHLAG, SCHRIFT, STRICH, T } from '../src/videos/nichtklicken-takt.ts'

const R = 48000, BILD = R / 30, ENDE = Math.round(NICHT_KLICKEN_FRAMES * BILD), TAKT = SCHLAG * BILD
const nurMusik = process.argv.includes('--nur-musik'), [ordner = 'public/ton/roh', ziel = 'public/ton/nicht-klicken.wav', musikname = 'musik', stimmdatei] = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const mischung = [new Float64Array(ENDE), new Float64Array(ENDE)], raum = [new Float64Array(ENDE), new Float64Array(ENDE)], stimme = new Float64Array(ENDE), platz = new Float64Array(ENDE), ducken = new Float64Array(ENDE).fill(1)
const faktor = (db) => 10 ** (db / 20)

// ---------- Rohdateien

const dateien = fs.readdirSync(ordner).filter((d) => /\.(mp3|wav)$/i.test(d))
const pfad = (name) => { const d = dateien.find((x) => path.parse(x).name === name); return d && path.join(ordner, d) }
const starte = promisify(execFile)
/** Datei als zwei Kanäle mit 48 kHz */
const lies = async (datei, filter) => {
  const { stdout: roh } = await starte('ffmpeg', ['-loglevel', 'error', '-i', datei, ...(filter ? ['-af', filter] : []), '-ac', '2', '-ar', String(R), '-f', 'f32le', '-'], { maxBuffer: 1 << 29, encoding: 'buffer' })
  const x = new Float32Array(roh.buffer.slice(roh.byteOffset, roh.byteOffset + roh.length))
  return [0, 1].map((k) => Float32Array.from({ length: x.length >> 1 }, (_, i) => x[2 * i + k]))
}
/** Lautstärke in Fenstern von `ms` Millisekunden */
const huelle = ([l, r], ms) => { const n = Math.round((ms / 1000) * R); return Float64Array.from({ length: Math.floor(l.length / n) }, (_, i) => { let s = 0; for (let j = i * n; j < (i + 1) * n; j++) s += l[j] ** 2 + r[j] ** 2; return Math.sqrt(s / (2 * n)) }) }

/** Alle Geräusche laden (vier zugleich): auf gleiche Lautheit gebracht, `an` = Beginn des Klangs, `hoch` = lauteste Stelle */
const vorrat = new Map(), offen = dateien.map((d) => path.parse(d).name).filter((n) => !n.startsWith('musik'))
await Promise.all([1, 2, 3, 4].map(async () => {
  for (let name = offen.pop(); name; name = offen.pop()) {
    const k = await lies(pfad(name)), h = huelle(k, 2), laut = Math.max(...huelle(k, 30)), spitze = h.reduce((a, v) => Math.max(a, v), 0), an = Math.max(0, h.findIndex((v) => v > spitze * 0.16) * 0.002 * R - 0.003 * R)
    vorrat.set(name, { k, an: Math.round(an), hoch: Math.round(h.indexOf(spitze) * 0.002 * R), laut })
  }
}))

/** Geräusch ab einem Bild. `spitzeAuf`: die lauteste Stelle liegt auf dem Bild. `endetAuf`: der Klang reißt dort ab. */
const effekt = (bild, name, db, { lage = 0, hall = 0, dauer = 9, tempo = 1, duck = 0, spitzeAuf = false, endetAuf = false } = {}) => {
  if (nurMusik) return
  if (!vorrat.has(name)) throw new Error(`Rohdatei fehlt: ${name}`)
  const { k, an, hoch, laut } = vorrat.get(name), v = (0.25 / laut) * faktor(db), wo = Math.round(bild * BILD), lang = Math.min(Math.round(dauer * R), Math.floor((k[0].length - (endetAuf ? 0 : an)) / tempo))
  const quelle = endetAuf ? Math.max(0, k[0].length - lang * tempo) : an, start = endetAuf ? wo - lang : spitzeAuf ? wo - Math.round((hoch - an) / tempo) : wo
  const w = ((lage + 1) * Math.PI) / 4, seite = [Math.cos(w) * Math.SQRT2, Math.sin(w) * Math.SQRT2]
  for (let i = 0; i < lang; i++) {
    const p = start + i, q = quelle + i * tempo, a = Math.floor(q), rest = q - a
    if (p < 0 || p >= ENDE || a + 1 >= k[0].length) continue
    const rand = Math.min(1, i / 48, (lang - i) / (endetAuf ? 96 : 0.03 * R))
    for (const c of [0, 1]) { const x = (k[c][a] * (1 - rest) + k[c][a + 1] * rest) * v * seite[c] * rand * (1 - 0.58 * platz[p]); mischung[c][p] += x; raum[c][p] += x * hall }
  }
  if (duck) for (let i = -0.01 * R; i < 0.45 * R; i++) { const p = Math.round(wo + i); if (p >= 0 && p < ENDE) ducken[p] = Math.min(ducken[p], 1 - (1 - faktor(-duck)) * (i < 0 ? 1 + i / (0.01 * R) : Math.exp(-Math.max(0, i - 0.05 * R) / (0.11 * R)))) }
}

// ---------- Musik: Tempo und Einsatz suchen, auf den Takt des Bildes ziehen

const RASTER = 0.005
const mittel = (h) => Math.sqrt(h.reduce((a, v) => a + v * v, 0) / Math.max(1, h.length))
/** Nur der Bass (unter 150 Hz) oder nur die Höhen (über 2,5 kHz) */
const band = (k, hoch) => k.map((x) => {
  const g = Math.tan((Math.PI * (hoch ? 2500 : 150)) / R), a1 = 1 / (1 + g * (g + 1.41)); let a = 0, b = 0
  return x.map((s) => { const v3 = s - b, v1 = a1 * a + g * a1 * v3, v2 = b + g * a1 * a + g * g * a1 * v3; a = 2 * v1 - a; b = 2 * v2 - b; return hoch ? s - 1.41 * v1 - v2 : v2 })
})
/** Tempo (70 bis 92 Schläge) und Einsatz des Beats suchen: Der erste kräftige Bassschlag nach dem Vorspiel ist die Eins. */
const finde = (k) => {
  const tief = band(k, false), [bass, hell] = [tief, band(k, true)].map((x) => { const h = huelle(x, 5), m = h.reduce((a, v) => Math.max(a, v), 1e-9); return h.map((v, i) => Math.max(0, v - (h[i - 2] ?? 0)) / m) })
  const e = bass.map((v, i) => v + 0.5 * hell[i]), weich = e.map((v, i) => Math.max(v, 0.7 * (e[i - 1] ?? 0), 0.7 * (e[i + 1] ?? 0)))
  const kamm = (bpm, p) => { const s = 30 / bpm / RASTER; let w = 0, n = 0; for (let x = p; x < e.length; x += s, n++) w += weich[Math.round(x)] ?? 0; return w / n }
  let bpm = 80, best = -1
  for (let b = 70; b <= 92; b += 0.1) for (let p = 0; p < 30 / b / RASTER; p++) { const w = kamm(b, p); if (w > best) { best = w; bpm = b } }
  const h = huelle(tief, 50); let grob = 0, sprung = 0
  for (let i = 10; i < h.length - 40; i++) { const s = mittel(h.slice(i, i + 40)) - mittel(h.slice(Math.max(0, i - 40), i)); if (s > sprung) { sprung = s; grob = i * 0.05 } }
  // kräftigster Bassschlag rund um den Sprung, davon der erste, der fast so stark ist
  const von = Math.max(0, Math.round((grob - 0.6) / RASTER)), nah = Array.from(bass.slice(von, von + Math.round(1.2 / RASTER))), stark = Math.max(...nah), eins = von + nah.findIndex((v) => v > stark * 0.6)
  let ort = eins, w = -1
  for (let p = eins - 6; p <= eins + 6; p++) { const x = kamm(bpm, ((p % (30 / bpm / RASTER)) + 30 / bpm / RASTER) % (30 / bpm / RASTER)); if (x > w) { w = x; ort = p } }
  return { bpm, einsatz: ort * RASTER }
}

/** Musik ab einem Schlag des Bildes: `ab` Schläge nach dem Einsatz der Musik, `n` Schläge lang, am Ende abgerissen */
let musik
const spiele = (schlag, ab, n, db, { hall = 0.5, auf = 0 } = {}) => {
  const von = Math.round(musik.start + ab * TAKT), nach = Math.round(schlag * TAKT), lang = Math.round(n * TAKT)
  for (let i = 0; i < lang; i++) {
    const p = nach + i, q = von + i
    if (p < 0 || p >= ENDE || q < 0 || q >= musik.k[0].length) continue
    const rand = Math.min(1, (i + 1) / (auf ? auf * TAKT : 96), (lang - i) / (0.012 * R)), schluss = i > lang - 0.16 * R ? hall : 0
    for (const c of [0, 1]) { const x = musik.k[c][q] * musik.v * faktor(db) * rand * (1 - 0.78 * platz[p]); mischung[c][p] += x * ducken[p]; raum[c][p] += x * schluss }
  }
}

// ---------- Stimme: jeder Satz landet auf seinem Text im Bild

const klick = T.knopf + AB.klick, rot = (i) => T.klartext + FLOSKEL[i] + SCHRIFT - 3
/** Satz, erstes Bild, spätestes Ende, wahlweise dB lauter oder leiser. Passt ein Satz nicht, wird er leicht beschleunigt. */
const gesprochen = [], SAETZE = [
  ['Für das hier?', T.bad + 12, T.bad + 46], ['Aha.', T.bad + 54, T.knopf - 3, 2], ['Bitte nicht klicken.', T.knopf + 6, klick - 3],
  ['Der Handwerker sind Sie.', rot(0) - 3, rot(1) - 10], ['Viel zu tun.', rot(1), rot(2) - 10, 3], ['Ohrstöpsel mitbringen?', rot(2), rot(3) - 12], ['Bitte nicht nachrechnen.', rot(3) - 2, T.preis - 4],
  ['Zu spät.', T.preis + 6, T.preis + AB.teurer - 3, 1.5], ['43 Prozent teurer.', T.preis + AB.teurer + 6, T.eimer, -1.5], ['Der Eimer ist inklusive.', T.eimer + 10, T.fehlt - 13],
  ['Und was fehlt?', T.fehlt + 2, T.fehlt + AB.ups - 6], ['Ups.', T.fehlt + AB.ups + 2, T.fragen - 3, 1.5], ['Viel Spaß beim Antworten!', T.fragen + AB.antworten - 2, T.ende - 8],
  ['Okay.', T.ende + 1, T.ende + 19, 2], ['Jetzt dürfen Sie klicken.', T.ende + AB.duerfen + 5, T.ende + AB.endklick - 3],
]
const sprich = async () => {
  const klang = 'highpass=f=85,equalizer=f=260:t=q:w=1:g=-2,equalizer=f=3600:t=q:w=0.9:g=3,acompressor=threshold=-22dB:ratio=3:attack=4:release=90,deesser=i=0.3'
  const lade = async (d) => { const ganz = (await lies(d, klang))[0]; return { ...JSON.parse(fs.readFileSync(d.replace(/\.\w+$/, '.json'), 'utf8')), ganz, spitze: huelle([ganz, ganz], 10).reduce((a, v) => Math.max(a, v), 0) } }
  const haupt = await lade(stimmdatei), andere = Object.fromEntries(await Promise.all(Object.entries(haupt.ersatz ?? {}).map(async ([satz, name]) => [satz, await lade(path.join(path.dirname(stimmdatei), `${name}.mp3`))])))
  await Promise.all(SAETZE.map(async ([text, von, bis, db = 0]) => {
    const { grenzen, saetze, ganz, spitze } = andere[text] ?? haupt, nr = saetze.indexOf(text)
    if (nr < 0) return console.log('Nicht gesprochen:', text)
    const roh = ganz.slice(Math.round(([grenzen[nr - 1] ?? 0].flat().at(-1)) * R), Math.round(([grenzen[nr] ?? ganz.length / R].flat()[0]) * R)), h = huelle([roh, roh], 10), laut = (v) => v > spitze * 0.05, f = 0.01 * R
    // Stille am Rand weg, Pausen im Satz höchstens 90 ms
    const an = Math.max(0, h.findIndex(laut) - 2), aus = Math.min(h.length, h.findLastIndex(laut) + 6), teile = []
    for (let i = an, still = 0; i < aus; i++) { still = laut(h[i]) ? 0 : still + 1; if (still <= 9 || i > aus - 6) teile.push(roh.slice(i * f, (i + 1) * f)); else teile.at(-1).forEach((_, j, a) => { a[j] = a[j] * (1 - j / a.length) + roh[i * f + j] * (j / a.length) }) }
    let satz = Float32Array.from({ length: teile.length * f }, (_, i) => teile[Math.floor(i / f)][i % f])
    const wo = Math.round(von * BILD), raumBis = Math.round(bis * BILD) - wo, eile = Math.max(1, satz.length / raumBis)
    if (eile > 1) { const p = spawnSync('ffmpeg', ['-loglevel', 'error', '-f', 'f32le', '-ar', String(R), '-ac', '1', '-i', '-', '-af', `atempo=${Math.min(1.25, eile).toFixed(4)}`, '-f', 'f32le', '-'], { input: Buffer.from(satz.buffer), maxBuffer: 1 << 26 }).stdout; satz = new Float32Array(p.buffer.slice(p.byteOffset, p.byteOffset + p.length)) }
    const e = huelle([satz, satz], 10).filter((v) => v > spitze * 0.12), v = 0.2 * faktor(db) / mittel(e)
    for (let i = 0; i < satz.length && wo + i < ENDE; i++) stimme[wo + i] += satz[i] * v * Math.min(1, i / 96, (satz.length - i) / 480)
    for (let i = -0.07 * R; i < satz.length + 0.22 * R; i++) { const p = Math.round(wo + i); if (p >= 0 && p < ENDE) platz[p] = Math.max(platz[p], Math.min(1, 1 + i / (0.07 * R), 1 - (i - satz.length) / (0.22 * R))) }
    gesprochen.push([text, wo, wo + satz.length])
    console.log(`${(von / 30).toFixed(2)} bis ${((wo + satz.length) / R).toFixed(2)} s, ${eile > 1 ? `${((eile - 1) * 100).toFixed(0)} % schneller` : 'unverändert'}: ${text}${eile > 1.25 ? '  ZU LANG' : ''}`)
  }))
}

// ---------- Ablauf: erst Stimme und Geräusche (sie drücken die Musik kurz weg), dann die Musik

if (stimmdatei && !nurMusik) await sprich()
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

const musikdatei = pfad(musikname)
if (musikdatei) {
  const vorgabe = path.join(ordner, `${musikname}.json`), roh = await lies(musikdatei), { bpm, einsatz } = { ...finde(roh), ...(fs.existsSync(vorgabe) ? JSON.parse(fs.readFileSync(vorgabe, 'utf8')) : {}) }, dehnung = 1800 / SCHLAG / bpm
  const k = Math.abs(dehnung - 1) > 0.0008 ? await lies(musikdatei, `rubberband=tempo=${dehnung.toFixed(5)}:transients=crisp`) : roh
  musik = { k, start: (einsatz / dehnung) * R, v: 0.16 / (mittel(huelle(k, 400)) + 1e-9) }
  console.log(`Musik: ${bpm.toFixed(1)} Schläge je Minute, auf ${(1800 / SCHLAG).toFixed(1)} gezogen (${((dehnung - 1) * 100).toFixed(1)} %), Einsatz bei ${einsatz.toFixed(2)} s`)
  const schlag = (bild) => bild / SCHLAG
  spiele(0, -1 - schlag(klick), schlag(klick), 3, { hall: 0 })                             // Vorspiel bis zum Klick
  spiele(schlag(klick), -1, schlag(T.eimer - klick), 0)                    // Auftakt auf dem Klick, voller Beat ab der ersten Floskel, Schluss beim Eimer
  spiele(schlag(T.fehlt), 12, 10, 0)                                       // zurück bis zum Schlussschlag vor „Jetzt dürfen Sie klicken“
} else console.log('Ohne Musik gemischt, keine Datei namens', musikname)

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
/** Verständlich? Im Sprachbereich (ab 300 Hz, der Bass stört nicht) soll die Stimme 9 dB über dem Rest liegen. */
const ohneBass = (x) => { let tief = 0; return x.map((v) => { tief += (v - tief) * 0.0385; return v - tief }) }
for (const [text, von, bis] of gesprochen) {
  const laut = (x) => 20 * Math.log10(mittel(ohneBass(x.slice(von, bis))) + 1e-9), abstand = laut(stimme) - Math.max(laut(mischung[0]), laut(mischung[1]))
  if (abstand < 9) console.log(`Stimme nur ${abstand.toFixed(1)} dB über Musik und Geräuschen: ${text}`)
}
for (let i = 0; i < ENDE; i++) for (const c of [0, 1]) { mischung[c][i] += stimme[i]; raum[c][i] += stimme[i] * 0.05 }
const fertig = Buffer.alloc(ENDE * 8), h = [halle(raum[0], 0), halle(raum[1], 23)]
for (let i = 0; i < ENDE; i++) for (const c of [0, 1]) fertig.writeFloatLE((mischung[c][i] + h[c][i]) * Math.min(1, (ENDE - i) / (0.12 * R)), i * 8 + c * 4)
/** Verdichten, auf -14 LUFS bringen, Spitzen bei -1,5 dB abfangen (auch zwischen den Abtastwerten, mit Luft für das spätere AAC) */
const kette = (db) => `highpass=f=30,acompressor=threshold=-14dB:ratio=1.7:attack=15:release=160:makeup=1,volume=${db.toFixed(2)}dB,aresample=192000,alimiter=limit=${faktor(-1.5).toFixed(4)}:attack=3:release=60:level=false,aresample=${R}`
const ausgeben = (db, args) => {
  const p = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-y', '-f', 'f32le', '-ar', String(R), '-ac', '2', '-i', '-', '-af', `${kette(db)},ebur128=peak=true`, ...args], { input: fertig, maxBuffer: 1 << 28 }), text = p.stderr.toString()
  if (p.status) throw new Error(text.slice(-600))
  return Number(text.split('Summary').pop().match(/I:\s+(-?[\d.]+) LUFS/)[1])
}
fs.mkdirSync(path.dirname(ziel), { recursive: true })
let db = -14 - ausgeben(0, ['-f', 'null', '-']), lufs = 0
for (let i = 0; i < 3; i++) { lufs = ausgeben(db, ['-ar', String(R), '-c:a', 'pcm_s16le', ziel]); if (Math.abs(lufs + 14) < 0.2) break; db += -14 - lufs }
console.log(`Ton fertig: ${ziel}, ${(ENDE / R).toFixed(1)} s, ${lufs.toFixed(1)} LUFS`)
