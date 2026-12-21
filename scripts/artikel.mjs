// Gemeinsamer Zugriff der Build-Skripte auf die Artikelliste in posts/index.ts.
// Die Liste ist ein reines Objekt-Literal und wird deshalb direkt ausgewertet.
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
export const BASE = 'https://immopruef.de'

const src = readFileSync(resolve(ROOT, 'src/components/blog/posts/index.ts'), 'utf8')
const start = src.indexOf('= [', src.indexOf('export const BLOG_POSTS')) + 2
export const ARTIKEL = Function(`return ${src.slice(start, src.indexOf('\n]', start) + 2)}`)()
if (!Array.isArray(ARTIKEL) || ARTIKEL.length < 50 || ARTIKEL.some((a) => !a.slug || !a.title || !a.description || !a.date)) {
  throw new Error('Artikelliste unvollständig gelesen')
}

// Themen aus kategorien.ts. Jeder Artikel braucht mindestens eines davon, das erste ist sein Hauptthema.
export const THEMEN = [...readFileSync(resolve(ROOT, 'src/components/blog/kategorien.ts'), 'utf8').matchAll(/slug:\s*'([a-z-]+)',\s*tag:\s*'([^']+)'/g)]
  .map(([, slug, tag]) => ({ slug, tag }))
const ohneThema = ARTIKEL.filter((a) => !a.tags?.length || a.tags.some((t) => !THEMEN.some((k) => k.tag === t)))
if (THEMEN.length < 6 || ohneThema.length) throw new Error('Unbekanntes oder fehlendes Thema: ' + ohneThema.map((a) => a.slug).join(', '))

const MONATE = {
  januar: '01', februar: '02', märz: '03', april: '04', mai: '05', juni: '06',
  juli: '07', august: '08', september: '09', oktober: '10', november: '11', dezember: '12',
}

/** "11. April 2026" → "2026-04-11" */
export function germanToIso(d) {
  const m = d.match(/(\d{1,2})\.\s*([A-Za-zäöüÄÖÜß]+)\s*(\d{4})/)
  const mon = m && MONATE[m[2].toLowerCase()]
  if (!mon) throw new Error(`Datum nicht lesbar: ${d}`)
  return `${m[3]}-${mon}-${m[1].padStart(2, '0')}`
}

/** "2026-12-21" → Mitternacht deutscher Zeit, nie in der Zukunft (wie src/lib/datum.ts) */
export function mitternacht(iso) {
  const [jahr, monat, tag] = iso.split('-').map(Number)
  const letzterSonntag = (m) => 31 - new Date(Date.UTC(jahr, m - 1, 31)).getUTCDay()
  const sommerzeit = (monat > 3 && monat < 10) || (monat === 3 && tag > letzterSonntag(3)) || (monat === 10 && tag <= letzterSonntag(10))
  return `${iso}T00:00:00${sommerzeit ? '+02:00' : '+01:00'}`
}

/** Prüfsumme über Titel, Beschreibung, Kurzantwort, Fragen und sichtbaren Text eines Artikels */
export function fingerabdruck({ slug, title, description, kurzantwort, faq }) {
  const tsx = readFileSync(resolve(ROOT, `src/components/blog/posts/${slug}.tsx`), 'utf8')
  const text = tsx.slice(tsx.indexOf('return')).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ')
  return createHash('sha1').update(JSON.stringify([title, description, kurzantwort, faq, text])).digest('hex').slice(0, 8)
}
