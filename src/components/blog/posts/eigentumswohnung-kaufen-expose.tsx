import { PREIS } from '../../../lib/preise'

export { default as Rechner } from '../ArtikelCheckWohnung'

const HAMBURG = 'https://hamburg-business.com/_Resources/Persistent/f/5/0/b/f50b6eabc5d2c2115fe7b0fce20a69973b42ed7d/d-immobilienmarktbericht-2025-data.pdf'

export default function EigentumswohnungKaufenExpose() {
  return (
    <>
      <p>Mit einer Eigentumswohnung kaufen Sie zwei Dinge: Ihre Räume und einen Anteil am ganzen Haus. Die Räume sehen Sie bei der Besichtigung. Wie es um Dach, Heizung und gemeinsame Kasse steht, erfahren Sie nur aus den Unterlagen. Deshalb hat die Checkliste oben drei Teile.</p>
      <p>Hier lesen Sie, was hinter den wichtigsten Punkten steckt: was den Preis wirklich ändert, was ein Stellplatz wert ist und wofür Sie nach dem Kauf mitzahlen.</p>

      <h2>Was ändert den Preis einer Wohnung?</h2>
      <p>Der Gutachterausschuss Hamburg hat 15.060 Verkäufe aus den Jahren 2014 bis 2018 ausgewertet (<a href={HAMBURG} target="_blank" rel="noopener noreferrer">Marktbericht 2025, Seite 170 bis 174</a>). So stark änderte jedes Merkmal den Preis je Quadratmeter, wenn sonst alles gleich war:</p>
      <table>
        <thead>
          <tr><th>Merkmal</th><th>Preis je m²</th></tr>
        </thead>
        <tbody>
          <tr><td>Altbau bis 1919 statt Baujahr 1980 bis 1989</td><td>+29 %</td></tr>
          <tr><td>10 Jahre alt statt 30 Jahre alt</td><td>+28 %</td></tr>
          <tr><td>Baujahr 1950 bis 1959 statt 1980 bis 1989</td><td>+9 %</td></tr>
          <tr><td>Baujahr 1970 bis 1979 statt 1980 bis 1989</td><td>−4 %</td></tr>
          <tr><td>Aufzug im Haus</td><td>+5 %</td></tr>
          <tr><td>Einbauküche</td><td>+4 %</td></tr>
          <tr><td>Dachgeschoss</td><td>+3 %</td></tr>
          <tr><td>Erdgeschoss</td><td>−2 %</td></tr>
          <tr><td>Balkon, Gartenzugang oder Maisonette</td><td>kein Einfluss</td></tr>
        </tbody>
      </table>
      <p>Alter und Baujahr machen also den großen Unterschied, Etage und Küche nur wenige Prozent. Ein Balkon zählt schon bei der Wohnfläche mit. Einen weiteren Aufschlag dafür fanden die Gutachter nicht. Das hilft beim Verhandeln: Balkon oder Maisonette allein begründen keinen höheren Preis je Quadratmeter.</p>
      <p>Die Zahlen gelten für Hamburg. Viele Gutachterausschüsse veröffentlichen eigene Werte. In Bonn zum Beispiel kostete eine Wohnung mit einfacher Ausstattung rund 8 % weniger als eine mit guter (<a href="https://epflicht.ulb.uni-bonn.de/download/pdf/817876" target="_blank" rel="noopener noreferrer">Marktbericht 2026, Seite 27</a>). Wie Sie den Preis Ihrer Wohnung prüfen, steht in <a href="/blog/angebotspreis-fair">Ist der Angebotspreis fair?</a></p>

      <h2>Was ist ein Stellplatz wert?</h2>
      <p>Oft nennt das Angebot nur einen Preis für Wohnung und Stellplatz zusammen. Ziehen Sie den Stellplatz ab, bevor Sie den Preis je Quadratmeter vergleichen. Zwei amtliche Beispiele:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Art</th><th role="columnheader">Wiesbaden, gebraucht</th><th role="columnheader">Wiesbaden, neu</th><th role="columnheader">Hamburg, mittlere Lage</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Tiefgarage</td><td role="cell" data-label="Wiesbaden, gebraucht">17.000 €</td><td role="cell" data-label="Wiesbaden, neu">31.000 €</td><td role="cell" data-label="Hamburg, mittlere Lage">rund 32.000 €</td></tr>
          <tr role="row"><td role="cell">Einzelgarage</td><td role="cell" data-label="Wiesbaden, gebraucht">18.500 €</td><td role="cell" data-label="Wiesbaden, neu">keine Angabe</td><td role="cell" data-label="Hamburg, mittlere Lage">rund 21.000 €</td></tr>
          <tr role="row"><td role="cell">Stellplatz im Freien</td><td role="cell" data-label="Wiesbaden, gebraucht">5.500 €</td><td role="cell" data-label="Wiesbaden, neu">16.000 €</td><td role="cell" data-label="Hamburg, mittlere Lage">rund 15.600 €</td></tr>
        </tbody>
      </table>
      <p>Die Werte stammen aus dem <a href="https://www.wiesbaden.de/vv/medien/merk/66/Immobilienmarktbericht-2026.pdf" target="_blank" rel="noopener noreferrer">Marktbericht Wiesbaden 2026, Seite 39</a>, und aus der <a href="https://www.hamburg.de/resource/blob/244506/b1523464c85948e220f5c62de8085974/d-ida-erlaeuterungen-data.pdf" target="_blank" rel="noopener noreferrer">Formel des Gutachterausschusses Hamburg</a>, Stand Januar 2026. In teuren Lagen ist ein Platz mehr wert.</p>
      <p>Ein Beispiel: Eine Wohnung mit 75 m² und Tiefgaragenplatz kostet 290.000 €. Das sind 3.867 € je m². Ziehen Sie 20.000 € für den Platz ab, bleiben 270.000 €, also 3.600 € je m². Erst diese Zahl können Sie mit anderen Wohnungen vergleichen.</p>

      <h2>Was gehört Ihnen, was gehört allen?</h2>
      <p>Ihnen gehören die Räume und was Sie darin ändern können, ohne andere zu stören: zum Beispiel Bodenbelag, Innentüren und Badewanne. Dach, Fassade, tragende Wände und Treppenhaus gehören allen (<a href="https://www.gesetze-im-internet.de/woeigg/__5.html" target="_blank" rel="noopener noreferrer">§ 5 WEG</a>). Die Kosten dafür teilen sich die Eigentümer nach ihren Anteilen (<a href="https://www.gesetze-im-internet.de/woeigg/__16.html" target="_blank" rel="noopener noreferrer">§ 16 WEG</a>).</p>
      <p><strong>Achten Sie auf die Fenster.</strong> Sie gehören immer allen (<a href="https://dejure.org/2012,9667" target="_blank" rel="noopener noreferrer">BGH, V ZR 174/11</a>). Bezahlen müssen Sie neue Fenster trotzdem manchmal allein: wenn die Teilungserklärung das klar so regelt oder wenn die Mehrheit es beschließt. So ging es dem Eigentümer einer Dachgeschosswohnung mit seinen Dachfenstern (<a href="https://www.lto.de/recht/nachrichten/n/bgh-vzr8123-vzr8723-wohnungseigentum-kosten-verteilung-gemeinschaftseigentum" target="_blank" rel="noopener noreferrer">BGH, V ZR 87/23</a>).</p>
      <p><strong>Und auf Stellplatz, Keller und Garten.</strong> Sie können Ihnen gehören, zur Nutzung zugeteilt oder nur gemietet sein. Was gilt, steht in der Teilungserklärung. Worauf Sie darin achten, zeigt <a href="/blog/teilungserklaerung-pruefen">Teilungserklärung prüfen</a>.</p>

      <h2>Wofür zahlen Sie nach dem Kauf mit?</h2>
      <ul>
        <li><strong>Hausgeld:</strong> jeden Monat. Ob die Höhe passt, zeigt der Rechner in <a href="/blog/hausgeld-pro-qm">Hausgeld pro m²</a>.</li>
        <li><strong>Sonderumlagen:</strong> alle, die nach Ihrer Eintragung im Grundbuch fällig werden, auch wenn sie vorher beschlossen wurden. Wie Sie sich davor schützen, steht in <a href="/blog/hausgeld-ruecklagen-sonderumlage">Hausgeld, Rücklagen und Sonderumlage</a>.</li>
        <li><strong>Schulden der Gemeinschaft:</strong> Bleibt eine Rechnung oder ein Kredit offen, kann sich der Gläubiger an Sie wenden. Sie haften aber nur mit Ihrem Anteil. Das gilt auch für alte Schulden, die erst in Ihrer Zeit fällig werden (<a href="https://www.gesetze-im-internet.de/woeigg/__9a.html" target="_blank" rel="noopener noreferrer">§ 9a Abs. 4 WEG</a>).</li>
      </ul>

      <h2>So bekommen Sie die Unterlagen</h2>
      <p>Fragen Sie den Verkäufer oder den Makler. Jeder Eigentümer darf alle Unterlagen der Verwaltung einsehen (<a href="https://www.gesetze-im-internet.de/woeigg/__18.html" target="_blank" rel="noopener noreferrer">§ 18 Abs. 4 WEG</a>). Der Verkäufer kommt also an alles heran. Gibt er Protokolle oder Vermögensbericht nicht heraus, fragen Sie nach dem Grund. Unterschreiben Sie erst, wenn Sie alles gelesen haben.</p>
      <p>Welche Papiere es noch gibt und wer sie hat, steht in <a href="/blog/unterlagen-vor-immobilienkauf">Unterlagen beim Immobilienkauf</a>. Wohnt noch jemand in der Wohnung, lesen Sie vorher <a href="/blog/vermietete-wohnung-kaufen">Vermietete Wohnung kaufen</a>. Dort geht es um den üblichen Abschlag und darum, wann Sie einziehen können.</p>

      <p><strong>ImmoPrüf</strong> liest das Exposé einer Wohnung für Sie aus, vergleicht den Preis mit der Lage, ordnet das Hausgeld ein und schreibt die offenen Fragen an den Verkäufer auf. Mehr dazu unter <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a> (ab {PREIS.einzel}). Eine Rechtsberatung ersetzt das nicht.</p>
    </>
  )
}
