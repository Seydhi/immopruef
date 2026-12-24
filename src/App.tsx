import { Fragment, Suspense, useEffect, useState, useCallback, useRef } from 'react'
import type { OrderResult, Analysis } from './lib/types'
import { pollAnalysis, getAnalysisByToken } from './lib/api'
import Header from './components/Header'
import LoadingView from './components/LoadingView'
import Toast from './components/Toast'
import ErrorBoundary from './components/ErrorBoundary'
import { track } from './lib/track'
import { seite } from './lib/seite'
import { formularVergessen, gemerktesFormular } from './lib/bestellformular'
import { ohneSchraegstrich, seiteZu, type Seite } from './seiten'

// Der Bericht ist das größte Stück der App. Er lädt, während der Kunde wartet.
const ResultsView = seite(() => import('./components/ResultsView'))
const AnalysisResultView = seite(() => import('./components/AnalysisResult'))

type SeitenAnsicht = { type: 'seite'; pfad: string; Seite: Seite }

type AppView =
  | SeitenAnsicht
  | { type: 'artikel-fehlt' }
  | { type: 'loading'; sessionId: string }
  | { type: 'results'; order: OrderResult; sessionId: string }
  | { type: 'permalink-loading' }
  | { type: 'permalink'; analysis: Analysis }
  | { type: 'error'; message: string }

const ansicht = (pfad: string): SeitenAnsicht | null => {
  const Seite = seiteZu(pfad)
  return Seite && { type: 'seite', pfad, Seite }
}
const STARTSEITE = ansicht('/')!

// Adresse → Ansicht. null = Startseite oder Ansichten, die über Parameter gesteuert
// werden (?session_id=… / ?result=…).
function resolveRoute(rawPath: string): AppView | null {
  const pfad = ohneSchraegstrich(rawPath)
  if (pfad === '/') return null
  return ansicht(pfad) ?? (pfad.startsWith('/blog/') ? { type: 'artikel-fehlt' } : null)
}

// Links im Seitenfuß. Sie wechseln ohne Neuladen, damit eine laufende Abfrage weiterläuft.
const FUSS: [string, string][] = [
  ['/kostenloser-expose-check', 'Kostenloser Exposé-Check'],
  ['/kostenloser-expose-check#chrome-erweiterung', 'Erweiterung für Chrome'],
  ['/expose-pruefen-lassen', 'Exposé prüfen lassen'],
  ['/blog', 'Blog'],
  ['/rechner', 'Rechner'],
  ['/blog/grunderwerbsteuer-2026-bundeslaender', 'Grunderwerbsteuer nach Bundesland'],
  ['/hauspreise-landkreise', 'Hauspreise nach Landkreis'],
  ['/immobilienpreise-nrw', 'Immobilienpreise NRW'],
  ['/ueber-uns', 'Über uns'],
  ['/ki-transparenz', 'KI-Transparenz'],
  ['/impressum', 'Impressum'],
  ['/datenschutz', 'Datenschutz'],
  ['/agb', 'AGB'],
  ['/widerruf', 'Widerruf'],
  ['/barrierefreiheit', 'Barrierefreiheit'],
]

// ─── Laufende Bestellung merken ───
// Die Analyse wird serverseitig erst abgeholt (und die Ergebnis-Mail erst verschickt),
// wenn ein Browser den Status abfragt. Schließt der Kunde den Tab oder lädt neu, darf
// die Bestellung deshalb nicht "verloren" gehen: session_id bleibt in der URL UND wird
// für ein paar Stunden lokal gemerkt, damit ein späterer Besuch die Abfrage fortsetzt.
const SESSION_KEY = 'immopruef:session'
const SESSION_MAX_AGE_MS = 6 * 60 * 60 * 1000
const SESSION_ID_RE = /^[A-Za-z0-9_-]{8,255}$/

function readSession(): { id: string; ts: number } | null {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    const v = JSON.parse(raw) as { id?: unknown; ts?: unknown }
    if (typeof v?.id !== 'string' || !SESSION_ID_RE.test(v.id) || typeof v.ts !== 'number') return null
    if (Date.now() - v.ts > SESSION_MAX_AGE_MS) {
      window.localStorage.removeItem(SESSION_KEY)
      return null
    }
    return { id: v.id, ts: v.ts }
  } catch {
    return null // privates Fenster / Storage gesperrt
  }
}

function rememberSession(id: string) {
  try {
    if (readSession()?.id === id) return // Zeitstempel nicht bei jedem Besuch verlängern
    window.localStorage.setItem(SESSION_KEY, JSON.stringify({ id, ts: Date.now() }))
  } catch {
    // Storage nicht verfügbar — dann bleibt nur die URL
  }
}

function forgetSession() {
  try {
    window.localStorage.removeItem(SESSION_KEY)
  } catch {
    // Storage nicht verfügbar
  }
}

// Abfrage-Takt: erst zügig, dann gemächlicher; insgesamt lange genug für Premium-Reports
// und automatische Server-Retries.
const POLL_FAST_MS = 6 * 60 * 1000
const POLL_MAX_MS = 45 * 60 * 1000
const POLL_FAILURES_BEFORE_ERROR = 12
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

// Erste Ansicht direkt aus der URL — kein Aufblitzen der Startseite auf Unterseiten.
function initialView(): AppView {
  const route = resolveRoute(window.location.pathname)
  if (route) return route
  const params = new URLSearchParams(window.location.search)
  const sessionId = params.get('session_id')
  if (sessionId && SESSION_ID_RE.test(sessionId)) return { type: 'loading', sessionId }
  if (params.get('result')) return { type: 'permalink-loading' }
  return STARTSEITE
}

const BerichtLaedt = () => (
  <div role="status" className="text-center py-16 text-ink-light text-sm">Analyse wird geladen …</div>
)

const Ladefehler = () => (
  <div role="alert" className="text-center py-16">
    <p className="text-ink-mid text-sm mb-4">Die Seite konnte nicht geladen werden. Bitte prüfen Sie Ihre Internetverbindung.</p>
    <button onClick={() => window.location.reload()} className="text-green text-sm font-medium hover:text-green-mid transition-colors">
      Neu laden
    </button>
  </div>
)

export default function App() {
  const [view, setView] = useState<AppView>(initialView)
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' | 'neutral' } | null>(null)
  const [loadingError, setLoadingError] = useState<string | null>(null)
  const [timedOut, setTimedOut] = useState(false)
  const [progress, setProgress] = useState<{ completed: number; total: number } | null>(null)
  // Bestellung, deren Status gerade abgefragt wird. order = fertiges Ergebnis, das noch
  // nicht angezeigt wurde, weil der Nutzer inzwischen eine andere Seite offen hat.
  const [job, setJob] = useState<{ sessionId: string; order: OrderResult | null } | null>(null)

  const viewRef = useRef<AppView>(view)
  useEffect(() => { viewRef.current = view }, [view])

  // Anonyme Zählung des Seitenaufrufs (ohne Cookies und Kennung, siehe lib/track.ts)
  useEffect(() => { track('seite') }, [view])
  const pollRun = useRef(0)

  // Erst laden, dann wechseln: Die alte Seite bleibt stehen, bis die neue da ist.
  const wechsel = useRef(0)
  const zeige = useCallback((ziel: AppView, nachOben = false) => {
    const nr = ++wechsel.current
    const fertig = () => {
      if (nr !== wechsel.current) return // inzwischen wurde etwas anderes geöffnet
      setView(ziel)
      if (nachOben) window.scrollTo(0, 0)
    }
    if (ziel.type !== 'seite' || ziel.Seite.geladen()) fertig()
    else ziel.Seite.laden().then(fertig, fertig)
  }, [])

  const startPolling = useCallback(async (sessionId: string, mode: 'foreground' | 'background' = 'foreground') => {
    // Jeder Start entwertet ältere Läufe (Doppel-Start, Zurück-Button, neuer Versuch).
    const run = ++pollRun.current
    const alive = () => pollRun.current === run
    // Die Ansicht wird nur umgeschaltet, solange der Nutzer wirklich auf dem Ladebildschirm
    // DIESER Bestellung ist — wer inzwischen weitergeklickt hat, bekommt einen Hinweis-Balken.
    const inForeground = () => {
      const v = viewRef.current
      return v.type === 'loading' && v.sessionId === sessionId
    }

    rememberSession(sessionId)
    void ResultsView.laden().catch(() => undefined)
    setLoadingError(null)
    setTimedOut(false)
    setProgress(null)
    setJob({ sessionId, order: null })
    if (mode === 'foreground') {
      const next: AppView = { type: 'loading', sessionId }
      viewRef.current = next
      zeige(next)
    }

    const startedAt = Date.now()
    let failures = 0
    while (Date.now() - startedAt < POLL_MAX_MS) {
      try {
        const result = await pollAnalysis(sessionId)
        if (!alive()) return
        failures = 0
        if (result.order_status === 'completed' || result.order_status === 'failed') {
          if (inForeground()) {
            forgetSession()
            setJob(null)
            setView({ type: 'results', order: result, sessionId })
          } else {
            setJob({ sessionId, order: result })
          }
          return
        }
        // Track progress for multi-URL orders
        if (result.analyses?.length > 0) {
          const done = result.analyses.filter((a: { status: string }) => a.status === 'completed' || a.status === 'failed').length
          setProgress({ completed: done, total: result.analyses.length })
        }
      } catch (err) {
        if (!alive()) return
        if ((err as { status?: number })?.status === 404) {
          // Unbekannte Bestellung (falscher/abgeschnittener Link) — nicht endlos weiterfragen.
          forgetSession()
          setJob(null)
          if (inForeground()) {
            setView({ type: 'error', message: 'Zu diesem Link haben wir keine Bestellung gefunden. Bitte öffnen Sie den Link vollständig oder schreiben Sie uns an info@immopruef.de.' })
          }
          return
        }
        failures++
        console.warn('[startPolling] poll failed, retrying:', err)
        if (failures >= POLL_FAILURES_BEFORE_ERROR) {
          if (inForeground()) {
            setLoadingError('Die Verbindung zum Server ist gerade gestört. Ihre Zahlung ist erfasst — bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es erneut.')
          } else {
            setJob(null) // gemerkt bleibt die Bestellung trotzdem: der nächste Besuch fragt weiter
          }
          return
        }
      }
      await sleep(Date.now() - startedAt < POLL_FAST_MS ? 5000 : 10000)
      if (!alive()) return
    }
    if (inForeground()) setTimedOut(true)
    else setJob(null)
  }, [zeige])

  const loadPermalink = useCallback((token: string) => {
    const next: AppView = { type: 'permalink-loading' }
    viewRef.current = next
    zeige(next)
    void AnalysisResultView.laden().catch(() => undefined)
    const stillWaiting = () => viewRef.current.type === 'permalink-loading'
    getAnalysisByToken(token).then((analysis) => {
      if (!stillWaiting()) return
      if (analysis?.result && analysis.status === 'completed') {
        setView({ type: 'permalink', analysis })
      } else if (analysis) {
        setView({ type: 'error', message: 'Diese Analyse ist (noch) nicht verfügbar. Bitte versuchen Sie es in ein paar Minuten erneut oder schreiben Sie uns an info@immopruef.de.' })
      } else {
        setView({ type: 'error', message: 'Analyse nicht gefunden.' })
      }
    }).catch(() => {
      if (stillWaiting()) setView({ type: 'error', message: 'Verbindungsfehler.' })
    })
  }, [zeige])

  useEffect(() => {
    // Ansicht aus der Adresszeile ableiten: beim ersten Laden und bei Zurück/Vor im Browser.
    const sync = (initial: boolean) => {
      const route = resolveRoute(window.location.pathname)
      if (route) {
        if (!initial) zeige(route) // beim ersten Laden steht sie schon im Startzustand
        return
      }

      const params = new URLSearchParams(window.location.search)
      if (initial && params.has('payment')) {
        if (params.get('payment') === 'cancelled') {
          track('zahlung_zurueck')
          const eingabe = gemerktesFormular()?.eingabe // das Formular zeigt sie wieder an (Landing.tsx)
          const weiter = { link: ' Ihre Angaben stehen noch im Formular.', upload: ' Bitte wählen Sie Ihre Dateien noch einmal aus.' }
          setToast({ message: `Zahlung abgebrochen. Es wurde nichts berechnet.${eingabe ? weiter[eingabe] : ''}`, variant: 'neutral' })
        }
        // Nur diesen Parameter entfernen. session_id / result bleiben in der URL, damit
        // Neuladen, Lesezeichen und der Link aus der Ergebnis-Mail funktionieren.
        params.delete('payment')
        const qs = params.toString()
        window.history.replaceState({}, '', window.location.pathname + (qs ? `?${qs}` : ''))
      }

      const sessionId = params.get('session_id')
      const resultToken = params.get('result')
      if (sessionId && SESSION_ID_RE.test(sessionId)) {
        formularVergessen() // die Bestellung ist bezahlt
        const v = viewRef.current
        if (!initial && (v.type === 'loading' || v.type === 'results') && v.sessionId === sessionId) return
        startPolling(sessionId)
      } else if (resultToken) {
        loadPermalink(resultToken)
      } else {
        if (!initial) zeige(STARTSEITE)
        // Startseite ohne Parameter: eine noch offene Bestellung im Hintergrund weiter
        // abfragen (holt das Ergebnis serverseitig ab und löst die Ergebnis-Mail aus).
        const remembered = initial ? readSession() : null
        if (remembered) startPolling(remembered.id, 'background')
      }
    }

    sync(true)
    const onPop = () => sync(false)
    window.addEventListener('popstate', onPop)
    const run = pollRun
    return () => {
      window.removeEventListener('popstate', onPop)
      run.current++ // laufende Abfrage beenden (StrictMode-Doppelstart, Unmount)
    }
  }, [startPolling, loadPermalink, zeige])

  const gehe = (pfad: string) => {
    window.history.pushState({}, '', pfad)
    zeige(ansicht(pfad) ?? STARTSEITE, true)
  }

  const handleBack = () => {
    pollRun.current++
    forgetSession()
    setJob(null)
    gehe('/')
    setLoadingError(null)
    setTimedOut(false)
  }

  const handleRetry = () => {
    if (view.type === 'loading') {
      startPolling(view.sessionId)
    }
  }

  // Hinweis-Balken → Status bzw. Ergebnis der gemerkten Bestellung öffnen
  const openJob = () => {
    if (!job) return
    const { sessionId, order } = job
    window.history.pushState({}, '', `/?session_id=${encodeURIComponent(sessionId)}`)
    window.scrollTo(0, 0)
    if (order) {
      forgetSession()
      setJob(null)
      setView({ type: 'results', order, sessionId })
    } else {
      setView({ type: 'loading', sessionId }) // die Abfrage läuft bereits weiter
    }
  }

  const showJobBanner = !!job && !((view.type === 'loading' || view.type === 'results') && view.sessionId === job.sessionId)

  return (
    <div className="min-h-screen bg-cream font-body text-ink text-[15px] leading-relaxed overflow-x-hidden">
      <Header />

      {toast && (
        <Toast
          message={toast.message}
          variant={toast.variant}
          onDismiss={() => setToast(null)}
        />
      )}

      <main className="max-w-[820px] mx-auto px-6 py-10">
        {showJobBanner && job && (
          <div role="status" className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 bg-green-light border border-green/20 rounded-lg px-4 py-3 text-sm text-green">
            <span className="font-medium">
              {job.order ? 'Ihre Analyse ist fertig.' : 'Ihre Analyse wird gerade erstellt …'}
            </span>
            <button
              onClick={openJob}
              className="bg-green text-white text-xs font-semibold px-4 py-1.5 rounded-lg hover:bg-green-mid transition-colors"
            >
              {job.order ? 'Ergebnis ansehen' : 'Zum Status'}
            </button>
          </div>
        )}

        {view.type === 'seite' && (
          <ErrorBoundary key={view.pfad} context={view.pfad} fallback={<Ladefehler />}>
            <Suspense fallback={<div className="text-center py-16 text-ink-light text-sm">Seite wird geladen …</div>}>
              {view.pfad !== '/' && !view.pfad.startsWith('/blog') && (
                <button
                  onClick={() => gehe('/')}
                  className="text-green text-sm font-medium hover:text-green-mid transition-colors mb-6 flex items-center gap-1"
                >
                  ← Zurück zur Startseite
                </button>
              )}
              <view.Seite />
            </Suspense>
          </ErrorBoundary>
        )}

        {view.type === 'artikel-fehlt' && (
          <div className="text-center py-16">
            <div className="text-ink-mid text-sm mb-4">Artikel nicht gefunden.</div>
            <a href="/blog" className="text-green text-sm font-medium">← Alle Artikel</a>
          </div>
        )}

        {view.type === 'loading' && (
          <ErrorBoundary context="loading-view">
            <LoadingView
              error={loadingError}
              onRetry={handleRetry}
              timedOut={timedOut}
              progress={progress}
            />
          </ErrorBoundary>
        )}

        {view.type === 'results' && (
          <ErrorBoundary context="results-view">
            <Suspense fallback={<BerichtLaedt />}>
              <ResultsView
                analyses={view.order.analyses}
                sessionId={view.sessionId}
                onBack={handleBack}
                onRetryStarted={() => startPolling(view.sessionId)}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {view.type === 'permalink-loading' && <BerichtLaedt />}

        {view.type === 'permalink' && view.analysis.result && (
          <ErrorBoundary context="permalink-analysis">
            <Suspense fallback={<BerichtLaedt />}>
              <AnalysisResultView
                result={view.analysis.result}
                options={view.analysis.options}
                url={view.analysis.url}
              />
            </Suspense>
          </ErrorBoundary>
        )}

        {view.type === 'error' && (
          <div className="text-center py-16">
            <div className="bg-red-50 border border-red-200 rounded-lg px-5 py-4 text-red-800 text-sm inline-block mb-4">
              {view.message}
            </div>
            <div>
              <a href="/" className="text-green text-sm font-medium hover:text-green-mid transition-colors">
                Zur Startseite
              </a>
            </div>
          </div>
        )}
      </main>

      <footer className="text-center text-[11px] text-ink-light py-6 border-t border-ink/10 mt-10 mx-6">
        <p className="mb-2">KI-Analyse auf Basis öffentlich verfügbarer Daten · Keine Gewähr für Vollständigkeit oder Richtigkeit</p>
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 max-w-full">
          {FUSS.map(([pfad, name], i) => (
            <Fragment key={pfad}>
              {i > 0 && <span className="text-ink/20">·</span>}
              <a
                href={pfad}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || pfad.includes('#')) return // neuer Tab, Sprungmarke
                  e.preventDefault()
                  gehe(pfad)
                }}
                className="hover:text-green transition-colors"
              >
                {name}
              </a>
            </Fragment>
          ))}
        </div>
      </footer>
    </div>
  )
}
