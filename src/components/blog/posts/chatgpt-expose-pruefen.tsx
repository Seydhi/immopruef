import { PREIS } from '../../../lib/preise'

export default function ChatgptExposePruefen() {
  return (
    <>
      <p>Ja, ChatGPT kann ein Exposé lesen und Ihnen in einer Minute sagen, was darin fehlt. Laden Sie das PDF hoch und nutzen Sie den Prompt von oben. Für Preis, Finanzierung und Lage brauchen Sie aber eine zweite Quelle.</p>
      <p>Hier lesen Sie, welche Aufgaben ein Chatbot gut löst, wie Sie seine Rechnungen in einer Minute testen und wo Sie die wichtigsten Angaben selbst nachschlagen.</p>

      <h2>In fünf Schritten zum Ergebnis</h2>
      <ol>
        <li><strong>Exposé besorgen:</strong> am besten als PDF. In der kostenlosen Version sind laut <a href="https://help.openai.com/de-de/articles/8555545-uploading-files-audio-and-videos-to-chatgpt" target="_blank" rel="noopener noreferrer">OpenAI</a> höchstens drei Uploads am Tag möglich.</li>
        <li><strong>Persönliches entfernen:</strong> Ihr Name, Ihr Gehalt und die Adresse des Verkäufers gehören nicht in den Chat. Unter Einstellungen und Datenkontrollen schalten Sie ab, dass Ihre Chats zum Training dienen (<a href="https://help.openai.com/de-de/articles/7730893-datenkontrollen-faq" target="_blank" rel="noopener noreferrer">Anleitung</a>).</li>
        <li><strong>Prompt einfügen:</strong> Der Baukasten oben schreibt ihn passend für Wohnung oder Haus.</li>
        <li><strong>Nach Quellen fragen:</strong> „Woher stammt diese Zahl? Nenne mir den Link.“</li>
        <li><strong>Drei Zahlen nachprüfen:</strong> Preis, Nebenkosten und Monatsrate. Wie das geht, steht unten.</li>
      </ol>

      <h2>Was der Chatbot gut kann und was nicht</h2>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Aufgabe</th><th role="columnheader">Eignung</th><th role="columnheader">Warum</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Eckdaten herausziehen</td><td role="cell" data-label="Eignung"><strong>gut</strong></td><td role="cell" data-label="Warum">Alles steht im Text</td></tr>
          <tr role="row"><td role="cell">Fehlende Angaben auflisten</td><td role="cell" data-label="Eignung"><strong>gut</strong></td><td role="cell" data-label="Warum">Vergleich mit einer festen Liste</td></tr>
          <tr role="row"><td role="cell">Maklersprache übersetzen</td><td role="cell" data-label="Eignung"><strong>gut</strong></td><td role="cell" data-label="Warum">Arbeit mit Sprache</td></tr>
          <tr role="row"><td role="cell">Fragen für die Besichtigung</td><td role="cell" data-label="Eignung"><strong>gut</strong></td><td role="cell" data-label="Warum">Sie kürzen nur noch</td></tr>
          <tr role="row"><td role="cell">Nebenkosten und Rate</td><td role="cell" data-label="Eignung">nachrechnen</td><td role="cell" data-label="Warum">Falsche Steuersätze und Rechenwege fallen kaum auf</td></tr>
          <tr role="row"><td role="cell">Ist der Preis fair?</td><td role="cell" data-label="Eignung">nur mit Quelle</td><td role="cell" data-label="Warum">Vergleichspreise können alt oder erfunden sein</td></tr>
          <tr role="row"><td role="cell">Hochwasser, Lärm, Bauplanung</td><td role="cell" data-label="Eignung">selbst prüfen</td><td role="cell" data-label="Warum">Es zählt die genaue Adresse</td></tr>
        </tbody>
      </table>
      <p>Chatbots suchen inzwischen auch im Internet. Das hilft, löst das Problem aber nicht ganz. OpenAI schreibt selbst, dass Suchergebnisse und Quellenangaben unvollständig, veraltet oder falsch sein können, und rät, die Quelle zu öffnen (<a href="https://help.openai.com/en/articles/9237897-chatgpt-search" target="_blank" rel="noopener noreferrer">OpenAI-Hilfe</a>, englisch).</p>

      <h2>Der Ein-Minuten-Test: Rechnet Ihr Chatbot richtig?</h2>
      <p>Stellen Sie ihm zwei Aufgaben, deren Lösung Sie kennen. Liegt er daneben, verlassen Sie sich auch bei Ihrem Objekt nicht auf seine Zahlen.</p>
      <h3>Aufgabe 1: Kredit</h3>
      <blockquote>Darlehen 300.000 €, Sollzins 3,9 %, anfängliche Tilgung 2 %, monatliche Zahlung. Wie hoch sind Monatsrate und Restschuld nach zehn Jahren?</blockquote>
      <p><strong>Richtig sind 1.475 € und rund 226.760 €.</strong> Kommt 240.000 € heraus, wurde einfach zehnmal 2 % abgezogen. Das ist falsch, weil der Tilgungsanteil jeden Monat wächst.</p>
      <h3>Aufgabe 2: Kaufnebenkosten</h3>
      <blockquote>Kaufpreis 350.000 € in Nordrhein-Westfalen, Makler 3,57 %, Notar und Grundbuch 2 %. Wie hoch sind die Kaufnebenkosten?</blockquote>
      <p><strong>Richtig sind 42.245 €.</strong> Darin stecken 22.750 € Grunderwerbsteuer (6,5 %), 12.495 € Makler und 7.000 € für Notar und Grundbuch. Wer einen anderen Steuersatz nennt, arbeitet mit alten Daten. Alle Sätze stehen unter <a href="/blog/grunderwerbsteuer-2026-bundeslaender">Grunderwerbsteuer nach Bundesland</a>.</p>

      <h2>Hier prüfen Sie die Antwort nach</h2>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Angabe</th><th role="columnheader">Verlässliche Quelle</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Preis pro Quadratmeter</td><td role="cell" data-label="Quelle">Grundstücksmarktbericht des Gutachterausschusses, aktuelle Angebote in derselben Straße oder im Viertel</td></tr>
          <tr role="row"><td role="cell">Bodenwert</td><td role="cell" data-label="Quelle">BORIS, siehe <a href="/blog/bodenrichtwert-verstehen-abfragen">Bodenrichtwert abfragen</a></td></tr>
          <tr role="row"><td role="cell">Nebenkosten</td><td role="cell" data-label="Quelle"><a href="/grunderwerbsteuer-rechner">Kaufnebenkosten-Rechner</a></td></tr>
          <tr role="row"><td role="cell">Rate und Restschuld</td><td role="cell" data-label="Quelle"><a href="/tilgungsrechner">Tilgungsrechner</a></td></tr>
          <tr role="row"><td role="cell">Hochwasser</td><td role="cell" data-label="Quelle">Karten der Länder, siehe <a href="/blog/hochwasser-risiko-immobilie-pruefen">Hochwasserrisiko prüfen</a></td></tr>
          <tr role="row"><td role="cell">Lasten im Grundbuch</td><td role="cell" data-label="Quelle">Grundbuchauszug vom Verkäufer oder Notar</td></tr>
        </tbody>
      </table>

      <h2>ImmoScout24 in ChatGPT: Was die App kann</h2>
      <p>Seit Ende Januar 2026 gibt es ImmoScout24 als App in ChatGPT. Sie beschreiben Ihre Wünsche in eigenen Worten, etwa „Altbau mit Dielen in Leipzig bis 300.000 €“, und bekommen passende Inserate (<a href="https://www.immobilienscout24.de/unternehmen/news-medien/news/default-title/deutschlands-fuehrende-immobilienplattform-kommt-zu-chatgpt/" target="_blank" rel="noopener noreferrer">ImmoScout24</a>). Für die Suche ist das praktisch. Eine Prüfung des einzelnen Angebots ist es nicht: Die Ergebnisse stammen aus den Anzeigen der Verkäufer.</p>

      <h2>Drei Fehler, die Sie vermeiden sollten</h2>
      <ul>
        <li><strong>„Bewerte dieses Haus“ fragen:</strong> Sie bekommen eine höfliche Zusammenfassung der Werbung. Fragen Sie nach Lücken, Widersprüchen und Risiken.</li>
        <li><strong>Sichere Sprache für Wissen halten:</strong> Eine geschätzte Zahl klingt genauso überzeugend wie eine belegte. Verlangen Sie, dass Schätzungen gekennzeichnet werden.</li>
        <li><strong>Die Besichtigung ersetzen:</strong> Feuchte Keller und laute Nachbarn stehen in keinem Exposé. Was Sie vor Ort prüfen, zeigt <a href="/blog/besichtigung-vorbereitung">Besichtigung vorbereiten</a>.</li>
      </ul>

      <h2>Worin sich ImmoPrüf unterscheidet</h2>
      <p>Auch wir arbeiten mit künstlicher Intelligenz und sagen das offen. Der Unterschied liegt in den Schritten danach: Nebenkosten, Rate und Rendite rechnet ein festes Programm aus, nicht das Sprachmodell. Marktpreise werden im Internet recherchiert und mit Quelle angegeben. Und was geschätzt ist, ist als Schätzung gekennzeichnet. Wo auch wir an Grenzen stoßen, steht unter <a href="/blog/immobilienbewertung-vergleich">Gratis, KI oder Gutachter</a>.</p>
      <p>Wer keinen Prompt schreiben will, fügt den Text des Angebots in den <a href="/kostenloser-expose-check">kostenlosen Exposé-Check</a> ein. Er arbeitet ohne KI, nach festen Regeln: Er zeigt fehlende Angaben und vergleicht den Preis mit amtlichen Zahlen. Eine Anmeldung brauchen Sie nicht. Am Computer geht es mit der <a href="/kostenloser-expose-check#chrome-erweiterung">Erweiterung für Chrome</a> auch ohne Kopieren.</p>

      <h2>Fazit</h2>
      <p>Für den ersten Blick ist ChatGPT ein guter Helfer: Eckdaten, Lücken, Fragen. Bei Preis, Kosten und Lage prüfen Sie nach. Was kostenlose Bewertungen im Netz taugen, lesen Sie unter <a href="/blog/kostenlose-immobilienbewertung-serioes">Kostenlose Immobilienbewertung</a>.</p>
      <p>Soll jemand die Prüfung für Sie übernehmen? ImmoPrüf wertet das Exposé aus und liefert Preis, Gesamtkosten, Risiken und Fragen in einem Bericht: <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a>, ab {PREIS.einzel}.</p>
    </>
  )
}
