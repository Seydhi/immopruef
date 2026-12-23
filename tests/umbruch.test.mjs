// Text aus einem PDF: Zeilen enden mitten im Satz, lange Wörter sind getrennt. Gelesen wird dasselbe wie ohne Umbruch.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { liesExpose } from '../src/lib/expose.ts'
import { ohneUmbrueche } from '../src/lib/umbrueche.ts'

/** Die Schrift ist nicht überall gleich breit, deshalb schwankt die Zahl der Zeichen je Zeile etwas */
function umbrechen(absatz, breite, trennen) {
  const aus = []
  let zeile = ''
  for (const wort of absatz.split(' ')) {
    const max = breite + ((aus.length * 7) % 5) - 2, frei = max - zeile.length - 2
    if (!zeile || zeile.length + 1 + wort.length <= max) zeile = zeile ? `${zeile} ${wort}` : wort
    else if (trennen && /^[A-Za-zÄÖÜäöüß]{10,}[.,]?$/.test(wort) && frei >= 4 && wort.length - frei >= 4) { aus.push(`${zeile} ${wort.slice(0, frei)}-`); zeile = wort.slice(frei) }
    else { aus.push(zeile); zeile = wort }
  }
  return [...aus, zeile].join('\n')
}
const gelesen = (a) => ({ ...a, hinweise: a.hinweise.map((h) => h.id), floskeln: a.floskeln.map((f) => f.zitat ?? f.wort) })

const KOPF = 'Einfamilienhaus zu verkaufen\n38518 Gifhorn\nKaufpreis: 349.000 €\nWohnfläche: 140 m²\n'
const VOR = 'Die Siedlung ist über viele Jahre gewachsen und liegt ruhig. Schulen und Läden erreichen Sie in kurzer Zeit. ', NACH = ' Zum Bahnhof gehen Sie nur wenige Minuten durch den kleinen Park am Ortsrand. Dort hält auch der Bus.'
const SAETZE = [
  'Bei der Sanierung im Jahr 2001 wurden Dach, Fenster, Fassade, Elektrik und die Gas-Zentralheizung erneuert.', 'Dach und Fenster sind aus dem Baujahr 1978 und in gutem Zustand.', 'Die Fenster wurden 2015 erneuert, das Dach stammt aus dem Jahr 2008.',
  'Geheizt wird seit 2019 mit einer Luft-Wasser-Wärmepumpe.', 'Geheizt wird mit Öl, der Tank steht im Keller.', 'Das Haus steht seit 1994 als Einzeldenkmal unter Denkmalschutz.', 'Das Haus steht nicht unter Denkmalschutz.',
  'Eine Sonderumlage ist weder beschlossen noch geplant.', 'Für das nächste Jahr ist eine Sonderumlage beschlossen.', 'Die obere Wohnung ist seit vielen Jahren vermietet.', 'Die Wohnung ist nicht vermietet und wird frei übergeben.',
  'Im Grundbuch ist ein lebenslanges Wohnrecht für die Mutter eingetragen.', 'Der Keller ist an der Nordseite leicht feucht.', 'Weder Feuchtigkeit noch Schimmel sind bekannt.', 'Das Grundstück liegt außerhalb des Überschwemmungsgebiets.',
  'Das Haus muss umfassend modernisiert werden.', 'Die Käuferprovision beträgt 3,57 % inklusive Mehrwertsteuer.', 'Das Haus wurde 1978 in massiver Bauweise errichtet und 2015 saniert.', 'Das Grundstück ist ungefähr 760 m² groß und eingezäunt.',
  'Ein Energieausweis ist wegen des Denkmalschutzes nicht erforderlich.', 'Die Rücklage der Gemeinschaft beläuft sich auf rund 71.300 €.', 'Das monatliche Hausgeld beträgt derzeit 285 € und enthält die Heizkosten.',
  'Jede Wohnung besitzt eine eigene Gastherme (Baujahre 2012 bis 2019), das Dach wurde 2006 erneuert.', 'Angeboten wird eine frisch renovierte 3-Zimmer-Wohnung in einem Haus mit 14 Parteien.', 'Die Instandhaltungsrücklage der Hausgemeinschaft liegt bei 48.900 €.',
  'Das Haus wurde 1996 umfassend saniert. Dabei wurden Dach, Fenster, Elektrik, Bäder und Heizung erneuert.', 'Die Gemeinschaft hat inzwischen rund 88.000 € Rücklage gebildet.', 'Die Rücklage beträgt rund € 52.300,– und wächst jedes Jahr.', 'Die Instandhaltungsrücklage der Anlage zum 31.12.2025: 88.400,00 €.',
  'Der Keller bietet Platz für Bastler und Sammler.', 'Die Rücklage der Gemeinschaft belief sich zum 31. Dezember 2025 auf 62.300 €.', 'Zum 1. Januar 2026 lag die Rücklage der Gemeinschaft bei 62.300 €.',
]

test('Zeilenumbrüche mitten im Satz ändern nichts', () => {
  const falsch = []
  for (const satz of SAETZE) {
    const soll = gelesen(liesExpose(KOPF + VOR + satz + NACH))
    for (const trennen of [false, true]) for (let breite = 40; breite <= 100; breite += 4) {
      const text = umbrechen(VOR + satz + NACH, breite, trennen), ist = gelesen(liesExpose(KOPF + text))
      const anders = Object.keys(soll).filter((k) => JSON.stringify(soll[k]) !== JSON.stringify(ist[k]))
      if (anders.length) falsch.push(`${anders}: ${text.replace(/\n/g, ' ⏎ ')}`)
    }
  }
  assert.deepEqual(falsch, [])
})

test('Die Textstelle zu einem Hinweis ist auch nach einem Umbruch der ganze Satz', () => {
  const falsch = []
  for (const satz of ['Der Keller ist an der Nordseite leicht feucht.', 'Im Grundbuch ist ein lebenslanges Wohnrecht für die Mutter eingetragen.', 'In der letzten Versammlung wurde über eine Sonderumlage für den neuen Aufzug gesprochen.', 'Die Wohnung im dritten Stock ist seit Mai 2019 an ein ruhiges Ehepaar vermietet.', 'Das Haus muss in den nächsten Jahren umfassend modernisiert werden.']) {
    for (let breite = 44; breite <= 100; breite += 4) {
      const [h] = liesExpose(KOPF + umbrechen(VOR + satz + NACH, breite)).hinweise
      if (h?.stelle !== satz) falsch.push(`${breite}: ${h?.stelle}`)
    }
  }
  assert.deepEqual(falsch, [])
})

test('Überschriften, Beschriftungen und Aufzählungen bleiben eigene Zeilen', () => {
  const lies = (t) => { const a = liesExpose(t); return [a.preis, a.flaeche, a.plz, a.ort, a.grundstueck] }
  assert.deepEqual(lies('Großzügiges Einfamilienhaus mit Garten und Garage in der Südstadt\n38518 Gifhorn (Südstadt)\nAuf Karte anzeigen\nKaufpreis\n425.000 €\nWohnfläche ca.\n140 m²'), [425000, 140, '38518', 'Gifhorn', undefined])
  assert.deepEqual(lies('Familienfreundliches Haus mit Garten und Garage, ab sofort zu verkaufen\n425.000 €\n140 m²\n5 Zimmer\n38518 Gifhorn'), [425000, 140, '38518', 'Gifhorn', undefined])
  assert.deepEqual(lies('Familienfreundliches Haus mit Garten und Garage in ruhiger Lage\nca. 140 m²\nWohnfläche\nca. 760 m²\nGrundstück\n425.000 €\nKaufpreis\n38518 Gifhorn'), [425000, 140, '38518', 'Gifhorn', 760])
  // Jeder Punkt der Liste steht für sich: Das Jahr der Fenster ist nicht das der Heizung
  const liste = liesExpose(KOPF + 'Kunststofffenster von 2015 mit dreifacher Verglasung\nGasheizung mit zentraler Warmwasserbereitung im Keller\nEinbauküche mit Geräten von Siemens aus dem Jahr 2019\nFußbodenheizung im Erdgeschoss und im großen Bad')
  assert.equal(liste.da.includes('heizung'), false)
})

test('Zahl und Einheit stehen in getrennten Zeilen', () => {
  const lies = (t) => { const a = liesExpose(t); return [a.preis, a.flaeche, a.grundstueck, a.plz] }
  assert.deepEqual(lies('Einfamilienhaus zum Kauf\nKaufpreis\n425.000\n€\nWohnfläche\n140\nm²\nGrundstück\n760\nm²\n38518 Gifhorn'), [425000, 140, 760, '38518'])
  assert.deepEqual(lies('Einfamilienhaus zum Kauf\n425.000\n€\nKaufpreis\n140\nm²\nWohnfläche\n760\nm²\nGrundstück\n38518 Gifhorn'), [425000, 140, 760, '38518'])
  // Das Zeichen gehört zur Zahl dahinter
  assert.deepEqual(lies('Einfamilienhaus zum Kauf\nZimmer\n5\n€ 425.000\nWohnfläche\n140 m²\n38518 Gifhorn'), [425000, 140, undefined, '38518'])
})

test('Zeilen bleiben getrennt, wenn die erste nur zufällig wie ein halber Satz endet', () => {
  const ort = (t) => liesExpose(t + '\nKaufpreis: 300.000 €\nWohnfläche: 120 m²')
  assert.deepEqual(ort('Einfamilienhaus zum Kauf in Neuenkirchen\nMit der Bahn in die Metropole Hamburg').vielleicht, ['Neuenkirchen'])
  assert.equal(liesExpose('Reihenmittelhaus mit Garage und Garten\nca. 109 m²\nWohnfläche (ca.)\nca. 42 m²\nKellerfläche\n247.000 €\nKaufpreis\n38518 Gifhorn').flaeche, 109)
})

test('Verbunden wird nur mitten im Satz', () => {
  const bleibt = (...zeilen) => assert.equal(ohneUmbrueche(zeilen.join('\n')), zeilen.join('\n'))
  bleibt('ca. 91,52 m² Wohnfläche ca.', '1961 Baujahr')
  bleibt('Für den Käufer fällt keine Provision an.', 'Kaufpreis 300.000 €')
  bleibt('Für den Käufer fällt keine Provision an', '', 'Kaufpreis 300.000 €')
  bleibt('Einfamilienhaus zu verkaufen', 'Gifhorn')
  bleibt('Familienglück mit Garten und viel Platz für alle', 'Objektnummer 5712')
  bleibt('Zimmer', '5', '€/m²', '3.035')
  bleibt('Reihenhaus mit Garten und Garage in ruhiger Lage', '5 Zimmer, 140 m² Wohnfläche, Garage und Garten')
  bleibt('Kunststofffenster von 2015 mit dreifacher Verglasung', 'Gasheizung mit zentraler Warmwasserbereitung im Keller')
  bleibt('Ruhige Schlafzimmer und ein Balkon nach hinten', 'Großer Garten mit alten Bäumen')
  const wird = (zeilen, soll) => assert.equal(ohneUmbrueche(zeilen.join('\n')), soll)
  wird(['Das Haus steht seit vielen Jahren unter Denkmal-', 'schutz.'], 'Das Haus steht seit vielen Jahren unter Denkmalschutz.')
  wird(['Geheizt wird mit einer neuen Gas-', 'Zentralheizung.'], 'Geheizt wird mit einer neuen Gas-Zentralheizung.')
  wird(['Das Haus muss umfassend modernisiert', 'werden.'], 'Das Haus muss umfassend modernisiert werden.')
  wird(['Kaufpreis: 345.000 € | Wohnfläche: 139 m² | Grundstück: 760', 'm² | Zimmer: 5'], 'Kaufpreis: 345.000 € | Wohnfläche: 139 m² | Grundstück: 760 m² | Zimmer: 5')
  wird(['Celle, ruhige Lage: 3-Zi.-ETW, 81 m², 1. OG, Bj.', '1995, Südbalkon, Einbauküche'], 'Celle, ruhige Lage: 3-Zi.-ETW, 81 m², 1. OG, Bj. 1995, Südbalkon, Einbauküche')
  wird(['Im Keller finden Sie viel Platz für Wohn-', 'und Abstellräume.'], 'Im Keller finden Sie viel Platz für Wohn- und Abstellräume.')
})
