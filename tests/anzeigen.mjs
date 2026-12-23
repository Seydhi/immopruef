// Setzt aus typischen Bausteinen zufällige Anzeigen zusammen und weiß, was darin steht. Alle Angaben sind erfunden.

/** Immer dieselbe Folge von Zahlen zwischen 0 und 1 */
export const zufall = (start) => { let z = start; return () => { z = (z * 1664525 + 1013904223) % 4294967296; return z / 4294967296 } }

const zahl = (n, stellen = 0) => n.toLocaleString('de-DE', { minimumFractionDigits: stellen, maximumFractionDigits: stellen })
const TITEL = [
  ['Einfamilienhaus mit Garten', 'haus', 'f'], ['Gepflegte Doppelhaushälfte in ruhiger Lage', 'haus', 'd'], ['Reihenmittelhaus mit Garage und Garten', 'haus', 'r'],
  ['Bungalow in Waldrandlage', 'haus', 'f'], ['Mehrfamilienhaus mit 4 Wohneinheiten', 'haus', 'm'], ['Zweifamilienhaus in guter Lage', 'haus', 'f'],
  ['3-Zimmer-Wohnung mit Balkon', 'wohnung'], ['Helle Eigentumswohnung im 2. OG', 'wohnung'], ['Penthouse mit Dachterrasse', 'wohnung'], ['Kapitalanlage: vermietete 2-Zimmer-Wohnung', 'wohnung'],
]
const ORTE = [['38518', 'Gifhorn'], ['84307', 'Eggenfelden'], ['50667', 'Köln'], ['10115', 'Berlin'], ['48143', 'Münster'], ['35510', 'Butzbach'], ['24937', 'Flensburg'], ['01067', 'Dresden'], ['72764', 'Reutlingen'], ['54290', 'Trier']]
const ANORDNUNG = [(name, wert) => `${name}: ${wert}`, (name, wert) => `${name}\n${wert}`, (name, wert) => `${wert}\n${name}`, (name, wert) => `${name} ${wert}`, (name, wert) => `${wert} ${name}`, (name, wert) => `${name}:\n${wert}`]
const EURO = [(n) => `${zahl(n)} €`, (n) => `${zahl(n)} EUR`, (n) => `${zahl(n, 2)} €`, (n) => `${zahl(n)},- €`]
const QM = [(n) => `${zahl(n, n % 1 ? 2 : 0)} m²`, (n) => `${zahl(n, n % 1 ? 2 : 0)} qm`, (n) => `ca. ${zahl(n, n % 1 ? 2 : 0)} m²`]

export function anzeige(r) {
  const aus = (liste) => liste[Math.floor(r() * liste.length)], bei = (anteil) => r() < anteil, ganz = (von, bis) => Math.floor(von + r() * (bis - von + 1))
  const mische = (liste) => { for (let i = liste.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [liste[i], liste[j]] = [liste[j], liste[i]] } return liste }
  const [titel, art, haus] = aus(TITEL), zeile = aus(ANORDNUNG), oben = bei(0.5) && aus(ANORDNUNG), eur = aus(EURO), qm = aus(QM), [plz, ort] = aus(ORTE), buero = aus(ORTE.filter((o) => o[0] !== plz))
  const flaeche = bei(0.3) ? ganz(4500, 24000) / 100 : ganz(45, 240), preis = ganz(120, 980) * 1000, jahr = ganz(1905, 2015), jahrImText = bei(0.25)
  const grundstueck = art === 'haus' && bei(0.8) ? ganz(180, 1900) : undefined, miete = titel.includes('vermietet') ? Math.round((preis * ganz(20, 45)) / 10_000) : undefined, provision = bei(0.6) ? aus([3.57, 2.38, 2.98, 3.48]) : undefined

  const angaben = [[aus(['Kaufpreis', 'Preis', 'Angebotspreis']), eur(preis)], [aus(['Wohnfläche', 'Wohnfläche ca.', 'Wohnfläche (ca.)']), qm(flaeche)]]
  if (!jahrImText) angaben.push(['Baujahr', `${jahr}`])
  if (grundstueck) angaben.push([aus(['Grundstück', 'Grundstücksfläche', 'Grundstücksfläche ca.', 'Grundstücksgröße']), qm(grundstueck)])
  if (miete) angaben.push([aus(['Kaltmiete', 'Nettokaltmiete', 'Kaltmiete pro Monat']), eur(miete)])
  if (provision) angaben.push([aus(['Käuferprovision', 'Provision für Käufer', 'Maklerprovision']), `${zahl(provision, 2)} % inkl. MwSt.`])
  // Zahlen, die etwas anderes meinen
  const anderes = mische([
    ['Zimmer', `${ganz(2, 9)}`], ['Schlafzimmer', '3'], ['Badezimmer', '2'], ['Nutzfläche', qm(ganz(20, 160))], ['Kellerfläche', qm(ganz(20, 80))], ['Balkonfläche', qm(ganz(4, 16))], ['Vermietbare Fläche', qm(flaeche)],
    ['Letzte Modernisierung', `${ganz(2016, 2025)}`], ['Anlagentechnik Baujahr', `${ganz(2005, 2022)}`], ['Baujahr laut Energieausweis', `${jahr}`], ['Bezugsfrei ab', '01.04.2027'], ['Gültig bis', '14.03.2031'], ['Etage', '2 von 4'],
    ['Objektzustand', 'Gepflegt'], ['Heizungsart', 'Zentralheizung'], ['Endenergieverbrauch', `${zahl(ganz(400, 2400) / 10, 1)} kWh/(m²·a)`], ['Energieeffizienzklasse', aus(['A', 'C', 'E', 'G'])],
    ['Garage/Stellplatz', '1 Außenstellplatz'], ['Kaufpreis Stellplatz', eur(ganz(8, 25) * 1000)], ['Preis/m²', `${zahl(Math.round(preis / flaeche))} €/m²`], ['Scout-ID', `${ganz(100000000, 199999999)}`],
  ]).slice(0, ganz(0, 8))
  const saetze = mische([
    `Die Heizung stammt aus dem Jahr ${ganz(2001, 2022)}.`, `Das Dach wurde ${ganz(1995, 2020)} neu gedeckt.`, `Die Einbauküche aus dem Jahr ${ganz(2010, 2022)} bleibt im Haus.`, `Seit ${ganz(1995, 2019)} ist die Immobilie in Familienbesitz.`,
    `Im Jahr ${ganz(2005, 2021)} wurden ${eur(ganz(15, 90) * 1000)} in die Modernisierung investiert.`, `Der Bodenrichtwert liegt bei ${ganz(120, 900)} €/m² (Stand 2025).`, `Das Wohnzimmer ist ${ganz(22, 48)} m² groß.`, `Der Keller bietet rund ${ganz(20, 70)} m² Nutzfläche.`,
    `Eine Finanzierung mit ${ganz(10, 30)} % Eigenkapital vermitteln wir gern.`, 'Eine Garage und ein Stellplatz sind im Kaufpreis enthalten.', `Für einen Stellplatz werden zusätzlich ${eur(ganz(8, 25) * 1000)} verlangt.`,
  ]).slice(0, ganz(0, 6))
  if (jahrImText) saetze.push(aus([`Das Gebäude wurde ${jahr} errichtet.`, `Die Immobilie aus dem Baujahr ${jahr} ist gepflegt.`, `Erbaut wurde das Haus im Jahr ${jahr}.`]))
  const steuer = aus([3.5, 5, 6.5]), teil = (prozent) => eur(Math.round(preis * prozent / 100))
  const kosten = bei(0.4) ? `\nGesamtkosten\nKaufpreis\n${eur(preis)}\nGrunderwerbsteuer (${zahl(steuer, 1)} %)\n${teil(steuer)}\nNotarkosten (1,5 %)\n${teil(1.5)}\nGrundbucheintrag (0,5 %)\n${teil(0.5)}\nGesamtkosten\n${teil(102 + steuer)}` : ''
  const makler = bei(0.5) ? `\nIhr Ansprechpartner\nPetra Beispiel\nBeispiel Immobilien GmbH\nBahnhofstraße 12\n${buero.join(' ')}\nTelefon: 0511 1234567` : ''
  const fremde = bei(0.4) ? `\nÄhnliche Immobilien\n${[1, 2, 3].map(() => `${aus(TITEL)[0]}\n${aus(ORTE).join(' ')}\n${eur(ganz(120, 980) * 1000)}\n${ganz(50, 200)} m²`).join('\n')}` : ''
  // Große Portale zeigen das Wichtigste oben noch einmal, anders angeordnet als in der Tabelle
  const kopf = oben ? mische([...angaben]).slice(0, 4).map(([name, wert]) => oben(name, wert) + '\n').join('') : ''
  const lage = aus([`${plz} ${ort}`, `Musterstraße 5\n${plz} ${ort}`, `${plz} ${ort}, Musterstraße 5`, `Lindenweg 12, ${plz} ${ort}`])
  return {
    text: `${mische([titel, lage]).join('\n')}\n${kopf}${mische([...angaben, ...anderes]).map(([name, wert]) => zeile(name, wert)).join('\n')}\nObjektbeschreibung\n${saetze.join(' ')}${kosten}${makler}${fremde}`,
    soll: { art, haus, preis, flaeche, grundstueck, baujahr: jahr, miete, provision, plz, ort },
  }
}
