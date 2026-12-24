import { after, test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'
import * as B from './beispiele.mjs'

const vite = await createServer({ configFile: false, server: { middlewareMode: true, ws: false }, appType: 'custom', optimizeDeps: { noDiscovery: true }, logLevel: 'error' })
after(() => vite.close())
const m = await vite.ssrLoadModule('/src/lib/vergleich.ts')
const { eckdaten, pruefeText } = await vite.ssrLoadModule('/src/lib/check.ts')
const { default: PreisImVergleich } = await vite.ssrLoadModule('/src/components/check/PreisImVergleich.tsx')
const { default: CheckErgebnis } = await vite.ssrLoadModule('/src/components/check/CheckErgebnis.tsx')

const alsText = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ')
/** Das ganze Ergebnis zu einem Angebot als Text */
const ergebnis = async (text) => {
  const b = await pruefeText(text), a = b.angebot
  return alsText(renderToStaticMarkup(createElement(CheckErgebnis, { e: eckdaten(b), da: a.da, ausText: true, warnzeichen: a.hinweise, floskeln: a.floskeln, stellen: b.stellen, ortsname: a.ort, provisionAngenommen: a.provision === undefined, onLand() {} })))
}

/** Die Karte „Der Preis im Vergleich“ als Text */
const karte = (ort, e, warnungen = []) => {
  const gewaehlt = ort ? m.sucheStelle(ort)[0] : null
  const html = renderToStaticMarkup(createElement(PreisImVergleich, { e, stand: { m, gewaehlt, waehle() {}, v: gewaehlt && m.vergleiche(gewaehlt, e) }, stellen: gewaehlt ? [gewaehlt] : [], warnungen, seite: '' }))
  return alsText(html)
}
const HAUS = { art: 'haus', haus: 'f', preis: 300_000, flaeche: 120 }, WOHNUNG = { art: 'wohnung', preis: 300_000, flaeche: 80 }
const URTEIL = /Das Angebot (?:ist|liegt)|Preisverhandlung|niedriger Preis|Zum üblichen Preis würden|nicht ungewöhnlich|Jetzt entscheiden/

test('Oben stehen beide Preise untereinander: dieses Angebot und was dort üblich ist', () => {
  const stadt = karte('Neuss', { art: 'wohnung', preis: 269_000, flaeche: 76, baujahr: 1965 })
  assert.match(stadt, /Der Preis im Vergleich Dieses Angebot 3\.539 € pro m² Üblich in Neuss 2\.540 € pro m² Das Angebot ist 39 % teurer als üblich\./)
  assert.match(stadt, /Üblich heißt: So viel haben Käufer 2025 im Durchschnitt für gebrauchte Wohnungen mit Baujahr 1950 bis 1974 bezahlt \(141 Verkäufe\)\./)
  assert.match(stadt, /Zum üblichen Preis würden 76 m² rund 193\.000 € kosten, hier sind es 269\.000 €\./)
  const kreis = karte('Gifhorn', { ...HAUS, preis: 520_000 })
  assert.match(kreis, /Dieses Angebot 4\.333 € pro m² Üblich im Landkreis Gifhorn 1\.500 bis 2\.000 € pro m² Das Angebot ist mehr als doppelt so teuer wie üblich\./)
  assert.match(kreis, /Üblich heißt: In diesem Bereich lag 2024 der Durchschnitt für freistehende Häuser\. Genauer nennt ihn der Bericht nicht\./)
  assert.match(kreis, /Zum üblichen Preis würden 120 m² 180\.000 bis 240\.000 € kosten, hier sind es 520\.000 €\./)
})
test('Wohnungen in Niedersachsen und Berlin: Der übliche Preis steht dabei und ist erklärt', () => {
  const h = karte('Hannover', { ...WOHNUNG, baujahr: 1965, preis: 250_000 })
  assert.match(h, /Dieses Angebot 3\.125 € pro m² Üblich in Hannover 2\.620 € pro m² Das Angebot ist 19 % teurer als üblich\./)
  assert.match(h, /Üblich heißt: Das war 2025 der mittlere Preis für Wohnungen mit Baujahr 1950 bis 1977\. Die Hälfte der 345 Käufer hat weniger bezahlt, die Hälfte mehr\./)
  assert.match(h, /Quelle: © Oberer Gutachterausschuss für Grundstückswerte Niedersachsen 2026, dl-de\/by-2-0 \(www\.govdata\.de\/dl-de\/by-2-0\), https:\/\/immobilienmarkt\.niedersachsen\.de\. Alle Zahlen/)
  assert.match(karte('Berlin', WOHNUNG), /Üblich in Berlin 5\.511 € pro m² .*So viel haben Käufer 2025 im Durchschnitt für Eigentumswohnungen vom Altbau bis zum Neubau bezahlt\. /)
})
test('Kein Widerspruch: Teurer als üblich heißt nicht zugleich „im üblichen Rahmen“', () => {
  const t = karte('Neuss', { art: 'wohnung', preis: 209_000, flaeche: 76, baujahr: 1965 })
  assert.match(t, /Das Angebot ist 8 % teurer als üblich\./)
  assert.match(t, /So ein Abstand ist nicht ungewöhnlich\. Jetzt entscheiden Zustand und genaue Lage\./)
  const gleich = karte('Gifhorn', { ...HAUS, preis: 210_000 })
  assert.match(gleich, /Das Angebot liegt im üblichen Bereich\./)
  assert.doesNotMatch(gleich, /nicht ungewöhnlich|Zum üblichen Preis würden/)
})
test('Nach oben offene Preisklasse: kein Urteil, sondern der Grund', () => {
  const t = karte('Starnberg', { ...HAUS, preis: 1_950_000, flaeche: 180 })
  assert.match(t, /Üblich im Landkreis Starnberg über 3\.500 € pro m² Üblich heißt: Über diesem Wert lag 2024 der Durchschnitt für freistehende Häuser\./)
  assert.match(t, /Eine obere Grenze nennt der Bericht nicht\. Ob das Angebot teuer ist, lässt sich daran also nicht ablesen\./)
  assert.doesNotMatch(t, URTEIL)
})
test('Die zweite Zeile steht immer da, auch ohne Wert oder ohne Ort', () => {
  assert.match(karte('Leipzig', WOHNUNG), /Dieses Angebot 3\.750 € pro m² Üblich in Leipzig kein Vergleichswert/)
  assert.match(karte('Neuss', { ...HAUS, haus: 'm' }), /Üblich in Neuss kein Vergleichswert Für Mehrfamilienhäuser/)
  assert.match(karte(null, HAUS), /Dieses Angebot 2\.500 € pro m² Üblich in der Gegend erst den Ort wählen/)
})

test('Der Preis steht im Vergleich, wenn der Boden dazugehört', () => {
  for (const [ort, e] of [['Gifhorn', HAUS], ['Essen', HAUS], ['Essen', WOHNUNG], ['Gifhorn', { ...HAUS, preis: 100_000 }], ['Gifhorn', { ...HAUS, preis: 210_000 }]]) {
    assert.match(karte(ort, e), URTEIL)
    assert.doesNotMatch(karte(ort, e, ['vermietet', 'denkmal']), /ohne Boden|ist der Boden enthalten/)
  }
})
test('Ohne Boden im Preis gibt es kein Urteil, sondern nur die Zahlen und den Grund', () => {
  for (const [ort, e, zahl] of [['Gifhorn', HAUS, /Üblich im Landkreis Gifhorn \(mit Boden\) 1\.500 bis 2\.000 € pro m²/], ['Essen', HAUS, /Üblich in Essen \(mit Boden\) \d\.\d{3} € pro m²/], ['Essen', WOHNUNG, /Üblich in Essen \(mit Boden\) \d\.\d{3} € pro m²/], ['Gifhorn', { ...HAUS, preis: 100_000 }, /1\.500 bis 2\.000 €/], ['Gifhorn', { ...HAUS, baujahr: 2027 }, /1\.500 bis 2\.000 €/]]) for (const w of ['erbbau', 'ohnegrund']) {
    const t = karte(ort, e, [w])
    assert.doesNotMatch(t, URTEIL, `${ort} ${w}`)
    assert.match(t, zahl)
    assert.match(t, /Dieses Angebot \(ohne Boden\) [\d.]+ € pro m²/)
    assert.match(t, /Im üblichen Preis ist der Boden enthalten, hier zahlen Sie ihn extra\./)
    assert.match(t, new RegExp(`${m.vergleiche(m.sucheStelle(ort)[0], e).jahr}`))
  }
})
test('Jahresmieten: Beim Erbbaurecht geht der Erbbauzins noch ab', () => {
  const e = { ...WOHNUNG, preis: 144_000, miete: 600 }
  assert.match(karte('Essen', e), /20 Jahresmieten\s*\. Das gilt als/)
  const t = karte('Essen', e, ['erbbau'])
  assert.match(t, /20 Jahresmieten\s*\. Den Erbbauzins müssen Sie von der Miete noch abziehen\./)
  assert.doesNotMatch(t, /Das gilt als/)
})

const NAECHSTES = new Date().getFullYear() + 1
test('Hausbaufirma: Kaufnebenkosten fallen auf das Haus allein nicht an', async () => {
  for (const text of [B.HAUSBAUFIRMA, 'Einfamilienhaus schlüsselfertig\n38518 Gifhorn\nKaufpreis: 289.000 €\nWohnfläche: 135 m²\nPreis ohne Grundstück']) {
    const t = await ergebnis(text)
    assert.match(t, /Preis ohne Grundstück/)
    assert.match(t, /Dazu kommen/)
    assert.match(t, /Monatsrate nur für das Haus Darlehen 231\.200 €, anfängliche Tilgung 2 % 1\.156 €/)
    assert.match(t, /3 von 3 wichtigen Angaben fehlen/)
    for (const s of [/Energiestandard/, /Bau- und Leistungsbeschreibung/, /Festpreis/, /Frage an den Anbieter/]) assert.match(t, s)
    assert.doesNotMatch(t, /Gesamtkosten des Kaufs|Maklerprovision|2 % des Kaufpreises|Energieausweis vorab|genaue Adresse|In welchem Jahr|Heizung hält|Baujahr ab 2002|Frage an den Makler|Bundesland/)
  }
})
test('Neubau vom Bauträger: Der Boden gehört dazu, Ausweis und Protokolle gibt es noch nicht', async () => {
  const t = await ergebnis(`Neubauwohnung mit Balkon\n38518 Gifhorn\nKaufpreis: 389.000 €\nWohnfläche: 85 m²\nBaujahr: ${NAECHSTES}\nHausgeld: 250 €`)
  assert.match(t, /Gesamtkosten des Kaufs/)
  assert.match(t, /Energiestandard/)
  assert.match(t, /noch nicht fertig/)
  assert.doesNotMatch(t, /Erhaltungsrücklage|Protokolle|Energieausweis vorab|Preis ohne Grundstück|Baujahr ab 2002/)
})
test('Beim fertigen Haus bleiben Nebenkosten und Fragen wie bisher', async () => {
  const t = await ergebnis(B.KLEINANZEIGEN_HAUS)
  assert.match(t, /Gesamtkosten des Kaufs/)
  assert.match(t, /Frage an den Makler/)
  assert.doesNotMatch(t, /Energiestandard|Leistungsbeschreibung|nur für das Haus|Frage an den Anbieter/)
})

test('Zwangsversteigerung: kein Notar, kein Makler, Antworten stehen im Gutachten', async () => {
  const t = await ergebnis('Zwangsversteigerung: Einfamilienhaus in Gifhorn\n38518 Gifhorn\nVerkehrswert: 200.000 €\nWohnfläche: 120 m²\nBaujahr: 1965\nTermin: 12.03.2027, 10:00 Uhr, Amtsgericht Gifhorn')
  assert.match(t, /Gericht und Grundbuch rund 0,7 % des Gebots 1\.400 €/)
  assert.match(t, /Gesamtkosten des Kaufs Verkehrswert plus 11\.400 € Nebenkosten 211\.400 €/)
  assert.match(t, /Gutachten/)
  assert.doesNotMatch(t, /Notar|Maklerprovision|Frage an den|Fragen als Nachricht kopieren/)
})

test('Haus auf einer Insel: kein Urteil, sondern der Grund', () => {
  const t = karte('25980 Sylt', { ...HAUS, preis: 1_900_000, flaeche: 150, baujahr: 1978 })
  assert.match(t, /Dieses Angebot 12\.667 € pro m² Üblich auf Sylt kein Vergleichswert Der amtliche Wert gilt hier für Insel und Festland zusammen\. Für Häuser auf Sylt passt er deshalb nicht\. So schätzen Sie den Preis selbst ein: Quadratmeterpreis/)
  assert.doesNotMatch(t, URTEIL)
  const wohnung = karte('Norderney', { ...WOHNUNG, baujahr: 1985 })
  assert.match(wohnung, /Üblich auf Norderney kein Vergleichswert Für Wohnungen in dieser Region gibt es hier keinen amtlichen Vergleichspreis\./)
  assert.doesNotMatch(wohnung, URTEIL)
})
