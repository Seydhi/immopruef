import { test } from 'node:test'
import assert from 'node:assert/strict'
import { liesExpose } from '../src/lib/expose.ts'

/** Je Warnzeichen: Sätze, bei denen es erscheinen muss, und Sätze, bei denen nicht */
const HINWEISE = {
  erbbau: [['Das Grundstück ist Erbbaurecht.', 'Erbpachtgrundstück', 'Erbbauzins: 1.200 € im Jahr', 'Haus auf Erbpacht'], ['Kein Erbbaurecht.', 'Erbpacht: Nein', 'Eigentumsgrundstück, keine Erbpacht', 'Erbbaurecht: nicht vorhanden', 'Es handelt sich nicht um ein Erbbaurecht.']],
  vermietet: [['Die Wohnung ist vermietet.', 'Vermietet seit 2015', 'Das vermietete Haus bringt gute Einnahmen.', 'Aktuell ist das Objekt vermietet.', 'Vermietet: Ja', 'Nutzung: vermietet', 'Teilvermietet', 'Die Einliegerwohnung ist vermietet.', 'Die Wohnung ist bis 2028 vermietet.', 'Die Wohnung ist seit 2015 an eine ältere Dame vermietet.', 'Wir haben die Wohnung an ein Paar vermietet.', 'Das Obergeschoss haben wir bis 2099 fest vermietet.', 'Bisher vermietet für 650 € kalt'],
    ['Die Ferienwohnung haben wir bis 2023 an Gäste vermietet, seitdem steht sie leer.', 'Bis 2024 hatten wir das Dachgeschoss vermietet.', 'Die Wohnung ist nicht vermietet.', 'Vermietet: Nein', 'Unvermietet', 'Die Einliegerwohnung kann vermietet werden.', 'Das Haus war zuletzt vermietet.', 'Stellplätze können vermietet werden.', 'Die Wohnung wird frei und nicht vermietet übergeben.', 'Lässt sich gut vermieten.', 'Bisher wurde die Wohnung nie vermietet.', 'Wir haben schon viele Wohnungen erfolgreich vermietet.', 'Die Wohnung wurde bis 2025 vermietet.', 'Bisher vermietet, ab Januar bezugsfrei', 'Bis Ende 2025 war die Wohnung vermietet.']],
  wohnrecht: [['Es besteht ein lebenslanges Wohnrecht.', 'Verkauf mit Nießbrauch', 'Niessbrauchrecht der Verkäuferin', 'Wohnungsrecht im Grundbuch eingetragen', 'Verkauf auf Leibrente', 'Das Wohnrecht erlischt erst mit dem Tod der Mutter.', 'Das Wohnrecht wird vor der Übergabe gelöscht.'], ['Kein Wohnrecht eingetragen.', 'Ohne Wohnrecht', 'Wohnrecht: nein', 'Es bestehen keine Wohnrechte.', 'Das Wohnrecht der Mutter ist erloschen.', 'Der Nießbrauch wurde 2024 gelöscht.']],
  denkmal: [['Das Haus steht als Einzeldenkmal unter Schutz.', 'Eingetragenes Baudenkmal', 'Das Gebäude ist ein Kulturdenkmal.', 'Ein Energieausweis ist bei Baudenkmalen nicht erforderlich.', 'Das Haus steht unter Denkmalschutz.', 'Denkmalgeschützte Villa', 'Denkmalschutz: Ja', 'Denkmalimmobilie mit Steuervorteil'], ['Blick auf das Völkerschlachtdenkmal', 'Am Kriegerdenkmal 3', 'Kein Baudenkmal', 'Kein Denkmalschutz.', 'Denkmalschutz: Nein', 'Das Haus steht nicht unter Denkmalschutz.', 'Es besteht kein Denkmalschutz.', 'Denkmalschutzobjekt: Nein']],
  oel: [['Geheizt wird mit Öl, der Kessel ist von 2003.', 'Geheizt wird das Haus mit Heizöl.', 'Ölheizung', 'Öl-Zentralheizung von 1998', 'Wesentliche Energieträger: Öl', 'Energieträger\nHeizöl', 'Befeuerung: Öl', 'Heizungsart: Ölheizung', 'Heizung: Öl', 'Heizung\nÖl', 'Zentralheizung, Öl', 'Öl-Brennwertheizung von 2008', 'Öl-Heizung', 'Heizung: Öl-Zentralheizung', 'Heizung: Zentralheizung (Öl)', 'Beheizt wird das Haus mit Öl.', 'Heizung mit Heizöl', 'Ölbrenner 2005 erneuert'], ['Keine Ölheizung.', 'Energieträger: Gas', 'Ölheizung wurde 2020 durch eine Wärmepumpe ersetzt.', 'Die alte Ölheizung wurde entfernt.', 'Statt der Ölheizung läuft seit 2021 eine Wärmepumpe.', 'Heizung: Gas', 'Die Heizung wurde 2021 von Öl auf Gas umgestellt.', 'Zentralheizung, Ölgemälde im Flur', 'Olivenöl aus eigenem Anbau']],
  nachtspeicher: [['Nachtspeicheröfen', 'Nachtspeicherheizung', 'Geheizt wird mit Nachtspeicheröfen von 1995.', 'Heizungsart: Nachtspeicher'], ['Keine Nachtspeicheröfen', 'Die Nachtspeicheröfen wurden 2019 durch eine Gasheizung ersetzt.', 'Statt der Nachtspeicheröfen gibt es seit 2019 eine Gasheizung.', 'Ölheizung']],
  feuchte: [['Der Keller ist noch feucht.', 'Der Keller ist feucht.', 'Feuchtigkeit im Keller', 'Feuchte Wände im Untergeschoss', 'Schimmel im Bad', 'Es gab einen Wasserschaden.', 'Schimmel oder Feuchtigkeit an der Nordwand', 'Der Keller wurde 2020 gegen Feuchtigkeit abgedichtet.'], ['Weder Feuchtigkeit noch Schimmel sind bekannt.', 'Es gibt weder Schimmel noch Feuchtigkeit.', 'Feuchtraumpaneele im Bad', 'Keine Feuchtigkeit im Keller.', 'Der Keller ist trocken und frei von Feuchtigkeit.', 'Feuchtegeführte Lüftung', 'Lüftung mit Feuchtigkeitssensor', 'Schimmelfrei', 'Kein Schimmel', 'Naturschutzgebiet mit Feuchtwiesen', 'Feuchtigkeitssperre im Keller erneuert', 'Luftfeuchtigkeit wird automatisch geregelt.', 'Schimmel oder Feuchtigkeit sind nicht vorhanden.', 'Feuchtigkeit und Schimmel gibt es nicht.', 'Bodenablauf, falls es einmal feucht wird.', 'Keine Feuchtigkeit, kein Schimmel']],
  sanierung: [['Das Haus muss komplett saniert werden.', 'Das Haus muss in den nächsten Jahren umfassend modernisiert werden.', 'Das Dach muss in den nächsten fünf Jahren erneuert werden.', 'Die Fenster sollten in den kommenden zwei bis drei Jahren ausgetauscht werden.', 'Es muss umfassend modernisiert werden.', 'Das Bad müsste renoviert werden.', 'Böden und Wände müssen renoviert werden.', 'stark renov.-bed.', 'Haus, renovierungsbed., 5 Zimmer', 'sanierungsbed.', 'Sanierungsbedürftiges Haus', 'Renovierungsbedürftig', 'Es besteht Modernisierungsbedarf.', 'Ideal für Handwerker', 'Handwerkerhaus', 'Sanierungsstau', 'Objektzustand: Renovierungsbedürftig', 'Für Bastler', 'Haus mit Garage für Handwerker', 'Haus für Bastler und Handwerker', 'Handwerker aufgepasst!', 'Achtung Handwerker',
    'Es besteht ein erheblicher Instandhaltungsrückstau.', 'Reparaturstau vorhanden', 'Es gibt einen Unterhaltungsstau.', 'Bäder und Elektrik sollten erneuert werden.', 'Die Heizung sollte modernisiert werden.', 'Die Fenster müssen ausgetauscht werden.', 'Das Dach muss erneuert werden.', 'Das Bad ist erneuerungsbedürftig.', 'Die Elektrik ist veraltet.', 'Elektrik veraltet, Fenster gut', 'Das Haus sollte energetisch saniert werden.', 'Die Räume sollten renoviert werden.', 'Das in die Jahre gekommene Haus wartet auf neue Besitzer.', 'Mit etwas handwerklichem Geschick wird daraus ein Schmuckstück.'],
    ['Das Haus muss in den nächsten Jahren nicht saniert werden.', 'Es muss vor dem Einzug nichts renoviert werden.', 'Die Fenster müssen in den nächsten zehn Jahren nicht ausgetauscht werden.', 'Vor dem Einzug muss nur der Mietvertrag geprüft werden, das Haus ist modernisiert.', 'Es besteht kein Instandhaltungsrückstau.', 'Der Energieausweis muss 2028 erneuert werden.', 'Der Mietvertrag muss erneuert werden.', 'Die Rücklage sollte nicht angetastet werden.', 'Die Fenster mussten 2015 ausgetauscht werden.', 'Das Dach muss nicht erneuert werden.', 'An Dach und Fenstern muss nichts erneuert werden.', 'Die Elektrik wurde 2015 erneuert, weil sie veraltet war.', 'Der Termin sollte telefonisch vereinbart werden.', 'Ihr Browser ist veraltet.', 'Sollte das Haus vor dem Einzug renoviert werden, helfen wir gern.', 'Hier muss nichts renoviert werden.', 'Es muss nichts mehr saniert werden.', 'Das Haus muss nicht saniert werden.', 'Muss Ihr Haus saniert werden? Wir helfen.', 'Das Dach musste 2015 saniert werden.', 'Kein Sanierungsstau.', 'Kein Renovierungsbedarf', 'Von Handwerkern saniert', 'Ohne Renovierungsstau', 'Es besteht kein Modernisierungsbedarf.', 'Sanierungsbedarf: Nein', 'Garage mit Werkbank, ideal für Hobbyhandwerker', 'Die Werkstatt ist ein Paradies für Bastler.', 'Hobbyraum für Bastler', 'Die Halle ist ideal für Handwerker.', 'Der Keller bietet Platz für Bastler.']],
  asbest: [['Das Dach ist mit Eternit gedeckt.', 'Asbesthaltige Platten an der Garage', 'Asbest', 'Die Eternitplatten müssen entsorgt werden.', 'Der Asbest wurde noch nicht entfernt.'], ['Asbestfrei', 'Kein Asbest', 'Frei von Asbest', 'Asbestfreie Eternitplatten', 'Asbest: nein', 'Asbest wurde 2010 fachgerecht entfernt.', 'Das Asbestdach wurde 2010 entsorgt.']],
  hochwasser: [['Lage im Überschwemmungsgebiet', 'Hochwasser 2021 im Keller', 'Das Haus war vom Hochwasser betroffen.', 'Hochwasser gab es hier zuletzt 2013.'], ['Hochwasserfrei', 'Hochwassersicher gebaut', 'Kein Hochwassergebiet', 'Liegt außerhalb des Überschwemmungsgebiets.', 'Keine Hochwassergefahr', 'Hochwasserfreie Lage', 'Vor Hochwasser geschützt', 'Hochwasser gab es hier nie.', 'Hochwasser gab es hier noch nicht.']],
  versteigerung: [['Zwangsversteigerung am Amtsgericht', 'Teilungsversteigerung', 'Das Haus wird im Wege der Zwangsversteigerung verkauft.', 'Zwangsversteigerung, Termin am 12.03.2027', 'Zwangsversteigerungsobjekt'],
    ['Keine Zwangsversteigerung', 'Es handelt sich nicht um eine Zwangsversteigerung.', 'Zwangsversteigerung vermeiden: Wir helfen Ihnen.', 'Hilfe bei drohender Zwangsversteigerung', 'Droht Ihnen die Zwangsversteigerung? Rufen Sie uns an.', 'Verkauf statt Zwangsversteigerung', 'So wenden Sie die Zwangsversteigerung ab.']],
  bieter: [['Verkauf im Bieterverfahren', 'Verkauf gegen Gebot', 'Zuschlag beim Höchstgebot'], ['Kein Bieterverfahren', 'Der Verkauf erfolgt nicht im Bieterverfahren.']],
  umlage: [['Eine Sonderumlage ist beschlossen.', 'Sonderumlage: 5.000 €', 'Für 2027 ist eine Sonderumlage geplant.'], ['Eine Sonderumlage ist weder beschlossen noch geplant.', 'Sonderumlagen sind derzeit weder geplant noch beschlossen.', 'Keine Sonderumlage geplant.', 'Sonderumlagen sind nicht geplant.', 'Sonderumlage: keine', 'Es sind keine Sonderumlagen beschlossen.', 'Sonderumlagen stehen nicht an.']],
  verkauft: [['Die Wohnung ist leider schon verkauft.', 'Dieses Haus ist bereits verkauft.', 'Aktuell reserviert', 'Derzeit reserviert', 'Status: reserviert', 'Das Objekt ist reserviert.', 'Das Haus mit Garage ist bereits verkauft.',
    'Dieses Objekt ist zur Zeit leider nicht verfügbar.', 'Dieses Angebot ist nicht mehr verfügbar.', 'Dieses Haus haben wir verkauft.', 'Diese Immobilie haben wir bereits erfolgreich vermittelt.', 'Kaufpreis:\nVERKAUFT'],
    ['Haus 1 ist bereits verkauft, angeboten wird hier Haus 2.', 'Wohnung 3 ist bereits verkauft.', 'Haus A ist schon reserviert.', 'Einheit Nr. 4 ist bereits verkauft.', 'Die Doppelhaushälfte nebenan ist bereits verkauft.', 'Das Nachbargrundstück ist bereits verkauft.', 'Die andere Hälfte ist bereits verkauft.', 'Zwei von acht Wohnungen sind bereits verkauft.', 'Die Nachbarwohnung ist schon verkauft.', 'Der zweite Stellplatz ist bereits verkauft.', 'Das Haus ist noch nicht verkauft.', 'Wir haben schon viele Häuser verkauft.',
      'Diese Funktion ist zur Zeit leider nicht verfügbar.', 'Der Grundriss ist nicht verfügbar.', 'Diese Wohnung ist ab sofort verfügbar.', 'Dieses Haus haben wir 2015 gebaut und wird nun verkauft.', 'Dieses Haus verkaufen wir exklusiv.', 'Über 1.200 verkaufte Immobilien']],
  teileigentum: [['Verkauft wird Teileigentum.', 'Das Dachgeschoss ist Teileigentum'], ['Kein Teileigentum']],
}
/** Je Angabe: Sätze, in denen sie steht, und Sätze, in denen sie fehlt */
const DA = {
  energie: [['Für das Haus ist wegen des Denkmalschutzes kein Energieausweis erforderlich.', 'Kein Energieausweis nötig (Baudenkmal)', 'Es ist kein Energieausweis vorgeschrieben.', 'Das Haus ist von der Energieausweispflicht befreit.', 'Es besteht keine Pflicht zum Energieausweis.', 'Endenergiebedarf: 120 kWh/(m²*a)', 'Energieverbrauchskennwert 98,5 kWh/m²a', 'Energieklasse C', 'Energieeffizienzklasse: C', 'Energiekennwert 120 kWh/(m²·a)', 'Endenergieverbrauch\n143,5 kWh/(m²*a)', 'Bedarfsausweis, 210,4 kWh/(m²a), Klasse G', 'Ein Energieausweis ist nicht erforderlich.', 'Ein Energieausweis ist für das Baudenkmal nicht vorgeschrieben.', 'Ein Energieausweis wird wegen Denkmalschutz nicht benötigt.', 'Effizienzklasse: E', 'Bedarfsausweis, 145 kWh, Klasse E', 'EA-V, 112 kWh, Gas, Bj. 1978, E', 'Energiekennwert 145', 'Endenergiebedarf: 145', 'Endenergieverbrauch\n143,5',
    'Energieausweis\nlaut Gesetz nicht erforderlich', 'Energieausweis\nEs besteht keine Pflicht (Baudenkmal)', 'Für das denkmalgeschützte Gebäude besteht keine Ausweispflicht.', 'Energieausweis\nentfällt wegen Denkmalschutz', 'Energieausweis\nDieses Gebäude unterliegt nicht den Anforderungen des GEG', 'Das Gebäude ist von der Pflicht zum Energieausweis befreit.',
    'Ein Energieausweis muss nicht vorgelegt werden, weil das Haus unter Denkmalschutz steht.', 'Befreit von der Energieausweispflicht', 'Das Haus braucht als Baudenkmal keinen Energieausweis.'],
    ['Energieausweis\nliegt nicht vor', 'Energieausweis\nKeine Angabe', 'Energieausweis\nHaustiere\nnicht erlaubt', 'Energieausweis\nProvision\nnicht erforderlich', 'Der Energieausweis wird nachgereicht.\nEine Anmeldung ist nicht erforderlich.', 'Es besteht keine Pflicht zur Renovierung.', 'Es liegt noch kein Energieausweis vor.', 'Kein Energieausweis vorhanden, wird erstellt', 'Der Stromverbrauch liegt bei 3.000 kWh im Jahr.', 'Photovoltaik mit 9 kWp und 10 kWh Speicher', 'Energieausweis vorhanden', 'Ein Haus der Extraklasse', 'Energiebedarf im Blick: 24 Stunden Beratung', 'Der Energieausweis liegt bei der Besichtigung vor.', 'Energieausweis: in Vorbereitung', 'Energieeffizienzklasse: nicht angegeben']],
  heizung: [['Die Heizung ist wohl vor 8 Jahren neu gekommen.', 'Die Heizung wurde vor 5 Jahren erneuert.', 'Heizung: vor 3 Jahren neu', 'Neue Heizung vor zwei Jahren.', 'Vor 5 Jahren wurde die Gastherme getauscht.', 'Die Therme haben wir letztes Jahr getauscht.', 'Bei der Sanierung im Jahr 2001 wurden Dach, Fenster, Fassade, Elektrik und die Gas-Zentralheizung erneuert.', '2001 erhielt das Haus neue Fenster, neue Bäder, eine neue Elektrik und eine Gasheizung.', 'Das Haus wurde 1996 umfassend saniert. Dabei wurden Dach, Elektrik und Heizung erneuert.', 'Die Heizung stammt noch aus dem Baujahr.', 'Gasheizung (2018)', 'Heizung Bj. 2018', 'Heizung aus 2018', 'Brennwertheizung von 2018', 'Baujahr Heizung: 2018', 'Neue Heizung 2018', 'Fernwärme', '2018 wurde die Heizung erneuert.', 'Anlagentechnik Baujahr\n2018', 'Wärmepumpe (Einbau 2022)', 'Die Gastherme stammt aus dem Jahr 2012.', 'Die Gasheizung ist 8 Jahre alt.', 'Die Heizung ist ca. 10 Jahre alt.', 'Heizung 5 Jahre alt', 'Ölbrenner 2005 erneuert', '2018: Fenster, Heizung, Bad', '2018 neue Fenster und Heizung', 'Baujahr 1978, Heizung Bj. 1978', 'Baujahr: 1978\nHeizung: Gastherme, Baujahr: 2016', 'Errichtet wurde es 1978, 2020 kam eine neue Gastherme hinzu.', 'Baujahr 1978, 2020 neue Heizung.', 'Das Haus wurde 1978 gebaut, 2019 wurde die Heizung erneuert.'],
    ['Vor 8 Jahren haben wir das Haus gekauft. Es hat eine Gasheizung.', 'Gasheizung, gekauft haben wir vor 8 Jahren.', 'Vor 5 Jahren wurde das Bad erneuert, geheizt wird mit Gas und einer Gasheizung.', 'Die Heizung wird vor dem Verkauf gewartet.', 'Das Haus mit Gasheizung haben wir vor 8 Jahren gekauft.', 'Das Bad wurde 2016 saniert. Geheizt wird mit einer Gasheizung.', 'Fenster und Bäder wurden 2016 erneuert, dazu gibt es einen Kaminofen und eine Gasheizung.', 'Fenster 2018, Heizung älter', 'Das Haus von 1978 hat eine Gasheizung.', 'Baujahr 1978, Gas-Zentralheizung', 'Baujahr: 1978 Heizung: Gas', 'Heizungsart: Zentralheizung Baujahr: 1978', 'Bad 2016 saniert, Gasheizung', 'Gasheizung', 'Haus mit Gasheizung, Fenster 2015 erneuert', 'Zentralheizung, 1978 gebaut']],
  ruecklage: [['Rücklage: 45.000 €', 'Instandhaltungsrücklage: ca. 120.000 EUR', 'Die Rücklage beträgt 45.000 Euro.', 'Erhaltungsrücklage\n45.000 €', '45.000 € Rücklage', 'Die Instandhaltungsrücklage der Eigentümergemeinschaft belief sich zum 31. Dezember 2025 auf 62.300 €.', 'Stand der Rücklage per 31.12.2025\n62.300 €', 'Erhaltungsrücklage (Stand 12/2025)\n62.300 €'],
    ['Zuführung zur Rücklage: 45 € im Monat', 'Rücklage vorhanden', 'Rücklage vorhanden, Kaufpreis 298.000 €', 'Die Rücklage ist gut gefüllt. Der Kaufpreis beträgt 298.000 €.', 'Rücklage auf Anfrage, Stellplatz 12.000 €', 'Rücklage vorhanden. Die Garage kostet zusätzlich 25.000 €.', 'Monatliche Zuführung zur Rücklage 1.150 € für das ganze Haus']],
  protokolle: [['Die Niederschriften der Eigentümerversammlungen senden wir gern zu.', 'Die Protokolle der letzten Versammlungen liegen vor.', 'Versammlungsprotokolle ab 2022', 'WEG-Protokolle liegen vor', 'Die Eigentümerprotokolle senden wir gern zu.', 'Protokolle\nvorhanden'], ['Unterlagen auf Anfrage', 'Die Trocknungsprotokolle liegen vor.', 'Übergabeprotokoll', 'Das Messprotokoll der Heizung liegt vor.']],
  dach: [['Das Flachdach wurde 2016 neu abgedichtet, die Fenster stammen aus den Jahren 1997 und 2010.', 'Reetdach 2013 neu eingedeckt, Fenster 2010 (Holz)', 'Dacheindeckung 2010, Fenster 2012', 'Bei der Sanierung wurden 2013 das Schieferdach neu gedeckt, die Fenster nach altem Vorbild erneuert und eine Gasheizung eingebaut.', 'Dach und Fenster sind aus dem Baujahr 1978.', 'Dach und Fenster stammen noch aus dem Baujahr.',
    'Das Haus wurde 1996 umfassend saniert. Dabei wurden Dach, Fenster, Elektrik und Bäder erneuert.', 'Das Dachgeschoss wurde 2003 ausgebaut. Dabei wurden Dach, Dämmung und alle Fenster erneuert.', 'Dach 2015 neu gedeckt, Fenster 2010 erneuert', 'Das Dach wurde 2015 erneuert. Die Fenster stammen aus 2010.', 'Neue Fenster (2010), neues Dach (2015)', 'Dach und Fenster 2015', 'Dach und Fenster sind 5 Jahre alt.',
    'Baujahr: 1978\nDach und Fenster sind aus dem Baujahr 1978.', 'Gastherme von 2014, Fenster 2009, Dach original', 'Dach und Fenster sind noch im Originalzustand.', 'Fenster original, Dach 2015 neu gedeckt',
    'Dach und Fenster befinden sich überwiegend im Zustand des Baujahres.', 'Baujahr: 2001\nDach, Fenster: Baujahr 2001', 'Baujahr: 2001\nDach und Fenster: 2001', 'Baujahr: 2001\nDach & Fenster (2001)', 'Dach und Fenster sind so alt wie das Haus.', 'Dach und Fenster wurden vor 8 Jahren erneuert.', 'Das Dach wurde vor 5 Jahren neu gedeckt, die Fenster vor 10 Jahren getauscht.'], ['Schöne Originalfenster und ein Dach mit Gauben', 'Der Dachboden hat noch die originalen Dielen, Fenster 2010', 'Garagendach 2015 erneuert, Fenster 2010', 'Vordach 2015, Fenster 2010', 'Das Bad wurde 2016 saniert. Dach und Fenster sind gepflegt.', 'Fenster 2018 erneuert, Dach älter', 'Haus Baujahr 1978, Dach und Fenster gepflegt', 'Dach 2015 neu gedeckt', 'Fenster 2010', 'Dachgeschoss 2015 ausgebaut, Fenster 2010 erneuert', 'Neues Dach und neue Fenster']],
  adresse: [['Musterstraße 5, 38518 Gifhorn', 'Musterstraße 5\n38518 Gifhorn', 'Am Markt 3, 38518 Gifhorn', 'Lange Str. 12a\n38518 Gifhorn'], ['Die Adresse erhalten Sie auf Anfrage.', 'Musterstraße, 38518 Gifhorn']],
}
const JA = ['Musterstraße 5', 'Berliner Straße 12', 'Lange Str. 12a', 'Lange Straße 3 b', 'Braunschweiger Str. 7', 'Am Markt 3', 'An der Mühle 14', 'Alte Dorfstraße 1', 'Auf dem Berg 9', 'Carl-Benz-Straße 21', 'Carl-Benz-Str. 21', 'Dr.-Hans-Meyer-Weg 4', 'Hauptstr. 5', 'Hauptstrasse 5', 'Lindenallee 17', 'Ludwigsplatz 2', 'Kirchgasse 8', 'Unter den Linden 77', 'Im Winkel 6', 'Zum Bahnhof 11', 'Rosenweg 5-7', 'Rosenweg 5 – 7', 'Rosenweg 5/7', 'Hinter der Kirche 2', 'Alter Postweg 33', 'Neue Straße 4', 'Mühlenkamp 12', 'Am Alten Sportplatz 5', 'Bei der Kirche 1', 'Ostring 40', 'Breite Straße 100', 'St.-Georg-Straße 9', 'Karl-Marx-Allee 90a', 'BERLINER STRASSE 12', 'Schloßstraße 5', 'Mittelstraße 5, Hinterhaus', 'Sonnenhang 3', 'Obere Bachstraße 15', 'Zur Alten Schmiede 3', 'Eichenhain 6']
const NEIN = ['Musterstraße', 'Ruhige Wohnstraße', 'Zimmer 5', 'Am Wochenende', 'Haus Nr. 5', 'Etage 3', 'Objekt 12', 'Garten 500', 'Supermarkt 5 Min.', 'Bahnhof 8 Minuten', 'Spielplatz 200 m', 'Marktplatz 300 Meter', 'Stadtpark 1 km', 'Golfplatz 5 km', 'Wochenmarkt 5-10 Min.', 'Bahnhof 12 Gehminuten', 'Stellplatz 1', 'Tiefgaragenstellplatz 2']

const KOPF = 'Einfamilienhaus zu verkaufen\n', ECK = '\nKaufpreis: 349.000 €\nWohnfläche: 140 m²\n'
const falsch = (tabelle, text, hat) => Object.entries(tabelle).flatMap(([id, [ja, nein]]) => [
  ...ja.filter((s) => !hat(liesExpose(text(id, s)), id)).map((s) => `${id} fehlt: ${s}`),
  ...nein.filter((s) => hat(liesExpose(text(id, s)), id)).map((s) => `${id} zu Unrecht: ${s}`),
])

test('Warnzeichen: was im Angebot steht, und was es ausschließt', () => {
  assert.deepEqual(falsch(HINWEISE, (_, s) => KOPF + '38518 Gifhorn' + ECK + s, (a, id) => a.hinweise.some((h) => h.id === id)), [])
})
test('Zu jedem Hinweis steht die Stelle aus dem Angebot', () => {
  const stelle = (id, s) => liesExpose(KOPF + '38518 Gifhorn' + ECK + s).hinweise.find((h) => h.id === id)?.stelle
  for (const [id, text, soll] of [
    ['umlage', 'Der Aufzug ist neu. In der Versammlung wurde über eine Sonderumlage gesprochen. Der Keller ist trocken.', 'In der Versammlung wurde über eine Sonderumlage gesprochen.'],
    ['oel', 'Ausstattung\nWesentlicher Energieträger\nHeizöl\nKeller', 'Wesentlicher Energieträger Heizöl'], ['oel', 'Geheizt wird mit Öl, der Kessel ist von 2003', 'Geheizt wird mit Öl, der Kessel ist von 2003'],
    ['vermietet', 'Die Wohnung im 3. OG mit ca. 74 m² ist seit Mai 2019 vermietet. Der Balkon zeigt nach Süden.', 'Die Wohnung im 3. OG mit ca. 74 m² ist seit Mai 2019 vermietet.'], ['vermietet', 'Vermietet: Ja', 'Vermietet: Ja'],
    ['verkauft', 'Status: reserviert', 'Status: reserviert'], ['verkauft', 'Das Haus ist bereits verkauft. Rufen Sie uns an.', 'Das Haus ist bereits verkauft.'],
    // Steht dort nur dasselbe wie in der Überschrift, wäre es doppelt
    ['vermietet', 'Vermietet', undefined], ['oel', 'Ölheizung', undefined],
  ]) assert.equal(stelle(id, text), soll, text)
  // Lange Sätze enden an einem ganzen Wort
  const lang = stelle('denkmal', 'Das um 1890 im Auftrag eines Kaufmanns errichtete und über Jahrzehnte von derselben Familie bewohnte Gebäude steht als Einzeldenkmal unter Schutz, weshalb Veränderungen an Fassade, Dach und Fenstern vorher mit der zuständigen Behörde abgestimmt werden müssen und dafür Fristen gelten.')
  assert.match(lang, /^… .* steht als Einzeldenkmal unter Schutz, .* …$/)
  assert.ok(lang.length <= 170, String(lang.length))
  assert.equal(stelle('verkauft', 'Garten'), undefined)
  assert.equal(liesExpose('Reserviert!\n' + KOPF + '38518 Gifhorn' + ECK).hinweise[0].stelle, 'Reserviert!')
})
test('Ein ganzer Satz sagt mehr als ein Wort aus der Tabelle', () => {
  const stelle = (id, s) => liesExpose(KOPF + '38518 Gifhorn' + ECK + s).hinweise.find((h) => h.id === id)?.stelle
  assert.equal(stelle('sanierung', 'Zustand\nsanierungsbedürftig\nDas Haus befindet sich insgesamt in einem sanierungsbedürftigen Zustand.'), 'Das Haus befindet sich insgesamt in einem sanierungsbedürftigen Zustand.')
  assert.equal(stelle('sanierung', 'Zustand: sanierungsbedürftig'), 'Zustand: sanierungsbedürftig')
  // Der Strich vor einem Stichpunkt gehört nicht zum Text
  for (const strich of ['- ', '• ', '– ', '✓ ']) assert.equal(stelle('denkmal', strich + 'Denkmalgeschütztes Gebäude mit viel Charakter'), 'Denkmalgeschütztes Gebäude mit viel Charakter')
})
test('Das Jahr über einer Liste gilt für jeden Punkt darunter', () => {
  const da = (s) => liesExpose(KOPF + '38518 Gifhorn' + ECK + 'Baujahr: 1975\n' + s).da.filter((d) => ['heizung', 'dachjahr', 'fensterjahr'].includes(d)).sort().join(' ')
  const alle = 'dachjahr fensterjahr heizung'
  for (const [s, soll] of [
    ['Modernisierungen 2019:\n- neue Heizung\n- neue Fenster\n- Dach neu gedeckt', alle], ['Kernsanierung 1996/1997:\n-neue Dacheindeckung\n-Einbau neuer Türen und Fenster\n-Einbau Gaszentralheizung', alle],
    ['Sanierung 2015:\nHeizung erneuert\nFenster ausgetauscht\nDach gedeckt', alle], ['2019\n• neue Heizung\n• neue Fenster', 'fensterjahr heizung'], ['Folgende Arbeiten wurden 2018 erledigt:\n- Austausch der Fenster\n- Bad neu', 'fensterjahr'],
    ['Das Haus wurde 1985 umfassend renoviert. In diesem Zuge wurden neue Fenster und eine neue Heizung eingebaut.', 'fensterjahr heizung'], ['1988 kam ein Anbau dazu. In diesem Zusammenhang erhielt das Haus ein neues Dach.', 'dachjahr'],
    // Hier sagt das Jahr nichts über die Heizung
    ['Letzte Modernisierung: 2015\nHeizungsart: Zentralheizung\nFenster: Kunststoff', ''], ['Letzte Modernisierung:\n2015\nHeizungsart:\nZentralheizung', ''], ['Baujahr 1975:\n- Gasheizung\n- Fenster aus Holz', ''], ['Verfügbar ab 2027:\n- Gasheizung', ''],
    ['Modernisierungen 2019:\n- neues Bad\nDie Heizung läuft mit Gas.', ''], ['Sanierung 2015:\nHeizung: Gas\nFenster: Holz', ''], ['Das Haus wurde 1975 gebaut. In diesem Zuge entstand auch die Heizung.', ''],
  ]) assert.equal(da(s), soll, s)
})
test('Ein protokollierter Kaufvertrag ist kein Protokoll der Eigentümerversammlung', () => {
  const da = (s) => liesExpose('Eigentumswohnung\n38518 Gifhorn' + ECK + s).da.includes('protokolle')
  assert.ok(!da('Die Courtage ist mit Abschluss eines protokollierten Kaufvertrags fällig.'))
  assert.ok(!da('Die Protokollierung beim Notar ist im Mai möglich.'))
  assert.ok(da('Die Protokolle der letzten drei Jahre liegen vor.'))
})
test('Nach „391 €.“ endet der Satz', () => {
  const h = liesExpose(KOPF + '38518 Gifhorn' + ECK + 'Aktuell ist das Haus vermietet und bringt eine Kaltmiete von 391 €. Dies ist eine sehr gute Möglichkeit für alle, die ihr Geld auf lange Sicht sicher anlegen möchten.').hinweise.find((x) => x.id === 'vermietet')
  assert.equal(h.stelle, 'Aktuell ist das Haus vermietet und bringt eine Kaltmiete von 391 €.')
})
test('„Verkauft“ am Ende der Überschrift', () => {
  const weg = (titel) => liesExpose(titel + '\n38518 Gifhorn\nKaufpreis: 300.000 €\nWohnfläche: 120 m²\nBaujahr: 1978').hinweise.find((h) => h.id === 'verkauft')
  for (const t of ['Doppelhaushälfte, sehr gepflegt – VERKAUFT', 'Reihenhaus mit Garten (reserviert)', 'Einfamilienhaus mit Garten | verkauft', 'Bungalow mit Garage - RESERVIERT!', 'Startseite » Immobilien » Doppelhaushälfte mit Garten – bereits verkauft']) assert.ok(weg(t), t)
  assert.equal(weg('Doppelhaushälfte, sehr gepflegt – verkauft').stelle, 'Doppelhaushälfte, sehr gepflegt – verkauft')
  // Weiter unten zählt es nur mit der Beschriftung davor
  const unten = (angabe) => liesExpose(KOPF + '38518 Gifhorn' + ECK + 'Das Haus liegt ruhig am Ende einer kleinen Straße. '.repeat(20) + '\n' + angabe).hinweise.map((h) => h.id)
  assert.deepEqual([unten('Kaufpreis:\nVERKAUFT'), unten('Status\nreserviert'), unten('Verkauft')], [['verkauft'], ['verkauft'], []])
  for (const t of ['Neubau am Lindenhof – 75 % verkauft', 'Doppelhaus am Park\nHaus 1 – verkauft\nHaus 2 – frei', 'Einfamilienhaus, von privat verkauft', 'Einfamilienhaus – wird von privat verkauft']) assert.equal(weg(t), undefined, t)
})
test('Menüpunkte und Links zu Ratgebern sagen nichts über das Angebot', () => {
  const ANGEBOT = 'Einfamilienhaus mit Garten\n38518 Gifhorn\nKaufpreis: 349.000 €\nWohnfläche: 140 m²\nBaujahr: 1978\n', ids = (t) => liesExpose(t).hinweise.map((h) => h.id)
  for (const wort of ['Erbpacht', 'Zwangsversteigerungen', 'Denkmalgeschützte Immobilien', 'Vermietete Objekte', 'Erbbaurecht einfach erklärt', 'Hochwasserschutz', 'Leibrente', 'Bieterverfahren', 'Sanierungsbedürftige Immobilien']) {
    assert.deepEqual(ids(`Zum Inhalt springen\nAngebote\nImmobilie bewerten\nImmobilien verkaufen\nTipps\n${wort}\nErbschaftssteuer bei Immobilien\nVermietung\nÜber uns\nKontakt\n${ANGEBOT}`), [], 'oben: ' + wort)
    assert.deepEqual(ids(`${ANGEBOT}Provisionsfrei\nKontakt\nRatgeber\n${wort}\nNewsletter\nImpressum\nDatenschutz`), [], 'unten: ' + wort)
    assert.deepEqual(ids(`Kaufangebote ${wort} Finanzierung\n${ANGEBOT}`), [], 'in einer Zeile: ' + wort)
  }
  // Stichworte in der Liste der Angaben zählen weiter, auch wenn das Menü direkt daneben steht
  for (const [id, liste] of [['vermietet', 'Ausstattung\nBalkon\nKeller\nVermietet\nEinbauküche'], ['sanierung', 'Zustand\nRenovierungsbedürftig'], ['denkmal', 'Denkmalschutz\nJa'], ['erbbau', 'Grundstück\n640 m²\nErbpacht'], ['oel', 'Wesentlicher Energieträger\nÖl']]) {
    assert.deepEqual(ids(`${ANGEBOT}${liste}\nKontakt\nNewsletter\nImpressum\nDatenschutz`), [id], liste)
    assert.deepEqual(ids(`Angebote\nÜber uns\nKontakt\n${ANGEBOT}${liste}\nMerken\nKontakt\nFinanzierung`), [id], liste)
  }
  assert.deepEqual(ids('Startseite\nAngebote\nKontakt\nVermietete Eigentumswohnung in Gifhorn\nMerken\nKontakt\nFinanzierung\n38518 Gifhorn\nKaufpreis: 149.000 €\nWohnfläche: 60 m²\nBaujahr: 1978'), ['vermietet'])
})
test('Angaben, die im Angebot stehen oder fehlen', () => {
  assert.deepEqual(falsch(DA, (id, s) => KOPF + (id === 'adresse' ? s : '38518 Gifhorn') + ECK + s.replace(/38518.*/, ''), (a, id) => a.da.includes(id)), [])
})
test('Straße mit Hausnummer, vor, über oder hinter Postleitzahl und Ort', () => {
  const FORMEN = [(s) => `${s}\n38518 Gifhorn`, (s) => `${s}, 38518 Gifhorn`, ...[', ', ' - ', ' – ', ' | ', ' · ', ' (Kästorf), ', ', Kästorf, '].map((t) => (s) => `38518 Gifhorn${t}${s}`)]
  for (const form of FORMEN) for (const [l, soll] of [[JA, true], [NEIN, false]]) for (const s of l) {
    const a = liesExpose(KOPF + form(s) + ECK)
    assert.deepEqual([a.da.includes('adresse'), a.plz, a.ort], [soll, '38518', 'Gifhorn'], form(s))
  }
})

test('Bauvorhaben: Energiestandard, Baubeschreibung und Festpreis', () => {
  const PLAN = {
    energie: [['KfW-Effizienzhaus 40', 'Effizienzhaus 55', 'KfW 40 Standard', 'KfW-40-Haus', 'Wir bauen als Passivhaus.', 'Energiestandard: EH 40', 'Energieeffizienzklasse A+'], ['Energieausweis folgt', 'Gute Dämmung', 'Fußbodenheizung']],
    baubeschreibung: [['Die Bau- und Leistungsbeschreibung senden wir Ihnen gern zu.', 'Baubeschreibung auf Anfrage', 'Details stehen in der Bauleistungsbeschreibung.', 'Bau-/Leistungsbeschreibung liegt vor', 'laut Leistungsbeschreibung'], ['Objektbeschreibung', 'Lagebeschreibung']],
    festpreis: [['18 Monate Festpreisgarantie', 'Wir bauen zum garantierten Festpreis.', 'Preisgarantie: 12 Monate', 'Festpreisbindung 15 Monate', 'Festpreis'], ['Preis verhandelbar', 'Kein Festpreis']],
  }
  const naechstes = new Date().getFullYear() + 1
  for (const bau of ['Kaufpreis zzgl. Grundstück\n', `Baujahr: ${naechstes}\n`]) assert.deepEqual(falsch(PLAN, (_, s) => KOPF + '38518 Gifhorn' + ECK + bau + s, (a, id) => a.da.includes(id)), [], bau)
  // Bei einem fertigen Haus ersetzt der Standard den Energieausweis nicht
  assert.deepEqual(PLAN.energie[0].slice(0, 5).filter((s) => liesExpose(KOPF + '38518 Gifhorn' + ECK + 'Baujahr: 2016\n' + s).da.includes('energie')), [])
})

test('Straße und Hausnummer des Hauses irgendwo im Text, nicht die des Büros', () => {
  const JA = ['Das Haus liegt in der Turmalinstraße 18, einer ruhigen Seitenstraße.', 'Das Haus steht im Birkenweg 7.', 'Die Wohnung befindet sich Am Mühlenbach 12.', 'Sie finden das Haus im Birkenweg 7.', 'Straße: Birkenweg 7', 'Straße Birkenweg 7', 'Straße\nBirkenweg 7', 'Adresse: Birkenweg 7', 'Straße, Hausnummer: Birkenweg 7', 'Straße / Nr.\nBirkenweg 7', 'Objektanschrift: Birkenweg 7, Gifhorn', 'Anschrift\nBirkenweg 7']
  const NEIN = ['Beispiel Immobilien\n38518 Gifhorn, Birkenweg 7\nTelefon: 05371 12345', 'Kontakt\n38518 Gifhorn, Birkenweg 7', 'Beispiel Immobilien GmbH, 38518 Gifhorn, Birkenweg 7', 'Der Supermarkt liegt in 38518 Gifhorn, Am Markt 3.', 'Unser Büro liegt in der Turmalinstraße 18.', 'Der Bahnhof liegt an der Bahnhofstraße 1.', 'Die Grundschule befindet sich in der Schulstraße 4.', 'Besichtigung nach Absprache. Beispiel Immobilien, Birkenweg 7, 38518 Gifhorn', 'Kontakt\nBeispiel Immobilien\nStraße: Birkenweg 7\n38518 Gifhorn', 'Anbieter\nFrau Beispiel\nAdresse: Birkenweg 7\nTelefon: 05371 12345', 'Straße\nHausnummer\nPLZ', 'Das Haus liegt in einer ruhigen Straße.', 'Das Haus liegt 5 Minuten von der Schulstraße 4 entfernt.']
  const adresse = (s) => liesExpose(s).da.includes('adresse')
  assert.deepEqual(JA.filter((s) => !adresse(KOPF + '38518 Gifhorn' + ECK + s)), [])
  assert.deepEqual(NEIN.filter((s) => adresse(KOPF + '38518 Gifhorn' + ECK + s)), [])
  // „Kontakt“ ist hier nur der letzte Menüpunkt über dem Titel
  assert.ok(adresse('Startseite\nHäuser in Salzgitter\nKontakt\nEinfamilienhaus zu verkaufen\nBirkenweg 9, 38518 Gifhorn' + ECK))
  // Die Straße steht unter dem Ort
  assert.ok(adresse(KOPF + '38518 Gifhorn, Kästorf\nBirkenweg 7' + ECK))
  assert.ok(adresse(KOPF + '38518 Gifhorn\nBirkenweg 7' + ECK))
  assert.ok(!adresse(KOPF + '38518 Gifhorn' + ECK + 'Beispiel Immobilien\n38518 Gifhorn\nBirkenweg 7\nTelefon: 05371 12345'))
})
