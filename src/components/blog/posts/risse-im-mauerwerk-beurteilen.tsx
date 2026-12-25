import { PREIS } from '../../../lib/preise'

export default function RisseImMauerwerkBeurteilen() {
  return (
    <>
      <p>Die meisten Risse im Haus stören nur optisch. Drei Fragen zeigen, ob einer davon Ihr Geld kostet: Wie breit ist er? Wie verläuft er? Und wird er größer?</p>
      <p>Bis etwa 5 mm Breite geht es nach einer oft genutzten Einteilung der britischen Bauforschung meist um das Aussehen. Darüber leidet das Haus: Es zieht, Türen klemmen, Regen dringt ein. Und wächst ein Riss, gehört er unabhängig von der Breite in fachliche Hände.</p>

      <h2>Rissbreite: Was welche Größe bedeutet</h2>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Breite</th><th role="columnheader">Was sie bedeutet</th><th role="columnheader">Was zu tun ist</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell"><strong>unter 0,1 mm</strong></td><td role="cell" data-label="Bedeutung">Haarriss, meist nur im Putz</td><td role="cell" data-label="Zu tun">nichts</td></tr>
          <tr role="row"><td role="cell"><strong>bis 1 mm</strong></td><td role="cell" data-label="Bedeutung">feiner Riss, meist nur innen</td><td role="cell" data-label="Zu tun">beim Streichen schließen</td></tr>
          <tr role="row"><td role="cell"><strong>bis 5 mm</strong></td><td role="cell" data-label="Bedeutung">füllbar, Türen und Fenster können leicht klemmen</td><td role="cell" data-label="Zu tun">Ursache klären, dann schließen</td></tr>
          <tr role="row"><td role="cell"><strong>5 bis 15 mm</strong></td><td role="cell" data-label="Bedeutung">Fassade wird undicht, Leitungen können leiden</td><td role="cell" data-label="Zu tun">Sachverständigen holen</td></tr>
          <tr role="row"><td role="cell"><strong>15 bis 25 mm</strong></td><td role="cell" data-label="Bedeutung">Rahmen verziehen sich, Wände neigen oder wölben sich</td><td role="cell" data-label="Zu tun">Wandteile müssen erneuert werden</td></tr>
          <tr role="row"><td role="cell"><strong>über 25 mm</strong></td><td role="cell" data-label="Bedeutung">das Haus kann seine Standfestigkeit verlieren</td><td role="cell" data-label="Zu tun">sofort Statiker, Wand abstützen</td></tr>
        </tbody>
      </table>
      <p>Die Einteilung stammt aus einer Untersuchung von 130 Häusern mit Setzungen (<a href="https://bregroup.com/insights/assessing-cracks-in-houses/" target="_blank" rel="noopener noreferrer">BRE Digest 251</a>, Kurzfassung bei <a href="https://www.designingbuildings.co.uk/wiki/Cracks" target="_blank" rel="noopener noreferrer">Designing Buildings</a>). Eine amtliche deutsche Tabelle dieser Art für Wohnhäuser haben wir nicht gefunden. Nehmen Sie die Werte als Orientierung: Mehrere Risse nebeneinander wiegen schwerer als ein einzelner.</p>

      <h2>So messen Sie ohne Werkzeug</h2>
      <p>Bei der Besichtigung hat niemand ein Rissmaß dabei. Zwei Dinge aus der Tasche genügen:</p>
      <ul>
        <li><strong>Bankkarte, rund 0,8 mm dick:</strong> Passt sie nicht hinein, ist der Riss fein.</li>
        <li><strong>1-Euro-Münze, 2,33 mm dick:</strong> Passt sie hinein, fragen Sie nach der Ursache.</li>
        <li><strong>Zwei 1-Euro-Münzen aufeinander, 4,7 mm:</strong> Passen beide hinein, sind Sie an der Grenze zum ernsten Schaden.</li>
      </ul>
      <p>Drücken Sie nichts mit Gewalt hinein. Fotografieren Sie den Riss mit der Münze daneben, dann haben Sie später einen Vergleich.</p>

      <h2>Was der Verlauf über die Ursache verrät</h2>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">So sieht er aus</th><th role="columnheader">Möglicher Grund</th><th role="columnheader">Einschätzung</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Feines Netz im Putz</td><td role="cell" data-label="Grund">Putz ist beim Trocknen geschrumpft</td><td role="cell" data-label="Einschätzung">meist harmlos</td></tr>
          <tr role="row"><td role="cell">Treppenförmig entlang der Fugen</td><td role="cell" data-label="Grund">Teile des Hauses bewegen sich, oft der Untergrund</td><td role="cell" data-label="Einschätzung">prüfen lassen</td></tr>
          <tr role="row"><td role="cell">Oben oder unten deutlich breiter</td><td role="cell" data-label="Grund">Das Fundament hat sich bewegt</td><td role="cell" data-label="Einschätzung">prüfen lassen</td></tr>
          <tr role="row"><td role="cell">Senkrecht, mitten durch die Steine</td><td role="cell" data-label="Grund">Große Spannungen in der Wand, etwa durch Schwinden oder Kälte</td><td role="cell" data-label="Einschätzung">prüfen lassen</td></tr>
          <tr role="row"><td role="cell">Waagerecht in der Wand</td><td role="cell" data-label="Grund">Die Wand kann überlastet sein</td><td role="cell" data-label="Einschätzung">schnell prüfen lassen</td></tr>
        </tbody>
      </table>
      <p>Quellen: <a href="https://www.designingbuildings.co.uk/wiki/Cracks" target="_blank" rel="noopener noreferrer">Designing Buildings</a> und <a href="https://www.baunetzwissen.de/mauerwerk/fachwissen/bauschaeden--maengel/risse-im-mauerwerk-162906" target="_blank" rel="noopener noreferrer">Baunetz Wissen</a>. Eine Form kann mehrere Ursachen haben. Der Verlauf sagt Ihnen deshalb, ob Sie nachfragen müssen, nicht, was genau kaputt ist.</p>

      <h3>Warum sich der Untergrund bewegt</h3>
      <p>Setzt sich ein Haus gleichmäßig, passiert in der Regel nichts. Gefährlich wird es, wenn eine Ecke stärker absackt. Typische Auslöser sind nach dem <a href="https://www.forum-verlag.com/fachwissen/bau-und-gebaeudemanagement/setzungsrisse/" target="_blank" rel="noopener noreferrer">Forum Verlag</a>:</p>
      <ul>
        <li>lange Trockenheit und große Bäume, die Lehmboden austrocknen,</li>
        <li>eine Baugrube nebenan, für die das Grundwasser abgesenkt wurde,</li>
        <li>früherer Bergbau oder ein Tunnel.</li>
      </ul>
      <p>Risse gibt es auch oft zwischen Altbau und Anbau, weil sich beide Teile unterschiedlich setzen.</p>
      <p>Fragen Sie danach, wenn Sie einen treppenförmigen Riss sehen. In Bergbaugebieten gibt die Bergbehörde des Landes Auskunft.</p>

      <h2>Wird der Riss größer? So finden Sie es heraus</h2>
      <p>Das ist die wichtigste Frage, und eine einzelne Besichtigung beantwortet sie nicht. Suchen Sie nach Spuren:</p>
      <ul>
        <li><strong>Frisch gespachtelt und wieder gerissen:</strong> Der Riss arbeitet noch.</li>
        <li><strong>Staubige, dunkle Kanten:</strong> Er ist vermutlich alt. Helle, saubere Kanten sprechen für einen neuen Riss.</li>
        <li><strong>Frische Farbe an nur einer Wand:</strong> Fragen Sie, warum gerade dort gestrichen wurde.</li>
        <li><strong>Alte Fotos:</strong> Bilder aus früheren Inseraten oder vom Verkäufer zeigen, ob er schon da war.</li>
      </ul>
      <p>Sicher weiß man es erst nach Monaten. Fachleute setzen dafür eine Gipsmarke, die bei Bewegung reißt, oder einen Rissmonitor mit Millimeterskala. Beobachtet wird über warme und kalte Zeiten, weil sich Mauerwerk mit der Temperatur bewegt. Vielleicht hat der Verkäufer das schon gemacht. Fragen Sie nach dem Protokoll.</p>

      <h2>Wann Sie einen Fachmann brauchen</h2>
      <p>Holen Sie vor dem Notartermin einen Bausachverständigen, wenn mindestens einer dieser Punkte zutrifft:</p>
      <ul>
        <li>Der Riss ist breiter als 5 mm.</li>
        <li>Er ist innen und außen an derselben Stelle zu sehen.</li>
        <li>Er verläuft treppenförmig, waagerecht oder wird zu einem Ende hin breiter.</li>
        <li>Er ist nach einer Reparatur wieder aufgegangen.</li>
        <li>In der Nähe klemmen Türen und Fenster, oder der Boden ist schief.</li>
      </ul>
      <p>Der Sachverständige findet die Ursache. Geht es darum, ob das Haus sicher steht, rechnet ein Tragwerksplaner nach. Als Anhaltspunkt für den Preis: Vor Gericht bekommen Sachverständige für Bauschäden 114 € je Stunde (<a href="https://www.gesetze-im-internet.de/jveg/anlage_1.html" target="_blank" rel="noopener noreferrer">JVEG, Anlage 1</a>). Privat vereinbaren Sie den Preis frei. Was eine Begleitung zur Besichtigung kostet, steht unter <a href="/blog/bausachverstaendiger-hauskauf-kosten">Bausachverständiger beim Hauskauf</a>.</p>

      <h2>Risse beim Hauskauf: So gehen Sie vor</h2>
      <ol>
        <li><strong>Rundgang außen:</strong> Hausecken, Fensterstürze, Übergang zum Anbau und Sockel.</li>
        <li><strong>Rundgang innen:</strong> dieselben Stellen von der anderen Seite, dazu Keller und Dachboden.</li>
        <li><strong>Messen und fotografieren:</strong> mit Münze, Ort und Datum.</li>
        <li><strong>Schriftlich fragen:</strong> Seit wann gibt es den Riss? Was wurde gemacht? Gibt es Gutachten oder Rechnungen?</li>
        <li><strong>Erst klären, dann unterschreiben:</strong> Lassen Sie sich nicht mit „Das ist bei allen Altbauten so“ vertrösten.</li>
      </ol>
      <p>Die schriftliche Frage hat einen zweiten Nutzen. Gebrauchte Häuser werden fast immer ohne Gewährleistung verkauft. Verschweigt der Verkäufer aber einen Schaden, den er kennt, kann er sich darauf nicht berufen (<a href="https://www.gesetze-im-internet.de/bgb/__444.html" target="_blank" rel="noopener noreferrer">§ 444 BGB</a>). Dafür müssen Sie beweisen können, dass er Bescheid wusste.</p>
      <p>Risse und Feuchtigkeit treten oft zusammen auf. Worauf Sie dabei achten, lesen Sie unter <a href="/blog/schimmel-feuchtigkeit-hauskauf">Schimmel und Feuchtigkeit</a>. Den kompletten Rundgang beschreibt der Leitfaden <a href="/blog/immobilie-zustand-pruefen-leitfaden">Zustand vor dem Kauf prüfen</a>.</p>

      <h2>Fazit</h2>
      <p>Messen Sie den Riss, sehen Sie sich den Verlauf an und fragen Sie, ob er wächst. Unter 5 mm und unverändert ist er meist ein Thema für den Maler. Alles andere klären Sie, bevor Sie zum Notar gehen, denn eine Reparatur am Fundament kann den Preisvorteil schnell auffressen.</p>
      <p>Schon das Exposé gibt Hinweise auf Baujahr, Anbauten und Sanierungen. ImmoPrüf wertet es aus und nennt Ihnen die Risiken und Fragen für die Besichtigung: <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a>, ab {PREIS.einzel}.</p>
    </>
  )
}
