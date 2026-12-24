import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seite } from '../scripts/absprung.mjs'

const daten = (mehr = {}) => ({ heute: '2026-12-30', uhr: '30.12.2026, 09:00', zeilen: [], bezahlt: [], vorher: { start: 0, angefangen: 0 }, ...mehr })
const zeile = (name, n, mehr = {}) => ({ tag: '2026-12-29', name, path: '/bestellung', ref: '', n, ...mehr })
const abschnitt = (html, tage) => html.split('<section ').find((a) => a.startsWith(`data-tage="${tage}"`))

test('Ohne Besuche steht das auch so da, ohne Nullen und ohne „NaN“', () => {
  const [html] = seite(daten()).split('<script>') // im Skript selbst kommt „undefined“ vor
  assert.match(html, /Noch keine Besuche/)
  assert.doesNotMatch(html, /NaN|undefined|Infinity/)
})

test('Der größte Absprung steht oben, mit Zahl und Bedeutung', () => {
  const a = abschnitt(seite(daten({ zeilen: [zeile('start_geoeffnet', 40), zeile('formular_gesehen', 10), zeile('formular_gestartet', 9)] })), 30)
  assert.match(a, /30 von 40 <span>Besuchen<\/span>/)
  assert.match(a, /Gar nicht bis zum Formular gescrollt\./)
})

test('Bezahlte Bestellungen kommen aus der Bestellliste und zählen als letzter Schritt', () => {
  const weg = ['start_geoeffnet', 'formular_gesehen', 'formular_gestartet', 'inserat_eingetragen', 'email_eingetragen', 'zustimmung_gegeben', 'bestellung_geklickt', 'kasse_geoeffnet']
  const a = abschnitt(seite(daten({ zeilen: weg.map((n) => zeile(n, 2)), bezahlt: [{ tag: '2026-12-29', n: 2 }] })), 30)
  assert.doesNotMatch(a, /Auf der Bezahlseite, aber nicht bezahlt/)
})

test('Der Hinweis auf wenige Besuche verschwindet, sobald genug da sind', () => {
  const mit = (n) => abschnitt(seite(daten({ zeilen: [zeile('start_geoeffnet', n)] })), 30)
  assert.match(mit(29), /noch wenige Besuche/)
  assert.doesNotMatch(mit(30), /noch wenige Besuche/)
})

test('Älteres zählt nur im passenden Zeitraum', () => {
  const html = seite(daten({ zeilen: [zeile('start_geoeffnet', 5, { tag: '2026-12-01' })] }))
  assert.match(abschnitt(html, 7), /Noch keine Besuche/)
  assert.match(abschnitt(html, 30), /5 von 5/)
})

test('Fremder Text aus der Datenbank kann kein HTML einschleusen', () => {
  assert.doesNotMatch(seite(daten({ zeilen: [zeile('start_geoeffnet', 3, { ref: '<img src=x onerror=alert(1)>' }), zeile('hindernis', 1, { path: '/bestellung/<b>x' })] })), /<img src=x|<b>x/)
})
