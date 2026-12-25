import { PREIS } from '../../../lib/preise'

export default function Vorfaelligkeitsentschaedigung() {
  return (
    <>
      <p>Wer seinen Baukredit vorzeitig ablöst, muss heute oft gar keine Vorfälligkeitsentschädigung zahlen. Denn die Bank darf nur ihren Zinsschaden verlangen. Kann sie das Geld zu einem höheren Zins neu anlegen, als Sie ihr zahlen, hat sie keinen Schaden.</p>
      <p>Genau das ist bei den meisten älteren Krediten der Fall: Wer zwischen 2016 und 2021 abgeschlossen hat, zahlt im Schnitt weniger als 2 %. Pfandbriefe, in denen Banken das Geld für die Rechnung anlegen, bringen Mitte Dezember 2026 gut 3,5 % (<a href="https://www.cash-online.de/a/vdp-institute-planen-2027-pfandbrief-neuemissionen-von-56-milliarden-euro-733416/" target="_blank" rel="noopener noreferrer">Verband deutscher Pfandbriefbanken</a>).</p>

      <h2>So hoch ist die Entschädigung heute, nach Jahrgang</h2>
      <p>Die Tabelle zeigt, was ein durchschnittlicher Kredit kostet, wenn Sie ihn im Dezember 2026 ablösen. Beispiel: 200.000 € Restschuld, 10 Jahre Zinsbindung, 2 % Tilgung.</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Kredit ausgezahlt</th><th role="columnheader">Zins damals im Schnitt</th><th role="columnheader">Entschädigung heute, höchstens</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">2017 bis 2021</td><td role="cell" data-label="Zins im Schnitt">1,1 bis 1,7 %</td><td role="cell" data-label="Höchstens"><strong>0 €</strong></td></tr>
          <tr role="row"><td role="cell">2022</td><td role="cell" data-label="Zins im Schnitt">2,4 %</td><td role="cell" data-label="Höchstens"><strong>0 €</strong></td></tr>
          <tr role="row"><td role="cell">2023</td><td role="cell" data-label="Zins im Schnitt">3,7 %</td><td role="cell" data-label="Höchstens">rund 1.400 €</td></tr>
          <tr role="row"><td role="cell">2024 und 2025</td><td role="cell" data-label="Zins im Schnitt">3,5 %</td><td role="cell" data-label="Höchstens"><strong>0 €</strong></td></tr>
          <tr role="row"><td role="cell">2026</td><td role="cell" data-label="Zins im Schnitt">3,8 %</td><td role="cell" data-label="Höchstens">rund 2.100 €</td></tr>
        </tbody>
      </table>
      <p>Eigene Rechnung mit den Durchschnittszinsen der <a href="https://statistiken.bundesbank.de/statistiken-de/zeitreihen/BBIM1/M.DE.B.A2C.O.R.A.2250.EUR.N" target="_blank" rel="noopener noreferrer">Bundesbank</a> für 5 bis 10 Jahre Zinsbindung. Neu angelegt wird zu 3,5 % bei bis zu fünf Jahren Restzeit, sonst zu 3,6 %. Kredite, die vor Mitte 2016 ausgezahlt wurden, können Sie ohnehin ohne Entschädigung kündigen, dazu gleich mehr.</p>
      <p>Das war nicht immer so. Im Jahr 2019 verlangten Banken im Schnitt noch rund zehn Prozent der Restschuld (<a href="https://www.finanztip.de/baufinanzierung/vorfaelligkeitsentschaedigung/" target="_blank" rel="noopener noreferrer">Finanztip</a>). Viele Ratgeber nennen bis heute diese alten Größenordnungen.</p>

      <h2>So rechnet die Bank</h2>
      <p>Die meisten Banken nutzen die Aktiv-Passiv-Methode, die der Bundesgerichtshof anerkannt hat. Sie läuft in vier Schritten:</p>
      <ol>
        <li>Die Bank schreibt alle Raten auf, die bis zum Ende der Zinsbindung noch gekommen wären. Bei Verträgen über zehn Jahre zählt nur die Zeit bis zu Ihrem gesetzlichen Kündigungsrecht.</li>
        <li>Sie rechnet aus, was diese Zahlungen heute wert sind, wenn sie das Geld in Pfandbriefen mit gleicher Laufzeit anlegt.</li>
        <li>Sie zieht Ihre Restschuld ab. Bleibt etwas übrig, ist das der Zinsschaden.</li>
        <li>Davon muss sie ersparte Verwaltungskosten und das entfallene Ausfallrisiko abziehen. Auch vereinbarte Sondertilgungen senken den Betrag (BGH, XI ZR 388/14).</li>
      </ol>
      <p>Wie stark der Vertragszins wirkt, zeigt diese Rechnung mit 200.000 € Restschuld, 1.000 € Monatsrate, noch fünf Jahren Bindung und 3,5 % Rendite:</p>
      <table>
        <thead>
          <tr><th>Zins im Vertrag</th><th>Obergrenze</th><th>mit 10.000 € Sondertilgung im Jahr</th></tr>
        </thead>
        <tbody>
          <tr><td>bis 3,0 %</td><td>0 €</td><td>0 €</td></tr>
          <tr><td>3,8 %</td><td>3.100 €</td><td>2.700 €</td></tr>
          <tr><td>4,0 %</td><td>4.800 €</td><td>4.300 €</td></tr>
          <tr><td>4,5 %</td><td>9.300 €</td><td>8.300 €</td></tr>
        </tbody>
      </table>

      <h2>Wann Sie vorzeitig ablösen dürfen</h2>
      <p>Während der Zinsbindung brauchen Sie einen Grund, das Gesetz nennt ihn berechtigtes Interesse (<a href="https://www.gesetze-im-internet.de/bgb/__500.html" target="_blank" rel="noopener noreferrer">§ 500 Absatz 2 BGB</a>). Dann muss die Bank mitmachen.</p>
      <ul>
        <li><strong>Sie verkaufen die Immobilie.</strong> Das ist der häufigste Fall. Warum Sie verkaufen, spielt keine Rolle.</li>
        <li><strong>Sie brauchen das Haus als Sicherheit für einen größeren Kredit,</strong> den Ihre Bank ablehnt.</li>
      </ul>
      <p>Kein Grund ist es, dass Kredite billiger geworden sind oder Sie Geld geerbt haben. Dann geht es nur, wenn die Bank freiwillig zustimmt.</p>

      <h2>In diesen Fällen darf die Bank nichts verlangen</h2>
      <ul>
        <li><strong>Zehn Jahre nach der vollständigen Auszahlung:</strong> Sie kündigen mit sechs Monaten Frist, auch wenn die Zinsbindung länger läuft (<a href="https://www.gesetze-im-internet.de/bgb/__489.html" target="_blank" rel="noopener noreferrer">§ 489 BGB</a>). Wann sich eine lange Bindung lohnt, zeigt <a href="/blog/zinsbindung-10-oder-15-jahre">Zinsbindung 10 oder 15 Jahre</a>.</li>
        <li><strong>Der Vertrag erklärt die Entschädigung nicht ausreichend:</strong> Fehlen klare Angaben zu Laufzeit, Kündigungsrecht oder Berechnung, verliert die Bank ihren Anspruch (<a href="https://www.gesetze-im-internet.de/bgb/__502.html" target="_blank" rel="noopener noreferrer">§ 502 Absatz 2 BGB</a>).</li>
        <li><strong>Eine Versicherung zahlt den Kredit zurück,</strong> die genau dafür abgeschlossen wurde.</li>
        <li><strong>Die Bank kündigt selbst,</strong> weil Sie mit den Raten im Rückstand sind (BGH, XI ZR 103/15). Dann schulden Sie nur Verzugszinsen.</li>
        <li><strong>Der Zins ist variabel,</strong> oder es handelt sich um ein Bauspardarlehen.</li>
      </ul>

      <h3>Fehler im Vertrag: Was der Bundesgerichtshof sagt</h3>
      <p>Drei Urteile zeigen, wie knapp es zugeht. Im <a href="https://www.vzbv.de/urteile/zur-berechnung-der-vorfaelligkeitsentschaedigung-beim-immobiliar" target="_blank" rel="noopener noreferrer">Dezember 2024</a> bekamen Kunden ihr Geld zurück, weil der Vertrag nur auf die „Restlaufzeit“ abstellte und das Kündigungsrecht nach zehn Jahren überging (XI ZR 75/23). Im <a href="https://www.otto-schmidt.de/news/wirtschaftsrecht/angaben-zur-berechnung-der-vorfalligkeitsentschadigung-in-einem-immobiliar-verbraucherdarlehensvertrag-2025-06-12.html" target="_blank" rel="noopener noreferrer">Mai 2025</a> musste eine Bank 7.750 € erstatten, weil die Rechenmethode nicht verständlich beschrieben war (XI ZR 22/24).</p>
      <p>Im <a href="https://www.vzbv.de/urteile/zur-vorfaelligkeitsentschaedigung-bei-darlehensvertraegen" target="_blank" rel="noopener noreferrer">Oktober 2025</a> verlor dagegen eine Kundin, die rund 33.000 € gezahlt hatte. Es genügt, wenn der Vertrag die wichtigsten Rechenschritte in groben Zügen nennt (XI ZR 187/23). Ob Ihr Vertrag einen Fehler hat, sollte ein Fachanwalt oder die Verbraucherzentrale prüfen.</p>

      <h2>Beim Umzug: Nehmen Sie den alten Kredit mit</h2>
      <p>Ein Kredit zu 1,1 % ist heute viel wert. Bei 200.000 € Restschuld zahlen Sie rund 5.600 € weniger Zinsen im Jahr als bei einem neuen zu 3,9 %. Wenn Sie verkaufen und gleichzeitig etwas Neues kaufen, fragen Sie die Bank deshalb nach einem <strong>Pfandtausch</strong>: Der Kredit läuft unverändert weiter, nur die Immobilie dahinter wechselt.</p>
      <p>Die Bank kann das nicht einfach ablehnen. Sie muss zustimmen, wenn die neue Immobilie sie genauso gut absichert, Sie alle Kosten übernehmen und ihr sonst kein Nachteil entsteht (<a href="https://lexetius.com/2004,727" target="_blank" rel="noopener noreferrer">BGH, XI ZR 398/02</a>). Es fallen Gebühren für Notar und Grundbuch an. Klären Sie den Tausch, bevor Sie den Verkauf Ihrer alten Immobilie unterschreiben.</p>

      <h2>Die Abrechnung prüfen</h2>
      <p>Die Bank muss Ihnen unverzüglich mitteilen, ob Sie vorzeitig ablösen dürfen, wie hoch die Restschuld ist und welche Entschädigung sie verlangt (<a href="https://www.gesetze-im-internet.de/bgb/__493.html" target="_blank" rel="noopener noreferrer">§ 493 Absatz 5 BGB</a>). Achten Sie auf diese Punkte:</p>
      <ul>
        <li>Welche Rendite hat sie angesetzt, von welchem Tag, und liegt Ihr Vertragszins darunter?</li>
        <li>Sind ersparte Verwaltungskosten und das Ausfallrisiko abgezogen?</li>
        <li>Sind Ihre Rechte auf Sondertilgung berücksichtigt?</li>
        <li>Endet die Rechnung spätestens zehneinhalb Jahre nach der Auszahlung?</li>
      </ul>
      <p>Die <a href="https://www.vzhh.de/themen/bauen-immobilien-energie/immobilienfinanzierung/vorfaelligkeitsentschaedigung-berechnen-lassen-weniger-zinsen-zahlen" target="_blank" rel="noopener noreferrer">Verbraucherzentrale Hamburg</a> rechnet für 125 € je Vertrag nach. In drei von zehn Fällen fand sie eine Abweichung, im Schnitt 500 bis 1.000 € (Stand Januar 2024). Zu viel gezahltes Geld können Sie in der Regel noch drei Jahre lang zurückfordern.</p>

      <h2>So vermeiden Sie das Thema beim nächsten Kredit</h2>
      <p>Vereinbaren Sie ein Recht auf <a href="/blog/sondertilgung-sinnvoll">Sondertilgung</a>, am besten 5 % im Jahr. Es senkt die Entschädigung auch dann, wenn Sie es nie nutzen. Läuft Ihre Zinsbindung bald aus, ist ein <a href="/blog/anschlussfinanzierung-forward-darlehen">Forward-Darlehen</a> meist einfacher als eine vorzeitige Ablösung. Wie sich Restschuld und Rate entwickeln, erklärt <a href="/blog/annuitaetendarlehen-erklaert">Annuitätendarlehen einfach erklärt</a>.</p>

      <h2>Fazit</h2>
      <p>Vergleichen Sie zuerst Ihren Vertragszins mit der Pfandbriefrendite. Liegt er darunter, sollte die Bank nichts verlangen. Liegt er darüber, schätzen Sie die Obergrenze mit dem Rechner oben und lassen die Abrechnung prüfen, bevor Sie zahlen.</p>
      <p>Sie verkaufen, um etwas Neues zu kaufen? ImmoPrüf wertet das Exposé der neuen Immobilie aus und zeigt Preis, Nebenkosten, Risiken und Finanzierung: <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a>, ab {PREIS.einzel}.</p>
    </>
  )
}
