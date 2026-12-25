import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formularMerken, formularVergessen, gemerktesFormular, vonDerKasseZurueck } from '../src/lib/bestellformular.ts'

const EINGABEN = {
  paket: 'triple',
  links: ['https://www.immowelt.de/expose/a', 'https://www.immowelt.de/expose/b', 'https://www.immowelt.de/expose/c'],
  eingabe: 'link',
  email: 'test@example.com',
  eigenkapital: '60.000',
  haushaltsnetto: '4.200',
  nutzung: 'vermietung',
  zahlungsart: 'paypal',
}

/** Steht für den Speicher des Browser-Tabs */
function tab(inhalt = {}) {
  const m = new Map(Object.entries(inhalt))
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k), alles: () => [...m.values()].join('\n'), schluessel: () => [...m.keys()] }
}
const gesperrt = { getItem() { throw new Error('gesperrt') }, setItem() { throw new Error('gesperrt') }, removeItem() { throw new Error('gesperrt') } }

test('Nach dem Rückweg von der Kasse sind die Eingaben wieder da', () => {
  const t = tab()
  assert.equal(gemerktesFormular(t), null)
  formularMerken(EINGABEN, t)
  assert.deepEqual(gemerktesFormular(t), EINGABEN)
})

test('Auch das Zweierpaket kommt mit seinen zwei Links zurück', () => {
  const t = tab()
  const zwei = { ...EINGABEN, paket: 'double', links: EINGABEN.links.slice(0, 2) }
  formularMerken(zwei, t)
  assert.deepEqual(gemerktesFormular(t), zwei)
})

test('Zustimmungen werden nicht gemerkt, die gibt man vor jeder Bestellung neu', () => {
  const t = tab()
  formularMerken({ ...EINGABEN, agbAccepted: true, widerrufAccepted: true }, t)
  assert.doesNotMatch(t.alles(), /agb|widerruf/i)
})

test('Nach der Zahlung ist nichts mehr gespeichert', () => {
  const t = tab()
  formularMerken(EINGABEN, t)
  formularVergessen(t)
  assert.deepEqual(t.schluessel(), [])
  assert.equal(gemerktesFormular(t), null)
})

test('Unlesbarer oder fremder Inhalt wird übergangen', () => {
  const probe = tab()
  formularMerken(EINGABEN, probe)
  const [schluessel] = probe.schluessel()
  for (const inhalt of ['{', 'null', '7', '[]', '{}', '{"paket":"gold"}']) assert.equal(gemerktesFormular(tab({ [schluessel]: inhalt })), null, inhalt)
  const halb = gemerktesFormular(tab({ [schluessel]: JSON.stringify({ paket: 'premium', links: 'x', eingabe: 5, email: {}, nutzung: 'abriss', zahlungsart: 'bar' }) }))
  assert.deepEqual(halb, { paket: 'premium', links: [''], eingabe: 'link', email: '', eigenkapital: '', haushaltsnetto: '', nutzung: '', zahlungsart: 'andere' })
})

test('Ist der Speicher gesperrt, läuft die Bestellung trotzdem weiter', () => {
  assert.doesNotThrow(() => formularMerken(EINGABEN, gesperrt))
  assert.doesNotThrow(() => formularVergessen(gesperrt))
  assert.equal(gemerktesFormular(gesperrt), null)
})

test('Zurück von der Kasse: über ihren Pfeil oder über „Zurück“ im Browser', () => {
  assert.equal(vonDerKasseZurueck('?payment=cancelled', 'navigate'), true)
  assert.equal(vonDerKasseZurueck('?von=erweiterung&payment=cancelled', 'navigate'), true)
  assert.equal(vonDerKasseZurueck('', 'back_forward'), true)
})

test('Ein normaler Besuch füllt nichts aus', () => {
  for (const [adresse, navigation] of [['', 'navigate'], ['', 'reload'], ['', undefined], ['?payment=success', 'navigate'], ['?payment=cancelledx', 'navigate']]) {
    assert.equal(vonDerKasseZurueck(adresse, navigation), false, adresse + ' ' + navigation)
  }
})
