// Auswertung der Absprünge: aus Tagessummen wird, wo Besuche enden.
import test from 'node:test'
import assert from 'node:assert/strict'
import { SCHRITTE } from '../src/lib/bestellweg.ts'
import { WEG, CHECK, stufen, groessterVerlust, proTag, gruende, nachInserat, nachZahlungsart, nachHerkunft, seit } from '../scripts/absprung-rechnen.mjs'

const z = (tag, name, n, path = '/bestellung', ref = '') => ({ tag, name, n, path, ref })

test('Die Auswertung kennt genau die Schritte, die das Formular zählt', () => {
  assert.deepEqual(WEG.map((s) => s.name), [...SCHRITTE, 'bezahlt'])
})

test('Der Unterschied zwischen zwei Schritten ist die Zahl der Absprünge', () => {
  const s = stufen([z('2026-12-25', 'start_geoeffnet', 10), z('2026-12-26', 'start_geoeffnet', 5), z('2026-12-25', 'formular_gesehen', 4), z('2026-12-25', 'formular_gestartet', 1)], WEG)
  assert.deepEqual(s.slice(0, 4).map((x) => [x.n, x.gegangen]), [[15, 11], [4, 3], [1, 1], [0, 0]])
  assert.equal(groessterVerlust(s), 0)
})

test('Ohne Besuche gibt es keinen größten Verlust', () => {
  assert.equal(groessterVerlust(stufen([], WEG)), -1)
})

test('Bezahlt trotz Zählsperre: Es entsteht kein negativer Absprung', () => {
  const s = stufen([z('2026-12-25', 'kasse_geoeffnet', 1, '/bestellung/link/paypal'), z('2026-12-25', 'bezahlt', 2)], WEG)
  assert.deepEqual(s.slice(-2).map((x) => [x.n, x.gegangen]), [[1, 0], [2, 0]])
})

test('Die alte Zählung mit dem Pfad „/“ mischt sich nicht unter die neue', () => {
  assert.equal(stufen([z('2026-12-24', 'formular_gestartet', 2, '/')], WEG)[2].n, 0)
})

test('Tag für Tag: wo die Besuche geendet haben, neuester Tag zuerst', () => {
  const t = proTag([z('2026-12-25', 'start_geoeffnet', 3), z('2026-12-25', 'formular_gesehen', 1), z('2026-12-26', 'start_geoeffnet', 2)], WEG)
  assert.deepEqual(t.map((x) => [x.tag, x.besuche, x.enden.slice(0, 2)]), [['2026-12-26', 2, [2, 0]], ['2026-12-25', 3, [2, 1]]])
})

test('Gründe mit verständlichem Text, häufigster zuerst', () => {
  const g = gruende([z('2026-12-25', 'hindernis', 1, '/bestellung/ohne-email'), z('2026-12-25', 'hindernis', 3, '/bestellung/fremder-link'), z('2026-12-26', 'zahlung_zurueck', 2), z('2026-12-25', 'hindernis', 9, '/kostenloser-expose-check/nur-link')], WEG)
  assert.deepEqual(g.map((x) => x.n), [3, 2, 1])
  assert.match(g[0].text, /Portal/)
})

test('Beim kostenlosen Check zählen Beispiel und fehlgeschlagene Texte nicht als Ergebnis', () => {
  const P = '/kostenloser-expose-check'
  const zeilen = [z('2026-12-25', 'seite', 8, P), z('2026-12-25', 'check_gestartet', 5, P), z('2026-12-25', 'check_ergebnis', 2, `${P}/text`), z('2026-12-25', 'check_ergebnis', 1, P), z('2026-12-25', 'check_ergebnis', 4, `${P}/beispiel`), z('2026-12-25', 'check_ergebnis', 1, `${P}/text-miete`), z('2026-12-25', 'check_zur_analyse', 1, P), z('2026-12-25', 'seite', 50, '/blog')]
  assert.deepEqual(stufen(zeilen, CHECK).map((x) => [x.n, x.gegangen]), [[8, 3], [5, 2], [3, 2], [1, 0]])
  assert.match(gruende(zeilen, CHECK)[0].text, /Mietangebot/)
})

test('Nach Art des Inserats: von eingetragen bis Bezahlseite', () => {
  const n = nachInserat([z('2026-12-25', 'inserat_eingetragen', 4, '/bestellung/is24'), z('2026-12-25', 'kasse_geoeffnet', 1, '/bestellung/is24/andere'), z('2026-12-25', 'inserat_eingetragen', 2, '/bestellung/upload')])
  assert.deepEqual(n.map((x) => [x.art, x.eingetragen, x.kasse]), [['is24', 4, 1], ['upload', 2, 0]])
})

test('Zeitraum: „7 Tage“ sind heute und die sechs Tage davor', () => {
  const zeilen = ['2026-12-18', '2026-12-19', '2026-12-25'].map((t) => z(t, 'start_geoeffnet', 1))
  assert.deepEqual(seit(zeilen, 7, '2026-12-25').map((x) => x.tag), ['2026-12-19', '2026-12-25'])
  assert.equal(seit(zeilen, 0, '2026-12-25').length, 3)
})

test('Zahlungsart und Herkunft', () => {
  const zeilen = [z('2026-12-25', 'start_geoeffnet', 5, '/bestellung', 'google.com'), z('2026-12-25', 'start_geoeffnet', 6), z('2026-12-25', 'formular_gesehen', 2, '/bestellung', 'google.com'), z('2026-12-25', 'kasse_geoeffnet', 1, '/bestellung/link/paypal', 'google.com')]
  assert.deepEqual(nachZahlungsart(zeilen), [{ art: 'paypal', n: 1 }])
  assert.deepEqual(nachHerkunft(zeilen), [{ ref: '', n: [6, 0, 0, 0] }, { ref: 'google.com', n: [5, 2, 0, 1] }])
})
