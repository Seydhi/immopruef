import { PREIS } from '../../../lib/preise'

export default function NebenkostenLaufendeKosten() {
  return (
    <>
      <p>Ein Einfamilienhaus mit 130 m² kostet vier Personen neben der Kreditrate rund 700 € im Monat. Davon sind 195 € eine Rücklage für Reparaturen. Eine Eigentumswohnung mit 80 m² kostet zwei Personen etwa 330 bis 450 €. Den größten Teil macht dort das Hausgeld aus.</p>
      <p>Die Zahlen kommen aus amtlichen Statistiken und großen Vergleichen. Ihr Haus kann abweichen. Deshalb steht bei jedem Posten, woher der Wert stammt. Welche Unterlagen Ihnen die echten Beträge zeigen, lesen Sie weiter unten.</p>

      <h2>Einfamilienhaus: Nebenkosten im Monat</h2>
      <p>Das Beispiel: 130 m² Wohnfläche, Baujahr 2000, Gasheizung, vier Personen.</p>
      <table role="table" className="karten-handy">
        <thead role="rowgroup">
          <tr role="row"><th role="columnheader">Posten</th><th role="columnheader">Im Monat</th><th role="columnheader">Im Jahr</th><th role="columnheader">Quelle</th></tr>
        </thead>
        <tbody role="rowgroup">
          <tr role="row"><td role="cell">Heizung und Warmwasser</td><td role="cell" data-label="Im Monat">161 €</td><td role="cell" data-label="Im Jahr">1.930 €</td><td role="cell" data-label="Quelle"><a href="https://www.co2online.de/presse/heizen-wird-teurer-neuer-heizspiegel-zeigt-sparpotenziale-von-bis-zu-1000-euro-pro-jahr/" target="_blank" rel="noopener noreferrer">Heizspiegel 2026</a></td></tr>
          <tr role="row"><td role="cell">Strom, 3.800 kWh</td><td role="cell" data-label="Im Monat">118 €</td><td role="cell" data-label="Im Jahr">1.417 €</td><td role="cell" data-label="Quelle"><a href="https://www.adac.de/rund-ums-haus/energie/spartipps/stromverbrauch-im-haushalt/" target="_blank" rel="noopener noreferrer">Stromspiegel</a>, <a href="https://www.bdew.de/service/daten-und-grafiken/bdew-strompreisanalyse/" target="_blank" rel="noopener noreferrer">BDEW</a></td></tr>
          <tr role="row"><td role="cell">Grundsteuer, Müll und Abwasser</td><td role="cell" data-label="Im Monat">114 €</td><td role="cell" data-label="Im Jahr">1.367 €</td><td role="cell" data-label="Quelle"><a href="https://www.hausundgrund.de/politik/daten-und-fakten/rankings" target="_blank" rel="noopener noreferrer">Haus &amp; Grund</a></td></tr>
          <tr role="row"><td role="cell">Gebäudeversicherung mit Elementarschutz</td><td role="cell" data-label="Im Monat">53 €</td><td role="cell" data-label="Im Jahr">635 €</td><td role="cell" data-label="Quelle"><a href="https://www.test.de/Wohngebaeudeversicherung-Vergleich-4255878-0/" target="_blank" rel="noopener noreferrer">Stiftung Warentest</a></td></tr>
          <tr role="row"><td role="cell">Trinkwasser, 150 m³</td><td role="cell" data-label="Im Monat">35 €</td><td role="cell" data-label="Im Jahr">416 €</td><td role="cell" data-label="Quelle"><a href="https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Umwelt/Wasserwirtschaft/Tabellen/tw-09-entgelt-trinkwasserversorgung-tarifgeb-nach-tariftypen-2023-2025-land-bund.html" target="_blank" rel="noopener noreferrer">Statistisches Bundesamt</a></td></tr>
          <tr role="row"><td role="cell">Rundfunkbeitrag</td><td role="cell" data-label="Im Monat">18 €</td><td role="cell" data-label="Im Jahr">220 €</td><td role="cell" data-label="Quelle">18,36 € im Monat, überall gleich</td></tr>
          <tr role="row"><td role="cell">Schornsteinfeger</td><td role="cell" data-label="Im Monat">5 €</td><td role="cell" data-label="Im Jahr">62 €</td><td role="cell" data-label="Quelle"><a href="https://mieterbund.de/service/checks-formulare/betriebskosten/betriebskostenspiegel/" target="_blank" rel="noopener noreferrer">Mieterbund</a></td></tr>
          <tr role="row"><td role="cell">Rücklage für Reparaturen</td><td role="cell" data-label="Im Monat">195 €</td><td role="cell" data-label="Im Jahr">2.340 €</td><td role="cell" data-label="Quelle">Richtwert, 1,50 € je m²</td></tr>
          <tr role="row"><td role="cell"><strong>Summe</strong></td><td role="cell" data-label="Im Monat"><strong>rund 700 €</strong></td><td role="cell" data-label="Im Jahr"><strong>rund 8.400 €</strong></td><td role="cell"></td></tr>
        </tbody>
      </table>
      <p>Internet, Hausrat- und Haftpflichtversicherung und der Garten kommen noch dazu.</p>
      <p>Zwei Posten schwanken besonders stark:</p>
      <ul>
        <li><strong>Grundsteuer, Müll und Abwasser:</strong> Der Wert gilt für eine mittlere Stadt. In Regensburg waren es nur 874 € im Jahr, in Mönchengladbach 1.932 €. Die Studie rechnet noch mit der alten Grundsteuer. Seit 2025 gilt <a href="/blog/grundsteuer-reform-2025-2026">die neue</a>. Lassen Sie sich den aktuellen Bescheid zeigen.</li>
        <li><strong>Versicherung:</strong> 635 € kostet ein sehr guter Tarif in günstiger Lage. Teure Tarife kosten laut Stiftung Warentest das Drei- bis Vierfache. Worauf es ankommt, steht unter <a href="/blog/wohngebaeudeversicherung-hauskauf">Wohngebäudeversicherung beim Hauskauf</a>.</li>
      </ul>

      <h3>So stark verändert die Heizung die Summe</h3>
      <p>Der Heizspiegel nennt für 2026 diese Kosten im Jahr, jeweils mit Warmwasser und für ein durchschnittliches Gebäude:</p>
      <table>
        <thead>
          <tr><th>Heizung</th><th>Haus, 130 m²</th><th>Wohnung, 70 m²</th></tr>
        </thead>
        <tbody>
          <tr><td>Wärmepumpe</td><td>1.300 €</td><td>735 €</td></tr>
          <tr><td>Holzpellets</td><td>1.740 €</td><td>860 €</td></tr>
          <tr><td>Erdgas</td><td>1.930 €</td><td>1.120 €</td></tr>
          <tr><td>Fernwärme</td><td>2.055 €</td><td>1.310 €</td></tr>
          <tr><td>Heizöl</td><td>2.745 €</td><td>1.275 €</td></tr>
        </tbody>
      </table>
      <p>Ein schlecht gedämmtes Haus braucht deutlich mehr. Rechnen Sie dann mit dem <a href="/blog/energieausweis-expose">Energieausweis</a>: Endenergie je m² mal Wohnfläche mal Energiepreis.</p>

      <h2>Eigentumswohnung: Nebenkosten im Monat</h2>
      <p>Das Beispiel: 80 m² Wohnfläche, zwei Personen.</p>
      <table>
        <thead>
          <tr><th>Posten</th><th>Im Monat</th></tr>
        </thead>
        <tbody>
          <tr><td>Hausgeld mit Heizung und Rücklage</td><td>240–360 €</td></tr>
          <tr><td>Strom, 1.900 kWh</td><td>59 €</td></tr>
          <tr><td>Rundfunkbeitrag</td><td>18 €</td></tr>
          <tr><td>Grundsteuer</td><td>14 €</td></tr>
          <tr><td><strong>Summe</strong></td><td><strong>332–452 €</strong></td></tr>
        </tbody>
      </table>
      <p>Im Hausgeld stecken Wasser, Müll, Versicherung, Hausmeister, Verwaltung und Rücklage, meist auch die Heizung. Üblich sind 3,00 bis 4,50 € je m². Fragen Sie, ob die Heizung wirklich enthalten ist. Wenn nicht, kommt sie dazu. Wie Sie einen Wert einordnen, zeigt der Ratgeber <a href="/blog/hausgeld-pro-qm">Hausgeld pro m²</a>.</p>
      <p>Die Grundsteuer zahlt jeder Eigentümer selbst an die Gemeinde. Der Betrag im Beispiel ist der Durchschnitt aus Mietwohnungen, 0,18 € je m².</p>

      <h2>Nebenkosten pro m² in Mietwohnungen</h2>
      <p>Der Deutsche Mieterbund wertet jedes Jahr Abrechnungen aus. Für 2024 zahlten Mieter im Schnitt 2,67 € je m² im Monat. Fallen alle Posten an, sind es bis zu 3,68 €. Bei 80 m² sind das 214 bis 294 € im Monat. Wer vermieten will, kann damit gut vergleichen.</p>
      <table>
        <thead>
          <tr><th>Posten</th><th>€ je m² und Monat</th></tr>
        </thead>
        <tbody>
          <tr><td>Heizung und Warmwasser</td><td>1,32</td></tr>
          <tr><td>Versicherungen</td><td>0,31</td></tr>
          <tr><td>Wasser und Abwasser</td><td>0,29</td></tr>
          <tr><td>Hauswart</td><td>0,21 bis 0,37</td></tr>
          <tr><td>Reinigung</td><td>0,21</td></tr>
          <tr><td>Aufzug</td><td>0,20</td></tr>
          <tr><td>Grundsteuer</td><td>0,18</td></tr>
          <tr><td>Müll</td><td>0,16</td></tr>
          <tr><td>Garten</td><td>0,15</td></tr>
        </tbody>
      </table>
      <p>Quelle: <a href="https://mieterbund.de/service/checks-formulare/betriebskosten/betriebskostenspiegel/" target="_blank" rel="noopener noreferrer">Betriebskostenspiegel des Deutschen Mieterbunds</a>, Abrechnungsjahr 2024. Kleine Posten sind weggelassen. Verwaltung und Reparaturen darf ein Vermieter nicht auf den Mieter umlegen (<a href="https://www.gesetze-im-internet.de/betrkv/__1.html" target="_blank" rel="noopener noreferrer">§ 1 BetrKV</a>).</p>

      <h2>Die Rücklage vergessen viele</h2>
      <p>In einer Wohnung sammelt die Gemeinschaft das Geld für Reparaturen ein. Beim Haus müssen Sie es selbst zurücklegen. Sonst fehlt es, wenn die Heizung ausfällt oder das Dach undicht wird.</p>
      <table>
        <thead>
          <tr><th>Baujahr</th><th>Richtwert je m²</th><th>Bei 130 m² im Monat</th></tr>
        </thead>
        <tbody>
          <tr><td>ab 2010</td><td>1,00 €</td><td>130 €</td></tr>
          <tr><td>1991 bis 2009</td><td>1,50 €</td><td>195 €</td></tr>
          <tr><td>bis 1990</td><td>2,00 €</td><td>260 €</td></tr>
        </tbody>
      </table>
      <p>Steht eine große Sanierung bevor, reicht das nicht. Dann hilft die <a href="/blog/sanierungskosten-tabelle-2026">Tabelle mit Sanierungskosten</a>.</p>

      <h2>Kreditrate plus Nebenkosten: Das zahlen Sie wirklich</h2>
      <p>Ein Kredit über 300.000 € kostet bei 4 % Zins und 2 % Tilgung 1.500 € im Monat. Mit 700 € Nebenkosten sind es 2.200 €. Wer nur auf die Rate schaut, übersieht also fast ein Drittel.</p>
      <p>Welcher Kaufpreis zu Ihrem Einkommen passt, steht unter <a href="/blog/wie-viel-haus-kann-ich-mir-leisten">Wie viel Haus kann ich mir leisten?</a></p>

      <h2>Diese Unterlagen zeigen die echten Kosten</h2>
      <ul>
        <li>Grundsteuerbescheid ab 2025</li>
        <li>Rechnungen für Gas, Öl, Fernwärme oder Wärmepumpe aus den letzten drei Jahren</li>
        <li>Abrechnung für Wasser und Abwasser, Bescheid für Müll</li>
        <li>Police der Gebäudeversicherung und Schäden der letzten Jahre</li>
        <li>Letzte Rechnung vom Schornsteinfeger</li>
        <li>Bei einer Wohnung: Wirtschaftsplan, letzte Jahresabrechnung und Vermögensbericht. Sie zeigen auch, ob eine <a href="/blog/hausgeld-ruecklagen-sonderumlage">Sonderumlage</a> droht.</li>
      </ul>
      <p>Nicht verwechseln: Grunderwerbsteuer, Notar, Grundbuch und Makler zahlen Sie nur einmal beim Kauf. Diese Posten stehen unter <a href="/blog/kaufnebenkosten-immobilienkauf">Kaufnebenkosten</a>.</p>
      <p><strong>ImmoPrüf</strong> sucht im Exposé nach Hausgeld, Heizung und Energieausweis, rechnet die monatlichen Kosten aus und nennt, was fehlt. Mehr dazu unter <a href="/expose-pruefen-lassen">Exposé prüfen lassen</a> (ab {PREIS.einzel}).</p>
    </>
  )
}
