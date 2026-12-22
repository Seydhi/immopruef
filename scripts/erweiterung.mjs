#!/usr/bin/env node
// Baut die Browser-Erweiterung: npm run erweiterung
//   dist-erweiterung/chrome, dist-erweiterung/firefox   entpackt, zum Ausprobieren
//   dist-erweiterung/*.zip                              zum Hochladen in die Stores
// Chrome und Edge bekommen dasselbe Paket. Firefox verlangt eine eigene Kennung und die Angabe,
// welche Daten gesammelt werden (keine). Firefox am Handy fehlt bewusst: dort ist nichts getestet.
import { cpSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { crc32, deflateRawSync } from 'node:zlib'
import { build } from 'vite'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const AUS = join(ROOT, 'dist-erweiterung')
const manifest = JSON.parse(readFileSync(join(ROOT, 'erweiterung/manifest.json'), 'utf8'))

/** ZIP ohne Zusatzpaket, mit festem Datum: gleicher Inhalt ergibt immer dieselbe Datei. */
function zip(ordner, ziel) {
  const dateien = readdirSync(ordner, { recursive: true }).map((f) => join(ordner, f)).filter((f) => statSync(f).isFile()).sort()
  const teile = [], verzeichnis = []
  let stelle = 0
  for (const datei of dateien) {
    const name = Buffer.from(relative(ordner, datei).split(sep).join('/')), roh = readFileSync(datei), klein = deflateRawSync(roh, { level: 9 })
    const kopf = Buffer.alloc(26)
    kopf.writeUInt16LE(20, 0); kopf.writeUInt16LE(0x0800, 2); kopf.writeUInt16LE(8, 4); kopf.writeUInt16LE(0, 6); kopf.writeUInt16LE(0x5c21, 8)
    kopf.writeUInt32LE(crc32(roh), 10); kopf.writeUInt32LE(klein.length, 14); kopf.writeUInt32LE(roh.length, 18); kopf.writeUInt16LE(name.length, 22)
    const eintrag = Buffer.alloc(46)
    eintrag.writeUInt32LE(0x02014b50, 0); eintrag.writeUInt16LE(20, 4); kopf.copy(eintrag, 6); eintrag.writeUInt32LE(stelle, 42)
    verzeichnis.push(eintrag, name)
    const lokal = [Buffer.from([0x50, 0x4b, 3, 4]), kopf, name, klein]
    teile.push(...lokal)
    stelle += lokal.reduce((n, b) => n + b.length, 0)
  }
  const liste = Buffer.concat(verzeichnis), ende = Buffer.alloc(22)
  ende.writeUInt32LE(0x06054b50, 0); ende.writeUInt16LE(dateien.length, 8); ende.writeUInt16LE(dateien.length, 10); ende.writeUInt32LE(liste.length, 12); ende.writeUInt32LE(stelle, 16)
  writeFileSync(ziel, Buffer.concat([...teile, liste, ende]))
  console.log(`${relative(ROOT, ziel)}  ${dateien.length} Dateien, ${Math.round(statSync(ziel).size / 1024)} KB`)
}

await build({ configFile: join(ROOT, 'erweiterung/vite.config.ts'), logLevel: 'warn' })
const chrome = join(AUS, 'chrome'), firefox = join(AUS, 'firefox')
cpSync(join(ROOT, 'erweiterung/icons'), join(chrome, 'icons'), { recursive: true })
mkdirSync(join(chrome, 'fonts'), { recursive: true })
for (const f of ['dm-sans.woff2', 'playfair-display.woff2']) cpSync(join(ROOT, 'public/fonts', f), join(chrome, 'fonts', f))
cpSync(join(ROOT, 'public/logo-white.png'), join(chrome, 'logo.png'))
rmSync(firefox, { recursive: true, force: true })
cpSync(chrome, firefox, { recursive: true })

const schreibe = (ordner, inhalt) => writeFileSync(join(ordner, 'manifest.json'), JSON.stringify(inhalt, null, 2) + '\n')
schreibe(chrome, manifest)
schreibe(firefox, {
  ...manifest,
  minimum_chrome_version: undefined,
  browser_specific_settings: {
    gecko: { id: 'erweiterung@immopruef.de', strict_min_version: '140.0', data_collection_permissions: { required: ['none'] } },
  },
})
zip(chrome, join(AUS, `immopruef-chrome-edge-${manifest.version}.zip`))
zip(firefox, join(AUS, `immopruef-firefox-${manifest.version}.zip`))
