#!/usr/bin/env node
// Ermittelt für jede feste Seite das ECHTE Datum der letzten inhaltlichen Änderung aus der
// Git-Historie und schreibt scripts/lastmod.json (eingecheckt). Daraus lesen sitemap.mjs und
// useSEO.ts, damit Sitemap und strukturierte Daten immer dasselbe Datum nennen.
//
// Warum nicht beim Build? Vercel klont nur wenige Commits; `git log` liefert dort falsche
// Daten. Früher stand bei 60 Seiten nach jedem Deploy "heute geändert" in der Sitemap.
// Google wertet lastmod nur, wenn es nachweislich stimmt.
//
//   npm run lastmod      → vor dem Commit ausführen, wenn eine feste Seite geändert wurde
//
// Reine Umbauten ohne sichtbare Änderung bekommen in der Commit-Nachricht eine Zeile, die mit
// „Nur-Technik:" beginnt. Solche Commits zählen hier nicht als Änderung der Seite.
//
// Rechner und Preisseiten zeigen unten „Zuletzt geprüft: …" aus src/lib/quellen.ts. Wird dieses
// Datum angehoben, hat sich die Seite sichtbar geändert, auch wenn ihre eigene Datei gleich blieb.
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const C = 'src/components/'
const L = 'src/components/legal/'
const PREISE = 'supabase/functions/_shared/preise.ts'

export const QUELLEN = {
  '/': [C + 'Landing.tsx', C + 'landing', PREISE],
  '/expose-pruefen-lassen': [C + 'ExposePruefenLassen.tsx', PREISE],
  '/preise': [C + 'Preise.tsx', PREISE],
  '/kostenloser-expose-check': [C + 'SofortCheck.tsx', C + 'check', 'src/lib/check.ts'],
  '/beispiel-analyse': [C + 'BeispielAnalyse.tsx', 'src/lib/mock-data.ts'],
  '/beispiel-premium-report': [C + 'BeispielAnalyse.tsx', 'src/lib/mock-premium.ts'],
  '/rechner': [C + 'RechnerHub.tsx'],
  '/grunderwerbsteuer-rechner': [C + 'Rechner.tsx'],
  '/budgetrechner': [C + 'Budgetrechner.tsx'],
  '/tilgungsrechner': [C + 'Tilgungsrechner.tsx'],
  '/notarkosten-rechner': [C + 'NotarkostenRechner.tsx'],
  '/mieten-oder-kaufen-rechner': [C + 'MietenOderKaufen.tsx'],
  '/mietrendite-rechner': [C + 'MietrenditeRechner.tsx'],
  '/instandhaltungsruecklage-rechner': [C + 'InstandhaltungRechner.tsx'],
  '/wohnflaechen-rechner': [C + 'WohnflaechenRechner.tsx'],
  '/immobilienpreise-nrw': [C + 'ImmobilienpreiseNrw.tsx', 'src/lib/nrw.ts', 'src/lib/nrw-preise.json'],
  '/hauspreise-landkreise': [C + 'HauspreiseLandkreise.tsx', 'src/lib/landkreise.ts', 'src/lib/landkreise.json'],
  '/bodenrichtwerte': [C + 'Bodenrichtwerte.tsx', 'src/lib/bodenrichtwert.ts'],
  '/ueber-uns': [C + 'UeberUns.tsx'],
  '/ki-transparenz': [C + 'KiTransparenz.tsx'],
  '/impressum': [L + 'Impressum.tsx'],
  '/datenschutz': [L + 'Datenschutz.tsx'],
  '/agb': [L + 'AGB.tsx'],
  '/widerruf': [L + 'Widerruf.tsx'],
  '/barrierefreiheit': [L + 'Barrierefreiheit.tsx'],
}

const text = (datei) => readFileSync(resolve(ROOT, datei), 'utf8')
const [, standIso] = text('src/lib/quellen.ts').match(/STAND_ISO = '(\d{4}-\d{2}-\d{2})'/)
const eigeneStaende = Object.fromEntries([...text('src/lib/quellen.ts').matchAll(/const (STAND_\w+): Stand = \{ iso: '(\d{4}-\d{2}-\d{2})'/g)].map(([, name, iso]) => [name, iso]))
/** Das sichtbare „Zuletzt geprüft" der Seite, leer ohne diese Zeile */
function geprueft(datei) {
  if (!datei.endsWith('.tsx') || !text(datei).includes('<FaqSection')) return ''
  const eigener = text(datei).match(/stand=\{(STAND_\w+)\}/)?.[1]
  return eigener ? eigeneStaende[eigener] : standIso
}

const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim()
const heute = new Date().toLocaleDateString('sv-SE', { timeZone: 'Europe/Berlin' })
const out = {}
for (const [pfad, dateien] of Object.entries(QUELLEN)) {
  const offen = git('status', '--porcelain', '--', ...dateien)
  const inhalt = offen ? heute : git('log', '-1', '--format=%cs', '--invert-grep', '--grep=^Nur-Technik:', '--', ...dateien)
  const datum = [inhalt, geprueft(dateien[0])].sort().at(-1)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(datum)) throw new Error(`Kein Datum für ${pfad}`)
  out[pfad] = datum
}
writeFileSync(resolve(ROOT, 'scripts/lastmod.json'), JSON.stringify(out, null, 2) + '\n')
console.log('lastmod.json:', Object.entries(out).map(([k, v]) => `${k} ${v}`).join(' | '))
