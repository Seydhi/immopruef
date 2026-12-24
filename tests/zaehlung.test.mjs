// „Nicht mitzählen“ gilt je Gerät und lässt sich wieder umstellen.
import test from 'node:test'
import assert from 'node:assert/strict'
import { zaehlungAus, schalteZaehlung } from '../src/lib/zaehlung.ts'

const geraet = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k), schluessel: () => [...m.keys()] }
}
const gesperrt = { getItem() { throw new Error('gesperrt') }, setItem() { throw new Error('gesperrt') }, removeItem() { throw new Error('gesperrt') } }

test('Ohne eigene Wahl wird gezählt, und auf dem Gerät liegt nichts', () => {
  const g = geraet()
  assert.equal(zaehlungAus(g), false)
  assert.deepEqual(g.schluessel(), [])
})

test('Ausschalten bleibt gemerkt, Einschalten räumt den Eintrag wieder weg', () => {
  const g = geraet()
  assert.equal(schalteZaehlung(true, g), true)
  assert.equal(zaehlungAus(g), true)
  assert.equal(schalteZaehlung(false, g), false)
  assert.equal(zaehlungAus(g), false)
  assert.deepEqual(g.schluessel(), [])
})

test('Verbietet der Browser das Speichern, sagt die Funktion ehrlich, dass weiter gezählt wird', () => {
  assert.equal(schalteZaehlung(true, gesperrt), false)
  assert.equal(zaehlungAus(gesperrt), false)
})
