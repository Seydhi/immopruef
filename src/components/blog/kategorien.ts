// Die zehn Themen des Ratgebers (/blog/thema/<slug>), in der Reihenfolge des Kaufs.
// Jeder Artikel nennt in posts/index.ts sein Hauptthema zuerst: Es bestimmt den Brotkrumenpfad
// und den Abschnitt in der Übersicht. Ein zweites Thema ist möglich, dann steht der Artikel
// auf beiden Themenseiten. scripts/artikel.mjs liest slug und tag aus dieser Datei und bricht
// den Build ab, wenn ein Artikel ein unbekanntes Thema trägt.

export interface Kategorie {
  slug: string
  tag: string // genau so in BLOG_POSTS
  name: string // kurzer Anzeigename (Chips, Brotkrumenpfad)
  titel: string // H1 + SEO-Title (≤ 49 Zeichen, damit „ | ImmoPrüf“ passt)
  beschreibung: string // Meta-Description (≤ 155 Zeichen)
  intro: string // Einleitung auf der Themenseite
  tools: { href: string; label: string }[]
}

export const KATEGORIEN: Kategorie[] = [
  {
    slug: 'expose',
    tag: 'Exposé',
    name: 'Exposé',
    titel: 'Exposé prüfen: Ratgeber für Käufer',
    beschreibung:
      'Exposé richtig lesen: welche Angaben fehlen, was Maklersprache bedeutet, woran Sie Warnsignale erkennen und wie Sie zwei Angebote fair vergleichen.',
    intro:
      'Ein Exposé ist Werbung. Es zeigt, was gut ist, und lässt gern weg, was stört. Hier lesen Sie, welche Angaben Sie nachfordern sollten, was hinter Wörtern wie „gepflegt“ steckt und wie Sie zwei Angebote fair vergleichen.',
    tools: [
      { href: '/kostenloser-expose-check', label: 'Kostenloser Exposé-Check' },
      { href: '/wohnflaechen-rechner', label: 'Wohnflächenrechner' },
    ],
  },
  {
    slug: 'besichtigung',
    tag: 'Besichtigung',
    name: 'Besichtigung',
    titel: 'Besichtigung: vorbereiten und prüfen',
    beschreibung:
      'Hausbesichtigung vorbereiten: 33 Fragen an Makler und Verkäufer, Prüfpunkte für den zweiten Termin und Hilfe, wenn der Makler nicht antwortet.',
    intro:
      'Bei der Besichtigung sehen Sie, was im Exposé fehlt. Gehen Sie mit einer Liste hin und planen Sie einen zweiten Termin ein. Hier finden Sie die Fragen, die Prüfpunkte und Rat, wenn der Makler sich nicht meldet.',
    tools: [
      { href: '/checklisten/checkliste-hausbesichtigung.pdf', label: 'Checkliste zum Ausdrucken (PDF)' },
      { href: '/kostenloser-expose-check', label: 'Kostenloser Exposé-Check' },
    ],
  },
  {
    slug: 'zustand',
    tag: 'Zustand',
    name: 'Zustand & Sanierung',
    titel: 'Zustand & Sanierung: Ratgeber für Käufer',
    beschreibung:
      'Bausubstanz einschätzen, Sanierungskosten kalkulieren, Mängel erkennen: Ratgeber zu Dach, Elektrik, Feuchtigkeit und Sanierungsstau beim Hauskauf.',
    intro:
      'Ein günstiger Kaufpreis nützt wenig, wenn kurz danach Dach, Heizung und Elektrik fällig sind. Hier lesen Sie, woran Sie Schäden erkennen, was die Sanierung je Bauteil kostet und wann sich ein Bausachverständiger lohnt.',
    tools: [
      { href: '/blog/sanierungskosten-tabelle-2026', label: 'Tabelle der Sanierungskosten' },
      { href: '/instandhaltungsruecklage-rechner', label: 'Instandhaltungsrücklage-Rechner' },
    ],
  },
  {
    slug: 'energie',
    tag: 'Energie',
    name: 'Energie & Heizung',
    titel: 'Energie & Heizung beim Immobilienkauf',
    beschreibung:
      'Energieausweis lesen, Heizungsarten vergleichen, Förderung nutzen: Was Sie vor dem Hauskauf über Energieklasse, Heizkosten und Zuschüsse wissen sollten.',
    intro:
      'Energieklasse und Heizung entscheiden mit, was ein Haus Sie kostet: beim Kauf, im Alltag und bei der Sanierung. Hier lesen Sie, was im Energieausweis steht, was neue Eigentümer nachrüsten müssen, welche Heizung was kostet und welche Förderung es gibt.',
    tools: [],
  },
  {
    slug: 'standort',
    tag: 'Standort',
    name: 'Standort & Lage',
    titel: 'Standort & Lage bewerten beim Hauskauf',
    beschreibung:
      'Lage prüfen vor dem Hauskauf: Lärm, Hochwasser, Infrastruktur, Bodenrichtwert und Grundstück. Mit amtlichen Karten und Preisen für Ihren Landkreis.',
    intro:
      'Die Lage können Sie nach dem Kauf nicht mehr ändern. Hier lesen Sie, wie Sie Lärm, Hochwasser und Infrastruktur mit amtlichen Karten prüfen, worauf es beim Grundstück ankommt und was der Bodenrichtwert aussagt.',
    tools: [
      { href: '/hauspreise-landkreise', label: 'Hauspreise nach Landkreis' },
      { href: '/immobilienpreise-nrw', label: 'Immobilienpreise in NRW' },
      { href: '/bodenrichtwerte', label: 'Bodenrichtwerte' },
    ],
  },
  {
    slug: 'kaufpreis',
    tag: 'Kaufpreis',
    name: 'Kaufpreis & Rendite',
    titel: 'Kaufpreis prüfen: Ratgeber für Käufer',
    beschreibung:
      'Ist der Preis fair? So vergleichen Sie Angebote mit bezahlten Preisen, verhandeln mit Zahlen und rechnen bei Wohnungen zum Vermieten die Rendite nach.',
    intro:
      'In Anzeigen stehen Wunschpreise. Ob ein Preis passt, zeigt erst der Vergleich mit dem, was Käufer in der Gegend wirklich bezahlt haben. Hier lesen Sie, wo Sie diese Zahlen finden, wie Sie damit verhandeln und wann sich eine Wohnung zum Vermieten rechnet.',
    tools: [
      { href: '/hauspreise-landkreise', label: 'Hauspreise nach Landkreis' },
      { href: '/immobilienpreise-nrw', label: 'Immobilienpreise in NRW' },
      { href: '/bodenrichtwerte', label: 'Bodenrichtwerte' },
      { href: '/mietrendite-rechner', label: 'Mietrendite-Rechner' },
    ],
  },
  {
    slug: 'kosten',
    tag: 'Kosten',
    name: 'Kosten & Steuern',
    titel: 'Kosten beim Hauskauf: Ratgeber für Käufer',
    beschreibung:
      'Was der Hauskauf zusätzlich kostet: Grunderwerbsteuer, Notar, Grundbuch und Makler. Dazu laufende Kosten wie Hausgeld, Grundsteuer und Versicherung.',
    intro:
      'Zum Kaufpreis kommen je nach Bundesland 5,5 bis 8,5 % Nebenkosten, mit Makler rund 9 bis 12 %. Hier lesen Sie, woraus sie bestehen, wo Sie sparen können und was ein Haus oder eine Wohnung danach jeden Monat kostet.',
    tools: [
      { href: '/grunderwerbsteuer-rechner', label: 'Kaufnebenkosten-Rechner' },
      { href: '/notarkosten-rechner', label: 'Notarkosten-Rechner' },
      { href: '/instandhaltungsruecklage-rechner', label: 'Instandhaltungsrücklage-Rechner' },
    ],
  },
  {
    slug: 'finanzierung',
    tag: 'Finanzierung',
    name: 'Finanzierung',
    titel: 'Baufinanzierung: Ratgeber für Käufer',
    beschreibung:
      'Ratgeber zur Baufinanzierung: Budget, Eigenkapital, Zinsbindung, Tilgung, KfW-Förderung, Schufa und Anschlussfinanzierung. Mit kostenlosen Rechnern.',
    intro:
      'Wie viel Haus können Sie sich leisten, wie viel Eigenkapital brauchen Sie und wie lange sollten Sie den Zins festschreiben? Diese Ratgeber rechnen es an Beispielen vor. Am besten beginnen Sie mit Ihrem Budget.',
    tools: [
      { href: '/budgetrechner', label: 'Budgetrechner' },
      { href: '/tilgungsrechner', label: 'Tilgungsrechner' },
      { href: '/mieten-oder-kaufen-rechner', label: 'Mieten-oder-Kaufen-Rechner' },
      { href: '/grunderwerbsteuer-rechner', label: 'Kaufnebenkosten-Rechner' },
    ],
  },
  {
    slug: 'recht',
    tag: 'Recht',
    name: 'Recht & Vertrag',
    titel: 'Recht beim Hauskauf: Ratgeber für Käufer',
    beschreibung:
      'Vom Grundbuch bis zur Übergabe: Kaufvertrag, Notartermin, Fristen, Teilungserklärung, Vorkaufsrecht und Wohnrecht verständlich erklärt, mit Paragrafen.',
    intro:
      'Ein Kaufvertrag über ein Haus oder eine Wohnung gilt erst, wenn er beim Notar beurkundet ist. Danach kommen Sie kaum noch heraus. Hier lesen Sie, was Sie vorher im Grundbuch, im Vertrag und in der Teilungserklärung prüfen sollten. Eine Rechtsberatung ersetzen die Texte nicht.',
    tools: [{ href: '/notarkosten-rechner', label: 'Notarkosten-Rechner' }],
  },
  {
    slug: 'checklisten',
    tag: 'Checkliste',
    name: 'Checklisten',
    titel: 'Hauskauf-Checklisten: Schritt für Schritt',
    beschreibung:
      'Checklisten für den Hauskauf zum Abhaken: Unterlagen, Besichtigung, Eigentumswohnung, Fristen und Übergabe. Drei davon als PDF zum Ausdrucken.',
    intro:
      'Beim Hauskauf hilft eine feste Reihenfolge: erst das Angebot, dann die Unterlagen und die Besichtigung, zuletzt der Vertrag. Hier finden Sie die Listen dazu, von der ersten Anzeige bis zur Schlüsselübergabe.',
    tools: [
      { href: '/checklisten/checkliste-unterlagen-hauskauf.pdf', label: 'Unterlagen (PDF)' },
      { href: '/checklisten/checkliste-hausbesichtigung.pdf', label: 'Hausbesichtigung (PDF)' },
      { href: '/checklisten/checkliste-eigentumswohnung.pdf', label: 'Eigentumswohnung (PDF)' },
    ],
  },
]

export function kategorieForSlug(slug: string): Kategorie | undefined {
  return KATEGORIEN.find((k) => k.slug === slug)
}

/** Hauptthema eines Artikels: das zuerst genannte */
export function kategorieForTags(tags: string[]): Kategorie | undefined {
  return KATEGORIEN.find((k) => k.tag === tags[0])
}
