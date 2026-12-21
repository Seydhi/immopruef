// Vermietete Wohnung kaufen: üblicher Preis mit Mieter und Wartezeit bis zum eigenen Einzug.
// Die Tabellen im Artikel kommen aus denselben Werten wie die beiden Rechner.

/**
 * Gutachterausschuss Hamburg: Wert vermietet / Wert frei = 0,6578 + 0,0513 × Rendite in Prozent.
 * Grundlage: 2.815 Verkäufe (Immobilienmarktbericht 2025, Abschnitt 7.6.3), im April 2026 bestätigt.
 */
export function preisMitMieter(preisFrei: number, kaltmiete: number) {
  if (!(preisFrei > 0) || !(kaltmiete > 0)) return null
  const rendite = (kaltmiete * 12 * 100) / preisFrei
  const faktor = Math.min(1, 0.6578 + 0.0513 * rendite)
  return { rendite, abschlag: (1 - faktor) * 100, preis: preisFrei * faktor }
}

/** § 577a Abs. 1 BGB, wenn das Land keine längere Frist festgelegt hat */
export const SPERRFRIST_GESETZ = 3

/** Längere Sperrfristen nach § 577a Abs. 2 BGB. Die Verordnungen sind befristet: einmal im Jahr prüfen. */
export const SPERRFRISTEN: { land: string; jahre: number; wo: string; ganzesLand?: boolean; url: string }[] = [
  { land: 'Bayern', jahre: 10, wo: '284 Städten und Gemeinden', url: 'https://www.gesetze-bayern.de/Content/Document/BayMiSchuV2025-ANL_1' },
  { land: 'Berlin', jahre: 10, wo: 'der ganzen Stadt', ganzesLand: true, url: 'https://www.berlin.de/sen/wohnen/wissen-fuer-mieter/berliner-mietratgeber/umwandlung/' },
  { land: 'Hamburg', jahre: 10, wo: 'der ganzen Stadt', ganzesLand: true, url: 'https://www.anwaltonline.com/mietrecht/nachrichten/1929/hamburg-verlaengert-regelungen-fuer-verbesserten-mieterschutz' },
  { land: 'Nordrhein-Westfalen', jahre: 8, wo: '57 Städten und Gemeinden', url: 'https://recht.nrw.de/lrgv/rechtsverordnung/07112025-mieterschutzverordnung-nrw-mietschvo-nrw/' },
  { land: 'Hessen', jahre: 6, wo: '71 Städten und Gemeinden', url: 'https://wirtschaft.hessen.de/Mieterschutzverordnung-vom-18-November-2020-GVBl-S-802' },
  { land: 'Baden-Württemberg', jahre: 5, wo: '130 Städten und Gemeinden, ab 1. Januar 2027 in 133', url: 'https://mlw.baden-wuerttemberg.de/de/bauen-wohnen/wohnungsbau/mietpreisbremse' },
  { land: 'Niedersachsen', jahre: 5, wo: '57 Städten und Gemeinden', url: 'https://www.mw.niedersachsen.de/download/213898' },
]

/** § 573c Abs. 1 BGB: drei Monate, nach fünf und nach acht Jahren Mietdauer je drei Monate mehr */
export const kuendigungsfrist = (mietjahre: number) => (mietjahre < 5 ? 3 : mietjahre < 8 ? 6 : 9)

/**
 * Monate von der Eintragung im Grundbuch bis zum frühesten Ende des Mietvertrags.
 * Eine Kündigung vor Ablauf der Sperrfrist ist unwirksam (BGH, 09.07.2003, VIII ZR 26/03),
 * deshalb folgt die Kündigungsfrist erst danach.
 */
export const wartezeit = (sperrjahre: number, mietjahre: number) =>
  sperrjahre * 12 + kuendigungsfrist(mietjahre + sperrjahre)

/** 105 → „8 Jahre und 9 Monate“ */
export function dauer(monate: number): string {
  const jahre = Math.floor(monate / 12)
  const rest = monate % 12
  const j = jahre === 1 ? '1 Jahr' : `${jahre} Jahre`
  const m = rest === 1 ? '1 Monat' : `${rest} Monate`
  return jahre === 0 ? m : rest === 0 ? j : `${j} und ${m}`
}
