import { test } from 'node:test'
import assert from 'node:assert/strict'
import { liesExpose } from '../src/lib/expose.ts'
import { uebersetze } from '../src/lib/maklersprache.ts'
import * as B from './beispiele.mjs'

const zitate = (text) => uebersetze(text).map((f) => f.zitat)

test('Zitiert den Wortlaut, mit Hauptwort, wenn es direkt folgt', () => {
  assert.deepEqual(zitate('Gepflegtes Reihenhaus in verkehrsgünstiger Lage'), ['Gepflegtes Reihenhaus', 'verkehrsgünstiger Lage'])
  assert.deepEqual(zitate('Ruhige und dennoch verkehrsgünstige Lage'), ['verkehrsgünstige Lage', 'Ruhige und dennoch verkehrsgünstige Lage'])
  assert.deepEqual(zitate('Das Bad versprüht den Charme vergangener Jahrzehnte.'), ['Charme vergangener Jahrzehnte'])
  assert.deepEqual(zitate('Zustand\nGepflegt\nHeizungsart\nGasheizung'), ['Gepflegt'])
  assert.deepEqual(zitate('bietet viel Potenzial für Ihre eigenen Ideen.'), ['viel Potenzial für Ihre eigenen Ideen'])
  assert.deepEqual(zitate('Teilsanierte Wohnung mit Hobbyraum, 199.000 € VB'), ['Teilsanierte Wohnung', 'VB', 'Hobbyraum'])
})

test('Jede Floskel nur einmal', () => {
  assert.deepEqual(zitate('Gepflegte Wohnung, gepflegtes Haus, gepflegt'), ['Gepflegte Wohnung'])
})

test('Ähnliche Wörter lösen nichts aus', () => {
  for (const text of ['Naturliebhaber und Gartenliebhaber', 'Das Solarpotenzial ist hoch', 'ungepflegter Garten', 'ÖVB-Versicherung', 'ruhige Nachbarn', 'Handwerkerrechnungen liegen vor', 'frei finanziert', B.KEIN_ANGEBOT]) {
    assert.deepEqual(zitate(text), [], text.slice(0, 40))
  }
})

test('Kein Klartext mit Gedankenstrich, jeder endet mit einem Punkt', () => {
  const alles = uebersetze('sanierungsbedürftig modernisierungsbedürftig renovierungsbedürftig für Handwerker viel Potenzial Liebhaberobjekt Charme der 70er teilsaniert gut erhalten gepflegt solide Bausubstanz kernsaniert verkehrsgünstig Bieterverfahren VB für Schnellentschlossene Hobbyraum ausbaufähig unverbaubar aufstrebend idyllisch ruhige Lage ideale Kapitalanlage sofort bezugsfrei kompakt geschnitten lichtdurchflutet begehrte Wohnlage zentrumsnah großzügig geschnitten')
  assert.equal(alles.length, 29)
  for (const { klartext } of alles) assert.match(klartext, /^[^–—]+\.$/)
})

test('Im Check steht nichts doppelt', () => {
  const a = liesExpose('Reihenhaus\n45131 Essen\nKaufpreis 300.000 €\nWohnfläche 120 m²\nIdeal für Familien und Handwerker, sanierungsbedürftig, mit viel Potenzial.')
  assert.deepEqual(a.hinweise.map((h) => h.id), ['sanierung'])
  assert.deepEqual(a.floskeln.map((f) => f.zitat), ['viel Potenzial'])
})
