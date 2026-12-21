#!/usr/bin/env node
// Erzeugt public/sitemap.xml und public/feed.xml. lastmod ist immer das echte Änderungsdatum:
//   Artikel  → `updated`, sonst `date` aus posts/index.ts
//   Seiten   → scripts/lastmod.json (npm run lastmod, siehe dort)
//   Blog-Übersichten → neuester Artikel der jeweiligen Liste (wie neuesteAenderung() in src/lib/datum.ts)
// changefreq und priority fehlen bewusst, Google ignoriert beide.
// Der Feed (Atom) nennt alle Artikel, die zuletzt geänderten zuerst. Google und Bing lesen ihn
// als zweite Sitemap. Über den Hub (WebSub) erfährt Google sofort von Änderungen, den Anstoß
// gibt `npm run indexnow` nach dem Deploy.
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { ARTIKEL, ROOT, BASE, germanToIso, mitternacht as zeit } from './artikel.mjs'

const artikel = ARTIKEL.map((a) => ({ loc: `${BASE}/blog/${a.slug}`, lastmod: germanToIso(a.updated ?? a.date), a }))
const neuester = artikel.map((x) => x.lastmod).sort().at(-1)

const feste = Object.entries(JSON.parse(readFileSync(resolve(ROOT, 'scripts/lastmod.json'), 'utf8')))
  .map(([pfad, lastmod]) => ({ loc: `${BASE}${pfad}`, lastmod }))

const themen = [...readFileSync(resolve(ROOT, 'src/components/blog/kategorien.ts'), 'utf8').matchAll(/slug:\s*'([a-z-]+)',\s*tag:\s*'([^']+)'/g)]
  .map(([, slug, tag]) => ({ loc: `${BASE}/blog/thema/${slug}`, lastmod: artikel.filter((x) => x.a.tags.includes(tag)).map((x) => x.lastmod).sort().at(-1) }))
if (themen.length < 6 || themen.some((t) => !t.lastmod)) throw new Error('Themenseiten unvollständig gelesen')

const urls = [...feste, { loc: `${BASE}/blog`, lastmod: neuester }, ...themen, ...artikel]
const doppelt = urls.map((u) => u.loc).filter((u, i, a) => a.indexOf(u) !== i)
if (doppelt.length) throw new Error('Doppelte Sitemap-Einträge: ' + doppelt.join(', '))

writeFileSync(
  resolve(ROOT, 'public/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url>\n    <loc>${u.loc}</loc>\n    <lastmod>${u.lastmod}</lastmod>\n  </url>`)
    .join('\n')}\n</urlset>\n`,
)

const xml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const eintraege = artikel.slice().sort((x, y) => y.lastmod.localeCompare(x.lastmod))
writeFileSync(
  resolve(ROOT, 'public/feed.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="de">
  <title>ImmoPrüf Ratgeber</title>
  <subtitle>Ratgeber für Immobilienkäufer in Deutschland</subtitle>
  <id>${BASE}/blog</id>
  <link rel="alternate" type="text/html" href="${BASE}/blog"/>
  <link rel="self" type="application/atom+xml" href="${BASE}/feed.xml"/>
  <link rel="hub" href="https://pubsubhubbub.appspot.com/"/>
  <updated>${zeit(neuester)}</updated>
  <author><name>ImmoPrüf-Redaktion</name><uri>${BASE}/ueber-uns</uri></author>
${eintraege
  .map(({ loc, lastmod, a }) => `  <entry>
    <title>${xml(a.title)}</title>
    <id>${loc}</id>
    <link rel="alternate" type="text/html" href="${loc}"/>
    <published>${zeit(germanToIso(a.date))}</published>
    <updated>${zeit(lastmod)}</updated>
    <summary>${xml(a.description)}</summary>
  </entry>`)
  .join('\n')}
</feed>
`,
)
console.log(`Sitemap: ${urls.length} URLs (${feste.length} Seiten, ${themen.length} Themen, ${artikel.length} Artikel), neuester Stand ${neuester}; Feed: ${eintraege.length} Artikel`)
