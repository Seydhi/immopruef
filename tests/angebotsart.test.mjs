import { test } from 'node:test'
import assert from 'node:assert/strict'
import { liesExpose } from '../src/lib/expose.ts'

const status = (t) => liesExpose(t).status

test('Baugrundstücke sind weder Haus noch Wohnung', () => {
  for (const t of [
    'Baugrundstück in ruhiger Lage\n120.000 €\nKaufpreis\n800 m²\nGrundstück\n38518 Gifhorn\nDas voll erschlossene Baugrundstück liegt am Ortsrand. Bebaubar mit einem Einfamilienhaus oder Doppelhaus.',
    'Grundstück zu verkaufen\n38518 Gifhorn\nPreis: 95.000 €\nGrundstücksfläche 612 m²\nObjektart Grundstück\nVermarktungsart Kauf\nFreistehendes Einfamilienhaus möglich',
    'Voll erschlossenes Baugrundstück, 800 m², 120.000 €, 38518 Gifhorn',
    'Grundstück zum Kauf\n95.000 €\n612 m² Grundstück\nGifhorn, Niedersachsen',
    'Bauplatz für Ihr Traumhaus\n38518 Gifhorn\nKaufpreis: 88.000 €\nGrundstücksgröße: 540 m²',
    'Bauland am Ortsrand zu verkaufen\n38518 Gifhorn\n88.000 €\n1.200 m²',
  ]) assert.equal(status(t), 'grundstueck', t)
})
test('Ein Haus auf einem Baugrundstück bleibt ein Haus', () => {
  for (const t of [
    'Einfamilienhaus auf großem Baugrundstück\n38518 Gifhorn\nKaufpreis: 349.000 €\nWohnfläche: 140 m²\nGrundstück: 1.200 m²',
    'Haus mit zusätzlichem Bauplatz\n38518 Gifhorn\nKaufpreis: 349.000 €\nGrundstück: 1.200 m²\nBaujahr: 1962',
    'Einfamilienhaus zu verkaufen\n38518 Gifhorn\nKaufpreis: 349.000 €\nZimmer: 5\nDas Baugrundstück ist teilbar.',
    'Doppelhaushälfte zum Kauf\n38518 Gifhorn\n349.000 €\n140 m²\nWohnfläche\nWeitere Objektarten: Grundstück',
  ]) assert.equal(status(t), 'angebot', t)
})
test('Mietangebote auch ohne Kaution und Warmmiete', () => {
  for (const t of [
    'Schöne Wohnung zur Miete\n38518 Gifhorn\n780 €\nKaltmiete\n78 m²\nWohnfläche\n3\nZimmer',
    '3-Zimmer-Wohnung zu vermieten\n38518 Gifhorn\nKaltmiete: 780 €\nWohnfläche: 78 m²',
  ]) assert.equal(status(t), 'miete', t)
  assert.equal(status('Vermietete Wohnung zu verkaufen\n38518 Gifhorn\nKaufpreis: 189.000 €\nKaltmiete: 780 €\nWohnfläche: 78 m²'), 'angebot')
  assert.equal(status('Vermietete Wohnung zu verkaufen\n38518 Gifhorn\nKaufpreis auf Anfrage\nKaltmiete: 780 €\nWohnfläche: 78 m²'), 'angebot')
})

/** Bei Hausbaufirmen gilt der Preis oft nur für das Haus */
const HAUS = 'Neubau eines Einfamilienhauses\n38518 Gifhorn\nKaufpreis: 289.000 €\nWohnfläche: 135 m²\nZimmer: 5\n'
const ohne = (satz) => liesExpose(HAUS + satz).hinweise.some((h) => h.id === 'ohnegrund')
test('Preis ohne Grundstück', () => {
  for (const s of [
    'Der Preis versteht sich ohne Grundstück und Baunebenkosten.', 'Preis zzgl. Grundstück', 'Das Grundstück ist nicht im Kaufpreis enthalten.', 'Grundstück nicht im Preis enthalten',
    'zzgl. Baunebenkosten und Grundstück', 'Angebot ohne Grundstück', 'Kaufpreis exkl. Grundstück', 'Im Kaufpreis ist das Grundstück nicht enthalten.', 'Das Grundstück ist nicht Bestandteil des Angebots.',
    'Wir bauen Ihr Traumhaus auf Ihrem Grundstück.', 'Das Haus wird auf Ihrem eigenen Grundstück errichtet.', 'Bei der Suche nach einem passenden Grundstück sind wir gern behilflich.', 'Preis ohne Bauplatz',
  ]) assert.ok(ohne(s), s)
  for (const s of [
    'Preis inklusive Grundstück', 'Der Preis versteht sich inkl. Grundstück und Baunebenkosten.', 'Auf Ihrem Grundstück genießen Sie die Ruhe.', 'Das angrenzende Grundstück ist nicht im Kaufpreis enthalten.',
    'Das Nachbargrundstück kann zusätzlich erworben werden.', 'Das Grundstück ist nicht einsehbar.', 'Auf dem Grundstück wurde 2010 eine Garage errichtet.', 'Grundstück: 612 m²', 'Das Grundstück ist im Kaufpreis enthalten.',
    'Haus ohne Grundstücksprobleme',
  ]) assert.ok(!ohne(s), s)
  // Nach der Größe eines Grundstücks, das nicht dazugehört, muss niemand fragen
  assert.ok(liesExpose(HAUS + 'Preis zzgl. Grundstück').da.includes('grundstueck'))
  // Beim Erbbaurecht steht das schon in der anderen Warnung
  assert.deepEqual(liesExpose(HAUS + 'Kaufpreis ohne Grundstück, Erbbaurecht bis 2075.').hinweise.map((h) => h.id), ['erbbau'])
})

test('Wirbt der Makler mit Grundstückssuche oder Hausbau, gehört das Grundstück trotzdem dazu', () => {
  const hat = (t) => liesExpose(t).hinweise.some((h) => h.id === 'ohnegrund')
  const kopf = (mehr) => `Einfamilienhaus mit Garten\n38518 Gifhorn\nKaufpreis: 389.000 €\nWohnfläche: 142 m²\n${mehr}Gepflegtes Haus mit Ölheizung aus 2004.\n`
  const SUCHE = ['Wir helfen Ihnen auch bei der Grundstückssuche.', 'Unsere Leistungen: Wertermittlung, Verkauf, Vermietung, Grundstückssuche', 'Grundstückssuche', 'Sie suchen ein passendes Grundstück? Rufen Sie uns an.', 'Suchen Sie ein geeignetes Grundstück in Gifhorn?']
  const BAU = ['Wir bauen Ihr Haus auch auf Ihrem Grundstück.', 'Auf Ihrem Grundstück errichtet: unsere Musterhäuser.', 'Wir bauen schlüsselfertig und helfen bei der Grundstückssuche.']
  for (const s of SUCHE) for (const mehr of ['Grundstück: 655 m²\nBaujahr: 1984\n', 'Grundstück: 655 m²\n', 'Baujahr: 1984\n', '']) assert.ok(!hat(kopf(mehr) + s), `${mehr} ${s}`)
  for (const s of BAU) for (const mehr of ['Grundstück: 655 m²\nBaujahr: 1984\n', 'Baujahr: 1984\n']) assert.ok(!hat(kopf(mehr) + s), `${mehr} ${s}`)
  // Steht es beim Preis, zählt es auch bei einem fertigen Haus
  for (const s of ['Preis ohne Grundstück', 'Kaufpreis zzgl. Grundstück', 'Das Grundstück ist nicht im Kaufpreis enthalten.']) assert.ok(hat(kopf('Grundstück: 655 m²\nBaujahr: 1984\n') + s), s)
  // Hausbaufirmen geben oft eine Beispielgröße an
  const naechstes = new Date().getFullYear() + 1
  assert.ok(hat(`Ihr Traumhaus\n38518 Gifhorn\nEinfamilienhaus\nKaufpreis: 289.000 €\nWohnfläche: 135 m²\nGrundstück: 500 m²\nBaujahr: ${naechstes}\nWir bauen Ihr Haus auf Ihrem Grundstück.`))
  assert.ok(hat('Ihr Traumhaus\n38518 Gifhorn\nEinfamilienhaus\nKaufpreis: 289.000 €\nWohnfläche: 135 m²\nWir bauen schlüsselfertig zum Festpreis und helfen Ihnen bei der Grundstückssuche.'))
  // Bei einer Wohnung gibt es das nicht
  assert.ok(!hat('Eigentumswohnung\n38518 Gifhorn\nKaufpreis: 289.000 €\nWohnfläche: 85 m²\nWir bauen Ihr Haus auf Ihrem Grundstück. Auch Grundstückssuche.'))
})

/** Titel, dazu weiter unten im Text. undefined als Hausart: Dann steht nur „Haus“ da. */
const ARTEN = {
  'haus f': [
    'Zweifamilienhaus in ruhiger Lage', '2-Familienhaus in ruhiger Lage', '2-Familien-Haus mit Garten', 'Zwei-Familien-Haus mit Garten', 'Zweifamilien-Wohnhaus', 'ZFH mit Garten', '1-2 Familienhaus', '1- bis 2-Familienhaus', 'Ein-/Zweifamilienhaus', 'Ein- bis Zweifamilienhaus mit Garage',
    'Einfamilienhaus mit Einliegerwohnung', '1-Familienhaus mit Garten', 'Einfamilien-Haus', 'EFH mit Garten', 'Freistehendes Haus mit Garten', 'Walmdachbungalow', 'Landhaus mit Stallungen', 'Bauernhaus', 'Resthof', 'Haus mit zwei Wohnungen', 'Haus mit 2 Wohneinheiten', 'Mehrgenerationenhaus mit Garten',
  ],
  'haus d': [
    'Doppelhaushälfte mit Garage', 'DHH mit Garage', 'Halbes Doppelhaus', 'Doppelhaus-Hälfte', 'Haushälfte mit Garten', 'Reihenendhaus', 'REH mit Garten', 'Reiheneckhaus', 'Endreihenhaus', 'Reihen-Endhaus', 'Eckreihenhaus', 'Reihenhaus (Endhaus)',
    ['Schönes Haus mit Garten', 'Haustyp: Doppelhaushälfte'], ['Familienfreundliches Zuhause', 'Die Doppelhaushälfte steht am Feldrand.'], 'Einfamilienhaus als Doppelhaushälfte', 'Einfamilienhaus (Doppelhaushälfte)', ['Einfamilienhaus', 'Haustyp: Doppelhaushälfte'],
  ],
  'haus r': ['Reihenmittelhaus mit Garten', 'RMH mit Garten', 'Reihenhaus mit Garten', 'Mittelreihenhaus', 'Reihen-Mittelhaus', 'Stadtreihenhaus', ['Einfamilienhaus', 'Haustyp\nReihenmittelhaus']],
  'haus m': [
    'Mehrfamilienhaus mit 5 Wohnungen', '3-Familienhaus', 'Dreifamilienhaus', '3-Familien-Haus', '8-Familienhaus', 'MFH mit 6 WE', 'Mietshaus', 'Mietwohnhaus', 'Zinshaus', 'Wohn- und Geschäftshaus', 'Haus mit 6 Wohnungen', 'Haus mit drei Wohnungen', 'Haus mit vier abgeschlossenen Wohnungen',
    ['Kapitalanlage', 'Das Mehrfamilienhaus verfügt über 6 Wohnungen.'], ['Renditeobjekt', 'Objektart: Mehrfamilienhaus'],
  ],
  'haus undefined': ['Schwedenhaus', 'Forsthaus', 'Pfarrhaus', 'Wochenendhaus am See', 'Reetdachhaus', 'Friesenhaus', 'Hofreite', 'Vierseithof', 'Dreiseitenhof', 'Aussiedlerhof', 'Fachwerkhaus', 'Stadtvilla', 'Wohnhaus mit Garten', 'Haus mit Einliegerwohnung', 'Townhouse mit Dachterrasse', 'Town House am Park', 'Tiny House mit Terrasse', 'Passivhaus mit Garten', 'Energiesparhaus am Feldrand', 'Kaffeemühlenhaus mit Garten', 'KfW-Effizienzhaus 40 mit Garten'],
  'wohnung undefined': [
    '3-Zimmer-Wohnung', '3-Raum-Wohnung', '3 ZKB Balkon', '3 ZKBB', '2-Zi-ETW', '2-Zi.-Whg.', 'Apartment', '1-Zimmer-Appartement', 'Mikroapartment', 'Maisonette', 'Penthouse', 'Loft', 'Souterrainwohnung', 'Wohnung im Zweifamilienhaus', 'Wohnung im 2-Familienhaus', 'Wohnung in einem Doppelhaus',
    'Haus-im-Haus-Wohnung', 'Wohnung in einem Haus mit 6 Wohnungen', 'Erdgeschosswohnung in einem Haus mit drei Wohnungen', 'Eigentumswohnung im gepflegten Mietshaus', 'Reihenhausähnliche Maisonettewohnung', 'Wohnung mit eigenem Hauseingang', 'Wohnung im Passivhaus', ['Helle Wohnung mit Loggia', 'Das Gebäude wurde als KfW-Effizienzhaus 55 errichtet. Das Energiesparhaus hat 8 Parteien.'], ['Neubauwohnung', 'KfW-Effizienzhaus 40'], ['3 Zimmer mit Loggia', 'Wohnung Nr. 4 im Effizienzhaus, Etage: 2'], 'Dachgeschosswohnung im Dreifamilienhaus',
  ],
}
test('Haustypen und Wohnungen in vielen Schreibweisen', () => {
  const falsch = Object.entries(ARTEN).flatMap(([soll, zeilen]) => zeilen.flatMap((z) => {
    const [titel, unten = ''] = [z].flat(), a = liesExpose(`${titel}\n04849 Bad Düben\nKaufpreis: 300.000 €\nWohnfläche: 140 m²\n${unten}`), ist = `${a.art} ${a.haus}`
    return ist === soll ? [] : [`${titel} | ${unten}: ${ist} statt ${soll}`]
  }))
  assert.deepEqual(falsch, [])
})

/** Was unter „Aufteilung“ steht, sind Teile des Hauses */
const AUFTEILUNG = [
  'EG-Wohnung 110 m², OG-Wohnung 91 m²', 'EG-Wohnung 85 m² / OG-Wohnung 55 m²', 'Erdgeschosswohnung: 98 m², 3,5 Zimmer\nDachgeschosswohnung: 71 m², 3 Zimmer\nEinliegerwohnung: 42 m², 2 Zimmer', 'Die Erdgeschosswohnung ist frei, die Obergeschosswohnung ist vermietet.',
  'Die Wohnung im Erdgeschoss (92 m²) wurde 2017 renoviert. Die Wohnung im Obergeschoss (84 m²) ist zurzeit vermietet.', 'Wohnung 1: 78 m²\nWohnung 2: 88 m²', 'Whg. 1: 78 m²\nWhg. 2: 88 m²', 'EG-Wohnung: 78 m², vermietet für 460 €\nOG-Wohnung: 78 m², vermietet für 455 €\nDG-Wohnung: 68 m², frei',
  'Erdgeschosswohnung links: 78 m²\nErdgeschosswohnung rechts: 82 m²\nObergeschosswohnung: 88 m²\nDachgeschosswohnung: 70 m²', 'Dachgeschosswohnung 60 m², Erdgeschosswohnung 80 m², Wohnung im 1. OG 80 m²', 'Wohnung im EG: 104 m²\nWohnung im OG: 84 m²',
  'Die Wohnung im Erdgeschoss ist frei.', 'Beide Wohnungen haben einen eigenen Eingang. Die Wohnung oben ist vermietet, die Wohnung unten ist frei.',
]
test('Häuser mit mehreren Wohnungen bleiben Häuser', () => {
  const falsch = [['Zweifamilienhaus', 'f'], ['2-Familienhaus mit Garage', 'f'], ['Einfamilienhaus mit zwei Wohneinheiten', 'f'], ['Dreifamilienhaus', 'm'], ['Mehrfamilienhaus mit 4 Wohneinheiten', 'm'], ['Mehrfamilienhaus / 4 Wohnungen / Kapitalanlage', 'm'], ['Haus mit 3 Wohnungen', 'm']].flatMap(([titel, haus]) => AUFTEILUNG.flatMap((unten) => {
    const a = liesExpose(`${titel} in Bottrop\n46236 Bottrop\nKaufpreis: 379.000 €\nWohnfläche: 201 m²\nBaujahr: 1961\n${unten}`)
    return a.art === 'haus' && a.haus === haus ? [] : [`${titel} | ${unten}: ${a.art} ${a.haus}`]
  }))
  assert.deepEqual(falsch, [])
})
test('Eine Wohnung bleibt eine Wohnung, auch wenn vom Haus die Rede ist', () => {
  const falsch = [
    'Erdgeschosswohnung mit Garten|Das Mehrfamilienhaus wurde 1995 errichtet. Zur Wohnung gehört ein Keller.', '3-Zimmer-Wohnung|Die Wohnung liegt im 1. Obergeschoss eines Zweifamilienhauses. Die Wohnung im Erdgeschoss bewohnt der Eigentümer.',
    'Eigentumswohnung mit Balkon|Mehrfamilienhaus mit 8 Wohneinheiten, Baujahr 1995', 'Dachgeschosswohnung mit Loggia|Das Haus mit 6 Wohnungen steht in einer ruhigen Straße.', 'Vermietete Wohnung als Kapitalanlage|Das 6-Parteienhaus liegt zentral. Hausgeld: 240 €',
    'Helle Wohnung mit Balkon|In dem Zweifamilienhaus gibt es noch eine Dachgeschosswohnung. Etage: 1', 'Maisonettewohnung|Das Dreifamilienhaus hat einen gemeinsamen Garten.',
  ].flatMap((z) => { const [titel, unten] = z.split('|'), a = liesExpose(`${titel}\n46236 Bottrop\nKaufpreis: 189.000 €\nWohnfläche: 74 m²\n${unten}`); return a.art === 'wohnung' ? [] : [`${z}: ${a.art}`] })
  assert.deepEqual(falsch, [])
})

test('Das Nachbarhaus sagt nichts über das Haus selbst', () => {
  for (const satz of ['Das Reihenhaus nebenan wurde kürzlich renoviert.', 'Die Doppelhaushälfte der Nachbarn ist ähnlich geschnitten.', 'Die Eigentumswohnung nebenan ist vermietet.', 'In der Nachbarschaft stehen Reihenhäuser und Mehrfamilienhäuser.']) {
    const a = liesExpose(`Einfamilienhaus in ruhiger Lage\n29221 Celle\nKaufpreis: 345.000 €\nWohnfläche: 141 m²\nBaujahr: 1981\n${satz}`)
    assert.deepEqual([a.art, a.haus], ['haus', 'f'], satz)
  }
})

test('Ein Baugrundstück bleibt eines, auch wenn die Anzeige ein mögliches Haus beschreibt', () => {
  const kopf = 'Baugrundstück, 812 m², voll erschlossen\n98.000 €\n38518 Gifhorn\nGrundstücksfläche\n812 m²\n'
  for (const z of ['Unsere Zeichnungen für ein Haus mit 140 m² Wohnfläche gibt es auf Wunsch dazu.', 'Es liegt eine Baugenehmigung für ein Einfamilienhaus mit 150 m² Wohnfläche vor.', 'Möglich ist ein Haus mit 5 Zimmern und 130 m² Wohnfläche.', 'Laut Bebauungsplan sind zwei Wohnungen mit je 90 m² Wohnfläche erlaubt.', 'Grundstücksart\nBaugrundstück\nDie Nachbarn haben 5 Zimmer.'])
    assert.equal(liesExpose(kopf + z).status, 'grundstueck', z)
  // Hier gehört das Haus zum Angebot
  for (const z of ['Wohnfläche: 140 m²', '5 Zimmer, 140 m² Wohnfläche']) assert.equal(liesExpose(kopf + z).status, 'angebot', z)
})
