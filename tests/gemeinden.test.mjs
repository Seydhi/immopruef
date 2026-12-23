// Ort und Postleitzahl → Preisgebiet: Passt src/lib/gemeinden.json zu den Preisdaten?
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { namensform, zerlegt } from '../src/lib/orte.ts'
import { plzLaender } from '../src/lib/plz.ts'

const lies = (name) => JSON.parse(readFileSync(new URL(`../src/lib/${name}.json`, import.meta.url), 'utf8'))
const gemeinden = lies('gemeinden'), nrw = lies('nrw-preise'), { regionen, laender } = lies('landkreise')
const voll = (r) => [r.t && r.t !== 'Stadt' ? `${r.t} ${r.n}` : r.n, r.teil].filter(Boolean).join(', ')
const landVon = new Map([...nrw.orte.map((o) => [o.i, 'Nordrhein-Westfalen']), ...regionen.map((r) => [voll(r), laender[r.l]])])
const zeilen = Object.entries(gemeinden).flatMap(([ziel, text]) => {
  let von = 0
  return text.split('|').map((teil) => {
    const [, weiter, laenge, namen] = teil.match(/^(\d+)(?:-(\d+))?(.*)$/) ?? assert.fail(`${ziel}: ${teil}`)
    von += Number(weiter)
    return { ziel, von, bis: von + Number(laenge ?? 0), namen: namen ? namen.split(',') : [] }
  })
})
const plz = (n) => String(n).padStart(5, '0')

test('Jedes Ziel gibt es in den Preisdaten', () => {
  assert.deepEqual(Object.keys(gemeinden).filter((z) => !landVon.has(z)), [])
  assert.deepEqual(nrw.orte.filter((o) => !gemeinden[o.i]).map((o) => o.n), [], 'NRW-Gemeinde ohne Postleitzahl')
  assert.deepEqual(regionen.filter((r) => laender[r.l] !== 'Nordrhein-Westfalen' && !gemeinden[voll(r)]).map(voll), [], 'Gebiet ohne Gemeinde')
})
test('Jede Postleitzahl liegt im Bundesland ihres Gebiets', () => {
  assert.deepEqual(zeilen.filter((z) => z.von > z.bis || !plzLaender(plz(z.von)).includes(landVon.get(z.ziel))).map((z) => `${plz(z.von)} ${z.ziel}`), [])
})
test('Ortsnamen sind brauchbar', () => {
  const namen = zeilen.flatMap((z) => z.namen)
  assert.ok(new Set(namen).size > 10_000, String(new Set(namen).size))
  assert.deepEqual(namen.filter((n) => !/^[A-ZÄÖÜ][\wäöüßéëÄÖÜ ()/.’'-]+$/.test(n)), [])
  // Bundesländer sind keine Orte, außer den Stadtstaaten
  assert.deepEqual(laender.filter((l) => namen.includes(l)), ['Berlin', 'Bremen', 'Hamburg'])
})
test('Stadtteile großer Städte, die wie eine Gemeinde heißen', () => {
  const teile = Object.entries(lies('stadtteile')).map(([ziel, namen]) => [ziel, namen.split(',')])
  assert.deepEqual(teile.filter(([z]) => !landVon.has(z)).map(([z]) => z), [], 'Ziel ohne Preisgebiet')
  const stamm = (n) => namensform(zerlegt(n)[0]), orte = new Set([...zeilen.flatMap((z) => z.namen), ...nrw.orte.map((o) => o.n)].map(stamm))
  assert.deepEqual(teile.flatMap(([z, namen]) => namen.filter((n) => !/^[A-ZÄÖÜ][\wäöüß. ]+$/.test(n) || !orte.has(stamm(n))).map((n) => `${n} (${z})`)), [], 'heißt nicht wie eine Gemeinde')
  const zahl = teile.flatMap(([, namen]) => namen).length
  assert.ok(zahl > 200 && zahl < 500, String(zahl))
})
test('Orte liegen im richtigen Gebiet, auch nach einer Eingemeindung', () => {
  const gebiet = (n, name) => zeilen.filter((z) => z.von <= n && z.bis >= n && z.namen.includes(name)).map((z) => z.ziel)
  for (const [n, name, ziel] of [
    [36100, 'Petersberg', 'Landkreis Fulda, ohne Stadt Fulda'], [37445, 'Walkenried', 'Landkreis Göttingen, Altkreis Osterode am Harz'],
    // Seit 2016, 2019 und 2023 Teil einer anderen Gemeinde, zum Teil in einem anderen Landkreis
    [37447, 'Wieda', 'Landkreis Göttingen, Altkreis Osterode am Harz'], [98559, 'Gehlberg', 'Suhl'], [36452, 'Andenhausen', 'Landkreis Schmalkalden-Meiningen'],
    [98739, 'Piesau', 'Landkreis Sonneberg'], [98739, 'Schmiedefeld', 'Landkreis Saalfeld-Rudolstadt'], [99976, 'Dünwald', 'Landkreis Eichsfeld'],
  ]) assert.deepEqual(gebiet(n, name), [ziel], name)
})
test('Große Städte sind vollständig', () => {
  const da = (n, ziel) => zeilen.some((z) => z.ziel === ziel && z.von <= n && z.bis >= n)
  for (const [ziel, ...liste] of [
    ['Leipzig', 4103, 4229, 4315, 4357], ['Dresden', 1067, 1219, 1328, 1465], ['Rostock', 18055, 18107, 18147], ['Heidelberg', 69115, 69117, 69126],
    ['Stuttgart', 70173, 70619], ['Chemnitz', 9111, 9228, 9247], ['Bremerhaven', 27568, 27580], ['München', 80331, 81477, 81929], ['Berlin', 10115, 14199],
    ['Kassel', 34117, 34134], ['Weimar', 99423, 99428], ['05315000', 50667, 51149], ['05913000', 44135, 44388],
  ]) for (const n of liste) assert.ok(da(n, ziel), `${plz(n)} ${ziel}`)
  assert.ok(!da(9212, 'Chemnitz'), 'Limbach-Oberfrohna gehört nicht zu Chemnitz')
})
