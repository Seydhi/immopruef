#!/usr/bin/env node
// Zeichnet das Vorschaubild für geteilte Links (WhatsApp, Facebook, LinkedIn): public/og-image.png.
// Der Preis kommt aus supabase/functions/_shared/preise.ts. Nach einer Preisänderung: node scripts/og-bild.mjs
import { readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import puppeteer from 'puppeteer'
import { PAKETE, euro } from '../supabase/functions/_shared/preise.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const daten = (datei, art) => `data:${art};base64,${readFileSync(resolve(ROOT, 'public', datei)).toString('base64')}`
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:D;src:url(${daten('fonts/dm-sans.woff2', 'font/woff2')});font-weight:100 1000}
@font-face{font-family:P;src:url(${daten('fonts/playfair-display.woff2', 'font/woff2')});font-weight:400 900}
*{margin:0}body{width:1200px;height:630px;background:#1a6b3c;color:#fff;font-family:D;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
img{height:150px;margin-bottom:26px}h1{font:600 84px/1 P}p{font-size:40px;font-weight:500;margin-top:24px}b{font-size:44px;font-weight:700;color:#e3c878;margin-top:20px}
</style><img src="${daten('logo-white.png', 'image/png')}" alt=""><h1>ImmoPrüf</h1><p>Immobilie vor dem Kauf prüfen lassen</p><b>ab ${euro(PAKETE.single.cent)}</b>`

const b = await puppeteer.launch({ headless: true })
const p = await b.newPage()
await p.setViewport({ width: 1200, height: 630 })
await p.setContent(html)
await p.evaluate(() => document.fonts.ready)
await p.screenshot({ path: resolve(ROOT, 'public/og-image.png') })
await b.close()
console.log('public/og-image.png', Math.round(readFileSync(resolve(ROOT, 'public/og-image.png')).length / 1024), 'KB')
