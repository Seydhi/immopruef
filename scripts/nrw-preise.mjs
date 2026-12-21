#!/usr/bin/env node
// Bereitet die amtlichen Grundstücksmarktdaten NRW für die Seite /immobilienpreise-nrw auf.
// Einmal im Jahr ausführen, sobald der neue Jahrgang da ist (zuletzt September bis November):
//
//   https://www.opengeodata.nrw.de/produkte/infrastruktur_bauen_wohnen/boris/GMD/GMDNRW_CSV.zip
//   https://www.opengeodata.nrw.de/produkte/geobasis/vkg/dvg/dvg2/dvg2_EPSG25832_Shape.zip
//   beide in einen Ordner entpacken, dann: node scripts/nrw-preise.mjs <Ordner>
//
// Lizenz: Datenlizenz Deutschland, Zero, Version 2.0 (Nutzung ohne Bedingungen).
// Schreibt src/lib/nrw-preise.json, src/lib/nrw-karte.json und public/daten/immobilienpreise-nrw-<Jahr>.csv.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { karte, leseDbf, leseShp } from './karte.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const ORDNER = resolve(process.argv[2] ?? '.')

const lese = (name) => {
  const b = readFileSync(resolve(ORDNER, `${name}.csv`))
  let t = new TextDecoder('utf-8').decode(b)
  if (t.includes('\ufffd')) t = new TextDecoder('windows-1252').decode(b)
  const [kopf, ...zeilen] = t.replace(/^\ufeff/, '').split(/\r?\n/).filter(Boolean).map((l) => l.split(';').map((c) => c.replace(/^"|"$/g, '').trim()))
  return zeilen.map((r) => Object.fromEntries(kopf.map((h, i) => [h.toLowerCase(), r[i]])))
}
// '-' keine Angabe, '*' weniger als 3 Verkäufe, '.' kein Markt
const zahl = (v) => (/^\d+([.,]\d+)?$/.test(v ?? '') ? Number(v.replace(',', '.')) : null)

const ORTE = lese('schluessel')
const HAUS = new Map(lese('efh').map((r) => [r.ags, r]))
const WOHNUNG = new Map(lese('we').map((r) => [r.ags, r]))
const JAHR = [...HAUS.values()][0].berichtsjahr

// Objektarten und Spaltenanfänge der amtlichen Tabellen
const ARTEN = { f: 'efh', k: 'efh350', d: 'rehdhh', r: 'rmh', w: 'we' }
const KLASSEN = ['20xx', '2009', '1994', '1974', '1949', '1919'] // 2010–2018, 1995–2009, 1975–1994, 1950–1974, 1920–1949, bis 1919
const fehler = []
const roh = (ags, art, klasse) => {
  const r = (art === 'w' ? WOHNUNG : HAUS).get(ags)
  const sp = (feld) => zahl(r?.[art === 'w' ? `we_${feld}${klasse === 'neu' ? '' : '_w'}_${klasse}` : `${ARTEN[art]}_${feld}_${klasse}`])
  return { r, n: sp('a'), qm: sp('euqm'), wf: sp('wf'), gp: sp('gp') }
}
// Manche Ausschüsse tragen den Preis je m² unbrauchbar ein: auf volle 1.000 € gerundet (Rhein-Erft-Kreis)
// oder ohne den Boden (Paderborn). Dort rechnen wir Kaufpreis ÷ Wohnfläche.
const NEU_RECHNEN = new Set()
for (const g of new Set(ORTE.map((o) => o.gaa_name))) {
  const z = ORTE.filter((o) => o.gaa_name === g).flatMap((o) => ['f', 'd', 'r'].flatMap((art) => ['z', ...KLASSEN].map((k) => roh(o.ags, art, k)))).filter((x) => x.qm && x.gp && x.wf)
  const quot = z.map((x) => x.gp / x.wf / x.qm).sort((a, b) => a - b)[z.length >> 1]
  if (z.length >= 8 && (z.every((x) => x.qm % 500 === 0) || quot > 1.25)) { NEU_RECHNEN.add(g); fehler.push(`${g}: Preis je m² aus Kaufpreis und Wohnfläche berechnet`) }
}
const GAA = new Map(ORTE.map((o) => [o.ags, o.gaa_name]))
// Düsseldorf ordnet Wohnungen anderen Baujahren zu (fast alle Nachkriegsbauten stehen in 1975 bis 1994): nur der Gesamtwert zählt
const OHNE_BAUJAHR = new Set(['05111000w'])

const zelle = (ags, art, klasse) => {
  const { r, n, wf, gp, ...x } = roh(ags, art, klasse)
  let qm = x.qm
  if (!n || n < 3) return null
  // Dortmund, Wohnungen: Bei der Anzahl steht ein Preis (2024: 2830 Verkäufe zu 2830 €/m²)
  if (n > 2000) { fehler.push(`${r.name} ${art} ${klasse}: ${n} Verkäufe zu ${qm} €/m² → gestrichen`); return null }
  if (art !== 'w' && NEU_RECHNEN.has(GAA.get(ags))) qm = gp && wf ? Math.round(gp / wf) : null
  if (!qm || qm < 200 || qm > 15000) return null
  // Tippfehler bei Fläche oder Gesamtpreis: Preis je m² behalten, die beiden anderen Angaben weglassen
  const passt = art === 'w' ? wf >= 20 && wf <= 200 : wf && gp && Math.abs(Math.log(gp / wf / qm)) < 0.45
  if (art !== 'w' && wf && gp && !passt) fehler.push(`${r.name} ${art} ${klasse}: ${qm} €/m², aber ${gp} € ÷ ${wf} m²`)
  return { n, qm, wf: passt ? wf : null, gp: passt && gp ? gp : null }
}

/** Nach Verkäufen gewichtetes Mittel mehrerer Zellen */
const mittel = (zellen) => {
  const z = zellen.filter(Boolean)
  if (!z.length) return null
  const summe = (feld) => { const m = z.filter((x) => x[feld]); const n = m.reduce((s, x) => s + x.n, 0); return n ? m.reduce((s, x) => s + x.n * x[feld], 0) / n : null }
  return { n: z.reduce((s, x) => s + x.n, 0), qm: summe('qm'), wf: summe('wf'), gp: summe('gp') }
}
/** Werte eines Gebiets je Objektart: insgesamt, je Baujahr, Neubau */
const werte = (ags) => Object.fromEntries(Object.keys(ARTEN).flatMap((art) => {
  const klassen = KLASSEN.map((k) => zelle(ags, art, k))
  const m = mittel(klassen), z = zelle(ags, art, 'z')
  // „zusammengefasst“ gilt, außer es widerspricht den Baujahren (Mülheim hat dort Summen statt Mittelwerte stehen)
  const gesamt = z && (!m || Math.abs(z.qm / m.qm - 1) < 0.35) ? z : m
  if (z && gesamt !== z) fehler.push(`${ORTE.find((o) => o.ags === ags).name} ${art}: zusammengefasst ${z.qm}, aus den Baujahren ${Math.round(m.qm)}`)
  const neu = zelle(ags, art, 'neu')
  return gesamt || neu ? [[art, { gesamt, klassen: OHNE_BAUJAHR.has(ags + art) ? KLASSEN.map(() => null) : klassen, neu }]] : []
}))
const vereint = (liste) => Object.fromEntries(Object.keys(ARTEN).flatMap((art) => {
  const l = liste.map((w) => w[art]).filter(Boolean)
  if (!l.length) return []
  return [[art, { gesamt: mittel(l.map((x) => x.gesamt)), klassen: KLASSEN.map((_, i) => mittel(l.map((x) => x.klassen[i]))), neu: mittel(l.map((x) => x.neu)) }]]
}))

// Kreiszeilen (…000) gelten nur für das Gebiet des Kreis-Gutachterausschusses. Städte mit eigenem
// Ausschuss kommen für den ganzen Kreis dazu.
const kurz = (n) => n.replace(/^(.*), (Kreis|Städteregion)$/, '$2 $1')
const obere = ORTE.filter((o) => o.ags.endsWith('000'))
const kinder = (o) => ORTE.filter((x) => x.ags !== o.ags && x.ags.startsWith(o.ags.slice(0, 5)))
const ROH = new Map(ORTE.map((o) => [o.ags, werte(o.ags)]))
const kreise = [], orte = []
for (const o of obere.sort((a, b) => kurz(a.name).localeCompare(kurz(b.name), 'de'))) {
  const k = kinder(o)
  if (!k.length) { kreise.push({ ags: o.ags, name: o.name, stadt: true, w: ROH.get(o.ags) }); orte.push({ ags: o.ags, name: o.name, kreis: kreise.length - 1, w: ROH.get(o.ags) }); continue }
  const eigene = k.filter((x) => x.gaa_name !== o.gaa_name)
  kreise.push({ ags: o.ags, name: kurz(o.name), w: vereint([ROH.get(o.ags), ...eigene.map((x) => ROH.get(x.ags))]), umland: ROH.get(o.ags), eigene: eigene.map((x) => x.name) })
  for (const x of k.sort((a, b) => a.name.localeCompare(b.name, 'de'))) {
    orte.push({ ags: x.ags, name: x.name, kreis: kreise.length - 1, w: ROH.get(x.ags), eigen: eigene.includes(x) })
  }
}
const land = vereint(kreise.map((k) => k.w))

// ─── Kompakt speichern: gesamt [Verkäufe, €/m², m², Tausend €], je Baujahr und neu [Verkäufe, €/m²], ohne Wert 0 ───
const kurzform = (z) => (z ? [z.n, Math.round(z.qm)] : 0)
const pack = (w) => Object.fromEntries(Object.entries(w).filter(([art]) => art !== 'k').map(([art, { gesamt: g, klassen, neu }]) => [art, [
  g ? [...kurzform(g), Math.round(g.wf ?? 0), Math.round((g.gp ?? 0) / 1000)] : 0,
  klassen.some(Boolean) ? klassen.map(kurzform) : 0,
  kurzform(neu),
]]))
const daten = {
  jahr: Number(JAHR),
  land: pack(land),
  kreise: kreise.map((k) => ({ n: k.name, ...(k.stadt ? { s: 1 } : { u: pack(k.umland), e: k.eigene }), w: pack(k.w) })),
  orte: orte.map((o) => ({ i: o.ags, n: o.name, k: o.kreis, ...(o.eigen && { e: 1 }), w: pack(o.w) })),
}
writeFileSync(resolve(ROOT, 'src/lib/nrw-preise.json'), JSON.stringify(daten) + '\n')

// ─── Karte ───
const formen = leseShp(resolve(ORDNER, 'dvg2gem_nw.shp')), felder = leseDbf(resolve(ORDNER, 'dvg2gem_nw.dbf'))
const k = karte(formen.map((ringe, i) => ({ id: felder[i].KN, gruppe: felder[i].KN.slice(0, 5), ringe })), { breite: 1000, toleranz: 330 })
const fehlt = orte.filter((o) => !k.flaechen[o.ags]).map((o) => o.name)
if (fehlt.length || Object.keys(k.flaechen).length !== orte.length) throw new Error(`Karte und Tabelle passen nicht zusammen: ${fehlt}`)
writeFileSync(resolve(ROOT, 'src/lib/nrw-karte.json'), JSON.stringify({ b: k.breite, h: k.hoehe, grenzen: k.grenzen, flaechen: orte.map((o) => k.flaechen[o.ags]), mitte: orte.map((o) => k.mitte[o.ags]) }) + '\n')

// ─── Bereinigte Tabelle zum Herunterladen ───
const NAMEN = { f: 'Freistehendes Ein-/Zweifamilienhaus (Grundstück 350 bis 800 m²)', k: 'Freistehendes Ein-/Zweifamilienhaus (Grundstück unter 350 m²)', d: 'Doppelhaushälfte oder Reihenendhaus', r: 'Reihenmittelhaus', w: 'Eigentumswohnung (Weiterverkauf)' }
const BAUJAHRE = ['2010 bis 2018', '1995 bis 2009', '1975 bis 1994', '1950 bis 1974', '1920 bis 1949', 'bis 1919']
const zeilen = [['Schlüssel', 'Ort', 'Kreis', 'Objektart', 'Baujahr', 'Verkäufe', 'Euro je m² Wohnfläche', 'Wohnfläche m²', 'Kaufpreis Euro']]
for (const o of orte) for (const [art, x] of Object.entries(o.w)) for (const [bj, z] of [['alle', x.gesamt], ...BAUJAHRE.map((b, i) => [b, x.klassen[i]]), ['Neubau', x.neu]]) {
  if (z) zeilen.push([o.ags, o.name, kreise[o.kreis].name, NAMEN[art], bj, z.n, Math.round(z.qm), z.wf ? Math.round(z.wf) : '', z.gp ? Math.round(z.gp) : ''])
}
mkdirSync(resolve(ROOT, 'public/daten'), { recursive: true })
writeFileSync(resolve(ROOT, `public/daten/immobilienpreise-nrw-${JAHR}.csv`), '\ufeff' + zeilen.map((r) => r.join(';')).join('\r\n') + '\r\n')

console.log(`Berichtsjahr ${JAHR}: ${orte.length} Orte, ${kreise.length} Kreise und kreisfreie Städte, ${zeilen.length - 1} Zeilen in der Tabelle`)
console.log(`Bereinigt (${fehler.length}):\n  ${[...new Set(fehler)].join('\n  ')}`)
for (const [art, x] of Object.entries(land)) console.log(`NRW ${NAMEN[art]}: ${Math.round(x.gesamt.qm)} €/m² aus ${x.gesamt.n} Verkäufen, neu ${x.neu ? Math.round(x.neu.qm) + ' (' + x.neu.n + ')' : '-'}`)
