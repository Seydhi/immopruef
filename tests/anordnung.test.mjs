// Dieselben Angaben stehen je nach Seite verschieden angeordnet: Wert darunter, darüber, davor oder dahinter
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { anzeige, zufall } from './anzeigen.mjs'
import { liesExpose } from '../src/lib/expose.ts'

const passt = (text, soll) => {
  const ist = liesExpose(text)
  for (const [k, v] of Object.entries(soll)) assert.deepEqual(ist[k], v, `${k}: ${JSON.stringify(ist[k])} statt ${JSON.stringify(v)}`)
}

test('Der Wert steht über der Beschriftung, dazwischen andere Angaben', () => {
  passt('Penthouse mit Dachterrasse\n48143 Münster\n70 qm\nWohnfläche (ca.)\n2019\nAnlagentechnik Baujahr\n7.029 €/m²\nPreis/m²\n1984\nBaujahr laut Energieausweis\nZentralheizung\nHeizungsart\n5\nZimmer\n2016\nLetzte Modernisierung\n1984\nBaujahr\n492.000 €\nKaufpreis\n2 von 4\nEtage',
    { flaeche: 70, baujahr: 1984, preis: 492_000 })
  passt('Doppelhaushälfte in ruhiger Lage\n50667 Köln\n584.000,00 €\nKaufpreis\n1 Außenstellplatz\nGarage/Stellplatz\nca. 91,40 m²\nWohnfläche\nca. 217 m²\nGrundstücksfläche ca.\n2020\nAnlagentechnik Baujahr\n3\nSchlafzimmer', { preis: 584_000, flaeche: 91.4, grundstueck: 217, baujahr: undefined })
  passt('3-Zimmer-Wohnung mit Balkon\n24937 Flensburg\n97,13 m²\nWohnfläche\n1943\nBaujahr\n1 Außenstellplatz\nGarage/Stellplatz\n287.500 EUR\nKaufpreis\n132311585\nScout-ID', { preis: 287_500, flaeche: 97.13, baujahr: 1943, plz: '24937' })
})

test('Der Wert steht über der Beschriftung, davor kommt die Provision', () => {
  passt('Bungalow\n72764 Reutlingen\n53 m²\nWohnfläche ca.\n3,48 % inkl. MwSt.\nProvision\n947.000,- €\nPreis\n2008\nBaujahr', { preis: 947_000, flaeche: 53, provision: 3.48, baujahr: 2008 })
})

test('Der Wert steht in derselben Zeile vor der Beschriftung', () => {
  const vorn = '2-Zimmer-Wohnung\n84307 Eggenfelden\n8.000,00 € Kaufpreis Stellplatz\n84 qm Wohnfläche ca.\n1984 Baujahr\n2006 Anlagentechnik Baujahr\n234.000,00 € Kaufpreis\n672,00 € Kaltmiete pro Monat\n165,00 € Hausgeld\n3,57 % inkl. MwSt. Käuferprovision'
  passt(vorn, { preis: 234_000, flaeche: 84, baujahr: 1984, miete: 672, provision: 3.57 })
  passt(vorn.replaceAll('\n', ' | '), { preis: 234_000, flaeche: 84, baujahr: 1984, miete: 672, provision: 3.57 })
  passt('Wohnung\n10115 Berlin\n2021 Anlagentechnik Baujahr | 2025 Letzte Modernisierung | 1934 Baujahr | 808.000 € Kaufpreis | 224 m² Wohnfläche', { baujahr: 1934, preis: 808_000 })
  passt('Haus\n10115 Berlin\nGarage 20.000 € Kaufpreis 349.000 €\nWohnfläche 120 m²', { preis: 349_000 })
})

test('Kaltmiete: Der Kaufpreis und der Preis je m² sind keine Miete', () => {
  passt('Vermietete 2-Zimmer-Wohnung\n38518 Gifhorn\n563 Euro\nNettokaltmiete\n3,48 % inkl. MwSt.\nProvision für Käufer\n19.000 Euro\nKaufpreis Stellplatz\n664.000 Euro\nKaufpreis\n48 qm\nWohnfläche', { miete: 563, preis: 664_000 })
  passt('Vermietete 2-Zimmer-Wohnung\n38518 Gifhorn\n153 qm Wohnfläche | 210.000 EUR Kaufpreis | 432 EUR Kaltmiete pro Monat | 1.368 €/m² Preis/m²', { miete: 432, preis: 210_000 })
  passt('Vermietete Wohnung\n38518 Gifhorn\nKaufpreis: 210.000 €\nWohnfläche: 60 m²\nKaltmiete\n\n1.250 €', { miete: 1250 })
})

test('Nummern der Anzeige sind weder Postleitzahl noch Telefon', () => {
  const kopf = 'Mehrfamilienhaus mit 4 Wohneinheiten\nLindenweg 12, 48143 Münster\n', rest = '\nKaufpreis: 970.000 €\nWohnfläche: 270 m²'
  passt(kopf + 'Scout-ID\n144581355' + rest, { plz: '48143', ort: 'Münster' })
  passt(kopf + '28699 Objekt-ID' + rest, { plz: '48143', ort: 'Münster' })
  passt(kopf + 'Gepflegt\nObjektzustand\n28699\nObjekt-ID\n151024164\nScout-ID' + rest, { plz: '48143', ort: 'Münster' })
  passt('Mehrfamilienhaus\n48291\nObjekt-ID' + rest, { plz: undefined })
  // „in guter Lage“ am Ende der Überschrift ist keine Beschriftung für die Nummer darunter
  for (const nummer of ['26591\nObjekt-ID\n1917\nBaujahr', '26591\nObjekt-ID\n151024164\nScout-ID', '91240\nImmobilien-Nr.\n2017\nLetzte Modernisierung'])
    passt('48143 Münster\nZweifamilienhaus in guter Lage\n' + nummer + rest, { plz: '48143', ort: 'Münster' })
  // Als Beschriftung zählt „Lage“ weiter
  passt('Zweifamilienhaus mit Garten\nLage\n38518' + rest, { plz: '38518' })
})

test('Baujahr in Sätzen', () => {
  const haus = (satz) => 'Einfamilienhaus\n38518 Gifhorn\nKaufpreis: 349.000 €\nWohnfläche: 140 m²\n' + satz
  passt(haus('Erbaut wurde das Haus im Jahr 1987.'), { baujahr: 1987 })
  passt(haus('Errichtet wurde das Gebäude 1962 in massiver Bauweise.'), { baujahr: 1962 })
  passt(haus('Erbaut wurde die Garage im Jahr 1999.'), { baujahr: undefined })
  passt(haus('Objektbeschreibung Die Heizung stammt aus dem Jahr 2009.'), { baujahr: undefined })
})

test('„Haus in guter Lage“ hinter dem Ort nennt keinen anderen Ort', () => {
  passt('38518 Gifhorn Zweifamilienhaus in guter Lage\nKaufpreis: 512.000 €\nWohnfläche: 224 m²', { plz: '38518', ort: 'Gifhorn' })
})

test('Leerzeilen zwischen den Angaben ändern nichts', () => {
  passt('Wohnung mit Balkon\n\n48143 Münster\n\n98 m²\n\nWohnfläche ca.\n\n3,48 % inkl. MwSt.\n\nProvision\n\n662.000 EUR\n\nPreis', { preis: 662_000, flaeche: 98, provision: 3.48 })
})

/** Beschriftung, Wert und was davon gelesen wird. Aus einem PDF kommen oft erst alle Beschriftungen und dann alle Werte. */
const SPALTEN = [
  ['Wohnfläche', 'ca. 136 m²', { flaeche: 136 }], ['Kaufpreis', '359.000 €', { preis: 359_000 }], ['Grundstück', 'ca. 498 m²', { grundstueck: 498 }], ['Grundstücksgröße', '498 m²', { grundstueck: 498 }], ['Baujahr', '1978', { baujahr: 1978 }], ['Käuferprovision', '3,57 % inkl. MwSt.', { provision: 3.57 }], ['Provision', '3 % zzgl. MwSt.', { provision: 3.57 }],
  ['Nutzfläche', 'ca. 58 m²'], ['Zimmer', '5'], ['Anzahl Zimmer', '5'], ['Schlafzimmer', '3'], ['Badezimmer', '2'], ['Objektart', 'Einfamilienhaus'], ['Objektnummer', 'A-1207'], ['Heizungsart', 'Zentralheizung'], ['Befeuerung', 'Gas'], ['Heizung', 'Gas'], ['Garage', '1'], ['Stellplätze', '2'], ['Verfügbar ab', 'sofort'], ['Zustand', 'gepflegt'], ['Energieklasse', 'E'], ['Balkon', 'ja'],
]
for (const [reihenfolge, spalten] of [['erst alle Beschriftungen, dann alle Werte', [0, 1]], ['erst alle Werte, dann alle Beschriftungen', [1, 0]]]) test(`Spalten: ${reihenfolge}`, () => {
  const block = (zeilen, rest = '') => 'Einfamilienhaus mit Garten\n59302 Oelde\n' + spalten.map((k) => zeilen.map((z) => z[k]).join('\n')).join('\n') + rest, von = (...namen) => namen.map((n) => SPALTEN.find(([name]) => name === n))
  passt(block(von('Wohnfläche', 'Grundstück', 'Heizung', 'Kaufpreis')), { flaeche: 136, grundstueck: 498, preis: 359_000 })
  passt(block(von('Grundstück', 'Wohnfläche', 'Heizung', 'Kaufpreis'), '\nBeschreibung\nDas Haus ist frei.'), { flaeche: 136, grundstueck: 498, preis: 359_000 })
  passt('Eigentumswohnung in 59302 Oelde\nWohnfläche\nBalkon\nHeizung\nKaufpreis\n76 m²\n9 m²\nGas\n199.000 €', { flaeche: 76, preis: 199_000 })
  const r = zufall(7), falsch = []
  for (let i = 0; i < 800; i++) {
    const rest = [...SPALTEN], zeilen = []
    for (let k = 3 + Math.floor(r() * 9); k > 0; k--) zeilen.push(...rest.splice(Math.floor(r() * rest.length), 1))
    // Dieselbe Angabe zweimal unter anderem Namen gibt es nicht
    const soll = {}, eindeutig = zeilen.filter(([, , s]) => { const [k] = Object.keys(s ?? {}); return !k || (!(k in soll) && Object.assign(soll, s)) })
    if (Object.keys(soll).length < 2) continue
    const ist = liesExpose(block(eindeutig))
    for (const [k, v] of Object.entries(soll)) if (ist[k] !== v) falsch.push(`${k}: ${ist[k]} statt ${v} | ${eindeutig.map(([n]) => n).join(', ')}`)
  }
  assert.deepEqual(falsch.slice(0, 12), [], `${falsch.length} falsch`)
})

/** Feste Startwerte, damit jeder Lauf dieselben Anzeigen prüft */
for (const [name, form] of [['wie auf der Seite', (t) => t], ['mit Leerzeilen', (t) => t.replaceAll('\n', '\n\n')], ['mit großen Überschriften', (t) => t.replace(/^.{1,25}$/gm, (z) => z.toUpperCase())]]) {
  test(`600 zufällige Anzeigen, ${name}`, () => {
    const wuerfel = zufall(2026)
    for (let i = 0; i < 600; i++) {
      const { text, soll } = anzeige(wuerfel), ist = liesExpose(form(text))
      assert.equal(ist.status, 'angebot', form(text))
      for (const [k, v] of Object.entries(soll)) assert.equal(ist[k], v, `Anzeige ${i}, ${k}: ${ist[k]} statt ${v}\n${form(text)}`)
    }
  })
}

test('Oben steht die ganze Wohnfläche ohne Beschriftung, im Text die einer einzelnen Wohnung', () => {
  const oben = (flaeche, text, art = 'Zweifamilienhaus') => liesExpose(`${art} zum Kauf\n525.000 €\n8 Zimmer\n·\n${flaeche} m²\n·\n634 m² Grundstück\n38518 Gifhorn\n${text}`).flaeche
  for (const text of ['Die Erdgeschosswohnung hat ca. 112 m² Wohnfläche mit vier Zimmern, die Dachgeschosswohnung ca. 89 m².', 'Wohnfläche EG: 112 m²\nWohnfläche OG: 89 m²', 'Im Obergeschoss liegt eine Wohnung mit 89 m² Wohnfläche.', 'Die Einliegerwohnung hat 45 m² Wohnfläche.']) assert.equal(oben(201, text), 201, text)
  assert.equal(oben(89, 'Die Dachgeschosswohnung hat 89 m² Wohnfläche.', 'Wohnung'), 89)
  // Eine beschriftete Fläche für alles geht vor, und was erst darunter steht, zählt nicht
  assert.equal(oben(201, 'Wohnfläche: 198 m²'), 198)
  assert.equal(liesExpose('Wohnung zum Kauf\nKaufpreis: 325.000 €\n38518 Gifhorn\nDie Erdgeschosswohnung hat 112 m² Wohnfläche.\nKeller\n150 m²').flaeche, 112)
})

test('Nur ein Teil der Wohnfläche steht da: Die Seite fragt nach, statt damit zu rechnen', () => {
  const lies = (kopf, text) => liesExpose(`${kopf} zu verkaufen\nKaufpreis: 890.000 €\n38518 Gifhorn\n${text}`).flaeche
  for (const [kopf, text] of [
    ['Mehrfamilienhaus', 'Das Haus hat 8 Wohnungen mit je 64 m² Wohnfläche.'], ['Mehrfamilienhaus', 'Acht Wohnungen mit jeweils ca. 64 m² Wohnfläche, alle vermietet.'], ['Mehrfamilienhaus', 'Wohnfläche je Wohnung: 64 m²'],
    ['Mehrfamilienhaus', 'Wohnfläche pro Wohnung 64 m²'], ['Mehrfamilienhaus', 'Die Wohnungen haben jeweils 64 m² Wohnfläche.'], ['Zweifamilienhaus', 'Die Erdgeschosswohnung hat 112 m² Wohnfläche.'],
    ['Zweifamilienhaus', 'Wohnfläche im Erdgeschoss: 112 m²'], ['Einfamilienhaus mit Einliegerwohnung', 'Die Einliegerwohnung hat 45 m² Wohnfläche.'], ['Einfamilienhaus', 'Dazu kommen ein Garten und eine Einliegerwohnung mit 45 m² Wohnfläche.'],
    ['Einfamilienhaus', 'Im Dachgeschoss gibt es 40 m² Wohnfläche.'],
  ]) assert.equal(lies(kopf, text), undefined, `${kopf}: ${text}`)
  for (const [soll, kopf, text] of [
    [201, 'Zweifamilienhaus', 'Die Erdgeschosswohnung hat 112 m² Wohnfläche. Insgesamt sind es 201 m² Wohnfläche.'], [201, 'Zweifamilienhaus', 'Wohnfläche: 201 m²\nDie Erdgeschosswohnung hat 112 m² Wohnfläche.'],
    [201, 'Zweifamilienhaus', 'Die Erdgeschosswohnung und die Dachgeschosswohnung haben zusammen 201 m² Wohnfläche.'], [140, 'Einfamilienhaus', 'Im Erdgeschoss und Obergeschoss stehen Ihnen 140 m² Wohnfläche zur Verfügung.'],
    [140, 'Einfamilienhaus', 'Vom Erdgeschoss bis zum Dachgeschoss 140 m² Wohnfläche.'], [140, 'Einfamilienhaus', 'Erd- und Obergeschoss: 140 m² Wohnfläche'], [140, 'Einfamilienhaus', 'Mit ausgebautem Dachgeschoss bietet das Haus 140 m² Wohnfläche.'],
    [140, 'Einfamilienhaus', 'Das Haus mit ausgebautem Dachgeschoss hat 140 m² Wohnfläche.'], [140, 'Einfamilienhaus', 'Ausgebautes Dachgeschoss, 140 m² Wohnfläche, Garten'], [180, 'Einfamilienhaus', 'Haus mit Einliegerwohnung 180 m² Wohnfläche'],
    [140, 'Doppelhaushälfte', 'Je Doppelhaushälfte 140 m² Wohnfläche und 300 m² Grundstück.'], [89, 'Dachgeschosswohnung', 'Die Dachgeschosswohnung hat 89 m² Wohnfläche.'], [89, 'Eigentumswohnung', 'Im Obergeschoss, 89 m² Wohnfläche, Balkon.'],
  ]) assert.equal(lies(kopf, text), soll, `${kopf}: ${text}`)
})

test('Kurze Beschriftungen für Grundstück und Wohnfläche', () => {
  const kopf = 'Reihenendhaus zu verkaufen\n38518 Gifhorn\n329.000 €\nKaufpreis\n'
  for (const name of ['Grundstücksfl.', 'Grundstücksfl. ca.', 'Grdst.', 'Grundst.-Fläche', 'Grund', 'Grundstücksgr.']) for (const s of [`215 m²\n${name}`, `${name}\n215 m²`]) assert.equal(liesExpose(kopf + (s.startsWith('2') ? '98 m²\nWohnfläche\n' : 'Wohnfläche\n98 m²\n') + s).grundstueck, 215, s)
  for (const name of ['Wohnfl.', 'Wfl. ca.']) for (const s of [`98 m²\n${name}`, `${name}\n98 m²`]) assert.equal(liesExpose(kopf + (s.startsWith('9') ? '215 m²\nGrundstück\n' : 'Grundstück\n215 m²\n') + s).flaeche, 98, s)
})

test('Tabelle und Finanzierungsrechner sind nie eine gemeinsame Spalte', () => {
  const SAETZE = ['Erbaut wurde das Haus im Jahr 1950.', 'Der Garten ist nach Süden ausgerichtet.', 'Die Heizung stammt aus dem Jahr 2002.', 'Das Wohnzimmer hat Zugang zur Terrasse.', 'Schulen und Geschäfte sind nah.', 'Die Straße ist ruhig.', 'Der Keller ist trocken.', 'Das Haus ist frei.']
  const RECHNER = ['Kaufpreis\n215.000 €\nEigenkapital\n43.000 €\nDarlehensbetrag\n189.200 €\nSollzins\n3,65 %\nTilgung\n2,00 %\nMonatliche Rate\n891 €', 'Kaufpreis\n215.000 €\nGrunderwerbsteuer\n13.975 €\nNotar und Grundbuch\n14.300 €\nGesamtkosten\n243.275 €']
  for (const oben of ['1950\nBaujahr\n198 m²\nWohnfläche\n9\nZimmer\n215.000 €\nPreis', '1950\nBaujahr\n198 m²\nWohnfläche\n2,98 % inkl. MwSt.\nKäuferprovision\n215.000 €\nPreis', 'Baujahr\n1950\nWohnfläche\n198 m²\nZimmer\n9\nPreis\n215.000 €']) for (const rechner of RECHNER) for (let n = 0; n <= SAETZE.length; n++) {
    const a = liesExpose(`Reihenmittelhaus mit Garten\n35510 Butzbach\n${oben}\nObjektbeschreibung\n${SAETZE.slice(0, n).join('\n')}\nFinanzierung berechnen\n${rechner}`)
    assert.deepEqual([a.preis, a.flaeche, a.baujahr], [215000, 198, 1950], `${n} Sätze, ${oben.slice(0, 12)}`)
  }
})
