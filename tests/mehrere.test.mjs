// Auf einer Seite stehen oft noch andere Angebote. Sie dürfen nichts zu dem einen beisteuern, um das es geht.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { liesExpose, mitReitern } from '../src/lib/expose.ts'

const DATEN = 'Einfamilienhaus mit Garten\n31134 Hildesheim\nKaufpreis: 389.000 €\nWohnfläche: 142 m²\nGrundstück: 655 m²\n'
const TEXT = 'Beschreibung\nDas Haus liegt in einer ruhigen Anliegerstraße. Der Garten ist nach Süden ausgerichtet und eingewachsen. Schulen und Geschäfte sind zu Fuß erreichbar.\n'
/** Titel, Ort, Preis, Fläche und was danach kommt. Nichts davon darf beim eigenen Angebot landen. */
const FREMDE = [
  ['Vermietete Eigentumswohnung im Erbbaurecht', '31137 Hildesheim', '149.000 €', '61 m²', 'Hausgeld: 230 €'],
  ['Doppelhaushälfte, sanierungsbedürftig', '31139 Hildesheim', '219.000 €', '118 m²', 'Baujahr: 1959\nÖlheizung von 1994\nKäuferprovision: 4,76 %'],
  ['Denkmalgeschützte Villa', '31134 Hildesheim', '890.000 €', '310 m²', 'Baujahr: 1904'],
]
const KACHELN = {
  'Titel zuerst': ([t, o, p, f, r]) => [t, o, p, f, r],
  'Preis zuerst': ([t, o, p, f, r]) => [p, t, o, f, r],
  'Fläche vor dem Preis': ([t, o, p, f, r]) => [t, o, `${f} Wohnfläche`, p, r],
  'mit Beschriftung': ([t, o, p, f, r]) => [t, o, `Kaufpreis: ${p}`, `Wohnfläche: ${f}`, r],
  'in einer Zeile': ([t, o, p, f, r]) => [`${t}, ${f}, ${p}`, o, r],
}
const kacheln = (form, n = 3) => FREMDE.slice(0, n).map((k) => KACHELN[form](k).join('\n')).join('\n')
/** Alles, was die Seite daraus anzeigt */
const alles = ({ status, art, haus, preis, flaeche, grundstueck, baujahr, hausgeld, miete, provision, plz, ort, da, hinweise }) => JSON.stringify({ status, art, haus, preis, flaeche, grundstueck, baujahr, hausgeld, miete, provision, plz, ort, da, hinweise: hinweise.map((h) => h.id) })

const UEBERSCHRIFTEN = [
  'Ähnliche Immobilien', 'Weitere Immobilien', 'Weitere Angebote des Anbieters', 'Weitere Objekte dieses Anbieters', 'Das könnte dich auch interessieren', 'Das könnte Sie auch interessieren', 'Andere Anzeigen des Anbieters', 'Weitere Immobilienangebote', 'Weitere Kaufobjekte', 'Weitere interessante Objekte',
  'Weitere Immobilien in Hildesheim', 'Andere Immobilien', 'Andere Objekte in der Nähe', 'Unsere Immobilien', 'Unsere Angebote', 'Unsere Top-Objekte', 'Unsere Empfehlungen', 'Unsere aktuellen Immobilien', 'Neue Immobilien', 'Neu eingetroffen', 'Immobilien in der Nähe', 'Immobilien in der Umgebung', 'Angebote in der Nähe',
  'Ähnliche Häuser in Hildesheim', 'Diese Immobilien könnten Ihnen gefallen', 'Könnte Sie auch interessieren', 'Kunden sahen auch', 'Nutzer haben auch angesehen', 'Interessenten sahen auch', 'Empfehlungen für Sie', 'Top-Immobilien', 'Weitere Häuser zum Kauf', 'Mehr von diesem Anbieter', 'Mehr aus Hildesheim', 'Weitere Neubauprojekte',
  'Entdecken Sie weitere Immobilien', 'Hier finden Sie weitere Immobilien', 'Alle Immobilien ansehen', 'Verwandte Objekte', 'Vorgeschlagene Immobilien', 'Bereits verkaufte Immobilien', 'Referenzobjekte',
]

test('Fremde Angebote unter der Beschreibung ändern nichts', () => {
  const soll = alles(liesExpose(DATEN + TEXT)), falsch = []
  // Auch ohne Überschrift und unter einer, die niemand vorhersagen kann
  for (const u of [...UEBERSCHRIFTEN, 'Vielleicht ist das etwas für Sie', '']) for (const form of Object.keys(KACHELN)) for (const n of [1, 2, 3]) {
    const ist = alles(liesExpose(DATEN + TEXT + (u && u + '\n') + kacheln(form, n)))
    if (ist !== soll) falsch.push(`${u || 'ohne Überschrift'} | ${form} | ${n}: ${ist}`)
  }
  assert.deepEqual(falsch.slice(0, 8), [], `${falsch.length} falsch`)
})
/** Was auf Maklerseiten über dem ersten Angebot steht */
const DARUEBER = [
  'Startseite\nKaufen\nKaltmiete\n0 € - 2.900 €\nKaufpreis\n0 € - 1.900.000 €\nWohnfläche\n0 m² - 400 m²\nZimmer\n1 - 12\nSuchen\nMerkliste (0)\nKontakt', 'Startseite\nImmobilien\nKaufpreis bis 500.000 €\nWohnfläche ab 80 m²\nOrt oder Postleitzahl\nSuche starten\nKontakt\nÜber uns\nLeistungen\nWertermittlung\nKarriere',
  'Umkreis 10 km\nKaufpreis bis 500.000 €\nab 3 Zimmer\nab 80 m²', 'max. Kaufpreis 500.000 €', 'Kaufpreis max. 500.000 €\nWohnfläche min. 80 m²', 'Kaufpreis von 100.000 € bis 500.000 €\nWohnfläche von 80 m² bis 200 m²', 'Kaufpreis: 100.000 € – 500.000 €\nWohnfläche: 80 – 200 m²', 'Haus kaufen in Hildesheim bis 500.000 €',
  'Über 1.200 verkaufte Immobilien\nVerkaufsvolumen 85.000.000 €\n12.000 m² vermittelte Fläche\nStartseite\nLeistungen\nWertermittlung\nKontakt\nKarriere\nBlog\nPresse\nPartner', 'Verkaufsvolumen: 35 Mio. €\nStartseite\nLeistungen',
]
test('Suchformular und Zähler über dem Angebot stören nicht', () => {
  const soll = alles(liesExpose(DATEN + TEXT)), falsch = []
  for (const oben of DARUEBER) for (const u of ['', 'Unsere Immobilien', 'Aktuelle Angebote', 'Alle Immobilien', 'Immobilien in der Umgebung', 'Weitere Objekte']) for (const form of [DATEN, DATEN.replace('Kaufpreis: 389.000 €', '389.000 €\nKaufpreis').replace('Wohnfläche: 142 m²', '142 m²\nWohnfläche')]) {
    const ist = alles(liesExpose(`${oben}\n${u && u + '\n'}${form}${TEXT}`))
    if (ist !== soll) falsch.push(`${oben} | ${u}: ${ist}`)
    // Mit einer Preisspanne darüber sieht eine Übersicht aus wie ein Bauprojekt. Beide Male heißt es: bitte nur eines davon.
    if (u && !['liste', 'projekt'].includes(liesExpose(`${oben}\n${u}\n${kacheln('Titel zuerst')}`).status)) falsch.push(`${oben} | ${u}: keine Liste`)
  }
  assert.deepEqual(falsch.slice(0, 6), [], `${falsch.length} falsch`)
})
test('Preis auf Anfrage: Preis und Hinweise fremder Angebote zählen nicht', () => {
  const eigenes = DATEN.replace('Kaufpreis: 389.000 €', 'Preis auf Anfrage'), soll = alles(liesExpose(eigenes + TEXT)), falsch = []
  assert.equal(liesExpose(eigenes).preis, undefined)
  for (const u of ['Ähnliche Immobilien', 'Unsere Immobilien', 'Vielleicht ist das etwas für Sie', '']) for (const form of Object.keys(KACHELN)) {
    const ist = alles(liesExpose(eigenes + TEXT + (u && u + '\n') + kacheln(form)))
    if (ist !== soll) falsch.push(`${u} | ${form}: ${ist}`)
  }
  assert.deepEqual(falsch, [])
})
test('Ein kurzes eigenes Angebot bleibt eines, wenn die Überschrift „Ähnliche Immobilien“ folgt', () => {
  for (const u of ['Ähnliche Immobilien', 'Das könnte dich auch interessieren']) {
    const a = liesExpose(`Haus in Celle\n329.000 €\n29221 Celle\n132 m²\n${u}\n${kacheln('Titel zuerst')}`)
    assert.deepEqual([a.status, a.preis, a.flaeche, a.hinweise.length], ['angebot', 329_000, 132, 0], u)
  }
})
test('Kacheln ohne Preis oder ohne Fläche zählen auch nicht mit', () => {
  const soll = alles(liesExpose(DATEN + TEXT))
  for (const kachel of ['Vermietete Eigentumswohnung im Erbbaurecht\nDetails ansehen', 'Vermietete Wohnung in Hildesheim\n149.000 €', 'Sanierungsbedürftiges Haus in Sarstedt\n118 m²']) assert.equal(alles(liesExpose(`${DATEN}${TEXT}Weitere Objekte\n${kachel}`)), soll, kachel)
})
test('Eine solche Überschrift über den eigenen Daten schneidet nichts ab', () => {
  for (const u of [...UEBERSCHRIFTEN, 'Weitere Informationen', 'Weitere Angaben', 'Weitere Daten zum Objekt', 'Weitere Merkmale', 'Zuletzt angesehen']) {
    const a = liesExpose(`${DATEN}${TEXT}${u}\nBaujahr: 1984\nProvision: 3,57 %\nNutzfläche: 60 m²\nGesamtkosten: 425.000 €\n`)
    assert.deepEqual([a.status, a.preis, a.flaeche, a.baujahr, a.provision], ['angebot', 389_000, 142, 1984, 3.57], u)
  }
})
test('Eine kurze Übersicht mit zwei bis vier Angeboten ist eine Trefferliste', () => {
  const eigene = ['Einfamilienhaus in Celle', '29221 Celle', '329.000 €', '132 m²', 'Baujahr: 1976']
  for (const oben of ['', 'Unsere Immobilien\n']) for (const form of Object.keys(KACHELN)) for (const n of [1, 2, 3]) {
    assert.equal(liesExpose(oben + KACHELN[form](eigene).join('\n') + '\n' + kacheln(form, n)).status, 'liste', `${oben.trim()} | ${form} | ${n + 1} Angebote`)
  }
})
test('Weitere Beträge und Flächen im eigenen Angebot machen daraus keine Liste', () => {
  for (const satz of [
    'Preis gesenkt, vorher 405.000 €', 'Gesamtkosten: 428.000 €', 'Das Nachbarhaus mit 130 m² wurde 2024 für 410.000 € verkauft.', 'Die Doppelhaushälfte nebenan mit 118 m² kostet 365.000 €.', 'Vergleichbare Häuser kosten 280.000 € bis 340.000 € bei 110 m² bis 135 m².',
    'Haustyp\nEinfamilienhaus (freistehend)\nNutzfläche\n68 m²\nVerkehrswert\n402.000 €', 'Einliegerwohnung: 48 m²\nGarage: 24 m²', 'Wohnung im Erdgeschoss 82 m²\nWohnung im Obergeschoss 60 m²', 'Auf Wunsch mit Nachbargrundstück (400 m²) für 98.000 €', 'Finanzierungsbeispiel\nDarlehen 311.000 €',
  ]) {
    const a = liesExpose(`${DATEN}${satz}\nBaujahr: 1984\nProvision: 3,57 %\n${TEXT}`)
    assert.deepEqual([a.status, a.preis, a.flaeche, a.grundstueck, a.baujahr, a.provision], ['angebot', 389_000, 142, 655, 1984, 3.57], satz)
  }
})
test('Mietanzeigen in vielen Formen', () => {
  for (const t of [
    'Schöne 3 Zimmer Wohnung mit Balkon in Gohlis\n720 €\n04157 Leipzig - Gohlis-Mitte\nWohnfläche\n82 m²\nZimmer\n3\nNebenkosten\n165 €\nWarmmiete\n975 €\nKaution / Genoss.-Anteile\n2.160 €\nBeschreibung\nWir vermieten zum 1. Februar eine helle Wohnung.',
    'Vermiete 2-Zimmer-Wohnung, 55 m², 1. OG, in 38640 Goslar. 420 € kalt, 580 € warm, 2 MM Kaution. Ab 1.2. frei.', 'Wohnung zu vermieten in Goslar\n55 m², 420 € kalt', 'Haus zu vermieten, 38640 Goslar, 120 m², 980 € Kaltmiete', 'Nachmieter gesucht: 2 Zimmer, 55 m², 580 € warm',
    'WG-Zimmer in Göttingen\n18 m², 410 € warm, Kaution 800 €',
  ]) assert.equal(liesExpose(t).status, 'miete', t)
  for (const t of ['Vermietete Wohnung zu verkaufen\n38640 Goslar\nWohnfläche: 55 m²\nKaltmiete: 420 €\nWarmmiete: 580 €\nDie Kaution ist hinterlegt.\nKaufpreis auf Anfrage', 'Einfamilienhaus zu verkaufen, früher zu vermieten\n38640 Goslar\nWohnfläche: 120 m²\nPreis auf Anfrage']) assert.equal(liesExpose(t).status, 'angebot', t)
})
test('Neubauprojekte mit „ab“-Preisen', () => {
  for (const t of [
    'Neubau von 18 Eigentumswohnungen\n29221 Celle\nKaufpreis ab 298.000 €\nWohnfläche ab 54 m²\n2 bis 4 Zimmer', '5 Reihenhäuser im Bau\n29221 Celle\nKaufpreis: ab 419.000 €\nWohnfläche: ca. 128 m² je Haus', 'Neubauprojekt „Allerterrassen“\n29221 Celle\n18 Eigentumswohnungen\nab 298.000 €\n54 - 132 m²',
  ]) assert.equal(liesExpose(t).status, 'projekt', t)
  for (const t of ['Neubauwohnung mit Loggia\n29221 Celle\nKaufpreis: 498.000 €\nWohnfläche: 78 m²\nDie Kaufpreise im Projekt beginnen ab 329.000 €. Es entstehen 12 Wohnungen.', 'Eigentumswohnung im Haus mit 18 Wohnungen\n29221 Celle\nKaufpreis: 198.000 €\nWohnfläche: 78 m²\nFrei ab 01.03.2027']) assert.equal(liesExpose(t).status, 'angebot', t)
})

test('Mehrere volle Beschreibungen untereinander sind eine Übersicht', () => {
  const teil = (titel, preis, flaeche) => `Objekt\n${titel}\nLagebeschreibung\nHildesheim, ruhige Seitenstraße\nWohnfläche\n${flaeche} m²\nZustand der Immobilie\nGepflegt und sofort frei. ${'Die Zimmer sind hell und gut geschnitten. '.repeat(24)}\nKaufpreis\n${preis},- Euro zzgl. 3,57 % MC\nBlick auf die Garage\n`
  const haeuser = [['Solides Wohnhaus!!', '290.000', 295], ['Attraktives Haus.', '340.000', 180], ['Reiheneckhaus mit Keller', '95.000', 100], ['Dreifamilienhaus', '182.000', 255]]
  assert.equal(liesExpose('Aktuelle Angebote\n' + haeuser.map((h) => teil(...h)).join('')).status, 'liste')
  // Ein Angebot mit zwei Preisen bleibt eins
  assert.equal(liesExpose(DATEN + TEXT + 'Kaufpreis Garage: 20.000 €\nKaufpreis mit Garage: 409.000 €').status, 'angebot')
})
test('Eingeklappte Reiter zählen, wenn dort derselbe Preis steht', () => {
  const sichtbar = liesExpose('Bungalow mit Weitblick\n31134 Hildesheim\n389.000 €\n1967\n142 m²\nDetails\nPreise')
  const reiter = (preis) => liesExpose(`Wohnfläche:\n141,5 m²\nGrundstücksfläche:\n655 m²\nBaujahr:\n1967\nKaufpreis:\n${preis} €\nKäuferprovision:\n2,38 % inkl. MwSt.\nHausgeld:\n229 €`)
  const mit = mitReitern(sichtbar, reiter('389.000'))
  assert.deepEqual([mit.preis, mit.flaeche, mit.grundstueck, mit.baujahr, mit.provision, mit.hausgeld], [389000, 142, 655, 1967, 2.38, 229])
  // Anderer Preis: Das ist ein anderes Angebot
  assert.deepEqual(mitReitern(sichtbar, reiter('219.000')), sichtbar)
  assert.deepEqual(mitReitern(sichtbar, liesExpose('Provisionsfrei\nBaujahr: 1950')), sichtbar)
  // Was sichtbar dasteht, gilt
  assert.equal(mitReitern({ ...sichtbar, baujahr: 1975, provision: 0 }, reiter('389.000')).baujahr, 1975)
  assert.equal(mitReitern({ ...sichtbar, baujahr: 1975, provision: 0 }, reiter('389.000')).provision, 0)
})

test('Ein fremdes Angebot mit genau demselben Preis', () => {
  const eigen = 'Helle Eigentumswohnung im 2. OG\n50667 Köln\nWohnfläche: 107 m²\nKaufpreis: 302.000 €\nDie Wohnung ist gepflegt und frei.\n'
  const a = liesExpose(eigen + 'Weitere Angebote\nGepflegte Doppelhaushälfte in ruhiger Lage\n24937 Flensburg\n302.000 €\n90 m²\nBaujahr: 1931')
  assert.deepEqual([a.art, a.flaeche, a.plz, a.baujahr], ['wohnung', 107, '50667', undefined])
  // Das eigene Angebot noch einmal, darunter weitere Angaben
  const b = liesExpose(eigen + 'Alle Immobilien\nHelle Eigentumswohnung im 2. OG\n302.000 €\n107 m²\nBaujahr: 1974\nHausgeld: 310 €')
  assert.deepEqual([b.baujahr, b.hausgeld], [1974, 310])
})
