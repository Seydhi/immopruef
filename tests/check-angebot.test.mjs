import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import * as B from './beispiele.mjs'

// Viele kommen aus den Videos direkt auf den Sofort-Check. Das bezahlte Angebot darf dort nicht erst ganz am Ende stehen.
globalThis.window ??= { location: { hash: '', pathname: '/kostenloser-expose-check', hostname: 'localhost' } }
const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true }, logLevel: 'error' })
after(() => vite.close())
const { PREIS } = await vite.ssrLoadModule('/src/lib/preise.ts')
const { eckdaten, pruefeText } = await vite.ssrLoadModule('/src/lib/check.ts')
const { default: SofortCheck } = await vite.ssrLoadModule('/src/components/SofortCheck.tsx')
const { default: CheckErgebnis } = await vite.ssrLoadModule('/src/components/check/CheckErgebnis.tsx')

test('Der Button zur Analyse mit Preis steht vor dem Textfeld', () => {
  const html = renderToStaticMarkup(createElement(SofortCheck))
  const knopf = html.search(/<a href="\/#analyse-form"[^>]*>[^<]*ab [^<]*<\/a>/)
  assert.ok(knopf > html.indexOf('</h1>'), 'Button fehlt oder steht vor der Überschrift')
  assert.ok(knopf < html.indexOf('id="sc-text"'), 'Button steht erst nach dem Textfeld')
  assert.ok(html.slice(knopf, knopf + 600).includes(PREIS.einzel), 'Preis fehlt am Button')
})

test('Im Ergebnis folgt der Weg zur Analyse gleich auf den Preisvergleich, in der Erweiterung nicht', async () => {
  const text = Object.values(B).find((x) => typeof x === 'string' && x.length > 80)
  const b = await pruefeText(text), a = b.angebot
  const zeige = (mehr) => renderToStaticMarkup(createElement(CheckErgebnis, { e: eckdaten(b), da: a.da, ausText: true, warnzeichen: a.hinweise, floskeln: a.floskeln, stellen: b.stellen, ortsname: a.ort, onLand() {}, ...mehr }))
  const wege = (html) => html.split('#analyse-form"').length - 1
  const seite = zeige({})
  assert.equal(wege(seite), 2)
  assert.ok(seite.indexOf('#analyse-form"') < seite.indexOf('id="ce-kosten"'))
  assert.ok(seite.indexOf('#analyse-form"') > seite.indexOf('Der Preis im Vergleich'))
  // Dort steht nirgends ein Preis, weil alte Fassungen noch lange laufen
  const erweiterung = zeige({ seite: 'https://immopruef.de' })
  assert.equal(wege(erweiterung), 1)
  assert.ok(!erweiterung.includes(PREIS.einzel))
})
