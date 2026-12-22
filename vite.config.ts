import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Zahl und Einheit bleiben in allen Seitentexten zusammen: „200 €“ bricht nicht mehr vor dem Euro-Zeichen um, „§ 24“ nicht nach dem §.
export const zahlMitEinheit: Plugin = {
  name: 'zahl-mit-einheit',
  enforce: 'pre',
  transform(code, id) {
    if (!/[\\/]src[\\/]components[\\/].+\.tsx$/.test(id)) return
    return { code: code.replace(/(\d) (?=(?:€|%|m²)(?!\w))/g, '$1\u00a0').replace(/(§) (?=\d)/g, '$1\u00a0'), map: null }
  },
}

// Gepflegt werden alle Artikel-Angaben in posts/index.ts. Ausgeliefert werden Kurzantwort, Quellen
// und Fragen nur mit dem jeweiligen Artikel (als `meta`), in der Übersicht fehlen sie. Sonst lädt
// jeder Besucher auf jeder Seite die Texte aller Artikel mit, zuletzt 350 KB.
const LISTE = resolve(import.meta.dirname, 'src/components/blog/posts/index.ts')
interface Eintrag { slug: string; kurzantwort?: string; quellen?: unknown; faq?: unknown }
const literal = (code: string) => {
  const von = code.indexOf('= [', code.indexOf('export const BLOG_POSTS')) + 2
  return { von, bis: code.indexOf('\n]', von) + 2 }
}
const artikelMeta: Plugin = {
  name: 'artikel-meta',
  enforce: 'pre',
  transform(code, id) {
    const [, slug] = id.match(/[\\/]blog[\\/]posts[\\/]([a-z0-9-]+)\.tsx?$/) ?? []
    if (!slug) return
    const quelle = slug === 'index' ? code : readFileSync(LISTE, 'utf8')
    const { von, bis } = literal(quelle)
    const alle = Function(`return ${quelle.slice(von, bis)}`)() as Eintrag[]
    if (slug === 'index') {
      const kurz = alle.map((a) => ({ ...a, kurzantwort: undefined, quellen: undefined, faq: undefined }))
      return { code: code.slice(0, von) + JSON.stringify(kurz) + code.slice(bis), map: null }
    }
    this.addWatchFile(LISTE)
    const meta = alle.find((a) => a.slug === slug)
    if (!meta) throw new Error(`${slug} fehlt in posts/index.ts`)
    return { code: `${code}\nexport const meta = ${JSON.stringify(meta)}\n`, map: null }
  },
}

export default defineConfig({
  plugins: [zahlMitEinheit, artikelMeta, react(), tailwindcss()],
  // Neutrale Dateinamen: Werbeblocker sperren Skripte mit Namen wie „track-….js“, dann fehlte die ganze Seite.
  build: { rolldownOptions: { output: { chunkFileNames: 'assets/s-[hash].js' } } },
})
