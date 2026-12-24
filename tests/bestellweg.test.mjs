// Zählung der Schritte im Bestellformular: Jeder Schritt zählt je Besuch einmal und nur in fester Reihenfolge.
// Nur dann ist der Unterschied zwischen zwei Schritten die Zahl der Besuche, die dort enden.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { SCHRITTE, bestellweg, fehlendes } from '../src/lib/bestellweg.ts'

const LEER = { gesehen: false, angefasst: false, inserat: null, email: false, zustimmung: false }
const messe = () => {
  const gezaehlt = []
  return { gezaehlt, weg: bestellweg((name, pfad) => gezaehlt.push(`${name} ${pfad}`)) }
}

test('Wer nur die Startseite öffnet, zählt genau einmal', () => {
  const { gezaehlt, weg } = messe()
  weg.stand(LEER)
  weg.stand(LEER)
  assert.deepEqual(gezaehlt, ['start_geoeffnet /bestellung'])
})

test('Der ganze Weg der Reihe nach, mit Art des Inserats und Zahlungsart', () => {
  const { gezaehlt, weg } = messe()
  weg.stand(LEER)
  weg.stand({ ...LEER, gesehen: true })
  weg.stand({ ...LEER, gesehen: true, angefasst: true })
  weg.stand({ gesehen: true, angefasst: true, inserat: 'is24', email: false, zustimmung: false })
  weg.stand({ gesehen: true, angefasst: true, inserat: 'is24', email: true, zustimmung: false })
  weg.stand({ gesehen: true, angefasst: true, inserat: 'is24', email: true, zustimmung: true })
  weg.geklickt('is24')
  weg.kasse('is24', 'paypal')
  assert.deepEqual(gezaehlt, [
    'start_geoeffnet /bestellung',
    'formular_gesehen /bestellung',
    'formular_gestartet /bestellung',
    'inserat_eingetragen /bestellung/is24',
    'email_eingetragen /bestellung/is24',
    'zustimmung_gegeben /bestellung/is24',
    'bestellung_geklickt /bestellung/is24',
    'kasse_geoeffnet /bestellung/is24/paypal',
  ])
})

test('Wer zuerst die E-Mail einträgt, zählt dort erst, wenn auch das Inserat da ist', () => {
  const { gezaehlt, weg } = messe()
  weg.stand({ ...LEER, gesehen: true, angefasst: true, email: true, zustimmung: true })
  assert.equal(gezaehlt.at(-1), 'formular_gestartet /bestellung')
  weg.stand({ gesehen: true, angefasst: true, inserat: 'link', email: true, zustimmung: true })
  assert.deepEqual(gezaehlt.slice(3), ['inserat_eingetragen /bestellung/link', 'email_eingetragen /bestellung/link', 'zustimmung_gegeben /bestellung/link'])
})

test('Ein vorausgefüllter Link ist noch kein eigener Schritt', () => {
  const { gezaehlt, weg } = messe()
  weg.stand({ ...LEER, gesehen: true, inserat: 'link' })
  assert.deepEqual(gezaehlt, ['start_geoeffnet /bestellung', 'formular_gesehen /bestellung'])
})

test('Wer etwas anfasst, hat das Formular auch gesehen', () => {
  const { gezaehlt, weg } = messe()
  weg.stand({ ...LEER, angefasst: true })
  assert.deepEqual(gezaehlt.map((z) => z.split(' ')[0]), ['start_geoeffnet', 'formular_gesehen', 'formular_gestartet'])
})

test('Wieder gelöschte Eingaben zählen beim zweiten Mal nicht noch einmal', () => {
  const { gezaehlt, weg } = messe()
  const mitLink = { ...LEER, gesehen: true, angefasst: true, inserat: 'link' }
  weg.stand(mitLink)
  weg.stand({ ...mitLink, inserat: null })
  weg.stand({ ...mitLink, inserat: 'upload' })
  assert.equal(gezaehlt.filter((z) => z.startsWith('inserat_eingetragen')).length, 1)
})

test('Zurück von der Bezahlseite: Die Schritte davor zählen nicht doppelt', () => {
  const { gezaehlt, weg } = messe()
  weg.zurueck()
  weg.stand({ gesehen: true, angefasst: true, inserat: 'link', email: true, zustimmung: true })
  weg.geklickt('link')
  weg.kasse('link', 'andere')
  assert.deepEqual(gezaehlt, ['zahlung_zurueck /bestellung'])
})

test('Was beim Klick auf „Bestellen“ fehlt', () => {
  const voll = { gesehen: true, angefasst: true, inserat: 'link', email: true, zustimmung: true }
  assert.deepEqual(fehlendes(voll, { inserat: true, email: true }), [])
  assert.deepEqual(fehlendes(LEER, { inserat: false, email: false }), ['ohne-inserat', 'ohne-email', 'ohne-zustimmung'])
  assert.deepEqual(fehlendes({ ...voll, inserat: null, email: false }, { inserat: true, email: true }), ['fremder-link', 'email-falsch'])
})

test('Hindernisse nennen nur den Grund', () => {
  const { gezaehlt, weg } = messe()
  weg.hindernis('fremder-link')
  assert.deepEqual(gezaehlt, ['hindernis /bestellung/fremder-link'])
})

// Unbekannte Namen verwirft die Datenbank ohne Meldung. Fehlt einer in der Liste, fehlt er für immer in den Zahlen.
test('Die Datenbank kennt jedes Ereignis der Website, und jeder Pfad passt in ihr Muster', () => {
  const ordner = new URL('../supabase/migrations/', import.meta.url)
  const letzte = readdirSync(ordner).sort().map((d) => readFileSync(new URL(d, ordner), 'utf8')).filter((s) => s.includes('function public.track_event')).at(-1)
  const erlaubt = [...letzte.match(/p_name not in \(([^)]+)\)/)[1].matchAll(/'([a-z_]+)'/g)].map((m) => m[1]).sort()
  const quelle = readFileSync(new URL('../src/lib/track.ts', import.meta.url), 'utf8')
  const namen = [...quelle.slice(quelle.indexOf('export type TrackEvent'), quelle.indexOf('const SEEN')).matchAll(/'([a-z_]+)'/g)].map((m) => m[1]).sort()
  assert.deepEqual(namen, erlaubt)
  for (const s of SCHRITTE) assert.ok(namen.includes(s), s)
  const { gezaehlt, weg } = messe()
  weg.stand({ gesehen: true, angefasst: true, inserat: 'upload', email: true, zustimmung: true })
  weg.geklickt('upload')
  weg.kasse('upload', 'paypal')
  weg.hindernis('hochladen-gescheitert')
  for (const z of gezaehlt) assert.match(z.split(' ')[1], /^\/[a-z0-9/_-]{0,119}$/)
})
