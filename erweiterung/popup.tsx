// Browser-Erweiterung: Liest das geöffnete Angebot erst auf Klick und zeigt dasselbe Ergebnis wie
// /kostenloser-expose-check. Nichts wird übertragen, die fremde Seite bleibt unverändert.
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Field } from '../src/components/calcUi'
import CheckErgebnis from '../src/components/check/CheckErgebnis'
import { type Befund, type Eckdaten, eckdaten, kurzfassung, pruefeText, vollstaendig } from '../src/lib/check'
import { isValidPropertyUrl } from '../src/lib/validation'
import './popup.css'

const SEITE = 'https://immopruef.de'
const LINK = 'text-green hover:text-green-mid underline underline-offset-2'

/** Nur die drei Browser-Funktionen, die gebraucht werden */
interface Browser {
  tabs: {
    query: (q: { active: true; currentWindow: true }) => Promise<{ id?: number }[]>
    create: (t: { url: string }) => Promise<unknown>
  }
  scripting: { executeScript: <T>(auftrag: { target: { tabId: number }; func: () => T }) => Promise<{ result?: T }[]> }
}
const welt = globalThis as unknown as { browser?: Browser; chrome: Browser }
const browser = welt.browser ?? welt.chrome

interface Gelesen { befund: Befund; link?: string }

async function liesSeite(): Promise<Gelesen | string> {
  let seite: { text: string; adresse: string } | undefined
  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
    const [antwort] = await browser.scripting.executeScript({
      target: { tabId: tab.id! },
      func: () => ({ text: document.body.innerText, adresse: window.location.href }),
    })
    seite = antwort.result
  } catch {
    // Browserseiten, der Store und PDF-Dateien lassen sich nicht lesen
  }
  if (!seite?.text.trim()) return 'Diese Seite lässt sich nicht lesen. Öffnen Sie ein Immobilienangebot und klicken Sie dort noch einmal.'
  const befund = await pruefeText(seite.text)
  const { status } = befund.angebot
  if (status === 'nichts') return 'Auf dieser Seite haben wir kein Kaufangebot gefunden. Öffnen Sie eine Wohnung oder ein Haus und klicken Sie dort noch einmal.'
  if (status === 'miete') return 'Das sieht nach einem Mietangebot aus. Der Check ist für Wohnungen und Häuser, die verkauft werden.'
  if (status === 'liste') return 'Das ist eine Trefferliste mit mehreren Angeboten. Öffnen Sie ein Angebot und klicken Sie dort noch einmal.'
  return { befund, link: isValidPropertyUrl(seite.adresse) ? seite.adresse : undefined }
}

function Ergebnis({ befund: b, link }: Gelesen) {
  const [e, setE] = useState<Eckdaten>(() => eckdaten(b))
  const a = b.angebot
  const aendere = (teil: Partial<Eckdaten>) => setE((alt) => ({ ...alt, ...teil }))
  const eintragen = new URLSearchParams({ art: e.art, preis: String(e.preis), flaeche: String(e.flaeche), land: e.land })
  return (
    <>
      {(!a.preis || !a.flaeche) && (
        <div className="bg-white border border-gold/40 rounded-xl p-4 mb-4">
          <p className="text-sm text-ink leading-relaxed mb-3">Diese Angabe steht nicht auf der Seite. Tragen Sie sie bitte ein.</p>
          <div className="grid grid-cols-2 gap-3">
            {!a.preis && <Field label="Kaufpreis" value={e.preis} onChange={(preis) => aendere({ preis })} suffix="€" step={5000} />}
            {!a.flaeche && <Field label="Wohnfläche" value={e.flaeche} onChange={(flaeche) => aendere({ flaeche })} suffix="m²" />}
          </div>
        </div>
      )}
      {vollstaendig(e) && (
        <>
          <p className="text-sm text-ink-mid leading-relaxed mb-3 px-1">
            <span className="font-medium text-ink">Gelesen: </span>{kurzfassung(e, a.ort)}.{' '}
            <a href={`${SEITE}/kostenloser-expose-check#${eintragen}`} className={LINK}>Stimmt nicht? Selbst eintragen</a>
          </p>
          <CheckErgebnis
            e={e}
            da={a.da}
            ausText
            warnzeichen={a.hinweise}
            floskeln={a.floskeln}
            stellen={b.stellen}
            ortsname={a.ort}
            seite={SEITE}
            link={link}
            tipp="Steht etwas doch auf der Seite? Klappen Sie dort alle Texte auf und klicken Sie noch einmal auf ImmoPrüf."
            onLand={(land) => aendere({ land })}
          />
        </>
      )}
    </>
  )
}

function Fenster() {
  const [stand, setStand] = useState<Gelesen | string | null>(null)
  useEffect(() => {
    void liesSeite().then(setStand, () => setStand('Das hat nicht geklappt. Laden Sie die Seite neu und klicken Sie noch einmal.'))
  }, [])
  return (
    <>
      <header className="bg-green border-b-2 border-gold px-4 py-2.5 flex items-center gap-2">
        <img src="logo.png" alt="" className="w-7 h-7" />
        <span className="font-display text-lg font-semibold text-cream">Immo<span className="text-gold-light">Prüf</span></span>
      </header>
      <main className="p-4" aria-busy={!stand}>
        {!stand && <p role="status" className="text-sm text-ink-mid">Das Angebot wird gelesen …</p>}
        {typeof stand === 'string' && (
          <div role="status" className="text-sm text-ink leading-relaxed">
            <p>{stand}</p>
            <p className="mt-3">Sie haben den Text als PDF oder E-Mail? <a href={`${SEITE}/kostenloser-expose-check`} className={LINK}>Text auf immopruef.de einfügen</a></p>
          </div>
        )}
        {stand && typeof stand === 'object' && <Ergebnis {...stand} />}
        <p className="text-[12px] text-ink-light leading-relaxed mt-4">
          Der Vergleich nutzt Durchschnittswerte und ersetzt kein Gutachten. Gelesen wird nur auf Ihren Klick, übertragen wird nichts.{' '}
          <a href={`${SEITE}/datenschutz#browser-erweiterung`} className={LINK}>Datenschutz</a>
        </p>
      </main>
    </>
  )
}

// Links öffnen einen neuen Tab. Die eigene Seite erfährt nur, dass der Klick aus der Erweiterung kam.
document.addEventListener('click', (klick) => {
  const a = (klick.target as Element).closest<HTMLAnchorElement>('a[href]')
  if (!a) return
  klick.preventDefault()
  const ziel = new URL(a.href)
  if (ziel.hostname === 'immopruef.de') ziel.searchParams.set('von', 'erweiterung')
  void browser.tabs.create({ url: ziel.href })
})

createRoot(document.getElementById('root')!).render(<StrictMode><Fenster /></StrictMode>)
