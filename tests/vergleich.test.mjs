import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { liesExpose } from '../src/lib/expose.ts'
import * as B from './beispiele.mjs'

// Die Preisdaten liegen als JSON vor, deshalb lädt hier Vite die Module
const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true }, logLevel: 'error' })
after(() => vite.close())
const { findeStellen, sucheStelle, stellenName, stellenLand, vergleiche, ortshinweis } = await vite.ssrLoadModule('/src/lib/vergleich.ts')

const wo = (plz, ort, mehr = {}) => {
  const { land, stellen } = findeStellen({ plz, ort, kreise: [], ...mehr })
  return [land, ...stellen.map(stellenName)]
}
test('Orte in NRW', () => {
  assert.deepEqual(wo('48147', 'Münster'), ['Nordrhein-Westfalen', 'Münster'])
  assert.deepEqual(wo('50823', 'Köln-Ehrenfeld'), ['Nordrhein-Westfalen', 'Köln'])
  assert.deepEqual(wo('33790', 'Halle'), ['Nordrhein-Westfalen', 'Halle (Westf.)'])
  assert.deepEqual(wo('45468', 'Mülheim'), ['Nordrhein-Westfalen', 'Mülheim an der Ruhr'])
  assert.deepEqual(wo('44575', 'Castrop-Rauxel'), ['Nordrhein-Westfalen', 'Castrop-Rauxel'])
  assert.deepEqual(wo('40227', 'Oberbilk', { land: 'Nordrhein-Westfalen' }), ['Nordrhein-Westfalen'], 'Stadtteil: Besucher muss den Ort wählen')
})
test('Orte im übrigen Deutschland', () => {
  assert.deepEqual(wo('38518', 'Gifhorn'), ['Niedersachsen', 'Landkreis Gifhorn'])
  assert.deepEqual(wo('04315', 'Leipzig'), ['Sachsen', 'Leipzig'])
  assert.deepEqual(wo('06108', 'Halle'), ['Sachsen-Anhalt', 'Halle (Saale)'])
  assert.deepEqual(wo('60311', 'Frankfurt'), ['Hessen', 'Frankfurt am Main'])
  assert.deepEqual(wo('15230', 'Frankfurt'), ['Brandenburg', 'Frankfurt (Oder)'])
  assert.deepEqual(wo('10437', 'Prenzlauer Berg', { land: 'Berlin' }), ['Berlin', 'Berlin'])
  assert.deepEqual(wo('27568', 'Mitte', { land: 'Bremen' }), ['Bremen', 'Bremerhaven'])
  assert.deepEqual(wo('23552', 'Hansestadt Lübeck'), ['Schleswig-Holstein', 'Lübeck'])
  assert.deepEqual(wo('61348', 'Bad Homburg vor der Höhe'), ['Hessen', 'Bad Homburg'])
})
test('Gleiche Namen in anderen Ländern werden nicht verwechselt', () => {
  assert.deepEqual(wo('23758', 'Oldenburg'), [undefined], 'Oldenburg in Holstein ist nicht Oldenburg (Oldb)')
  assert.deepEqual(wo('53577', 'Neustadt'), [undefined])
  assert.deepEqual(wo('49586', 'Neuenkirchen'), [undefined])
  assert.deepEqual(wo('64839', 'Münster', { land: 'Hessen' }), ['Hessen'])
})
test('Landkreis aus dem Text, mehrere Teilgebiete zur Auswahl', () => {
  assert.deepEqual(wo('84307', 'Eggenfelden', { land: 'Bayern', kreise: ['Rottal-Inn'] }), ['Bayern', 'Landkreis Rottal-Inn'])
  assert.deepEqual(wo('21614', 'Buxtehude', { kreise: ['Umkreis', 'Stade'] }), ['Niedersachsen', 'Landkreis Stade, Großraum Hamburg', 'Landkreis Stade, ohne Küste'])
})
test('Suche von Hand', () => {
  assert.equal(stellenName(sucheStelle('köln')[0]), 'Köln')
  assert.equal(stellenName(sucheStelle('gifhorn', 'Niedersachsen')[0]), 'Landkreis Gifhorn')
  assert.ok(sucheStelle('min', 'Bayern').every((s) => stellenLand(s) !== 'Nordrhein-Westfalen'))
})

const ganz = (text) => {
  const a = liesExpose(text)
  const { stellen } = findeStellen(a)
  return { a, v: stellen[0] && vergleiche(stellen[0], { art: a.art, haus: a.haus ?? 'f', baujahr: a.baujahr, preis: a.preis, flaeche: a.flaeche }), s: stellen[0] }
}
test('Haus in Bayern gegen die Preisklasse des Landkreises', () => {
  const { v } = ganz(B.KLEINANZEIGEN_HAUS)
  assert.equal(v.angebot, 2430)
  assert.equal(v.wo, 'Landkreis Rottal-Inn')
  assert.equal(v.was, 'Reihenhäuser und Doppelhaushälften')
  assert.ok(v.spanne.von >= 0 && v.durchschnitt === undefined)
  assert.equal(Math.sign(v.ab), v.spanne.bis && v.angebot > v.spanne.bis ? 1 : v.angebot < v.spanne.von ? -1 : 0)
})
test('Wohnungen in NRW gegen gleiche Baujahre, wenn es sie gibt', () => {
  const { v } = ganz(B.KLEINANZEIGEN_WOHNUNG)
  assert.equal(v.wo, 'Düsseldorf')
  assert.equal(v.was, 'gebrauchte Wohnungen')
  assert.match(v.hinweis, /alle Baujahre/)
  assert.equal(v.ab, Math.round((v.angebot / v.durchschnitt - 1) * 100))
  assert.ok(v.verkaeufe > 50)
  const { v: k } = ganz('Eigentumswohnung\n50667 Köln\nKaufpreis 300.000 €\nWohnfläche 75 m²\nBaujahr 1965')
  assert.equal(k.was, 'gebrauchte Wohnungen mit Baujahr 1950 bis 1974')
  assert.equal(k.hinweis, undefined)
})
test('Ohne passenden Wert bleibt der Vergleich leer', () => {
  assert.equal(ganz(B.VERMIETET).v, null, 'Wohnungen außerhalb von NRW')
  const { s } = ganz('Eigentumswohnung\n44135 Dortmund\nKaufpreis 200.000 €\nWohnfläche 70 m²')
  assert.match(ortshinweis(s, 'wohnung', 'f').text, /2\.245/)
  assert.equal(ortshinweis(s, 'haus', 'f'), undefined)
})
test('Neubau', () => {
  const [s] = findeStellen({ plz: '50667', ort: 'Köln', kreise: [] }).stellen
  const v = vergleiche(s, { art: 'wohnung', haus: 'f', baujahr: new Date().getFullYear(), preis: 500000, flaeche: 80 })
  assert.equal(v.was, 'Wohnungen im Neubau')
  const w = vergleiche(s, { art: 'wohnung', haus: 'f', baujahr: 2020, preis: 500000, flaeche: 80 })
  assert.match(w.was, /2010 bis 2018/)
  assert.match(w.hinweis, /Neuere Gebäude/)
})
