import { PREIS } from '../../../lib/preise'

export default function GrundbuchLesen() {
  return (
    <>
      <p>Das Grundbuch hat ein Bestandsverzeichnis und drei Abteilungen. Abteilung 1 nennt den Eigentümer, Abteilung 2 die Rechte anderer Personen, Abteilung 3 die Grundschulden der Bank. Im Auszug stehen dafür römische Zahlen: I, II und III.</p>
      <p>Für Sie als Käufer ist Abteilung 2 am wichtigsten. Ein Wohnrecht oder Wegerecht bleibt am Grundstück, bis es gelöscht wird. Ein neuer Eigentümer ändert daran nichts.</p>

      <h2>Die vier Teile auf einen Blick</h2>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Teil</th><th role="columnheader">Das steht drin</th><th role="columnheader">Das prüfen Sie</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Bestandsverzeichnis</td><td role="cell" data-label="Das steht drin">Flurstück, Lage und Größe. Bei Wohnungen der Miteigentumsanteil und die Nummer der Wohnung.</td><td role="cell" data-label="Das prüfen Sie">Passt alles zum Exposé? Sind Garage und Stellplatz dabei?</td></tr>
          <tr role="row"><td role="cell">Abteilung 1</td><td role="cell" data-label="Das steht drin">Eigentümer und ihre Anteile</td><td role="cell" data-label="Das prüfen Sie">Wer muss den Kaufvertrag unterschreiben?</td></tr>
          <tr role="row"><td role="cell">Abteilung 2</td><td role="cell" data-label="Das steht drin">Wohnrecht, Wegerecht, Vorkaufsrecht und Sperrvermerke</td><td role="cell" data-label="Das prüfen Sie">Was wird gelöscht, was bleibt?</td></tr>
          <tr role="row"><td role="cell">Abteilung 3</td><td role="cell" data-label="Das steht drin">Grundschulden und Hypotheken</td><td role="cell" data-label="Das prüfen Sie">Ist die Löschung im Kaufvertrag geregelt?</td></tr>
        </tbody>
      </table>
      <p>Sie dürfen sich auf das Grundbuch verlassen. Was dort steht, gilt für Käufer als richtig, solange sie es nicht besser wissen (<a href="https://www.gesetze-im-internet.de/bgb/__892.html" target="_blank" rel="noopener noreferrer">§ 892 BGB</a>).</p>

      <h2>Abteilung 2: Das bedeuten die Einträge</h2>
      <p>Bei der Besichtigung sehen Sie von diesen Rechten nichts. Gehen Sie den Auszug deshalb Zeile für Zeile durch:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Eintrag</th><th role="columnheader">Bedeutung für Sie</th><th role="columnheader">Was Sie tun</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Wohnungsrecht, Wohnrecht</td><td role="cell" data-label="Bedeutung">Jemand anderes darf dort wohnen, oft lebenslang. Sie selbst nicht (<a href="https://www.gesetze-im-internet.de/bgb/__1093.html" target="_blank" rel="noopener noreferrer">§ 1093 BGB</a>).</td><td role="cell" data-label="Was Sie tun">Löschung verlangen oder den Preis deutlich senken.</td></tr>
          <tr role="row"><td role="cell">Nießbrauch</td><td role="cell" data-label="Bedeutung">Jemand anderes darf die Immobilie nutzen oder vermieten und behält die Miete. Das Recht endet mit seinem Tod (<a href="https://www.gesetze-im-internet.de/bgb/__1061.html" target="_blank" rel="noopener noreferrer">§ 1061 BGB</a>).</td><td role="cell" data-label="Was Sie tun">Löschung verlangen oder den Preis deutlich senken.</td></tr>
          <tr role="row"><td role="cell">Grunddienstbarkeit</td><td role="cell" data-label="Bedeutung">Der Nachbar darf etwas auf Ihrem Grundstück, zum Beispiel darüberfahren oder Leitungen legen (<a href="https://www.gesetze-im-internet.de/bgb/__1018.html" target="_blank" rel="noopener noreferrer">§ 1018 BGB</a>).</td><td role="cell" data-label="Was Sie tun">Lageplan ansehen: Wo genau, wie breit, wer zahlt die Pflege?</td></tr>
          <tr role="row"><td role="cell">Beschränkte persönliche Dienstbarkeit</td><td role="cell" data-label="Bedeutung">Das gleiche Prinzip für eine bestimmte Person oder Firma, etwa für die Leitung eines Versorgers (<a href="https://www.gesetze-im-internet.de/bgb/__1090.html" target="_blank" rel="noopener noreferrer">§ 1090 BGB</a>).</td><td role="cell" data-label="Was Sie tun">Klären, ob Sie dort noch bauen dürfen.</td></tr>
          <tr role="row"><td role="cell">Reallast</td><td role="cell" data-label="Bedeutung">Vom Grundstück sind regelmäßig Leistungen zu erbringen, zum Beispiel eine Rente (<a href="https://www.gesetze-im-internet.de/bgb/__1105.html" target="_blank" rel="noopener noreferrer">§ 1105 BGB</a>).</td><td role="cell" data-label="Was Sie tun">Höhe und Dauer klären, Löschung verlangen.</td></tr>
          <tr role="row"><td role="cell">Erbbaurecht</td><td role="cell" data-label="Bedeutung">Das Grundstück gehört jemand anderem. Sie zahlen dafür Erbbauzins.</td><td role="cell" data-label="Was Sie tun">Restlaufzeit und Zins prüfen: <a href="/blog/erbbaurecht-erbpacht-kaufen">Erbbaurecht kaufen</a>.</td></tr>
          <tr role="row"><td role="cell">Vorkaufsrecht</td><td role="cell" data-label="Bedeutung">Eine bestimmte Person darf an Ihrer Stelle kaufen. Nach der Mitteilung über den Vertrag hat sie zwei Monate Zeit (<a href="https://www.gesetze-im-internet.de/bgb/__469.html" target="_blank" rel="noopener noreferrer">§ 469 BGB</a>).</td><td role="cell" data-label="Was Sie tun">Vor dem Notartermin fragen, ob sie verzichtet.</td></tr>
          <tr role="row"><td role="cell">Auflassungsvormerkung</td><td role="cell" data-label="Bedeutung">Ein anderer hat schon einen Anspruch auf die Immobilie, zum Beispiel ein früherer Käufer oder Eltern nach einer Schenkung (<a href="https://www.gesetze-im-internet.de/bgb/__883.html" target="_blank" rel="noopener noreferrer">§ 883 BGB</a>).</td><td role="cell" data-label="Was Sie tun">Erst zahlen, wenn die Löschung gesichert ist.</td></tr>
          <tr role="row"><td role="cell">Sanierungsvermerk</td><td role="cell" data-label="Bedeutung">Das Haus liegt in einem Sanierungsgebiet. Die Gemeinde muss den Kauf genehmigen (<a href="https://www.gesetze-im-internet.de/bbaug/__144.html" target="_blank" rel="noopener noreferrer">§ 144 BauGB</a>). Später kann sie einen Ausgleichsbetrag verlangen (<a href="https://www.gesetze-im-internet.de/bbaug/__154.html" target="_blank" rel="noopener noreferrer">§ 154 BauGB</a>).</td><td role="cell" data-label="Was Sie tun">Bei der Gemeinde nach dem Betrag fragen.</td></tr>
          <tr role="row"><td role="cell">Zwangsversteigerungsvermerk</td><td role="cell" data-label="Bedeutung">Ein Gläubiger lässt die Immobilie versteigern. Der Eigentümer darf sie nicht mehr frei verkaufen (<a href="https://www.gesetze-im-internet.de/zvg/__23.html" target="_blank" rel="noopener noreferrer">§ 23 ZVG</a>).</td><td role="cell" data-label="Was Sie tun">Nur kaufen, wenn der Gläubiger zustimmt. Oder mitbieten: <a href="/blog/zwangsversteigerung-immobilie-kaufen">Zwangsversteigerung</a>.</td></tr>
          <tr role="row"><td role="cell">Insolvenzvermerk</td><td role="cell" data-label="Bedeutung">Über den Verkauf entscheidet der Insolvenzverwalter (<a href="https://www.gesetze-im-internet.de/inso/__80.html" target="_blank" rel="noopener noreferrer">§ 80 InsO</a>).</td><td role="cell" data-label="Was Sie tun">Den Vertrag nur mit ihm schließen.</td></tr>
          <tr role="row"><td role="cell">Nacherbenvermerk</td><td role="cell" data-label="Bedeutung">Der Verkäufer ist nur Vorerbe. Der Verkauf kann später unwirksam werden (<a href="https://www.gesetze-im-internet.de/bgb/__2113.html" target="_blank" rel="noopener noreferrer">§ 2113 BGB</a>).</td><td role="cell" data-label="Was Sie tun">Zustimmung der Nacherben verlangen.</td></tr>
          <tr role="row"><td role="cell">Testamentsvollstreckung</td><td role="cell" data-label="Bedeutung">Der Erbe darf nicht selbst verkaufen (<a href="https://www.gesetze-im-internet.de/bgb/__2211.html" target="_blank" rel="noopener noreferrer">§ 2211 BGB</a>).</td><td role="cell" data-label="Was Sie tun">Der Testamentsvollstrecker muss unterschreiben.</td></tr>
        </tbody>
      </table>
      <p>Ein Wegerecht ist meist kein Grund, auf den Kauf zu verzichten. Ein Wohnrecht oder Nießbrauch dagegen schon, wenn Sie selbst einziehen wollen. Was diese Rechte den Preis kosten, zeigt der Ratgeber <a href="/blog/wohnrecht-niessbrauch-immobilie-kaufen">Immobilie mit Wohnrecht oder Nießbrauch kaufen</a>.</p>

      <h3>So lesen Sie einen Eintrag</h3>
      <p>Ein Eintrag in Abteilung 2 klingt zum Beispiel so:</p>
      <blockquote><p>„Beschränkte persönliche Dienstbarkeit (Wohnungsrecht) für Erika Muster, geb. am 4. März 1948; löschbar bei Todesnachweis; gemäß Bewilligung vom 12. Mai 2009 (UR-Nr. 418/2009), eingetragen am 3. Juni 2009.“</p></blockquote>
      <ul>
        <li><strong>Wohnungsrecht:</strong> Erika Muster darf in den Räumen wohnen. Sie als Eigentümer dürfen das nicht.</li>
        <li><strong>Löschbar bei Todesnachweis:</strong> Nach ihrem Tod genügt der Nachweis darüber für die Löschung (<a href="https://www.gesetze-im-internet.de/gbo/__23.html" target="_blank" rel="noopener noreferrer">§ 23 GBO</a>).</li>
        <li><strong>Gemäß Bewilligung:</strong> Die Einzelheiten stehen nicht im Grundbuch, sondern in dieser Urkunde. Zum Beispiel, welche Räume gemeint sind und wer die Heizkosten zahlt. Lassen Sie sich die Urkunde geben.</li>
      </ul>
      <p><strong>Rot unterstrichene</strong> oder rot durchgestrichene Einträge sind gelöscht und gelten nicht mehr (<a href="https://www.gesetze-im-internet.de/gbvfg/__17.html" target="_blank" rel="noopener noreferrer">§ 17 GBV</a>). In einer Schwarz-Weiß-Kopie ist die Linie schwarz.</p>

      <h3>Wer muss die Rechte löschen lassen?</h3>
      <p>Der Verkäufer. Das gilt sogar, wenn Sie den Eintrag kannten (<a href="https://www.gesetze-im-internet.de/bgb/__442.html" target="_blank" rel="noopener noreferrer">§ 442 Abs. 2 BGB</a>). Im Kaufvertrag kann aber stehen, dass Sie einzelne Rechte übernehmen. Lesen Sie diese Stelle im Entwurf besonders genau und fragen Sie den Notar nach jedem Recht, das bleiben soll.</p>

      <h2>Abteilung 1: Wer verkaufen darf</h2>
      <p>Hier sollte der Verkäufer stehen. Prüfen Sie drei Punkte:</p>
      <ul>
        <li><strong>Mehrere Eigentümer:</strong> Ein Ehepaar oder eine Erbengemeinschaft kann das Haus nur gemeinsam verkaufen (<a href="https://www.gesetze-im-internet.de/bgb/__747.html" target="_blank" rel="noopener noreferrer">§ 747 BGB</a>, <a href="https://www.gesetze-im-internet.de/bgb/__2040.html" target="_blank" rel="noopener noreferrer">§ 2040 BGB</a>). Ist einer dagegen, gibt es keinen Kauf.</li>
        <li><strong>Der Eigentümer ist gestorben:</strong> Dann muss der Verkäufer nachweisen, dass er geerbt hat. Das geht mit dem Erbschein oder mit einem notariellen Testament samt Eröffnungsprotokoll (<a href="https://www.gesetze-im-internet.de/gbo/__35.html" target="_blank" rel="noopener noreferrer">§ 35 GBO</a>).</li>
        <li><strong>Ein anderer Name:</strong> Fragen Sie nach dem Grund, bevor Sie Geld für Gutachter oder Kreditunterlagen ausgeben.</li>
      </ul>

      <h2>Abteilung 3: Grundschulden sind normal</h2>
      <p>Hier hat sich die Bank des Verkäufers abgesichert. Der Betrag zeigt die Grundschuld bei der Eintragung. Wie viel der Verkäufer heute noch schuldet, steht dort nicht.</p>
      <p>Sie übernehmen diese Schulden normalerweise nicht. Im Kaufvertrag steht, dass der Verkäufer die Grundschuld löschen lässt. Der Notar holt dafür die Freigabe seiner Bank ein, und ein Teil Ihres Kaufpreises geht meist direkt dorthin. Dazu kommt die neue Grundschuld für Ihre eigene Bank. Was das kostet, steht unter <a href="/blog/notarkosten-grundbuchkosten-immobilienkauf">Notar- und Grundbuchkosten</a>.</p>
      <p>Genauer hinsehen sollten Sie in zwei Fällen:</p>
      <ul>
        <li><strong>Die Summe ist höher als der Kaufpreis.</strong> Dann reicht das Geld vielleicht nicht für alle Schulden. Die Banken müssen die Löschung trotzdem freigeben. Klären Sie das vor dem Notartermin.</li>
        <li><strong>Dort steht eine Zwangssicherungshypothek.</strong> Ein Gläubiger hat Geld eingeklagt (<a href="https://www.gesetze-im-internet.de/zpo/__867.html" target="_blank" rel="noopener noreferrer">§ 867 ZPO</a>). Das kann auf Zahlungsnot hinweisen. Zahlen Sie nichts, bevor der Notar die Zahlung freigibt.</li>
      </ul>

      <h2>Das steht nicht im Grundbuch</h2>
      <p>Ein leerer Auszug heißt nicht, dass es keine Lasten gibt. Diese Punkte müssen Sie woanders erfragen:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Thema</th><th role="columnheader">Hier fragen Sie nach</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Baulasten, zum Beispiel für Abstandsflächen</td><td role="cell" data-label="Hier fragen">Beim Bauamt, im <a href="/blog/baulasten-grunddienstbarkeiten">Baulastenverzeichnis</a>. In Bayern gibt es keines.</td></tr>
          <tr role="row"><td role="cell">Mieter</td><td role="cell" data-label="Hier fragen">Beim Verkäufer. Der Mietvertrag läuft nach dem Kauf weiter (<a href="https://www.gesetze-im-internet.de/bgb/__566.html" target="_blank" rel="noopener noreferrer">§ 566 BGB</a>).</td></tr>
          <tr role="row"><td role="cell">Offene Beiträge für Straße und Kanal</td><td role="cell" data-label="Hier fragen">Bei der Gemeinde: <a href="/blog/erschliessungskosten-erschliessungsbeitrag">Erschließungsbeitrag</a></td></tr>
          <tr role="row"><td role="cell">Vorkaufsrecht der Gemeinde</td><td role="cell" data-label="Hier fragen">Der Notar fragt an: <a href="/blog/vorkaufsrecht-gemeinde-milieuschutz">Vorkaufsrecht der Gemeinde</a></td></tr>
          <tr role="row"><td role="cell">Altlasten im Boden</td><td role="cell" data-label="Hier fragen">Beim Umweltamt der Stadt oder des Landkreises</td></tr>
          <tr role="row"><td role="cell">Überbau durch den Nachbarn</td><td role="cell" data-label="Hier fragen">Vor Ort und im Lageplan: <a href="/blog/ueberbau-grundstuecksgrenze-bgh-2026">Überbau an der Grundstücksgrenze</a></td></tr>
        </tbody>
      </table>

      <h2>Grundbuchauszug bekommen: Wer darf, was kostet es?</h2>
      <p>Einsicht bekommt nur, wer ein berechtigtes Interesse darlegt (<a href="https://www.gesetze-im-internet.de/gbo/__12.html" target="_blank" rel="noopener noreferrer">§ 12 GBO</a>). Neugier reicht nicht. Der einfachste Weg führt über den Verkäufer: Er bestellt den Auszug selbst oder gibt Ihnen eine schriftliche Erlaubnis.</p>
      <ul>
        <li><strong>Wo:</strong> beim Grundbuchamt, das zum Amtsgericht gehört.</li>
        <li><strong>Kosten:</strong> 10 € für den einfachen Ausdruck, 20 € für den amtlichen. Als Datei kostet er 5 € oder 10 € (<a href="https://www.gesetze-im-internet.de/gnotkg/anlage_1.html" target="_blank" rel="noopener noreferrer">Nr. 17000 bis 17003 GNotKG</a>).</li>
        <li><strong>Vorsicht bei Vermittlern im Internet:</strong> Sie verlangen laut <a href="https://www.verbraucherzentrale-niedersachsen.de/wissen/vertraege-reklamation/kundenrechte/kostenfalle-wie-private-dienstleister-bei-amtlichen-bescheinigungen-abkassieren-119830" target="_blank" rel="noopener noreferrer">Verbraucherzentrale Niedersachsen</a> rund 25 bis 34 €, zum Teil kommt die Gebühr des Amtes noch dazu.</li>
      </ul>
      <p>Achten Sie auf das Datum im Auszug. Ein Jahre altes Papier hilft Ihnen nicht, denn seitdem kann viel passiert sein. Kurz vor dem Kaufvertrag sieht auch der Notar noch einmal ins Grundbuch (<a href="https://www.gesetze-im-internet.de/beurkg/__21.html" target="_blank" rel="noopener noreferrer">§ 21 BeurkG</a>).</p>

      <h2>Checkliste für den Grundbuchauszug</h2>
      <ol>
        <li>Stimmen Flurstück, Größe und Wohnungsnummer mit dem Exposé überein?</li>
        <li>Hat die Garage ein eigenes Flurstück oder ein eigenes Blatt? Dann muss sie im Kaufvertrag extra stehen.</li>
        <li>Steht der Verkäufer in Abteilung 1? Müssen weitere Personen unterschreiben?</li>
        <li>Welche Einträge aus Abteilung 2 werden gelöscht, welche übernehmen Sie?</li>
        <li>Haben Sie die Bewilligung zu jedem Recht gelesen, das bleibt?</li>
        <li>Ist die Löschung der Grundschulden im Vertrag geregelt?</li>
        <li>Kennt Ihre Bank den Auszug? Ältere Rechte gehen ihrer Grundschuld vor (<a href="https://www.gesetze-im-internet.de/bgb/__879.html" target="_blank" rel="noopener noreferrer">§ 879 BGB</a>).</li>
      </ol>
      <p>Bei einer Eigentumswohnung gehört die <a href="/blog/teilungserklaerung-pruefen">Teilungserklärung</a> dazu. Dort steht zum Beispiel, wer Garten und Stellplatz nutzen darf. Alle weiteren Papiere finden Sie in der Liste <a href="/blog/unterlagen-vor-immobilienkauf">Unterlagen vor dem Immobilienkauf</a>.</p>

      <h2>Wann stehen Sie selbst im Grundbuch?</h2>
      <p>Eigentümer werden Sie erst mit der Eintragung in Abteilung 1 (<a href="https://www.gesetze-im-internet.de/bgb/__873.html" target="_blank" rel="noopener noreferrer">§ 873 BGB</a>), nicht schon mit der Unterschrift beim Notar. Vorher muss das Finanzamt bestätigen, dass steuerlich nichts dagegenspricht (<a href="https://www.gesetze-im-internet.de/grestg_1983/__22.html" target="_blank" rel="noopener noreferrer">§ 22 GrEStG</a>). Bis dahin sichert Sie die <a href="/blog/auflassungsvormerkung-erklaert">Auflassungsvormerkung</a> ab. Alle Schritte in der richtigen Reihenfolge zeigt der <a href="/blog/hauskauf-ablauf-leitfaden">Ablauf beim Hauskauf</a>.</p>
      <p>Den Grundbuchauszug prüft der Notar, nicht <strong>ImmoPrüf</strong>. Wir lesen das Inserat: Ist der Preis fair, was kommt an Nebenkosten dazu, welche Angaben fehlen? Dafür können Sie Ihr <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a>, ab {PREIS.einzel}.</p>
    </>
  )
}
