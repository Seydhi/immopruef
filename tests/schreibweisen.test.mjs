// Jede Angabe in den Schreibweisen, die in Anzeigen vorkommen. undefined: Dann steht sie nicht im Text.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { liesExpose } from '../src/lib/expose.ts'

const GRUND = { preis: ['Kaufpreis: 410.000 €', 410_000], flaeche: ['Wohnfläche: 92 m²', 92], baujahr: ['Baujahr: 1984', 1984] }
/** Je Zeile: so steht es im Text, das muss gelesen werden */
const SCHREIBWEISEN = {
  provision: [
    ['Eine Maklerprovision fällt nicht an.', 0], ['Eine Provision fällt für den Käufer nicht an.', 0], ['Käuferprovision: entfällt', 0], ['Die Maklerprovision entfällt.', 0], ['Käuferprovision\nentfällt', 0], ['Eine Käuferprovision fällt nicht an, da der Eigentümer selbst verkauft.', 0],
    ['Die Provision fällt nur bei Abschluss an.', undefined], ['Verkäuferprovision entfällt', undefined], ['Die Käuferprovision ist nicht verhandelbar.', undefined],
    ['Käuferprovision 3,57 % inkl. MwSt.', 3.57], ['Provision: 3,57% (inkl. MwSt.) des Kaufpreises', 3.57], ['Provision für Käufer\n3,57 %', 3.57], ['Maklercourtage 3,57 %', 3.57], ['Courtage: 3,57% inkl. 19% MwSt.', 3.57], ['Die Käuferprovision beträgt 3 % zzgl. 19 % MwSt.', 3.57],
    ['2,98 % Käuferprovision inkl. gesetzl. MwSt.', 2.98], ['Provisionsfrei für Käufer', 0], ['Keine zusätzliche Käuferprovision', 0], ['Außenprovision: 3,57 %', 3.57], ['Innenprovision 2 %, Außenprovision 3,57 %', 3.57], ['Käufercourtage: 5,95 % inkl. MwSt.', 5.95],
    ['Maklerprovision 7,14 % (jeweils 3,57 % für Käufer und Verkäufer)', 3.57], ['Provision: 7,14 % inkl. MwSt., je zur Hälfte von Käufer und Verkäufer zu zahlen', 3.57], ['Käuferprovision: 3,57 % (brutto)', 3.57], ['Käuferprovision: 3,57% inkl. MwSt. vom Kaufpreis', 3.57],
    ['Bei Vertragsabschluss ist eine Provision in Höhe von 3,57 % inkl. MwSt. vom Käufer zu zahlen.', 3.57], ['Der Käufer zahlt eine Courtage von 2,38 % des Kaufpreises.', 2.38], ['Käufer-Provision: 3,48%', 3.48], ['Provision Käufer: 3,57 %', 3.57], ['Provision: 3,00 % + MwSt.', 3.57],
    ['Provisionspflichtig: 3,57 % inkl. ges. MwSt.', 3.57], ['Vom Käufer ist keine Provision zu zahlen.', 0], ['Für Käufer provisionsfrei!', 0], ['Käuferprovision: Nein', 0], ['Provision: Nein', 0], ['Courtagefrei', 0], ['Verkäuferprovision 3,57 %', undefined], ['Käuferprovision\n3,57 %\nVerkäuferprovision\n3,57 %', 3.57],
    ['Käuferprovision 3,57% (inkl. 19% MwSt.) auf den beurkundeten Kaufpreis', 3.57], ['Makler: 3,57 % Käuferanteil inkl. MwSt.', 3.57], ['Käuferprovision: 3.57 %', 3.57],
    ['Käuferprovision inkl. 19 % MwSt.: 3,57 %', 3.57], ['Die Käuferprovision inkl. 19 % MwSt. beträgt 3,57 % des Kaufpreises.', 3.57], ['Provision inkl. 19% MwSt. 3,57 %', 3.57], ['Provision inkl. der gesetzlichen 19 % MwSt.: 3,57 %', 3.57], ['Käuferprovision: 3 % zzgl. 19 % MwSt.', 3.57],
    ['Käuferprovision: 3 % netto', 3.57], ['Käuferprovision: 3,57 Prozent', 3.57], ['Käuferprovision: 3,57 v. H.', 3.57], ['Prov. 3,57 %', 3.57], ['3,57 % Prov.', 3.57], ['zzgl. Prov. 3,57 % inkl. MwSt.', 3.57],
    ['von privat', 0], ['Von privat, keine Makler', 0], ['Verkauf von privat, Makleranfragen bitte nicht', 0], ['Ohne Makler', 0], ['kein Makler', 0], ['Bitte keine Makleranfragen!', 0], ['Keine Makler.', 0], ['Makler zwecklos', 0], ['Makleranfragen unerwünscht', 0], ['Dies ist ein Privatverkauf, keine Garantie.', 0], ['Verkauf direkt vom Eigentümer, ohne Makler', 0],
    ['Makler ist keiner dabei.', 0], ['Es ist kein Makler dabei.', 0], ['Direkt vom Eigentümer.', 0], ['Verkauf direkt durch die Eigentümer', 0], ['Es fallen keine Maklergebühren an.', 0], ['keine Maklerkosten', 0], ['prov.-frei', 0], ['zu verkaufen von privat an privat', 0],
    ['Immobilie ohne Makler verkaufen?', undefined], ['Immobilien von privat gesucht', undefined], ['Privat verkaufen oder mit Makler?', undefined], ['Mit oder ohne Makler?', undefined], ['Angebote von privat', undefined], ['Privatverkauf oder Makler: die Unterschiede', undefined], ['Wir kaufen Häuser auch von privat', undefined],
  ],
  hausgeld: [
    ['280 €\nHausgeld pro Monat', 280], ['280 €\nHausgeld mtl.', 280], ['280 €\nHausgeld (monatlich)', 280], ['280 €\nHausgeld/Monat', 280], ['Hausgeld pro Monat\n280 €', 280], ['Hausgeld im Monat\n280', 280], ['3.360 €\nHausgeld pro Jahr', undefined],
    ['Hausgeld: 280 €', 280], ['Hausgeld\n280 €', 280], ['280 €\nHausgeld', 280], ['Hausgeld mtl.: 280,50 €', 280], ['monatliches Hausgeld von 280 Euro', 280], ['Das Hausgeld beträgt 280 € im Monat, davon 45 € Rücklage.', 280], ['Wohngeld 280,- €', 280], ['Hausgeld (monatlich): 280 EUR', 280],
    ['Hausgeld p.M.: 280 €', 280], ['Hausgeld: 3.360 € p.a.', 280], ['Hausgeld im Jahr: 3.360 €', 280], ['Hausgeld: auf Anfrage\nRücklage: 45.000 €', undefined], ['280 € Hausgeld', 280], ['280 € Hausgeld | 45 € Rücklage', 280],
    ['Hausgeld: 280', 280], ['Hausgeld 280,-', 280], ['Hausgeld 280,00', 280], ['Hausgeld\n280', 280], ['Hausgeld: 280,- mtl.', 280], ['Hausgeld: 280 monatlich', 280], ['Hausgeld (Stand 2026): 280 €', 280], ['Hausgeld lt. Wirtschaftsplan 2026: 280 €', 280], ['Hausgeld ab 01.01.2026: 280 €', 280], ['Hausgeld 2026: 280 €', 280], ['Hausgeld 2026: 3.360 € im Jahr', 280],
    ['Hausgeld 2026', undefined], ['Hausgeld: siehe Wirtschaftsplan\n2026', undefined], ['Hausgeld\n2026', undefined], ['Hausgeld\n4\nZimmer', undefined],
  ],
  grundstueck: [
    ['Grundstück: 760 m²', 760], ['Grundstücksfläche ca. 760 m²', 760], ['Grundstücksgröße: 760 qm', 760], ['760 m² Grundstück', 760], ['Grundstück\n760 m²', 760], ['Grundstück mit 760 m²', 760], ['Grundstück mit ungefähr 760 m²', 760], ['Grundstück: 1.760 m²', 1760],
    ['Das Grundstück ist 760 m² groß.', 760], ['Das Grundstück ist ca. 760 m² groß und eingezäunt.', 760], ['Das Grundstück hat eine Größe von 760 m².', 760], ['Das Grundstück hat rund 760 m².', 760], ['Das Grundstück umfasst 760 m².', 760], ['Das Grundstück misst ca. 760 m².', 760], ['Das Grundstück, 760 m² groß, ist eingezäunt.', 760], ['Die Grundstücksgröße beträgt 760 m².', 760], ['Das Grundstück verfügt über 760 m².', 760], ['Das Grundstück hat eine Gesamtfläche von ca. 760 m².', 760],
    ['auf einem 760 m² großen Grundstück', 760], ['auf einem ca. 760 m² großen, eingewachsenen Grundstück', 760], ['760 m² Süd-West-Grundstück', 760], ['760 m² großes Gartengrundstück', 760], ['Auf 760 m² sonnigem Grundstück', 760],
    ['Grundstücksfl.: 760 m²', 760], ['Grundstücksfl. ca.: 760 m²', 760], ['760 m² Grdst.', 760], ['Grst. 760 m²', 760], ['Grdst.: 760 m²', 760], ['Grd. 760 m²', 760], ['760 qm Grund', 760], ['Grund ca. 760 m²', 760], ['Grund: 760 m²', 760],
    ['Grundstück auf Anfrage', undefined], ['Das Grundstück ist eingezäunt. Die Garage hat 36 m².', undefined], ['Auf dem Grundstück steht eine Halle mit 400 m².', undefined], ['Das Grundstück hat eine Terrasse von 40 m².', undefined], ['Grundstück mit 40 m² Terrasse', undefined], ['Garten: 300 m²', undefined], ['Grundfläche: 76 m²', undefined], ['Grundriss EG 76 m²', undefined], ['80 m² Terrasse Grundstück eingezäunt', undefined],
  ],
  baujahr: [
    ['Plattenbau von 1978, 1998 saniert', 1978], ['Plattenbau aus 1978', 1978], ['Neubau von 2015', 2015], ['Fachwerkbau von 1878', 1878], ['Umbau von 2015', undefined], ['Anbau von 1995', undefined], ['Dachausbau von 2003', undefined],
    ['Baujahr 1978', 1978], ['Baujahr: ca. 1978', 1978], ['Bj. 1978', 1978], ['BJ: 1978', 1978], ['Baujahr\n1978', 1978], ['1978\nBaujahr', 1978], ['Baujahr (Gebäude): 1978', 1978], ['Baujahr 1978, saniert 2015', 1978], ['Baujahr: 1978 / Kernsanierung 2015', 1978], ['Baujahr 1978/79', 1978],
    ['Das Haus wurde 1978 gebaut und 2015 saniert.', 1978], ['Erbaut 1978.', 1978], ['1978 in massiver Bauweise errichtet', 1978], ['ursprünglich 1978 erbaut, 2015 kernsaniert', 1978], ['Altbau von 1912', 1912], ['Gründerzeithaus aus 1905', 1905], ['Fertigstellung 2027', 2027], ['Fertigstellung: Sommer 2027', 2027],
    ['Neubau, Bezug 2027', undefined], ['Gebaut in den 1960er Jahren', undefined], ['Baujahr unbekannt\nHeizung 2015', undefined], ['Baujahr laut Energieausweis: 1978', 1978], ['Kernsaniert 2015', undefined], ['Das Haus aus den 30er Jahren wurde 2010 saniert', undefined], ['Baujahr des Hauses: 1978', 1978], ['Baujahr 1978 (Anbau 1995)', 1978], ['Baujahr der Immobilie ist 1978', 1978], ['Fertighaus, Baujahr 1978', 1978],
  ],
  flaeche: [
    ['Wohnfläche ca. 140 m²', 140], ['ca. 140 m² Wohnfläche', 140], ['Wohnfläche: 140,5 qm', 140.5], ['140 m²\nWohnfläche ca.', 140], ['Wohnfl. 140 m²', 140], ['Wfl.: 140 m²', 140], ['Wohnfläche 140 m² + 40 m² Nutzfläche', 140], ['Wohn-/Nutzfläche: 140 m² / 60 m²', 140], ['Wohnfläche inkl. Balkon: 140 m²', 140],
    ['Wohnfläche gesamt: 140 m²', 140], ['Gesamtwohnfläche 140 m²', 140], ['140 m² große Wohnung', 140], ['Wohnung mit 140 m² auf zwei Etagen', 140], ['mit einer Wohnfläche von 140 m²', 140], ['Wohnfläche (nach WoFlV): 140 m²', 140], ['Wohnfläche: 140m2', 140], ['Wohnfläche: 1.140 m²', 1140], ['Größe: 140 m²', 140],
    ['Wohnfläche EG 80 m², OG 60 m², zusammen 140 m²', 140], ['Wohnfläche: EG 80 m², OG 60 m², gesamt 140 m²', 140], ['Wohnfläche: EG 80 m², OG 60 m², gesamt: ca. 140 m²', 140], ['Wohnfläche EG: 80 m²\nWohnfläche OG: 60 m²\nWohnfläche gesamt: 140 m²', 140], ['Wohnfläche EG: 80 m²\nWohnfläche OG: 60 m²\nGesamtwohnfläche: 140 m²', 140], ['Wohnfläche: EG 80 m², OG 60 m²', undefined],
    ['Wohn-/Nutzfläche: ca. 140/60 m²', 140], ['Wohnfläche/Nutzfläche: 140 m²/60 m²', 140], ['Wohnfläche / Nutzfläche: ca. 140 m² / ca. 60 m²', 140], ['Wohnfläche inkl. Balkon zur Hälfte: 140 m²', 140], ['Wohnfläche (inkl. 50 % Balkon) ca. 140 m²', 140], ['Wohnzimmer 28 m²\nSchlafzimmer 16 m²\nKüche 11 m²\nWohnfläche gesamt 140 m²', 140],
    ['140 m² beheizte Wohnfläche', 140], ['Die Wohnfläche liegt bei 140 m².', 140], ['Die Wohnfläche umfasst 140 m².', 140], ['Auf 140 m² Wohnfläche verteilen sich 5 Zimmer.', 140], ['Die Wohnfläche beträgt ca. 140 m², das Grundstück misst 760 m².', 140], ['140 m² Wfl., 760 m² Grdst.', 140], ['140 qm Wfl. / 760 qm Grund', 140], ['Wfl. 140 m² | Grst. 760 m²', 140], ['Wohnfl.: 140 m²\nNutzfl.: 68 m²\nGrundstücksfl.: 760 m²', 140], ['Wohnfläche 140 m² (davon 20 m² Balkon)', 140], ['Wohnfläche von etwa 140 Quadratmetern', 140],
  ],
  preis: [
    ...['Strom, Wasser und Gas liegen an. VB 389.000,- €', 'Strom und Wasser liegen an. 389.000 € VB', 'Ein Wohnrecht kommt ins Grundbuch. Darum nur 389.000 €.', 'Das Bad wurde saniert. Jetzt für 389.000 € zu haben.'].map((z) => [z, 389000]),
    ...['Die Kaufnebenkosten betragen ca. 45.000 €.', 'Modernisierung inkl. MwSt. 62.000 €', 'Für die Sanierung liegt ein Angebot vor, rd. 62.000 €.'].map((z) => ['Preis auf Anfrage\n' + z, undefined]),
    ['Kaufpreis: 389.000 €', 389000], ['389.000 €\nKaufpreis', 389000], ['Kaufpreis 389.000,00 Euro', 389000], ['KP: 389.000 €', 389000], ['VB 389.000 €', 389000], ['389.000 € VB', 389000], ['Preis: 389000 €', 389000], ['Kaufpreis: 0,389 Mio. €', 389000], ['Kaufpreis: 1,25 Mio €', 1250000], ['für 389.000 € zu verkaufen', 389000],
    ['Kaufpreis: 389.000 € zzgl. 15.000 € Stellplatz', 389000], ['Kaufpreis 389.000 € inkl. Garage', 389000], ['Kaufpreis: 389.000 € (4.228 €/m²)', 389000], ['Kaufpreis statt 420.000 € jetzt 389.000 €', 389000], ['Kaufpreis: 389 T€', 389000], ['Kaufpreis: EUR 389.000,--', 389000], ['Kaufpreis: auf Anfrage', undefined], ['Mindestgebot: 389.000 €', 389000],
    ['Kaufpreis\n389.000 €\n4.228 €/m²', 389000], ['Kaufpreis Wohnung 389.000 €, Kaufpreis Stellplatz 15.000 €', 389000], ['Preis inkl. 2 Stellplätzen 389.000 €', 389000], ['Kaufpreis: 389.000 €; Kaufnebenkosten ca. 40.000 €', 389000], ['Kaufpreis: ab 389.000 €', 389000],
    ...['Sanierungsbedürftiges Einfamilienhaus 389.000 €', 'Renovierungsbedürftiges Haus für 389.000 €', 'Einfamilienhaus, sanierungsbedürftig, 389.000 €', 'Mietshaus mit 5 Einheiten 389.000 €', 'Investitionsobjekt Mehrfamilienhaus 389.000 €', 'Haus in Stromberg 389.000 €', 'Energiesparhaus 389.000 €', 'Bungalow mit Photovoltaik, Notarvertrag sofort möglich, 389.000 €',
      'Einfamilienhaus ohne Provision 389.000 €', 'Einfamilienhaus keine Maklerprovision 389.000 €', 'Einfamilienhaus (vermietet) 389.000 €', 'Einfamilienhaus mit Mieter 389.000 €', 'Einfamilienhaus | 6 Zimmer | Garage | 389.000 €', 'Einfamilienhaus • Garage • 389.000 €', 'EFH, 6 Zi., Garage, Gashzg. neu, frei, 389.000 € VB, von Privat',
      'Kaufpreis 389.000 ,- €', 'Kaufpreis €: 389.000,00', 'Kaufpreis: 389 Tausend Euro', 'Preis 389 000', 'Garage: 1 Kaufpreis: 389.000 €', 'Zustand: modernisiert Kaufpreis: 389.000 €', 'Provision vom Kaufpreis: 13.887 €\nKaufpreis: 389.000 €', 'Kaufpreis Garage: 15.000 €\nKaufpreis: 389.000 €', 'Garage Kaufpreis 15.000 €\nHaus Kaufpreis 389.000 €',
      'Kaufpreis\n420.000 €\n-7 %\n389.000 €', 'Kaufpreis: 420.000 € -7 % 389.000 €', 'Kaufpreis\n420.000 €\n(− 7,4 %)\n389.000 €', '420.000 €\nPreis gesenkt\n389.000 €', 'Kaufpreis\n420.000 €\nPreis reduziert!\n389.000 €', 'Kaufpreis: 420.000 € neu: 389.000 €', 'Kaufpreis\n389.000 €\n-7 %\n420.000 €',
      'Kaufpreis: 420.000 € 389.000 €', 'Kaufpreis\n420.000 €\n389.000 €', 'Kaufpreis\n389.000 €\n420.000 €', 'Kaufpreis: 389.000 €\nVerkehrswert laut Gutachten: 410.000 €'].map((z) => [z, 389000]),
    ...['In den letzten Jahren wurden rund 120.000 € in die Modernisierung investiert.', 'Seit 2015 wurden über 85.000 € investiert.', 'Die Eigentümer haben 2019 knapp 60.000 € in Bad und Heizung gesteckt.', 'Das Bad wurde 2021 für 28.000 € erneuert.', 'Der Verkehrswert laut Gutachten beträgt 345.000 €.', 'Einmalzahlung: 95.000 €\nMonatliche Rente: 1.250 €',
      'KfW-Förderung bis zu 150.000 € möglich.', 'Unser Rekord 2025: 480.000 €'].map((z) => ['Preis auf Anfrage\n' + z, undefined]),
    ['Preis: VB\nZinsgünstiges Darlehen von bis zu 100.000 € übernehmbar', undefined], ['Zwangsversteigerung\nVerkehrswert: 389.000 €', 389000], ['Preis: VB 389.000 €', 389000], ['Preis (VB): 389.000 €', 389000], ['Preis: VB\n389.000 €', 389000],
  ],
  miete: [
    ['vermietet seit 2019, KM 650 €/Monat', 650], ['KM: 650 €', 650], ['NKM 650 €', 650], ['JNKM: 7.800 €', 650], ['Vermietet für 650 € kalt', 650], ['Seit 2015 vermietet, 650 € kalt + 170 € Nebenkosten', 650], ['650 €/Monat kalt', 650],
    ['Zum Bahnhof sind es 3 km. 650 € Hausgeld im Monat', undefined], ['650 € warm', undefined],
    ['Jahresnettokaltmiete: 24.000 €', 2000], ['Nettokaltmiete p.a.: 24.000 €', 2000], ['Mieteinnahmen (IST) pro Jahr\n24.000 €', 2000], ['24.000 € Jahresnettokaltmiete', 2000], ['Mieteinnahmen: 2.000 € monatlich', 2000],
    ['Kaltmiete (Ist): 750 €', 750], ['Kaltmiete\n750 €\nNebenkosten\n200 €', 750], ['750 €\nKaltmiete\n200 €\nNebenkosten', 750], ['Aktuelle Nettokaltmiete 8.640,00 EUR/Jahr', 720], ['Die monatliche Kaltmiete von 650 Euro ist marktüblich.', 650],
    ['Die Jahreskaltmiete beträgt aktuell 7.800 €.', 650], ['Kaltmiete 650,- Euro', 650], ['Ist-Miete: 12.000 € p.a.', 1000], ['Soll-Miete: 14.400 €/Jahr, Ist-Miete: 12.000 €/Jahr', 1000], ['Rendite 4,5 %, Jahresmiete 18.000 €', 1500],
    ['Mieteinnahmen im Jahr: 18.000 €', 1500], ['Mieteinnahmen pro Jahr\n18.000 €', 1500], ['18.000 €\nMieteinnahmen pro Jahr', 1500], ['Jährliche Mieteinnahmen: 18.000 €', 1500], ['Mieteinnahmen p. a. (Soll): 18.000 €', 1500],
    ['Nettokaltmiete im Monat: 1.500 €', 1500], ['1.500 €\nNettokaltmiete im Monat', 1500], ['Hausgeld: 280 €\nKaltmiete: 650 €', 650], ['Hausgeld 280 € Kaltmiete 650 €', 650], ['Kaltmiete: 650 €, Hausgeld: 280 €', 650], ['Vermietet: Ja\nKaltmiete\n\n650 €', 650],
    ['Nettomieteinnahmen pro Jahr: 18.000 €', 1500], ['Jahresnettomiete (Ist)\n18.000 €\nJahresnettomiete (Soll)\n21.600 €', 1500], ['X-fache: 22,5\nMieteinnahmen (Ist)\n18.000 €', 1500], ['Kaltmiete/Monat: 650 €', 650], ['Mtl. Kaltmiete: 650 €', 650], ['Kaltmiete mtl.: 650 €', 650],
    ['Die Kaltmiete wurde im Jahr 2023 auf 1.150 € erhöht.', 1150], ['Die Nettokaltmiete wurde im Jahr 2022 auf 1.180 € angehoben.', 1180], ['Kaltmiete 1.150 € (zuletzt im Jahr 2023 erhöht)', 1150], ['Indexmiete, Kaltmiete 1.150 €, jährlich angepasst', 1150], ['Nettokaltmiete 1.150 € jährlich steigend', 1150], ['Kaltmiete seit dem Jahr 2021: 1.150 €', 1150],
    ['Kaltmiete: 1.150 € (13.800 € p.a.)', 1150], ['Jahresmiete 13.800 € (1.150 € monatlich)', 1150], ['Kaltmiete (jährlich 13.800 €) monatlich 1.150 €', 1150], ['Staffelmiete: jedes Jahr + 30 €, Kaltmiete aktuell 1.150 €', 1150], ['Kaltmiete 1.150 €. Jährliche Rücklage 900 €.', 1150],
    ['Mieteinnahmen: 13.800 €', 1150], ['Mieteinnahmen Ist\n13.800 €', 1150], ['Ist-Miete: 13.800 €', 1150], ['Nettomiete: 13.800 €', 1150], ['Mieteinnahmen netto kalt: 13.800 €', 1150], ['Kaltmiete 13.800 € bei Vollvermietung', 1150], ['Mieteinnahmen: 13.800 €\nRendite: 4,8 %', 1150], ['X-fache Mieteinnahme: 20,9\nMieteinnahmen (Ist): 13.800 €', 1150],
    ['Mieteinnahmen: 150.000 €', undefined],
  ],
}

for (const [feld, zeilen] of Object.entries(SCHREIBWEISEN)) test(`${zeilen.length} Schreibweisen: ${feld}`, () => {
  for (const [text, soll] of zeilen) {
    const andere = Object.entries(GRUND).filter(([k]) => k !== feld)
    const ist = liesExpose(`Wohnung in Gifhorn\n38518 Gifhorn\n${andere.map(([, [zeile]]) => zeile).join('\n')}\n${text}\nZimmer: 4`)
    for (const [k, wert] of [[feld, soll], ...andere.map(([k, [, wert]]) => [k, wert])]) assert.equal(ist[k], wert, `${JSON.stringify(text)}, ${k}: ${ist[k]} statt ${wert}`)
  }
})

/** Hier gehört das Baujahr zum Haus, auch wenn ein Bauteil danebensteht */
const VOM_HAUS = [
  'Dachgeschosswohnung (Baujahr 1985)', 'Dachgeschosswohnung Baujahr 1985', 'Dachgeschosswohnung, Bj. 1985', 'Dachgeschosswohnung in Bad Düben Baujahr 1985', 'Dachgeschoss-Wohnung Bj. 1985', 'Haus mit Garage (Baujahr 1985)', 'Haus mit Wintergarten (Bj. 1985)', 'Einfamilienhaus mit Einbauküche Baujahr 1985',
  'Haus mit neuer Heizung, Baujahr 1985', 'Haus mit neuer Heizung (Baujahr 1985)', 'Haus mit neuem Dach (Bj. 1985)', 'Haus, neue Fenster, Baujahr 1985', 'Einfamilienhaus - Garage - Baujahr 1985', 'Einfamilienhaus/Garage/Baujahr 1985', 'EFH, 140 m², Garage, Keller, Bj. 1985', '3 Zi., Balkon, Garage, Bj. 1985', '3 Zimmer, Küche, Bad, Garage, Bj. 1985',
  'Garage: ja Baujahr: 1985', 'Garage: 1 Baujahr: 1985', 'Heizungsart: Zentralheizung Baujahr: 1985', 'Heizungsart: Gas-Zentralheizung, Baujahr: 1985', 'Heizung: Gas, Baujahr: 1985, Zimmer: 4', 'Heizung: Zentralheizung - Baujahr: 1985', 'Einbauküche: ja, Baujahr: 1985', 'Dachform: Satteldach, Baujahr: 1985', 'Fenster: Kunststoff, Baujahr: 1985',
  'Zustand: gepflegt, Dach neu, Baujahr 1985', 'Ausstattung: Garage, Keller, Garten, Baujahr 1985', '04849 Bad Düben, Baujahr 1985', '85276 Pfaffenhofen, Baujahr 1985', 'Baujahr: 10/1985', 'Baujahr: 03.1985', 'Bezugsfertig 1985', 'Bezugsfertig seit 1985', 'Jahr der Fertigstellung: 1985', 'Fertigstellungsjahr: 1985', 'Baujahr Haus: 1985, Baujahr Garage: 1990',
]
const VOM_BAUTEIL = [
  'Gasheizung der Firma Buderus, Baujahr 2016.', 'Die Gasheizung von Viessmann (Baujahr 2016) wird jährlich gewartet.', 'Beheizt wird das Haus mit einer Gasbrennwerttherme, Baujahr 2016.', 'Geheizt wird mit einer Wärmepumpe, Bj. 2021.', 'Neue Gastherme, Bj. 2016', 'Heizung: Gasbrennwerttherme, Baujahr 2016', 'Ölbrennwertkessel Bj. 2016',
  'Zur Ausstattung gehören eine Photovoltaikanlage (Baujahr 2020) und eine Wallbox.', 'PV-Anlage 9,8 kWp, Baujahr 2020', 'Kaminofen, Bj. 2016', 'Der Carport hat Baujahr 2016.', 'Doppelgarage, Baujahr 2016', 'Pelletofen und Solarthermie, Baujahr 2016', 'Wallbox und Solaranlage Baujahr 2015', 'Poolanlage Baujahr 2015', 'Küche Baujahr 2015', 'Einbauküche (Baujahr 2015)', 'Bäder Baujahr 2015', 'Aufzug Baujahr 2015',
  'Die Halle wurde 2015 errichtet.', 'Der Pool wurde 2015 gebaut.', 'Das Gäste- und Poolhaus wurde 2015 errichtet.', 'Das Garagengebäude wurde 2015 erbaut.', 'Die Photovoltaikanlage wurde 2015 errichtet.', 'Die Heizung wurde erneuert, Baujahr 2018', 'Wärmepumpe von Vaillant, Bj. 2021', 'Das Haus hat eine Garage, Baujahr 1999.', 'Das Baujahr liegt vor 1949.', 'Baujahr Kamin: 2015', 'Dach neu, Fenster neu, Baujahr 2018',
]
test('Bauteile haben ein eigenes Baujahr', () => {
  const jahr = (z) => liesExpose(`Angebot in ruhiger Lage\n29221 Celle\nKaufpreis: 300.000 €\nWohnfläche: 140 m²\n${z}`).baujahr
  assert.deepEqual(VOM_HAUS.filter((z) => jahr(z) !== 1985).map((z) => `${z}: ${jahr(z)}`), [])
  assert.deepEqual(VOM_BAUTEIL.filter((z) => jahr(z)).map((z) => `${z}: ${jahr(z)}`), [])
  const haus = ['Baujahr: 1981', 'Das Haus wurde 1981 erbaut.', 'Das Haus wurde 1981 in Massivbauweise errichtet.', 'Erbaut 1981.']
  assert.deepEqual([...VOM_BAUTEIL, 'Heizung: Gastherme, Baujahr: 2016'].flatMap((z) => haus.flatMap((h) => [h + '\n' + z, z + '\n' + h])).filter((z) => jahr(z) !== 1981).map((z) => `${z}: ${jahr(z)}`), [])
})

test('Im Haus ist nur eine Wohnung vermietet: Ihre Miete ist nicht die des ganzen Hauses', () => {
  const haus = (z) => liesExpose(`Zweifamilienhaus zu verkaufen\n38518 Gifhorn\nKaufpreis: 329.000 €\nWohnfläche: 186 m²\n${z}`)
  for (const z of ['Die obere Wohnung ist vermietet, 580 € kalt.', 'Obergeschoss: 88 m², vermietet für 580 € kalt', 'Dachgeschoss: 88 m², KM 580 €']) assert.equal(haus(z).miete, undefined, z)
  assert.equal(haus('Kaltmiete gesamt: 1.240 €').miete, 1240)
})
