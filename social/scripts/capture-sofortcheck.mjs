// Aufnahmen des kostenlosen Sofort-Checks am Handy für das Reel „ZuBloed“: node scripts/capture-sofortcheck.mjs [Adresse der Seite]
// Fügt das erfundene Beispielangebot ein, prüft es und legt Bilder nach public/shots/sc-*.png und die Lage der gezeigten Stellen nach src/sofortcheck.json
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createRequire } from 'node:module'

const SOCIAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), HAUPT = path.resolve(SOCIAL, '..')
const puppeteer = createRequire(path.join(HAUPT, 'package.json'))('puppeteer')
const adresse = process.argv[2] ?? 'https://immopruef.de/kostenloser-expose-check'
const ziel = path.join(SOCIAL, 'public/shots'), W = 390, H = 780, DICHTE = 3, KACHEL = 700
fs.mkdirSync(ziel, { recursive: true })
const TEXT = `Liebhaberobjekt, sofort bezugsfrei!
45144 Essen
389.000 € Kaufpreis
132 m² Wohnfläche
5 Zimmer
180 m² Grundstück
Beschreibung
Hier zieht das Glück ein! Dieses Reihenhaus ist ein echtes Liebhaberobjekt und sofort bezugsfrei. Kommen, sehen, verlieben.
Objektdaten
Haustyp Reihenmittelhaus
Baujahr 1958
Käuferprovision 3,57 %`

const b = await puppeteer.launch({ headless: true, pipe: true })
const p = await b.newPage()
await p.setViewport({ width: W, height: H, deviceScaleFactor: DICHTE, isMobile: true, hasTouch: true })
await p.goto(adresse, { waitUntil: 'networkidle2' })
await p.evaluate(() => document.fonts.ready)
await p.addStyleTag({ content: 'textarea{caret-color:transparent!important}*{scroll-behavior:auto!important}' })

/** Seite in Kacheln, denn sehr hohe Bilder schneidet der Browser ab */
const nimm = async (name, hoehe) => {
  const kacheln = []
  for (let y = 0, n = 0; y < hoehe; y += KACHEL, n++) {
    const h = Math.min(KACHEL, hoehe - y), datei = `sc-${name}-${n}.png`
    await p.screenshot({ path: path.join(ziel, datei), clip: { x: 0, y, width: W, height: h }, captureBeyondViewport: true })
    kacheln.push({ datei: 'shots/' + datei, y, h })
  }
  return kacheln
}
const lage = (h) => h.evaluate((k) => { const r = k.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height } })
/** Rechteck um einen Textausschnitt, auch über mehrere Elemente oder Zeilen */
const stelle = (muster, ab = 0) => p.evaluate((m, ab) => {
  const lauf = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), knoten = []; let alles = ''
  while (lauf.nextNode()) { const k = lauf.currentNode; if (/^(SCRIPT|STYLE)$/.test(k.parentElement.tagName)) continue; const q = k.parentElement.getBoundingClientRect(); if (q.y + scrollY < ab || !q.height) continue; knoten.push([k, alles.length]); alles += k.data }
  const t = alles.replace(/\u00a0|\u202f/g, ' '), treffer = new RegExp(m).exec(t); if (!treffer) return null
  const punkt = (i) => { const [k, von] = knoten.findLast(([, a]) => a <= i); return [k, i - von] }
  const r = document.createRange(); r.setStart(...punkt(treffer.index)); const [k, o] = punkt(treffer.index + treffer[0].length - 1); r.setEnd(k, o + 1)
  const q = r.getBoundingClientRect(); return { x: q.x, y: q.y + scrollY, w: q.width, h: q.height, text: treffer[0] }
}, muster, ab)
const knopf = () => p.evaluateHandle(() => [...document.querySelectorAll('button')].find((x) => /^(Kopierten Text einfügen und prüfen|Angebot prüfen)$/.test(x.innerText.trim())))

const feld = await p.$('textarea'), leer = { feld: await lage(feld), knopf: await lage(await knopf()), kacheln: await nimm('leer', 1400) }
await feld.evaluate((f, t) => { Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(f, t); f.dispatchEvent(new Event('input', { bubbles: true })) }, TEXT)
await p.waitForFunction(() => [...document.querySelectorAll('button')].some((x) => x.innerText.trim() === 'Angebot prüfen'))
const voll = { feld: await lage(feld), knopf: await lage(await knopf()), kacheln: await nimm('voll', 1400) }
await (await knopf()).evaluate((k) => k.click())
await p.waitForSelector('#ergebnis', { timeout: 20000 })
await new Promise((r) => setTimeout(r, 1200))
const ergebnis = await lage(await p.$('#ergebnis')), hoehe = Math.ceil(Math.min(await p.evaluate(() => document.documentElement.scrollHeight), ergebnis.y + ergebnis.h + 60))
const STELLEN = {
  liebhaber: '„[^“]*Liebhaberobjekt“\\s*Schwer mit anderen Häusern zu vergleichen\\. Auch die Bank tut sich mit der Bewertung schwer\\.',
  bezugsfrei: '„sofort bezugsfrei“\\s*Steht wohl leer\\. Fragen Sie, seit wann und warum\\.',
  gesamt: '435\\.952 €',
}
const marken = {}
for (const [n, m] of Object.entries(STELLEN)) { marken[n] = await stelle(m, ergebnis.y); if (!marken[n]) throw new Error('Stelle fehlt: ' + n) }
const kacheln = await nimm('ergebnis', hoehe)
await b.close()
const rund = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 10) / 10 : v]))
const daten = { w: W, leer: { ...leer, feld: rund(leer.feld), knopf: rund(leer.knopf) }, voll: { ...voll, feld: rund(voll.feld), knopf: rund(voll.knopf) }, ergebnis: { h: hoehe, ab: Math.round(ergebnis.y), kacheln, marken: Object.fromEntries(Object.entries(marken).map(([n, m]) => [n, rund(m)])) } }
fs.writeFileSync(path.join(SOCIAL, 'src/sofortcheck.json'), JSON.stringify(daten, null, 1) + '\n')
console.log(JSON.stringify({ leer: daten.leer.feld, leerKnopf: daten.leer.knopf, voll: daten.voll.feld, vollKnopf: daten.voll.knopf, ergebnis: [daten.ergebnis.ab, hoehe], marken: daten.ergebnis.marken }, null, 1))
