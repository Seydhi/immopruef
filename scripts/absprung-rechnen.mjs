// Rechnet aus den Tagessummen, wo Besuche enden. Ohne Datenbank und ohne Ausgabe, damit es prüfbar bleibt.
// Eine Zeile: { tag: '2026-12-25', name: 'formular_gesehen', path: '/bestellung', ref: 'google.com', n: 3 }
const BESTELLUNG = '/bestellung'
const CHECK_SEITE = '/kostenloser-expose-check'

/** Schritte bis zur bezahlten Analyse, `ende` = was es heißt, wenn der Besuch hier aufhört */
export const WEG = [
  ['start_geoeffnet', 'Startseite geöffnet', 'Gar nicht bis zum Formular gescrollt'],
  ['formular_gesehen', 'Formular gesehen', 'Formular gesehen, aber nichts angeklickt'],
  ['formular_gestartet', 'Formular angefangen', 'Angefangen, aber kein Inserat eingetragen'],
  ['inserat_eingetragen', 'Inserat eingetragen', 'Inserat eingetragen, aber keine E-Mail-Adresse'],
  ['email_eingetragen', 'E-Mail eingetragen', 'E-Mail eingetragen, aber die Haken fehlen'],
  ['zustimmung_gegeben', 'Beide Haken gesetzt', 'Alles ausgefüllt, aber nicht bestellt'],
  ['bestellung_geklickt', 'Auf „Bestellen“ geklickt', 'Bestellt, aber die Bezahlseite ging nicht auf'],
  ['kasse_geoeffnet', 'Bezahlseite geöffnet', 'Auf der Bezahlseite, aber nicht bezahlt'],
  ['bezahlt', 'Bezahlt', ''],
].map(([name, titel, ende]) => ({ name, titel, ende, passt: (z) => z.name === name && z.path.startsWith(BESTELLUNG) }))

const checkSeite = (z) => z.path === CHECK_SEITE
/** Schritte im kostenlosen Check. Das mitgelieferte Beispiel und unlesbare Texte sind kein Ergebnis. */
export const CHECK = [
  ['seite', 'Kostenlosen Check geöffnet', 'Nur gelesen, nichts eingefügt', checkSeite],
  ['check_gestartet', 'Etwas eingefügt oder eingetragen', 'Angefangen, aber kein Ergebnis bekommen', checkSeite],
  ['check_ergebnis', 'Ergebnis gesehen', 'Ergebnis gesehen, aber nicht weiter zur Analyse', (z) => checkSeite(z) || z.path === `${CHECK_SEITE}/text`],
  ['check_zur_analyse', 'Weiter zur bezahlten Analyse', '', checkSeite],
].map(([name, titel, ende, pfad]) => ({ name, titel, ende, passt: (z) => z.name === name && pfad(z) }))

const summe = (zeilen, passt) => zeilen.reduce((s, z) => (passt(z) ? s + z.n : s), 0)
const nachAnzahl = (a, b) => b.n - a.n

/** Je Schritt: wie viele Besuche kamen an, wie viele gingen nicht weiter */
export function stufen(zeilen, weg) {
  const n = weg.map((s) => summe(zeilen, s.passt))
  // Unter null käme es nur, wenn jemand die Zählung sperrt und trotzdem bezahlt.
  return weg.map((s, i) => ({ ...s, n: n[i], gegangen: i < weg.length - 1 ? Math.max(0, n[i] - n[i + 1]) : 0 }))
}

/** Nummer des Schritts, nach dem die meisten gehen; -1 = noch niemand */
export function groessterVerlust(liste) {
  const max = Math.max(...liste.map((s) => s.gegangen))
  return max > 0 ? liste.findIndex((s) => s.gegangen === max) : -1
}

/** Neuester Tag zuerst. `enden[i]` = so viele Besuche hörten an diesem Tag nach Schritt i auf */
export function proTag(zeilen, weg) {
  return [...new Set(zeilen.filter((z) => weg.some((s) => s.passt(z))).map((z) => z.tag))].sort().reverse().map((tag) => {
    const s = stufen(zeilen.filter((z) => z.tag === tag), weg)
    return { tag, besuche: s[0].n, enden: s.map((x, i) => (i === s.length - 1 ? x.n : x.gegangen)) }
  })
}

const GRUENDE = {
  [BESTELLUNG]: {
    'fremder-link': 'Link von einem anderen Portal oder gar kein Link',
    'ohne-inserat': '„Bestellen“ geklickt, aber kein Inserat angegeben',
    'ohne-email': '„Bestellen“ geklickt, aber keine E-Mail-Adresse',
    'email-falsch': 'E-Mail-Adresse mit Tippfehler',
    'ohne-zustimmung': '„Bestellen“ geklickt, aber die Haken fehlten',
    'datei-abgelehnt': 'Datei abgelehnt: falsches Format, zu groß oder zu viele',
    'hochladen-gescheitert': 'Hochladen hat nicht geklappt',
    'kasse-gescheitert': 'Bezahlseite ließ sich nicht öffnen',
  },
  [CHECK_SEITE]: {
    'nur-link': 'Nur den Link eingefügt statt den Text',
    'angabe-fehlt': 'Preis, Wohnfläche oder Art stand nicht im Text',
    zwischenablage: 'Einfügen per Knopf hat nicht geklappt',
    'lesen-gescheitert': 'Technischer Fehler beim Lesen des Textes',
    'text-nichts': 'Im Text war kein Kaufangebot',
    'text-miete': 'Text war ein Mietangebot',
    'text-liste': 'Text enthielt mehrere Angebote',
    'text-projekt': 'Text beschrieb ein ganzes Bauprojekt',
    'text-verkauft': 'Objekt war schon verkauft oder reserviert',
    'text-grundstueck': 'Text war ein Grundstück ohne Haus',
  },
}

/** Was Besucher aufgehalten hat, das Häufigste zuerst. Unbekannte Gründe erscheinen mit ihrem Kürzel. */
export function gruende(zeilen, weg) {
  const seite = weg === CHECK ? CHECK_SEITE : BESTELLUNG
  const n = new Map()
  for (const z of zeilen) {
    if (!z.path.startsWith(seite)) continue
    const kuerzel = z.path.slice(seite.length + 1)
    const text =
      z.name === 'zahlung_zurueck' ? 'Von der Bezahlseite zum Formular zurückgegangen'
      : z.name === 'hindernis' || (z.name === 'check_ergebnis' && kuerzel.startsWith('text-')) ? (GRUENDE[seite][kuerzel] ?? kuerzel)
      : null
    if (text) n.set(text, (n.get(text) ?? 0) + z.n)
  }
  return [...n].map(([text, anzahl]) => ({ text, n: anzahl })).sort(nachAnzahl)
}

/** Kommt jemand mit einem ImmoScout24-Link seltener bis zur Bezahlseite als mit einer Datei? */
export function nachInserat(zeilen) {
  return ['is24', 'link', 'upload']
    .map((art) => ({
      art,
      eingetragen: summe(zeilen, (z) => z.name === 'inserat_eingetragen' && z.path === `${BESTELLUNG}/${art}`),
      kasse: summe(zeilen, (z) => z.name === 'kasse_geoeffnet' && z.path.startsWith(`${BESTELLUNG}/${art}/`)),
    }))
    .filter((x) => x.eingetragen || x.kasse)
    .sort((a, b) => b.eingetragen - a.eingetragen)
}

/** Gewählte Zahlungsart beim Öffnen der Bezahlseite */
export function nachZahlungsart(zeilen) {
  return ['paypal', 'andere']
    .map((art) => ({ art, n: summe(zeilen, (z) => z.name === 'kasse_geoeffnet' && z.path.endsWith(`/${art}`)) }))
    .filter((x) => x.n)
    .sort(nachAnzahl)
}

/** Von welcher Website die Besuche kamen und wie weit sie dann gingen */
export function nachHerkunft(zeilen) {
  const auswahl = WEG.filter((s) => ['start_geoeffnet', 'formular_gesehen', 'formular_gestartet', 'kasse_geoeffnet'].includes(s.name))
  return [...new Set(zeilen.filter(auswahl[0].passt).map((z) => z.ref))]
    .map((ref) => ({ ref, n: auswahl.map((s) => summe(zeilen, (z) => z.ref === ref && s.passt(z))) }))
    .sort((a, b) => b.n[0] - a.n[0])
}

/** Zeilen der letzten Tage, heute mitgezählt; 0 = alle */
export function seit(zeilen, tage, heute) {
  if (!tage) return zeilen
  const ab = new Date(Date.parse(heute) - (tage - 1) * 86_400_000).toISOString().slice(0, 10)
  return zeilen.filter((z) => z.tag >= ab)
}
