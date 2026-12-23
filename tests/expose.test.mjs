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
test('Weitere Schreibweisen für den Preis', () => {
  const h = (t) => `Haus zu verkaufen\n38518 Gifhorn\n${t}\nWohnfläche 140 m²`
  for (const t of ['Kaufpreis: 449.000.- €', "Kaufpreis: 449'000 €", 'Kaufpreis: 449 T€', 'Kaufpreis: 449 TEUR', 'Kaufpreis: 449 Tsd. €', 'Kaufpreis in €: 449.000', 'Kaufpreis (€)\n449.000', 'Kaufpreis\n449.000', 'Kaufpreis: 449.000',
    'Kaufpreis:\u2007449.000\u2007€', 'Kaufpreis:\u2003449.000\u2003€', 'Kaufpreis: 449.000,00EUR', 'Kaufpreis: 449,000 €', 'Kaufpreis: statt 479.000 € jetzt 449.000 €', 'Preis gesenkt von 479.000 € auf 449.000 €', 'Gesamtkaufpreis: 449.000 €',
    'Kaufpreis: 449.000 €\nKaufpreis pro m²\n13.207 €', 'Kauf\u00adpreis: 449.000 €\ufeff']) passt(h(t), { preis: 449000 })
  passt(h('Preis auf Anfrage 38518 Gifhorn'), { preis: undefined })
})
test('Weitere Schreibweisen für Flächen', () => {
  const h = (t) => `Haus zu verkaufen\nKaufpreis: 300.000 €\n${t}`
  for (const t of ['Wohnfläche: 140 m^2', 'Wohnfläche (m²): 140', 'Wohnfläche in m²\n140', 'Wohnfläche ca. in m²: 140', '140 Quadratmeter Wohnfläche', 'Wohnfläche ca. 140 Quadratmeter', 'Wohnfläche: 140 m ²', 'Wohnfläche: 140', 'Wohnfläche\n140\nZimmer\n5',
    'Wohn-/Nutzfläche: 140 m² / 60 m²', 'Gesamtwohnfläche\n140 m²', 'Wohnflaeche: 140 qm', 'Fläche: 140 m²', 'ca. 140 m²', 'Gesamtwohnfläche: 140 m²\nWohnfläche EG: 80 m²\nWohnfläche OG: 60 m²']) passt(h(t), { flaeche: 140 })
  // Nutzfläche ist mitgezählt, die Wohnfläche allein steht nirgends
  passt(h('Wohn- und Nutzfläche ca. 200 m²'), { flaeche: undefined })
  for (const [t, grundstueck] of [['Grundstücksgr.: 800 m²', 800], ['Grundstück: 1,2 ha', 12000], ['Grundstuecksflaeche: 800 qm', 800], ['Grundstücksfläche (m²)\n800', 800], ['Grundstücksareal von 800 m²', 800]]) passt(h('Wohnfläche: 140 m²\n' + t), { flaeche: 140, grundstueck })
})
test('Weitere Schreibweisen für das Baujahr', () => {
  const h = (t) => `Haus zu verkaufen\nKaufpreis: 300.000 €\nWohnfläche: 140 m²\n${t}`
  for (const t of ['Baujahr lt. Energieausweis\n1975', 'Das 1975 errichtete Haus ist gepflegt.', 'Die im Jahr 1975 errichtete Doppelhaushälfte überzeugt.', 'Baujahr laut Energieausweis: 1998\nBaujahr: 1975']) passt(h(t), { baujahr: 1975 })
  passt(h('Die 2015 eingebaute Heizung läuft gut.'), { baujahr: undefined })
})
test('Jahr der Heizung in der Zeile unter der Beschriftung', () => {
  const h = (t) => `Haus zu verkaufen\nKaufpreis: 300.000 €\nWohnfläche: 140 m²\n${t}`
  for (const t of ['Baujahr Anlagentechnik\n2015', 'Baujahr Wärmeerzeuger:\n2015', 'Baujahr Heizung: 2015']) da(liesExpose(h(t)), ['heizung'], ['baujahr'])
  da(liesExpose(h('Baujahr\n1975\nHeizungsart\nZentralheizung')), ['baujahr'], ['heizung'])
})
test('Lange und seltsame Texte bremsen nicht', () => {
  const kopf = 'Haus zu verkaufen\n38518 Gifhorn\nKaufpreis: 300.000 €\nWohnfläche: 140 m²\n'
  for (const t of ['A', ' ', '1', '1 ', '1.', 'Kaufpreis ', 'Grundstück ', 'Provision ', 'miete ', '38518 ', 'Haus-', 'Am ', 'rücklage ', '\n', '12 m²\n', '€ ', 'vermietet ', 'Dach 19 ', 'AM ', 'Finanzierungsrechner\n', '0 € - 100.000 € ', '90.000 € Eigenkapital ', 'Dach, Fenster, ', 'Heizung vor ']) {
    const start = performance.now()
    passt(kopf + t.repeat(Math.ceil(80_000 / t.length)), { status: 'angebot' })
    const dauer = performance.now() - start
    assert.ok(dauer < 1500, `${JSON.stringify(t)} braucht ${Math.round(dauer)} ms`)
  }
})
test('Andere Beträge in derselben Zeile', () => {
  const h = (t) => `Haus zu verkaufen\n38518 Gifhorn\n${t}\nWohnfläche 140 m²`
  for (const t of ['Garage 20.000 €, Kaufpreis 300.000 €', 'Haus mit Garage, Kaufpreis: 300.000 €', 'Kaufpreis inkl. Garage: 300.000 €', 'Kaufpreis inklusive Einbauküche und Stellplatz: 300.000 €', 'Kaufpreis 300.000 € zzgl. Garage 20.000 €',
    'Quadratmeterpreis: 13.207\nKaufpreis: 300.000 €', 'Neuer Kaufpreis 300.000 €, vorher 340.000 €', 'Kaufpreis Stellplatz: 25.000 €\nKaufpreis: 300.000 €']) passt(h(t), { preis: 300000 })
  passt(h('Quadratmeterpreis: 13.207'), { preis: undefined })
})

const ECK = '\nKaufpreis 300.000 €\nWohnfläche 120 m²\n'
/** [erwartet, Überschrift, weiterer Text] */
const ARTEN = [
  ['wohnung', 'Wohnung 2 im Obergeschoss', 'Balkon nach Süden, Aufzug im Haus'],
  ['wohnung', 'Gartenwohnung mit Terrasse', 'Das Haus wurde 1990 gebaut.'],
  ['wohnung', 'Helle Altbauwohnung', 'Im Haus wohnen sechs Parteien. Das Haus ist gepflegt.'],
  ['wohnung', 'Helle Maisonette im Zweifamilienhaus', ''],
  ['wohnung', 'Dachgeschosswohnung in Zweifamilienhaus', ''],
  ['wohnung', 'Ruhige Wohnung in einem gepflegten Zweifamilienhaus', 'Das Zweifamilienhaus liegt am Park.'],
  ['wohnung', 'Neubauwohnung mit Loggia', 'Zum Haus gehört eine Tiefgarage.'],
  ['wohnung', 'Haus kaufen Wohnung kaufen Haus mieten\nTerrassenwohnung am See', ''],
  ['wohnung', 'Kapitalanlage am Kanal', 'Objekttypen\nEtagenwohnung, Wohnung\nHaus bewerten. Haus verkaufen. Einfamilienhaus gesucht.'],
  ['wohnung', 'Drei Zimmer mit Loggia', 'Etage: 3 von 5'],
  ['haus', 'Haus mit Einliegerwohnung und Ferienwohnung', ''],
  ['haus', 'Haus mit separater Wohnung im Dachgeschoss', 'Die Wohnung hat einen eigenen Eingang.'],
  ['haus', 'Zweifamilienhaus mit großem Garten', 'Die Erdgeschosswohnung hat 70 m². Die Dachgeschosswohnung hat 50 m². Die Erdgeschosswohnung ist frei.'],
  ['haus', 'Wohnung kaufen Wohnung mieten\nModernes Stadthaus', ''],
  ['haus', 'Wohnung kaufen Wohnung mieten\nFachwerkhaus im Ortskern', ''],
  ['haus', 'Architektenhaus in Hanglage', 'Eine Wohnung im Untergeschoss ist vermietet.'],
  ['haus', 'Viel Platz für die Familie', 'Objektart: Haus\nEigentumswohnung bewerten. Wohnung verkaufen. Etagenwohnung gesucht.'],
  // Die Art steht nur im Fließtext
  ['wohnung', 'Wohnen über den Dächern von Münster', 'Diese lichtdurchflutete Dachgeschosswohnung überzeugt mit einem offenen Grundriss.'],
  ['wohnung', 'Zuhause in Bestlage', 'Zum Verkauf steht eine helle Eigentumswohnung im 2. Obergeschoss eines Mehrfamilienhauses.'],
  ['wohnung', 'Zuhause in Bestlage', 'Die Wohnung liegt im zweiten Stock. Das Haus wurde 1990 gebaut.'],
  ['wohnung', 'Drei Zimmer mit Loggia', 'Etage: 3 von 5\nDas Mehrfamilienhaus wurde 1965 gebaut.'],
  ['wohnung', 'Kapitalanlage im Mehrfamilienhaus', 'Die Wohnung ist vermietet.'],
  ['wohnung', 'Helle Räume am Park', 'Das Mehrfamilienhaus liegt ruhig. Die Eigentumswohnung hat einen Balkon.'],
  ['haus', 'Familienglück am Stadtrand', 'Das gepflegte Reihenmittelhaus bietet viel Platz.'],
  ['haus', 'Viel Platz für die Familie', 'Dieses Einfamilienhaus hat drei Etagen. Die Dachgeschosswohnung ist vermietet.'],
  ['haus', 'Gepflegtes Mehrfamilienhaus in guter Lage', 'Die Erdgeschosswohnung ist frei.'],
  ['haus', 'Mehrfamilienhaus mit 6 Wohneinheiten', '1. Etage: zwei Wohnungen'],
  // Beides kommt vor, nichts davon klar: Dann fragt der Check nach
  [undefined, 'Drei Zimmer mit Aussicht', ''],
  [undefined, 'Kapitalanlage am Kanal', 'In der Wohnung gibt es ein Bad, im Haus einen Aufzug.'],
]
/** [Hausart, Text] */
const HAUSARTEN = [['r', 'Das gepflegte Reihenmittelhaus bietet viel Platz.'], ['d', 'Die moderne Doppelhaushälfte wurde 2008 gebaut.'], ['f', 'Dieses Einfamilienhaus hat einen großen Garten.'], ['m', 'Gepflegtes Mehrfamilienhaus in guter Lage'], ['m', 'Mehrfamilienhaus mit 6 Wohneinheiten']]
test('Welche Art von Haus, auch wenn sie nur im Fließtext steht', () => {
  for (const [haus, text] of HAUSARTEN) passt('Viel Platz für die Familie' + ECK + text, { art: 'haus', haus })
})
test('Wohnung oder Haus: Was verkauft wird, nicht was drum herum steht', () => {
  for (const [art, titel, text] of ARTEN) assert.equal(liesExpose(titel + ECK + text).art, art, `${titel} / ${text}`)
})

test('Kurzer Text mit nur einer Fläche', () => {
  const zeile = liesExpose('Wohnung 2 im Obergeschoss, 84 m², 845.000 EUR, 3 Zimmer mit Balkon')
  assert.deepEqual([zeile.art, zeile.preis, zeile.flaeche], ['wohnung', 845000, 84])
  assert.equal(liesExpose('Einfamilienhaus Bergedorf: 145 m², 810 m² Grund, 520.000 €').flaeche, 145)
  assert.equal(liesExpose('Einfamilienhaus mit 810 m² Garten für 520.000 €').flaeche, undefined, 'nur der Garten')
  assert.equal(liesExpose('Wohnungen mit 63 m², 84 m² und 118 m² ab 520.000 €').flaeche, undefined, 'mehrere Flächen')
})

// Viele Websites stellen Beschriftungen groß dar. Genau so landen sie auch im kopierten Text, aus ß wird SS.
test('GROSSGESCHRIEBENE Seiten ergeben dasselbe', () => {
  for (const [name, text] of Object.entries(B)) {
    const soll = liesExpose(text), ist = liesExpose(text.toUpperCase())
    for (const f of ['status', 'art', 'haus', 'preis', 'flaeche', 'grundstueck', 'baujahr', 'hausgeld', 'miete', 'provision', 'energieklasse', 'plz', 'ort', 'land', 'da']) {
      assert.deepEqual(ist[f], soll[f], `${name}, ${f}`)
    }
    assert.deepEqual(themen(ist), themen(soll), name)
  }
  assert.equal(liesExpose('HAUS KAUFEN IN FURTH MIT EINER WOHNFLÄCHE VON 230 M² FÜR 799.000 €\n84095 FURTH').ort, 'Furth')
  assert.equal(liesExpose('NEUWERTIGES HAUS\n60313 FRANKFURT AM MAIN MIT GARTEN\nWOHNFLÄCHE 130 M²\nKAUFPREIS 799.000 €').ort, 'Frankfurt am Main')
})

test('Preisregler einer Suche: Die Grenzen sind keine Preise', () => {
  const regler = 'Kaltmiete\n0 € - 2.900 €\nKaufpreis\n0 € - 1.900.000 €\nWohnfläche\n0 m² - 400 m²\n'
  const vorwort = 'Hier finden Sie unsere Immobilien in Celle und Umgebung. '.repeat(20) + '\n'
  assert.equal(liesExpose(regler + vorwort + B.UEBERSICHT_MIT_WORTEN).status, 'liste')
  const einzeln = liesExpose(regler + vorwort + 'Reihenendhaus\n38518 Gifhorn\n320.000 €\nWohnfläche 120 m²')
  assert.deepEqual([einzeln.status, einzeln.preis, einzeln.flaeche], ['angebot', 320_000, 120])
  assert.equal(liesExpose('Suche von 0 bis 750.000 €\nEinfamilienhaus, 140 m² Wohnfläche').preis, undefined)
})

test('Finanzierungsrechner auf der Seite: Seine Beispielwerte sind nicht der Preis', () => {
  const rechner = '\nFinanzierungsrechner\nKaufpreis\n450.000 €\nEigenkapital\n90.000 €\nNotar und Grundbuch\n9.000 €\nMaklerprovision\n3,57 %\nDarlehensbetrag\n391.500 €\nZinssatz\n3,8 %\nMonatliche Rate\n1.892 €\nJetzt berechnen\n'
  for (const [name, text] of Object.entries(B)) {
    const soll = liesExpose(text), ist = liesExpose(text + rechner)
    if (soll.status === 'angebot') assert.deepEqual([ist.preis, ist.provision], [soll.preis, soll.provision], name)
  }
  const ohne = 'Einfamilienhaus\nWohnfläche 150 m²\n38518 Gifhorn\nPreis auf Anfrage'
  assert.equal(liesExpose(ohne + rechner).preis, undefined)
  // Nur ein Link im Menü: Was danach kommt, gehört zum Angebot
  assert.equal(liesExpose('Finanzierungsrechner\nKaufpreis\n320.000 €\nWohnfläche\n120 m²\nEinfamilienhaus in Gifhorn').preis, 320_000)
})

test('„90.000 € Eigenkapital“: Auch das Wort dahinter zählt', () => {
  assert.equal(liesExpose('Einfamilienhaus, 140 m² Wohnfläche\nBei 450.000 € Kaufpreis und 90.000 € Eigenkapital zahlen Sie rund 1.892 € im Monat.').preis, 450_000)
  assert.equal(liesExpose('Einfamilienhaus, 140 m² Wohnfläche\nKaufpreis 300.000 € Eigenkapital 60.000 €').preis, 300_000)
  assert.equal(liesExpose('Wohnung mit 82 m² Wohnfläche\n320.000 € Jahresmiete 12.000 €').preis, 320_000)
})

test('Beiwörter im Titel machen den Preis nicht zu etwas anderem', () => {
  const rest = '\n38518 Gifhorn\nWohnfläche: 84 m²'
  for (const titel of ['Provisionsfreie 2-Zimmer-Wohnung – 320.000 €', 'Vermietete Wohnung 320.000 €', 'Sanierte Altbauwohnung, 84 m², 320.000 €', 'Modernisiertes Reihenhaus für 320.000 €', 'Wohnung, vermietet, 320.000 €', 'Haus provisionsfrei 320.000 €',
    'Haus, Garage, Garten, 320.000 €', 'Einfamilienhaus mit großem Grundstück, Garage, 320.000 €']) {
    passt(titel + rest, { preis: 320000 })
    passt(titel + rest + '\nKaufpreis: 320.000 €', { preis: 320000 })
  }
  // Hier gehört der Betrag wirklich zum Wort davor
  for (const t of ['Zur Wohnung gehört eine Garage, 20.000 €', 'Haus mit Sanierungskosten von rund 90.000 €', 'Wohnung 2, Modernisierung 2019, 40.000 €', 'Grunderwerbsteuer, Notar, Makler: 40.000 €', '2019 modernisiert für 40.000 €']) passt('Haus zu verkaufen\n' + t + rest, { preis: undefined })
})
test('Ein beschrifteter Preis zählt, auch wenn derselbe Betrag woanders vorkommt', () => {
  passt('Haus zu verkaufen\n38518 Gifhorn\nWohnfläche: 140 m²\nKaufpreis: 320.000 €\nDarlehen: 320.000 €\nGesamtdarlehen 320.000 €', { preis: 320000 })
  passt('Haus zu verkaufen\nPreis: 479.000 €\nWohnfläche: 140 m²\nPreis gesenkt: statt 479.000 € jetzt 449.000 €', { preis: 449000 })
})

test('Monatsmiete bleibt eine Monatsmiete, auch wenn danach das Baujahr kommt', () => {
  const h = (t) => `Vermietete Wohnung\n38518 Gifhorn\nKaufpreis: 289.000 €\nWohnfläche: 76 m²\n${t}`
  for (const t of ['Kaltmiete: 1.150 €\nBaujahr: 1965', 'Kaltmiete 1.150 € seit einem Jahr', 'Mieteinnahmen: 13.800 € im Jahr', 'Mieteinnahmen pro Jahr: 13.800 €', 'Jahresnettomiete: 13.800 €', 'Mieteinnahmen: 13.800 € p.a.', 'Nettokaltmiete 13.800 € / Jahr', 'Mieteinnahmen 13.800 € jährlich', 'Kaltmiete (Jahr): 13.800 €', 'Jährliche Mieteinnahmen: 13.800 €', 'Kaltmiete: 1.150 €\nJahresverbrauch: 148 kWh', 'Kaltmiete 1.150 €, jährliche Anpassung']) passt(h(t), { miete: 1150 })
})
test('Das Baujahr meint das Haus, nicht Einbauten und Nebengebäude', () => {
  const h = (t) => `Einfamilienhaus\n38518 Gifhorn\nKaufpreis: 300.000 €\nWohnfläche: 140 m²\n${t}`
  for (const t of ['Gasheizung eingebaut 2019, neue Fenster eingebaut 2021.', 'Dachgeschoss ausgebaut 2015', 'Das Bad wurde umgebaut 2018.', 'Garage (Baujahr 1999)', 'Heizung: Gas, Baujahr 2015', 'Der Wintergarten hat Baujahr 2004.', 'Das Haus hat eine Heizung aus dem Jahr 2019.', 'Das Nebengebäude wurde 1990 errichtet.']) {
    passt(h(t), { baujahr: undefined })
    for (const b of ['Baujahr: 1978', 'Das Haus wurde 1978 gebaut.']) passt(h(t + '\n' + b), { baujahr: 1978 })
  }
  for (const t of ['Einfamilienhaus mit Garage, Baujahr 1978', 'Heizung: Gas\nBaujahr 1978', 'Haus mit neuem Dach und Baujahr 1978', 'In Massivbauweise gebaut 1978', 'Haus mit Garage, erbaut 1978', '3 Zimmer, Küche, Bad, Baujahr 1978', '85221 Dachau, Baujahr 1978', 'Dach und Fenster wurden erneuert, gebaut 1978']) passt(h(t), { baujahr: 1978 })
})
test('Ein Satz über Eigenkapital und Zins löscht nicht die ganze Zeile', () => {
  const zeile = 'Einfamilienhaus, 38518 Gifhorn, Kaufpreis: 300.000 €, Wohnfläche: 140 m². Bei 20 % Eigenkapital und 3,8 % Zins zahlen Sie rund 1.200 € im Monat.'
  passt(zeile, { status: 'angebot', preis: 300000, flaeche: 140 })
  // Auch ein Link zum Rechner in einem Text ohne Zeilenumbrüche stört nicht
  passt(`${zeile} ${'Das Haus liegt ruhig und hat einen großen Garten. '.repeat(8)}Zum Finanzierungsrechner`, { status: 'angebot', preis: 300000, flaeche: 140 })
})
test('Ein Nein hinter dem Wort ist kein Warnzeichen', () => {
  const h = (s) => themen(liesExpose(`Einfamilienhaus zu verkaufen\n38518 Gifhorn\nKaufpreis 300.000 €\nWohnfläche 120 m²\n${s}`))
  for (const s of ['Vermietet: Nein', 'Vermietet\nNein', 'Vermietet nein', 'Denkmalgeschützt: Nein', 'Denkmalschutz: nicht vorhanden', 'Erbpacht: Nein', 'Erbbaurecht: -', 'Sonderumlage: keine', 'Sonderumlagen sind nicht geplant.', 'Sonderumlagen sind derzeit nicht beschlossen.',
    'Asbestfreies Dach', 'Asbest: nein', 'Reserviert: Nein', 'Verkauft: nein', 'Wohnrecht: nicht vorhanden', 'Hochwasser: kein Risiko', 'Hochwassergefahr besteht nicht.', 'Das Haus ist frei von Schimmel.', 'Feuchtigkeit im Keller wurde nicht festgestellt.']) assert.deepEqual(h(s), [], s)
  for (const [s, id] of [['Vermietet: Ja', 'vermietet'], ['Denkmalschutz: Ja', 'denkmal'], ['Das Haus ist vermietet. Keine Käuferprovision.', 'vermietet'], ['Vermietet\nKeine Käuferprovision', 'vermietet'], ['Sonderumlage: 5.000 €, keine weiteren Kosten', 'umlage'], ['Erbbaurecht, nicht unterkellert', 'erbbau'],
    ['Erbbaurecht\nNicht unterkellert', 'erbbau'], ['Reserviert: Haus mit Garten', 'verkauft'], ['Feuchtigkeit im Keller, Ursache nicht bekannt', 'feuchte'], ['Schimmel im Bad wurde noch nicht entfernt.', 'feuchte']]) assert.deepEqual(h(s), [id], s)
})
test('Werte vor oder hinter der Beschriftung, alles in einer Zeile', () => {
  for (const t of ['Einfamilienhaus 449.000 € 5 Zimmer 140 m² Wohnfläche 800 m² Grundstück 38518 Gifhorn', 'Einfamilienhaus 449.000 € 5 Zimmer 800 m² Grundstück 140 m² Wohnfläche 38518 Gifhorn', 'Einfamilienhaus 449.000 € Wohnfläche 140 m² Grundstück 800 m² 38518 Gifhorn', 'Einfamilienhaus 449.000 € Grundstück 800 m² Wohnfläche 140 m² 38518 Gifhorn',
    'Einfamilienhaus, 38518 Gifhorn\n449.000 €\n140 m² Wohnfläche, 800 m² Grundstück', 'Einfamilienhaus, 38518 Gifhorn\nKaufpreis 449.000 €\nca. 140 m² Wohnfläche ca. 800 m² Grundstücksfläche']) passt(t, { preis: 449000, flaeche: 140, grundstueck: 800 })
  // Tabelle aus einem PDF: erst alle Beschriftungen, dann alle Werte in derselben Reihenfolge
  for (const [namen, werte] of [[['Wohnfläche', 'Grundstück', 'Zimmer', 'Kaufpreis'], ['140 m²', '800 m²', '5', '449.000 €']], [['Kaufpreis', 'Zimmer', 'Grundstück', 'Wohnfläche'], ['449.000 €', '5', '800 m²', '140 m²']], [['Grundstücksfläche', 'Wohnfläche', 'Baujahr'], ['800 m²', '140 m²', '1975']]]) {
    const a = liesExpose(`Einfamilienhaus\n38518 Gifhorn\n${[...namen, ...werte].join('\n')}`)
    assert.deepEqual([a.flaeche, a.grundstueck], [140, 800], namen.join())
  }
})
test('Ein Angebot ist es auch ohne das Wort Haus: Resthof, Villa, Penthouse', () => {
  for (const [titel, art] of [['Resthof mit viel Platz', 'haus'], ['Villa am See', 'haus'], ['Penthouse mit Dachterrasse', 'wohnung'], ['3-Zimmer-Whg.', 'wohnung']]) passt(`${titel}\n29221 Celle\n219.000 €\n176 m²`, { status: 'angebot', art, preis: 219000, flaeche: 176, ort: 'Celle' })
  passt('Teppich, 219.000 € und 176 m² im Lager', { status: 'nichts' })
})
