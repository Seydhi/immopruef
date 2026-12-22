// Baut das Fenster der Browser-Erweiterung. Aufruf über „npm run erweiterung“ (scripts/erweiterung.mjs).
import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { zahlMitEinheit } from '../vite.config.ts'

const HIER = import.meta.dirname
export default defineConfig({
  root: HIER,
  base: './',
  publicDir: false,
  plugins: [zahlMitEinheit, react(), tailwindcss()],
  resolve: { alias: [{ find: /^(?:\.\.\/)+lib\/track$/, replacement: resolve(HIER, 'ohne-zaehlung.ts') }] },
  build: {
    outDir: resolve(HIER, '../dist-erweiterung/chrome'),
    emptyOutDir: true,
    modulePreload: { polyfill: false },
    rolldownOptions: { input: resolve(HIER, 'popup.html') },
  },
})
