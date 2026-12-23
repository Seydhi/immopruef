// Browser-Erweiterung: Liest das geöffnete Angebot erst auf Klick und zeigt dasselbe Ergebnis wie
// /kostenloser-expose-check. Nichts wird übertragen, die fremde Seite bleibt unverändert.
import { StrictMode, useEffect, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Field } from '../src/components/calcUi'
import { Auswahl } from '../src/components/blog/artikelCheckTeile'
import CheckErgebnis from '../src/components/check/CheckErgebnis'
import Eckdatenfelder from '../src/components/check/Eckdatenfelder'
import { type Befund, type Eingabe, HAUSARTEN, type Punkt, eckdaten, kurzfassung, pruefeText, vollstaendig } from '../src/lib/check'
import type { Angebot } from '../src/lib/expose'
import { isValidPropertyUrl } from '../src/lib/validation'
import { type Seite, sammle } from './sammle'
import './popup.css'

const SEITE = 'https://immopruef.de'
const LINK = 'text-green hover:text-green-mid underline underline-offset-2'
const BEWERTEN = 'https://chromewebstore.google.com/detail/onbghbohkmigfpogknafiedpcpcgfkhp/reviews'
const FIREFOX = location.protocol === 'moz-extension:'
const STRG = /Mac/.test(navigator.platform) ? '⌘' : 'Strg'

/** Nur die Browser-Funktionen, die gebraucht werden */
interface Browser {
  action: { getUserSettings?: () => Promise<{ isOnToolbar?: boolean }> }
  tabs: {
    query: (q: { active: true; currentWindow: true }) => Promise<{ id?: number; status?: string }[]>
    create: (t: { url: string }) => Promise<unknown>
  }
  scripting: {
    executeScript: <T>(auftrag: { target: { tabId: number; allFrames: true }; injectImmediately: true; func: () => T }) => Promise<{ frameId: number; result?: T }[]>
  }
}
const welt = globalThis as unknown as { browser?: Browser; chrome: Browser }
const browser = welt.browser ?? welt.chrome

interface Gelesen { befund: Befund; da: Punkt[]; adresse?: string }
interface Meldung { meldung: ReactNode }

const NOCHMAL = 'klicken Sie dort noch einmal auf ImmoPrüf.'
const MELDUNGEN: Record<Exclude<Angebot['status'], 'angebot'>, string> = {
  nichts: `Auf dieser Seite haben wir kein Kaufangebot gefunden. Öffnen Sie eine Wohnung oder ein Haus und ${NOCHMAL}`,
  miete: 'Das sieht nach einem Mietangebot aus. Der Check ist für Wohnungen und Häuser, die verkauft werden.',
  liste: `Auf dieser Seite stehen mehrere Angebote. Öffnen Sie eines davon und ${NOCHMAL}`,
  projekt: `Hier werden mehrere Wohnungen oder Häuser zusammen angeboten. Öffnen Sie eine davon und ${NOCHMAL}`,
  verkauft: 'Laut dieser Seite ist das Objekt schon verkauft oder reserviert. Ein Preis steht nicht mehr da.',
  grundstueck: 'Hier wird ein Grundstück ohne Haus angeboten. Der Check ist für Wohnungen und Häuser, die verkauft werden.',
}

/** Hauptseite und eingebettete Fenster derselben Website. Fenster anderer Websites lässt der Browser aus. */
async function holeSeite(): Promise<Seite[] | string> {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
  try {
    const antworten = await browser.scripting.executeScript({ target: { tabId: tab.id!, allFrames: true }, injectImmediately: true, func: sammle })
    return antworten.sort((a, b) => a.frameId - b.frameId).flatMap((a) => a.result ?? [])
  } catch {
    // Ganz am Anfang des Ladens geben neuere Browser auch normale Seiten noch nicht frei
    if (tab.status === 'loading') return 'Die Seite lädt noch. Warten Sie, bis sie fertig ist, und klicken Sie dann noch einmal auf ImmoPrüf.'
    // Seiten des Browsers und der Store
    return `Diese Seite lässt sich nicht lesen. Öffnen Sie ein Immobilienangebot und ${NOCHMAL}`
  }
}

async function lies(versuch = 0): Promise<Gelesen | Meldung> {
  const teile = await holeSeite()
  if (typeof teile === 'string') return { meldung: teile }
  const [haupt] = teile
  if (haupt?.pdf) return { meldung: `PDF-Dateien kann die Erweiterung nicht lesen. Markieren Sie darin alles mit ${STRG} + A, kopieren Sie es mit ${STRG} + C und fügen Sie es auf immopruef.de ein.` }
  const ganz = await pruefeText([haupt?.titel, ...teile.map((t) => t.text)].join('\n'))
  // Markierter Text mit Preis und Fläche ist bewusst gewählt. Sonst zählt er nur, wenn die Seite selbst kein Angebot hergibt.
  const markiert = teile.map((t) => t.auswahl.trim()).find(Boolean)
  const allein = markiert ? await pruefeText(markiert) : ganz
  // Aus einer Trefferliste oder mit anderem Preis: Das Markierte ist ein anderes Angebot als das, um das es auf der Seite geht
  const anderes = ganz.angebot.status === 'liste' || (ganz.angebot.status === 'angebot' && allein.angebot.preis !== ganz.angebot.preis)
  const auswahl = markiert && !anderes ? await pruefeText(markiert, ganz.angebot) : allein
  const befund = auswahl.angebot.status === 'angebot' && (ganz.angebot.status !== 'angebot' || (auswahl.angebot.preis && auswahl.angebot.flaeche)) ? auswahl : ganz
  const { status } = befund.angebot
  if (status !== 'angebot') {
    // Die Seite lädt noch: kurz warten, statt vorschnell „nichts gefunden“ zu melden
    if (haupt && !haupt.fertig && versuch < 4) {
      await new Promise((r) => setTimeout(r, 700))
      return lies(versuch + 1)
    }
    return {
      meldung: (
        <>
          {MELDUNGEN[status]}
          {status === 'nichts' && haupt?.rahmen && (
            <span className="block mt-3">Vielleicht steckt das Angebot in einem eingebetteten Fenster einer anderen Website. <a href={haupt.rahmen} className={LINK}>Fenster einzeln öffnen</a>, dann dort auf ImmoPrüf klicken.</span>
          )}
          {status === 'grundstueck' && <a href={`${SEITE}/blog/grundstueck-kaufen-worauf-achten`} className={`block mt-3 ${LINK}`}>Worauf Sie beim Kauf eines Grundstücks achten sollten</a>}
          {(status === 'liste' || status === 'projekt') && <span className="block mt-3">Geht das nicht? Markieren Sie den Text zu einem Angebot mit der Maus und klicken Sie noch einmal auf ImmoPrüf.</span>}
        </>
      ),
    }
  }
  // Ort, Angaben und Adresse der Seite gehören dann nicht dazu
  if (anderes && befund !== ganz) return { befund, da: befund.angebot.da }
  // Eingeklappte Texte: Was dort steht, fehlt nicht. Werte gelten nur, wenn dort derselbe Kaufpreis steht.
  const versteckt = await pruefeText(teile.map((t) => t.versteckt).join('\n'))
  const da = new Set<Punkt>([...befund.angebot.da, ...ganz.angebot.da, ...versteckt.angebot.da.filter((d) => d !== 'adresse')])
  const { mitReitern } = await import('../src/lib/expose')
  return { befund: { ...befund, angebot: mitReitern(befund.angebot, versteckt.angebot) }, da: [...da], adresse: haupt.adresse }
}

const ARTEN = [{ id: 'wohnung' as const, label: 'Wohnung' }, ...HAUSARTEN.map((h) => (h.id === 'f' ? { ...h, label: 'Freistehendes Haus' } : h))]

function Ergebnis({ befund: b, da, adresse }: Gelesen) {
  const a = b.angebot
  const [e, setE] = useState<Eingabe>(() => eckdaten(b))
  const [offen, setOffen] = useState(false)
  const aendere = (teil: Partial<Eingabe>) => setE((alt) => ({ ...alt, ...teil }))
  const ortsname = a.ort ?? a.plz
  return (
    <>
      <p className="text-sm text-ink-mid leading-relaxed mb-3 px-1">
        <span className="font-medium text-ink">Gelesen: </span>{kurzfassung(e, ortsname)}.{' '}
        <button type="button" aria-expanded={offen} onClick={() => setOffen(!offen)} className={LINK}>{offen ? 'Eingabe schließen' : 'Angaben ändern'}</button>
      </p>
      {(offen || !e.art || !a.preis || !a.flaeche) && (
        <div className="bg-white border border-gold/40 rounded-xl p-4 mb-4">
          {offen ? <Eckdatenfelder e={e} makler={a.provision} spalten="grid-cols-2 gap-3" aendere={aendere} /> : (
            <>
              {!e.art && <Auswahl titel="Was wird angeboten? Das haben wir auf der Seite nicht gefunden." moeglich={ARTEN} onChange={(x) => aendere(x === 'wohnung' ? { art: x } : { art: 'haus', haus: x })} />}
              {(!a.preis || !a.flaeche) && <>
              <p className="text-sm text-ink leading-relaxed mb-3">{a.preis || a.flaeche ? 'Diese Angabe haben wir auf der Seite nicht gefunden. Tragen Sie sie bitte ein.' : 'Diese Angaben haben wir auf der Seite nicht gefunden. Tragen Sie sie bitte ein.'}</p>
              <div className="grid grid-cols-2 gap-3">
                {!a.preis && <Field label="Kaufpreis" value={e.preis} onChange={(preis) => aendere({ preis })} suffix="€" step={5000} />}
                {!a.flaeche && <Field label="Wohnfläche" value={e.flaeche} onChange={(flaeche) => aendere({ flaeche })} suffix="m²" />}
              </div>
              </>}
            </>
          )}
        </div>
      )}
      {vollstaendig(e) && (
        <CheckErgebnis
          e={e}
          da={e.baujahr ? [...da, 'baujahr'] : da}
          ausText
          warnzeichen={a.hinweise}
          floskeln={a.floskeln}
          stellen={b.stellen}
          ortsname={ortsname}
          provisionAngenommen={a.provision === undefined}
          seite={SEITE}
          bestellung={adresse && isValidPropertyUrl(adresse) ? `angebot=${encodeURIComponent(adresse)}` : 'analyse-upload'}
          quelle={adresse}
          tipp="Steht etwas doch auf der Seite? Klappen Sie dort alle Texte auf und klicken Sie noch einmal auf ImmoPrüf."
          onLand={(land) => aendere({ land })}
        />
      )}
    </>
  )
}

function Fenster() {
  const [stand, setStand] = useState<Gelesen | Meldung | null>(null)
  const [angeheftet, setAngeheftet] = useState(true)
  useEffect(() => {
    void browser.action.getUserSettings?.().then((x) => setAngeheftet(x.isOnToolbar !== false))
    void lies().then(setStand, () => setStand({ meldung: 'Das hat nicht geklappt. Laden Sie die Seite neu und klicken Sie noch einmal auf ImmoPrüf.' }))
  }, [])
  return (
    <>
      <header className="bg-green border-b-2 border-gold px-4 py-2.5 flex items-center gap-2">
        <img src="logo.png" alt="" className="w-7 h-7" />
        <h1 className="font-display text-lg font-semibold text-cream">Immo<span className="text-gold-light">Prüf</span></h1>
      </header>
      <main className="p-4" aria-busy={!stand}>
        {!stand && <p role="status" className="text-sm text-ink-mid">Das Angebot wird gelesen …</p>}
        {stand && 'meldung' in stand && (
          <div role="status" className="text-sm text-ink leading-relaxed">
            <p>{stand.meldung}</p>
            <p className="mt-3">Sie haben den Text als PDF oder E-Mail? <a href={`${SEITE}/kostenloser-expose-check`} className={LINK}>Text auf immopruef.de einfügen</a></p>
          </div>
        )}
        {stand && 'befund' in stand && <Ergebnis {...stand} />}
        <footer className="text-[12px] text-ink-light leading-relaxed mt-4 space-y-2">
          <p>
            Der Vergleich nutzt Durchschnittswerte und ersetzt kein Gutachten. Gelesen wird nur auf Ihren Klick, übertragen wird nichts.{' '}
            <a href={`${SEITE}/datenschutz#browser-erweiterung`} className={LINK}>Datenschutz</a>
          </p>
          <p>Etwas falsch gelesen? Schreiben Sie an <a href="mailto:info@immopruef.de?subject=Browser-Erweiterung" className={LINK}>info@immopruef.de</a>.</p>
          {!FIREFOX && <p><a href={BEWERTEN} className={LINK}>ImmoPrüf im Chrome Web Store bewerten</a></p>}
          {!FIREFOX && !angeheftet && <p>Tipp: Unter dem Puzzleteil oben im Browser können Sie ImmoPrüf anheften, in Chrome mit der Stecknadel. Dann ist das Symbol immer zu sehen.</p>}
        </footer>
      </main>
    </>
  )
}

// Links öffnen einen neuen Tab. Die eigene Seite erfährt nur, dass der Klick aus der Erweiterung kam.
document.addEventListener('click', (klick) => {
  const a = (klick.target as Element).closest<HTMLAnchorElement>('a[href]')
  if (!a || a.protocol === 'mailto:') return
  klick.preventDefault()
  const ziel = new URL(a.href)
  if (ziel.hostname === 'immopruef.de') ziel.searchParams.set('von', 'erweiterung')
  void browser.tabs.create({ url: ziel.href })
})

createRoot(document.getElementById('root')!).render(<StrictMode><Fenster /></StrictMode>)
