import { PREIS } from '../../../lib/preise'

export { default as Rechner } from '../ArtikelCheckLage'

export default function LagebewertungHauskauf() {
  return (
    <>
      <p>Die Lage einer Immobilie prüfen Sie am schnellsten mit amtlichen Karten im Internet. Sie sind kostenlos und zeigen, was in vielen Anzeigen nicht steht: Lärm, Hochwasser, Internet, Handyempfang und geplante Bauprojekte. Sie brauchen dafür nur die genaue Adresse. Fehlt sie im Exposé, fragen Sie den Makler danach.</p>
      <p>Alle zehn Karten wurden am 21. Dezember 2026 geöffnet und ausprobiert. Einige sind am Anfang leer, bei anderen täuscht das Bild. Worauf Sie achten müssen, steht in den nächsten Abschnitten. Am Rechner geht es leichter als am Handy, weil die Menüs viel Platz brauchen.</p>

      <h2>Lärm von Straße und Bahn</h2>
      <p>Straßenlärm zeigt die <a href="https://gis.uba.de/maps/resources/apps/laermkartierung/index.html?lang=de" target="_blank" rel="noopener noreferrer">Lärmkarte des Umweltbundesamts</a>. Die Farben beginnen bei 55 Dezibel, in der Karte abgekürzt mit dB(A). So ordnen Sie die Werte ein:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Straßenlärm vor dem Haus</th><th role="columnheader">Was das bedeutet</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Am Tag unter 50 und in der Nacht unter 40 Dezibel</td><td role="cell" data-label="Was das bedeutet">Stört kaum, auch bei gekipptem Fenster</td></tr>
          <tr role="row"><td role="cell">Am Tag über 55 Dezibel</td><td role="cell" data-label="Was das bedeutet">Stört zunehmend das Wohlbefinden</td></tr>
          <tr role="row"><td role="cell">Am Tag über 65 oder in der Nacht über 55 Dezibel</td><td role="cell" data-label="Was das bedeutet">Kann die Gesundheit gefährden</td></tr>
        </tbody>
      </table>
      <p>Die Werte stammen vom <a href="https://www.umweltbundesamt.de/themen/laerm/verkehrslaerm/strassenverkehrslaerm" target="_blank" rel="noopener noreferrer">Umweltbundesamt</a>. Die Weltgesundheitsorganisation ist strenger. Sie empfiehlt für Straßenlärm <a href="https://www.lfu.bayern.de/umweltdaten/indikatoren/umwelt_gesundheit/laermbelastung/index.htm" target="_blank" rel="noopener noreferrer">in der Nacht weniger als 45 Dezibel</a>.</p>
      <p><strong>Weiß heißt nicht ruhig.</strong> Außerhalb der Großstädte zeigt die Karte nur <a href="https://www.umweltbundesamt.de/daten/umwelt-gesundheit/laermkartierung-laermaktionsplanung" target="_blank" rel="noopener noreferrer">Straßen ab 3 Millionen Fahrzeugen im Jahr</a>. Das sind rund 8.200 am Tag. Eine Ortsdurchfahrt mit 5.000 Autos am Tag fehlt also.</p>
      <p>Für Züge nehmen Sie die <a href="https://geoportal.eisenbahn-bundesamt.de/" target="_blank" rel="noopener noreferrer">Karte des Eisenbahn-Bundesamts</a>. Sie ist zuerst leer. Suchen Sie die Adresse und kreuzen Sie im Menü „Isophonen - LNight (Bundesweit)“ an. Dann sehen Sie, wie laut es nachts ist. Straßenbahnen und private Bahnstrecken fehlen dort.</p>

      <h2>Hochwasser und Starkregen</h2>
      <p>Die <a href="https://geoportal.bafg.de/karten/HWRM_Aktuell/" target="_blank" rel="noopener noreferrer">Hochwasserkarte des Bundes</a> zeigt, welche Flächen ein Fluss überfluten kann und wie tief das Wasser dort steht. Suchen Sie die Adresse und stellen Sie die Eintrittswahrscheinlichkeit auf „niedrig“.</p>
      <p><strong>Diesen Schritt nicht vergessen:</strong> Am Anfang steht die Karte auf „hoch“. Dann sehen Sie nur Flächen, die oft überflutet werden. „Mittel“ zeigt Hochwasser, das etwa einmal in 100 Jahren kommt, „niedrig“ auch noch seltenere (<a href="https://www.gesetze-im-internet.de/whg_2009/__74.html" target="_blank" rel="noopener noreferrer">§ 74 WHG</a>).</p>
      <p>Starkregen trifft auch Häuser weit weg vom Fluss. Die <a href="https://www.geoportal.de/theme/weather/rain" target="_blank" rel="noopener noreferrer">Starkregenkarten</a> gibt es für 14 Bundesländer. Bayern hat eine <a href="https://www.lfu.bayern.de/wasser/starkregen_und_sturzfluten/hinweiskarte/index.htm" target="_blank" rel="noopener noreferrer">eigene Karte</a>. In Baden-Württemberg fragen Sie die Gemeinde.</p>
      <p>Ist die Adresse betroffen, holen Sie vor dem Notartermin ein Angebot für die Elementarversicherung ein. Was sie kosten kann, steht unter <a href="/blog/hochwasser-risiko-immobilie-pruefen">Hochwasserrisiko einer Immobilie prüfen</a>.</p>

      <h2>Internet und Handyempfang</h2>
      <p>Suchen Sie die Adresse im <a href="https://gigabitgrundbuch.bund.de/GIGA/DE/Breitbandatlas/Vollbild/start.html" target="_blank" rel="noopener noreferrer">Breitbandatlas</a>. Die Karte listet dann alle Anbieter auf und zeigt, welche Technik sie dort haben. Die Kürzel bedeuten:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Kürzel</th><th role="columnheader">So kommt das Internet ins Haus</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">FTTH</td><td role="cell" data-label="So kommt es ins Haus">Glasfaser bis in die Wohnung</td></tr>
          <tr role="row"><td role="cell">FTTB</td><td role="cell" data-label="So kommt es ins Haus">Glasfaser bis in den Keller, manchmal auch nur bis vor das Haus</td></tr>
          <tr role="row"><td role="cell">FTTC</td><td role="cell" data-label="So kommt es ins Haus">Glasfaser bis zum Kasten an der Straße, danach Kupferkabel</td></tr>
          <tr role="row"><td role="cell">HFC</td><td role="cell" data-label="So kommt es ins Haus">Anschluss über das Fernsehkabel</td></tr>
        </tbody>
      </table>
      <p><strong>Vorsicht bei FTTB:</strong> Dort zählt die Karte auch Häuser mit, <a href="https://gigabitgrundbuch.bund.de/GIGA/DE/Breitbandatlas/start.html" target="_blank" rel="noopener noreferrer">an denen die Glasfaser nur vorbeiführt</a> (Stand Juni 2026). Fragen Sie den Verkäufer, ob das Haus wirklich angeschlossen ist.</p>
      <p>Auf der <a href="https://gigabitgrundbuch.bund.de/GIGA/DE/MobilfunkMonitoring/Vollbild/start.html" target="_blank" rel="noopener noreferrer">Mobilfunk-Karte</a> wählen Sie zuerst Ihren Anbieter. Sonst zeigt sie nur, ob irgendein Netz da ist, und fast ganz Deutschland sieht gut versorgt aus. Die Werte gelten für draußen. Im Haus kann der Empfang schlechter sein.</p>

      <h2>Was in der Nähe gebaut wird</h2>
      <p>Große Vorhaben wie Stromleitungen oder Windräder stehen im <a href="https://www.uvp-verbund.de/kartendienste" target="_blank" rel="noopener noreferrer">UVP-Portal der Länder</a>. Bahnstrecken finden Sie im <a href="https://www.uvp-portal.de/de" target="_blank" rel="noopener noreferrer">Portal des Bundes</a>. Kleinere Bauvorhaben stehen dort nicht.</p>
      <p>Für die Wiese nebenan zählt der Bebauungsplan. Er legt fest, was dort gebaut werden darf. Jeder darf ihn bei der Gemeinde ansehen und nach dem Inhalt fragen (<a href="https://www.gesetze-im-internet.de/bbaug/__10.html" target="_blank" rel="noopener noreferrer">§ 10 BauGB</a>).</p>
      <p>Gibt es keinen Bebauungsplan, darf innerhalb eines Ortes gebaut werden, was in die Umgebung passt (<a href="https://www.gesetze-im-internet.de/bbaug/__34.html" target="_blank" rel="noopener noreferrer">§ 34 BauGB</a>). Der „freie Blick“ aus dem Exposé kann dann verschwinden.</p>

      <h2>Boden, Unfälle und Leerstand</h2>
      <ul>
        <li><strong>Radon:</strong> Das Gas kommt aus dem Boden und kann <a href="https://www.bfs.de/DE/themen/ion/umwelt/radon/einfuehrung/einfuehrung_node.html" target="_blank" rel="noopener noreferrer">Lungenkrebs auslösen</a>. Die <a href="https://www.bfs.de/DE/themen/ion/umwelt/radon/karten/boden.html" target="_blank" rel="noopener noreferrer">Radonkarte</a> ist eine Schätzung für Flächen von einem Kilometer. Ob ein Haus betroffen ist, zeigt nur eine Messung über <a href="https://www.bfs.de/DE/themen/ion/umwelt/radon/schutz/messen.html" target="_blank" rel="noopener noreferrer">drei bis zwölf Monate</a>. Als Maßstab gelten 300 Becquerel je Kubikmeter Luft (<a href="https://www.gesetze-im-internet.de/strlschg/__124.html" target="_blank" rel="noopener noreferrer">§ 124 StrlSchG</a>). Schutz ist <a href="https://www.bfs.de/DE/themen/ion/umwelt/radon/regelungen/referenzwert.html" target="_blank" rel="noopener noreferrer">auch bei weniger sinnvoll</a>.</li>
        <li><strong>Unfälle:</strong> Der <a href="https://unfallatlas.statistikportal.de/" target="_blank" rel="noopener noreferrer">Unfallatlas</a> zeigt Unfälle mit Verletzten oder Toten bis 2025. Sie können nach Fahrrad und Fußgängern filtern. Das hilft beim Schulweg.</li>
        <li><strong>Leerstand und Miete:</strong> Der <a href="https://atlas.zensus2022.de/" target="_blank" rel="noopener noreferrer">Zensusatlas</a> zeigt beides für Flächen von 100 mal 100 Metern, Stand Mai 2022. Wer vermieten will, kann damit die Miete aus dem Exposé vergleichen.</li>
        <li><strong>Alter Bergbau:</strong> Für Nordrhein-Westfalen gibt es eine <a href="https://www.gdu.nrw.de/GDU_Online/" target="_blank" rel="noopener noreferrer">Karte der Gefahren im Untergrund</a>. Sie zeigt Quadrate von 500 Metern. Die Auskunft für ein einzelnes Grundstück kostet Geld.</li>
      </ul>
      <p>Altlasten im Boden zeigen diese Karten nicht. Stand auf dem Grundstück früher eine Tankstelle, Werkstatt oder Reinigung, fragen Sie beim Umweltamt nach.</p>

      <h2>Einkaufen, Arzt und Bahn: Was ist normal?</h2>
      <p>„Gute Infrastruktur“ sagt wenig. Messen Sie die Wege im Routenplaner und vergleichen Sie:</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Ziel</th><th role="columnheader">So nah haben es die meisten in Deutschland</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Supermarkt</td><td role="cell" data-label="So nah haben es die meisten"><a href="https://deutschlandatlas.bund.de/karten/wie-wir-uns-bewegen/erreichbarkeit-supermarkt" target="_blank" rel="noopener noreferrer">88 % brauchen mit dem Auto höchstens 5 Minuten</a></td></tr>
          <tr role="row"><td role="cell">Hausarzt</td><td role="cell" data-label="So nah haben es die meisten"><a href="https://deutschlandatlas.bund.de/karten/unsere-gesundheitsversorgung/erreichbarkeit-hausarzt" target="_blank" rel="noopener noreferrer">89 % brauchen mit dem Auto höchstens 5 Minuten</a></td></tr>
          <tr role="row"><td role="cell">Bus und Bahn</td><td role="cell" data-label="So nah haben es die meisten"><a href="https://deutschlandatlas.bund.de/karten/wie-wir-uns-bewegen/erreichbarkeit-haltestellen" target="_blank" rel="noopener noreferrer">93 % wohnen höchstens 600 Meter von einer Haltestelle oder 1.200 Meter von einem Bahnhof entfernt</a>, mit mindestens 20 Abfahrten am Werktag</td></tr>
        </tbody>
      </table>
      <p>Sind die Wege länger, liegt die Immobilie abgelegener als die meisten. Das kann später auch den Verkauf erschweren. Ärzte in der Nähe zeigt die <a href="https://arztsuche.116117.de/" target="_blank" rel="noopener noreferrer">Arztsuche unter 116117</a>.</p>
      <p><strong>Arbeitsweg:</strong> Stellen Sie im Routenplaner die Abfahrt auf Montag, 7:30 Uhr. Ein Beispiel für die Kosten: 25 km einfacher Weg sind bei 220 Arbeitstagen 11.000 km im Jahr. Mit angenommenen 0,35 € je Kilometer für Sprit und Verschleiß sind das 3.850 €.</p>

      <h2>Vor Ort: drei Besuche zu verschiedenen Zeiten</h2>
      <ol>
        <li><strong>Werktags zwischen 7 und 8 Uhr:</strong> Wie dicht ist der Verkehr? Wo parken die Autos? Laufen Sie auch den Schulweg ab.</li>
        <li><strong>Abends nach 22 Uhr:</strong> Hören Sie Züge, eine Kneipe oder die Hauptstraße?</li>
        <li><strong>Am Samstag:</strong> Jetzt sind viele Nachbarn zu Hause. Fragen Sie, was sie an der Gegend stört.</li>
      </ol>

      <h2>Was die Lage für den Preis bedeutet</h2>
      <p>Wie viel die Lage ausmacht, zeigen die <a href="/immobilienpreise-nrw">amtlichen Kaufpreise für Nordrhein-Westfalen</a>: Ein gebrauchtes freistehendes Haus kostete 2025 in Düsseldorf im Schnitt 5.995 € je Quadratmeter, im Kreis Höxter 1.323 €. Für andere Regionen gibt es die <a href="/hauspreise-landkreise">Hauspreise nach Landkreis</a>, für die einzelne Straße den <a href="/bodenrichtwerte">Bodenrichtwert</a>.</p>
      <p>Haben die Karten etwas Auffälliges gezeigt, nehmen Sie den Ausdruck mit in die <a href="/blog/kaufpreis-verhandeln-immobilie">Preisverhandlung</a>. Mit einer amtlichen Karte lässt sich besser verhandeln als mit einem Gefühl.</p>
      <p><strong>ImmoPrüf</strong> wertet das Exposé aus und schreibt Ihnen auf, welche Angaben zu Lage, Preis und Zustand fehlen und was Sie den Makler fragen sollten. Mehr dazu unter <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a> (ab {PREIS.einzel}).</p>
    </>
  )
}
