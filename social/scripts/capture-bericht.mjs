// Aufnahmen für das Reel „Schwager“: node scripts/capture-bericht.mjs <Kennung des eigenen Testberichts> [Adresse der Seite]
// Der Bericht gehört zum erfundenen Haus public/expose/traumhaus.html, geschrieben hat ihn das echte Programm (pruefskripte/qa-bericht.mjs im Ablageordner).
// Bilder nach public/shots/tr-*.png, Lage der gezeigten Stellen nach src/schwager.json. Die Kennung steht nirgends im Projekt.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const SOCIAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), HAUPT = path.resolve(SOCIAL, '..')
const puppeteer = createRequire(path.join(HAUPT, 'package.json'))('puppeteer')
const [kennung, basis = 'https://immopruef.de'] = process.argv.slice(2)
if (!/^qa-[\w-]+$/.test(kennung ?? '')) throw new Error('Kennung eines eigenen Testberichts (qa-…) angeben')
const ziel = path.join(SOCIAL, 'public/shots'), W = 390, DICHTE = 3, KACHEL = 700
fs.mkdirSync(ziel, { recursive: true })
/** Gezeigte Stellen: Name → Muster im sichtbaren Text */
const STELLEN = JSON.parse(fs.readFileSync(path.join(SOCIAL, 'scripts/schwager-stellen.json'), 'utf8'))
const rund = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 10) / 10 : v]))

const b = await puppeteer.launch({ headless: true, pipe: true })

/** Rechteck um einen Textausschnitt, auch über mehrere Elemente oder Zeilen */
const stelle = (p, muster) => p.evaluate((m) => {
  const lauf = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), knoten = []; let alles = ''
  while (lauf.nextNode()) { const k = lauf.currentNode; if (/^(SCRIPT|STYLE)$/.test(k.parentElement.tagName) || !k.parentElement.getBoundingClientRect().height) continue; knoten.push([k, alles.length]); alles += k.data }
  const t = alles.replace(/\u00a0|\u202f/g, ' '), treffer = new RegExp(m).exec(t); if (!treffer) return null
  const punkt = (i) => { const [k, von] = knoten.findLast(([, a]) => a <= i); return [k, i - von] }
  const r = document.createRange(); r.setStart(...punkt(treffer.index)); const [k, o] = punkt(treffer.index + treffer[0].length - 1); r.setEnd(k, o + 1)
  const q = r.getBoundingClientRect(); return { x: q.x, y: q.y + scrollY, w: q.width, h: q.height, text: treffer[0] }
}, muster)

// 1. Angebot, 600 px breit
const a = await b.newPage()
await a.setViewport({ width: 600, height: 900, deviceScaleFactor: DICHTE })
await a.goto(pathToFileURL(path.join(SOCIAL, 'public/expose/traumhaus.html')).href, { waitUntil: 'load' })
const inserat = { datei: 'shots/tr-inserat.png', w: 600, h: 900, marken: {} }
for (const [n, m] of Object.entries(STELLEN.inserat)) { const s = await stelle(a, m); if (!s) throw new Error('Stelle im Angebot fehlt: ' + n); inserat.marken[n] = rund(s) }
await a.screenshot({ path: path.join(ziel, 'tr-inserat.png') })

// 2. Bericht am Handy, alle Abschnitte aufgeklappt
const p = await b.newPage()
await p.setViewport({ width: W, height: 780, deviceScaleFactor: DICHTE, isMobile: true, hasTouch: true })
await p.goto(`${basis}/?result=${kennung}`, { waitUntil: 'networkidle2', timeout: 60000 })
await p.waitForSelector('.bericht', { timeout: 20000 })
await p.evaluate(() => document.fonts.ready)
await p.addStyleTag({ content: '*{scroll-behavior:auto!important;animation:none!important;transition:none!important}' })
await p.evaluate(() => { for (const k of document.querySelectorAll('.bericht button')) if (k.getAttribute('aria-expanded') === 'false') k.click() })
await new Promise((r) => setTimeout(r, 1200))
if (process.argv.includes('--text')) { console.log(await p.evaluate(() => document.querySelector('.bericht').innerText)); await b.close(); process.exit() }
const hoehe = await p.evaluate(() => Math.ceil(document.documentElement.scrollHeight)), marken = {}
for (const [n, m] of Object.entries(STELLEN.bericht)) { const s = await stelle(p, m); if (!s) throw new Error('Stelle im Bericht fehlt: ' + n); marken[n] = rund(s) }
const kacheln = []
for (let y = 0, n = 0; y < hoehe; y += KACHEL, n++) {
  const h = Math.min(KACHEL, hoehe - y)
  // Nur Kacheln aufnehmen, die im Video vorkommen
  if (y > 1400 && !Object.values(marken).some((s) => s.y + s.h > y - 900 && s.y < y + h + 900)) continue
  const datei = `tr-bericht-${n}.png`
  await p.screenshot({ path: path.join(ziel, datei), clip: { x: 0, y, width: W, height: h }, captureBeyondViewport: true })
  kacheln.push({ datei: 'shots/' + datei, y, h })
}
await b.close()
fs.writeFileSync(path.join(SOCIAL, 'src/schwager.json'), JSON.stringify({ inserat, bericht: { w: W, h: hoehe, kacheln, marken } }, null, 1) + '\n')
console.log('Höhe', hoehe, 'Kacheln', kacheln.length, JSON.stringify(marken, null, 1))
