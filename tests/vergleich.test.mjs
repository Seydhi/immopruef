import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { liesExpose } from '../src/lib/expose.ts'
import * as B from './beispiele.mjs'

// Die Preisdaten liegen als JSON vor, deshalb lädt hier Vite die Module
const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true }, logLevel: 'error' })
after(() => vite.close())
const { findeStellen, sucheStelle, stellenName, stellenLand, trefferName, vergleiche, ortshinweis } = await vite.ssrLoadModule('/src/lib/vergleich.ts')

const { GEMEINDEN } = await vite.ssrLoadModule('/src/lib/gemeinden.ts')
const { LAENDER, REGIONEN, inselhinweis, sucheRegion, voll } = await vite.ssrLoadModule('/src/lib/landkreise.ts')
const { KREISE } = await vite.ssrLoadModule('/src/lib/nrw.ts')
const { INSELN, inOrt } = await vite.ssrLoadModule('/src/lib/orte.ts')
const { anfrage, eckdaten, jahrHinweis, kosten, kurzfassung, offenePunkte, pruefeText, punkteFuer, urteil, vollstaendig, zusammenfassung } = await vite.ssrLoadModule('/src/lib/check.ts')

test('Überschrift und Anschrift nennen verschiedene Orte: Beide stehen zur Wahl', () => {
  const lage = { plz: '30159', ort: 'Hannover', land: 'Niedersachsen', kreise: [] }
  const { ort, land, stellen } = findeStellen({ ...lage, vielleicht: ['Burgdorf'] })
  assert.deepEqual([ort, land, ...stellen.map(stellenName)], [undefined, 'Niedersachsen', 'Hannover', 'Landkreis Wolfenbüttel', 'Region Hannover, ländliche Gemeinden'])
  // Stadtteile, Orte weit weg und Namen, die es nicht gibt, stören nicht
  for (const vielleicht of [['Linden'], ['Hannover-Linden'], ['Hannover'], ['Köln'], ['Traumlage'], []]) assert.deepEqual(findeStellen({ ...lage, vielleicht }).stellen.map(stellenName), ['Hannover'], vielleicht[0])
  assert.equal(findeStellen({ ...lage, vielleicht: ['Linden'] }).ort, 'Hannover')
})
test('Bei zwei Orten gehört die Anschrift nicht sicher zum Angebot', async () => {
  const lies = async (titel) => { const { angebot: a, stellen } = await pruefeText(`Einfamilienhaus in ${titel} mit Garten\nKaufpreis: 389.000 €\nWohnfläche: 135 m²\nBaujahr: 1978\nGeorgstraße 12\n30159 Hannover`); return [stellen.length, a.ort, a.plz, a.da.includes('adresse')] }
  assert.deepEqual(await lies('Burgdorf'), [3, undefined, undefined, false], 'sonst stünde die Postleitzahl des Büros in der Nachricht an den Makler')
  assert.deepEqual(await lies('Hannover'), [1, 'Hannover', '30159', true])
})

test('Eine kleine Gemeinde heißt wie ein Stadtteil einer Großstadt: Der Besucher wählt', () => {
  for (const [name, stadt, kreis] of [
    ['Eppendorf', 'Hamburg', 'Landkreis Mittelsachsen'], ['Biesdorf', 'Berlin', 'Eifelkreis Bitburg-Prüm'], ['Langenhorn', 'Hamburg', 'Kreis Nordfriesland, ohne Tourismuslagen'], ['Harburg', 'Hamburg', 'Landkreis Donau-Ries'],
    ['Moosach', 'München', 'Landkreis Ebersberg'], ['Vaihingen', 'Stuttgart', 'Landkreis Ludwigsburg'], ['Britz', 'Berlin', 'Landkreis Barnim, ohne Umland Berlin'], ['Kaulsdorf', 'Berlin', 'Landkreis Saalfeld-Rudolstadt'], ['Höchst', 'Frankfurt am Main', 'Odenwaldkreis'],
  ]) for (const lage of [{ ort: name }, { vielleicht: [name] }]) {
    const { ort, stellen } = findeStellen({ kreise: [], ...lage }), da = stellen.map(stellenName)
    assert.ok(da.includes(stadt) && da.includes(kreis), `${name}: ${da.join(' + ')}`)
    assert.equal(ort, name, 'so heißt es dann in der Frage')
  }
  // Mit Postleitzahl, Bundesland oder Landkreis ist es klar
  assert.deepEqual(wo('20249', 'Eppendorf'), ['Hamburg', 'Hamburg'])
  assert.deepEqual(wo('09575', 'Eppendorf'), ['Sachsen', 'Landkreis Mittelsachsen'])
  assert.deepEqual(wo(undefined, 'Harburg', { land: 'Bayern' }), ['Bayern', 'Landkreis Donau-Ries'])
  assert.deepEqual(wo(undefined, 'Moosach', { kreise: ['Ebersberg'] }), ['Bayern', 'Landkreis Ebersberg'])
  // „In 90 Minuten sind Sie in Hamburg“ macht aus dem Dorf keinen Stadtteil, „Hamburg“ in einer zweiten Überschrift schon
  assert.deepEqual(wo(undefined, 'Langenhorn', { land: 'Hamburg', landUnsicher: true }), [undefined, 'Hamburg', 'Kreis Nordfriesland, ohne Tourismuslagen'])
  assert.deepEqual(wo(undefined, undefined, { vielleicht: ['Eppendorf', 'Hamburg'] }), ['Hamburg', 'Hamburg'])
  // Weiler zählen nicht, wenn es eine größere Gemeinde gleichen Namens gibt
  assert.deepEqual(wo(undefined, 'Olpe'), ['Nordrhein-Westfalen', 'Olpe'], 'Olpe liegt auch in Wuppertal')
  // Große Städte und Orte ohne Namensvetter führen weiter ohne Frage zum Ziel
  for (const [ort, gebiet] of [['Münster', 'Münster'], ['Gifhorn', 'Landkreis Gifhorn'], ['Eggenfelden', 'Landkreis Rottal-Inn'], ['Bönningstedt', 'Kreis Pinneberg, Großraum Hamburg']]) assert.deepEqual(wo(undefined, ort).slice(1), [gebiet])
})
test('Suche von Hand findet auch diese Stadtteile', () => {
  const namen = (t) => sucheStelle(t).map(trefferName)
  assert.ok(namen('Harburg').includes('Harburg (Hamburg)') && namen('Harburg').includes('Harburg (Schwaben) (Landkreis Donau-Ries)'), namen('Harburg').join(' + '))
  assert.ok(namen('Rheinhausen').includes('Rheinhausen (Duisburg)'), namen('Rheinhausen').join(' + '))
})

test('Bei jungen Häusern fragt niemand nach dem Alter von Heizung und Dach', () => {
  const ids = (...x) => punkteFuer(...x).map((p) => p.id)
  const jahr = new Date().getFullYear()
  assert.ok(ids('haus', true, 1975).includes('heizung') && ids('haus', true).includes('dach'))
  assert.deepEqual(ids('haus', true, jahr - 5), ['baujahr', 'energie', 'grundstueck', 'adresse'])
  assert.ok(!ids('wohnung', false, jahr).includes('heizung'))
  assert.ok(ids('haus', true, jahr - 11).includes('heizung'))
})
test('Was noch nicht gebaut ist, hat weder Energieausweis noch Heizungsalter oder Protokolle', () => {
  const jahr = new Date().getFullYear(), punkte = (...x) => punkteFuer(...x), ids = (...x) => punkte(...x).map((p) => p.id)
  // Hausbaufirma: Das Haus steht noch nicht, und ein Grundstück gehört nicht dazu
  for (const baujahr of [undefined, jahr, jahr + 1]) for (const ausText of [true, false]) assert.deepEqual(ids('haus', ausText, baujahr, true), ['energie', 'baubeschreibung', 'festpreis'])
  // Bauträger: Der Boden ist dabei
  assert.deepEqual(ids('haus', true, jahr + 1), ['baujahr', 'energie', 'baubeschreibung', 'grundstueck', 'adresse'])
  assert.deepEqual(ids('wohnung', false, jahr + 1), ['baujahr', 'energie', 'baubeschreibung', 'hausgeld', 'adresse'])
  for (const p of [punkte('haus', true, undefined, true), punkte('wohnung', true, jahr + 1)]) assert.equal(p.find((x) => x.id === 'energie').label, 'Energiestandard')
  // Ist das Haus fertig, bleibt alles wie bisher
  for (const baujahr of [undefined, 1975, jahr - 5, jahr]) {
    const p = punkte('haus', true, baujahr)
    assert.equal(p.find((x) => x.id === 'energie').label, 'Energiekennwert und Effizienzklasse')
    assert.ok(!p.some((x) => ['baubeschreibung', 'festpreis'].includes(x.id)))
  }
  assert.ok(ids('wohnung', true, jahr - 5).includes('protokolle'))
  assert.match(jahrHinweis(jahr + 1), /noch nicht fertig/)
  assert.doesNotMatch(jahrHinweis(jahr), /noch nicht fertig/)
})
test('Nachricht und Kurztext passen zu einem Haus, das noch niemand besichtigen kann', () => {
  const haus = { art: 'haus', preis: 289_000, flaeche: 135, land: 'Niedersachsen', provision: 3.57 }
  assert.match(anfrage(['A?', 'B?'], haus, 'Gifhorn'), /Vor einer Besichtigung habe ich noch einige Fragen:/)
  assert.match(anfrage(['A?'], haus, 'Gifhorn', true), /das Haus in Gifhorn für 289\.000\u00a0€\. Vorab habe ich noch eine Frage:\n\nA\?/)
  assert.doesNotMatch(anfrage(['A?', 'B?'], haus, 'Gifhorn', true), /Besichtigung/)
  const text = (mehr) => zusammenfassung(haus, { auffaellig: [], fehlt: [], ...mehr })
  assert.match(text({}), /Mit Nebenkosten/)
  assert.doesNotMatch(text({ warnungen: ['ohnegrund'] }), /Mit Nebenkosten/)
})
test('Versteigerung: Gericht statt Notar, und kein Makler', () => {
  const haus = { art: 'haus', preis: 200_000, flaeche: 120, land: 'Niedersachsen', provision: 3.57 }
  const rund = (k) => Object.fromEntries(Object.entries(k).map(([n, w]) => [n, Math.round(w)]))
  assert.deepEqual(rund(kosten(haus)), { grest: 10_000, notar: 4_000, makler: 7_140, neben: 21_140, gesamt: 221_140 })
  assert.deepEqual(rund(kosten(haus, ['vermietet', 'versteigerung'])), { grest: 10_000, notar: 1_400, makler: 0, neben: 11_400, gesamt: 211_400 })
  assert.match(zusammenfassung(haus, { auffaellig: [], fehlt: [], warnungen: ['versteigerung'] }), /Mit Nebenkosten: 211\.400/)
})
const wo = (plz, ort, mehr = {}) => {
  const { land, stellen } = findeStellen({ plz, ort, kreise: [], ...mehr })
  return [land, ...stellen.map(stellenName)]
}
test('Postleitzahl und Ort führen direkt zum Gebiet', () => {
  for (const [plz, ort, land, gebiet] of [
    ['48147', 'Münster', 'Nordrhein-Westfalen', 'Münster'],
    ['50823', 'Köln-Ehrenfeld', 'Nordrhein-Westfalen', 'Köln'],
    ['33790', 'Halle', 'Nordrhein-Westfalen', 'Halle (Westf.)'],
    ['44575', 'Castrop-Rauxel', 'Nordrhein-Westfalen', 'Castrop-Rauxel'],
    ['38518', 'Gifhorn', 'Niedersachsen', 'Landkreis Gifhorn'],
    ['30880', 'Laatzen', 'Niedersachsen', 'Region Hannover, Großraum Hannover'],
    ['69502', 'Hemsbach', 'Baden-Württemberg', 'Rhein-Neckar-Kreis'],
    ['84095', 'Furth', 'Bayern', 'Landkreis Landshut'],
    ['35510', 'Butzbach', 'Hessen', 'Wetteraukreis, ohne Rhein-Main-Gebiet'],
    ['63450', 'Hanau', 'Hessen', 'Main-Kinzig-Kreis, Rhein-Main-Gebiet'],
    ['21614', 'Buxtehude', 'Niedersachsen', 'Landkreis Stade, Großraum Hamburg'],
    ['06108', 'Halle', 'Sachsen-Anhalt', 'Halle (Saale)'],
    ['60311', 'Frankfurt', 'Hessen', 'Frankfurt am Main'],
    ['15230', 'Frankfurt', 'Brandenburg', 'Frankfurt (Oder)'],
    ['23552', 'Hansestadt Lübeck', 'Schleswig-Holstein', 'Lübeck'],
    ['61348', 'Bad Homburg vor der Höhe', 'Hessen', 'Bad Homburg'],
  ]) assert.deepEqual(wo(plz, ort), [land, gebiet], plz + ' ' + ort)
})
test('Zwei Gebiete, eine Postleitzahl: Der Ortsname entscheidet', () => {
  assert.deepEqual(wo('85570', 'Markt Schwaben'), ['Bayern', 'Landkreis Ebersberg'])
  assert.deepEqual(wo('24113', 'Kiel'), ['Schleswig-Holstein', 'Kiel'])
  assert.deepEqual(wo('24113', 'Molfsee'), ['Schleswig-Holstein', 'Kreis Rendsburg-Eckernförde'])
  assert.deepEqual(wo('59969', 'Hallenberg'), ['Nordrhein-Westfalen', 'Hallenberg'])
  assert.deepEqual(wo('59969', 'Bromskirchen'), ['Hessen', 'Landkreis Waldeck-Frankenberg'])
  assert.deepEqual(wo('24113', undefined, { vielleicht: ['Traumhaus', 'Molfsee'] }), ['Schleswig-Holstein', 'Kreis Rendsburg-Eckernförde'], 'Name aus der Überschrift')
  assert.deepEqual(wo('98530', undefined, { kreise: ['Hildburghausen'] }), ['Thüringen', 'Landkreis Hildburghausen'], 'Landkreis aus dem Text')
  assert.deepEqual(wo('22145', 'Rahlstedt'), [undefined, 'Hamburg', 'Kreis Stormarn, ohne Großraum Hamburg'], 'Stadtteil: Der Besucher wählt')
  assert.deepEqual(wo('22145', 'Rahlstedt', { land: 'Hamburg' }), ['Hamburg', 'Hamburg'])
})
test('Gleicher Ortsname, andere Gegend: Die Postleitzahl entscheidet', () => {
  assert.deepEqual(wo('23758', 'Oldenburg'), ['Schleswig-Holstein', 'Kreis Ostholstein'], 'Oldenburg in Holstein ist nicht Oldenburg (Oldb)')
  assert.deepEqual(wo('53577', 'Neustadt'), ['Rheinland-Pfalz', 'Landkreis Neuwied'])
  assert.deepEqual(wo('49586', 'Neuenkirchen'), ['Niedersachsen', 'Landkreis Osnabrück'])
  assert.deepEqual(wo('64839', 'Münster'), ['Hessen', 'Landkreis Darmstadt-Dieburg, ohne Rhein-Main-Gebiet'])
  assert.deepEqual(wo('63450', 'Hanau', { land: 'Bayern' }), ['Hessen', 'Main-Kinzig-Kreis, Rhein-Main-Gebiet'], 'Bundesland falsch gelesen')
})
test('Postleitzahl ohne bekannten Ortsnamen', () => {
  assert.deepEqual(wo('81477'), ['Bayern', 'München'])
  assert.deepEqual(wo('40227', 'Oberbilk'), ['Nordrhein-Westfalen', 'Düsseldorf'])
  assert.deepEqual(wo('10437', 'Prenzlauer Berg'), ['Berlin', 'Berlin'])
  assert.deepEqual(wo('27568', 'Mitte'), ['Bremen', 'Bremerhaven'])
  assert.deepEqual(wo('04315', 'Volkmarsdorf'), ['Sachsen', 'Leipzig'])
  // Breddorf hat zwei Postleitzahlen, diese kennt die Liste nur für den Nachbarkreis
  assert.deepEqual(wo('27726', 'Breddorf'), ['Niedersachsen', 'Landkreis Osterholz', 'Landkreis Rotenburg (Wümme)'])
  // Diese Nummer gibt es nicht: Der Name muss reichen
  assert.deepEqual(wo('38999', 'Gifhorn'), ['Niedersachsen', 'Landkreis Gifhorn'])
  assert.deepEqual(wo('38999', 'Winkel'), [undefined])
})
test('Ortsname ohne Postleitzahl', () => {
  assert.deepEqual(wo(undefined, 'Velpke'), ['Niedersachsen', 'Landkreis Helmstedt'])
  assert.deepEqual(wo(undefined, 'Münster'), ['Nordrhein-Westfalen', 'Münster'], 'Großstadt vor kleinen Orten')
  assert.deepEqual(wo(undefined, 'Münster', { land: 'Hessen' }), ['Hessen', 'Landkreis Darmstadt-Dieburg, ohne Rhein-Main-Gebiet'])
  assert.deepEqual(wo(undefined, 'Hof'), ['Bayern', 'Hof'])
  assert.deepEqual(wo(undefined, 'Mülheim an der Ruhr'), ['Nordrhein-Westfalen', 'Mülheim an der Ruhr'])
  assert.deepEqual(wo(undefined, 'Halle'), [undefined, 'Halle (Saale)', 'Halle (Westf.)', 'Landkreis Grafschaft Bentheim', 'Landkreis Holzminden'])
  assert.deepEqual(wo(undefined, 'Linden', { kreise: ['Dithmarschen'] }), ['Schleswig-Holstein', 'Kreis Dithmarschen'])
  assert.deepEqual(wo(undefined, 'Eggenfelden', { land: 'Bayern', kreise: ['Rottal-Inn'] }), ['Bayern', 'Landkreis Rottal-Inn'])
  assert.deepEqual(wo(undefined, 'Kleinkleckersdorf', { kreise: ['Rottal-Inn'] }), ['Bayern', 'Landkreis Rottal-Inn'], 'nur der Landkreis')
  assert.deepEqual(wo(undefined, 'Berg am Laim'), ['Bayern', 'München'], 'Stadtteil von München und keine der Gemeinden namens Berg')
  assert.deepEqual(wo(undefined, 'Berg am Wald'), [undefined], 'unbekannt und auch keine der Gemeinden namens Berg')
  assert.deepEqual(wo(undefined, 'Neuenkirchen'), [undefined], 'zu viele, da hilft nur die Suche')
})
test('Verkürzte und abgekürzte Namen', () => {
  assert.deepEqual(wo(undefined, 'Frankenthal (Pfalz)'), ['Rheinland-Pfalz', 'Frankenthal (Pfalz)'])
  for (const n of ['Neustadt', 'Neunkirchen']) assert.deepEqual(wo(undefined, n), [undefined], 'Zu viele Orte dieses Namens, dann hilft auch kein Landkreis')
  assert.deepEqual(wo(undefined, undefined, { kreise: ['Mühldorf'] }), ['Bayern', 'Landkreis Mühldorf am Inn'])
  assert.deepEqual(wo(undefined, 'Linden', { kreise: ['Altenkirchen', 'Gießen'] }), ['Hessen', 'Landkreis Gießen, ohne Stadt Gießen'])
  assert.deepEqual(wo(undefined, 'Kleinkleckersdorf', { kreise: ['Lindau'] }), ['Bayern', 'Landkreis Lindau (Bodensee)'])
  assert.deepEqual(wo(undefined, 'St. Augustin'), ['Nordrhein-Westfalen', 'Sankt Augustin'])
  assert.deepEqual(wo(undefined, 'Sankt Wendel'), ['Saarland', 'Landkreis St. Wendel'])
  assert.deepEqual(wo('25335', 'Neuendorf bei Elmshorn'), ['Schleswig-Holstein', 'Kreis Steinburg'])
  assert.deepEqual(wo(undefined, 'Frankfurt/Main'), ['Hessen', 'Frankfurt am Main'])
})
test('Ort nur aus der Überschrift: gilt, wenn es ihn gibt', () => {
  assert.deepEqual(wo(undefined, undefined, { vielleicht: ['Gifhorn'] }), ['Niedersachsen', 'Landkreis Gifhorn'])
  assert.deepEqual(wo('81477', undefined, { land: 'Bayern', kreise: ['München'], vielleicht: ['München', 'München-Obersendling', 'Kooperation'] }), ['Bayern', 'München'], 'Stadt vor Landkreis')
  assert.deepEqual(wo(undefined, undefined, { vielleicht: ['Kooperation'] }), [undefined])
  assert.deepEqual(wo('38518', 'Gifhorn', { vielleicht: ['Köln'] }), ['Niedersachsen', 'Landkreis Gifhorn'], 'Der gelesene Ort geht vor')
  // Zwei verschiedene Orte in den Überschriften: Der Besucher wählt
  assert.deepEqual(wo(undefined, undefined, { vielleicht: ['Gifhorn', 'Köln'] }), [undefined, 'Köln', 'Landkreis Gifhorn'])
})
test('Jede Gemeinde: vom Anzeigentext bis zum Preisgebiet', async () => {
  const falsch = [], auswahl = []
  for (const { n, plz: [[von]], stelle } of GEMEINDEN.filter((g) => g.plz.length)) {
    const plz = String(von).padStart(5, '0'), soll = stellenName(stelle)
    const { land, stellen } = await pruefeText(`Einfamilienhaus zum Kauf\nHauptstraße 5, ${plz} ${n}\nKaufpreis: 300.000 €\nWohnfläche: 120 m²`)
    const ist = stellen.map(stellenName)
    if (!ist.includes(soll) || land !== stellenLand(stelle)) falsch.push(`${plz} ${n}: ${ist.join(' / ')}`)
    else if (ist.length > 1) auswahl.push(n)
  }
  assert.deepEqual(falsch, [])
  // Gleicher Name, gleiche Postleitzahl, aber zwei Kreise
  assert.ok(auswahl.length < 6, auswahl.join())
})
test('Suche nach Landkreisen auf der Karte', () => {
  const liste = (s) => sucheRegion(s).map(voll)
  for (const s of ['Landkreis Gifhorn', 'LK Gifhorn', 'Gifhorn']) assert.deepEqual(liste(s), ['Landkreis Gifhorn'], s)
  assert.deepEqual(liste('München'), ['München', 'Landkreis München'])
  assert.deepEqual(liste('Landkreis München'), ['Landkreis München', 'München'])
})
test('Suche von Hand', () => {
  const liste = (...x) => sucheStelle(...x).map(trefferName)
  assert.deepEqual(liste('30880'), ['Laatzen (Region Hannover, Großraum Hannover)'])
  assert.deepEqual(liste('50667'), ['Köln'])
  assert.deepEqual(liste('24113'), ['Kiel', 'Molfsee (Kreis Rendsburg-Eckernförde)'])
  assert.equal(liste('köln')[0], 'Köln')
  assert.equal(liste('laatz')[0], 'Laatzen (Region Hannover, Großraum Hannover)')
  assert.equal(liste('gifhorn', 'Niedersachsen')[0], 'Gifhorn (Landkreis Gifhorn)')
  assert.ok(!liste('gifhorn').includes('Landkreis Gifhorn'), 'Stadt und gleichnamiger Landkreis führen zum selben Gebiet')
  assert.equal(liste('rottal')[0], 'Landkreis Rottal-Inn')
  assert.ok(liste('neuenkirchen').length === 8)
  assert.equal(liste('neuenkirchen', 'Bayern').length, 8, 'Das Bundesland sortiert nur')
  assert.equal(stellenLand(sucheStelle('münster', 'Hessen')[0]), 'Hessen')
  assert.deepEqual(liste('  '), [])
  assert.deepEqual(liste('Bad Homburg vor der Höhe'), ['Bad Homburg'])
  assert.equal(liste('St. Augustin')[0], 'Sankt Augustin')
  assert.equal(liste('sankt wendel')[0], 'St. Wendel (Landkreis St. Wendel)')
  // Schon beim Tippen der Postleitzahl stehen passende Orte da
  assert.ok(liste('3851').includes('Gifhorn (Landkreis Gifhorn)'))
  assert.deepEqual(liste('0431'), ['Leipzig'])
  assert.deepEqual(liste('00'), [])
  // So wird es am ehesten eingetippt oder eingefügt
  assert.deepEqual(liste('38518 Gifhorn'), ['Gifhorn (Landkreis Gifhorn)'])
  assert.deepEqual(liste('Rahlstedt, 22145')[0], 'Hamburg')
  for (const s of ['Landkreis Gifhorn', 'Kreis Gifhorn', 'LK Gifhorn']) assert.deepEqual(liste(s), ['Landkreis Gifhorn'], s)
  assert.deepEqual(liste('Region Hannover'), ['Region Hannover, Großraum Hannover', 'Region Hannover, ländliche Gemeinden'])
  assert.equal(liste('Kreis Kleve')[0], 'Kleve')
  assert.ok(liste('landkreis').length)
  assert.deepEqual(liste('Frankenthal (Pfalz)'), ['Frankenthal (Pfalz)'])
  assert.deepEqual(liste('Gehlberg'), ['Gehlberg (Suhl)'])
})

test('Die Großstadt in der Nähe ist nicht der Ort', async () => {
  const lage = async (text) => { const b = await pruefeText(text + '\nKaufpreis: 300.000 €\nWohnfläche: 120 m²'); return [b.land, ...b.stellen.map(stellenName)] }
  assert.deepEqual(await lage('Einfamilienhaus zum Kauf in Bernau bei Berlin'), ['Brandenburg', 'Landkreis Barnim, Umland Berlin'])
  assert.deepEqual(await lage('Einfamilienhaus zum Kauf in Kleinmachnow\nNur 10 Minuten bis Berlin'), ['Brandenburg', 'Landkreis Potsdam-Mittelmark, Umland Berlin'])
  assert.deepEqual(await lage('Einfamilienhaus zum Kauf\nOrt: Wentorf bei Hamburg'), ['Schleswig-Holstein', 'Kreis Herzogtum Lauenburg, Großraum Hamburg'])
  assert.deepEqual(await lage('Einfamilienhaus zum Kauf\nOrt: Kleinkleckersdorf\nIn 20 Minuten sind Sie in Hamburg.'), [undefined])
  assert.deepEqual(await lage('Einfamilienhaus zum Kauf in Velpke\nUnser Büro in Bayern ist täglich besetzt.'), ['Niedersachsen', 'Landkreis Helmstedt'])
  for (const s of ['in Kleinkleckersdorf bei Hamburg', 'in Traumlage\nNur 10 Minuten bis Berlin', 'im Grünen\nIn der Nähe von Bremen', 'im Umland Berlin']) assert.deepEqual(await lage('Einfamilienhaus zum Kauf ' + s), [undefined], s)
  assert.deepEqual(await lage('Einfamilienhaus zum Kauf in Neuenkirchen\nMit der Bahn in die Metropole Hamburg'), [undefined], 'gibt es zu oft')
  // Steht kein anderer Ort da, zählt die Stadt
  assert.deepEqual(await lage('Einfamilienhaus zum Kauf in Traumlage\nMitten in Berlin'), ['Berlin', 'Berlin'])
  assert.deepEqual(await lage('Einfamilienhaus zum Kauf in Berlin-Mahlsdorf'), ['Berlin', 'Berlin'])
  // Das Bundesland hilft weiter, wenn es mehrere Orte dieses Namens gibt
  assert.deepEqual(await lage('Einfamilienhaus zum Kauf in Bernau\nWohnen im schönen Brandenburg'), ['Brandenburg', 'Landkreis Barnim, Umland Berlin'])
})

test('Ortsname aus der Postleitzahl oder der Überschrift', async () => {
  const ort = async (kopf) => (await pruefeText('Einfamilienhaus zum Kauf' + kopf + '\nKaufpreis: 300.000 €\nWohnfläche: 120 m²')).angebot.ort
  assert.equal(await ort('\n81477'), 'München')
  assert.equal(await ort(' in Velpke'), 'Velpke')
  assert.equal(await ort('\n40227 Oberbilk'), 'Oberbilk', 'Gelesenes bleibt stehen')
  assert.equal(await ort('\n25474'), undefined, 'Drei Gemeinden teilen sich die Nummer')
  assert.equal(await ort(' in Traumlage'), undefined)
  // Der Zusatz in der Klammer entscheidet, wenn es ihn gibt
  assert.equal(await ort(' in Hamm (Sieg)'), 'Hamm (Sieg)')
  assert.equal(await ort(' in Münster (Wolbeck)'), 'Münster')
  assert.equal(await ort(' in Köln (provisionsfrei)'), 'Köln')
  assert.equal(await ort('\nLandkreis Gifhorn'), undefined, 'Der Landkreis ist kein Ort')
})

test('Berlin, Hamburg und Bremen zählen nur, wo sie die Lage nennen', async () => {
  const wo = async (s) => { const { land, stellen } = await pruefeText('Einfamilienhaus mit Garten\nKaufpreis: 349.000 €\nWohnfläche: 140 m²\nBaujahr: 1984\n' + s); return [land, ...stellen.map(stellenName)] }
  for (const s of [
    'Hamburg erreichen Sie in 40 Minuten.', 'In 20 Minuten sind Sie in Hamburg.', 'Die Metropole Berlin ist gut angebunden.', 'Mit dem Auto sind es 60 km, Berlin liegt also nahe.', 'Lage\nHamburg erreichen Sie in 40 Minuten.',
    'Viele Pendler arbeiten in Hamburg.', 'Das Haus liegt im Speckgürtel. Berlin erreichen Sie mit der S-Bahn.', 'Arbeitsplätze in Bremen erreichen Sie mit dem Zug.', 'Lage: auf Anfrage\nMit dem Auto erreicht man das Berliner Zentrum in knapp 1 Stunde.\nMuster Immobilien GmbH\nBerlin\n+49 30 23125 100',
    'Muster Immobilien\nBerlin', 'Muster Immobilien GmbH\nHamburg\n+49 40 1234567', 'Ihr Immobilienmakler in Hamburg', 'Immobilien Berlin', 'Wohnung verkaufen Hamburg', 'Unsere Standorte\nBerlin\nPotsdam', 'Amtsgericht Hamburg', 'Mitglied der Handelskammer Hamburg', 'Finanzamt Berlin',
  ]) assert.deepEqual(await wo(s), [undefined], s)
  for (const [s, stadt] of [
    ['Das Haus liegt in Hamburg.', 'Hamburg'], ['Lage: Berlin', 'Berlin'], ['Ort: Hamburg', 'Hamburg'], ['Adresse: Hamburg', 'Hamburg'], ['Berlin', 'Berlin'], ['Bremen\nDas Haus liegt ruhig.', 'Bremen'], ['Berlin, Pankow', 'Berlin'], ['Hier wohnen Sie mitten in Berlin.', 'Berlin'],
    ['Hamburg – Lokstedt: Exklusives Haus in begehrter Lage', 'Hamburg'], ['Haus in Berlin, 5 Min. zur U-Bahn', 'Berlin'], ['Das Haus in Hamburg ist 5 Minuten von der U-Bahn entfernt.', 'Hamburg'], ['Einfamilienhaus | Berlin | Garten', 'Berlin'], ['Lage\nHamburg ist eine tolle Stadt zum Leben.', 'Hamburg'],
  ]) assert.deepEqual(await wo(s), [stadt, stadt], s)
})

test('Der Ort steht allein in einer Zeile beim Preis', async () => {
  const gebiete = async (text) => (await pruefeText(text + '\n74 m²\n3 Zimmer\nBaujahr 1968')).stellen.map(stellenName)
  assert.deepEqual(await gebiete('Angebote\nTeam\nKontakt\nWohnung · Kauf\n3 Zimmer mit Schwarzwaldblick\nFreiburg-Haslach\n298.000 €'), ['Freiburg im Breisgau'])
  assert.deepEqual(await gebiete('Hamburg-Eppendorf\nEinfamilienhaus mit Garten\nKaufpreis\n298.000 €'), ['Hamburg'])
  assert.deepEqual(await gebiete('Einfamilienhaus mit Garten\nKaufpreis: 298.000 €\nBad Harzburg'), ['Landkreis Goslar'])
  // Diese Orte gibt es alle. Als einzelnes Wort ist es aber meist ein Knopf, eine Himmelsrichtung oder ein Raum.
  for (const wort of ['Lage', 'Essen', 'Senden', 'Norden', 'Kalt', 'Speicher', 'Buchen', 'Hof', 'Regen']) assert.deepEqual(await gebiete(`Übersicht\n${wort}\nGrundriss\nEinfamilienhaus mit Garten\n298.000 €`), [], wort)
  // Die Überschrift geht vor
  assert.deepEqual(await gebiete('Bad Harzburg\nEinfamilienhaus zum Kauf in Uelzen\n298.000 €'), ['Landkreis Uelzen'])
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
  assert.ok(v.spanne.von >= 0 && v.mittel === undefined)
  assert.equal(Math.sign(v.ab), v.spanne.bis && v.angebot > v.spanne.bis ? 1 : v.angebot < v.spanne.von ? -1 : 0)
})
test('„Mindestens“ stimmt auch nach dem Runden', () => {
  // Der Durchschnitt liegt zwischen 1.500 und 2.000. Deshalb wird zur Grenze hin gerundet, nie davon weg.
  const [gifhorn] = findeStellen({ ort: 'Gifhorn', kreise: [] }).stellen, ab = (qm) => vergleiche(gifhorn, { art: 'haus', haus: 'f', preis: qm * 100, flaeche: 100 }).ab
  assert.deepEqual([2000, 2019, 2020, 2039, 4334, 1500, 1486, 1485, 1000].map(ab), [0, 0, 1, 1, 116, 0, 0, -1, -33])
})
test('Ortsangaben im Satz: „in Neuss“, „im Landkreis Gifhorn“, „in der Region Hannover“', () => {
  for (const [wo, soll] of [['Neuss', 'in Neuss'], ['Landkreis Gifhorn', 'im Landkreis Gifhorn'], ['Kreis Borken', 'im Kreis Borken'], ['Märkischer Kreis', 'im Märkischen Kreis'], ['Rheinisch-Bergischer Kreis', 'im Rheinisch-Bergischen Kreis'],
    ['Märkischer Kreis, ohne Iserlohn und Lüdenscheid', 'im Märkischen Kreis, ohne Iserlohn und Lüdenscheid'], ['Hochtaunuskreis', 'im Hochtaunuskreis'], ['Rhein-Kreis Neuss', 'im Rhein-Kreis Neuss'], ['Altmarkkreis Salzwedel', 'im Altmarkkreis Salzwedel'],
    ['Region Hannover, ländliche Gemeinden', 'in der Region Hannover, ländliche Gemeinden'], ['Städteregion Aachen', 'in der Städteregion Aachen'], ['Regionalverband Saarbrücken', 'im Regionalverband Saarbrücken'], ['Kreischa', 'in Kreischa']]) assert.equal(inOrt(wo), soll)
  for (const r of REGIONEN) assert.match(inOrt(voll(r)), r.t === 'Stadt' ? /^in (?!der )/ : /^(?:im|in der) /, voll(r))
  for (const k of KREISE) assert.match(inOrt(k.n), k.s ? /^in (?!der )/ : /^(?:im|in der) /, k.n)
})
test('Das Urteil sagt in einem Satz, ob das Angebot teurer ist als üblich', () => {
  const nichts = (t) => t.replace(/\u00a0/g, ' ')
  for (const [v, soll] of [
    [{ mittel: 2540, ab: 39 }, 'Das Angebot ist 39 % teurer als üblich.'],
    [{ mittel: 2540, ab: -28 }, 'Das Angebot ist 28 % günstiger als üblich.'],
    [{ mittel: 2540, ab: 2 }, 'Das Angebot ist etwa so teuer wie üblich.'],
    [{ mittel: 2540, ab: 100 }, 'Das Angebot ist 100 % teurer als üblich.'],
    [{ mittel: 2540, ab: 101 }, 'Das Angebot ist mehr als doppelt so teuer wie üblich.'],
    // Bei einer Preisklasse steht nur fest, wie weit das Angebot mindestens weg ist
    [{ angebot: 2600, spanne: { von: 1500, bis: 2000 }, ab: 30 }, 'Das Angebot ist mindestens 30 % teurer als üblich.'],
    [{ angebot: 1000, spanne: { von: 1500, bis: 2000 }, ab: -33 }, 'Das Angebot ist mindestens 33 % günstiger als üblich.'],
    [{ angebot: 1800, spanne: { von: 1500, bis: 2000 }, ab: 0 }, 'Das Angebot liegt im üblichen Bereich.'],
    [{ angebot: 2008, spanne: { von: 1500, bis: 2000 }, ab: 0 }, 'Das Angebot liegt knapp über dem üblichen Bereich.'],
    [{ angebot: 1485, spanne: { von: 1500, bis: 2000 }, ab: -1 }, 'Das Angebot liegt knapp unter dem üblichen Bereich.'],
    [{ angebot: 900, spanne: { von: 0, bis: 1500 }, ab: 0 }, 'Das Angebot liegt im üblichen Bereich.'],
    // Nach oben offen: Ob das Angebot teuer ist, weiß niemand
    [{ angebot: 9000, spanne: { von: 3500 }, ab: 0, offen: true }, ''],
    [{ angebot: 3000, spanne: { von: 3500 }, ab: -14 }, 'Das Angebot ist mindestens 14 % günstiger als üblich.'],
  ]) assert.equal(nichts(urteil(v)), soll)
})
test('Wohnungen in NRW gegen gleiche Baujahre, wenn es sie gibt', () => {
  const { v } = ganz(B.KLEINANZEIGEN_WOHNUNG)
  assert.equal(v.wo, 'Düsseldorf')
  assert.equal(v.was, 'gebrauchte Wohnungen')
  assert.match(v.hinweis, /verglichen ist mit allen Baujahren/)
  assert.equal(v.ab, Math.round((v.angebot / v.mittel - 1) * 100))
  assert.ok(v.verkaeufe > 50)
  const { v: k } = ganz('Eigentumswohnung\n50667 Köln\nKaufpreis 300.000 €\nWohnfläche 75 m²\nBaujahr 1965')
  assert.equal(k.was, 'gebrauchte Wohnungen mit Baujahr 1950 bis 1974')
  assert.equal(k.hinweis, undefined)
})
// „Region Hannover, Großraum Hannover“ allein führt nicht zu einem Ort, deshalb hier über die Gebiete selbst
const wohnung = (gebiet, baujahr, preis = 200_000, flaeche = 80) => vergleiche({ region: REGIONEN.find((r) => voll(r) === gebiet) }, { art: 'wohnung', baujahr, preis, flaeche })

test('Wohnungen in Niedersachsen: mittlerer Preis nach Baujahr', () => {
  const v = wohnung('Hannover', 1965, 250_000)
  assert.deepEqual([v.wo, v.was, v.jahr, v.mittel, v.verkaeufe, v.median, v.angebot, v.ab, v.hinweis], ['Hannover', 'Wohnungen mit Baujahr 1950 bis 1977', 2025, 2620, 345, true, 3125, 19, undefined])
  assert.deepEqual([1890, 1949, 1950, 1977, 1978, 1990, 1991, 2010, 2011, 2022, 2023, 2027].map((bj) => wohnung('Hannover', bj).mittel), [3370, 3370, 2620, 2620, 2810, 2810, 3180, 3180, 4930, 4930, 6710, 6710])
  assert.deepEqual([1900, 2024].map((bj) => wohnung('Hannover', bj).was), ['Wohnungen mit Baujahr bis 1949', 'Wohnungen mit Baujahr ab 2023'])
  // Ohne Baujahr zählt der Wert für alle gebrauchten Wohnungen
  assert.deepEqual([wohnung('Hannover').mittel, wohnung('Hannover').was, wohnung('Hannover').hinweis], [2950, 'gebrauchte Wohnungen aller Baujahre', undefined])
})
test('Wohnungen in Niedersachsen: Der Wert gilt für den ganzen Landkreis und heißt auch so', () => {
  for (const [gebiet, wo, mittel] of [['Landkreis Harburg, Großraum Hamburg', 'Landkreis Harburg', 2770], ['Landkreis Harburg, ohne Großraum Hamburg', 'Landkreis Harburg', 2770], ['Region Hannover, ländliche Gemeinden', 'Region Hannover, ohne Stadt Hannover', 2220],
    ['Landkreis Göttingen, Altkreis Osterode am Harz', 'Landkreis Göttingen, Altkreis Osterode am Harz', 940], ['Landkreis Göttingen, Altkreis Göttingen ohne Stadt', 'Landkreis Göttingen, Altkreis Göttingen ohne Stadt', 1700],
    ['Göttingen', 'Göttingen', 2530], ['Oldenburg', 'Oldenburg', 2820], ['Landkreis Oldenburg', 'Landkreis Oldenburg', 2430]]) {
    const v = wohnung(gebiet)
    assert.deepEqual([v.wo, v.mittel], [wo, mittel], gebiet)
  }
  for (const g of ['Landkreis Aurich, Küste', 'Landkreis Wittmund, ohne Küste', 'Landkreis Leer, Küste', 'Landkreis Friesland, Küste']) assert.match(wohnung(g).hinweis, /Auf den Inseln sind Wohnungen viel teurer/, g)
})
test('Wohnungen: Kein eigener Wert für das Baujahr oder sehr wenige Verkäufe werden gesagt', () => {
  const ohne = wohnung('Landkreis Cloppenburg', 1960)
  assert.deepEqual([ohne.mittel, ohne.was, ohne.hinweis], [2310, 'gebrauchte Wohnungen aller Baujahre', 'Für dieses Baujahr gibt es keinen eigenen Wert, verglichen ist mit allen Baujahren.'])
  assert.match(wohnung('Göttingen', 2015).hinweis, /verglichen ist mit allen Baujahren\. Neuere Gebäude kosten meist mehr\./)
  assert.match(wohnung('Landkreis Holzminden', 1960).hinweis, /Bei so wenigen Verkäufen ist der Wert unsicher\./)
})
test('Wohnungen in Sachsen-Anhalt und Berlin', () => {
  const md = wohnung('Magdeburg', 1985, 100_000, 60)
  assert.deepEqual([md.wo, md.was, md.jahr, md.mittel, md.verkaeufe, md.median, md.ab, md.hinweis], ['Magdeburg', 'Eigentumswohnungen aller Baujahre', 2025, 1667, 536, true, 0, undefined])
  assert.deepEqual([wohnung('Dessau-Roßlau').jahr, wohnung('Dessau-Roßlau').mittel], [2024, 1235], 'Für 2025 nennt der Bericht dort keinen Wert')
  assert.match(wohnung('Saalekreis', 2021).hinweis, /Neuere Gebäude kosten meist mehr\./)
  const be = wohnung('Berlin', 1910, 441_000)
  assert.deepEqual([be.mittel, be.verkaeufe, be.median, be.was, be.ab], [5511, undefined, undefined, 'Eigentumswohnungen vom Altbau bis zum Neubau', 0])
  assert.match(be.hinweis, /gilt für ganz Berlin/)
  const neu = wohnung('Berlin', new Date().getFullYear())
  assert.deepEqual([neu.mittel, neu.was], [8108, 'neu gebaute Eigentumswohnungen'])
})
test('Jedes Gebiet der drei Länder hat einen Wohnungspreis, die übrigen nicht', () => {
  const mit = new Set(['Niedersachsen', 'Sachsen-Anhalt', 'Berlin']), benutzt = new Set()
  for (const r of REGIONEN) {
    const v = vergleiche({ region: r }, { art: 'wohnung', preis: 200_000, flaeche: 80 })
    if (!mit.has(LAENDER[r.l])) { assert.equal(v, null, voll(r)); continue }
    assert.ok(v.mittel >= 700 && v.mittel <= 6000, voll(r))
    // Der Wert darf nie für ein kleineres Gebiet stehen, als er nennt
    assert.ok(voll(r).startsWith(v.wo.split(',')[0]), `${voll(r)} → ${v.wo}`)
    benutzt.add(v.wo)
  }
  assert.equal(benutzt.size, 48 + 14 + 1)
})
test('Wohnungspreise nennen Quelle und Lizenz so, wie es die Ämter vorgeben', () => {
  assert.equal(wohnung('Hannover').quelle, '© Oberer Gutachterausschuss für Grundstückswerte Niedersachsen 2026, dl-de/by-2-0 (www.govdata.de/dl-de/by-2-0), https://immobilienmarkt.niedersachsen.de')
  assert.equal(wohnung('Magdeburg').quelle, '© GeoBasis-DE / LVermGeo ST 2026, dl-de/by-2-0 (www.govdata.de/dl-de/by-2-0)')
  for (const g of ['Hannover', 'Magdeburg', 'Berlin']) assert.match(wohnung(g).mehr, /^https:\/\//)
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

// Die Redaktion des Immobilienmarktberichts verlangt diesen Quellenvermerk bei jeder Veröffentlichung
test('Jeder Preisvergleich nennt seine Quelle', () => {
  const [rottal] = findeStellen({ ort: 'Eggenfelden', kreise: ['Rottal-Inn'] }).stellen, [neuss] = findeStellen({ plz: '41460', ort: 'Neuss', kreise: [] }).stellen
  const haus = { art: 'haus', haus: 'd', preis: 312_000, flaeche: 128 }
  assert.equal(vergleiche(rottal, haus).quelle, 'AK OGA, Immobilienmarktbericht Deutschland 2025')
  assert.equal(vergleiche(neuss, haus).quelle, 'Gutachterausschüsse NRW, Grundstücksmarktdaten 2026')
  assert.equal(vergleiche(neuss, { ...haus, art: 'wohnung', baujahr: new Date().getFullYear() }).quelle, 'Gutachterausschüsse NRW, Grundstücksmarktdaten 2026')
})

test('Ergebnis als kurzer Text zum Weiterschicken', () => {
  const haus = { art: 'haus', haus: 'd', preis: 312_000, flaeche: 128.4, land: 'Bayern', baujahr: 1972, provision: 3.57 }
  const text = (e, s, mehr = {}) => zusammenfassung(e, { ort: 'Eggenfelden', vergleich: s && vergleiche(s, e), auffaellig: [], fehlt: [], ...mehr }).replace(/\u00a0/g, ' ')
  const [rottal] = findeStellen({ ort: 'Eggenfelden', kreise: ['Rottal-Inn'] }).stellen, [neuss] = findeStellen({ plz: '41460', ort: 'Neuss', kreise: [] }).stellen
  assert.equal(text({ ...haus, bauform: 'Reihenendhaus' }, rottal, { auffaellig: ['Ölheizung', 'Vermietet'], fehlt: ['Genaue Adresse'], quelle: 'https://beispiel.de/haus?id=7' }), [
    'Reihenendhaus · Eggenfelden · 312.000 € · 128,4 m² · Baujahr 1972',
    'Dieses Angebot: 2.430 € pro m²', 'Üblich im Landkreis Rottal-Inn: 2.250 bis 2.500 € pro m² (Durchschnitt 2024 für Reihenhäuser und Doppelhaushälften)', 'Das Angebot liegt im üblichen Bereich.',
    'Fällt auf: Ölheizung, Vermietet', 'Fehlt noch: Genaue Adresse', 'Mit Nebenkosten: 340.298 €',
    'https://beispiel.de/haus?id=7', 'Quelle für den üblichen Preis: AK OGA, Immobilienmarktbericht Deutschland 2025',
    'Geprüft mit https://immopruef.de/kostenloser-expose-check',
  ].join('\n'))
  assert.match(text({ ...haus, preis: 400_000 }, rottal), /Das Angebot ist mindestens 24 % teurer als üblich\./)
  assert.match(text({ ...haus, preis: 200_000 }, rottal), /Das Angebot ist mindestens 30 % günstiger als üblich\./)
  const nrw = { ...haus, haus: 'r', land: 'Nordrhein-Westfalen' }, mitte = vergleiche(neuss, nrw).mittel * haus.flaeche
  assert.match(text({ ...nrw, preis: mitte }, neuss), /Üblich (?:in Neuss|im Rhein-Kreis Neuss): \d\.\d{3} € pro m² \(Durchschnitt 2025 für Reihenmittelhäuser.*\)\nDas Angebot ist etwa so teuer wie üblich\./)
  assert.match(text({ ...nrw, preis: mitte * 1.2 }, neuss), /Das Angebot ist 20 % teurer als üblich\./)
  // Ohne Ort und Bundesland bleibt nur, was sicher ist
  assert.equal(text({ ...haus, land: '' }, null, { ort: undefined }), 'Doppelhaushälfte oder Reihenendhaus · 312.000 € · 128,4 m² · Baujahr 1972\nDieses Angebot: 2.430 € pro m²\nGeprüft mit https://immopruef.de/kostenloser-expose-check')
})

test('Steht nur das Alter des Dachs da, fehlt nur noch das der Fenster', () => {
  const da = (s) => liesExpose('Einfamilienhaus mit Garten\n38518 Gifhorn\nKaufpreis: 349.000 €\nWohnfläche: 140 m²\nBaujahr: 1984\n' + s).da
  const punkt = (gelesen) => { const p = offenePunkte(punkteFuer('haus', true, 1984), gelesen).find((x) => x.id === 'dach'); return p && [p.label, p.frage] }
  assert.deepEqual(punkt(da('Garage')), ['Alter von Dach und Fenstern', 'Wann wurden Dach und Fenster zuletzt erneuert?'])
  assert.deepEqual(punkt(da('Dachsanierung in 2010')), ['Alter der Fenster', 'Wann wurden die Fenster zuletzt erneuert?'])
  assert.deepEqual(punkt(da('Neue Fenster (2015)')), ['Alter des Dachs', 'Wann wurde das Dach zuletzt erneuert?'])
  assert.deepEqual(punkt(da('Dachfenster 2015 erneuert')), ['Alter von Dach und Fenstern', 'Wann wurden Dach und Fenster zuletzt erneuert?'])
  assert.equal(punkt(da('Dach 2010 neu gedeckt, Fenster 2015 erneuert')), undefined)
  // In der Erweiterung kommt ein Teil aus einem eingeklappten Abschnitt
  assert.equal(punkt([...da('Dachsanierung in 2010'), ...da('Neue Fenster (2015)')]), undefined)
  // Alle anderen Punkte bleiben, wie sie sind
  assert.deepEqual(offenePunkte(punkteFuer('haus', true, 1984), ['energie', 'grundstueck']).map((p) => p.id), ['baujahr', 'heizung', 'dach', 'adresse'])
})

test('Die Zusammenfassung nennt das Haus so wie das Angebot', async () => {
  for (const [titel, soll] of [['Reihenendhaus mit Garten', 'Reihenendhaus'], ['Reiheneckhaus mit Garten', 'Reihenendhaus'], ['Eckreihenhaus mit Garten', 'Reihenendhaus'], ['Doppelhaushälfte mit Garten', 'Doppelhaushälfte'], ['DHH mit Garten', 'Doppelhaushälfte'], ['Haushälfte mit Garten', 'Doppelhaushälfte'],
    ['Reihenmittelhaus mit Garten', 'Reihenmittelhaus'], ['Bungalow mit Garten', 'Freistehendes Haus']]) {
    const e = eckdaten(await pruefeText(titel + '\n38518 Gifhorn\nKaufpreis: 300.000 €\nWohnfläche: 120 m²'))
    assert.equal(kurzfassung(e).split(' · ')[0], soll, titel)
  }
})

test('Was nicht im Text steht, behauptet der Check nicht', async () => {
  const lies = async (t) => eckdaten(await pruefeText(`${t}\n48143 Münster\nKaufpreis: 345.000 €\nWohnfläche: 84 m²`))
  const kurz = (e) => kurzfassung(e, 'Münster').replace(/\u00a0/g, ' ')
  // Weder Wohnung noch Haus: Dann fehlt noch etwas für ein Ergebnis
  const offen = await lies('Drei Zimmer mit Aussicht')
  assert.equal(offen.art, undefined)
  assert.equal(vollstaendig(offen), false)
  assert.equal(kurz(offen), 'Münster · 345.000 € · 84 m²')
  assert.equal(vollstaendig({ ...offen, art: 'wohnung' }), true)
  assert.deepEqual(punkteFuer(undefined, true).map((p) => p.id), ['baujahr', 'energie', 'heizung', 'adresse'])
  // Ein Haus, aber welches?
  const haus = await lies('Haus zu verkaufen')
  assert.equal(vollstaendig(haus), true)
  assert.equal(kurz(haus), 'Haus · Münster · 345.000 € · 84 m²')
  assert.equal(kurz(await lies('Reihenmittelhaus')), 'Reihenmittelhaus · Münster · 345.000 € · 84 m²')
  // Verglichen wird dann mit freistehenden Häusern, das Ergebnis sagt es dazu
  const [s] = findeStellen({ plz: '48143', ort: 'Münster', kreise: [] }).stellen
  assert.match(vergleiche(s, haus).was, /freistehende/)
  assert.deepEqual(vergleiche(s, haus), vergleiche(s, { ...haus, haus: 'f' }))
})

/** Oben im Text, weiter unten, Gebiet des Vergleichs. Leer: Der Besucher wählt selbst. */
const ORTSANGABEN = [
  ['Haus zu verkaufen\n38518 Gifhorn OT Gamsen', '', 'Gifhorn'], ['Haus zu verkaufen\n38518 Gifhorn-Gamsen', '', 'Gifhorn'], ['Haus zu verkaufen\nDE-38518 Gifhorn', '', 'Gifhorn'], ['Haus zu verkaufen\nD-38518 Gifhorn', '', 'Gifhorn'],
  ['Haus zu verkaufen\nGifhorn (38518)', '', 'Gifhorn'], ['Haus zu verkaufen\n38518, Gifhorn', '', 'Gifhorn'], ['Haus zu verkaufen\nLage: Gifhorn', '', 'Gifhorn'],
  ['Haus zu verkaufen\n38518 Gifhorn/Gamsen', '', 'Gifhorn'], ['Haus zu verkaufen\n38518 Gifhorn (Gamsen)', '', 'Gifhorn'], ['Haus zu verkaufen\nPLZ: 38518\nOrt: Gifhorn', '', 'Gifhorn'], ['Haus zu verkaufen\nPLZ/Ort: 38518 Gifhorn', '', 'Gifhorn'], ['Haus zu verkaufen\nPLZ\n38518\nOrt\nGifhorn', '', 'Gifhorn'],
  ['Einfamilienhaus in Gifhorn', '', 'Gifhorn'], ['Einfamilienhaus in 38518 Gifhorn', '', 'Gifhorn'],
  ['Einfamilienhaus in Gifhorn-Süd', '', 'Gifhorn'], ['Einfamilienhaus, Gifhorn, Niedersachsen', '', 'Gifhorn'], ['Haus kaufen in Gifhorn (Kreis)', '', 'Gifhorn'], ['Einfamilienhaus im Landkreis Gifhorn', '', 'Gifhorn'], ['Haus zu verkaufen\nLandkreis: Gifhorn', '', 'Gifhorn'], ['Haus zu verkaufen\nKreis Gifhorn', '', 'Gifhorn'],
  ['Einfamilienhaus in Frankfurt am Main', '', 'Frankfurt'], ['Einfamilienhaus\n60313 Frankfurt', '', 'Frankfurt'], ['Einfamilienhaus\n60313 Frankfurt a.M.', '', 'Frankfurt'], ['Einfamilienhaus\n60313 Frankfurt/Main', '', 'Frankfurt'], ['Einfamilienhaus\n15230 Frankfurt (Oder)', '', 'Frankfurt (Oder)'], ['Einfamilienhaus\n15230 Frankfurt/Oder', '', 'Frankfurt (Oder)'],
  ['Einfamilienhaus\n06108 Halle (Saale)', '', 'Halle'], ['Einfamilienhaus\n06108 Halle an der Saale', '', 'Halle'], ['Einfamilienhaus\n97209 Veitshöchheim', '', 'Würzburg'], ['Einfamilienhaus in Veitshöchheim bei Würzburg', '', 'Würzburg'], ['Einfamilienhaus\n82319 Starnberg', '', 'Starnberg'], ['Einfamilienhaus am Starnberger See', '', ''],
  ['Einfamilienhaus\n67098 Bad Dürkheim', '', 'Dürkheim'], ['Einfamilienhaus\n67098 Dürkheim', '', 'Dürkheim'], ['Einfamilienhaus\n61348 Bad Homburg vor der Höhe', '', 'Bad Homburg'], ['Einfamilienhaus\n26121 Oldenburg (Oldb)', '', 'Oldenburg'], ['Einfamilienhaus\n26121 Oldenburg i.O.', '', 'Oldenburg'],
  ['Einfamilienhaus\n10115 Berlin Mitte', '', 'Berlin'], ['Einfamilienhaus\n12555 Berlin-Köpenick', '', 'Berlin'], ['Einfamilienhaus\n20095 Hamburg', '', 'Hamburg'], ['Einfamilienhaus\n28195 Bremen', '', 'Bremen'], ['Einfamilienhaus\n40476 Düsseldorf-Derendorf', '', 'Düsseldorf'], ['Einfamilienhaus\n48143 Münster (Westf.)', '', 'Münster'],
  ['Einfamilienhaus\n45127 Essen, Stadtmitte', '', 'Essen'], ['Einfamilienhaus\n59555 Lippstadt / Bad Waldliesborn', '', 'Lippstadt'], ['Einfamilienhaus\nMusterweg 5\n59555 Lippstadt', '', 'Lippstadt'], ['Einfamilienhaus\n33098 PADERBORN', '', 'Paderborn'], ['Einfamilienhaus\n53111 Bonn, Nordrhein-Westfalen', '', 'Bonn'],
  ['Einfamilienhaus mit Garten', '\nDas Haus liegt in 38518 Gifhorn, nur 30 Minuten von Wolfsburg.', 'Gifhorn'], ['Einfamilienhaus mit Garten', '\nDas Haus liegt im schönen Gifhorn.', ''], ['Einfamilienhaus mit Garten', '\nGifhorn ist eine Kreisstadt in Niedersachsen.', ''],
  ['Einfamilienhaus mit Garten\n38518 Gifhorn', '\nIhr Ansprechpartner\nMuster Immobilien GmbH\nBahnhofstr. 3\n30159 Hannover\nTelefon 0511 12345', 'Gifhorn'], ['Einfamilienhaus mit Garten', '\nIhr Ansprechpartner\nMuster Immobilien GmbH\nBahnhofstr. 3\n30159 Hannover\nTelefon 0511 12345', ''],
]
test('Ortsangaben in vielen Schreibweisen', async () => {
  for (const [oben, unten, soll] of ORTSANGABEN) {
    const { stellen } = await pruefeText(`${oben}\nKaufpreis: 349.000 €\nWohnfläche: 140 m²\nBaujahr: 1978${unten}`), namen = stellen.map(stellenName)
    assert.ok(soll ? namen.length === 1 && namen[0].includes(soll) : namen.length !== 1, `${JSON.stringify(oben + unten)}: ${namen.join(', ') || 'nichts'} statt ${soll || 'Auswahl'}`)
  }
})

// ---------- Inseln

const beiPlz = (plz, ort) => findeStellen({ plz, ort, kreise: [] }).stellen
const HAUS_AM_MEER = { art: 'haus', haus: 'f', preis: 1_900_000, flaeche: 150 }
test('Jede Insel steckt unter ihrer Postleitzahl in der Ortsliste', () => {
  const hat = (g, plz) => g.plz.some(([von, bis]) => von <= Number(plz) && bis >= Number(plz))
  for (const [plz, insel] of Object.entries(INSELN)) {
    const orte = GEMEINDEN.filter((g) => hat(g, plz))
    assert.ok(orte.length && orte.every((g) => g.stelle.insel === insel), `${plz} ${insel}: ${orte.map((g) => g.n).join(', ')}`)
    assert.equal(inOrt(insel), `auf ${insel}`)
  }
  for (const g of GEMEINDEN) if (g.stelle.insel) assert.ok(Object.keys(INSELN).some((plz) => hat(g, plz)), `${g.n} liegt auf dem Festland`)
})
test('Häuser auf Inseln: Ein Wert, in dem auch das Festland steckt, taugt nicht zum Vergleich', () => {
  for (const [plz, ort, insel] of [
    ['25980', 'Sylt', 'Sylt'], ['25980', 'Westerland', 'Sylt'], ['25999', 'Kampen', 'Sylt'], ['25938', 'Nieblum', 'Föhr'], ['25938', undefined, 'Föhr'], ['25946', 'Nebel', 'Amrum'], ['25849', 'Pellworm', 'Pellworm'],
    ['26548', 'Norderney', 'Norderney'], ['26571', 'Juist', 'Juist'], ['26465', 'Langeoog', 'Langeoog'], ['26486', 'Wangerooge', 'Wangerooge'], ['27498', 'Helgoland', 'Helgoland'], ['18565', 'Vitte', 'Hiddensee'],
  ]) {
    const [s, ...rest] = beiPlz(plz, ort)
    assert.deepEqual([stellenName(s), rest.length], [insel, 0], `${plz} ${ort}`)
    for (const haus of ['f', 'd', 'r']) {
      assert.equal(vergleiche(s, { ...HAUS_AM_MEER, haus }), null, insel)
      assert.equal(ortshinweis(s, 'haus', haus).text, `Der amtliche Wert gilt hier für Insel und Festland zusammen. Für Häuser auf ${insel} passt er deshalb nicht.`)
    }
    // Warum es für Wohnungen und Mehrfamilienhäuser keinen Wert gibt, sagt die Karte schon
    assert.equal(vergleiche(s, { art: 'wohnung', preis: 500_000, flaeche: 50, baujahr: 1985 }), null, insel)
    assert.deepEqual([ortshinweis(s, 'wohnung'), ortshinweis(s, 'haus', 'm')], [undefined, undefined])
  }
})
test('Borkum hat einen eigenen Wert, der ist aber zu wacklig', () => {
  const [s] = beiPlz('26757', 'Borkum')
  assert.equal(vergleiche(s, HAUS_AM_MEER), null)
  assert.match(ortshinweis(s, 'haus', 'f').text, /^Auf Borkum werden nur wenige Häuser verkauft/)
  assert.equal(vergleiche(s, { art: 'wohnung', preis: 500_000, flaeche: 50 }), null, 'der Wert für Wohnungen gilt für den ganzen Landkreis Leer')
})
test('Festland neben teuren Inseln: ohne Wert, wenn die Inseln ihn prägen, sonst mit Hinweis', () => {
  for (const [plz, ort, inseln] of [['25826', 'Sankt Peter-Ording', 'Sylt, Föhr und Amrum'], ['26427', 'Esens', 'Langeoog und Spiekeroog']]) {
    const [s] = beiPlz(plz, ort)
    for (const haus of ['f', 'r']) {
      assert.equal(vergleiche(s, { ...HAUS_AM_MEER, haus }), null, ort)
      assert.equal(ortshinweis(s, 'haus', haus).text, `Im amtlichen Wert stecken hier auch Häuser auf ${inseln}. Für das Festland passt er deshalb nicht.`)
    }
  }
  for (const [plz, ort, inseln] of [['26506', 'Norden', 'Norderney, Juist und Baltrum'], ['26434', 'Wangerland', 'Wangerooge']]) {
    const [s] = beiPlz(plz, ort), v = vergleiche(s, { ...HAUS_AM_MEER, preis: 300_000 })
    assert.ok(v.spanne, ort)
    assert.equal(v.hinweis, `Im Wert stecken auch Häuser auf ${inseln}. Dort ist es viel teurer.`)
    assert.equal(ortshinweis(s, 'haus', 'f'), undefined)
  }
  // Wohnungen in Esens behalten den Wert des ganzen Landkreises
  assert.ok(vergleiche(beiPlz('26427', 'Esens')[0], { art: 'wohnung', preis: 200_000, flaeche: 70 }).mittel)
  // Sonst ändert sich nirgends etwas
  const ohne = REGIONEN.filter((r) => LAENDER[r.l] !== 'Nordrhein-Westfalen' && r.h[0] >= 0 && !vergleiche({ region: r }, HAUS_AM_MEER)).map(voll)
  assert.deepEqual(ohne.sort(), ['Kreis Nordfriesland, Tourismuslagen', 'Landkreis Wittmund, Küste'])
  assert.deepEqual(REGIONEN.filter(inselhinweis).map(voll).sort(), ['Kreis Nordfriesland, Tourismuslagen', 'Landkreis Aurich, Küste', 'Landkreis Friesland, Küste', 'Landkreis Wittmund, Küste'])
})
test('Suche von Hand: Die Insel steht mit ihrem Namen da und nicht mit dem Gebiet aus dem Bericht', () => {
  const erste = (t) => trefferName(sucheStelle(t)[0])
  assert.deepEqual(['Sylt', 'Norderney', 'Nieblum', 'Borkum'].map(erste), ['Sylt', 'Norderney', 'Nieblum (Föhr)', 'Borkum'])
  assert.ok(sucheStelle('25938').every((s) => stellenName(s) === 'Föhr'))
})
