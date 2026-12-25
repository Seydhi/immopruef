import { PREIS } from '../../../lib/preise'

export default function ImmobilienbewertungVergleich() {
  return (
    <>
      <p>Es gibt sechs Wege, eine Immobilie bewerten zu lassen. Sie kosten zwischen 0 und 5.000 € und beantworten verschiedene Fragen. Für das erste Preisgefühl reicht ein amtlicher Preisrechner. Vor einem Gebot lohnt sich eine Prüfung des Exposés, vor der Unterschrift ein Bausachverständiger. Ein volles Gutachten brauchen Käufer selten.</p>

      <h2>Die sechs Wege im Vergleich</h2>
      <table role="table" className="karten-handy">
              <thead role="rowgroup">
                <tr role="row"><th role="columnheader">Weg</th><th role="columnheader">Kosten</th><th role="columnheader">Das bekommen Sie</th><th role="columnheader">Gut für</th></tr>
              </thead>
              <tbody role="rowgroup">
                <tr role="row"><td role="cell">Amtlicher Preisrechner</td><td role="cell" data-label="Kosten">0 bis 31 €</td><td role="cell" data-label="Das bekommen Sie">mittlerer Preis aus echten Kaufverträgen, nur in einigen Ländern</td><td role="cell" data-label="Gut für">das erste Preisgefühl</td></tr>
                <tr role="row"><td role="cell">Gratis-Rechner von Portal oder Makler</td><td role="cell" data-label="Kosten">0 €, oft gegen Ihre Kontaktdaten</td><td role="cell" data-label="Das bekommen Sie">eine Preisspanne aus Lage, Größe und Baujahr</td><td role="cell" data-label="Gut für">Eigentümer, die verkaufen wollen</td></tr>
                <tr role="row"><td role="cell">ChatGPT und andere Chatbots</td><td role="cell" data-label="Kosten">kostenlos oder Abo</td><td role="cell" data-label="Das bekommen Sie">Zusammenfassung, Lücken und Fragen zum Exposé</td><td role="cell" data-label="Gut für">Textarbeit, nicht für Preise</td></tr>
                <tr role="row"><td role="cell">Prüfung des Exposés mit KI (unser Angebot)</td><td role="cell" data-label="Kosten">ab {PREIS.einzel}</td><td role="cell" data-label="Das bekommen Sie">Bericht zu Preis, Kosten, Risiken und Finanzierung, mit Quellen</td><td role="cell" data-label="Gut für">Angebote, die Sie ernsthaft interessieren</td></tr>
                <tr role="row"><td role="cell">Bausachverständiger</td><td role="cell" data-label="Kosten">300 bis 2.000 €</td><td role="cell" data-label="Das bekommen Sie">Urteil über Dach, Keller, Feuchte und Schäden vor Ort</td><td role="cell" data-label="Gut für">den Favoriten</td></tr>
                <tr role="row"><td role="cell">Verkehrswertgutachten</td><td role="cell" data-label="Kosten">meist 2.000 bis 5.000 €</td><td role="cell" data-label="Das bekommen Sie">ein begründeter Wert, der vor Gericht und beim Finanzamt zählt</td><td role="cell" data-label="Gut für">Erbe, Scheidung, Steuer</td></tr>
              </tbody>
            </table>
      <p>Zur Offenheit gehört: Der vierte Weg ist unser eigenes Angebot. Wo es endet, steht weiter unten.</p>

      <h2>Welcher Weg passt zu Ihrer Frage?</h2>
      <ul>
      <li><strong>„Was kosten Häuser in dieser Gegend?“</strong> Amtlicher Rechner oder <a href="/hauspreise-landkreise">Hauspreise nach Landkreis</a>. Alle Links stehen unter <a href="/blog/kostenlose-immobilienbewertung-serioes">Immobilienbewertung kostenlos</a>.</li>
      <li><strong>„Was steht in diesem Exposé und was fehlt?“</strong> Ein Chatbot oder der <a href="/kostenloser-expose-check">kostenlose Exposé-Check</a>, am Computer auch als <a href="/kostenloser-expose-check#chrome-erweiterung">Erweiterung für Chrome</a>.</li>
      <li><strong>„Ist dieser Preis fair, und was kommt noch dazu?“</strong> Prüfung des Exposés mit Quellen und fester Rechnung.</li>
      <li><strong>„Ist das Haus in Ordnung?“</strong> Nur ein Mensch vor Ort. Was das kostet, steht unter <a href="/blog/bausachverstaendiger-hauskauf-kosten">Bausachverständiger beim Hauskauf</a>.</li>
      <li><strong>„Welcher Wert gilt vor Gericht?“</strong> Ein Verkehrswertgutachten vom Gutachterausschuss oder von einem öffentlich bestellten Sachverständigen.</li>
      </ul>

      <h2>Was KI bei der Bewertung kann und was nicht</h2>
      <p>Unter „KI-Bewertung“ laufen zwei verschiedene Dinge. Preisrechner vergleichen Ihr Objekt mit vielen Verkäufen oder Anzeigen und geben eine Zahl aus. Sprachmodelle wie ChatGPT lesen Texte und formulieren Antworten. Beides hat Grenzen:</p>
      <table role="table" className="karten-handy">
              <thead role="rowgroup">
                <tr role="row"><th role="columnheader">Aufgabe</th><th role="columnheader">KI</th><th role="columnheader">Wer es besser kann</th></tr>
              </thead>
              <tbody role="rowgroup">
                <tr role="row"><td role="cell">Exposé lesen, Lücken finden</td><td role="cell" data-label="KI">gut</td><td role="cell" data-label="Wer es besser kann">niemand schneller</td></tr>
                <tr role="row"><td role="cell">Preis grob einordnen</td><td role="cell" data-label="KI">brauchbar, wenn echte Vergleichspreise dahinterstehen</td><td role="cell" data-label="Wer es besser kann">Gutachterausschuss, Sachverständiger</td></tr>
                <tr role="row"><td role="cell">Nebenkosten und Rate</td><td role="cell" data-label="KI">nur mit fester Rechnung</td><td role="cell" data-label="Wer es besser kann">ein <a href="/grunderwerbsteuer-rechner">Rechner</a></td></tr>
                <tr role="row"><td role="cell">Feuchtigkeit, Risse, Leitungen</td><td role="cell" data-label="KI">nein</td><td role="cell" data-label="Wer es besser kann">Bausachverständiger vor Ort</td></tr>
                <tr role="row"><td role="cell">Grundbuch und Kaufvertrag</td><td role="cell" data-label="KI">nein</td><td role="cell" data-label="Wer es besser kann">Notar oder Anwalt</td></tr>
              </tbody>
            </table>
      <p>Vorsicht bei sehr genauen Zahlen ohne Quelle. Ein Sprachmodell kann einen Quadratmeterpreis erfinden, der echt klingt. Auch Rechner kennen nur, was eingegeben wurde: Ausblick, Lärm und Zustand fehlen. Und je seltener ein Haus ist, desto weniger Vergleichsfälle gibt es, etwa bei Denkmälern oder Höfen.</p>
      <p>Wie viel ein gutes Modell offenlässt, zeigt ein amtliches Beispiel: Für Häuser im Berliner Umland erklärt die Formel des Gutachterausschusses 61 % der Preisunterschiede, gerechnet aus 776 Verkäufen (<a href="https://gutachterausschuss.brandenburg.de/sixcms/media.php/9/VF_2025_OGA.pdf" target="_blank" rel="noopener noreferrer">Oberer Gutachterausschuss Brandenburg</a>). Wie Sie einen Chatbot testen, steht unter <a href="/blog/chatgpt-expose-pruefen">ChatGPT fürs Exposé</a>.</p>

      <h2>Warum zwei Bewertungen verschieden ausfallen</h2>
      <ul>
      <li><strong>Andere Daten:</strong> Gutachterausschüsse werten Kaufverträge aus. Portale nutzen oft Angebotspreise, also Wünsche der Verkäufer.</li>
      <li><strong>Anderer Zustand:</strong> Rechner nehmen ein durchschnittliches Haus an. Eine fällige Heizung für 8.000 bis 40.000 € taucht dort nicht auf.</li>
      <li><strong>Andere Flächen:</strong> 10 m² weniger Wohnfläche ändern das Ergebnis sofort. Prüfen Sie deshalb die <a href="/blog/wohnflaeche-richtig-einordnen">Wohnfläche</a>.</li>
      <li><strong>Anderer Auftrag:</strong> Wer den Verkauf vermitteln möchte, schaut anders auf den Preis als jemand, der für den Käufer arbeitet.</li>
      </ul>

      <h2>In dieser Reihenfolge sparen Sie Geld</h2>
      <ol>
      <li><strong>Alle Angebote:</strong> mit amtlichen Preisen und dem kostenlosen Check aussortieren. Das kostet nichts.</li>
      <li><strong>Die zwei oder drei besten:</strong> das Exposé prüfen lassen, <a href="/preise">{PREIS.einzel} für eines, {PREIS.dreier} für drei</a>.</li>
      <li><strong>Der Favorit:</strong> mit einem Sachverständigen besichtigen, 300 bis 800 € für die Begleitung. Geben Sie ihm die offenen Punkte vorher mit.</li>
      </ol>
      <p>Zusammen sind das meist unter 1.000 €. Eine beschlossene Sonderumlage oder ein neues Dach kann ein Vielfaches kosten.</p>

      <h2>Wo ImmoPrüf endet</h2>
      <p>ImmoPrüf liest das Exposé, recherchiert Vergleichspreise im Internet und nennt die Quellen. Nebenkosten, Rate und Rendite rechnet ein festes Programm aus. Was geschätzt ist, ist als Schätzung gekennzeichnet. Aber niemand von uns war im Haus. Wir ersetzen weder den Sachverständigen noch den Notar, sondern zeigen, wo sich beide lohnen. Wie das aussieht, sehen Sie in der <a href="/beispiel-analyse">Beispiel-Analyse</a>.</p>

      <h2>Fazit</h2>
      <p>Die beste Bewertung ist die, die zu Ihrer Frage passt. Beginnen Sie mit amtlichen Preisen, prüfen Sie dann das Exposé und geben Sie Geld für den Sachverständigen erst beim Favoriten aus.</p>
      <p>Bereit für den zweiten Schritt? Link oder PDF genügt: <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a>, ab {PREIS.einzel}.</p>
    </>
  )
}
