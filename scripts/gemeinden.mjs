// Ort und Postleitzahl → Gebiet in den Kaufpreisdaten. Aufgerufen von landkreise.mjs.
// Quelle: Wikidata (gemeinfrei, CC0), alle Gemeinden mit amtlichem Schlüssel, Name, Postleitzahlen und Koordinaten.
// Doppelt geprüft: Die ersten fünf Ziffern des Schlüssels nennen den Kreis, und der Punkt muss in dessen Umriss liegen.
// Bei größeren Orten fehlen dort oft Nummern (Leipzig, Dresden), oder es steht ein Bereich samt Postfächern und
// Nachbarorten (Chemnitz). Ab 20.000 Einwohnern zählt deshalb die Angabe im Infokasten der deutschen Wikipedia mit.
// Ab 100.000 Einwohnern kommen die Stadtteile dazu, die so heißen wie anderswo eine Gemeinde (Eppendorf, Harburg, Höchst).
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { namensform, zerlegt } from '../src/lib/orte.ts'
import { plzLaender } from '../src/lib/plz.ts'

const NRW = '05'
/** Kreisfrei seit 2026, in den Preisdaten noch Teil des Main-Kinzig-Kreises */
const FRUEHER = { '06415': '06435' }
/** Der Marktbericht zeichnet Walkenried im Altkreis Göttingen ein, bis 2016 lag es aber im Kreis Osterode am Harz */
const ANDERS = { '03159036': 'Landkreis Göttingen, Altkreis Osterode am Harz' }
const KENNUNG = { 'User-Agent': 'municipality-lookup/1.0' }
const BEREICH = /(\d{5})(?: ?(?:[–-]|&ndash;|bis) ?(\d{5}))?/

async function frage(muster, versuche = 3) {
  const r = await fetch('https://query.wikidata.org/sparql', {
    method: 'POST',
    headers: { ...KENNUNG, Accept: 'application/sparql-results+json', 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'query=' + encodeURIComponent(`SELECT ?g ?w WHERE { ${muster} }`),
  })
  // Unter Last bricht der Dienst mitten in der Antwort ab
  const antwort = r.ok && await r.json().catch(() => null)
  if (antwort) return antwort.results.bindings.map((b) => [b.g.value.split('/').pop(), b.w.value])
  if (versuche < 2) throw new Error(`Wikidata antwortet nicht vollständig (${r.status}): ${muster.slice(0, 80)}`)
  await new Promise((f) => setTimeout(f, 5000))
  return frage(muster, versuche - 1)
}
const werte = (ids) => `VALUES ?g { ${ids.map((g) => 'wd:' + g).join(' ')} }`

async function ausWikidata() {
  const aus = {}
  for (const [g, w] of await frage('?g wdt:P439 ?w')) (aus[g] ??= { schluessel: [], plz: [] }).schluessel.push(w)
  for (const [g] of await frage('?g wdt:P439 ?s ; wdt:P576 ?w')) delete aus[g] // aufgelöst
  for (const [g, w] of await frage('?g wdt:P439 ?s ; wdt:P281 ?w')) aus[g]?.plz.push(w)
  for (const [g, w] of await frage('?g wdt:P439 ?s ; wdt:P625 ?w')) if (aus[g]) aus[g].punkt = w.match(/[-\d.]+/g).map(Number)
  for (const [g, w] of await frage('?g wdt:P439 ?s ; wdt:P1082 ?w')) if (aus[g]) aus[g].einwohner = Math.max(aus[g].einwohner ?? 0, Number(w))
  for (const [g, w] of await frage('?g wdt:P439 ?s ; rdfs:label ?w . FILTER(LANG(?w) = "de")')) if (aus[g]) aus[g].name = w
  // Manche Namen stehen nur noch einmal für alle Sprachen da
  const ohne = Object.keys(aus).filter((g) => !aus[g].name)
  if (ohne.length) for (const [g, w] of await frage(`${werte(ohne)} ?g rdfs:label ?w . FILTER(LANG(?w) = "mul")`)) aus[g].name = w
  return aus
}

/** Postleitzahlen aus dem Infokasten: { Artikel: ['04103–04357'] }. Höchstens 25 Artikel alle 8 Sekunden, sonst bremst die Wikipedia. */
async function ausWikipedia(artikel, datei) {
  const aus = existsSync(datei) ? JSON.parse(readFileSync(datei, 'utf8')) : {}
  for (let offen; (offen = artikel.filter((t) => !(t in aus)).slice(0, 25)).length;) {
    const r = await fetch('https://de.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&rvsection=0&format=json&formatversion=2&maxlag=5&titles=' + encodeURIComponent(offen.join('|')), { headers: KENNUNG })
    const antwort = r.ok ? await r.json() : {}
    if (!antwort.query) throw new Error(`Wikipedia bremst (${r.status}), bitte in ${r.headers.get('retry-after') ?? 60} Sekunden noch einmal starten. Fertig: ${Object.keys(aus).length} von ${artikel.length}`)
    for (const t of offen) aus[t] = []
    for (const seite of antwort.query.pages) {
      const angabe = seite.revisions?.[0].slots.main.content.match(/\|\s*(?:PLZ|Postleitzahl(?:en)?)\s*=\s*([^\n]*)/)?.[1]
      aus[seite.title] = angabe?.replace(/<ref[\s\S]*?(?:<\/ref>|\/>)|<!--[\s\S]*?-->/g, '').match(new RegExp(BEREICH, 'g')) ?? []
    }
    writeFileSync(datei, JSON.stringify(aus))
    await new Promise((f) => setTimeout(f, 8000))
  }
  return aus
}

/** Klassen heißen bei Wikidata „Ortsteil“, „Siedlungsteil“ oder je Stadt eigen: „Stadtteil von Hamburg“ */
const TEIL = '^(Berliner )?(Stadtteil|Ortsteil|Stadtbezirk|Bezirk|Ortsbezirk|Siedlungsteil|Wohnviertel|Stadtviertel)( |$)'
/** Stadtteile mit ihrer Klasse: { Stadt: ['Hamburg-Eppendorf|Stadtteil von Hamburg', …] }. Eine Abfrage je Stadt, alle zusammen dauern dem Dienst zu lange. */
async function ausStadtteilen(staedte, datei) {
  const aus = existsSync(datei) ? JSON.parse(readFileSync(datei, 'utf8')) : {}
  for (const g of staedte.filter((g) => !aus[g])) {
    const namen = await frage(`?g wdt:P131/wdt:P131? wd:${g} ; wdt:P31/rdfs:label ?a ; rdfs:label ?n . FILTER(LANG(?n) = "de" && LANG(?a) = "de" && REGEX(?a, "${TEIL}")) BIND(CONCAT(?n, "|", ?a) AS ?w)`)
    aus[g] = [...new Set(namen.map(([, w]) => w))].sort()
    writeFileSync(datei, JSON.stringify(aus))
    await new Promise((f) => setTimeout(f, 2000))
  }
  return aus
}

/** Rohdaten je Gemeinde: { schluessel, name, plz, punkt, heute, stadtteile }. Was im Ordner schon liegt, wird nicht noch einmal abgefragt. */
export async function holeGemeinden(ordner) {
  const merke = async (name, hole) => {
    const datei = resolve(ordner, name)
    if (!existsSync(datei)) writeFileSync(datei, JSON.stringify(await hole()))
    return JSON.parse(readFileSync(datei, 'utf8'))
  }
  const alle = await merke('gemeinden-wikidata.json', ausWikidata)
  // Eingemeindete Orte: { Ort: heutige Gemeinde }
  for (const [g, w] of await merke('gemeinden-heute.json', () => frage('?g wdt:P439 ?s ; wdt:P131 ?w . ?w wdt:P439 ?t . FILTER(STRLEN(?t) = 8)'))) {
    const heute = w.split('/').pop()
    if (alle[g] && alle[heute] && heute !== g) alle[g].heute = heute
  }
  const gross = Object.keys(alle).filter((g) => alle[g].einwohner >= 20000)
  const artikel = await merke('gemeinden-artikel.json', () => frage(`${werte(gross)} ?a schema:about ?g ; schema:isPartOf <https://de.wikipedia.org/> ; schema:name ?w`))
  const wikipedia = await ausWikipedia(artikel.map(([, t]) => t), resolve(ordner, 'gemeinden-wikipedia.json'))
  for (const [g, t] of artikel) if (wikipedia[t].length) alle[g].plz = [...wikipedia[t], ...alle[g].plz.filter((p) => /^\d{5}$/.test(p))]
  const teile = await ausStadtteilen(Object.keys(alle).filter((g) => alle[g].einwohner >= 100_000 && !alle[g].heute), resolve(ordner, 'gemeinden-stadtteile.json'))
  for (const [g, namen] of Object.entries(teile)) alle[g].stadtteile = namen
  return alle
}

/** Länge und Breite → ETRS89/UTM 32N in Metern (Krüger-Reihe), wie in den Umrissen */
function utm([laenge, breite]) {
  const f = 1 / 298.257222101, n = f / (2 - f), radius = (0.9996 * 6378137 * (1 + n ** 2 / 4 + n ** 4 / 64)) / (1 + n), rad = Math.PI / 180
  const e = (2 * Math.sqrt(n)) / (1 + n), sin = Math.sin(breite * rad), l = (laenge - 9) * rad
  const t = Math.sinh(Math.atanh(sin) - e * Math.atanh(e * sin))
  const xi = Math.atan2(t, Math.cos(l)), eta = Math.atanh(Math.sin(l) / Math.hypot(1, t))
  let x = eta, y = xi
  const reihe = [n / 2 - (2 * n ** 2) / 3 + (5 * n ** 3) / 16, (13 * n ** 2) / 48 - (3 * n ** 3) / 5, (61 * n ** 3) / 240]
  reihe.forEach((a, i) => {
    const k = 2 * (i + 1)
    x += a * Math.cos(k * xi) * Math.sinh(k * eta)
    y += a * Math.sin(k * xi) * Math.cosh(k * eta)
  })
  return [500000 + radius * x, radius * y]
}

const kante = (ringe, tue) => { for (const r of ringe) for (let i = 0, j = r.length - 1; i < r.length; j = i++) tue(r[i], r[j]) }
function liegtIn([x, y], ringe) {
  let drin = false
  kante(ringe, ([a, b], [c, d]) => { if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a) drin = !drin })
  return drin
}
function abstand([x, y], ringe) {
  let kurz = Infinity
  kante(ringe, ([a, b]) => { kurz = Math.min(kurz, Math.hypot(a - x, b - y)) })
  return kurz
}
const rahmen = (ringe) => {
  const b = [Infinity, Infinity, -Infinity, -Infinity]
  kante(ringe, ([x, y]) => { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y) })
  return b
}

/** „Eppendorf, Sachsen“ → „Eppendorf (Sachsen)“, „Kolkwitz/Gołkojce“ → „Kolkwitz“ */
const lesbar = (name) => name.replace(/, (.+)$/, ' ($1)').replace(/\/(?=.*[^\u0000-\u00ff]).*$/, '')

const stamm = (name) => namensform(zerlegt(name)[0])
/** „Hamburg-Eppendorf“, „Moosach (München)“, „Bezirk Harburg“ und „Vaihingen-Mitte“ → „Eppendorf“, „Moosach“, „Harburg“, „Vaihingen“ */
const kurzname = (name, stadt) => name.replace(/ ?\(.*\)$|, .*$/, '').replace(/^(?:Stadtbezirk|Ortsbezirk|Bezirk|Stadtteil|Ortsteil) /, '')
  .replace(new RegExp(`^${stadt.split(' ')[0]}-(?=[A-ZÄÖÜ])`), '').replace(/-(?:Nord|Süd|Ost|West|Mitte|Zentrum|Dorf|Stadt)$/, '')

/**
 * teile: [{ name, stadt: Name der Stadt oder undefined, land, ringe }]
 * → gemeinden: { Name des Gebiets oder in NRW der Gemeindeschlüssel: „38518Gifhorn|6Sassenburg|…“ }
 *   Vor jedem Namen steht der Abstand zur vorigen Postleitzahl, „10115-4084Berlin“ ist ein Bereich.
 * → stadtteile: { Name des Gebiets: „Eppendorf,Harburg,…“ }, nur Namen, die es woanders als Gemeinde gibt
 */
export function gemeindeliste(roh, teile) {
  const orte = Object.entries(roh).filter(([, o]) => o.name && o.punkt && o.plz.length)
    .map(([id, o]) => ({ ...o, id, name: lesbar(o.name), kreise: o.schluessel.map((s) => FRUEHER[s.slice(0, 5)] ?? s.slice(0, 5)), ags: o.schluessel.find((s) => s.startsWith(NRW)), xy: utm(o.punkt) }))
  for (const t of teile) t.rahmen = rahmen(t.ringe)
  for (const o of orte) o.teil = teile.find((t) => o.xy[0] >= t.rahmen[0] && o.xy[1] >= t.rahmen[1] && o.xy[0] <= t.rahmen[2] && o.xy[1] <= t.rahmen[3] && liegtIn(o.xy, t.ringe))

  // Schlüssel des Kreises, zu dem ein Teilgebiet gehört: bei Städten der eigene, sonst der häufigste
  for (const t of teile) {
    const hier = orte.filter((o) => o.teil === t), selbst = hier.filter((o) => o.name.split(' ')[0] === t.stadt?.split(' ')[0]), zahl = new Map()
    for (const k of (selbst.length ? selbst : hier).flatMap((o) => o.kreise)) zahl.set(k, (zahl.get(k) ?? 0) + 1)
    t.kreis = [...zahl].sort((a, b) => b[1] - a[1])[0]?.[0]
    if (!t.kreis) throw new Error('Keine Gemeinde in ' + t.name)
  }

  const unlesbar = orte.filter((o) => /[,|\d]/.test(o.name)).map((o) => o.name)
  if (unlesbar.length) throw new Error('Trennzeichen im Namen: ' + unlesbar)

  const aus = new Map(), bericht = { direkt: 0, grenze: [], eingemeindet: [], fremd: [], plz: [] }
  const nachId = new Map(orte.map((o) => [o.id, o]))
  /** Hat eine Stadt eigene Preise, gelten sie nur für die Stadt selbst, nicht für den Nachbarort hinter der Grenze */
  const erlaubt = (o, t) => o.kreise.includes(t.kreis) && (!t.stadt || o.name.split(' ')[0] === t.stadt.split(' ')[0])
  function gebiet(o) {
    const anders = teile.find((t) => o.schluessel.some((s) => ANDERS[s] === t.name))
    if (anders) return anders
    if (o.teil && erlaubt(o, o.teil)) return o.teil
    // Punkt knapp hinter der Kreisgrenze: Der Schlüssel zählt, bei geteilten Kreisen das nächste Teilgebiet
    const [naechstes] = teile.filter((t) => erlaubt(o, t)).map((t) => ({ t, weit: abstand(o.xy, t.ringe) })).sort((a, b) => a.weit - b.weit)
    return naechstes && naechstes.weit <= 5000 ? naechstes.t : undefined
  }
  for (const o of orte) {
    let heute = o
    while (nachId.has(heute.heute)) heute = nachId.get(heute.heute)
    const teil = gebiet(heute)
    if (!teil) { bericht.fremd.push(o.name); continue }
    if (heute !== o) { if (teil !== o.teil || !erlaubt(o, teil)) bericht.eingemeindet.push(`${o.name} (${heute.name})`) }
    else if (teil !== o.teil) bericht.grenze.push(o.name)
    else bericht.direkt++
    o.teil = teil
    const ziel = o.ags ?? o.teil.name
    if (!aus.has(ziel)) aus.set(ziel, new Map())
    for (const p of o.plz) {
      const [ganz, von, bis = von] = p.match(BEREICH) ?? []
      // Alte vierstellige Nummern und Tippfehler
      if (ganz !== p || !plzLaender(von).includes(o.teil.land)) { bericht.plz.push(`${p} ${o.name}`); continue }
      const k = `${von}-${bis}`
      // Nummern, die schon in einem Bereich desselben Ortes liegen, braucht es nicht noch einmal
      if (von === bis && o.plz.some((q) => q !== p && BEREICH.exec(q)?.[1] <= von && BEREICH.exec(q)?.[2] >= von)) continue
      aus.get(ziel).set(k, [...(aus.get(ziel).get(k) ?? []), o.name])
    }
  }
  const leer = [...aus].filter(([, liste]) => !liste.size).map(([ziel]) => ziel)
  if (leer.length) throw new Error('Keine gültige Postleitzahl: ' + leer)
  console.log(`${orte.length} Orte, davon ${orte.filter((o) => nachId.has(o.heute)).length} eingemeindet; Gemeinden im Umriss ihres Gebiets: ${bericht.direkt}`)
  for (const [titel, liste] of [['Knapp neben dem Umriss', bericht.grenze], ['Mit der Eingemeindung in ein anderes Gebiet gekommen', bericht.eingemeindet], ['Ohne Gebiet', bericht.fremd]]) console.log(`${titel}: ${liste.join(', ') || 'keine'}`)
  console.log(`${bericht.plz.length} Postleitzahlen ausgelassen: ${bericht.plz.slice(0, 12).join(', ')} …`)
  const zielVon = (o) => o.ags ?? o.teil.name, gleichnamig = new Map(), stadtteile = {}
  for (const o of orte.filter((x) => x.teil)) gleichnamig.set(stamm(o.name), [...(gleichnamig.get(stamm(o.name)) ?? []), o])
  /** Neben einer größeren Gemeinde zählt nur ein amtlicher Stadtteil. „Haus in Olpe“ meint nicht den Weiler in Wuppertal. */
  const zaehlt = (n, klasse, stadt) => {
    const orteMitNamen = gleichnamig.get(stamm(n)) ?? []
    return orteMitNamen.length > 0 && !n.includes('/') && !orteMitNamen.some((o) => zielVon(o) === zielVon(stadt))
      && (/ (?:von|in) |^Stadtbezirk|^Ortsbezirk/.test(klasse) || !orteMitNamen.some((o) => o.einwohner >= 10_000))
  }
  for (const o of orte.filter((x) => x.stadtteile).sort((a, b) => a.name.localeCompare(b.name, 'de'))) {
    const namen = o.stadtteile.map((x) => x.split('|')).map(([n, klasse]) => [kurzname(n, o.name), klasse]).filter(([n, klasse]) => zaehlt(n, klasse, o)).map(([n]) => n)
    // „Nieder-Eschbach“ und „Nieder Eschbach“ sind derselbe Stadtteil
    if (namen.length) stadtteile[zielVon(o)] = [...new Map(namen.sort().map((n) => [namensform(n), n])).values()].join()
  }
  console.log('Stadtteile, die wie eine Gemeinde heißen:', Object.values(stadtteile).join().split(',').length)
  const gemeinden = Object.fromEntries([...aus].sort((a, b) => a[0].localeCompare(b[0], 'de')).map(([ziel, liste]) => {
    let letzte = 0
    return [ziel, [...liste].sort().map(([k, namen]) => {
      const [von, bis] = k.split('-').map(Number), weiter = von - letzte
      letzte = von
      return `${weiter}${bis > von ? `-${bis - von}` : ''}${ziel.startsWith(NRW) ? '' : [...new Set(namen)].sort().join()}`
    }).join('|')]
  }))
  return { gemeinden, stadtteile }
}
