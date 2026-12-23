#!/usr/bin/env node
/**
 * Hauspreise je Landkreis aus dem Immobilienmarktbericht Deutschland der Gutachterausschüsse (AK OGA).
 *   node scripts/landkreise.mjs <Ordner>
 * Im Ordner liegen zwei Dateien von
 * https://redaktion-akoga.niedersachsen.de/startseite/download/daten_der_immobilienmarktberichte/download-daten-des-immobilienmarktberichtes-201850.html
 *   daten2025.csv      Kennzahlen je Teilregion (Preisklassen, keine Einzelwerte)
 *   sub2025.geojson    Umrisse der Teilregionen, EPSG:25832
 * Schreibt außerdem src/lib/gemeinden.json: welcher Ort und welche Postleitzahl zu welchem Gebiet gehört (gemeinden.mjs),
 * und src/lib/stadtteile.json: Stadtteile großer Städte, die so heißen wie anderswo eine Gemeinde.
 * Verwendet werden nur Abb_4_55 (freistehende Ein- und Zweifamilienhäuser) und Abb_4_60 (Reihenhäuser und
 * Doppelhaushälften). Beide Spalten stimmen mit den gedruckten Karten überein. Abb_4_92 (gebrauchte
 * Wohnungen) weicht vom gedruckten Bericht ab und darf nicht benutzt werden.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gemeindeliste, holeGemeinden } from './gemeinden.mjs'
import { karte } from './karte.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ordner = process.argv[2]
if (!ordner) throw new Error('Aufruf: node scripts/landkreise.mjs <Ordner>')
const JAHR = 2024

function csv(text) {
  const felder = (zeile) => {
    const aus = []; let s = '', offen = false
    for (const c of zeile) { if (c === '"') offen = !offen; else if (c === trenner && !offen) { aus.push(s); s = '' } else s += c }
    return [...aus, s].map((x) => x.trim())
  }
  const zeilen = text.replace(/^\uFEFF/, '').replace(/\r/g, '').trim().split('\n')
  const trenner = zeilen[0].split(';').length > zeilen[0].split(',').length ? ';' : ','
  const kopf = felder(zeilen[0])
  return zeilen.slice(1).map((z) => Object.fromEntries(felder(z).map((w, i) => [kopf[i], w])))
}

// Untergrenzen der Preisklassen in €/m², die erste Klasse reicht von 0 bis zur ersten Grenze
const KLASSEN = { h: [0, 1500, 2000, 2250, 2500, 3000, 3500], r: [0, 1300, 1750, 2250, 2500, 3000, 3500] }
const klasse = (text, art) => {
  const von = /^bis unter/.test(text) ? 0 : Number(text.match(/^\d+/)?.[0])
  const i = KLASSEN[art].indexOf(von)
  if (i < 0) throw new Error(`Unbekannte Preisklasse „${text}“ (${art})`)
  return i
}

// Schreibweisen, die sich nicht nach Regel bilden lassen: Name|Art des Gebiets|Teilgebiet
const AUSNAHMEN = {
  'Berlin, Ost/West': 'Berlin|Stadt',
  'Nordfriesland, Ldkr.- Kreisgebiet, Nicht-Tourismuslagen': 'Nordfriesland|Kreis|ohne Tourismuslagen',
  'Göttingen, Ldkr.- Altkreis Göttingen - Stadt Göttingen': 'Göttingen|Stadt',
  'Göttingen, Ldkr.- Altkreis Göttingen - ohne Stadt Götting': 'Göttingen|Landkreis|Altkreis Göttingen ohne Stadt',
  'Hannover, Region- Stadt Hannover': 'Hannover|Stadt',
  'Hannover, Region- Großraum Hannover': 'Hannover|Region|Großraum Hannover',
  'Hannover, Region- Ländliche Gemeinden': 'Hannover|Region|ländliche Gemeinden',
  'Harburg- Großraum Hamburg': 'Harburg|Landkreis|Großraum Hamburg',
  'Oldenburg (Oldenburg)': 'Oldenburg|Stadt',
  'Mettmann, Ldkr.(Region Düsseld.)': 'Mettmann|Kreis|Region Düsseldorf ohne Ratingen',
  'Mettmann, Ldkr.(Märkische Städteregion)': 'Mettmann|Kreis|Märkische Städteregion ohne Velbert',
  'Rhein-Kreis-Neuss- Land ohne Stadt Neuss': 'Rhein-Kreis Neuss||ohne Stadt Neuss',
  'Rhein-Kreis Neuss-Stadt Neuss': 'Neuss|Stadt',
  'Wesel, Ldkr.(Niederrhein)': 'Wesel|Kreis|ohne Dinslaken, Moers und Wesel',
  'Aachen, Ldkr.': 'Aachen|Städteregion|ohne Stadt Aachen',
  'Rheinisch-Bergischer-Kreis- Stadt Bergisch Gladbach': 'Bergisch Gladbach|Stadt',
  'Rheinisch-Bergischer-Kreis- Land ohne Stadt B. Gladbach': 'Rheinisch-Bergischer Kreis||ohne Bergisch Gladbach',
  'Borken-Ldkr.- Land ohne Stadt Bochholt': 'Borken|Kreis|ohne Stadt Bocholt',
  Recklinghausen: 'Recklinghausen|Kreis|Ruhrgebiet',
  'Recklinghausen, Ldkr. (Münsterland)': 'Recklinghausen|Kreis|Münsterland',
  'Güterloh, Ldkr.- Stadt Gütersloh': 'Gütersloh|Stadt',
  'Herford- Ldkr.': 'Herford|Kreis',
  'Ennepe-Ruhr-Kreis (Märkische Städteregion)': 'Ennepe-Ruhr-Kreis||Märkische Städteregion',
  'Ennepe-Ruhr-Kreis (Ruhrgebiet)': 'Ennepe-Ruhr-Kreis||Ruhrgebiet',
  'Hochsauerlandkreis- Stadt Arnsberg': 'Arnsberg|Stadt',
  'Hochsauerlandkreis- Land': 'Hochsauerlandkreis||ohne Stadt Arnsberg',
  'Märkischer Kreis, Ldkr.- Land ohne Iserlohn und Lüdensch.': 'Märkischer Kreis||ohne Iserlohn und Lüdenscheid',
  'Märkischer Kreis, Stadt Iserlohn': 'Iserlohn|Stadt',
  'Märkischer Kreis- Stadt Lüdenscheid': 'Lüdenscheid|Stadt',
  'Soest, Ldkr.(Münsterland)': 'Soest|Kreis|Münsterland ohne Lippstadt',
  'Soest, Ldkr.(Sauer- u. Siegerland)': 'Soest|Kreis|Sauerland',
  'Unna, Ldkr.(Münsterland)': 'Unna|Kreis|Münsterland',
  Unna: 'Unna|Kreis|Ruhrgebiet ohne Lünen und Unna',
  'Hochtaunuskreis - Stadt Bad Homburg - Rhein-Main-Gebiet': 'Bad Homburg|Stadt',
  'Hochtaunuskreis - Stadt Oberursel - Rhein-Main-Gebiet': 'Oberursel|Stadt',
  'Hochtaunuskreis- Rhein-Main-Gebiet': 'Hochtaunuskreis||übriges Rhein-Main-Gebiet',
  'Hochtaunuskreis- Land ohne Rhein-Main-Gebiet': 'Hochtaunuskreis||ohne Rhein-Main-Gebiet',
  'Main-Kinzig-Kreis, Rhein-Main- Gebiet': 'Main-Kinzig-Kreis||Rhein-Main-Gebiet',
  'Main-Kinzig-Kreis- Land ohne Rhein-Main-Gebiet': 'Main-Kinzig-Kreis||ohne Rhein-Main-Gebiet',
  'Wetteraukreis- Rhein-Main-Gebiet': 'Wetteraukreis||Rhein-Main-Gebiet',
  'Wetteraukreis- Land ohne Rhein-Main-Gebiet': 'Wetteraukreis||ohne Rhein-Main-Gebiet',
  'Ldkr. Gießen - Stadt Gießen': 'Gießen|Stadt',
  'Konstanz, Ldkr.': 'Konstanz|Landkreis|ohne Stadt Konstanz',
  'Neustadt an der Weinstraße, krsfr.': 'Neustadt an der Weinstraße|Stadt',
  'Saarbrücken, Regionalverband- Stadt Saarbrücken': 'Saarbrücken|Stadt',
  'Saarbrücken, Regionalverband- Ländliche Gemeinden': 'Saarbrücken|Regionalverband|ländliche Gemeinden',
  'Meißen, Lkrs. - Radebeul (Subkreis 1)': 'Meißen|Landkreis|Raum Radebeul',
  'Meißen, Lkrs. - Moritzburg (Subkreis 2)': 'Meißen|Landkreis|Raum Moritzburg',
  'Meißen, Lkrs. - restlicher Kreis (Subkreis 3)': 'Meißen|Landkreis|übriger Kreis',
  'Sächsische Schweiz-Osterzgebirge': 'Sächsische Schweiz-Osterzgebirge|Landkreis',
  'Jerichower Land': 'Jerichower Land|Landkreis',
  Wittenberg: 'Wittenberg|Landkreis',
  'Weimarer-Land, Ldkr.': 'Weimarer Land|Landkreis',
}
// Datei und gedruckter Bericht widersprechen sich, deshalb kein Wert
const WIDERSPRUCH = new Set(['Ammerland, Ldkr.'])
const AUSGESCHRIEBEN = [
  ['a.Inn', 'am Inn'], ['a.d.Ilm', 'an der Ilm'], ['a.d.Donau', 'an der Donau'], ['a.d.Waldnaab', 'an der Waldnaab'],
  ['a.d.Aisch', 'an der Aisch'], ['i.d.OPf.', 'in der Oberpfalz'], ['i.Fichtelgebirge', 'im Fichtelgebirge'],
]
/** → { n: Name, t: Stadt, Landkreis …, teil, nummer: Teilgebiet ohne eigenen Namen (nur Baden-Württemberg) } */
function benenne(roh, land) {
  const s = AUSGESCHRIEBEN.reduce((x, [a, b]) => x.replace(a, b), roh.replace(/\s+/g, ' ').trim())
  const kreis = land === 'Schleswig-Holstein' || land === 'Nordrhein-Westfalen' ? 'Kreis' : 'Landkreis'
  const mitArt = (n, t, teil = '') => ({ n, t: /kreis/i.test(n) ? '' : t, teil })
  if (AUSNAHMEN[s]) { const [n, t = '', teil = ''] = AUSNAHMEN[s].split('|'); return { n, t, teil } }
  const nummer = s.match(/^(.*?)(?:, Ldkr\.)? - Subkreis (\d+)$/)
  if (nummer) return { ...mitArt(nummer[1], kreis), nummer: Number(nummer[2]) }
  const teil = s.match(/^(.*?), Ldkr\. ?(?:\([^)]*\))? ?[-,] ?(.+)$/)
  if (teil) {
    const stadt = teil[2].match(/^Stadt (.+)$/)
    if (stadt) return { n: stadt[1], t: 'Stadt', teil: '' }
    const rest = teil[2].replace(/^Land ohne /, 'ohne ').replace(/^ohne (?!Stadt |Rhein-Main|Umland|Großraum|Küsten)/, 'ohne Stadt ').replace('Küstenbereich', 'Küste')
    return mitArt(teil[1], kreis, rest)
  }
  const einfach = s.match(/^(.*?), (?:Ldkr\.|Kreis)$/)
  if (einfach) return mitArt(einfach[1], kreis)
  if (/,|Ldkr/.test(s)) throw new Error('Name nicht erkannt: ' + s)
  return mitArt(s, 'Stadt')
}

// Berlin hat in der CSV keine lesbare Nummer („1,1e+08“). Das Umland heißt „Barnim, Ldkr.- Umland Berlin“ und zählt nicht dazu.
const id = (x) => (/^berlin/i.test(x.name) ? 'berlin' : String(Number(x.id)))
const zeilen = csv(readFileSync(resolve(ordner, 'daten2025.csv'), 'utf8')).filter((r) => Number(r.BERJ) === JAHR)
const umrisse = JSON.parse(readFileSync(resolve(ordner, 'sub2025.geojson'), 'utf8')).features.map((f) => ({
  id: id({ id: f.properties.SUBKREIS_ID, name: f.properties.SUBKREISNAME }),
  gruppe: f.properties.BUNDESLAND.trim(),
  ringe: (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates).flat(),
}))
const bild = karte(umrisse, { breite: 900, toleranz: 1000 })
if (Object.keys(bild.flaechen).length !== zeilen.length) throw new Error(`${zeilen.length} Teilregionen, aber ${Object.keys(bild.flaechen).length} Umrisse`)

const laender = [...new Set(zeilen.map((r) => r.B_Land_Name))].sort((a, b) => a.localeCompare(b, 'de'))
const regionen = [], flaechen = [], numeriert = new Map()
for (const r of zeilen) {
  const land = r.B_Land_Name, wo = benenne(r.Subkr_Name_kurz, land), k = id({ id: r.Subkr_ID, name: r.Subkr_Name_kurz })
  const offen = WIDERSPRUCH.has(r.Subkr_Name_kurz)
  const h = offen ? -1 : klasse(r.Abb_4_55, 'h'), reihe = offen ? -1 : klasse(r.Abb_4_60, 'r')
  if (!bild.flaechen[k]) throw new Error('Kein Umriss für ' + r.Subkr_Name_kurz)
  // Teilgebiete ohne Namen („Subkreis 3“) erscheinen als ein Kreis mit Preisspanne
  let reg = wo.nummer && numeriert.get(wo.n)
  if (!reg) {
    reg = { n: wo.n, ...(wo.t && { t: wo.t }), ...(wo.teil && { teil: wo.teil }), l: laender.indexOf(land), h: [h, h], r: [reihe, reihe], f: [] }
    regionen.push(reg)
    if (wo.nummer) numeriert.set(wo.n, reg)
  }
  reg.h = [Math.min(reg.h[0], h), Math.max(reg.h[1], h)]
  reg.r = [Math.min(reg.r[0], reihe), Math.max(reg.r[1], reihe)]
  reg.f.push(flaechen.length)
  flaechen.push({ h, r: reihe, k, reg })
}
const name = (r) => [r.n, r.t ?? '', r.teil ?? ''].join('|')
if (new Set(regionen.map(name)).size !== regionen.length) throw new Error('Doppelte Namen: ' + regionen.map(name).filter((n, i, a) => a.indexOf(n) !== i))
regionen.sort((a, b) => a.l - b.l || a.n.localeCompare(b.n, 'de') || (a.t === 'Stadt' ? -1 : b.t === 'Stadt' ? 1 : (a.teil ?? '').localeCompare(b.teil ?? '', 'de')))

const schreibe = (datei, daten) => { const s = JSON.stringify(daten); writeFileSync(resolve(ROOT, datei), s + '\n'); console.log(datei, Math.round(s.length / 1024), 'KB') }
schreibe('src/lib/landkreise.json', { jahr: JAHR, grenzen: KLASSEN, laender, regionen, flaechen: flaechen.map((f) => [regionen.indexOf(f.reg), f.h, f.r]) })
schreibe('src/lib/landkreise-karte.json', { b: bild.breite, h: bild.hoehe, grenzen: bild.grenzen, flaechen: flaechen.map((f) => bild.flaechen[f.k]), mitte: flaechen.map((f) => bild.mitte[f.k]) })
/** Wie voll() in src/lib/landkreise.ts */
const voll = (r) => [r.t && r.t !== 'Stadt' ? `${r.t} ${r.n}` : r.n, r.teil].filter(Boolean).join(', ')
if (new Set(regionen.map(voll)).size !== regionen.length) throw new Error('Zwei Gebiete heißen gleich')
const ringe = new Map(umrisse.map((u) => [u.id, u.ringe]))
const { gemeinden, stadtteile } = gemeindeliste(
  await holeGemeinden(resolve(ordner)),
  flaechen.map((f) => ({ name: voll(f.reg), stadt: f.reg.t === 'Stadt' ? f.reg.n : undefined, land: laender[f.reg.l], ringe: ringe.get(f.k) })),
)
schreibe('src/lib/gemeinden.json', gemeinden)
schreibe('src/lib/stadtteile.json', stadtteile)
console.log(zeilen.length, 'Teilregionen,', regionen.length, 'Regionen,', laender.length, 'Länder')
if (process.argv[3] === 'namen') for (const l of laender) console.log('\n' + l + ': ' + regionen.filter((r) => laender[r.l] === l).map((r) => `${r.n}${r.t ? ' (' + r.t + ')' : ''}${r.teil ? ', ' + r.teil : ''}${r.f.length > 1 ? ' ×' + r.f.length : ''}`).join('; '))
