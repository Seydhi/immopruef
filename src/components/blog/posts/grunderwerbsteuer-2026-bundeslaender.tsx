import { PREIS } from '../../../lib/preise'
import { pct } from '../../../lib/kaufnebenkosten'
import { REGIO } from '../../../lib/regional'

export { default as Rechner } from '../ArtikelCheckLaender'

export default function Grunderwerbsteuer2026Bundeslaender() {
  return (
    <>
      <p>Wie viel Grunderwerbsteuer Sie zahlen, bestimmt das Bundesland, in dem die Immobilie liegt. Ihr Wohnort spielt keine Rolle. Bayern verlangt 3,5 %. Brandenburg, Nordrhein-Westfalen, das Saarland und Schleswig-Holstein verlangen 6,5 %. Bei 400.000 € Kaufpreis sind das 14.000 € oder 26.000 €.</p>
      <p>Der Vergleich oben rechnet mit Ihrem Kaufpreis. Hier lesen Sie, was für 2027 geplant ist, wie sich die Sätze entwickelt haben, wann Sie zahlen und wann keine Steuer anfällt.</p>

      <h2>Ändert sich die Grunderwerbsteuer 2027?</h2>
      <p>Nach heutigem Stand nicht (21. Dezember 2026). Uns ist kein Bundesland bekannt, das für 2027 einen neuen Satz beschlossen hat. Zwei Vorhaben sollten Sie kennen:</p>
      <ul>
        <li><strong>Nordrhein-Westfalen:</strong> Die FDP-Fraktion will den Satz zum 1. Januar 2027 von 6,5 auf 5 % senken (<a href="https://www.landtag.nrw.de/portal/WWW/dokumentenarchiv/Dokument/MMD18-21628.pdf" target="_blank" rel="noopener noreferrer">Gesetzentwurf vom 6. Oktober 2026</a>). Der Landtag hat darüber im Oktober beraten und den Entwurf an die Ausschüsse verwiesen. Beschlossen ist er nicht. Rechnen Sie weiter mit 6,5 %.</li>
        <li><strong>Bund:</strong> Das Finanzministerium hat am 23. November 2026 einen <a href="https://www.bundesfinanzministerium.de/Content/DE/Gesetzestexte/Gesetze_Gesetzesvorhaben/Abteilungen/Abteilung_IV/21_Legislaturperiode/2026-11-23-G-Weiterentwicklung-GrESt/0-Gesetz.html" target="_blank" rel="noopener noreferrer">Entwurf zur Grunderwerbsteuer</a> vorgelegt. Darin geht es um Firmen, die Immobilien über Unternehmensanteile kaufen, und um Umbauten in Konzernen. Eine Entlastung beim Kauf eines Eigenheims nennt das Ministerium nicht.</li>
      </ul>
      <p>In der Regel zählt der Satz an dem Tag, an dem Sie den Kaufvertrag beim Notar unterschreiben. Als Bremen erhöht hat, galt der neue Satz zum Beispiel für alle Käufe <a href="https://www.service.bremen.de/dienstleistungen/grunderwerbsteuer-9673" target="_blank" rel="noopener noreferrer">ab dem 1. Juli 2025</a>. Kündigt ein Land eine Änderung an, kann der Termin also mehrere Tausend Euro ausmachen.</p>

      <h2>So haben sich die Steuersätze entwickelt</h2>
      <p>Bis 2006 galten überall 3,5 %. Seitdem darf jedes Land den Satz selbst festlegen (<a href="https://www.gesetze-im-internet.de/gg/art_105.html" target="_blank" rel="noopener noreferrer">Art. 105 GG</a>). Die Länder haben ihn seither 31-mal erhöht und einmal gesenkt: Thüringen ging 2024 von 6,5 auf 5 % zurück. Nur Bayern hat nie etwas geändert.</p>
      <table>
        <thead>
          <tr><th>Bundesland</th><th>Steuersatz und Jahr der Änderung</th></tr>
        </thead>
        <tbody>
          {REGIO.map((r) => (
            <tr key={r.slug}>
              <td>{r.land}</td>
              <td>{[pct(3.5), ...r.verlauf.map(([jahr, satz]) => `${pct(satz)}\u00a0(${jahr})`)].join(' → ')}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>Die Landesgesetze zu den Sätzen bis 2017 listet <a href="https://www.pwc.de/de/steuern/die-grunderwerbsteuersaetze-in-deutschland-im-ueberblick.html" target="_blank" rel="noopener noreferrer">PwC</a> auf. Die heutigen Sätze mit Datum stehen auch bei <a href="https://www.finanz-tools.de/grunderwerbsteuer/bundeslaender-tabelle" target="_blank" rel="noopener noreferrer">finanz-tools.de</a>.</p>

      <h2>Hessengeld: Hessen zahlt einen Teil zurück</h2>
      <p>Wer in Hessen zum ersten Mal ein Eigenheim kauft und selbst einzieht, kann einen Zuschuss beantragen. Es gibt <a href="https://www.wibank.de/wibank/hessengeld/hessengeld-643736" target="_blank" rel="noopener noreferrer">10.000 € je Käufer, höchstens 20.000 €, und 5.000 € je Kind unter 18</a>. Mehr als die gezahlte Grunderwerbsteuer bekommen Sie nicht. Der Kaufvertrag muss vom 1. März 2024 oder später sein.</p>
      <p>Wer schon einmal eine Immobilie besessen hat, <a href="https://finanzen.hessen.de/initiativen/hessengeld" target="_blank" rel="noopener noreferrer">bekommt kein Hessengeld</a>. Das gilt auch für eine geerbte, vermietete oder längst verkaufte Wohnung und schon für einen Anteil daran. Hatte bei einem Paar nur einer von beiden Eigentum, kann der andere den Antrag allein stellen.</p>
      <p>Das Land zahlt das Geld <a href="https://vorsprung-online.de/aktuelles/hessengeld-bereits-352-millionen-euro-f%C3%BCr-eigenheimk%C3%A4ufer-bewilligt.html" target="_blank" rel="noopener noreferrer">in zehn gleichen Jahresraten</a> aus. Die Steuer müssen Sie also zuerst selbst zahlen. Den Antrag stellen Sie online bei der WIBank.</p>
      <p>Einen Freibetrag für das erste Eigenheim gibt es dagegen in keinem Land. Die Länder dürfen nur den Satz festlegen. Für einen Freibetrag müsste der Bund das Gesetz ändern.</p>

      <h2>Wann müssen Sie die Steuer zahlen?</h2>
      <ol>
        <li>Der Notar meldet den Kauf innerhalb von zwei Wochen dem Finanzamt (<a href="https://www.gesetze-im-internet.de/grestg_1983/__18.html" target="_blank" rel="noopener noreferrer">§ 18 GrEStG</a>).</li>
        <li>Das Finanzamt schickt Ihnen den Steuerbescheid.</li>
        <li>Einen Monat nach der Bekanntgabe des Bescheids ist die Steuer fällig (<a href="https://www.gesetze-im-internet.de/grestg_1983/__15.html" target="_blank" rel="noopener noreferrer">§ 15 GrEStG</a>).</li>
        <li>Danach stellt das Finanzamt die Unbedenklichkeitsbescheinigung aus. Ohne sie werden Sie nicht als Eigentümer ins Grundbuch eingetragen (<a href="https://www.gesetze-im-internet.de/grestg_1983/__22.html" target="_blank" rel="noopener noreferrer">§ 22 GrEStG</a>).</li>
      </ol>
      <p>Legen Sie das Geld schon vor dem Notartermin bereit. Banken finanzieren Nebenkosten oft nicht mit. Wie viel <a href="/blog/eigenkapital-immobilienkauf">Eigenkapital</a> Sie insgesamt brauchen, zeigt ein eigener Ratgeber.</p>
      <p>Gegenüber dem Finanzamt schulden Käufer und Verkäufer die Steuer gemeinsam (<a href="https://www.gesetze-im-internet.de/grestg_1983/__13.html" target="_blank" rel="noopener noreferrer">§ 13 GrEStG</a>). Im Kaufvertrag übernimmt üblicherweise der Käufer die Steuer.</p>
      <p><strong>Wenn der Kauf platzt:</strong> Machen Sie den Vertrag innerhalb von zwei Jahren gemeinsam rückgängig und stehen noch nicht im Grundbuch, hebt das Finanzamt die Steuer auf Antrag auf (<a href="https://www.gesetze-im-internet.de/grestg_1983/__16.html" target="_blank" rel="noopener noreferrer">§ 16 GrEStG</a>).</p>

      <h2>Wann fällt weniger oder keine Steuer an?</h2>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Fall</th><th role="columnheader">Grunderwerbsteuer</th><th role="columnheader">Grundlage</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Kauf von Eltern, Großeltern, Kindern oder Enkeln</td><td role="cell" data-label="Steuer">Keine. Auch Ihr Ehepartner kann steuerfrei mitkaufen. Stiefkinder zählen wie Kinder</td><td role="cell" data-label="Grundlage">§ 3 Nr. 6 GrEStG</td></tr>
          <tr role="row"><td role="cell">Kauf vom Ehe- oder Lebenspartner</td><td role="cell" data-label="Steuer">Keine</td><td role="cell" data-label="Grundlage">§ 3 Nr. 4 GrEStG</td></tr>
          <tr role="row"><td role="cell">Übernahme nach der Scheidung</td><td role="cell" data-label="Steuer">Keine, wenn sie zur Aufteilung des Vermögens gehört</td><td role="cell" data-label="Grundlage">§ 3 Nr. 5 GrEStG</td></tr>
          <tr role="row"><td role="cell">Erbe oder Schenkung</td><td role="cell" data-label="Steuer">Keine. Möglich ist aber Erbschaft- oder Schenkungsteuer</td><td role="cell" data-label="Grundlage">§ 3 Nr. 2 GrEStG</td></tr>
          <tr role="row"><td role="cell">Kaufpreis bis 2.500 €</td><td role="cell" data-label="Steuer">Keine, zum Beispiel bei einem schmalen Randstreifen</td><td role="cell" data-label="Grundlage">§ 3 Nr. 1 GrEStG</td></tr>
          <tr role="row"><td role="cell">Kauf von Bruder oder Schwester</td><td role="cell" data-label="Steuer">Volle Steuer</td><td role="cell" data-label="Grundlage">Geschwister nennt § 3 Nr. 6 nicht</td></tr>
          <tr role="row"><td role="cell">Mitgekaufte Küche oder Möbel</td><td role="cell" data-label="Steuer">Keine auf diesen Teil, wenn er mit realistischem Preis im Vertrag steht</td><td role="cell" data-label="Grundlage"><a href="/blog/grunderwerbsteuer-sparen-inventar">So teilen Sie den Kaufpreis auf</a></td></tr>
          <tr role="row"><td role="cell">Anteil an der Erhaltungsrücklage einer Wohnung</td><td role="cell" data-label="Steuer">Volle Steuer. Der alte Spartipp gilt nicht mehr</td><td role="cell" data-label="Grundlage"><a href="https://www.haufe.de/steuern/rechtsprechung/instandhaltungsrueckstellung-bei-der-grunderwerbsteuer_166_535040.html" target="_blank" rel="noopener noreferrer">BFH, II R 49/17</a></td></tr>
        </tbody>
      </table>
      <p>Alle Ausnahmen stehen in <a href="https://www.gesetze-im-internet.de/grestg_1983/__3.html" target="_blank" rel="noopener noreferrer">§ 3 GrEStG</a>.</p>

      <h2>Grundstück und Hausbau: Wann zahlen Sie auch auf die Baukosten?</h2>
      <p>Kaufen Sie nur ein Grundstück und suchen die Baufirma frei aus, zahlen Sie die Steuer nur auf das Grundstück. Bekommen Sie Grundstück und Haus praktisch als Paket, rechnet das Finanzamt die Baukosten dazu. Das gilt auch bei zwei getrennten Verträgen, wenn beim Kauf des Grundstücks schon feststand, ob und wie gebaut wird. So entscheiden die Gerichte seit Jahren (<a href="https://www.gesetze-bayern.de/Content/Document/Y-300-Z-BECKRS-B-2022-N-13154?hl=true" target="_blank" rel="noopener noreferrer">Finanzgericht München, 4 K 1857/19</a>).</p>
      <p>Der Unterschied ist groß. Kostet das Grundstück in Brandenburg 150.000 € und der Hausbau 350.000 €, zahlen Sie einmal 9.750 € und einmal 32.500 €. Auch spätere Sonderwünsche können Steuer auslösen, wenn sie mit dem Kaufvertrag zusammenhängen (<a href="https://www.bundesfinanzhof.de/de/presse/pressemeldungen/detail/entgelte-fuer-nachtraeglich-vereinbarte-sonderwuensche-bei-einer-noch-zu-errichtenden-immobilie-koennen-der-grunderwerbsteuer-unterliegen" target="_blank" rel="noopener noreferrer">Bundesfinanzhof, II R 15/22</a>). Fragen Sie vor der Unterschrift einen Steuerberater.</p>

      <h2>Welche Nebenkosten kommen noch dazu?</h2>
      <p>Notar und Grundbuch kosten zusammen rund 2 % vom Kaufpreis. Dafür gilt ein Bundesgesetz, deshalb macht das Bundesland hier kaum einen Unterschied. Ist ein Makler beteiligt, zahlen Käufer häufig 3,57 %. Insgesamt sind es 5,5 bis 8,5 % ohne Makler und 9 bis 12 % mit Makler. Was hinter den einzelnen Posten steckt, lesen Sie unter <a href="/blog/kaufnebenkosten-immobilienkauf">Kaufnebenkosten beim Immobilienkauf</a>.</p>
      <p>Ob der Kaufpreis selbst passt, ist eine andere Frage. Mit <strong>ImmoPrüf</strong> können Sie Ihr <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a>. Sie bekommen ab {PREIS.einzel} eine Einschätzung zu Preis, Kosten und Risiken, mit den Nebenkosten für das richtige Bundesland.</p>
    </>
  )
}
