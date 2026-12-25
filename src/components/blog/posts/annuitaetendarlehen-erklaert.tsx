import { PREIS } from '../../../lib/preise'

export default function AnnuitaetendarlehenErklaert() {
  return (
    <>
      <p>Beim Annuitätendarlehen zahlen Sie jeden Monat dieselbe Rate, solange die Zinsbindung läuft. Die Rate besteht aus Zins und Tilgung. Der Zins wird von Monat zu Monat kleiner, die Tilgung größer. So berechnen Sie die Rate:</p>
      <p><strong>Darlehen × (Sollzins + Anfangstilgung) ÷ 12 = Monatsrate</strong></p>
      <p>Ein Beispiel: 300.000 € × (4 % + 2 %) ÷ 12 = 1.500 € im Monat. Alle Tabellen auf dieser Seite rechnen mit diesem Kredit. 4 % entsprechen etwa den Bauzinsen im Dezember 2026. Ihre eigenen Zahlen setzen Sie im <a href="/tilgungsrechner">Tilgungsrechner</a> ein.</p>

      <h2>Tilgungsplan: 300.000 € zu 4 % Zins und 2 % Tilgung</h2>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Ende von Jahr</th><th role="columnheader">Zins in der Rate</th><th role="columnheader">Tilgung in der Rate</th><th role="columnheader">Restschuld</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Jahr 1</td><td role="cell" data-label="Zins in der Rate">981 €</td><td role="cell" data-label="Tilgung in der Rate">519 €</td><td role="cell" data-label="Restschuld">293.889 €</td></tr>
          <tr role="row"><td role="cell">Jahr 5</td><td role="cell" data-label="Zins in der Rate">892 €</td><td role="cell" data-label="Tilgung in der Rate">608 €</td><td role="cell" data-label="Restschuld">266.851 €</td></tr>
          <tr role="row"><td role="cell">Jahr 10</td><td role="cell" data-label="Zins in der Rate">757 €</td><td role="cell" data-label="Tilgung in der Rate">743 €</td><td role="cell" data-label="Restschuld">226.375 €</td></tr>
          <tr role="row"><td role="cell">Jahr 15</td><td role="cell" data-label="Zins in der Rate">593 €</td><td role="cell" data-label="Tilgung in der Rate">907 €</td><td role="cell" data-label="Restschuld">176.955 €</td></tr>
          <tr role="row"><td role="cell">Jahr 20</td><td role="cell" data-label="Zins in der Rate">392 €</td><td role="cell" data-label="Tilgung in der Rate">1.108 €</td><td role="cell" data-label="Restschuld">116.613 €</td></tr>
          <tr role="row"><td role="cell">Jahr 25</td><td role="cell" data-label="Zins in der Rate">148 €</td><td role="cell" data-label="Tilgung in der Rate">1.352 €</td><td role="cell" data-label="Restschuld">42.935 €</td></tr>
        </tbody>
      </table>
      <p>Im allerersten Monat gehen 1.000 € an die Bank und 500 € in die Tilgung. Nach zehn Jahren ist es etwa halb und halb. Abbezahlt ist der Kredit nach 27 Jahren und 7 Monaten. Bis dahin haben Sie rund 195.000 € Zinsen bezahlt, wenn der Zins immer bei 4 % bleibt.</p>
      <p>Die Bank rechnet den Zins jeden Monat neu aus, und zwar nur auf das, was Sie noch schulden. Deshalb sinkt er mit jeder Rate. Weil die Rate gleich bleibt, geht das Gesparte in die Tilgung.</p>

      <h2>1, 2 oder 3 % Tilgung: Der Unterschied</h2>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Tilgung am Anfang</th><th role="columnheader">Monatsrate</th><th role="columnheader">Rest nach 10 Jahren</th><th role="columnheader">Abbezahlt nach</th><th role="columnheader">Zinsen insgesamt</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">1 %</td><td role="cell" data-label="Monatsrate">1.250 €</td><td role="cell" data-label="Rest nach 10 Jahren">263.188 €</td><td role="cell" data-label="Abbezahlt nach">40 Jahren und 4 Monaten</td><td role="cell" data-label="Zinsen insgesamt">304.545 €</td></tr>
          <tr role="row"><td role="cell">2 %</td><td role="cell" data-label="Monatsrate">1.500 €</td><td role="cell" data-label="Rest nach 10 Jahren">226.375 €</td><td role="cell" data-label="Abbezahlt nach">27 Jahren und 7 Monaten</td><td role="cell" data-label="Zinsen insgesamt">195.199 €</td></tr>
          <tr role="row"><td role="cell">3 %</td><td role="cell" data-label="Monatsrate">1.750 €</td><td role="cell" data-label="Rest nach 10 Jahren">189.563 €</td><td role="cell" data-label="Abbezahlt nach">21 Jahren und 3 Monaten</td><td role="cell" data-label="Zinsen insgesamt">145.573 €</td></tr>
        </tbody>
      </table>
      <p>Mit 250 € mehr im Monat sind Sie also gut sechs Jahre früher fertig und sparen rund 50.000 € Zinsen. Bei nur 1 % Tilgung zahlen Sie am Ende mehr Zinsen, als Sie sich geliehen haben.</p>
      <p>Wählen Sie die Tilgung so hoch, dass die Rate auch mit weniger Einkommen noch passt. Mindestens 2 % sind ein guter Anfang. Fragen Sie nach einem kostenlosen Wechsel des Tilgungssatzes und nach <a href="/blog/sondertilgung-sinnvoll">Sondertilgungen</a>. Dann bleiben Sie beweglich.</p>

      <h3>Wenn Sie zu einem festen Termin fertig sein wollen</h3>
      <p>Beim Volltilgerdarlehen legen Sie das Ende fest, und die Bank rechnet die Rate dazu aus. Der Zins gilt bis zum Schluss, eine zweite Finanzierung brauchen Sie nicht. Für 300.000 € zu 4 % sind das:</p>
      <table>
        <thead>
          <tr><th>Abbezahlt in</th><th>Monatsrate</th><th>Zinsen insgesamt</th></tr>
        </thead>
        <tbody>
          <tr><td>15 Jahren</td><td>2.219 €</td><td>99.431 €</td></tr>
          <tr><td>20 Jahren</td><td>1.818 €</td><td>136.306 €</td></tr>
          <tr><td>25 Jahren</td><td>1.584 €</td><td>175.053 €</td></tr>
          <tr><td>30 Jahren</td><td>1.432 €</td><td>215.609 €</td></tr>
        </tbody>
      </table>
      <p>So lange Zinsbindungen kosten meist etwas mehr als 4 %. Die Tabelle zeigt deshalb die Größenordnung, kein Angebot.</p>

      <h2>Was nach der Zinsbindung passiert</h2>
      <p>Nach zehn Jahren sind im Beispiel noch 226.375 € offen. Dafür brauchen Sie einen neuen Zins, die <a href="/blog/anschlussfinanzierung-forward-darlehen">Anschlussfinanzierung</a>. Wollen Sie zum selben Termin fertig werden wie geplant, ändert sich die Rate so:</p>
      <table>
        <thead>
          <tr><th>Neuer Zins nach 10 Jahren</th><th>Neue Monatsrate</th></tr>
        </thead>
        <tbody>
          <tr><td>3 %</td><td>1.386 €</td></tr>
          <tr><td>4 %</td><td>1.500 €</td></tr>
          <tr><td>5 %</td><td>1.619 €</td></tr>
          <tr><td>6 %</td><td>1.743 €</td></tr>
        </tbody>
      </table>
      <p>Ihre Bank muss Ihnen spätestens drei Monate vor dem Ende der Zinsbindung sagen, ob und zu welchem Zins sie weitermacht (<a href="https://www.gesetze-im-internet.de/bgb/__493.html" target="_blank" rel="noopener noreferrer">§ 493 BGB</a>). Warten Sie nicht darauf. Vergleichen Sie früher.</p>
      <p>Haben Sie länger als zehn Jahre gebunden, kommen Sie trotzdem heraus: Zehn Jahre nach der vollständigen Auszahlung dürfen Sie mit sechs Monaten Frist kündigen, ohne Entschädigung (<a href="https://www.gesetze-im-internet.de/bgb/__489.html" target="_blank" rel="noopener noreferrer">§ 489 BGB</a>). Ob sich die längere Bindung lohnt, zeigt der Vergleich <a href="/blog/zinsbindung-10-oder-15-jahre">10 oder 15 Jahre Zinsbindung</a>.</p>

      <h2>Sollzins oder Effektivzins: Womit Sie was machen</h2>
      <ul>
        <li><strong>Sollzins:</strong> Damit rechnen Sie Ihre Rate aus.</li>
        <li><strong>Effektivzins:</strong> Damit vergleichen Sie Angebote. Er enthält auch andere Kosten des Kredits, zum Beispiel für die Vermittlung und die Bewertung der Immobilie. Die Bank muss ihn nennen (<a href="https://www.gesetze-im-internet.de/pangv_2022/__16.html" target="_blank" rel="noopener noreferrer">§ 16 PAngV</a>).</li>
      </ul>
      <p>Vergleichen Sie nur Angebote mit gleicher Zinsbindung, gleichem Darlehen und gleicher Rate. Dann genügt ein Blick auf die Restschuld am Ende: Die kleinere gewinnt.</p>
      <p>Wie viel ein kleiner Unterschied ausmacht, zeigt das Beispiel mit 1.500 € Rate: Bei 4,25 % statt 4 % schulden Sie nach zehn Jahren rund 8.300 € mehr.</p>

      <h2>Den Tilgungsplan bekommen Sie von der Bank</h2>
      <p>Darin steht für jede Rate, wie viel Zins und wie viel Tilgung sie enthält und was danach noch offen ist. Auch wenn der Vertrag schon läuft, dürfen Sie einen Tilgungsplan verlangen, sobald ein Termin für die Rückzahlung feststeht (<a href="https://www.gesetze-im-internet.de/bgb/__492.html" target="_blank" rel="noopener noreferrer">§ 492 Abs. 3 BGB</a>).</p>

      <h2>Welche anderen Darlehen gibt es?</h2>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Darlehen</th><th role="columnheader">So zahlen Sie</th><th role="columnheader">Passt, wenn</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Annuitätendarlehen</td><td role="cell" data-label="So zahlen Sie">Gleiche Rate, die Tilgung wächst</td><td role="cell" data-label="Passt, wenn">Sie eine feste Rate wollen. Das ist der Normalfall.</td></tr>
          <tr role="row"><td role="cell">Tilgungsdarlehen</td><td role="cell" data-label="So zahlen Sie">Gleiche Tilgung, die Rate sinkt</td><td role="cell" data-label="Passt, wenn">Sie am Anfang viel zahlen können</td></tr>
          <tr role="row"><td role="cell">Endfälliges Darlehen</td><td role="cell" data-label="So zahlen Sie">Nur Zinsen, der ganze Kredit am Ende</td><td role="cell" data-label="Passt, wenn">Sie vermieten oder sicher Geld erwarten</td></tr>
        </tbody>
      </table>
      <p>Wie Sie die Finanzierung insgesamt aufbauen, steht im <a href="/blog/baufinanzierung-leitfaden">Leitfaden zur Baufinanzierung</a>. Vergessen Sie dabei die <a href="/blog/nebenkosten-laufende-kosten">laufenden Kosten</a> nicht. Sie kommen zur Rate dazu.</p>
      <p><strong>ImmoPrüf</strong> rechnet zu einem konkreten Exposé die Monatsrate, die Kaufnebenkosten und die laufenden Kosten aus und zeigt, ob der Preis zur Lage passt. Mehr dazu unter <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a> (ab {PREIS.einzel}).</p>
    </>
  )
}
