// Checkliste Eigentumswohnung: dieselben Punkte im Artikel und im PDF (scripts/checklisten.mjs)
export interface Wohnungspunkt {
  id: string
  name: string
  /** So sieht es gut aus */
  gut: string
  /** Satz für die Nachricht an Makler oder Verkäufer */
  frage: string
}

export const WOHNUNGSTEILE: { titel: string; punkte: Wohnungspunkt[] }[] = [
  {
    titel: 'Vor der Besichtigung: das Angebot',
    punkte: [
      {
        id: 'preis', name: 'Preis je Quadratmeter',
        gut: 'Nicht höher als bei ähnlichen Wohnungen im Viertel. Den Stellplatz vorher abziehen.',
        frage: 'Wie kommt der Preis zustande? Für wie viel wurden zuletzt ähnliche Wohnungen im Haus verkauft?',
      },
      {
        id: 'flaeche', name: 'Wohnfläche',
        gut: 'Nach der Wohnflächenverordnung berechnet. Der Balkon zählt dabei in der Regel zu einem Viertel.',
        frage: 'Bitte schicken Sie mir die Berechnung der Wohnfläche.',
      },
      {
        id: 'hausgeld', name: 'Hausgeld',
        gut: '3,00 bis 4,50 € je m² im Monat, mit Heizung.',
        frage: 'Bitte schicken Sie mir den aktuellen Wirtschaftsplan und die letzte Hausgeldabrechnung.',
      },
      {
        id: 'energie', name: 'Energieausweis',
        gut: 'Klasse D oder besser. Der Ausweis gilt für das ganze Haus.',
        frage: 'Bitte schicken Sie mir den vollständigen Energieausweis und die Heizkosten der letzten drei Jahre.',
      },
      {
        id: 'etage', name: 'Etage und Aufzug',
        gut: 'Auch mit Einkäufen, Kinderwagen oder im Alter gut zu erreichen.',
        frage: 'Gibt es einen Aufzug? Muss er in den nächsten Jahren erneuert werden?',
      },
      {
        id: 'stellplatz', name: 'Stellplatz und Keller',
        gut: 'Beide stehen in der Teilungserklärung und gehören fest zur Wohnung.',
        frage: 'Gehören Stellplatz und Keller zur Wohnung, oder sind sie nur gemietet? Wo ist das geregelt?',
      },
      {
        id: 'mieter', name: 'Frei oder vermietet',
        gut: 'Die Wohnung ist frei, oder Sie kennen den Mietvertrag.',
        frage: 'Ist die Wohnung vermietet? Dann bitte ich um den Mietvertrag, die aktuelle Kaltmiete und das Datum des Einzugs.',
      },
    ],
  },
  {
    titel: 'Bei der Besichtigung: Wohnung und Haus',
    punkte: [
      {
        id: 'haus', name: 'Treppenhaus und Keller',
        gut: 'Sauber, trocken und heil. Daran sehen Sie, wie sich die Eigentümer um das Haus kümmern.',
        frage: 'Wann wurden Dach, Fassade und Heizung zuletzt erneuert?',
      },
      {
        id: 'laerm', name: 'Geräusche',
        gut: 'Bei geschlossenem Fenster hören Sie Nachbarn, Straße und Aufzug kaum.',
        frage: 'Gab es im Haus schon Beschwerden über Lärm?',
      },
      {
        id: 'feuchte', name: 'Feuchtigkeit',
        gut: 'Keine Flecken, kein Schimmel, keine einzelne frisch gestrichene Ecke.',
        frage: 'Gab es in der Wohnung Schimmel oder einen Wasserschaden? Was wurde dagegen getan?',
      },
      {
        id: 'fenster', name: 'Fenster',
        gut: 'Sie schließen dicht, und zwischen den Scheiben steht kein Wasser.',
        frage: 'Wie alt sind die Fenster? Wer bezahlt neue: die Gemeinschaft oder jeder Eigentümer selbst?',
      },
      {
        id: 'elektrik', name: 'Elektrik',
        gut: 'Moderner Sicherungskasten mit FI-Schalter und genug Steckdosen.',
        frage: 'Wann wurde die Elektrik zuletzt erneuert?',
      },
      {
        id: 'bad', name: 'Bad und Leitungen',
        gut: 'Das Wasser kommt mit Druck und läuft schnell ab.',
        frage: 'Wann wurden Bad und Wasserleitungen zuletzt erneuert?',
      },
    ],
  },
  {
    titel: 'Vor dem Notartermin: Unterlagen der Gemeinschaft',
    punkte: [
      {
        id: 'einzahlung', name: 'Einzahlung in die Rücklage',
        gut: 'Rund 2 € je m² im Monat bei Baujahr bis 1990, 1,50 € bis 2009, danach 1 €.',
        frage: 'Wie viel vom Hausgeld geht jeden Monat in die Rücklage?',
      },
      {
        id: 'ruecklage', name: 'Stand der Rücklage',
        gut: 'Das Geld reicht für die nächste große Reparatur, zum Beispiel am Dach.',
        frage: 'Wie viel Geld liegt in der Rücklage? Bitte schicken Sie mir den letzten Vermögensbericht.',
      },
      {
        id: 'protokolle', name: 'Protokolle der letzten drei Versammlungen',
        gut: 'Kein Dauerstreit und keine Reparatur, die jedes Jahr verschoben wird.',
        frage: 'Bitte schicken Sie mir die Protokolle der letzten drei Eigentümerversammlungen.',
      },
      {
        id: 'umlage', name: 'Sonderumlagen',
        gut: 'Keine beschlossen und keine im Gespräch. Sonst regelt der Kaufvertrag, wer zahlt.',
        frage: 'Sind Sonderumlagen beschlossen oder im Gespräch? Welche großen Arbeiten stehen an?',
      },
      {
        id: 'teilung', name: 'Teilungserklärung',
        gut: 'Räume, Keller und erlaubte Nutzung passen zu dem, was Sie gesehen haben.',
        frage: 'Bitte schicken Sie mir die Teilungserklärung mit Aufteilungsplan und allen Nachträgen.',
      },
      {
        id: 'schulden', name: 'Schulden der Gemeinschaft',
        gut: 'Keine Kredite und kaum Rückstände beim Hausgeld.',
        frage: 'Hat die Gemeinschaft Kredite? Gibt es Eigentümer, die ihr Hausgeld nicht zahlen?',
      },
      {
        id: 'zustimmung', name: 'Zustimmung zum Verkauf',
        gut: 'Nicht nötig, oder der Notar holt sie ein, bevor Sie zahlen.',
        frage: 'Muss der Verwalter dem Verkauf zustimmen?',
      },
    ],
  },
]

export const WOHNUNGSPUNKTE = WOHNUNGSTEILE.flatMap((t) => t.punkte)
