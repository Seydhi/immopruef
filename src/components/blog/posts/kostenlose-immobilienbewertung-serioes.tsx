import { PREIS } from '../../../lib/preise'

export default function KostenloseImmobilienbewertungSerioes() {
  return (
    <>
      <p>Für eine kostenlose Immobilienbewertung brauchen Sie weder Makler noch Telefonnummer. In Hessen und Nordrhein-Westfalen stellen die amtlichen Gutachterausschüsse Preisrechner kostenlos ins Netz. Sie rechnen mit echten Kaufverträgen, nicht mit Angebotspreisen. Berlin hat eine ähnliche Abfrage. Niedersachsen und Hamburg verlangen 20 bis 31 € je Wert.</p>
      <p>Bei den Gratis-Rechnern von Portalen und Maklern zahlen Sie dagegen oft mit Ihren Kontaktdaten. Hier finden Sie alle amtlichen Rechner, ein Beispiel zum Nachrechnen und die Grenzen beider Wege.</p>

      <h2>Diese amtlichen Preisrechner gibt es</h2>
      <p>Von jedem Kaufvertrag über eine Immobilie bekommt der Gutachterausschuss eine Abschrift (<a href="https://www.gesetze-im-internet.de/bbaug/__195.html" target="_blank" rel="noopener noreferrer">§ 195 BauGB</a>). Einige Länder machen daraus einen Preisrechner für alle. Im Dezember 2026 haben wir diese Angebote gefunden:</p>
      <table role="table" className="karten-handy">
              <thead role="rowgroup">
                <tr role="row"><th role="columnheader">Land</th><th role="columnheader">Angebot</th><th role="columnheader">Kosten</th><th role="columnheader">Gilt für</th></tr>
              </thead>
              <tbody role="rowgroup">
                <tr role="row"><td role="cell">Berlin</td><td role="cell" data-label="Angebot"><a href="https://www.berlin.de/gutachterausschuss/marktinformationen/immobilienpreis-info/" target="_blank" rel="noopener noreferrer">Immobilienpreis-Info</a></td><td role="cell" data-label="Kosten">keine Kosten genannt</td><td role="cell" data-label="Gilt für">Einfamilienhäuser, Eigentumswohnungen, Baugrundstücke</td></tr>
                <tr role="row"><td role="cell">Brandenburg</td><td role="cell" data-label="Angebot">kein Rechner, aber <a href="https://gutachterausschuss.brandenburg.de/sixcms/media.php/9/VF_2025_OGA.pdf" target="_blank" rel="noopener noreferrer">Vergleichsfaktoren</a> zum Selbstrechnen</td><td role="cell" data-label="Kosten">kostenlos</td><td role="cell" data-label="Gilt für">Ein- und Zweifamilienhäuser, Reihenhäuser, Doppelhaushälften</td></tr>
                <tr role="row"><td role="cell">Hamburg</td><td role="cell" data-label="Angebot"><a href="https://www.hamburg.de/politik-und-verwaltung/behoerden/behoerde-fuer-stadtentwicklung-und-wohnen/aemter-und-landesbetrieb/landesbetrieb-geoinformation-und-vermessung/produkte-und-dienstleistungen/infos-ueber-grundstuecke/gutachterausschuss-fuer-grundstueckswerte/auskunft-wertermittlungsdaten-244520" target="_blank" rel="noopener noreferrer">IDA.HH</a></td><td role="cell" data-label="Kosten">30,94 € je Wert</td><td role="cell" data-label="Gilt für">Ein- und Zweifamilienhäuser, Eigentumswohnungen, Mehrfamilienhäuser</td></tr>
                <tr role="row"><td role="cell">Hessen</td><td role="cell" data-label="Angebot"><a href="https://hvbg.hessen.de/immobilienwertermittlung/immobilien-preis-kalkulator" target="_blank" rel="noopener noreferrer">Immobilien-Preis-Kalkulator</a></td><td role="cell" data-label="Kosten">kostenlos</td><td role="cell" data-label="Gilt für">Häuser ab Baujahr 1950 und gebrauchte Eigentumswohnungen. Ausgenommen: Offenbach sowie Wohnungen in Frankfurt und Wiesbaden</td></tr>
                <tr role="row"><td role="cell">Niedersachsen</td><td role="cell" data-label="Angebot"><a href="https://immobilienmarkt.niedersachsen.de/immobilienpreiskalkulator" target="_blank" rel="noopener noreferrer">Immobilien-Preis-Kalkulator</a></td><td role="cell" data-label="Kosten">20 € je Abfrage</td><td role="cell" data-label="Gilt für">Häuser und Eigentumswohnungen im ganzen Land</td></tr>
                <tr role="row"><td role="cell">Nordrhein-Westfalen</td><td role="cell" data-label="Angebot">Immobilien-Preis-Kalkulator in <a href="https://www.boris.nrw.de/" target="_blank" rel="noopener noreferrer">BORIS-NRW</a></td><td role="cell" data-label="Kosten">kostenlos</td><td role="cell" data-label="Gilt für">Häuser und Wohnungen, soweit die Gemeinde Immobilienrichtwerte veröffentlicht</td></tr>
              </tbody>
            </table>
      <p>In den anderen Ländern haben wir keinen amtlichen Preisrechner gefunden. Dort helfen drei Quellen: der <a href="/bodenrichtwerte">Bodenrichtwert</a> für das Grundstück, der Marktbericht des örtlichen Gutachterausschusses und die <a href="/hauspreise-landkreise">Hauspreise nach Landkreis</a>, die auf Kaufverträgen aus ganz Deutschland beruhen.</p>
      <p>Für Nordrhein-Westfalen haben wir die amtlichen Durchschnittspreise aller Städte und Gemeinden aufbereitet: <a href="/immobilienpreise-nrw">Immobilienpreise in NRW</a>.</p>

      <h2>So läuft eine Abfrage ab</h2>
      <p>In Hessen geben Sie Adresse, Baujahr, Wohnfläche und Grundstücksgröße ein. Der Rechner nennt das mittlere Preisniveau für ein solches Haus und legt einen Auszug aus der Bodenrichtwertkarte dazu. Das Ergebnis laden Sie als PDF herunter. Eine Anmeldung ist nicht nötig, verlangt wird nur eine E-Mail-Adresse. Grundlage sind rund 15.000 Kaufverträge aus den letzten drei Jahren (<a href="https://hvbg.hessen.de/immobilienwertermittlung/immobilien-preis-kalkulator" target="_blank" rel="noopener noreferrer">Land Hessen</a>).</p>
      <p>In Niedersachsen prüft das System zuerst, ob es für Ihr Objekt genug Daten gibt. Erst wenn ein Ergebnis möglich ist, entscheiden Sie, ob Sie dafür bezahlen.</p>

      <h2>Was der Rechner nicht weiß</h2>
      <p>Niemand hat das Haus gesehen. Der Rechner unterstellt ein übliches Gebäude in durchschnittlichem Zustand. Modernisierungen, Schäden, Denkmalschutz und Rechte Dritter fließen nicht ein, so steht es im <a href="https://www.gag.niedersachsen.de/download/49848/Flyer_IPK.pdf" target="_blank" rel="noopener noreferrer">Merkblatt aus Niedersachsen</a>. Das Ergebnis ist ein Preisniveau, kein Gutachten.</p>
      <p>Wie groß die Unschärfe ist, zeigt Brandenburg offen: Das Rechenmodell für Häuser im Berliner Umland beruht auf 776 Verkäufen und erklärt 61 % der Preisunterschiede. Der Rest hängt an Dingen, die in keiner Tabelle stehen.</p>

      <h2>Selbst rechnen: ein amtliches Beispiel</h2>
      <p>Mit den Vergleichsfaktoren aus Brandenburg rechnen Sie in vier Schritten. Das Beispiel stammt vom Gutachterausschuss selbst: ein frei stehendes Haus in Werder mit 110 m² Wohnfläche, Baujahr 1990, 600 m² Grundstück, ohne Keller. Der Bodenrichtwert liegt bei 450 €/m².</p>
      <table role="table" className="karten-handy">
              <thead role="rowgroup">
                <tr role="row"><th role="columnheader">Schritt</th><th role="columnheader">Faktor</th><th role="columnheader">Zwischenstand</th></tr>
              </thead>
              <tbody role="rowgroup">
                <tr role="row"><td role="cell">Wohnfläche × Gebäudefaktor</td><td role="cell" data-label="Faktor">110 m² × 5.149 €</td><td role="cell" data-label="Zwischenstand">566.390 €</td></tr>
                <tr role="row"><td role="cell">Baujahr 1990</td><td role="cell" data-label="Faktor">× 0,99</td><td role="cell" data-label="Zwischenstand">560.726 €</td></tr>
                <tr role="row"><td role="cell">Grundstück mit 600 m²</td><td role="cell" data-label="Faktor">× 0,91</td><td role="cell" data-label="Zwischenstand">510.261 €</td></tr>
                <tr role="row"><td role="cell">ohne Keller</td><td role="cell" data-label="Faktor">× 0,97</td><td role="cell" data-label="Zwischenstand"><strong>494.953 €</strong></td></tr>
              </tbody>
            </table>
      <p>Der Wert des Grundstücks steckt schon im Gebäudefaktor. Rechnen Sie es nicht noch einmal dazu. Alle Tabellen stehen im <a href="https://gutachterausschuss.brandenburg.de/sixcms/media.php/9/VF_2025_OGA.pdf" target="_blank" rel="noopener noreferrer">PDF des Oberen Gutachterausschusses</a>.</p>

      <h2>Gratis-Bewertung bei Portalen und Maklern</h2>
      <p>Auch hier rechnet ein Programm aus Lage, Größe und Baujahr eine Preisspanne aus. Der Unterschied kommt am Ende: Oft sehen Sie das Ergebnis erst, wenn Name, Telefonnummer und E-Mail-Adresse eingetragen sind. Die Verbraucherzentrale rät in ihrem <a href="https://shop.verbraucherzentrale.de/media/d3/e7/7a/1751007945/Wie_viel_ist_meine_Immobilie_wert.pdf" target="_blank" rel="noopener noreferrer">E-Book zum Immobilienwert</a> von solchen Online-Bewertungen ab. Dahinter stecke meist Werbung, und Kontaktdaten ließen sich an Makler verkaufen.</p>
      <p>Wer verkaufen will, für den kann ein Anruf vom Makler genau das Richtige sein. Alle anderen achten auf vier Punkte:</p>
      <ul>
      <li><strong>Telefonnummer weglassen.</strong> Ist sie Pflicht, nehmen Sie einen anderen Rechner.</li>
      <li><strong>Häkchen lesen.</strong> Werbeanrufe sind nur erlaubt, wenn Sie vorher ausdrücklich zugestimmt haben (<a href="https://www.gesetze-im-internet.de/uwg_2004/__7.html" target="_blank" rel="noopener noreferrer">§ 7 UWG</a>).</li>
      <li><strong>Empfänger suchen.</strong> In den Datenschutzhinweisen steht, an wen Ihre Angaben gehen.</li>
      <li><strong>Zustimmung widerrufen.</strong> Das geht jederzeit, zum Beispiel per E-Mail (<a href="https://dejure.org/gesetze/DSGVO/7.html" target="_blank" rel="noopener noreferrer">Art. 7 DSGVO</a>). Es gilt aber nur für die Zukunft.</li>
      </ul>

      <h2>So prüfen Käufer damit den Angebotspreis</h2>
      <ol>
      <li><strong>Wert abfragen:</strong> mit den Daten aus dem Exposé. Gibt es für Ihr Land keinen Rechner, nehmen Sie die Preise im Landkreis.</li>
      <li><strong>Zustand abziehen:</strong> Der Rechner geht von einem durchschnittlichen Haus aus. Steht ein Heizungstausch an, sind das 8.000 bis 40.000 €, je nach System. Ein neues Dach kostet 15.000 bis 30.000 €, mit Dämmung mehr. Mehr dazu unter <a href="/blog/sanierungskosten-tabelle-2026">Sanierungskosten</a>.</li>
      <li><strong>Vergleichen:</strong> Der Rechner nennt 380.000 €, die Heizung ist fällig, verlangt werden 420.000 €. Dann liegen Sie 48.000 bis 80.000 € auseinander. Das ist kein Beweis, aber eine gute Frage an den Verkäufer.</li>
      <li><strong>Verhandeln:</strong> Wie Sie den Abschlag begründen, steht unter <a href="/blog/kaufpreis-verhandeln-immobilie">Kaufpreis verhandeln</a>.</li>
      </ol>
      <p>Nehmen Sie Angebotspreise aus Portalen nur als Hinweis. Sie zeigen, was Verkäufer möchten, nicht was Käufer zahlen.</p>

      <h2>Wann nur ein Gutachten hilft</h2>
      <p>Vor Gericht und beim Finanzamt reicht kein Rechner, ebenso wenig bei Streit um ein Erbe oder nach einer Scheidung. Dann brauchen Sie ein Verkehrswertgutachten. Meist kostet es 2.000 bis 5.000 €. Was die amtlichen Gutachterausschüsse nehmen, zeigt Hessen seit Oktober 2026 für bebaute Grundstücke (<a href="https://www.wiesbaden.de/medien/downloads/leben-wohnen/planen-bauen-wohnen/Gebuehren-gemaess-VwKostO-MWVW_19_10_2026.pdf" target="_blank" rel="noopener noreferrer">Gebührenliste</a>). Zu jedem Betrag kommt noch die Mehrwertsteuer:</p>
      <table role="table" className="karten-handy">
              <thead role="rowgroup">
                <tr role="row"><th role="columnheader">Wert der Immobilie</th><th role="columnheader">Gebühr ohne Mehrwertsteuer</th></tr>
              </thead>
              <tbody role="rowgroup">
                <tr role="row"><td role="cell">bis 200.000 €</td><td role="cell" data-label="Gebühr ohne Mehrwertsteuer">2.000 €</td></tr>
                <tr role="row"><td role="cell">bis 300.000 €</td><td role="cell" data-label="Gebühr ohne Mehrwertsteuer">2.300 €</td></tr>
                <tr role="row"><td role="cell">bis 400.000 €</td><td role="cell" data-label="Gebühr ohne Mehrwertsteuer">2.600 €</td></tr>
                <tr role="row"><td role="cell">bis 500.000 €</td><td role="cell" data-label="Gebühr ohne Mehrwertsteuer">2.900 €</td></tr>
                <tr role="row"><td role="cell">bis 750.000 €</td><td role="cell" data-label="Gebühr ohne Mehrwertsteuer">3.100 €</td></tr>
              </tbody>
            </table>
      <p>Für die Kaufentscheidung brauchen Sie das selten. Wichtiger ist dort der Blick auf die Bausubstanz, siehe <a href="/blog/bausachverstaendiger-hauskauf-kosten">Bausachverständiger beim Hauskauf</a>. Alle Wege im Vergleich finden Sie unter <a href="/blog/immobilienbewertung-vergleich">Gratis, KI oder Gutachter</a>.</p>

      <h2>Fazit</h2>
      <p>Fangen Sie beim Gutachterausschuss an. Seine Rechner nutzen echte Kaufpreise, wollen keine Telefonnummer und kosten nichts oder wenig. Ziehen Sie dann ab, was am Haus zu tun ist.</p>
      <p>Sie haben schon ein konkretes Angebot? ImmoPrüf liest das Exposé, vergleicht den Preis mit Quellen aus dem Internet und rechnet Nebenkosten, Sanierung und Monatsrate aus: <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a>, ab {PREIS.einzel}. Ihre Daten gehen an keinen Makler.</p>
    </>
  )
}
