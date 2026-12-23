import { test } from 'node:test'
import assert from 'node:assert/strict'
import { liesExpose } from '../src/lib/expose.ts'
import * as B from './beispiele.mjs'

/** Prüft nur die genannten Felder */
const passt = (text, soll) => {
  const ist = liesExpose(text)
  for (const [k, v] of Object.entries(soll)) assert.deepEqual(ist[k], v, `${k}: ${JSON.stringify(ist[k])} statt ${JSON.stringify(v)} bei „${text.slice(0, 90)}“`)
  return ist
}
const themen = (a) => a.hinweise.map((h) => h.id)
const haus = (zeilen) => `Einfamilienhaus zu verkaufen\n${zeilen}\nKaufpreis: 300.000 €\nWohnfläche: 120 m²`

// ---------- Ort

test('Beschriftete Postleitzahl schlägt die Anschrift des Büros im Fuß', () => {
  const a = passt(B.BUERO_IM_FUSS, { status: 'angebot', art: 'haus', haus: 'd', preis: 398000, flaeche: 151, grundstueck: 284, plz: '35510', ort: 'Butzbach', land: 'Hessen' })
  assert.ok(!a.da.includes('adresse'), 'Die Straße gehört zum Büro')
})
test('Postleitzahl aus einer Tabelle schlägt den Kasten des Maklers', () => {
  const a = passt(B.BUERO_IM_KASTEN, { preis: 1350000, flaeche: 137, plz: '84307', ort: undefined, land: 'Bayern', kreise: ['Rottal-Inn'] })
  assert.ok(!a.da.includes('adresse'))
})
test('Steht nur die Anschrift des Maklers da, bleibt der Ort offen', () => {
  for (const buero of ['Muster Immobilien GmbH\nBeispielweg 3\n84347 Pfarrkirchen\nTelefon 030 23125 100', 'Kontakt\nBeispielweg 5, 84347 Pfarrkirchen\ninfo@beispiel.invalid', 'Firma\nMuster Immobilien\nAdresse\nBeispielweg 3\n84347 Pfarrkirchen\nE-Mail\ninfo@beispiel.invalid', 'BÜRO PFARRKIRCHEN\nBeispielweg 3\n84347 Pfarrkirchen\n+49 30 23125 100']) {
    const a = passt(haus('Ruhige Lage') + '\n' + buero, { plz: undefined, ort: undefined, land: undefined })
    assert.ok(!a.da.includes('adresse'))
  }
})
test('Ein Firmenname über der Straße macht daraus die Anschrift des Büros', () => {
  const plz = (davor) => liesExpose(haus('Ruhige Lage') + `\n${davor}Georgstraße 12\n30159 Hannover`).plz
  for (const firma of ['Schmidt Immobilien e.K.', 'Immobilien Schmidt', 'IMMOBILIEN SCHMIDT', 'Bavaria Wertimmobilien', 'Immobilienbüro Schmidt', 'Maklerbüro Schmidt', 'Schmidt & Partner GbR', 'Ihr Partner für die Finanzierung: Sparkasse Musterstadt', 'Volksbank Hannover eG', 'VR-Bank Nord', 'Deutsche Bank AG', 'Bausparkasse Schmidt', 'Hausverwaltung Schmidt', 'RE/MAX Wohnen', 'Notarin Dr. Schmidt', 'Schmidt Real Estate', 'Amtsgericht Hannover']) assert.equal(plz(firma + '\n'), undefined, firma)
  assert.equal(plz('Schmidt Immobilien, '), undefined, 'alles in einer Zeile')
  assert.equal(plz('Schmidt Immobilien '), undefined, 'alles in einer Zeile ohne Komma')
  assert.equal(liesExpose(haus('Ruhige Lage') + '\nGeorgstraße 12\n30159 Hannover\nwww.beispiel.invalid').plz, undefined, 'Internetadresse darunter')
  for (const zeile of ['Immobilie', 'Immobilien', 'Immobilien in Hannover', 'Unsere Immobilien', 'Immobilientyp: Einfamilienhaus', 'Start » Immobilien » Einfamilienhaus', 'Sparkasse und Bäcker sind gleich um die Ecke', 'Von Privat, kein Makler', 'Keine Makleranfragen', 'Stellplatz im UG', 'Wohnung im EG', 'Sitzbank im Garten', 'Haus Schmidt']) assert.equal(plz(zeile + '\n'), '30159', zeile)
  // Das Objekt steht dann in der Überschrift, in einem Feld oder unter dem Briefkopf
  const werte = '\nKaufpreis: 449.000 €\nWohnfläche: 140 m²'
  passt('Immobilien Schmidt\nGeorgstraße 12\n30159 Hannover\nExposé\nEinfamilienhaus mit Garten\n31303 Burgdorf' + werte, { plz: '31303', ort: 'Burgdorf' })
  passt('Einfamilienhaus in Burgdorf' + werte + '\nSchmidt Immobilien e.K.\nGeorgstraße 12\n30159 Hannover', { plz: undefined, ort: undefined, vielleicht: ['Burgdorf'] })
  passt('Einfamilienhaus\nOrt: Burgdorf' + werte + '\nSparkasse Musterstadt\nRaschplatz 4\n30161 Hannover', { plz: undefined, ort: 'Burgdorf' })
})
test('Eine Anschrift ohne Beschriftung kann die des Büros sein: Der Ort aus Überschrift oder Feld geht mit', () => {
  const lies = (kopf, fuss) => liesExpose(`${kopf}\nKaufpreis: 449.000 €\nWohnfläche: 140 m²\n${fuss}`)
  assert.deepEqual(lies('Einfamilienhaus in Burgdorf', 'Max Muster\nGeorgstraße 12\n30159 Hannover').vielleicht, ['Burgdorf'])
  assert.deepEqual(lies('Einfamilienhaus\nOrt: Burgdorf', 'Max Muster\nGeorgstraße 12\n30159 Hannover').vielleicht, ['Burgdorf'])
  assert.deepEqual(lies('Einfamilienhaus in Burgdorf', 'Objektadresse:\nGeorgstraße 12\n30159 Hannover').vielleicht, [], 'beschriftet')
  assert.deepEqual(lies('Einfamilienhaus in Burgdorf\n30159 Hannover', 'Max Muster').vielleicht, [], 'ohne Straße')
})
test('Öffnungszeiten stehen unter der Anschrift des Büros', () => {
  for (const zeiten of ['Mo – Fr, 09:00 – 19:00 Uhr', 'Montag bis Freitag 9 bis 18 Uhr', 'Mo.-Do. 8.00-17.00 Uhr', 'Öffnungszeiten: nach Vereinbarung']) {
    const a = passt(haus('Ruhige Lage') + `\nBeispielweg 71 · 48151 Münster\n${zeiten}\nLEISTUNGEN`, { plz: undefined, ort: undefined })
    assert.ok(!a.da.includes('adresse'), zeiten)
  }
  passt(haus('Beispielweg 7\n38518 Gifhorn\nBesichtigung: Mo – Fr, 09:00 – 19:00 Uhr'), { plz: '38518', ort: 'Gifhorn' })
})
test('„Ort, Bundesland“ oben im Angebot schlägt eine Anschrift weit unten', () => {
  const seite = (ort, lang) => `Einfamilienhaus mit Garten\n${ort}, Nordrhein-Westfalen\nKaufpreis: 300.000 €\nWohnfläche: 120 m²\n${'Die Zimmer sind hell und gut geschnitten. '.repeat(lang)}\nBeispielweg 71 · 48151 Münster\nBaufinanzierung`
  const a = passt(seite('Ratingen', 60), { plz: undefined, ort: 'Ratingen', land: 'Nordrhein-Westfalen' })
  assert.ok(!a.da.includes('adresse'))
  // Dicht darunter kann es auch die Anschrift des Hauses sein: Beide stehen zur Wahl
  passt(seite('Ratingen', 2), { plz: '48151', ort: 'Münster', vielleicht: ['Ratingen'] })
  // Derselbe Ort: Dann hilft die Postleitzahl
  passt(seite('Münster', 60), { plz: '48151', ort: 'Münster' })
})
test('Büro und Objekt im selben Ort', () => {
  passt('38518 Gifhorn, Einfamilienhaus zum Kauf\nKaufpreis: 300.000 €\nWohnfläche: 120 m²\nMuster GmbH\nBeispielweg 1\n38518 Gifhorn\nTel. 030 23125 100', { plz: '38518', ort: 'Gifhorn' })
})
test('Kontakt im Menü über dem Angebot stört nicht', () => {
  passt('030 23125 100\ninfo@beispiel.invalid\nRatgeber\nÜber uns\nKontakt aufnehmen\nSuchprofil erstellen\n84307,\nEggenfelden\n' + haus('Haus'), { plz: '84307', ort: 'Eggenfelden' })
})
test('Ortsname endet, wo der Satz weitergeht', () => {
  for (const [t, ort] of [
    ['Ein Haus in 84307 Eggenfelden mit einer Grundstücksgröße von ca. 878 m².', 'Eggenfelden'],
    ['38518 Gifhorn Kaufpreis auf der nächsten Seite', 'Gifhorn'],
    ['Haus in 38518 Gifhorn im Landkreis Gifhorn', 'Gifhorn'],
    ['Haus in 38518 Gifhorn in ruhiger Lage', 'Gifhorn'],
    ['60311 Frankfurt am Main', 'Frankfurt am Main'], ['67434 Neustadt an der Weinstraße', 'Neustadt an der Weinstraße'],
    ['92637 Weiden i.d.OPf.', 'Weiden i.d.OPf'], ['61352 Bad Homburg v. d. Höhe', 'Bad Homburg v. d. Höhe'], ['26180 Rastede OT Loy', 'Rastede OT Loy'],
    ['D-38518 Gifhorn', 'Gifhorn'], ['38518 GIFHORN', 'Gifhorn'], ['PLZ/Ort: 38518 Gifhorn', 'Gifhorn'],
  ]) passt(haus(t), { ort })
})
test('Postleitzahl ohne Ortsnamen, Nummern sind keine Postleitzahl', () => {
  passt('Einfamilienhaus Zum Kauf\nTeilen\n24937\n•\n5 Zimmer\n•\n163 m² Wohnfläche\nKaufpreis\n598.000 €\nHäuser in\nBremen', { plz: '24937', ort: undefined, land: 'Schleswig-Holstein' })
  passt(haus('Objekt-Nr.\n24937'), { plz: undefined })
  passt(haus('Über 50000 Besucher im Monat'), { plz: undefined })
})
test('Objektnummern und Telefonnummern sind keine Postleitzahl', () => {
  for (const t of ['Objekt-Nr.: 24937 Kaufpreis auf Anfrage', 'Objekt-Nr. 24937 Gepflegtes Haus', 'ID: 24937 Haus mit Garten', 'Telefon 08721 12345 Herr Müller', 'Tel. 08721/12345 Frau Beispiel', 'Rufen Sie an: 030 231 25100 Frau Beispiel', '+49 8721 12345 Herr Müller']) {
    passt(haus(t), { plz: undefined, ort: undefined })
    passt(haus(t + '\n84307 Eggenfelden'), { plz: '84307', ort: 'Eggenfelden' })
  }
  for (const t of ['Beispielweg 12 84307 Eggenfelden', 'Objekt: 84307 Eggenfelden', 'Lage des Objekts 84307 Eggenfelden']) passt(haus(t), { plz: '84307', ort: 'Eggenfelden' })
  // Diese Orte heißen wirklich so
  for (const [plz, ort] of [['87600', 'Kaufbeuren'], ['34260', 'Kaufungen'], ['54664', 'Preist'], ['27419', 'Wohnste'], ['32791', 'Lage']]) passt(haus(`${plz} ${ort}`), { plz, ort })
})
test('Ort und Bundesland ohne Postleitzahl', () => {
  passt(haus('GIFHORN, NIEDERSACHSEN'), { plz: undefined, ort: 'Gifhorn', land: 'Niedersachsen' })
  passt(haus('Stadt: Gifhorn\nBundesland: Niedersachsen'), { ort: 'Gifhorn', land: 'Niedersachsen' })
  passt(haus('Bundesland\nBaden-Württemberg\nBayern\nBerlin'), { land: undefined })
})
test('Das Bundesland muss zur Postleitzahl passen', () => {
  passt(haus('69469 Weinheim\nWir vermitteln auch Ferienhäuser in Bayern.'), { plz: '69469', land: undefined })
})
test('Ort aus dem Titel nur als Vermutung', () => {
  const a = passt('Einfamilienhaus in Gifhorn mit Garten\nKaufpreis: 300.000 €\nWohnfläche: 120 m²', { ort: undefined })
  assert.deepEqual(a.vielleicht, ['Gifhorn'])
  assert.deepEqual(liesExpose(haus('38518 Gifhorn')).vielleicht, [], 'steht der Ort fest, braucht es keine Vermutung')
})
test('Die Straße neben der Postleitzahl ist die Adresse', () => {
  assert.ok(liesExpose(haus('Beispielweg 12, 38518 Gifhorn')).da.includes('adresse'))
  assert.ok(liesExpose(haus('Adresse\nBeispielweg 12\n38518 Gifhorn')).da.includes('adresse'))
  assert.ok(!liesExpose(haus('Adresse\nBeispielweg 00\n38518 Gifhorn')).da.includes('adresse'), 'Hausnummer 00 ist ein Platzhalter')
})

// ---------- Art der Seite

test('Übersichtsseiten von Maklern sind Trefferlisten', () => {
  passt(B.UEBERSICHT_MIT_WORTEN, { status: 'liste' })
  passt(B.UEBERSICHT_MIT_KACHELN, { status: 'liste' })
})
test('Andere Angebote unter der Beschreibung machen daraus keine Trefferliste', () => {
  passt(B.ANDERE_DARUNTER, { status: 'angebot', preis: 312000, flaeche: 128, baujahr: 1972, ort: 'Gifhorn' })
})
test('Finanzierungsbeispiel und Raumgrößen machen daraus keine Trefferliste', () => {
  passt(haus('38518 Gifhorn') + '\nGrundstück 700 m²\nWohnzimmer 34 m²\nKüche 14 m²\nBad 9 m²\nGarten 400 m²\nGesamtkosten 330.000 €\nEigenkapital 60.000 €\nDarlehen 270.000 €\nGrunderwerbsteuer 15.000 €\nRestschuld 198.000 €\nRate 1.400 €', { status: 'angebot', preis: 300000 })
})
test('Bauprojekt mit mehreren Wohnungen', () => {
  passt(B.PROJEKT, { status: 'projekt' })
  passt(haus('Vergleichbare Häuser kosten 280.000 € bis 340.000 € bei 110 m² bis 140 m²'), { status: 'angebot', preis: 300000 })
})
test('Verkaufte Objekte', () => {
  passt(B.VERKAUFT, { status: 'verkauft', preis: undefined })
  for (const t of ['Verkauft: Haus mit Garten', 'Reserviert • Haus mit Garten', 'RESERVIERT', 'Das Haus ist bereits verkauft.', 'Status: reserviert']) {
    const a = passt(`${t}\n${haus('38518 Gifhorn')}`, { status: 'angebot', preis: 300000 })
    assert.equal(themen(a)[0], 'verkauft', t)
  }
  // Das Schild gehört zu einem anderen Angebot weiter unten
  passt(`${haus('38518 Gifhorn')}\n${'Die Räume sind hell geschnitten und der Garten ist eingewachsen.\n'.repeat(14)}RESERVIERT\nVilla am See\n890.000 €`, { hinweise: [] })
  for (const t of ['Das Haus wird leer verkauft.', 'Verkauft wird ein Haus mit Garten.', 'Über 1.200 verkaufte Immobilien', 'Kaufen\nVerkauft\nKontakt']) assert.deepEqual(themen(liesExpose(`${t}\n${haus('38518 Gifhorn')}`)), [], t)
})
test('Überschriften im Menü schneiden das Angebot nicht ab', () => {
  passt(`Startseite\n${'Leistungen unseres Büros im Überblick\n'.repeat(6)}Aktuelle Angebote\n${haus('38518 Gifhorn')}\nAktuell bei uns im Verkauf\nHaus mit Erbbaurecht\n200.000 €\n99 m²`, { status: 'angebot', preis: 300000, hinweise: [] })
})

// ---------- Einzelne Angaben

test('Provision ohne Mehrwertsteuer wird umgerechnet', () => {
  for (const [t, provision] of [
    ['Käuferprovision: 3 % vom Kaufpreis zzgl. der gesetzlichen MwSt. (=3,57%)', 3.57], ['Provision 2,5 % zzgl. MwSt.', 2.975], ['Courtage: 3,00% zuzüglich gesetzlicher Mehrwertsteuer', 3.57],
    ['Provision 3 % + 19 % MwSt.', 3.57], ['Provision 3,57 % inkl. MwSt.', 3.57], ['Käuferprovision 2,38 % (inkl. USt.)', 2.38],
  ]) passt(haus(t), { provision })
})
test('Nur der Anteil des Käufers zählt als Provision', () => {
  for (const [t, provision] of [
    ['Provisionsfrei für Käufer! Es fallen nur Grunderwerbsteuer (5 %) und Notarkosten (ca. 2 %) an.', 0], ['Keine Käuferprovision. Bei 20 % Eigenkapital und 3,8 % Zins zahlen Sie wenig.', 0],
    ['Die Gesamtprovision beträgt 7,14 % inkl. MwSt., Käufer und Verkäufer zahlen je 3,57 %.', 3.57], ['Gesamtprovision 6 %, je zur Hälfte von Käufer und Verkäufer', undefined], ['Käufer und Verkäufer zahlen jeweils 2,975 % Provision.', 2.975],
    ['Für Verkäufer provisionsfrei. Käuferprovision 4,76 % inkl. MwSt.', 4.76], ['Provision: 3,57 % vom Kaufpreis, Grunderwerbsteuer 5 %', 3.57], ['Verkäuferprovision 2 %, Käuferprovision 3,57 %', 3.57],
    ['Keine Käuferprovision. 3,8 % Zins', 0], ['2,38 % Käuferprovision', 2.38], ['Innenprovision 3 %', undefined], ['Vermittlungsprovision: 3,57 %', 3.57], ['Für Verkäufer provisionsfrei', undefined],
  ]) passt(haus(t), { provision })
})
test('Provision als fester Betrag', () => {
  const satz = (s) => liesExpose(haus(s)).provision
  for (const [s, soll] of [
    ['Käuferprovision: 3.000 € inkl. MwSt.', 1], ['Die Vermittlungsprovision 4.500,-€ inkl. gesetzlicher MwSt jeweils für Käufer und Verkäufer', 1.5], ['Provision für den Käufer in Höhe von 6.000 EUR', 2],
    ['Courtage\n9.000,00 €', 3], ['Maklerprovision pauschal 3.000 € zzgl. MwSt.', 1.19], ['Käuferprovision 3,57 % (10.710 €)', 3.57],
    ['Verkäuferprovision: 3.000 €', undefined], ['Gesamtprovision: 9.000 €', undefined], ['Provision\nGarage 15.000 €', undefined], ['Provision: auf Anfrage\nHausanschlüsse 12.000 €', undefined], ['Provision 90.000 €', undefined],
  ]) assert.equal(satz(s), soll, s)
})
test('Mindestprovision, Honorar und kleine Preise', () => {
  const satz = (s, preis = '45.000') => liesExpose(`Eigentumswohnung zu verkaufen\nKaufpreis: ${preis} €\nWohnfläche: 53 m²\n${s}`).provision
  for (const [s, soll] of [
    ['Provision\n3,57 % v. KP, min. 3570,00€', 7.9333], ['Käuferprovision 3,57 % inkl. MwSt., mindestens jedoch 2.250 € inkl. MwSt.', 5], ['Provision 3 % zzgl. MwSt., mind. 3.000 € zzgl. MwSt.', 7.9333],
    ['Honorar\n3.000 € zzgl. MwSt.', 7.9333], ['Maklerhonorar: 3,57 % inkl. MwSt.', 3.57], ['Vermittlungsgebühr 2.250 €', 5], ['Käuferprovision: 5.400 €', 12], ['Architektenhonorar 3.000 €', undefined], ['Honorarberatung ab 900 €', undefined],
  ]) assert.equal(satz(s), soll, s)
  // Bei hohen Preisen gilt der Prozentsatz
  assert.equal(satz('Provision 3,57 %, mindestens 3.570 €', '300.000'), 3.57)
})
test('Straße mitten im Satz', () => {
  const da = (s) => liesExpose(haus('38518 Gifhorn') + '\n' + s).da.includes('adresse')
  for (const s of ['Die Immobilie befindet sich am Lerchenborn 12c in Gifhorn-Süd in einem ruhigen Wohnumfeld.', 'Das Haus liegt in der Hohlen Gasse 7 in Gifhorn.']) assert.ok(da(s), s)
  for (const s of ['Die Wohnung befindet sich im Haus 5 in der Mitte.', 'Die Wohnung befindet sich im Aufgang 3 in Gifhorn.', 'Die Schule befindet sich am Lerchenborn 12 in Gifhorn.', 'Das Haus liegt in der Nähe der Gasse in Gifhorn.']) assert.ok(!da(s), s)
})
test('Der Kaufpreis schlägt den Sofortkaufpreis', () => {
  passt('Doppelhaushälfte\nKaufpreis\n290.000 €\nWohnfläche\n120 m²\nOptional geht es mit einem Sofortkaufpreis von 325.000 €.\n+ Sofortkaufpreis 325.000 €', { preis: 290000 })
  passt('Haus\nSofortkaufpreis: 325.000 €\nWohnfläche 120 m²', { preis: 325000 })
})
test('Häuser mit mehreren Wohnungen', () => {
  for (const t of ['4-FH mit Garten', 'Dreifamilienhaus', 'Vierfamilienhaus in Stadtnähe', '6-Parteien-Haus', 'Wohn- und Geschäftshaus', 'Haus mit vier Wohneinheiten']) passt(`${t}\nKaufpreis: 690.000 €\nWohnfläche: 310 m²`, { art: 'haus', haus: 'm' })
  passt('Helle Wohnung in einem 6-Parteienhaus\nKaufpreis: 190.000 €\nWohnfläche: 70 m²', { art: 'wohnung' })
})
test('Vermietet nur, wenn es heute gilt', () => {
  const t = (s) => themen(liesExpose(haus(s)))
  for (const s of ['Die Einliegerwohnung ist vermietet.', 'Vermietetes Haus', 'voll vermietet', 'Die Wohnung ist seit 2018 vermietet und bringt 600 €.']) assert.deepEqual(t(s), ['vermietet'], s)
  for (const s of ['Eine Hälfte bewohnen Sie, die andere wird vermietet.', 'als Anlage, bei der die andere Hälfte vermietet wird', 'Kann das Untergeschoss auch vermietet genutzt werden?', 'Das Haus war zuletzt vermietet und ist jetzt frei.', 'Die Räume können vermietet oder selbst genutzt werden.']) assert.deepEqual(t(s), [], s)
})
test('Ölheizung in allen Schreibweisen', () => {
  for (const s of ['Wesentlicher Energieträger\nÖl', 'Energieträger: Heizöl', 'Primärenergieträger: Öl', 'Wesentlicher Energieträger der Heizung ist Öl.', 'Befeuerung\nÖl', 'Heizungsart: Öl', 'Öl-Zentralheizung']) assert.deepEqual(themen(liesExpose(haus(s))), ['oel'], s)
  for (const s of ['Wesentlicher Energieträger\nGas', 'Energieträger: Ökostrom', 'Energieträger\nFernwärme\nÖlgemälde im Flur']) assert.deepEqual(themen(liesExpose(haus(s))), [], s)
})
test('Namen und Fragen sind keine Warnzeichen', () => {
  const t = (s) => themen(liesExpose(haus(s)))
  assert.deepEqual(t('Ihr Ansprechpartner: Herr Tschimmel'), [])
  assert.deepEqual(t('Gibt es Schimmel oder feuchte Wände im Haus?'), [])
  assert.deepEqual(t('Im Bad gibt es Schimmel.'), ['feuchte'])
})
test('Bauprojekt mit Preisen von bis oder ab', () => {
  for (const t of ['Kaufpreise von 315.000 € bis 690.000 €\nWohnflächen von 58 m² bis 121 m²', 'Kaufpreis ab 315.000 €\n58 bis 121 m²', 'Kaufpreis: 315.000 – 690.000 €\nWohnfläche: ca. 58 - 121 m²']) passt(`Neubauwohnungen am Park\n38518 Gifhorn\n${t}\n2 bis 4 Zimmer`, { status: 'projekt' })
  passt('Eigentumswohnung\n38518 Gifhorn\nKaufpreis ab 315.000 €\nWohnfläche: 84 m²\nZimmer 3', { status: 'angebot', preis: 315000 })
})

test('Ortsnamen, die wie etwas anderes aussehen', () => {
  const inUeberschrift = (n) => liesExpose(`Einfamilienhaus zum Kauf in ${n}\nKaufpreis: 300.000 €\nWohnfläche: 120 m²`).vielleicht[0]
  const neben = (n) => liesExpose(`Einfamilienhaus zum Kauf\n38518 ${n}\nKaufpreis: 300.000 €\nWohnfläche: 120 m²`).ort
  for (const n of ['Karlsruhe', 'Braunlage', 'Lage', 'Forst an der Weinstraße', 'Hann. Münden', 'Amt Neuhaus', 'Alt Tellin', 'Neunburg vorm Wald', 'Karlsruhe-Durlach']) {
    assert.equal(inUeberschrift(n), n)
    assert.equal(neben(n), n)
  }
  assert.equal(neben('Bad Frankenhausen/Kyffhäuser'), 'Bad Frankenhausen/Kyffhäuser')
  assert.equal(neben('Velpke. Das Haus liegt ruhig'), 'Velpke')
  assert.equal(neben('Niedersachsen - Hann. Münden'), 'Hann. Münden')
  // „Köln-Nähe“ ist nicht Köln
  for (const n of ['Köln-Nähe', 'Wiesen-Lage', 'Berg-Blick']) assert.equal(inUeberschrift(n), undefined, n)
})

test('Andere Städte in Menü und Seitentitel machen eine klare Anschrift nicht fraglich', () => {
  const oben = ['Startseite\nImmobilien in Braunschweig\nHäuser in Salzgitter\nWohnungen in Peine\nKontakt', 'Start > Haus kaufen in Niedersachsen > Haus kaufen in Braunschweig > Exposé', 'Ihr Makler für Immobilien in Braunschweig und Umgebung', 'Immobilien in Hannover | Beispiel Immobilien',
    'Haus kaufen in Braunschweig', 'Wohnung mieten in Peine', 'Immobilie in Braunschweig verkaufen', 'Ihre Wohnung in Peine verkaufen', 'Alle Objekte in Hannover', 'Wir verkaufen Ihr Haus in Braunschweig']
  const falsch = oben.flatMap((o) => ['Birkenweg 9\n38300 Wolfenbüttel', 'Birkenweg 9, 38300 Wolfenbüttel', 'Lange Straße 9, 38300 Wolfenbüttel'].map((adresse) => {
    const a = liesExpose(`${o}\nEinfamilienhaus mit Kamin und Sauna\n${adresse}\nKaufpreis: 465.000 €\nWohnfläche: 156 m²\nGrundstück: 688 m²\nBaujahr: 1989`)
    return a.plz === '38300' && a.ort === 'Wolfenbüttel' && !a.vielleicht.length ? '' : `${o} | ${adresse}: ${a.ort} / ${a.vielleicht}`
  })).filter(Boolean)
  assert.deepEqual(falsch, [])
})
test('Inhaber und Geschäftsführer stehen im Impressum', () => {
  for (const zeile of ['Inhaber: K. Berger', 'Inhaberin: K. Berger', 'Geschäftsführer: K. Berger', 'Geschäftsführerin K. Berger', 'Inh. K. Berger']) {
    passt(`Doppelhaushälfte in Hameln\nKaufpreis: 289.000 €\nWohnfläche: 118 m²\n\nWeserland Wohnen\n${zeile}\nFriedrich-Ebert-Straße 14\n32423 Minden`, { plz: undefined, ort: undefined, vielleicht: ['Hameln'] })
  }
})

test('Tabelle ohne Doppelpunkt: Der Ort steht neben seiner Beschriftung', () => {
  const tabelle = (t) => liesExpose(`3-Zimmer-Wohnung mit Loggia\nObjektnummer${t}2456\nPLZ${t}38518\nOrt${t}Gifhorn\nObjektart${t}Wohnung\nKaufpreis${t}298.000 €\nWohnfläche${t}84 m²\nMuster Immobilien\nUferweg 3\n29221 Celle`)
  for (const t of ['\t', ' ', ': ', '\n']) { const a = tabelle(t); assert.deepEqual([a.plz, a.ort], ['38518', 'Gifhorn'], JSON.stringify(t)) }
  // „Ort der Ruhe“ ist kein Ortsname
  assert.equal(liesExpose('Einfamilienhaus zu verkaufen\nEin Ort der Ruhe\nOrt Der Begegnung\nKaufpreis: 298.000 €\nWohnfläche: 140 m²').ort, undefined)
})
test('Private Anzeige ohne Postleitzahl: Straße im Satz, Ort danach oder ganz vorn', () => {
  const a = liesExpose('Wir suchen eine nette Familie für unser Reihenmittelhaus im Dahlienweg 17 in Gifhorn-Kästorf\n124 qm Wohnfläche\nPreisvorstellung 329.000 €')
  assert.deepEqual([a.vielleicht, a.da.includes('adresse')], [['Gifhorn-Kästorf'], true])
  const vorn = (t) => liesExpose(t + ' 3-Zi.-ETW, 81 m², Bj. 1995, 239.000 €, von privat.').vielleicht
  assert.deepEqual(['Celle, ruhige Lage:', 'Celle:', 'Bad Bevensen, zentral,', 'Celle -'].map((t) => vorn(t)), [['Celle'], ['Celle'], ['Bad Bevensen'], ['Celle']])
  assert.deepEqual(['Verkaufe', 'Schöne', 'Tolle Lage:'].map((t) => vorn(t)), [[], [], []])
})

test('Die Postleitzahl steht hinter dem Ort', () => {
  const lage = (t) => { const a = liesExpose(t); return [a.plz, a.ort] }
  for (const t of ['ETW Gifhorn, 38518, 2 Zi, 49 m², 78.500 €', '2-Zimmer-Wohnung Gifhorn 38518, 49 m², 78.500 €', '2-Zimmer-Wohnung in Gifhorn (38518), 49 m², 78.500 €', 'Verkaufe Haus in Gifhorn, 38518. 140 m², 349.000 €', 'Haus zu verkaufen, Gifhorn / 38518, 140 m², 349.000 €', 'Haus zu verkaufen\nGifhorn (PLZ 38518)\n140 m²\n349.000 €', 'Haus zu verkaufen\nGifhorn - 38518\n140 m²\n349.000 €']) assert.deepEqual(lage(t), ['38518', 'Gifhorn'], t)
  assert.deepEqual(lage('Haus in Bad Harzburg, 38667, 140 m², 349.000 €'), ['38667', 'Bad Harzburg'])
  for (const t of ['Haus in Celle, Objektnummer 38518, 140 m², 349.000 €', 'Haus in Celle, Objekt 38518, 140 m², 349.000 €', 'Haus 38518, 140 m², 349.000 €', 'Beispiel Immobilien 38518\nHaus, 140 m², 349.000 €', 'Angebot 38518, Haus, 140 m², 349.000 €', 'Schönes Haus Expose 38518, 140 m², 349.000 €', 'Haus in Celle, Preis 38518, 140 m²']) assert.equal(liesExpose(t).plz, undefined, t)
})
