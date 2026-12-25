import { PREIS } from '../../../lib/preise'

export default function Zinsbindung10Oder15Jahre() {
  return (
    <>
      <p>Die Bank nennt Ihnen zwei Zinssätze, und der für 15 Jahre ist etwas höher. Lohnt sich das? Es kommt auf eine einzige Zahl an: den Zins, der in zehn Jahren gelten müsste, damit beide Wege gleich viel kosten. Wir nennen ihn Grenzzins. Oben können Sie ihn für Ihr Angebot ausrechnen.</p>
      <p>Für den Überschlag im Kopf genügt eine Regel: <strong>Grenzzins = Zins für 10 Jahre plus knapp fünfmal der Aufschlag für 15 Jahre.</strong> Bei 3,92 % und 0,2 Prozentpunkten Aufschlag sind das 4,85 %. Nur wenn der Bauzins in zehn Jahren darüber liegt, waren 15 Jahre die bessere Wahl.</p>

      <h2>So kommt der Grenzzins zustande</h2>
      <p>Fair vergleichen lässt sich nur mit derselben Monatsrate. Wer bei 10 Jahren die kleinere Rate nimmt, zahlt auch weniger zurück. Unser Beispiel: 300.000 € Darlehen und in beiden Fällen 1.530 € im Monat.</p>
      <ul>
        <li><strong>10 Jahre zu 3,92 %:</strong> Nach zehn Jahren sind noch 219.353 € offen. Dafür brauchen Sie einen neuen Zins.</li>
        <li><strong>15 Jahre zu 4,12 %:</strong> Nach 15 Jahren sind noch 175.740 € offen.</li>
        <li><strong>Gleichstand:</strong> Der erste Kredit kommt nach 15 Jahren auf dieselbe Restschuld, wenn der neue Zins 4,85 % beträgt.</li>
      </ul>

      <h2>Wie oft lag der Bauzins so hoch?</h2>
      <p>Dafür haben wir die <a href="https://statistiken.bundesbank.de/statistiken-de/zeitreihen/BBIM1/M.DE.B.A2C.O.R.A.2250.EUR.N" target="_blank" rel="noopener noreferrer">Zinsstatistik der Bundesbank</a> ausgewertet. Sie nennt für jeden Monat seit Januar 2003 den Durchschnitt neuer Baukredite mit 5 bis 10 Jahren Zinsbindung. Bis Oktober 2026 sind das 286 Monate.</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Aufschlag für 15 Jahre</th><th role="columnheader">Grenzzins</th><th role="columnheader">Bauzins seit 2003 darüber</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">0,1 Punkte</td><td role="cell" data-label="Grenzzins">4,38 %</td><td role="cell" data-label="Seit 2003 darüber">in 69 von 286 Monaten, zuletzt August 2009</td></tr>
          <tr role="row"><td role="cell">0,2 Punkte</td><td role="cell" data-label="Grenzzins">4,85 %</td><td role="cell" data-label="Seit 2003 darüber">in 38 Monaten, zuletzt November 2008</td></tr>
          <tr role="row"><td role="cell">0,3 Punkte</td><td role="cell" data-label="Grenzzins">5,33 %</td><td role="cell" data-label="Seit 2003 darüber">in einem Monat, Januar 2003</td></tr>
          <tr role="row"><td role="cell">0,4 Punkte</td><td role="cell" data-label="Grenzzins">5,82 %</td><td role="cell" data-label="Seit 2003 darüber">nie</td></tr>
        </tbody>
      </table>
      <p>Gerechnet mit 3,92 % für 10 Jahre und 2 % Tilgung. Die Bundesbank misst Effektivzinsen, die etwas über dem Sollzins liegen.</p>
      <p>Das ist keine Vorhersage. Die Tabelle zeigt aber, wann die Bank sich die Sicherheit teuer bezahlen lässt: Ab 0,3 Punkten Aufschlag muss der Zins auf eine Höhe steigen, die es seit 2003 nur in einem einzigen Monat gab.</p>

      <h2>Was Sie gewinnen und was Sie riskieren</h2>
      <p>Hier ist das Ergebnis nach 15 Jahren, je nachdem, wie hoch der Bauzins in zehn Jahren steht. Beispiel wie oben: 300.000 €, 3,92 oder 4,12 %, 1.530 € Rate.</p>
      <table>
        <thead>
          <tr><th>Bauzins in zehn Jahren</th><th>Günstiger</th><th>Unterschied</th></tr>
        </thead>
        <tbody>
          <tr><td>2 %</td><td>10 Jahre</td><td>9.900 €</td></tr>
          <tr><td>3 %</td><td>10 Jahre</td><td>9.100 €</td></tr>
          <tr><td>4 %</td><td>10 Jahre</td><td>8.200 €</td></tr>
          <tr><td>4,85 %</td><td>beide gleich</td><td>0 €</td></tr>
          <tr><td>6 %</td><td>15 Jahre</td><td>13.400 €</td></tr>
          <tr><td>7 %</td><td>15 Jahre</td><td>25.700 €</td></tr>
        </tbody>
      </table>
      <p>Der mögliche Verlust ist begrenzt, der mögliche Gewinn nicht. Fallen die Zinsen, kostet die lange Bindung hier rund 8.000 bis 10.000 €. Mehr wird es kaum, weil Sie nach zehn Jahren kündigen dürfen. Der Aufschlag ist also der Preis für eine Versicherung gegen steigende Zinsen.</p>

      <h2>Nach zehn Jahren kommen Sie immer heraus</h2>
      <p>Jeden Kredit mit festem Zins dürfen Sie zehn Jahre nach der vollständigen Auszahlung kündigen, auch wenn 15 oder 20 Jahre vereinbart sind (<a href="https://www.gesetze-im-internet.de/bgb/__489.html" target="_blank" rel="noopener noreferrer">§ 489 BGB</a>). Eine Entschädigung kostet das nicht, und die Bank kann es im Vertrag nicht ausschließen. Vier Punkte sollten Sie kennen:</p>
      <ul>
        <li><strong>Frist:</strong> Die Kündigung wirkt nach sechs Monaten. Frei sind Sie also frühestens nach zehneinhalb Jahren.</li>
        <li><strong>Geld bereithalten:</strong> Zahlen Sie die Restschuld nicht binnen zwei Wochen nach Ablauf der Frist, gilt die Kündigung als nicht erfolgt. Schließen Sie den neuen Kredit vorher ab.</li>
        <li><strong>Teilweise kündigen:</strong> Sie können auch nur einen Teil des Kredits kündigen.</li>
        <li><strong>Neue Absprachen:</strong> Vereinbaren Sie nach der Auszahlung etwas Neues zu Zins oder Rückzahlung, beginnen die zehn Jahre von vorn.</li>
      </ul>
      <p>Die Bank hat dieses Recht nicht. Sie bleibt die vollen 15 Jahre an den Zins gebunden.</p>

      <h2>Bauzinsen im Dezember 2026</h2>
      <table>
        <thead>
          <tr><th>Zinsbindung</th><th>Dr. Klein, Sollzins</th><th>Finanztip, Effektivzins</th></tr>
        </thead>
        <tbody>
          <tr><td>5 Jahre</td><td>3,98 %</td><td>4,1 %</td></tr>
          <tr><td>10 Jahre</td><td>3,92 %</td><td>4,0 %</td></tr>
          <tr><td>15 Jahre</td><td>4,12 %</td><td>4,4 %</td></tr>
          <tr><td>20 Jahre</td><td>4,23 %</td><td>4,6 %</td></tr>
        </tbody>
      </table>
      <p>Beides sind gute Angebote für Käufer mit viel Eigenkapital: <a href="https://www.drklein.de/aktuelle-bauzinsen.html" target="_blank" rel="noopener noreferrer">Dr. Klein</a> nennt Bestzinsen vom 21. Dezember, <a href="https://www.finanztip.de/baufinanzierung/hypothekenzinsen/" target="_blank" rel="noopener noreferrer">Finanztip</a> den Stand vom 18. Dezember für einen Kredit über 60 % des Immobilienwerts.</p>
      <p>Achten Sie auf den Abstand zwischen 10 und 15 Jahren. Er beträgt einmal 0,2 und einmal 0,4 Punkte. Damit springt der Grenzzins von 4,9 auf 5,9 %. Holen Sie deshalb mehrere Angebote ein und lassen Sie sich immer beide Zinssätze nennen.</p>

      <h2>Wann 10 Jahre passen und wann 15</h2>
      <p>Aus der Rechnung ergibt sich eine einfache Faustregel. Sie ersetzt keine Beratung für Ihren Einzelfall.</p>
      <p><strong>10 Jahre passen besser, wenn</strong></p>
      <ul>
        <li>der Aufschlag für 15 Jahre bei 0,3 Punkten oder mehr liegt,</li>
        <li>Sie in den nächsten Jahren viel zurückzahlen wollen, zum Beispiel über <a href="/blog/sondertilgung-sinnvoll">Sondertilgungen</a>,</li>
        <li>Sie eine höhere Rate nach zehn Jahren verkraften könnten.</li>
      </ul>
      <p><strong>15 Jahre passen besser, wenn</strong></p>
      <ul>
        <li>der Aufschlag höchstens 0,2 Punkte beträgt,</li>
        <li>Ihre Rate schon heute knapp ist und nicht steigen darf,</li>
        <li>Sie mit nur 1 bis 2 % tilgen. Dann ist nach zehn Jahren noch viel offen, und ein höherer Zins trifft Sie stärker.</li>
      </ul>

      <h2>Der Mittelweg: 10 Jahre nehmen, wie bei 15 zahlen</h2>
      <p>Viele wählen 10 Jahre wegen der kleineren Rate und verschenken so den Vorteil. Bei je 2 % Tilgung kostet der Kredit aus unserem Beispiel 1.480 € im Monat, mit 15 Jahren Bindung 1.530 €. Zahlen Sie auch bei 10 Jahren die 1.530 €, sind nach zehn Jahren rund 7.300 € mehr getilgt: 219.353 statt 226.685 € Restschuld.</p>
      <p>Warum eine etwas höhere Rate so viel bewirkt, erklärt <a href="/blog/annuitaetendarlehen-erklaert">Annuitätendarlehen einfach erklärt</a>. Auch mehr <a href="/blog/eigenkapital-immobilienkauf">Eigenkapital</a> senkt Zins und Restschuld. Wie es nach der Zinsbindung weitergeht, lesen Sie unter <a href="/blog/anschlussfinanzierung-forward-darlehen">Anschlussfinanzierung und Forward-Darlehen</a>, den ganzen Weg zum Kredit im <a href="/blog/baufinanzierung-leitfaden">Leitfaden Baufinanzierung</a>.</p>

      <h2>Fazit</h2>
      <p>Lassen Sie sich zwei Zinssätze geben und rechnen Sie den Grenzzins aus. Bis 0,2 Punkte Aufschlag sind 15 Jahre eine günstige Versicherung. Ab 0,3 Punkten nehmen Sie eher 10 Jahre und stecken den Unterschied in die Tilgung.</p>
      <p>Vor dem Kredit steht die Frage, ob die Immobilie ihren Preis wert ist. ImmoPrüf wertet Ihr Exposé aus und zeigt Preis, Nebenkosten, Risiken und Finanzierung in einem Bericht: <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a>, ab {PREIS.einzel}.</p>
    </>
  )
}
