// Links mit Sprungmarke: Wird ein Abschnitt umbenannt, landen sie sonst still oben auf der Seite.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..', 'src')
const lies = (datei) => readFileSync(join(SRC, datei), 'utf8')
const dateien = readdirSync(SRC, { recursive: true }).map(String).filter((d) => d.endsWith('.tsx'))
const seiten = Object.fromEntries([...lies('seiten.ts').matchAll(/'(\/[^']*)': seite\(\(\) => import\('\.\/([^']+)'\)/g)].map(([, pfad, datei]) => [pfad, `${datei}.tsx`]))

/** Alle Links der Form /seite#abschnitt aus dem Quelltext */
const spruenge = dateien.flatMap((datei) => [...lies(datei).matchAll(/["'`](\/[a-z0-9/-]*)#([a-z0-9-]+)["'`]/g)].map(([, pfad, marke]) => ({ datei, pfad, marke })))

test('Links auf einen Abschnitt kommen dort an', () => {
  for (const { datei, pfad, marke } of spruenge) {
    const ziel = seiten[pfad] ?? `components/blog/posts/${pfad.replace('/blog/', '')}.tsx`
    // Die Startseite wertet Marken wie #analyse-premium im Code aus, dort gibt es keinen eigenen Abschnitt dafür
    const muster = pfad === '/' ? `id="${marke}"|#${marke}\\b` : `id="${marke}"`
    assert.match(lies(ziel), new RegExp(muster), `${datei} verlinkt ${pfad}#${marke}`)
  }
})

test('Die Erweiterung ist von jeder Seite aus zu finden', () => {
  const fuss = lies('App.tsx').match(/const FUSS[\s\S]*?\n\]/)[0]
  assert.match(fuss, /'\/kostenloser-expose-check#chrome-erweiterung'/)
  // Der Abschnitt führt zu unserer Erweiterung im Store, nicht zu irgendeiner
  assert.match(lies('components/SofortCheck.tsx'), /chromewebstore\.google\.com\/detail\/[^'"`]*\/onbghbohkmigfpogknafiedpcpcgfkhp/)
})

test('Jede feste Seite wird ausgeliefert und steht in der Sitemap', () => {
  // Fehlt eine Seite in scripts/lastmod.mjs, gibt es sie nur nach dem Laden der App: Suchmaschinen sehen sie nie.
  const wurzel = (datei) => readFileSync(join(SRC, '..', datei), 'utf8')
  const feste = [...lies('seiten.ts').match(/const FESTE[\s\S]*?\n\}/)[0].matchAll(/^ {2}'(\/[^']*)':/gm)].map(([, pfad]) => pfad).filter((p) => p !== '/blog')
  const quellen = [...wurzel('scripts/lastmod.mjs').matchAll(/^ {2}'(\/[^']*)': \[/gm)].map(([, pfad]) => pfad)
  assert.ok(feste.length > 20)
  assert.deepEqual(quellen.toSorted(), feste.toSorted())
  assert.deepEqual(Object.keys(JSON.parse(wurzel('scripts/lastmod.json'))).toSorted(), feste.toSorted(), 'npm run lastmod ausführen')
})
