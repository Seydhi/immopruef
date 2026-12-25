import { PREIS } from '../../../lib/preise'

export default function HochwasserRisikoImmobiliePruefen() {
  return (
    <>
      <p>Das Hochwasserrisiko einer Adresse prüfen Sie kostenlos in drei Schritten: mit dem Hochwasser-Check der Versicherer, der amtlichen Hochwasserkarte und der Starkregenkarte. Danach fragen Sie einen Versicherer nach der Gefährdungsklasse. Von ihr hängt ab, ob der Schutz rund 110 € oder rund 1.800 € im Jahr zusätzlich kostet.</p>
      <p>Machen Sie das vor dem Notartermin. Bei der Besichtigung an einem trockenen Tag sehen Sie die Gefahr nicht. Und nach dem Kauf ist es zu spät, wenn kein Versicherer das Haus gegen Hochwasser versichern will.</p>

      <h2>So prüfen Sie eine Adresse</h2>
      <ol>
        <li><strong>Hochwasser-Check:</strong> Geben Sie die Adresse auf <a href="https://www.dieversicherer.de/versicherer/wohnen/hochwasser-check" target="_blank" rel="noopener noreferrer">dieversicherer.de</a> ein. Sie sehen sofort, wie stark der Ort durch Flüsse und durch Starkregen gefährdet ist. Betreiber ist der Verband der Versicherer.</li>
        <li><strong>Hochwasserkarte:</strong> Die <a href="https://geoportal.bafg.de/karten/HWRM_Aktuell/" target="_blank" rel="noopener noreferrer">Karte der Bundesanstalt für Gewässerkunde</a> zeigt, welche Flächen bei Hochwasser unter Wasser stehen und wie tief. Die Daten sind vom Dezember 2025 oder neuer. Am Anfang zeigt die Karte nur häufiges Hochwasser. Stellen Sie die Eintrittswahrscheinlichkeit deshalb auf „niedrig“. An der Küste wählen Sie zusätzlich „küstenseitig“.</li>
        <li><strong>Starkregenkarte:</strong> Öffnen Sie die <a href="https://www.geoportal.de/theme/weather/rain" target="_blank" rel="noopener noreferrer">Starkregenkarten auf geoportal.de</a>, wählen Sie Ihr Bundesland und suchen Sie die Adresse. Diese Karten gibt es für 14 Bundesländer. Bayern hat eine <a href="https://www.lfu.bayern.de/wasser/starkregen_und_sturzfluten/hinweiskarte/index.htm" target="_blank" rel="noopener noreferrer">eigene Karte</a>. In Baden-Württemberg fragen Sie bei der Gemeinde nach.</li>
        <li><strong>Versicherer fragen:</strong> Die genaue Gefährdungsklasse nennt Ihnen nur ein Versicherer. Bitten Sie um ein Angebot für diese Adresse, mit Elementarschutz.</li>
      </ol>
      <p>Schritt 3 ist auch weit weg vom Fluss wichtig. Starkregen kann überall fallen. Das Wasser sammelt sich in Senken und am Hangfuß, oder es drückt aus dem Kanal in den Keller zurück.</p>

      <h2>Was HQ100 bedeutet</h2>
      <p>In den Karten steht oft HQ100. Das ist ein Hochwasser, das im Durchschnitt einmal in 100 Jahren vorkommt. In der Karte des Bundes heißt es „mittel“ (<a href="https://www.gesetze-im-internet.de/whg_2009/__74.html" target="_blank" rel="noopener noreferrer">§ 74 WHG</a>). „Niedrig“ steht für noch seltenere, extreme Hochwasser. Einmal in 100 Jahren klingt selten. Auf die Zeit gerechnet, in der Sie dort wohnen, ist es das nicht: In 30 Jahren liegt die Wahrscheinlichkeit für mindestens ein solches Hochwasser bei 26 %.</p>
      <p>Flächen, die bei HQ100 unter Wasser stehen, legen die Länder in der Regel als Überschwemmungsgebiet fest. Dort gelten strenge Regeln, die Sie vor dem Kauf kennen sollten:</p>
      <ul>
        <li><strong>Anbauen:</strong> Neubau und Anbau sind grundsätzlich verboten. Ausnahmen muss die Behörde im Einzelfall genehmigen (<a href="https://www.gesetze-im-internet.de/whg_2009/__78.html" target="_blank" rel="noopener noreferrer">§ 78 WHG</a>).</li>
        <li><strong>Ölheizung:</strong> Neue Ölheizungen sind bis auf wenige Ausnahmen verboten. Alte Tanks mussten bis zum 5. Januar 2023 hochwassersicher sein. Lassen Sie sich den Nachweis zeigen (<a href="https://www.gesetze-im-internet.de/whg_2009/__78c.html" target="_blank" rel="noopener noreferrer">§ 78c WHG</a>).</li>
      </ul>

      <h2>Die vier Gefährdungsklassen der Versicherer</h2>
      <p>Die Versicherer teilen jede Adresse in eine von vier Hochwasserklassen ein. Das System heißt ZÜRS Geo. Die meisten Häuser liegen in der niedrigsten Klasse:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Klasse</th><th role="columnheader">Hochwasser kommt im Durchschnitt</th><th role="columnheader">Anteil der Adressen</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Klasse 1</td><td role="cell" data-label="Hochwasser">seltener als einmal in 200 Jahren</td><td role="cell" data-label="Anteil">92,4 %</td></tr>
          <tr role="row"><td role="cell">Klasse 2</td><td role="cell" data-label="Hochwasser">einmal in 100 bis 200 Jahren</td><td role="cell" data-label="Anteil">6,1 %</td></tr>
          <tr role="row"><td role="cell">Klasse 3</td><td role="cell" data-label="Hochwasser">einmal in 10 bis 100 Jahren</td><td role="cell" data-label="Anteil">1,1 %</td></tr>
          <tr role="row"><td role="cell">Klasse 4</td><td role="cell" data-label="Hochwasser">mindestens einmal in 10 Jahren</td><td role="cell" data-label="Anteil">0,4 %</td></tr>
        </tbody>
      </table>
      <p>Die Zahlen stammen vom <a href="https://www.gdv.de/resource/blob/14582/2bf9a993dd8d7ed34ea20da557c4dc82/zuers-geo-gefaehrdungsklassen-grafik-data.pdf" target="_blank" rel="noopener noreferrer">Verband der Versicherer</a>. Dazu kommt eine zweite Einteilung für Starkregen mit drei Klassen. Beide zusammen bestimmen den Preis.</p>

      <h2>Was der Elementarschutz kostet</h2>
      <p>Die normale Gebäudeversicherung zahlt bei Feuer, Sturm und Leitungswasser. Hochwasser, Starkregen und Rückstau sind nur mit dem Zusatz Elementarschutz versichert. Was der Zusatz kostet, hat 2025 eine <a href="https://www.wirtschaftsdienst.eu/inhalt/jahr/2026/heft/1/beitrag/freiwillig-oder-pflicht-kosten-als-grundlage-fuer-entscheidung-zu-elementarschadenversicherung.html" target="_blank" rel="noopener noreferrer">Studie für 1.094 Adressen</a> bei 13 Versicherern ermittelt. Das Musterhaus ist für rund 500.000 € versichert, der Selbstbehalt liegt bei höchstens 500 €.</p>
      <p>So viel kostet der Zusatz im Durchschnitt pro Jahr. Die Werte gelten für Orte mit niedriger Erdbebengefahr. Die Versicherungssteuer von 19 % haben wir eingerechnet:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Hochwasserklasse</th><th role="columnheader">Starkregen niedrig</th><th role="columnheader">Starkregen mittel</th><th role="columnheader">Starkregen hoch</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Klasse 1</td><td role="cell" data-label="Starkregen niedrig">111 €</td><td role="cell" data-label="Starkregen mittel">130 €</td><td role="cell" data-label="Starkregen hoch">235 €</td></tr>
          <tr role="row"><td role="cell">Klasse 2</td><td role="cell" data-label="Starkregen niedrig">284 €</td><td role="cell" data-label="Starkregen mittel">388 €</td><td role="cell" data-label="Starkregen hoch">742 €</td></tr>
          <tr role="row"><td role="cell">Klasse 3</td><td role="cell" data-label="Starkregen niedrig">1.698 €</td><td role="cell" data-label="Starkregen mittel">1.576 €</td><td role="cell" data-label="Starkregen hoch">1.792 €</td></tr>
        </tbody>
      </table>
      <p>In Klasse 4 gab es oft gar kein Angebot. Nur ein bis vier der 13 Versicherer machten eines, im Durchschnitt für rund 1.340 bis 2.470 € im Jahr.</p>
      <p>Vergleichen lohnt sich: In Klasse 2 mit mittlerer Starkregengefahr reichten die Preise von 23 bis 924 €. Holen Sie mehrere Angebote ein. Worauf es im Vertrag ankommt, steht im Ratgeber zur <a href="/blog/wohngebaeudeversicherung-hauskauf">Wohngebäudeversicherung</a>.</p>

      <h2>Was das für den Kaufpreis heißt</h2>
      <p>Mit diesen Zahlen können Sie verhandeln. Ein Haus in Klasse 3 kostet bei mittlerer Starkregengefahr 1.576 € Zusatzbeitrag im Jahr, in Klasse 1 sind es 130 €. Das sind rund 1.450 € mehr, Jahr für Jahr. In 20 Jahren kommen rund 29.000 € zusammen, selbst wenn der Beitrag nie steigt.</p>
      <p>Nehmen Sie das Angebot des Versicherers mit in das Gespräch. Eine Zahl auf Papier überzeugt mehr als ein Hinweis auf den Klimawandel. Wie Sie den Preis ansprechen, lesen Sie im Ratgeber <a href="/blog/kaufpreis-verhandeln-immobilie">Kaufpreis verhandeln</a>.</p>
      <p>Findet sich kein Versicherer, sollten Sie das Haus nur kaufen, wenn Sie einen großen Schaden selbst bezahlen könnten. Klären Sie das auch mit Ihrer Bank. Sie verlangt eine Gebäudeversicherung und kann auf Elementarschutz bestehen.</p>

      <h2>Darauf achten Sie bei der Besichtigung</h2>
      <ul>
        <li><strong>Keller:</strong> Gibt es dunkle Ränder oder Salzflecken an der Wand? Riecht es muffig? Stehen Heizung und Stromkasten im Keller?</li>
        <li><strong>Rückstauklappe:</strong> Sie verhindert, dass Wasser aus dem Kanal ins Haus drückt. Fragen Sie, ob es eine gibt und wann sie zuletzt gewartet wurde.</li>
        <li><strong>Lichtschächte und Kellertreppe:</strong> Liegt die Oberkante höher als das Gelände? Sonst läuft Regenwasser hinein.</li>
        <li><strong>Lage:</strong> Steht das Haus in einer Senke, am Hangfuß oder am Ende einer abfallenden Straße?</li>
        <li><strong>Nachbarn:</strong> Fragen Sie, wie es beim letzten starken Regen war.</li>
      </ul>
      <p>Fragen Sie den Verkäufer schriftlich nach früheren Wasserschäden. Verschweigt er einen Schaden arglistig, kann er sich nicht auf den Haftungsausschluss im Kaufvertrag berufen (<a href="https://www.gesetze-im-internet.de/bgb/__444.html" target="_blank" rel="noopener noreferrer">§ 444 BGB</a>). Mehr Fragen finden Sie in der <a href="/blog/besichtigung-vorbereitung">Vorbereitung zur Besichtigung</a>.</p>

      <h2>Kommt eine Pflicht zum Elementarschutz?</h2>
      <p>Noch gibt es keine Pflicht. Die Bundesregierung will den Schutz zum Standard in jeder Gebäudeversicherung machen. Bisher liegt dazu nur ein <a href="https://www.bmjv.de/SharedDocs/Pressemitteilungen/DE/2026/1021_Elementarschadenversicherung.html" target="_blank" rel="noopener noreferrer">Diskussionspapier vom Oktober 2026</a> vor, kein Gesetz. Verlassen Sie sich beim Kauf deshalb nicht darauf.</p>

      <h2>Fazit</h2>
      <p>Die Prüfung kostet nichts und dauert nicht lange: Hochwasser-Check, zwei Karten, ein Anruf beim Versicherer. In Klasse 1 und 2 ist der Schutz meist bezahlbar. Ab Klasse 3 gehört der höhere Beitrag in die Preisverhandlung.</p>
      <p>ImmoPrüf hilft beim Rest: Sie können das <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a>, ab {PREIS.einzel}. Der Bericht ordnet Preis, Nebenkosten und Risiken ein. Hinweise zu Hochwasser und Lärm stehen im Standort-Dossier des Premium-Reports. Das Angebot eines Versicherers ersetzt das nicht.</p>
    </>
  )
}
