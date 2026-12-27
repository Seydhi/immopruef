import { PREIS } from '../../../lib/preise'

export { default as Rechner } from '../ArtikelCheckPreis'

export default function AngebotspreisFair() {
  return (
    <>
      <p>Ein Haus ist überteuert, wenn es deutlich mehr kostet als vergleichbare Häuser in der Gegend und weder die Lage noch der Zustand das erklären. Das können Sie in vier Schritten selbst prüfen: Preis je Quadratmeter mit echten Kaufpreisen vergleichen, das Baujahr beachten, Sanierungen dazurechnen und die Gegenprobe mit Grundstück und Miete machen.</p>
      <p>Weiter unten steht ein komplettes Beispiel mit amtlichen Zahlen. Das Haus darin wirkt zuerst nur etwas teuer. Am Ende ist es deutlich zu teuer.</p>

      <h2>Schritt 1: Mit bezahlten Preisen vergleichen</h2>
      <p>Teilen Sie den Angebotspreis durch die Wohnfläche. Ein Haus mit 140 m² für 420.000 € kostet 3.000 €/m². Diese Zahl brauchen Sie für den Vergleich.</p>
      <p>Andere Inserate helfen dabei nur begrenzt. Dort steht, was Verkäufer verlangen, und nicht, was Käufer bezahlt haben. Eigentumswohnungen wurden Anfang 2026 im Schnitt für <a href="https://www.scout24.com/fileadmin/user_upload/IS24_20260213_Verhandlungsspielraum.pdf" target="_blank" rel="noopener noreferrer">5,8 % weniger verkauft, als im Inserat stand</a>. In Köln waren es 9,2 %, in Leipzig 0 %.</p>
      <p>Die bezahlten Preise kennen die Gutachterausschüsse. Sie bekommen jeden Kaufvertrag in Kopie (<a href="https://www.gesetze-im-internet.de/bbaug/__195.html" target="_blank" rel="noopener noreferrer">§ 195 BauGB</a>). Hier finden Sie Zahlen daraus, alles ohne Anmeldung:</p>
      <ul>
        <li><strong>Ganz Deutschland:</strong> <a href="/hauspreise-landkreise">Hauspreise nach Landkreis</a>. Sie geben Preis und Fläche ein und sehen, wie das Angebot im Vergleich steht.</li>
        <li><strong>Nordrhein-Westfalen:</strong> <a href="/immobilienpreise-nrw">Immobilienpreise für alle 396 Städte und Gemeinden</a>, nach Hausart und Baujahr.</li>
        <li><strong>Andere Länder:</strong> Hessen und Niedersachsen haben eigene Preisrechner. Was sie kosten, steht in <a href="/blog/kostenlose-immobilienbewertung-serioes">Kostenlose Immobilienbewertung</a>.</li>
      </ul>
      <p>Für Wohnungen in acht Großstädten haben wir Angebotspreise und den üblichen Abstand zum Kaufpreis gesammelt: <a href="/blog/quadratmeterpreis-bewerten">Quadratmeterpreis bewerten</a>.</p>
      <p>Sie sehen sich am Computer viele Angebote an? Unsere kostenlose <a href="/kostenloser-expose-check#chrome-erweiterung">Erweiterung für Chrome</a> zeigt den Vergleich direkt neben dem Inserat: für Häuser in ganz Deutschland, für Wohnungen in Nordrhein-Westfalen, Niedersachsen, Sachsen-Anhalt und Berlin.</p>
      <p>Unsere Faustregel: Liegt der Preis mehr als 15 % über dem Vergleichswert, lassen Sie sich den Grund zeigen.</p>
      <p>Prüfen Sie auch die Wohnfläche. Ist sie zu groß angegeben, sieht der Preis je Quadratmeter niedriger aus, als er ist. Mit dem <a href="/wohnflaechen-rechner">Wohnflächenrechner</a> können Sie die Angabe nachrechnen.</p>

      <h2>Schritt 2: Häuser aus derselben Zeit nehmen</h2>
      <p>Der Durchschnitt eines Ortes mischt alte und neue Häuser. Für ein Haus von 1965 ist er deshalb meist zu hoch. Wie groß der Unterschied ist, zeigen die Verkäufe freistehender Häuser in Nordrhein-Westfalen im Jahr 2025:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Baujahr</th><th role="columnheader">Bezahlt je m²</th><th role="columnheader">Abstand zu den neuesten Häusern</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">2010 bis 2018</td><td role="cell" data-label="Bezahlt">3.639 €</td><td role="cell" data-label="Abstand">Vergleichswert</td></tr>
          <tr role="row"><td role="cell">1995 bis 2009</td><td role="cell" data-label="Bezahlt">3.027 €</td><td role="cell" data-label="Abstand">17 % weniger</td></tr>
          <tr role="row"><td role="cell">1975 bis 1994</td><td role="cell" data-label="Bezahlt">2.573 €</td><td role="cell" data-label="Abstand">29 % weniger</td></tr>
          <tr role="row"><td role="cell">1950 bis 1974</td><td role="cell" data-label="Bezahlt">2.344 €</td><td role="cell" data-label="Abstand">36 % weniger</td></tr>
          <tr role="row"><td role="cell">1920 bis 1949</td><td role="cell" data-label="Bezahlt">2.067 €</td><td role="cell" data-label="Abstand">43 % weniger</td></tr>
          <tr role="row"><td role="cell">bis 1919</td><td role="cell" data-label="Bezahlt">1.706 €</td><td role="cell" data-label="Abstand">53 % weniger</td></tr>
        </tbody>
      </table>
      <p>Die Zahlen stammen von den <a href="https://www.opengeodata.nrw.de/produkte/infrastruktur_bauen_wohnen/boris/" target="_blank" rel="noopener noreferrer">Gutachterausschüssen in NRW</a>, die Abstände haben wir ausgerechnet. Ein Teil davon kann an der Lage liegen, denn alte und neue Häuser stehen nicht überall gleich verteilt.</p>
      <p>Wird ein unsaniertes Haus von 1965 zum Preis eines viel jüngeren Hauses angeboten, fehlt dieser Abschlag. Das ist ein klares Zeichen für einen zu hohen Preis. Ist das Haus dagegen umfassend saniert, können Sie es mit jüngeren Häusern vergleichen. Lassen Sie sich die Rechnungen zeigen.</p>

      <h2>Schritt 3: Sanierungen dazurechnen</h2>
      <p>Was Sie in den nächsten Jahren erneuern müssen, zahlen Sie zusätzlich zum Kaufpreis. Das sind übliche Kosten für ein Einfamilienhaus:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Arbeit</th><th role="columnheader">Kosten</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Heizung tauschen, je nach System</td><td role="cell" data-label="Kosten">8.000 bis 40.000 €</td></tr>
          <tr role="row"><td role="cell">Dach erneuern, ohne Dämmung</td><td role="cell" data-label="Kosten">15.000 bis 30.000 €</td></tr>
          <tr role="row"><td role="cell">Alle Fenster</td><td role="cell" data-label="Kosten">10.000 bis 25.000 €</td></tr>
          <tr role="row"><td role="cell">Bad</td><td role="cell" data-label="Kosten">15.000 bis 30.000 €</td></tr>
          <tr role="row"><td role="cell">Elektrik</td><td role="cell" data-label="Kosten">14.000 bis 24.000 €</td></tr>
          <tr role="row"><td role="cell"><strong>Alles zusammen</strong></td><td role="cell" data-label="Kosten"><strong>62.000 bis 149.000 €</strong></td></tr>
        </tbody>
      </table>
      <p>Weitere Posten stehen in der <a href="/blog/sanierungskosten-tabelle-2026">Tabelle der Sanierungskosten</a>. Rechnen Sie die Summe auf den Kaufpreis und teilen Sie noch einmal durch die Wohnfläche. Erst dann können Sie das Haus mit einem sanierten vergleichen.</p>
      <p>Ziehen Sie die Kosten aber nicht doppelt ab. In den Preisen für Häuser aus derselben Zeit steckt schon der übliche Zustand für dieses Alter. Zusätzlich zählt nur, was schlechter ist als üblich, zum Beispiel ein undichtes Dach.</p>
      <p>Auch die Energieklasse macht einen Unterschied. Laut <a href="https://www.immowelt.de/ueberuns/presse/pressemitteilungenkontakt/immoweltde/2026/gute-energiebilanz-zahlt-sich-aus-bis-zu-20-prozent-preisaufschlag-fuer-effiziente-immobilien/" target="_blank" rel="noopener noreferrer">immowelt</a> werden Häuser der Klasse F im Schnitt 7 % günstiger angeboten als Häuser der Klasse D, Häuser der Klasse H 17 %. Fehlt dieser Abschlag, haben Sie ein gutes Argument.</p>

      <h2>Schritt 4: Gegenprobe mit Grundstück und Miete</h2>
      <p><strong>Grundstück:</strong> Multiplizieren Sie die Grundstücksfläche mit dem Bodenrichtwert. 500 m² bei 300 €/m² sind 150.000 €. Was vom Kaufpreis übrig bleibt, zahlen Sie für das Haus selbst. Passt dieser Betrag zu Baujahr und Zustand? Den Wert für Ihre Straße finden Sie über die <a href="/bodenrichtwerte">amtlichen Portale der Bundesländer</a>.</p>
      <p><strong>Miete:</strong> Teilen Sie den Preis durch die Kaltmiete, die das Haus in einem Jahr bringen würde. Das Ergebnis heißt <a href="/blog/kaufpreisfaktor-mietrendite">Kaufpreisfaktor</a>:</p>
      <ul>
        <li>unter 20: günstig</li>
        <li>20 bis 25: fair</li>
        <li>25 bis 30: teuer</li>
        <li>über 30: sehr teuer</li>
      </ul>
      <p>Wollen Sie selbst einziehen, ist der Faktor nur ein zusätzlicher Hinweis. Wollen Sie vermieten, ist er eine der wichtigsten Zahlen.</p>

      <h2>Beispiel: ein Haus von 1965 in Gütersloh</h2>
      <p>Angeboten wird ein freistehendes Haus mit 140 m² Wohnfläche für 420.000 €. Heizung, Dach und Elektrik sind alt. Das Angebot haben wir uns ausgedacht. Die Vergleichswerte sind echt, es sind die amtlich erfassten Verkäufe in Gütersloh aus dem Jahr 2025.</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Prüfung</th><th role="columnheader">Zahlen</th><th role="columnheader">Ergebnis</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Preis je Quadratmeter</td><td role="cell" data-label="Zahlen">420.000 € ÷ 140 m²</td><td role="cell" data-label="Ergebnis">3.000 €/m²</td></tr>
          <tr role="row"><td role="cell">Alle Häuser in der Stadt</td><td role="cell" data-label="Zahlen">2.626 €/m² aus 73 Verkäufen</td><td role="cell" data-label="Ergebnis">Angebot liegt 14 % darüber</td></tr>
          <tr role="row"><td role="cell">Häuser von 1950 bis 1974</td><td role="cell" data-label="Zahlen">2.330 €/m² aus 30 Verkäufen</td><td role="cell" data-label="Ergebnis"><strong>Angebot liegt 29 % darüber</strong></td></tr>
          <tr role="row"><td role="cell">Üblicher Preis für dieses Alter</td><td role="cell" data-label="Zahlen">140 m² × 2.330 €</td><td role="cell" data-label="Ergebnis">326.200 €</td></tr>
          <tr role="row"><td role="cell">Sanierung (Annahme)</td><td role="cell" data-label="Zahlen">Heizung 20.000 €, Dach 25.000 €, Elektrik 15.000 €</td><td role="cell" data-label="Ergebnis">60.000 €</td></tr>
          <tr role="row"><td role="cell">Preis mit Sanierung</td><td role="cell" data-label="Zahlen">480.000 € ÷ 140 m²</td><td role="cell" data-label="Ergebnis">3.429 €/m²</td></tr>
          <tr role="row"><td role="cell">Jüngere Häuser, 1975 bis 1994</td><td role="cell" data-label="Zahlen">2.740 €/m² aus 19 Verkäufen</td><td role="cell" data-label="Ergebnis">Mit Sanierung 25 % darüber</td></tr>
        </tbody>
      </table>
      <p>Mit dem Durchschnitt der Stadt sieht der Preis noch vertretbar aus. Erst das Baujahr zeigt das Problem: Für ein Haus aus dieser Zeit verlangt der Verkäufer 93.800 € mehr als üblich. Und selbst nach der Sanierung hätten Sie mehr bezahlt als andere Käufer für ein jüngeres Haus.</p>
      <p>Vielleicht gibt es dafür einen Grund, etwa ein besonders großes Grundstück. Dann sollte der Verkäufer ihn nennen und belegen können. Ein Durchschnitt ist kein Gutachten. Er zeigt Ihnen aber, worüber Sie sprechen müssen.</p>

      <h2>Weitere Zeichen für einen zu hohen Preis</h2>
      <ul>
        <li><strong>Das Inserat ist schon lange online oder der Preis wurde gesenkt.</strong> Was das bedeutet, lesen Sie in <a href="/blog/preissenkung-portal-deuten">Preissenkung im Portal deuten</a>.</li>
        <li><strong>„Provisionsfrei“ soll den Preis rechtfertigen.</strong> Der Verkäufer kann die Kosten auch in den Preis einrechnen. Vergleichen Sie deshalb immer die <a href="/blog/provisionsfrei-immobilie-bedeutung">Gesamtkosten</a>.</li>
        <li><strong>Küche, Sauna oder Möbel sollen den Aufpreis erklären.</strong> Fragen Sie nach Alter und Rechnungen. Gebrauchte Einbauten sind weniger wert als neue.</li>
        <li><strong>Der Verkäufer verweist auf teure Verkäufe in der Nachbarschaft.</strong> Fragen Sie nach Baujahr, Zustand und Grundstück dieser Häuser. Ohne diese Angaben sagt der Vergleich nichts.</li>
        <li><strong>Sie sollen sich schnell entscheiden.</strong> Zeitdruck ersetzt keinen Vergleichswert.</li>
      </ul>

      <h2>Wann ein hoher Preis in Ordnung ist</h2>
      <ul>
        <li>Das Haus wurde umfassend saniert und es gibt Rechnungen dafür.</li>
        <li>Das Grundstück ist viel größer als üblich oder lässt sich weiter bebauen.</li>
        <li>Die Lage ist klar besser als der Durchschnitt des Ortes. Ein Hinweis darauf ist ein höherer Bodenrichtwert.</li>
        <li>Sie bekommen mehr als das Haus, zum Beispiel eine vermietbare Einliegerwohnung.</li>
      </ul>

      <h2>Und bei einer Eigentumswohnung?</h2>
      <p>Die vier Schritte sind dieselben. Das Baujahr zählt auch hier: In Nordrhein-Westfalen kosteten gebrauchte Wohnungen von 1950 bis 1974 im Jahr 2025 im Schnitt 1.956 €/m², Wohnungen von 2010 bis 2018 dagegen 3.458 €/m². Statt der Sanierung des ganzen Hauses prüfen Sie das <a href="/blog/hausgeld-pro-qm">Hausgeld</a>, die Rücklage der Eigentümer und <a href="/blog/hausgeld-ruecklagen-sonderumlage">geplante Sonderumlagen</a>.</p>

      <h2>Zu teuer? So geht es weiter</h2>
      <ol>
        <li>Schreiben Sie Ihre Zahlen auf: Vergleichswert, Baujahr und Sanierung. Kostenvoranschläge überzeugen mehr als Schätzungen.</li>
        <li>Legen Sie Ihre Obergrenze fest. Dazu gehören auch die <a href="/grunderwerbsteuer-rechner">Kaufnebenkosten</a>, je nach Bundesland und Makler 5,5 bis 12 % des Preises.</li>
        <li>Machen Sie ein Angebot mit Begründung. Wie das geht, zeigt <a href="/blog/kaufpreis-verhandeln-immobilie">Kaufpreis verhandeln</a>.</li>
        <li>Bleibt der Verkäufer beim Preis, suchen Sie weiter. Ein zu hoher Preis macht oft auch die Finanzierung schwerer, denn die Bank rechnet mit <a href="/blog/verkehrswert-kaufpreis-unterschied">ihrem eigenen Wert</a>.</li>
      </ol>
      <p>Sie wollen das nicht selbst rechnen? Bei <strong>ImmoPrüf</strong> können Sie das <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a>. Sie schicken den Link oder das PDF und bekommen ab {PREIS.einzel} eine Einschätzung zu Preis, Lage, Kosten und Risiken. Ein Gutachten ersetzt das nicht.</p>
    </>
  )
}
