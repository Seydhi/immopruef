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
  const gewaehlt = m.sucheStelle(ort)[0]
  const html = renderToStaticMarkup(createElement(PreisImVergleich, { e, stand: { m, gewaehlt, waehle() {}, v: m.vergleiche(gewaehlt, e) }, stellen: [gewaehlt], warnungen, seite: '' }))
  return alsText(html)
}
const HAUS = { art: 'haus', haus: 'f', preis: 300_000, flaeche: 120 }, WOHNUNG = { art: 'wohnung', preis: 300_000, flaeche: 80 }
const URTEIL = /Das Angebot liegt|Das sind \d|entspricht dem Durchschnitt|im üblichen Rahmen|Preisverhandlung|niedriger Preis|Zum Durchschnitt gerechnet|Angebot \d/

test('Der Preis steht im Vergleich, wenn der Boden dazugehört', () => {
  for (const [ort, e] of [['Gifhorn', HAUS], ['Essen', HAUS], ['Essen', WOHNUNG], ['Gifhorn', { ...HAUS, preis: 100_000 }], ['Gifhorn', { ...HAUS, preis: 210_000 }]]) {
    assert.match(karte(ort, e), URTEIL)
    assert.doesNotMatch(karte(ort, e, ['vermietet', 'denkmal']), /ohne Boden|Darin ist der Boden/)
  }
})
test('Ohne Boden im Preis gibt es kein Urteil, sondern nur die Zahlen und den Grund', () => {
  for (const [ort, e, zahl] of [['Gifhorn', HAUS, /zwischen 1\.500 und 2\.000 €\/m²/], ['Essen', HAUS, /\d\.\d{3} €\/m²/], ['Essen', WOHNUNG, /\d\.\d{3} €\/m²/], ['Gifhorn', { ...HAUS, preis: 100_000 }, /zwischen/], ['Gifhorn', { ...HAUS, baujahr: 2027 }, /zwischen/]]) for (const w of ['erbbau', 'ohnegrund']) {
    const t = karte(ort, e, [w])
    assert.doesNotMatch(t, URTEIL, `${ort} ${w}`)
    assert.match(t, zahl)
    assert.match(t, /Darin ist der Boden enthalten, hier zahlen Sie ihn extra\./)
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
