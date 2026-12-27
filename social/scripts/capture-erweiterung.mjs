// Aufnahmen für die Videos „Erweiterung“, „NichtKlicken“ und „ZuBloed“: node scripts/capture-erweiterung.mjs <demo-inserat.html> [Ordner der Erweiterung] [erweiterung|nichtklicken|zubloed]
// Ohne zweiten Wert gilt dist-erweiterung/chrome (vorher im Hauptordner `npm run erweiterung`). Nimmt das erfundene Beispielangebot und das echte Fenster der
// Erweiterung auf, dazu die Lage der Stellen, die das Video zeigt. Ergebnis: public/shots/erw-*.png und src/erweiterung.json (bei „nichtklicken“: nk-*.png und src/nichtklicken.json)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'

const SOCIAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), HAUPT = path.resolve(SOCIAL, '..')
const inseratDatei = process.argv[2]
if (!inseratDatei) throw new Error('Pfad zum Beispielangebot fehlt')
const puppeteer = createRequire(path.join(HAUPT, 'package.json'))('puppeteer')
const NAME = process.argv[4] ?? 'erweiterung', VOR = { erweiterung: 'erw', nichtklicken: 'nk', zubloed: 'zb' }[NAME], HOCH = { erweiterung: 760, nichtklicken: 880, zubloed: 850 }[NAME]
if (!VOR) throw new Error('Unbekannter Name: ' + NAME)
const ziel = path.join(SOCIAL, 'public/shots'), DICHTE = 3, KACHEL = 700
fs.mkdirSync(ziel, { recursive: true })
const pause = (ms) => new Promise((r) => setTimeout(r, ms))

const b = await puppeteer.launch({ headless: true, pipe: true, enableExtensions: true })
const erw = await b.installExtension(path.resolve(process.argv[3] ?? path.join(HAUPT, 'dist-erweiterung/chrome'))), id = typeof erw === 'string' ? erw : erw.id

// 1. Angebot, 600 px breit wie im gezeigten Browserfenster
const inserat = await b.newPage()
await inserat.setViewport({ width: 600, height: HOCH, deviceScaleFactor: DICHTE })
await inserat.goto(pathToFileURL(inseratDatei).href, { waitUntil: 'load' })
const text = await inserat.evaluate(() => document.body.innerText)
await inserat.screenshot({ path: path.join(ziel, VOR + '-inserat.png') })
const preis = await inserat.evaluate(() => { const r = document.querySelector('.werte b').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height } })

/** Lage einzelner Wörter in der Überschrift, zum Anstreichen im Video */
const worte = await inserat.evaluate((liste) => Object.fromEntries(liste.map((w) => {
  const k = document.querySelector('h1').firstChild, i = k.data.toLowerCase().indexOf(w.toLowerCase()); if (i < 0) return [w, null]
  const r = document.createRange(); r.setStart(k, i); r.setEnd(k, i + w.length); const q = r.getBoundingClientRect(); return [w, { x: q.x, y: q.y, w: q.width, h: q.height }]
})), NAME === 'zubloed' ? ['Liebhaberobjekt', 'sofort bezugsfrei'] : [])

// 2. Fenster der Erweiterung in voller Länge
const p = await b.newPage()
await p.setViewport({ width: 420, height: 900, deviceScaleFactor: DICHTE })
await p.evaluateOnNewDocument((t) => {
  globalThis.browser = {
    action: { getUserSettings: async () => ({ isOnToolbar: true }) },
    tabs: { query: async () => [{ id: 1, status: 'complete' }], create: async () => {} },
    scripting: { executeScript: async () => [{ frameId: 0, result: { titel: '', text: t, auswahl: '', versteckt: '', adresse: 'https://makler.example/expose/2711', fertig: true, pdf: false } }] },
  }
}, text)
await p.goto(`chrome-extension://${id}/popup.html`, { waitUntil: 'load' })
await p.waitForFunction(() => document.querySelectorAll('h2').length >= 4, { timeout: 15000 })
await p.evaluate(() => document.fonts.ready); await pause(600)
const hoehe = await p.evaluate(() => document.documentElement.scrollHeight)
const kacheln = []
for (let y = 0, n = 0; y < hoehe; y += KACHEL, n++) {
  const h = Math.min(KACHEL, hoehe - y), datei = `${VOR}-fenster-${n}.png`
  await p.screenshot({ path: path.join(ziel, datei), clip: { x: 0, y, width: 420, height: h }, captureBeyondViewport: true })
  kacheln.push({ datei: 'shots/' + datei, y, h })
}

/** Rechteck um einen Textausschnitt, auch wenn er über mehrere Elemente oder Zeilen geht */
const stelle = (muster) => p.evaluate((m) => {
  const lauf = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), knoten = []
  let alles = ''
  while (lauf.nextNode()) { knoten.push([lauf.currentNode, alles.length]); alles += lauf.currentNode.data }
  const t = alles.replace(/\u00a0|\u202f/g, ' '), treffer = new RegExp(m).exec(t)
  if (!treffer) return null
  const punkt = (i) => { const [k, ab] = knoten.findLast(([, a]) => a <= i); return [k, i - ab] }
  const r = document.createRange(); r.setStart(...punkt(treffer.index)); const [k, o] = punkt(treffer.index + treffer[0].length - 1); r.setEnd(k, o + 1)
  const q = r.getBoundingClientRect(); return { x: q.x, y: q.y + scrollY, w: q.width, h: q.height, text: treffer[0] }
}, muster)
const STELLEN = NAME === 'nichtklicken' ? {
  preis: 'Der Preis im Vergleich', mehr: '\\d+ % teurer als üblich', 
  handwerker: 'Renovierungsbedarf\\s*„Ideal für Handwerker\\.“\\s*Das steht schon im Angebot\\. Holen Sie vor dem Kauf Preise von Handwerkern ein\\.',
  potenzial: '„viel Potenzial“\\s*Heißt oft: Hier ist viel zu tun\\. Die Kosten dafür tragen Sie\\.',
  charme: '„Charme der 70er Jahre“\\s*Heißt oft: Vieles ist noch original\\. Planen Sie Geld für Erneuerungen ein\\.',
  lage: '„verkehrsgünstiger Lage“\\s*Kann eine laute Straße oder Bahnstrecke bedeuten\\. Fahren Sie zu verschiedenen Zeiten hin\\.',
  schnell: '„für Schnellentschlossene“\\s*Das soll Druck machen\\. Nehmen Sie sich Zeit für die Unterlagen\\.',
  fehlt: '\\d von \\d wichtigen Angaben fehlen', kopieren: 'Fragen als Nachricht kopieren',
} : NAME === 'zubloed' ? {
  preis: 'Der Preis im Vergleich', klartext: 'Maklersprache im Klartext',
  liebhaber: '„[^“]*Liebhaberobjekt“\\s*Schwer mit anderen Häusern zu vergleichen\\. Auch die Bank tut sich mit der Bewertung schwer\\.',
  bezugsfrei: '„sofort bezugsfrei“\\s*Steht wohl leer\\. Fragen Sie, seit wann und warum\\.',
  fehlt: '\\d von \\d wichtigen Angaben fehlen', kopieren: 'Fragen als Nachricht kopieren',
  kosten: 'Was die Immobilie wirklich kostet', gesamt: '43\\d\\.\\d{3} €',
} : {
  preis: 'Der Preis im Vergleich', mehr: '\\d+ % mehr', durchschnitt: '[\\d.]+ €/m² für [^,]+, \\d+ Verkäufe',
  klartext: 'Maklersprache im Klartext', potenzial: 'Heißt oft: Hier ist viel zu tun\\. Die Kosten dafür tragen Sie\\.',
  fehlt: '\\d von \\d wichtigen Angaben fehlen', kopieren: 'Fragen als Nachricht kopieren',
  kosten: 'Was die Immobilie wirklich kostet', gesamt: '660\\.092 €',
}
const marken = {}
for (const [name, muster] of Object.entries(STELLEN)) { marken[name] = await stelle(muster); if (!marken[name]) throw new Error('Stelle fehlt: ' + name) }

// 3. Knopf nach dem Kopieren und die kopierte Nachricht
const knopf = await p.evaluateHandle(() => [...document.querySelectorAll('button')].find((x) => /als Nachricht kopieren/.test(x.innerText)))
const feld = await knopf.evaluate((k) => { const r = k.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height } })
await knopf.evaluate((k) => { globalThis.kopie = ''; navigator.clipboard.writeText = (x) => { globalThis.kopie = x; return Promise.resolve() }; k.click() }); await pause(250)
const nachricht = await p.evaluate(() => globalThis.kopie)
if (!/^Guten Tag/.test(nachricht)) throw new Error('Nachricht fehlt')
const nachher = await knopf.evaluate((k) => { const r = k.getBoundingClientRect(); return { x: r.x, y: r.y + scrollY, w: r.width, h: r.height, text: k.innerText.trim() } })
await p.screenshot({ path: path.join(ziel, VOR + '-kopiert.png'), clip: { x: 0, y: feld.y - 6, width: 420, height: feld.h + 12 }, captureBeyondViewport: true })
await b.close()

const rund = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'number' ? Math.round(v * 10) / 10 : v]))
const daten = {
  inserat: { datei: `shots/${VOR}-inserat.png`, w: 600, h: HOCH, preis: rund(preis), ...(NAME === 'zubloed' && { worte: Object.fromEntries(Object.entries(worte).map(([n, m]) => [n, rund(m)])) }) },
  fenster: { w: 420, h: hoehe, kacheln, marken: Object.fromEntries(Object.entries(marken).map(([n, m]) => [n, rund(m)])), knopf: rund(feld), kopiert: { datei: `shots/${VOR}-kopiert.png`, y: Math.round((feld.y - 6) * 10) / 10, h: Math.round((feld.h + 12) * 10) / 10 } },
  nachricht,
}
fs.writeFileSync(path.join(SOCIAL, `src/${NAME}.json`), JSON.stringify(daten, null, 1) + '\n')
console.log(`Fenster ${hoehe} px, ${kacheln.length} Kacheln, Knopf danach: „${nachher.text}“`)
for (const [n, m] of Object.entries(marken)) console.log(n.padEnd(12), Math.round(m.y), m.text)
console.log(nachricht)
