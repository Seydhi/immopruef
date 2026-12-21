// Macht aus amtlichen Gebietsgrenzen (Polygone in Metern) kleine SVG-Pfade.
// Gemeinsame Grenzen werden nur einmal vereinfacht, deshalb entstehen zwischen Nachbarn keine Lücken.
import { readFileSync } from 'node:fs'

/** Sachdaten einer Shape-Datei (.dbf) */
export function leseDbf(datei) {
  const b = readFileSync(datei), n = b.readUInt32LE(4), kopf = b.readUInt16LE(8), laenge = b.readUInt16LE(10), felder = []
  for (let o = 32; b[o] !== 0x0d; o += 32) felder.push([b.toString('latin1', o, o + 11).replace(/\0.*$/, ''), b[o + 16]])
  const text = new TextDecoder('utf-8')
  return Array.from({ length: n }, (_, i) => {
    let o = kopf + i * laenge + 1
    return Object.fromEntries(felder.map(([name, l]) => { const wert = text.decode(b.subarray(o, o + l)).trim(); o += l; return [name, wert] }))
  })
}

/** Polygone einer Shape-Datei (.shp): je Gebiet eine Liste von Ringen */
export function leseShp(datei) {
  const b = readFileSync(datei), gebiete = []
  for (let o = 100; o < b.length;) {
    const p = o + 8, ringe = []
    if (b.readInt32LE(p) % 10 === 5) {
      const teile = b.readInt32LE(p + 36), punkte = b.readInt32LE(p + 40), v = p + 44 + 4 * teile
      const start = Array.from({ length: teile }, (_, i) => b.readInt32LE(p + 44 + 4 * i))
      start.forEach((a, i) => ringe.push(Array.from({ length: (start[i + 1] ?? punkte) - a }, (_, j) => [b.readDoubleLE(v + 16 * (a + j)), b.readDoubleLE(v + 16 * (a + j) + 8)])))
    }
    gebiete.push(ringe)
    o += 8 + b.readUInt32BE(o + 4) * 2
  }
  return gebiete
}

const abstand = ([x, y], [ax, ay], [bx, by]) => {
  const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy
  const t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0
  return Math.hypot(x - ax - t * dx, y - ay - t * dy)
}
/** Douglas-Peucker: lässt Punkte weg, die weniger als `tol` Meter von der Linie abweichen */
function vereinfache(punkte, tol) {
  const behalten = new Uint8Array(punkte.length), offen = [[0, punkte.length - 1]]
  behalten[0] = behalten[punkte.length - 1] = 1
  while (offen.length) {
    const [a, b] = offen.pop()
    let weit = tol, wo = -1
    for (let i = a + 1; i < b; i++) { const d = abstand(punkte[i], punkte[a], punkte[b]); if (d > weit) { weit = d; wo = i } }
    if (wo > 0) { behalten[wo] = 1; offen.push([a, wo], [wo, b]) }
  }
  return punkte.filter((_, i) => behalten[i])
}
const flaeche = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [u, v] = r[(i + 1) % r.length]; return s + x * v - u * y }, 0)) / 2

/**
 * gebiete: [{ id, gruppe, ringe }] → { breite, hoehe, flaechen: {id: Pfad}, mitte: {id: [x, y]}, grenzen: Pfad der Gruppengrenzen }
 * breite = Breite der Zeichnung in Einheiten, toleranz in Metern
 */
export function karte(gebiete, { breite, toleranz }) {
  const key = ([x, y]) => `${Math.round(x)},${Math.round(y)}`
  const alle = gebiete.flatMap((g) => g.ringe.map((r) => ({ g, r: r.slice(0, -1).filter((p, i, a) => !i || key(p) !== key(a[i - 1])) })))
  const xs = alle.flatMap(({ r }) => r.map((p) => p[0])), ys = alle.flatMap(({ r }) => r.map((p) => p[1]))
  const min = (a) => a.reduce((m, v) => Math.min(m, v), Infinity), max = (a) => a.reduce((m, v) => Math.max(m, v), -Infinity)
  const x0 = min(xs), y1 = max(ys), f = breite / (max(xs) - x0), hoehe = Math.ceil((y1 - min(ys)) * f)
  const pixel = ([x, y]) => [Math.round((x - x0) * f), Math.round((y1 - y) * f)]

  // Knoten = Punkte, an denen sich die Nachbarschaft ändert; dazwischen liegen gemeinsame Linien
  const nachbarn = new Map()
  for (const { r } of alle) r.forEach((p, i) => { const s = nachbarn.get(key(p)) ?? new Set(); s.add(key(r[(i + 1) % r.length])); s.add(key(r[(i - 1 + r.length) % r.length])); nachbarn.set(key(p), s) })
  const linien = new Map()
  const linie = (p, gruppe) => {
    const a = key(p[0]), b = key(p.at(-1)), vor = a < b || (a === b && key(p[1]) <= key(p.at(-2)))
    const q = vor ? p : p.slice().reverse(), id = `${key(q[0])}|${key(q[1])}|${key(q.at(-1))}`
    let l = linien.get(id)
    if (!l) { l = { punkte: vereinfache(q, toleranz).map(pixel), gruppen: new Set() }; linien.set(id, l) }
    l.gruppen.add(gruppe)
    return vor ? l.punkte : l.punkte.slice().reverse()
  }
  const pfad = (p, zu) => {
    const q = p.filter((x, i) => !i || x[0] !== p[i - 1][0] || x[1] !== p[i - 1][1])
    if (zu && q.length > 1 && q[0][0] === q.at(-1)[0] && q[0][1] === q.at(-1)[1]) q.pop()
    if (q.length < (zu ? 3 : 2)) return ''
    return `M${q[0].join(' ')}l${q.slice(1).map((x, i) => `${x[0] - q[i][0]} ${x[1] - q[i][1]}`).join(' ')}`.replace(/ -/g, '-') + (zu ? 'z' : '')
  }
  const flaechen = {}, mitte = {}, groesste = {}
  for (const { g, r } of alle) {
    const knoten = r.findIndex((p) => nachbarn.get(key(p)).size > 2)
    const ring = knoten > 0 ? [...r.slice(knoten), ...r.slice(0, knoten)] : r
    const teile = []; let teil = [ring[0]]
    for (let i = 1; i <= ring.length; i++) { const p = ring[i % ring.length]; teil.push(p); if (i === ring.length || (knoten >= 0 && nachbarn.get(key(p)).size > 2)) { teile.push(linie(teil, g.gruppe)); teil = [p] } }
    flaechen[g.id] = (flaechen[g.id] ?? '') + pfad(teile.flatMap((t, i) => (i ? t.slice(1) : t)), true)
    const a = flaeche(r)
    if (a > (groesste[g.id] ?? 0)) { groesste[g.id] = a; const px = r.map(pixel); mitte[g.id] = [Math.round((min(px.map((p) => p[0])) + max(px.map((p) => p[0]))) / 2), Math.round((min(px.map((p) => p[1])) + max(px.map((p) => p[1]))) / 2)] }
  }
  return { breite, hoehe, flaechen, mitte, grenzen: [...linien.values()].filter((l) => l.gruppen.size > 1).map((l) => pfad(l.punkte, false)).join('') }
}
