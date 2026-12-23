// Die KI schreibt Feldnamen ab und verschreibt sich dabei selten. Ohne Reparatur fehlt der Wert dann im bezahlten Bericht.
import test from 'node:test'
import assert from 'node:assert/strict'
import { STANDARD_SCHEMA, PREMIUM_SCHEMA } from '../supabase/functions/analyze/schema.ts'
import { repariereFeldnamen } from '../supabase/functions/analyze/feldnamen.ts'

const energie = (rest) => ({ effizienzklasse: 'D', endenergiebedarf: '140 kWh', heizungstyp: 'Gas', heizungsalter: '20 Jahre', gegPflicht: { besteht: false, details: 'keine' }, heizkostenJahr: '2.000 €', sanierungsoptionen: [], ...rest })

test('Ein verschriebener Feldname wird berichtigt, der Wert bleibt gleich', () => {
  const bericht = { energieanalyse: energie({ foermittelGesamt: 'KfW 458: 30 %' }) }
  assert.deepEqual(repariereFeldnamen(bericht, STANDARD_SCHEMA), ['energieanalyse.foermittelGesamt → foerdermittelGesamt'])
  assert.equal(bericht.energieanalyse.foerdermittelGesamt, 'KfW 458: 30 %')
  assert.equal('foermittelGesamt' in bericht.energieanalyse, false)
})

test('Umlaute, ß und Unterstriche in Feldnamen werden berichtigt, auch in Listen', () => {
  const bericht = { energieanalyse: energie({ foerdermittelGesamt: '', sanierungsoptionen: [{ maßnahme: 'Fenster', kosten: '10.000 €', ersparnis: '100 €', förderung: '15 %' }] }), gesamtkosten: { geschaetzte_sanierung: '36.000 €' } }
  assert.equal(repariereFeldnamen(bericht, STANDARD_SCHEMA).length, 3)
  assert.deepEqual(bericht.energieanalyse.sanierungsoptionen[0], { kosten: '10.000 €', ersparnis: '100 €', massnahme: 'Fenster', foerderung: '15 %' })
  assert.equal(bericht.gesamtkosten.geschaetzteSanierung, '36.000 €')
})

test('Auch im Premium-Teil wird berichtigt', () => {
  const bericht = { premiumReport: { gutachterEmpfelung: { empfohlen: true, grund: 'Baujahr', geschaetzteKosten: '300–800 €' } } }
  repariereFeldnamen(bericht, PREMIUM_SCHEMA)
  assert.equal(bericht.premiumReport.gutachterEmpfehlung?.empfohlen, true)
})

test('Was nicht eindeutig ist, bleibt stehen', () => {
  // Zusätzliches Feld, nichts fehlt
  const zusatz = { finanzierung: { stresstest: [{ szenario: 'Zins', monatlicheRate: '1.000 €', bewertung: 'tragbar', belastungsquote: '30 %', erlaeuterung: 'Rechenweg' }] } }
  const vorher = structuredClone(zusatz)
  assert.deepEqual(repariereFeldnamen(zusatz, STANDARD_SCHEMA), [])
  assert.deepEqual(zusatz, vorher)
  // Vorhandenes Feld wird nie überschrieben
  const beide = { energieanalyse: energie({ foerdermittelGesamt: 'richtig', foermittelGesamt: 'falsch' }) }
  assert.deepEqual(repariereFeldnamen(beide, STANDARD_SCHEMA), [])
  assert.equal(beide.energieanalyse.foerdermittelGesamt, 'richtig')
  // Falsche Art von Wert
  const liste = { energieanalyse: energie({ foermittelGesamt: ['a'] }) }
  assert.deepEqual(repariereFeldnamen(liste, STANDARD_SCHEMA), [])
  // Zwei Kandidaten für ein Feld
  const zwei = { energieanalyse: energie({ foermittelGesamt: 'a', foerdermittlGesamt: 'b' }) }
  assert.deepEqual(repariereFeldnamen(zwei, STANDARD_SCHEMA), [])
  // Kurze Namen brauchen eine genaue Übereinstimmung
  const kurz = { objektdaten: [{ merkmal: 'Lage', wer: 'Berlin' }] }
  assert.deepEqual(repariereFeldnamen(kurz, STANDARD_SCHEMA), [])
})

test('Leere oder unerwartete Antworten machen keinen Fehler', () => {
  for (const wert of [null, undefined, 'Text', 5, [], {}]) assert.deepEqual(repariereFeldnamen(wert, STANDARD_SCHEMA), [])
  assert.deepEqual(repariereFeldnamen({ energieanalyse: null, modernisierung: 'Text', objektdaten: {} }, STANDARD_SCHEMA), [])
})
