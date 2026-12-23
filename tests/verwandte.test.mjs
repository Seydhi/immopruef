// Weiterlesen-Links unter den Artikeln (scripts/verwandte.mjs)
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { giltNoch, liesArtikel, verwandte } from '../scripts/verwandte.mjs'

const gespeichert = JSON.parse(readFileSync(new URL('../src/components/blog/verwandte.json', import.meta.url), 'utf8'))
const slugs = liesArtikel().map((a) => a.slug)

test('Neue Sätze lassen die Weiterlesen-Links stehen, nur neue oder entfernte Artikel lösen eine neue Rechnung aus', () => {
  assert.equal(giltNoch(gespeichert, slugs), true)
  assert.equal(giltNoch(gespeichert, [...slugs, 'neuer-artikel']), false)
  assert.equal(giltNoch(gespeichert, slugs.slice(1)), false)
  assert.equal(giltNoch(gespeichert, [...slugs.slice(1), 'umbenannter-artikel']), false)
  assert.equal(giltNoch({}, slugs), false)
})

const pruefe = (auswahl) => {
  const eingehend = new Map(Object.keys(auswahl).map((s) => [s, 0]))
  for (const [slug, liste] of Object.entries(auswahl)) {
    assert.ok(liste.length === 6 && new Set(liste).size === 6 && !liste.includes(slug), slug)
    for (const s of liste) { assert.ok(eingehend.has(s), `${slug} verlinkt ${s}`); eingehend.set(s, eingehend.get(s) + 1) }
  }
  assert.ok(Math.min(...eingehend.values()) >= 2, 'jeder Artikel bekommt mindestens zwei Links')
}

test('Gespeicherte und neu gerechnete Auswahl: je sechs verschiedene Links auf vorhandene Artikel', () => {
  pruefe(gespeichert)
  pruefe(verwandte(liesArtikel().slice(1)).ergebnis) // ein Artikel weniger
})
