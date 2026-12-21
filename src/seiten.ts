// Alle Seiten der Website: Adresse → Komponente. Jede Seite ist ein eigenes Skript und wird nur
// geladen, wenn jemand sie öffnet. Eine neue feste Seite gehört hierher und in scripts/lastmod.mjs;
// daraus entstehen Sitemap und vorgerenderte Dateien.
import { createElement, type ComponentType } from 'react'
import type { BlogMeta } from './components/blog/BlogLayout'
import { kategorieForSlug } from './components/blog/kategorien'
import { seite } from './lib/seite'

export type Seite = ReturnType<typeof seite<object>>

const beispiel = (variant: 'standard' | 'premium') =>
  seite(async () => {
    const { default: BeispielAnalyse } = await import('./components/BeispielAnalyse')
    return { default: () => createElement(BeispielAnalyse, { variant }) }
  })

const FESTE: Record<string, Seite> = {
  '/': seite(() => import('./components/Landing')),
  '/kostenloser-expose-check': seite(() => import('./components/SofortCheck')),
  '/expose-pruefen-lassen': seite(() => import('./components/ExposePruefenLassen')),
  '/beispiel-analyse': beispiel('standard'),
  '/beispiel-premium-report': beispiel('premium'),
  '/rechner': seite(() => import('./components/RechnerHub')),
  '/grunderwerbsteuer-rechner': seite(() => import('./components/Rechner')),
  '/budgetrechner': seite(() => import('./components/Budgetrechner')),
  '/tilgungsrechner': seite(() => import('./components/Tilgungsrechner')),
  '/notarkosten-rechner': seite(() => import('./components/NotarkostenRechner')),
  '/mieten-oder-kaufen-rechner': seite(() => import('./components/MietenOderKaufen')),
  '/mietrendite-rechner': seite(() => import('./components/MietrenditeRechner')),
  '/instandhaltungsruecklage-rechner': seite(() => import('./components/InstandhaltungRechner')),
  '/wohnflaechen-rechner': seite(() => import('./components/WohnflaechenRechner')),
  '/kaufnebenkosten-index': seite(() => import('./components/KaufnebenkostenIndex')),
  '/immobilienpreise-nrw': seite(() => import('./components/ImmobilienpreiseNrw')),
  '/hauspreise-landkreise': seite(() => import('./components/HauspreiseLandkreise')),
  '/bodenrichtwerte': seite(() => import('./components/Bodenrichtwerte')),
  '/ueber-uns': seite(() => import('./components/UeberUns')),
  '/ki-transparenz': seite(() => import('./components/KiTransparenz')),
  '/impressum': seite(() => import('./components/legal/Impressum')),
  '/datenschutz': seite(() => import('./components/legal/Datenschutz')),
  '/agb': seite(() => import('./components/legal/AGB')),
  '/widerruf': seite(() => import('./components/legal/Widerruf')),
  '/barrierefreiheit': seite(() => import('./components/legal/Barrierefreiheit')),
  '/blog': seite(() => import('./components/blog/BlogIndex')),
}

// `meta` (Titel, Kurzantwort, Quellen, Fragen) hängt der Baustein „artikel-meta“ in
// vite.config.ts an jede Artikeldatei; gepflegt wird alles in posts/index.ts.
/** `Rechner` ist ein eigenes Werkzeug des Artikels. Es steht unter der Kurzantwort und lädt nur hier. */
type ArtikelModul = { default: ComponentType; meta: BlogMeta; Rechner?: ComponentType }
const ARTIKEL = import.meta.glob<ArtikelModul>('./components/blog/posts/*.tsx')

const artikel = (holen: () => Promise<ArtikelModul>): Seite =>
  seite(async () => {
    const [{ default: BlogLayout }, { default: Text, meta, Rechner }] = await Promise.all([import('./components/blog/BlogLayout'), holen()])
    return { default: () => createElement(BlogLayout, { meta, rechner: Rechner && createElement(Rechner), children: createElement(Text) }) }
  })

const thema = (slug: string): Seite =>
  seite(async () => {
    const { default: BlogKategorie } = await import('./components/blog/BlogKategorie')
    return { default: () => createElement(BlogKategorie, { slug }) }
  })

const GEBAUT = new Map<string, Seite>()

/** Seite zu einer Adresse, null = gibt es nicht. Dieselbe Adresse liefert immer dieselbe Komponente. */
export function seiteZu(pfad: string): Seite | null {
  if (Object.hasOwn(FESTE, pfad)) return FESTE[pfad]
  const bekannt = GEBAUT.get(pfad)
  if (bekannt) return bekannt
  const [, themaSlug] = pfad.match(/^\/blog\/thema\/([a-z-]+)$/) ?? []
  const [, artikelSlug] = pfad.match(/^\/blog\/([a-z0-9-]+)$/) ?? []
  const datei = artikelSlug && ARTIKEL[`./components/blog/posts/${artikelSlug}.tsx`]
  const neu = themaSlug && kategorieForSlug(themaSlug) ? thema(themaSlug) : datei ? artikel(datei) : null
  if (neu) GEBAUT.set(pfad, neu)
  return neu
}

/** "/rechner/" → "/rechner" */
export const ohneSchraegstrich = (pfad: string) => pfad.replace(/\/+$/, '') || '/'
