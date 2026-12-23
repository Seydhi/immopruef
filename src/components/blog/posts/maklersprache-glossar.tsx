import type { ReactNode } from 'react'
export { default as Rechner } from '../MaklerUebersetzer'

type Eintrag = [formulierung: string, klartext: ReactNode]

const ZUSTAND: Eintrag[] = [
  ['„gepflegt“', 'Sauber und bewohnbar. Wie alt Heizung, Dach und Leitungen sind, sagt das Wort nicht.'],
  ['„gut erhalten“', 'Oft noch auf dem Stand des Baujahrs. Fragen Sie, was seitdem erneuert wurde.'],
  ['„renovierungsbedürftig“', 'Böden, Tapeten und Farbe sind fällig. Das ist die günstigste Stufe, solange es dabei bleibt.'],
  ['„modernisierungsbedürftig“', 'Die Technik ist veraltet: Heizung, Fenster, Bad oder Elektrik. Das kostet schnell mehrere zehntausend Euro.'],
  ['„sanierungsbedürftig“', 'Hier geht es an die Substanz. Eine Kernsanierung kostet 1.000 bis 2.000 € je m². Rechnen Sie das vor dem Kauf durch.'],
  ['„Handwerkerobjekt“ / „ideal für Handwerker“', 'Viel Eigenleistung nötig, oft nicht sofort bewohnbar.'],
  ['„Liebhaberobjekt“', 'Schwer mit anderen Häusern zu vergleichen, manchmal stark sanierungsbedürftig. Auch die Bank tut sich mit der Bewertung schwer.'],
  ['„mit viel Potenzial“', 'Hier ist noch viel zu tun. Die Kosten dafür tragen Sie.'],
  ['„teilsaniert“', 'Einiges ist neu, der Rest ist alt. Lassen Sie sich eine Liste mit Jahreszahlen und Rechnungen geben.'],
  ['„kernsaniert“', 'Gut, wenn es belegt ist. Fragen Sie nach Jahr, Umfang und Rechnungen. Eine Kernsanierung von 1998 ist heute fast 30 Jahre alt.'],
  ['„solide Bausubstanz“', 'Das Haus steht. Über Heizung, Leitungen, Dämmung und Feuchtigkeit sagt es nichts.'],
  ['„Erstbezug nach Sanierung“', 'Klingt nach Neubau. Entscheidend ist, was erneuert wurde und was nicht, zum Beispiel Leitungen und Dach.'],
]

const LAGE: Eintrag[] = [
  ['„ruhige Lage“', 'Kann auch abgelegen heißen. Testen Sie die Wege zu Arbeit, Schule und Einkauf.'],
  ['„verkehrsgünstig“', 'Kann eine laute Straße oder Bahnstrecke bedeuten. Fahren Sie zu verschiedenen Zeiten hin.'],
  ['„zentrumsnah“', 'Ein dehnbarer Begriff. Messen Sie die Gehminuten auf der Karte.'],
  ['„aufstrebender Stadtteil“', 'Heute noch nicht gefragt. Ob sich das ändert, weiß niemand.'],
  ['„gewachsene Nachbarschaft“', 'Meist eine ältere Siedlung mit festen Nachbarn. Sehen Sie sich an, ob das zu Ihnen passt.'],
  ['„ländliches Idyll“ / „idyllische Randlage“', 'Ohne Auto kann es schwierig werden. Prüfen Sie Arzt, Schule und Bus.'],
  ['„begehrte Lage“', 'Eine Behauptung. Ob sie stimmt, zeigen nur Vergleichspreise.'],
  ['„gute Infrastruktur“', 'Steht in vielen Angeboten. Schreiben Sie sich die Minuten zu Supermarkt, Schule, Arzt und Haltestelle auf.'],
  ['„unverbaubarer Blick“', 'Keine Garantie. Was nebenan gebaut werden darf, steht im Bebauungsplan.'],
  ['„familienfreundlich“', 'Sagt wenig. Achten Sie auf Verkehr, Spielplätze und den Schulweg.'],
]

const GROESSE: Eintrag[] = [
  ['„gemütlich“', 'Klein.'],
  ['„kompakt geschnitten“', 'Klein. Sehen Sie sich die Größe der einzelnen Zimmer an.'],
  ['„großzügig“', 'Relativ. Rechnen Sie nach, wie viele Quadratmeter jedes Zimmer hat.'],
  ['„lichtdurchflutet“', 'Große Fenster oder ein gutes Foto. Fragen Sie nach der Himmelsrichtung.'],
  ['„effizienter Grundriss“', 'Wenig Fläche für Flure, oft auch knappe Zimmer.'],
  ['„offene Wohnküche“', 'Die Küche ist kein eigener Raum. Gerüche und Geräusche ziehen ins Wohnzimmer.'],
  ['„ausbaufähiges Dachgeschoss“', 'Noch nicht ausgebaut. Um Genehmigung, Statik und Kosten kümmern Sie sich.'],
  ['„Hobbyraum“', 'Meist kein Wohnraum. Er zählt dann nicht zur Wohnfläche, und dauerhaft wohnen dürfen Sie dort oft nicht.'],
]

const PREIS: Eintrag[] = [
  ['„VB“ / „Verhandlungsbasis“', 'Ein Startpunkt, kein Endpreis. Wohnungen wurden Anfang 2026 im Schnitt 5,8 % unter dem Angebotspreis verkauft.'],
  ['„Festpreis“', 'Über den Preis will der Verkäufer nicht reden. Über Inventar, Übergabetermin und Mängel können Sie trotzdem sprechen.'],
  ['„für Schnellentschlossene“', 'Das soll Druck machen. Nehmen Sie sich Zeit für die Unterlagen.'],
  ['„Bieterverfahren“', 'Der genannte Preis ist nur der Anfang. Legen Sie Ihre Obergrenze fest, bevor Sie bieten.'],
  ['„provisionsfrei“', 'Gut für die Nebenkosten. Die Provision kann aber im Preis stecken. Vergleichen Sie die Gesamtkosten.'],
  ['„unter Marktwert“', 'Eine Behauptung. Vergleichen Sie den Preis selbst.'],
  ['„ideale Kapitalanlage“', 'Oft vermietet. Rechnen Sie mit der Miete, die heute gezahlt wird.'],
  ['„Preis auf Anfrage“', 'Erschwert den Vergleich mit anderen Angeboten. Fragen kostet nichts.'],
]

const FORMALIEN: Eintrag[] = [
  ['„Angaben ohne Gewähr“', 'Der Makler will für Fehler nicht haften. Lassen Sie sich die wichtigen Angaben belegen.'],
  ['„Baujahr ca.“ / „geschätzt“', 'Vielleicht fehlen Unterlagen. Fragen Sie nach Bauplan oder Baugenehmigung.'],
  ['„Wohnfläche ca.“', 'Fragen Sie nach der Berechnung. Fehlen 10 % der Fläche, zahlen Sie je m² gut 11 % mehr.'],
  ['„teilweise erneuert“', 'Das kann sehr wenig sein. Verlangen Sie eine Liste mit Jahreszahlen.'],
  ['„Energieausweis in Erstellung“', 'Er liegt noch nicht vor. Spätestens bei der Besichtigung muss man ihn Ihnen zeigen.'],
  ['„kurzfristig bezugsfrei“', 'Steht wohl leer. Fragen Sie, seit wann und warum.'],
  ['„vermietet“ (Sie wollen selbst einziehen)', <>Selbst einziehen geht nur mit einer Kündigung wegen Eigenbedarfs, manchmal erst nach drei bis zehn Jahren. Mehr dazu: <a href="/blog/vermietete-wohnung-kaufen">Vermietete Wohnung kaufen</a>.</>],
  ['„Übergabe nach Vereinbarung“', 'Der Zeitplan ist offen. Lassen Sie ein festes Datum in den Kaufvertrag schreiben.'],
  ['„Gartenanteil zur Alleinnutzung“', 'Der Garten gehört meist allen Eigentümern, Sie haben nur ein Nutzungsrecht. Das steht in der Teilungserklärung.'],
  ['„Stellplatz optional“', 'Kostet extra. Fragen Sie nach dem Preis und ob Sie ihn kaufen oder mieten.'],
  ['„gepflegte Wohnanlage“', 'Sagt nichts über die Rücklage und geplante Sonderumlagen. Lesen Sie die Protokolle der Eigentümerversammlungen.'],
  ['„in Kürze bezugsfertig“', 'Noch nicht fertig. Fragen Sie, was fehlt und bis wann.'],
]

function Tabelle({ eintraege }: { eintraege: Eintrag[] }) {
  return (
    <table role="table" className="karten-handy">
      <thead role="rowgroup">
        <tr role="row"><th role="columnheader">Formulierung</th><th role="columnheader">Klartext</th></tr>
      </thead>
      <tbody role="rowgroup">
        {eintraege.map(([formulierung, klartext]) => (
          <tr role="row" key={formulierung}><td role="cell">{formulierung}</td><td role="cell" data-label="Klartext">{klartext}</td></tr>
        ))}
      </tbody>
    </table>
  )
}

export default function MaklerspracheGlossar() {
  return (
    <>
      <p>Exposés sind Verkaufstexte. Sie betonen das Gute und beschreiben Schwächen weich. Das ist erlaubt und üblich. Wer die Wörter kennt, liest trotzdem heraus, was gemeint ist.</p>
      <p>Dieses Glossar übersetzt 50 häufige Formulierungen, geordnet nach Zustand, Lage, Größe, Preis und Formalien. Keine davon ist allein ein Grund abzusagen. Jede ist ein Anlass nachzufragen. Wie Sie ein ganzes Angebot auswerten, zeigt <a href="/blog/exposes-richtig-lesen">Exposés richtig lesen</a>. Welche Kombinationen echte Warnsignale sind, steht in <a href="/blog/warnsignale-expose">Warnsignale im Exposé</a>.</p>

      <h2>Zustand</h2>
      <Tabelle eintraege={ZUSTAND} />
      <p>Was die einzelnen Arbeiten kosten, steht in der <a href="/blog/sanierungskosten-tabelle-2026">Sanierungskosten-Tabelle 2026</a>. Worauf Sie vor Ort achten, zeigt <a href="/blog/immobilie-zustand-pruefen-leitfaden">Zustand richtig einschätzen</a>.</p>

      <h2>Lage</h2>
      <Tabelle eintraege={LAGE} />
      <p>Mit welchen amtlichen Karten Sie solche Sätze überprüfen, zeigt <a href="/blog/lagebewertung-hauskauf">Lage einer Immobilie prüfen</a>.</p>

      <h2>Größe und Grundriss</h2>
      <Tabelle eintraege={GROESSE} />
      <p>Mehr dazu: <a href="/blog/grundriss-richtig-lesen">Grundriss richtig lesen</a> und <a href="/blog/bilder-im-expose-bewerten">Bilder im Exposé bewerten</a>. Ob die Flächenangabe stimmt, klärt <a href="/blog/wohnflaeche-richtig-einordnen">Wohnfläche richtig einordnen</a>.</p>

      <h2>Preis und Verkauf</h2>
      <Tabelle eintraege={PREIS} />
      <p>Mit welchen Argumenten Sie verhandeln, steht in <a href="/blog/kaufpreis-verhandeln-immobilie">Kaufpreis verhandeln</a>. Die Regeln beim Bieten erklärt <a href="/blog/bieterverfahren-immobilie">Bieterverfahren bei Immobilien</a>. Was „provisionsfrei“ rechtlich bedeutet, lesen Sie in <a href="/blog/provisionsfrei-immobilie-bedeutung">Provisionsfrei kaufen</a>.</p>

      <h2>Formalien</h2>
      <Tabelle eintraege={FORMALIEN} />
      <p>Bei Wohnungen gehören <a href="/blog/teilungserklaerung-pruefen">Teilungserklärung</a> und <a href="/blog/hausgeld-ruecklagen-sonderumlage">Hausgeld und Rücklagen</a> immer dazu. Was im Energieausweis steht, erklärt <a href="/blog/energieausweis-expose">Energieausweis im Exposé</a>.</p>

      <h2>So gehen Sie mit Floskeln um</h2>
      <ol>
        <li><strong>Streichen:</strong> Markieren Sie jede Floskel im Text. Was übrig bleibt, sind die Fakten.</li>
        <li><strong>Lücken suchen:</strong> Fehlen Baujahr, Alter der Heizung, Energiekennwert oder die Berechnung der Wohnfläche? Danach fragen Sie zuerst.</li>
        <li><strong>Nachfragen:</strong> Aus jeder Floskel wird eine Frage. Aus „teilsaniert“ wird: Was wurde wann erneuert, und gibt es Rechnungen?</li>
        <li><strong>Preis vergleichen:</strong> Weiche Wörter betreffen meist Zustand und Lage. Genau davon hängt der Preis am stärksten ab.</li>
      </ol>

      <h2>Fazit</h2>
      <p>Maklersprache ist kein Betrug. Sie verrät nur wenig. Streichen Sie das Adjektiv, suchen Sie die Tatsache dahinter und fragen Sie nach, wenn sie fehlt.</p>
      <p>Die <a href="/expose-pruefen-lassen">ImmoPrüf-Analyse</a> liest das ganze Exposé, nennt fehlende Angaben, vergleicht den Preis mit regionalen Daten und liefert die Fragen an den Makler gleich mit.</p>
    </>
  )
}
