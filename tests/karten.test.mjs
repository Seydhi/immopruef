// Karten zu den Kaufpreisen: Jedes Gebiet braucht seinen eigenen Umriss.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'

const lies = (name) => JSON.parse(readFileSync(new URL(`../src/lib/${name}.json`, import.meta.url), 'utf8'))
const doppelt = (umrisse, name) => {
  const nach = new Map()
  umrisse.forEach((u, i) => { const k = JSON.stringify(u); nach.set(k, [...(nach.get(k) ?? []), name(i)]) })
  return [...nach.values()].filter((l) => l.length > 1)
}

test('Deutschlandkarte: kein Umriss kommt zweimal vor', () => {
  const { regionen, flaechen } = lies('landkreise'), karte = lies('landkreise-karte')
  assert.equal(karte.flaechen.length, flaechen.length)
  assert.deepEqual(doppelt(karte.flaechen, (i) => [regionen[flaechen[i][0]].n, regionen[flaechen[i][0]].teil].filter(Boolean).join(', ')), [])
})

test('NRW-Karte: kein Umriss kommt zweimal vor', () => {
  const { orte } = lies('nrw-preise'), karte = lies('nrw-karte')
  assert.equal(karte.flaechen.length, orte.length)
  assert.deepEqual(doppelt(karte.flaechen, (i) => orte[i].n), [])
})
