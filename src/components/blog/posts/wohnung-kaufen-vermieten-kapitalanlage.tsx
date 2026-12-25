import { PREIS } from '../../../lib/preise'

export default function WohnungKaufenVermietenKapitalanlage() {
  return (
    <>
      <p>Eine vermietete Wohnung trägt sich selbst, wenn die Miete nach allen Kosten für Zins und Tilgung reicht. Das prüfen Sie mit einer Formel:</p>
      <p><strong>(Kaltmiete minus eigene Kosten) × 12 ÷ (Zins + Tilgung) = Darlehen, das die Miete trägt</strong></p>
      <p>Ein Beispiel: Von 1.000 € Kaltmiete bleiben nach 220 € eigenen Kosten 780 € im Monat. Bei 4 % Zins und 2 % Tilgung trägt das ein Darlehen von 156.000 €. Kostet die Wohnung 300.000 €, müssen Sie den Rest und die Kaufnebenkosten selbst mitbringen. Sonst zahlen Sie jeden Monat dazu.</p>
      <p>Dieser Artikel zeigt die ganze Rechnung, die Steuerregeln und welche Miete erlaubt ist. Er ist keine Anlageberatung.</p>

      <h2>Beispiel: Wohnung für 300.000 €, vermietet für 1.000 €</h2>
      <p>Die Annahmen: 75 m², Baujahr 1995, 10 % Kaufnebenkosten, 120.000 € Eigenkapital und ein Darlehen über 210.000 € zu 4,0 % Zins und 2 % Tilgung.</p>
      <table>
        <thead>
          <tr><th>Posten im Monat</th><th>Betrag</th></tr>
        </thead>
        <tbody>
          <tr><td>Kaltmiete</td><td>+1.000 €</td></tr>
          <tr><td>Verwaltung</td><td>−30 €</td></tr>
          <tr><td>Erhaltungsrücklage (1,50 €/m²)</td><td>−113 €</td></tr>
          <tr><td>Mietausfall und Reparaturen in der Wohnung</td><td>−77 €</td></tr>
          <tr><td>Zins im ersten Monat</td><td>−700 €</td></tr>
          <tr><td>Tilgung im ersten Monat</td><td>−350 €</td></tr>
          <tr><td><strong>Ergebnis vor Steuer</strong></td><td><strong>−270 €</strong></td></tr>
        </tbody>
      </table>
      <p>Sie zahlen also 270 € im Monat dazu. Die Tilgung ist dabei kein Verlust, denn damit zahlen Sie Ihren Kredit ab. Nach zehn Jahren sind von den 210.000 € noch rund 158.000 € offen.</p>
      <p>Verwaltung und Reparaturen dürfen Sie nicht auf den Mieter umlegen (<a href="https://www.gesetze-im-internet.de/betrkv/__1.html" target="_blank" rel="noopener noreferrer">§ 1 BetrKV</a>). Planen Sie dafür 20 bis 25 % der Kaltmiete ein, hier sind es 22 %.</p>

      <h3>Drei Kennzahlen für jedes Angebot</h3>
      <ul>
        <li><strong>Bruttomietrendite:</strong> Jahreskaltmiete geteilt durch Kaufpreis. Hier 12.000 € ÷ 300.000 € = 4,0 %.</li>
        <li><strong>Nettomietrendite:</strong> Miete nach eigenen Kosten geteilt durch Kaufpreis mit Nebenkosten. Hier 9.360 € ÷ 330.000 € = 2,8 %.</li>
        <li><strong>Kaufpreisfaktor:</strong> Kaufpreis geteilt durch Jahreskaltmiete. Hier 25.</li>
      </ul>
      <p>Vergleichen Sie die Nettomietrendite mit dem Zins. Im Beispiel kostet der Kredit 4,0 %, die Wohnung bringt aber nur 2,8 %. Dann macht mehr Kredit das Geschäft schlechter. Es rechnet sich nur, wenn die Miete oder der Wert der Wohnung steigt. Was gute Werte sind, steht im Ratgeber zu <a href="/blog/kaufpreisfaktor-mietrendite">Kaufpreisfaktor und Mietrendite</a>. Ihre eigenen Zahlen rechnen Sie im <a href="/mietrendite-rechner">Mietrendite-Rechner</a> durch.</p>

      <h2>Welche Miete Sie ansetzen dürfen</h2>
      <p>Rechnen Sie nicht mit der Wunschmiete aus dem Exposé. Das Gesetz setzt Grenzen:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Situation</th><th role="columnheader">Was gilt</th><th role="columnheader">Gesetz</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Die Wohnung ist schon vermietet</td><td role="cell" data-label="Was gilt">Der alte Mietvertrag läuft weiter. Sie treten an die Stelle des Verkäufers.</td><td role="cell" data-label="Gesetz"><a href="https://www.gesetze-im-internet.de/bgb/__566.html" target="_blank" rel="noopener noreferrer">§ 566 BGB</a></td></tr>
          <tr role="row"><td role="cell">Miete im laufenden Vertrag erhöhen</td><td role="cell" data-label="Was gilt">Bis zur ortsüblichen Vergleichsmiete, höchstens 20 % in drei Jahren. In Gebieten mit Wohnungsmangel 15 %.</td><td role="cell" data-label="Gesetz"><a href="https://www.gesetze-im-internet.de/bgb/__558.html" target="_blank" rel="noopener noreferrer">§ 558 BGB</a></td></tr>
          <tr role="row"><td role="cell">Neu vermieten, wo die Mietpreisbremse gilt</td><td role="cell" data-label="Was gilt">Höchstens 10 % über der ortsüblichen Vergleichsmiete.</td><td role="cell" data-label="Gesetz"><a href="https://www.gesetze-im-internet.de/bgb/__556d.html" target="_blank" rel="noopener noreferrer">§ 556d BGB</a></td></tr>
          <tr role="row"><td role="cell">Wohnung, die erst nach dem 1. Oktober 2014 genutzt und vermietet wurde</td><td role="cell" data-label="Was gilt">Keine Mietpreisbremse.</td><td role="cell" data-label="Gesetz"><a href="https://www.gesetze-im-internet.de/bgb/__556f.html" target="_blank" rel="noopener noreferrer">§ 556f BGB</a></td></tr>
          <tr role="row"><td role="cell">Erste Vermietung nach einer umfassenden Modernisierung</td><td role="cell" data-label="Was gilt">Keine Mietpreisbremse.</td><td role="cell" data-label="Gesetz"><a href="https://www.gesetze-im-internet.de/bgb/__556f.html" target="_blank" rel="noopener noreferrer">§ 556f BGB</a></td></tr>
        </tbody>
      </table>
      <p>Die Vergleichsmiete finden Sie im Mietspiegel Ihrer Stadt. Machen Sie danach die Gegenprobe mit 10 % weniger Miete: Können Sie den Zuschuss dann noch tragen?</p>

      <h3>Selbst einziehen geht oft erst nach Jahren</h3>
      <p>Wurde die Wohnung erst nach dem Einzug des Mieters in Eigentum umgewandelt, sind Sie nach dem Kauf gebunden. Drei Jahre lang dürfen Sie dem Mieter nicht wegen Eigenbedarfs kündigen. In Gebieten mit Wohnungsmangel können es bis zu zehn Jahre sein (<a href="https://www.gesetze-im-internet.de/bgb/__577a.html" target="_blank" rel="noopener noreferrer">§ 577a BGB</a>). Die Frist für Ihr Bundesland und den üblichen Preisabschlag zeigt <a href="/blog/vermietete-wohnung-kaufen">Vermietete Wohnung kaufen</a>.</p>

      <h2>Was die Mietrechtsreform ändert</h2>
      <p>Der Bundestag hat am 17. Dezember 2026 eine Reform des Mietrechts beschlossen (Drucksachen <a href="https://dserver.bundestag.de/btd/21/068/2106807.pdf" target="_blank" rel="noopener noreferrer">21/6807</a> und <a href="https://dserver.bundestag.de/btd/21/099/2109936.pdf" target="_blank" rel="noopener noreferrer">21/9936</a>). Der Bundesrat ist noch am Zug (Stand: 21. Dezember 2026). Danach soll gelten:</p>
      <ul>
        <li><strong>Indexmiete:</strong> In Gebieten mit Wohnungsmangel zählt Inflation über 3 % im Jahr nur noch zur Hälfte. Bei 5 % Inflation steigt die Miete also höchstens um 4 %. Das betrifft auch bestehende Verträge.</li>
        <li><strong>Möblierte Wohnung:</strong> Wo die Mietpreisbremse gilt, darf der Zuschlag im Monat höchstens 1 % vom aktuellen Wert der Möbel betragen. Bei voller Ausstattung gelten bis zu 10 % der Miete als angemessen. Sie müssen den Zuschlag nennen, bevor der Mieter unterschreibt.</li>
        <li><strong>Vermieten auf Zeit:</strong> Die Ausnahme von der Mietpreisbremse gilt nur noch für höchstens sechs Monate. Braucht der Mieter die Wohnung unerwartet länger, sind bis zu zehn Monate möglich.</li>
        <li><strong>Mietschulden:</strong> Zahlt der Mieter alles rechtzeitig nach, wird auch eine ordentliche Kündigung unwirksam. Das geht einmal je Mietverhältnis. Außerhalb der Gebiete mit Wohnungsmangel gilt es nicht, wenn Sie höchstens drei Wohnungen vermieten.</li>
      </ul>
      <p>Die Regeln zu Indexmiete und Mietschulden sollen am Tag nach der Veröffentlichung im Bundesgesetzblatt starten. Die Regeln zu Möbeln und Vermietung auf Zeit kommen am ersten Tag des vierten Monats danach und gelten nur für neue Verträge.</p>

      <h2>Steuern: Was Sie absetzen können</h2>
      <p>Mieteinnahmen müssen Sie versteuern. Davon ziehen Sie Ihre Kosten ab:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Posten</th><th role="columnheader">Regel</th><th role="columnheader">Grundlage</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Schuldzinsen</td><td role="cell" data-label="Regel">Voll absetzbar, die Tilgung dagegen nicht</td><td role="cell" data-label="Grundlage"><a href="https://www.gesetze-im-internet.de/estg/__9.html" target="_blank" rel="noopener noreferrer">§ 9 EStG</a></td></tr>
          <tr role="row"><td role="cell">Abschreibung auf das Gebäude</td><td role="cell" data-label="Regel">2 % im Jahr. Fertig ab 2023: 3 %. Fertig vor 1925: 2,5 %. Der Boden zählt nicht mit.</td><td role="cell" data-label="Grundlage"><a href="https://www.gesetze-im-internet.de/estg/__7.html" target="_blank" rel="noopener noreferrer">§ 7 Abs. 4 EStG</a></td></tr>
          <tr role="row"><td role="cell">Neubau, gekauft bis zum Ende des Baujahres</td><td role="cell" data-label="Regel">Auf Wunsch 5 % vom jeweiligen Restwert statt 3 %, bei Kaufvertrag vor Oktober 2029</td><td role="cell" data-label="Grundlage"><a href="https://www.gesetze-im-internet.de/estg/__7.html" target="_blank" rel="noopener noreferrer">§ 7 Abs. 5a EStG</a></td></tr>
          <tr role="row"><td role="cell">Verwaltung und Fahrten zur Wohnung</td><td role="cell" data-label="Regel">Voll absetzbar</td><td role="cell" data-label="Grundlage"><a href="https://www.gesetze-im-internet.de/estg/__9.html" target="_blank" rel="noopener noreferrer">§ 9 EStG</a></td></tr>
          <tr role="row"><td role="cell">Erhaltungsrücklage im Hausgeld</td><td role="cell" data-label="Regel">Erst absetzbar, wenn die Gemeinschaft das Geld für Arbeiten ausgibt</td><td role="cell" data-label="Grundlage"><a href="https://www.bundesfinanzhof.de/de/presse/pressemeldungen/detail/noch-kein-steuerabzug-fuer-hausgeldzahlungen-in-die-erhaltungsruecklage/" target="_blank" rel="noopener noreferrer">BFH IX R 19/24</a></td></tr>
          <tr role="row"><td role="cell">Reparaturen</td><td role="cell" data-label="Regel">Sofort absetzbar. Größere Beträge dürfen Sie auf zwei bis fünf Jahre verteilen.</td><td role="cell" data-label="Grundlage"><a href="https://www.gesetze-im-internet.de/estdv_1955/__82b.html" target="_blank" rel="noopener noreferrer">§ 82b EStDV</a></td></tr>
        </tbody>
      </table>
      <p><strong>Die Falle bei Renovierungen:</strong> Geben Sie in den ersten drei Jahren mehr als 15 % des Gebäudewerts für Reparaturen und Modernisierung aus, zählt alles zum Kaufpreis des Gebäudes. Dann können Sie die Kosten nur noch über die Abschreibung geltend machen. Gerechnet wird ohne Umsatzsteuer (<a href="https://www.gesetze-im-internet.de/estg/__6.html" target="_blank" rel="noopener noreferrer">§ 6 Abs. 1 Nr. 1a EStG</a>).</p>

      <h3>Wie viel die Steuer im Beispiel ausmacht</h3>
      <p>Im ersten Jahr stehen 12.000 € Miete rund 8.300 € Zinsen, 360 € Verwaltung und 4.950 € Abschreibung gegenüber. Die Abschreibung ist mit 2 % auf einen Gebäudeanteil von 75 % gerechnet. Es bleibt ein Verlust von rund 1.600 €.</p>
      <p>Bei einem Steuersatz von 35 % sparen Sie damit rund 570 € im Jahr. Sie zahlen also statt 270 € noch rund 220 € im Monat dazu. Mit jedem Jahr werden die Zinsen kleiner, bis aus dem Verlust ein Gewinn wird, den Sie versteuern. Die Steuer macht aus einem schlechten Kauf keinen guten.</p>

      <h3>Verkauf und günstige Miete</h3>
      <ul>
        <li>Verkaufen Sie innerhalb von zehn Jahren nach dem Kauf, müssen Sie den Gewinn versteuern (<a href="https://www.gesetze-im-internet.de/estg/__23.html" target="_blank" rel="noopener noreferrer">§ 23 EStG</a>). Was bei geerbten Immobilien gilt, steht in <a href="/blog/haus-geerbt-verkaufen-vermieten">Haus geerbt: verkaufen oder vermieten?</a></li>
        <li>Vermieten Sie günstig, etwa an Angehörige, sollte die Miete mindestens 66 % der ortsüblichen Miete betragen. Dann bleiben alle Kosten absetzbar (<a href="https://www.gesetze-im-internet.de/estg/__21.html" target="_blank" rel="noopener noreferrer">§ 21 EStG</a>).</li>
      </ul>

      <h2>Was Sie vor dem Kauf prüfen sollten</h2>
      <ol>
        <li><strong>Mietvertrag:</strong> Lassen Sie sich alle Nachträge, die letzte Mieterhöhung und den Nachweis über die Kaution geben. Liegt die Miete über oder unter dem Mietspiegel?</li>
        <li><strong>Zahlungen:</strong> Fragen Sie nach Rückständen und den letzten Nebenkostenabrechnungen.</li>
        <li><strong>Gemeinschaft:</strong> Lesen Sie die Protokolle der Eigentümerversammlungen und den Vermögensbericht. Steht eine große Reparatur an und fehlt das Geld, droht eine <a href="/blog/hausgeld-ruecklagen-sonderumlage">Sonderumlage</a>.</li>
        <li><strong>Reserve:</strong> Legen Sie mehrere Monatsraten zurück. Bleibt die Miete aus, läuft der Kredit weiter.</li>
      </ol>
      <p><strong>ImmoPrüf</strong> rechnet Ihnen für ein konkretes Angebot aus, ob der Preis zur Lage passt, was der Kauf insgesamt kostet und welche Fragen offen sind. Mehr dazu unter <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a> (ab {PREIS.einzel}). Eine Steuerberatung ersetzt das nicht.</p>
    </>
  )
}
