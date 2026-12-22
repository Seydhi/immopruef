import { test } from 'node:test'
import assert from 'node:assert/strict'
import { liesExpose } from '../src/lib/expose.ts'
import * as B from './beispiele.mjs'

/** Prüft nur die genannten Felder */
const passt = (text, soll) => {
  const ist = liesExpose(text)
  for (const [k, v] of Object.entries(soll)) assert.deepEqual(ist[k], v, `${k}: ${JSON.stringify(ist[k])} statt ${JSON.stringify(v)}`)
  return ist
}
const da = (a, ja, nein) => {
  for (const x of ja) assert.ok(a.da.includes(x), `${x} fehlt in ${a.da}`)
  for (const x of nein) assert.ok(!a.da.includes(x), `${x} steht zu Unrecht in ${a.da}`)
}
const themen = (a) => a.hinweise.map((h) => h.id)

test('Kleinanzeigen, Reihenendhaus', () => {
  const a = passt(B.KLEINANZEIGEN_HAUS, { status: 'angebot', art: 'haus', haus: 'd', preis: 312000, flaeche: 128.4, grundstueck: 365, baujahr: 1972, plz: '84307', ort: 'Eggenfelden', land: 'Bayern', kreise: ['Rottal-Inn'], provision: 3.57 })
  da(a, ['baujahr', 'grundstueck', 'heizung'], ['energie', 'adresse', 'dach'])
  assert.deepEqual(themen(a), ['oel'], 'fremde Anzeigen unten zählen nicht mit')
})
test('Kleinanzeigen, vermietete Wohnung', () => {
  const a = passt(B.KLEINANZEIGEN_WOHNUNG, { status: 'angebot', art: 'wohnung', preis: 189000, flaeche: 52, baujahr: 1963, plz: '40476', ort: 'Düsseldorf', land: 'Nordrhein-Westfalen', provision: 0, miete: 610, hausgeld: undefined, energieklasse: 'C' })
  da(a, ['baujahr', 'energie'], ['hausgeld', 'ruecklage', 'protokolle', 'heizung', 'adresse'])
  assert.ok(themen(a).includes('vermietet'))
})
test('Kleinanzeigen, Stellplatzpreis im Text', () => {
  const a = passt(B.KLEINANZEIGEN_TIEFGARAGE, { art: 'wohnung', preis: 365000, flaeche: 91.2, baujahr: 2004, hausgeld: 298, plz: '48431', ort: 'Rheine', land: undefined })
  da(a, ['adresse', 'hausgeld', 'baujahr'], ['ruecklage', 'energie'])
})
test('Immowelt, Neubau ohne beschriftete Wohnfläche', () => {
  const a = passt(B.IMMOWELT_HAUS, { status: 'angebot', art: 'haus', haus: 'f', preis: 436500, flaeche: 154, grundstueck: 610, baujahr: 2026, plz: '26655', ort: 'Westerstede', land: 'Niedersachsen', kreise: ['Ammerland'], provision: 0 })
  da(a, ['baujahr', 'grundstueck'], ['energie', 'adresse', 'heizung'])
})
test('ImmoScout24, Haus', () => {
  const a = passt(B.SCOUT_HAUS, { status: 'angebot', art: 'haus', haus: 'f', preis: 449000, flaeche: 140, grundstueck: 800, baujahr: 1975, plz: '38518', ort: 'Gifhorn', land: undefined, provision: 3.57, energieklasse: 'G' })
  da(a, ['adresse', 'energie', 'dach', 'grundstueck'], ['heizung'])
  assert.ok(themen(a).includes('sanierung'))
})
test('ImmoScout24, Wert steht über der Beschriftung', () => {
  passt(B.SCOUT_KOPF, { preis: 449000, flaeche: 140, grundstueck: 800, baujahr: 1975 })
})
test('Maklerseite mit Tabelle und Impressum', () => {
  const a = passt(B.MAKLERSEITE, { art: 'haus', haus: 'f', preis: 1250000, flaeche: 210.5, grundstueck: 1120, baujahr: 1934, plz: '65193', ort: 'Wiesbaden', provision: 2.975 })
  da(a, ['heizung', 'dach', 'energie'], ['adresse'])
  assert.ok(themen(a).includes('denkmal'))
})
test('Text aus einem PDF, alles in einer Zeile', () => {
  const a = passt(B.PDF_TEXT, { art: 'wohnung', preis: 289000, flaeche: 78, baujahr: 1972, hausgeld: 312, plz: '22111', ort: 'Hamburg', land: 'Hamburg', provision: 3.57, energieklasse: 'E' })
  da(a, ['adresse', 'hausgeld', 'ruecklage', 'protokolle', 'heizung', 'energie', 'baujahr'], [])
})
test('Jahresmiete wird auf den Monat umgerechnet', () => {
  passt(B.VERMIETET, { preis: 119000, flaeche: 52, miete: 390, hausgeld: 198, ort: 'Leipzig', land: undefined })
})
test('Mietangebot, Trefferliste und fremde Seiten werden erkannt', () => {
  passt(B.MIETANGEBOT, { status: 'miete' })
  passt(B.TREFFERLISTE, { status: 'liste' })
  passt(B.KEIN_ANGEBOT, { status: 'nichts' })
  passt('', { status: 'nichts' })
})
test('Wörter im Titel machen den Preis darunter nicht zu Nebenkosten', () => {
  for (const titel of ['Bezugsfrei und neu saniert', 'Provisionsfreie Wohnung', 'Haus mit Garage', 'Vermietete Wohnung mit Einbauküche']) {
    passt(`${titel}\n248.000 €\n04849 Bad Düben - Mitte\nWohnfläche\n104 m²\nBerechne deine Finanzierung mit\n1.190€\n223.200€`, { preis: 248000, flaeche: 104 })
  }
  passt('Wohnung\nGeschätzte Gesamtkosten\n467.056 €\nKaufnebenkosten\n30.556 €\nKaufpreis\n436.500 €\nWohnfläche\n98 m²', { preis: 436500 })
})
test('Rücklage und Baujahr laut Energieausweis', () => {
  const kopf = 'Eigentumswohnung\nKaufpreis 299.000 €\nWohnfläche 70 m²\n'
  da(liesExpose(kopf + 'Anteil an der Erhaltungsrücklage zum 31.12.2025: rund 3.650 €'), ['ruecklage'], [])
  da(liesExpose(kopf + 'Im Topf liegen 84.000 € Rücklage.'), ['ruecklage'], [])
  da(liesExpose(kopf + 'Hausgeld: 287,40 € im Monat, davon 46,80 € Zuführung zur Erhaltungsrücklage'), ['hausgeld'], ['ruecklage'])
  passt(kopf + 'Baujahr (gemäß Energieausweis): 2019\nBaujahr: 1971', { baujahr: 1971 })
})
test('Alter von Dach und Fenstern', () => {
  const kopf = 'Haus\nKaufpreis 300.000 €\nWohnfläche 120 m²\nFenster von 2004.\n'
  for (const t of ['Unter dem Dach entstand 2009 ein Zimmer.', 'Auf dem Dach liegt seit 2015 eine Solaranlage.', 'Ausbau bis unters Dach im Jahr 2009.', 'Das Dachgeschoss wurde 2009 ausgebaut.']) da(liesExpose(kopf + t), [], ['dach'])
  for (const t of ['Das Dach wurde 2011 neu gedeckt.', 'Dach: 2011', '2011 wurde das Dach erneuert.', 'Neues Dach (2011)', 'Dacheindeckung aus 2011']) da(liesExpose(kopf + t), ['dach'], [])
})
test('Mehrfamilienhaus', () => {
  passt('Mehrfamilienhaus zum Kauf\n8 Zimmer · 214 m² · 530 m² Grundstück\nKaufpreis: 398.000 €\nWohnfläche: 214 m²\n31582 Nienburg', { art: 'haus', haus: 'm', preis: 398000 })
})
test('Schreibweisen für Preis und Fläche', () => {
  const zeilen = [
    ['Kaufpreis: 449.000 €', 449000], ['Kaufpreis 449000 EUR', 449000], ['Kaufpreis: EUR 449.000,00', 449000], ['Kaufpreis € 449.000,-', 449000],
    ['Kaufpreis 1,25 Mio. €', 1250000], ['Kaufpreis (VB): 449 000 Euro', 449000], ['449.000 € VB', 449000], ['Preis auf Anfrage', undefined],
  ]
  for (const [t, preis] of zeilen) passt(`Haus zu verkaufen\n${t}\nWohnfläche 120 m²`, { preis })
  for (const [t, flaeche] of [['Wohnfläche: ca. 120 m²', 120], ['120,5 qm Wohnfläche', 120.5], ['Wohnfl. 98 m2', 98], ['Nutzfläche 60 m²', undefined], ['Wohnfläche (ca.)\n133 m²', 133]]) {
    passt(`Haus zu verkaufen\nKaufpreis: 300.000 €\n${t}`, { flaeche })
  }
})
test('Baujahr der Heizung ist nicht das Baujahr des Hauses', () => {
  passt('Haus\nKaufpreis 300.000 €\nWohnfläche 120 m²\nBaujahr der Heizung 2015', { baujahr: undefined })
  const a = passt('Haus\nKaufpreis 300.000 €\nWohnfläche 120 m²\nBaujahr der Heizung 2015\nBaujahr: 1961', { baujahr: 1961 })
  da(a, ['heizung', 'baujahr'], [])
})
test('Warnzeichen im Text', () => {
  const t = (s) => themen(liesExpose(`Haus zu verkaufen\nKaufpreis 300.000 €\nWohnfläche 120 m²\n${s}`))
  assert.ok(t('Das Grundstück wird im Erbbaurecht vergeben.').includes('erbbau'))
  assert.ok(t('Verkauf im Bieterverfahren').includes('bieter'))
  assert.ok(t('Die Eigentümerin behält ein lebenslanges Wohnrecht.').includes('wohnrecht'))
  assert.ok(t('Im Keller gibt es feuchte Stellen.').includes('feuchte'))
  assert.ok(t('Teilungsversteigerung am Amtsgericht').includes('versteigerung'))
  assert.deepEqual(t('Kein Erbbaurecht, keine feuchten Wände, nicht vermietet.'), [])
})
