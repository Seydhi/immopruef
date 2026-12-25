import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { PAKETE, euro, euroGenau } from '../supabase/functions/_shared/preise.ts'
import { position } from '../supabase/functions/create-checkout/position.ts'
import { ANGEBOTE, PACKAGE_CONFIG, PREIS } from '../src/lib/preise.ts'

const NBSP = '\u00a0'
const lies = (datei) => readFileSync(new URL('../' + datei, import.meta.url), 'utf8')

test('Vier Pakete: eine Analyse 9 €, zwei 14 €, drei 19 €, Premium-Report 39 €', () => {
  assert.deepEqual(Object.entries(PAKETE).map(([name, p]) => [name, p.cent, p.objekte]), [['single', 900, 1], ['double', 1400, 2], ['triple', 1900, 3], ['premium', 3900, 1]])
  assert.deepEqual(PREIS, { einzel: `9${NBSP}€`, zweier: `14${NBSP}€`, dreier: `19${NBSP}€`, premium: `39${NBSP}€` })
  assert.deepEqual(ANGEBOTE.map((a) => [a.name, a.price, a.priceCurrency]), [['1 Analyse', '9.00', 'EUR'], ['2 Analysen', '14.00', 'EUR'], ['3 Analysen', '19.00', 'EUR'], ['Premium-Report', '39.00', 'EUR']])
})

test('Im Paket ist jede Analyse günstiger als im nächstkleineren', () => {
  const je = ['single', 'double', 'triple'].map((name) => PAKETE[name].cent / PAKETE[name].objekte)
  assert.ok(je[0] > je[1] && je[1] > je[2], je.join(' > '))
})

test('Beträge stehen in deutscher Schreibweise', () => {
  assert.equal(euro(900), `9${NBSP}€`)
  assert.equal(euro(1250), `12,50${NBSP}€`)
  assert.equal(euroGenau(900), `9,00${NBSP}€`)
  assert.equal(euroGenau(1900 / 3), `6,33${NBSP}€`)
})

test('Das Bestellformular zeigt genau den Preis, den die Kasse verlangt', () => {
  assert.deepEqual(Object.keys(PACKAGE_CONFIG), Object.keys(PAKETE))
  for (const [name, { cent, objekte }] of Object.entries(PAKETE)) {
    assert.equal(PACKAGE_CONFIG[name].price, euroGenau(cent), name)
    assert.equal(PACKAGE_CONFIG[name].urls, objekte, name)
    const { price_data, quantity } = position(name)
    assert.deepEqual([price_data.currency, price_data.unit_amount, quantity], ['eur', cent, 1], name)
  }
})

test('Die Pakete nennen den Preis je Analyse, die Ersparnis ist nie aufgerundet', () => {
  assert.equal(PACKAGE_CONFIG.double.jeAnalyse, `7,00${NBSP}€`)
  assert.equal(PACKAGE_CONFIG.double.saving, '22%') // 4 von 18 € sind 22,2 %
  assert.equal(PACKAGE_CONFIG.triple.jeAnalyse, `6,33${NBSP}€`)
  assert.equal(PACKAGE_CONFIG.triple.saving, '29%') // 8 von 27 € sind 29,6 %
  for (const name of ['single', 'premium']) assert.deepEqual([PACKAGE_CONFIG[name].jeAnalyse, PACKAGE_CONFIG[name].saving], [null, null], name)
})

test('Die Bezahlseite sagt, wie viele Immobilien es sind, und verspricht nicht zu viel', () => {
  for (const [name, { objekte }] of Object.entries(PAKETE)) {
    const { name: titel, description } = position(name).price_data.product_data
    assert.match(titel, new RegExp(`^ImmoPrüf .* ${objekte} ${objekte > 1 ? 'Immobilien' : 'Immobilie'}$`), name)
    assert.match(description, /KI.*ersetzt kein/, name)
    // Diese Aussagen standen früher in Stripe und stimmten nicht: Es gibt keine Karten und kein Gutachten.
    assert.doesNotMatch(titel + description, /professionell|karten|günstiger|\d ?%|€/i, name)
  }
})

test('Rechnung, Bestellmail und AGB kennen jedes Paket', () => {
  // Fehlt ein Name, schreibt die Rechnung ohne Fehlermeldung „1 Objekt“.
  const zeile = (datei, name) => lies(datei).match(new RegExp(`^ +${name}: '(.+)',`, 'm'))?.[1] ?? ''
  for (const [name, { objekte }] of Object.entries(PAKETE)) {
    assert.match(zeile('supabase/functions/stripe-webhook/invoice.ts', name), new RegExp(`\\(${objekte} Objekte?\\)$`), name)
    assert.match(zeile('supabase/functions/stripe-webhook/index.ts', name), new RegExp(`^${objekte} Immobilien? · `), name)
  }
  const groessen = Object.values(PAKETE).slice(0, -1).map((p) => p.objekte)
  const aufzaehlung = groessen.slice(0, -1).join(', ') + ' oder ' + groessen.at(-1)
  assert.ok(lies('src/components/legal/AGB.tsx').includes(`Quick-Check (${aufzaehlung} Immobilien)`), aufzaehlung)
})

/** Nur diese Dateien führen keinen Code aus oder werden als Text gelesen. Dort steht der Preis als Zahl. */
const FEST = ['index.html', 'public/llms.txt', 'src/components/blog/posts/index.ts']

test('Wo der Preis als Zahl steht, ist es der aktuelle', () => {
  const zahl = (cent) => String(cent / 100)
  for (const datei of FEST) {
    const text = lies(datei)
    const ab = [...text.matchAll(/\bab (\d+)[ \u00a0]€/gi)].map((m) => m[1])
    const premium = [...text.matchAll(/Premium-Report (\d+)[ \u00a0]€/g)].map((m) => m[1])
    assert.ok(ab.length > 0, `${datei} nennt keinen Preis mehr: dann hier aus der Liste nehmen`)
    assert.deepEqual([...new Set(ab)], [zahl(PAKETE.single.cent)], datei)
    for (const p of premium) assert.equal(p, zahl(PAKETE.premium.cent), datei)
  }
  // Volle Beträge unter 100 € sind in diesen beiden Dateien immer unsere eigenen Preise.
  const unsere = Object.values(PAKETE).map((p) => zahl(p.cent))
  for (const datei of ['index.html', 'public/llms.txt']) {
    const fremd = [...lies(datei).matchAll(/(?<![\d.,])(\d{1,2})[- \u00a0]€/g)].map((m) => m[1]).filter((b) => !unsere.includes(b))
    assert.deepEqual(fremd, [], datei)
  }
})

test('Alle anderen Texte holen den Preis aus src/lib/preise.ts', () => {
  const dateien = ['src', 'erweiterung'].flatMap((ordner) => readdirSync(new URL('../' + ordner, import.meta.url), { recursive: true })
    .map((d) => `${ordner}/${String(d).replaceAll('\\', '/')}`)).filter((d) => /\.tsx?$/.test(d) && !FEST.includes(d))
  assert.ok(dateien.length > 100)
  const BETRAG = '\\b(?:9|14|19|29|34|39|79)(?:,00)?(?: |\u00a0|&nbsp;|-)?(?:€|Euro)' // auch die Preise bis 25.12.2026
  const fest = [
    new RegExp(`\\bab(?: |\u00a0|&nbsp;)${BETRAG}`, 'i'),
    new RegExp(`(?:Premium|Quick-Check|Report|Analyse|ImmoPrüf|Paket)[^.\\n]{0,60}${BETRAG}`),
    // Der Betrag steht allein in einem Feld oder am Ende. Ohne 14 €, so viel kostet in einem Artikel die Grundsteuer im Monat.
    new RegExp(`(?:^|>|\\. )\\s*${BETRAG.replace('|14', '')}\\.?\\s*(?:<|$)`),
    /\b(?:9|14|19|39|79)-€-/,
    /\bprice: '[1-9]/, // strukturierte Daten
  ]
  const funde = dateien.flatMap((d) => lies(d).split('\n').flatMap((zeile, i) => (fest.some((r) => r.test(zeile)) ? [`${d}:${i + 1}`] : [])))
  assert.deepEqual(funde, [], 'Preis nicht als Zahl schreiben, sondern PREIS aus src/lib/preise.ts nehmen')
})

test('Wo der Preis für drei Analysen steht, steht auch der für zwei', () => {
  const zaehle = (text, preis) => text.split(`PREIS.${preis}`).length - 1
  const dateien = readdirSync(new URL('../src', import.meta.url), { recursive: true }).map((d) => 'src/' + String(d).replaceAll('\\', '/')).filter((d) => d.endsWith('.tsx'))
  const mitDreier = dateien.filter((d) => zaehle(lies(d), 'dreier') > 0)
  assert.ok(mitDreier.length >= 5, mitDreier.join())
  for (const d of mitDreier) assert.equal(zaehle(lies(d), 'zweier'), zaehle(lies(d), 'dreier'), d)
  assert.match(lies('public/llms.txt'), new RegExp(`zwei Analysen kosten zusammen ${PAKETE.double.cent / 100} €, drei ${PAKETE.triple.cent / 100} €`))
})

test('Die Preisseite ist von jeder Seite aus zu finden', () => {
  assert.match(lies('src/App.tsx').match(/const FUSS[\s\S]*?\n\]/)[0], /'\/preise'/)
  assert.match(lies('src/components/Header.tsx'), /'\/preise'/)
  assert.match(lies('public/llms.txt'), /\(https:\/\/immopruef\.de\/preise\)/)
})

test('„Immobilienanalyse“ und Preis stehen zusammen in einem Satz', () => {
  // Die KI-Antwort von Brave nennt bei „günstige Immobilienanalyse“ Anbieter, bei denen beides zusammensteht
  // (nachgesehen am 25.12.2026). Die Suche von Brave nutzt auch Claude.
  assert.match(lies('src/components/Landing.tsx'), /description: `[^`]*Immobilienanalyse[^.`]*\$\{PREIS\.einzel\}/)
  assert.match(lies('src/components/Preise.tsx'), /title: `Immobilienanalyse ab \$\{PREIS\.einzel\}/)
  assert.match(lies('public/llms.txt'), new RegExp(`Immobilienanalyse kostet ${PAKETE.single.cent / 100} €`))
})
