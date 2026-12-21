// Amtliche Karten für die Lageprüfung. Alle Karten am 21.12.2026 im Browser geöffnet und ausprobiert.
export interface Lagekarte {
  id: string
  /** Kurzname für die Notiz */
  thema: string
  frage: string
  karte: string
  url: string
  /** Ein Satz zur Bedienung */
  tipp: string
  /** Nächster Schritt, wenn die Karte etwas Auffälliges zeigt */
  schritt: string
}

export const LAGEKARTEN: Lagekarte[] = [
  {
    id: 'strasse', thema: 'Straßenlärm', frage: 'Ist es durch Autos laut?',
    karte: 'Lärmkarte des Umweltbundesamts', url: 'https://gis.uba.de/maps/resources/apps/laermkartierung/index.html?lang=de',
    tipp: 'Adresse suchen. Farbige Flächen sind laut.',
    schritt: 'Werktags zwischen 7 und 8 Uhr hinfahren und bei offenem Fenster zuhören. Nach Schallschutzfenstern fragen.',
  },
  {
    id: 'bahn', thema: 'Bahnlärm', frage: 'Hört man Züge?',
    karte: 'Lärmkarte des Eisenbahn-Bundesamts', url: 'https://geoportal.eisenbahn-bundesamt.de/',
    tipp: 'Adresse suchen, dann im Menü „Isophonen - LNight (Bundesweit)“ ankreuzen.',
    schritt: 'Abends nach 22 Uhr hinfahren. Den Verkäufer fragen, wie oft nachts Güterzüge fahren.',
  },
  {
    id: 'hochwasser', thema: 'Hochwasser', frage: 'Kann ein Fluss das Haus erreichen?',
    karte: 'Hochwasserkarte des Bundes', url: 'https://geoportal.bafg.de/karten/HWRM_Aktuell/',
    tipp: 'Adresse suchen und die Eintrittswahrscheinlichkeit auf „niedrig“ stellen.',
    schritt: 'Vor dem Kauf ein Angebot für die Elementarversicherung einholen und nach früheren Schäden fragen.',
  },
  {
    id: 'starkregen', thema: 'Starkregen', frage: 'Sammelt sich Regenwasser am Haus?',
    karte: 'Starkregenkarten auf geoportal.de', url: 'https://www.geoportal.de/theme/weather/rain',
    tipp: 'Zuerst das Bundesland wählen, dann die Adresse suchen.',
    schritt: 'Den Keller ansehen: Gibt es Wasserränder an der Wand? Ist eine Rückstauklappe eingebaut?',
  },
  {
    id: 'internet', thema: 'Internet', frage: 'Wie schnell ist das Internet?',
    karte: 'Breitbandatlas der Bundesnetzagentur', url: 'https://gigabitgrundbuch.bund.de/GIGA/DE/Breitbandatlas/Vollbild/start.html',
    tipp: 'Adresse suchen. Dann stehen dort alle Anbieter mit ihrer Technik.',
    schritt: 'Den Verkäufer fragen, welchen Anschluss er nutzt. Bei der Gemeinde fragen, ob Glasfaser geplant ist.',
  },
  {
    id: 'mobilfunk', thema: 'Handyempfang', frage: 'Hat das Handy Empfang?',
    karte: 'Mobilfunk-Karte der Bundesnetzagentur', url: 'https://gigabitgrundbuch.bund.de/GIGA/DE/MobilfunkMonitoring/Vollbild/start.html',
    tipp: 'Zuerst den eigenen Anbieter wählen. Die Karte gilt für draußen.',
    schritt: 'Bei der Besichtigung in jedem Raum auf das Handy schauen.',
  },
  {
    id: 'projekte', thema: 'Große Bauprojekte', frage: 'Wird in der Nähe etwas Großes gebaut?',
    karte: 'UVP-Portal der Länder', url: 'https://www.uvp-verbund.de/kartendienste',
    tipp: 'Ort suchen und die Punkte in der Nähe antippen.',
    schritt: 'Die Unterlagen im Portal lesen und beim Bauamt nach dem Zeitplan fragen.',
  },
  {
    id: 'radon', thema: 'Radon', frage: 'Kommt viel Radon aus dem Boden?',
    karte: 'Radonkarte des Bundesamts für Strahlenschutz', url: 'https://www.bfs.de/DE/themen/ion/umwelt/radon/karten/boden.html',
    tipp: 'Ort oder Postleitzahl eingeben.',
    schritt: 'Fragen, ob im Haus schon gemessen wurde. Sonst nach dem Einzug messen.',
  },
  {
    id: 'unfaelle', thema: 'Unfälle', frage: 'Ist die Straße vor dem Haus gefährlich?',
    karte: 'Unfallatlas der Statistischen Ämter', url: 'https://unfallatlas.statistikportal.de/',
    tipp: 'Adresse suchen und nah heranzoomen, dann erscheinen einzelne Unfälle.',
    schritt: 'Die Straße und den Schulweg zu Fuß ablaufen.',
  },
  {
    id: 'nachbarschaft', thema: 'Nachbarschaft', frage: 'Stehen in der Nähe viele Wohnungen leer?',
    karte: 'Zensusatlas der Statistischen Ämter', url: 'https://atlas.zensus2022.de/',
    tipp: 'Adresse suchen und im Menü „Wohnen“ öffnen.',
    schritt: 'Vor Ort nachsehen und bei der Gemeinde nach den Gründen fragen.',
  },
]
