#!/usr/bin/env node
// Zeichnet die Preiskarten als PNG: NRW zum Herunterladen, NRW und Deutschland als Vorschaubild fürs Teilen.
// Nach scripts/nrw-preise.mjs oder scripts/landkreise.mjs ausführen: node scripts/karten-bild.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const lese = (f) => readFileSync(resolve(ROOT, f), 'utf8')
const json = (f) => JSON.parse(lese(f))
const daten = json('src/lib/nrw-preise.json'), nrw = json('src/lib/nrw-karte.json')
const bund = json('src/lib/landkreise.json'), land = json('src/lib/landkreise-karte.json')
// Farben und Stufen stehen nur einmal im Projekt
const liste = (datei, name) => JSON.parse(lese(datei).match(new RegExp(`export const ${name} = (\\[[^\\]]*\\])`))[1].replaceAll("'", '"'))
const STUFEN = liste('src/lib/nrw.ts', 'STUFEN'), FARBEN = liste('src/lib/orte.ts', 'FARBEN')

const preis = (o) => { const k = daten.kreise[o.k]; return (o.w.f?.[0] || (!o.e && !k.s && k.u?.f?.[0]) || [])[1] }
const farbe = (qm) => (qm ? FARBEN[STUFEN.filter((s) => qm >= s).length] : 'url(#ohne)')
const z = (n) => n.toLocaleString('de-DE')
const NRW_STAEDTE = ['Köln', 'Düsseldorf', 'Dortmund', 'Essen', 'Münster', 'Bielefeld', 'Aachen', 'Bonn', 'Paderborn', 'Siegen', 'Krefeld', 'Hagen']
/** farben je Fläche, orte: [Flächenindex, Name] */
const svg = (karte, farben, orte, hoehe, schrift) => `<svg viewBox="-4 -4 ${karte.b + 8} ${karte.h + 8}" style="height:${hoehe}px;display:block">
  <defs><pattern id="ohne" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#f5f2eb"/><rect width="3" height="9" fill="#cfcabd"/></pattern></defs>
  <g stroke="#fff" stroke-width="1" stroke-linejoin="round">${karte.flaechen.map((d, i) => `<path d="${d}" fill="${farben[i]}"/>`).join('')}</g>
  <path d="${karte.grenzen}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
  <g fill="#1a1a18" stroke="#fff" stroke-width="5" stroke-linejoin="round" paint-order="stroke" text-anchor="middle" font-size="${schrift}" font-weight="500">${orte.map(([i, name]) => `<text x="${karte.mitte[i][0]}" y="${karte.mitte[i][1]}" dy=".35em">${name}</text>`).join('')}</g></svg>`
const nrwKarte = (hoehe, schrift) => svg(nrw, daten.orte.map((o) => farbe(preis(o))), NRW_STAEDTE.map((n) => [daten.orte.findIndex((o) => o.n === n), n]), hoehe, schrift)
const bundKarte = (hoehe, schrift) => svg(land, bund.flaechen.map(([, h]) => (h < 0 ? 'url(#ohne)' : FARBEN[h])), ['Berlin', 'Hamburg', 'München', 'Köln', 'Stuttgart', 'Leipzig', 'Hannover'].map((n) => [bund.regionen.find((r) => r.n === n && r.t === 'Stadt').f[0], n]), hoehe, schrift)
const legende = [`unter ${z(STUFEN[0])}`, ...STUFEN.slice(1).map((s, i) => `${z(STUFEN[i])} bis ${z(s)}`), `ab ${z(STUFEN.at(-1))}`]
  .map((l, i) => `<li><i style="background:${FARBEN[i]}"></i>${l}</li>`).join('') + '<li><i style="background:repeating-linear-gradient(45deg,#cfcabd 0 3px,#f5f2eb 3px 7px)"></i>kein Wert</li>'
const schrift = (datei) => `data:font/woff2;base64,${readFileSync(resolve(ROOT, 'public/fonts', datei)).toString('base64')}`
const kopf = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(${schrift('dm-sans.woff2')});font-weight:100 1000}
@font-face{font-family:P;src:url(${schrift('playfair-display.woff2')});font-weight:400 900}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:D;color:#1a1a18;background:#fff}h1{font-family:P;font-weight:600;line-height:1.15}
ul{list-style:none;font-variant-numeric:tabular-nums}li{display:flex;align-items:center;gap:.5em}i{display:inline-block;width:1.1em;height:1.1em;border-radius:3px}</style>`
const quelle = `Durchschnitt je m² Wohnfläche, gebrauchte freistehende Häuser, Grundstück 350 bis 800 m², Verkäufe ${daten.jahr}`

const gross = `${kopf}<body style="width:1500px;padding:56px 60px 44px">
<h1 style="font-size:52px">Was Hauskäufer in NRW wirklich bezahlt haben</h1><p style="font-size:25px;color:#4a4a45;margin:14px 0 26px">${quelle}</p>
<div style="position:relative">${nrwKarte(1190, 20)}<div style="position:absolute;right:0;bottom:0;font-size:23px;color:#4a4a45"><b style="color:#1a1a18;display:block;margin-bottom:12px">Euro je m²</b><ul style="display:grid;gap:9px">${legende}</ul></div></div>
<p style="font-size:20px;color:#686861;margin-top:26px;line-height:1.5">Orte mit weniger als drei Verkäufen zeigen den Wert ihres Kreises. Quelle: Gutachterausschüsse NRW, Grundstücksmarktdaten ${daten.jahr + 1}; Grenzen: Geobasis NRW.<br>Auswertung und Karte: <b style="color:#2d4a3e">immopruef.de/immobilienpreise-nrw</b></p></body>`
const teilen = (titel, text, quellen, bild) => `${kopf}<body style="width:1200px;height:630px;background:#f5f2eb;display:flex;align-items:center;justify-content:space-between;padding:0 40px 0 60px;gap:30px">
<div style="width:520px"><h1 style="font-size:54px">${titel}</h1><p style="font-size:28px;color:#4a4a45;margin:20px 0 34px;line-height:1.4">${text}</p>
<p style="font-size:26px;font-weight:600;color:#2d4a3e">immopruef.de</p><p style="font-size:16px;color:#686861;margin-top:28px;line-height:1.45">${quellen}</p></div><div>${bild}</div></body>`

const b = await puppeteer.launch({ headless: true })
const p = await b.newPage()
for (const [html, datei, breite] of [
  [gross, `immobilienpreise-nrw-${daten.jahr}`, 1500],
  [teilen('Immobilienpreise in NRW', 'Was Käufer in 396 Städten und Gemeinden wirklich bezahlt haben', `Freistehende Häuser, Verkäufe ${daten.jahr}. Quelle: Gutachterausschüsse NRW; Grenzen: Geobasis NRW`, nrwKarte(570, 24)), `immobilienpreise-nrw-${daten.jahr}-teilen`, 1200],
  [teilen('Hauspreise nach Landkreis', 'Was Käufer in Deutschland wirklich bezahlt haben', `Freistehende Häuser, Verkäufe ${bund.jahr}. Quelle: AK OGA, Immobilienmarktbericht Deutschland 2025, eigene Darstellung; ©&nbsp;GeoBasis-DE/BKG`, bundKarte(590, 34)), 'hauspreise-landkreise-teilen', 1200],
]) {
  await p.setViewport({ width: breite, height: 630 })
  await p.setContent(html)
  await p.evaluate(() => document.fonts.ready)
  const ziel = `public/daten/${datei}.png`
  writeFileSync(resolve(ROOT, ziel), await p.screenshot({ fullPage: breite === 1500 }))
  console.log(ziel, Math.round(readFileSync(resolve(ROOT, ziel)).length / 1024), 'KB')
}
await b.close()
