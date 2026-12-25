import { PREIS } from '../../../lib/preise'
import { eur } from '../../../lib/kaufnebenkosten'
import { SPERRFRISTEN, SPERRFRIST_GESETZ, preisMitMieter } from '../../../lib/vermietet'
import { prozent, tausend } from '../artikelCheckHilfen'
import { EinzugCheck } from '../ArtikelCheckVermietet'

export { default as Rechner } from '../ArtikelCheckVermietet'

const BEISPIEL_PREIS = 300_000
const BEISPIEL_MIETEN = [500, 750, 1000, 1250]

export default function VermieteteWohnungKaufen() {
  return (
    <>
      <p>Vermietete Wohnungen sind billiger als freie. In Berlin sind es je nach Bezirk 15 bis 30 %, in Bonn rund 8 %. Was in Ihrem Fall üblich ist, hängt vor allem von der Miete ab: Je weniger sie einbringt, desto niedriger ist der Preis.</p>
      <p>Der Rechner oben zeigt den üblichen Preis für Ihr Angebot. Hier lesen Sie, woher die Zahlen kommen, wann Sie selbst einziehen können und was Sie mit der Wohnung übernehmen.</p>

      <h2>Wie viel billiger sind vermietete Wohnungen?</h2>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Quelle</th><th role="columnheader">Grundlage</th><th role="columnheader">Abschlag</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell"><a href="https://www.berlin.de/gutachterausschuss/_assets/amarktinformationen/adaten-zur-wertermittlung/05-05-020-2600.pdf" target="_blank" rel="noopener noreferrer">Gutachterausschuss Berlin</a></td><td role="cell" data-label="Grundlage">9.745 Verkäufe aus dem Jahr 2025</td><td role="cell" data-label="Abschlag">15 bis 30 %, je nach Bezirk</td></tr>
          <tr role="row"><td role="cell"><a href="https://hamburg-business.com/_Resources/Persistent/f/5/0/b/f50b6eabc5d2c2115fe7b0fce20a69973b42ed7d/d-immobilienmarktbericht-2025-data.pdf" target="_blank" rel="noopener noreferrer">Gutachterausschuss Hamburg</a></td><td role="cell" data-label="Grundlage">2.815 Verkäufe von 2014 bis 2018</td><td role="cell" data-label="Abschlag">0 bis 29 %, je nach Miete</td></tr>
          <tr role="row"><td role="cell"><a href="https://epflicht.ulb.uni-bonn.de/download/pdf/817876" target="_blank" rel="noopener noreferrer">Gutachterausschuss Bonn</a></td><td role="cell" data-label="Grundlage">5.649 Verkäufe von 2014 bis 2025</td><td role="cell" data-label="Abschlag">rund 8 %</td></tr>
          <tr role="row"><td role="cell"><a href="https://www.immobilienscout24.de/unternehmen/news-medien/news/default-title/vermietete-eigentumswohnungen-bis-zu-33-prozent-guenstiger-als-unvermietete/" target="_blank" rel="noopener noreferrer">ImmoScout24</a></td><td role="cell" data-label="Grundlage">Anzeigen aus 42 Städten, Juli bis Oktober 2025</td><td role="cell" data-label="Abschlag">28 % in Berlin, 12 % in München, im Schnitt 21 % in den sieben größten Städten</td></tr>
        </tbody>
      </table>
      <p>Die Gutachterausschüsse werten echte Kaufverträge aus. ImmoScout24 vergleicht, was Verkäufer verlangen.</p>

      <h2>Die Miete bestimmt den Abschlag</h2>
      <p>Der Gutachterausschuss Hamburg teilt die Jahreskaltmiete durch den Preis einer freien Wohnung. Kommen 3 % heraus, liegt der Abschlag bei 19 %. Bei 5 % sind es noch 9 %. Ab 6,7 % ist eine vermietete Wohnung nicht mehr billiger als eine freie.</p>
      <p>So sieht das bei einer Wohnung aus, die frei {eur(BEISPIEL_PREIS)} kosten würde:</p>
      <table>
        <thead>
          <tr><th>Kaltmiete im Monat</th><th>Jahresmiete vom Preis</th><th>Üblicher Abschlag</th><th>Preis mit Mieter</th></tr>
        </thead>
        <tbody>
          {BEISPIEL_MIETEN.map((miete) => {
            const r = preisMitMieter(BEISPIEL_PREIS, miete)!
            return (
              <tr key={miete}><td>{eur(miete)}</td><td>{prozent(r.rendite, 1)}</td><td>{prozent(r.abschlag, 0)}</td><td>{tausend(r.preis)}</td></tr>
            )
          })}
        </tbody>
      </table>
      <p>Die Formel rechnet mit der Miete, die am Markt üblich ist. Zahlt Ihr Mieter deutlich weniger, spricht das für einen größeren Abschlag. Denn Sie dürfen die Miete nur in Schritten erhöhen. Einzelne Verkäufe weichen stark vom Durchschnitt ab. Nutzen Sie den Wert deshalb als Argument und nicht als festen Preis.</p>
      <p>Was eine ähnliche freie Wohnung kostet, zeigen Angebote aus der Nachbarschaft und der Marktbericht des Gutachterausschusses. Wie Sie beides vergleichen, steht in <a href="/blog/angebotspreis-fair">Ist der Angebotspreis fair?</a></p>

      <h2>Wann können Sie selbst einziehen?</h2>
      <p>Der Mietvertrag läuft nach dem Kauf weiter (<a href="https://www.gesetze-im-internet.de/bgb/__566.html" target="_blank" rel="noopener noreferrer">§ 566 BGB</a>). Kündigen dürfen Sie dem Mieter nur mit einem Grund aus dem Gesetz. Eigenbedarf ist so ein Grund: Sie, Ihre Familie oder jemand aus Ihrem Haushalt braucht die Wohnung (<a href="https://www.gesetze-im-internet.de/bgb/__573.html" target="_blank" rel="noopener noreferrer">§ 573 BGB</a>). Wie lange das dauert, hängt davon ab, was zuerst da war.</p>
      <ul>
        <li><strong>Erst die Aufteilung, dann der Mieter:</strong> Das Haus bestand schon aus Eigentumswohnungen, als der Mieter einzog. Sie können kündigen, sobald Sie im Grundbuch stehen. Danach hat der Mieter drei, sechs oder neun Monate Zeit, je nachdem, wie lange er dort wohnt (<a href="https://www.gesetze-im-internet.de/bgb/__573c.html" target="_blank" rel="noopener noreferrer">§ 573c BGB</a>).</li>
        <li><strong>Erst der Mieter, dann die Aufteilung:</strong> Das Haus wurde nach seinem Einzug in Eigentumswohnungen aufgeteilt. Dann gilt eine Sperrfrist von mindestens drei Jahren, in vielen Städten von fünf bis zehn (<a href="https://www.gesetze-im-internet.de/bgb/__577a.html" target="_blank" rel="noopener noreferrer">§ 577a BGB</a>). Kündigen Sie früher, ist die Kündigung unwirksam (<a href="https://lexetius.com/2003,2323" target="_blank" rel="noopener noreferrer">BGH, VIII ZR 26/03</a>).</li>
      </ul>

      <EinzugCheck />

      <h3>Sperrfrist nach Bundesland</h3>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Bundesland</th><th role="columnheader">Sperrfrist</th><th role="columnheader">Gilt in</th></tr>
        </thead>
        <tbody role="rowgroup">
          {SPERRFRISTEN.map((s) => (
            <tr role="row" key={s.land}><td role="cell"><a href={s.url} target="_blank" rel="noopener noreferrer">{s.land}</a></td><td role="cell" data-label="Sperrfrist">{s.jahre} Jahre</td><td role="cell" data-label="Gilt in">{s.wo}</td></tr>
          ))}
          <tr role="row"><td role="cell">Alle anderen Orte</td><td role="cell" data-label="Sperrfrist">{SPERRFRIST_GESETZ} Jahre</td><td role="cell" data-label="Gilt in">ganz Deutschland</td></tr>
        </tbody>
      </table>
      <p>Stand: 21. Dezember 2026. Der Link führt zur Regel des Landes. Dort sehen Sie, ob Ihr Ort dazugehört.</p>
      <p>In Hessen gelten die sechs Jahre erst seit dem 20. November 2026. Vorher waren es acht Jahre in 49 Orten. Wurde die Wohnung dort bis zum 19. November 2026 verkauft, bleibt es bei acht Jahren (<a href="https://verkuendung.hessen.de/sites/verkuendung.hessen.de/files/veroeffentlichungsplattform_plugin/published/1568/GVBl_2026_Nr_78_Regelungstext.pdf" target="_blank" rel="noopener noreferrer">Verordnung vom November 2026</a>).</p>
      <p>Die Sperrfrist beginnt, wenn nach der Aufteilung zum ersten Mal ein Käufer im Grundbuch steht (<a href="https://www.gesetze-bayern.de/Content/Document/Y-300-Z-BECKRS-B-2024-N-43229?hl=true" target="_blank" rel="noopener noreferrer">LG München I, 14 S 2770/24</a>). Hat Ihr Verkäufer die Wohnung selbst erst nach der Aufteilung gekauft, läuft die Frist also schon. Fragen Sie nach dem Datum.</p>

      <h2>Was Sie mit der Wohnung übernehmen</h2>
      <ul>
        <li><strong>Den Mietvertrag, so wie er ist.</strong> Hat der Verkäufer mit dem Mieter vereinbart, dass er nur eingeschränkt kündigen darf, gilt das auch für Sie (<a href="https://rewis.io/urteile/urteil/w60-16-10-2013-viii-zr-5713/" target="_blank" rel="noopener noreferrer">BGH, VIII ZR 57/13</a>).</li>
        <li><strong>Die Kaution.</strong> Zieht der Mieter aus, muss er sie von Ihnen zurückbekommen. Das gilt auch, wenn der Verkäufer Ihnen das Geld nie gegeben hat (<a href="https://www.gesetze-im-internet.de/bgb/__566a.html" target="_blank" rel="noopener noreferrer">§ 566a BGB</a>). Lassen Sie die Übergabe im Kaufvertrag regeln.</li>
        <li><strong>Die Miete.</strong> Sie dürfen sie bis zur ortsüblichen Vergleichsmiete erhöhen, höchstens um 20 % in drei Jahren. In Gebieten mit Wohnungsmangel sind es 15 % (<a href="https://www.gesetze-im-internet.de/bgb/__558.html" target="_blank" rel="noopener noreferrer">§ 558 BGB</a>).</li>
        <li><strong>Das Vorkaufsrecht des Mieters.</strong> Wurde die Wohnung nach seinem Einzug aufgeteilt und wird sie zum ersten Mal verkauft, darf er zu Ihren Bedingungen selbst kaufen (<a href="https://www.gesetze-im-internet.de/bgb/__577.html" target="_blank" rel="noopener noreferrer">§ 577 BGB</a>). Dafür hat er zwei Monate Zeit. Bis dahin ist Ihr Kauf nicht sicher.</li>
      </ul>

      <h2>Diese Unterlagen brauchen Sie vor dem Kauf</h2>
      <ol>
        <li>Mietvertrag mit allen Nachträgen</li>
        <li>Letzte Mieterhöhung. Vergleichen Sie die Miete mit dem Mietspiegel.</li>
        <li>Nachweis, dass die Miete in den letzten zwölf Monaten gezahlt wurde</li>
        <li>Nachweis über die Kaution</li>
        <li>Letzte Nebenkostenabrechnung</li>
        <li>Teilungserklärung und Datum des Einzugs. Daraus ergibt sich die Sperrfrist.</li>
        <li>Briefe zu Mängeln, Streit oder früheren Kündigungen</li>
      </ol>
      <p>Dazu kommen die Unterlagen der Gemeinschaft, zum Beispiel Protokolle und Vermögensbericht. Alle Punkte stehen in der <a href="/blog/eigentumswohnung-kaufen-expose">Checkliste für die Eigentumswohnung</a>.</p>

      <h2>Für wen sich der Kauf lohnt</h2>
      <ul>
        <li><strong>Sie wollen selbst einziehen:</strong> Ohne Sperrfrist kann der Abschlag ein guter Grund für die vermietete Wohnung sein. Bei zehn Jahren Sperrfrist ist eine freie Wohnung meist die bessere Wahl. Planen Sie immer damit, dass der Auszug länger dauert.</li>
        <li><strong>Sie wollen vermieten:</strong> Dann zählt, ob die Miete Kosten und Kredit trägt. Das rechnen Sie in <a href="/blog/wohnung-kaufen-vermieten-kapitalanlage">Wohnung kaufen und vermieten</a> durch. Ob der Preis zur Miete passt, zeigt der <a href="/blog/kaufpreisfaktor-mietrendite">Kaufpreisfaktor</a>.</li>
      </ul>
      <p><strong>ImmoPrüf</strong> vergleicht den Preis eines Angebots mit der Lage, rechnet Nebenkosten und Monatsrate aus und schreibt die offenen Fragen an den Verkäufer auf. Mehr dazu unter <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a> (ab {PREIS.einzel}). Eine Rechtsberatung ersetzt das nicht.</p>
    </>
  )
}
