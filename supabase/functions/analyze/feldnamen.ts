// Das Modell schreibt die Feldnamen des JSON-Schemas ab und verschreibt sich dabei selten
// (gesehen am 23.12.2026: „foermittelGesamt“ statt „foerdermittelGesamt“). Der Wert ist dann da,
// der Bericht zeigt ihn aber nicht. Hier wird der Name berichtigt, wenn die Zuordnung eindeutig ist.

type Schema = Record<string, unknown>

const vereinfacht = (name: string) =>
  name.toLowerCase().replaceAll('ä', 'ae').replaceAll('ö', 'oe').replaceAll('ü', 'ue').replaceAll('ß', 'ss').replace(/[^a-z0-9]/g, '')

/** Wie viele Buchstaben muss man ändern, einfügen oder streichen, um von a nach b zu kommen? (Levenshtein) */
function abstand(a: string, b: string): number {
  let zeile = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const neu = [i]
    for (let j = 1; j <= b.length; j++) neu[j] = Math.min(zeile[j] + 1, neu[j - 1] + 1, zeile[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    zeile = neu
  }
  return zeile[b.length]
}

/** Je länger der Name, desto mehr Fehler sind erlaubt. Kurze Namen wie „wert“ müssen genau stimmen. */
function aehnlich(ist: string, soll: string): boolean {
  const [a, b] = [vereinfacht(ist), vereinfacht(soll)]
  return abstand(a, b) <= Math.floor(b.length / 6)
}

function passt(wert: unknown, art: unknown): boolean {
  if (art === 'array') return Array.isArray(wert)
  if (art === 'object') return !!wert && typeof wert === 'object' && !Array.isArray(wert)
  if (art === 'boolean') return typeof wert === 'boolean'
  return typeof wert === 'string' || typeof wert === 'number'
}

/** Berichtigt verschriebene Feldnamen direkt im Ergebnis und nennt jede Änderung */
export function repariereFeldnamen(wert: unknown, schema: Schema, pfad = ''): string[] {
  const s = Array.isArray(schema.anyOf) ? (schema.anyOf[0] as Schema) : schema
  if (Array.isArray(wert)) return s.items ? wert.flatMap((w, i) => repariereFeldnamen(w, s.items as Schema, `${pfad}[${i}]`)) : []
  if (!wert || typeof wert !== 'object' || !s.properties) return []

  const o = wert as Record<string, unknown>
  const felder = s.properties as Record<string, Schema>
  const geaendert: string[] = []
  const fehlend = Object.keys(felder).filter((k) => o[k] === undefined)
  const unbekannt = Object.keys(o).filter((k) => !(k in felder) && !k.startsWith('_'))
  for (const soll of fehlend) {
    const treffer = unbekannt.filter((k) => k in o && aehnlich(k, soll) && passt(o[k], felder[soll].type))
    if (treffer.length !== 1) continue
    o[soll] = o[treffer[0]]
    delete o[treffer[0]]
    geaendert.push(`${pfad ? `${pfad}.` : ''}${treffer[0]} → ${soll}`)
  }
  for (const [k, feld] of Object.entries(felder)) geaendert.push(...repariereFeldnamen(o[k], feld, pfad ? `${pfad}.${k}` : k))
  return geaendert
}
