import { useRef, useState, useEffect } from 'react'
import type { Package } from '../lib/types'
import { PACKAGE_CONFIG, PREIS } from '../lib/preise'
import { isValidPropertyUrl, normalizePropertyUrl } from '../lib/validation'
import { startCheckout, uploadExposeFiles } from '../lib/api'
import { formularMerken, gemerktesFormular, vonDerKasseZurueck, type Zahlungsart as Wahl } from '../lib/bestellformular'
import ExposeUploadInput from './ExposeUploadInput'
import { useSEO, organizationSchema, webSiteSchema, productSchema, faqSchema } from '../lib/useSEO'
import PricingToggle from './PricingToggle'
import UrlInputGroup from './UrlInputGroup'
import Zahlungsart from './Zahlungsart'
import HeroSection from './landing/HeroSection'
import { track } from '../lib/track'
import { WEG, fehlendes, type Hindernis } from '../lib/bestellweg'
import { useBestellweg, weg } from '../lib/useBestellweg'
import FeatureGrid from './landing/FeatureGrid'
import AnalysisPreview from './landing/AnalysisPreview'
import FAQ, { FAQS } from './landing/FAQ'
import BlogPreview from './landing/BlogPreview'
import Themen from './landing/Themen'

/** /#angebot=<Link> kommt vom kostenlosen Check: Der Link steht dann schon im Formular */
function linkAusAdresse(): string {
  const link = new URLSearchParams(window.location.hash.slice(1)).get('angebot') ?? ''
  return isValidPropertyUrl(link) ? link : ''
}

export default function Landing() {
  useSEO({
    title: `ImmoPrüf: Immobilie vor dem Kauf prüfen, ab ${PREIS.einzel}`,
    description: `Immobilienanalyse vor dem Kauf ab ${PREIS.einzel}: Preisvergleich, Nebenkosten, Risiken und Verhandlungsschreiben aus Link oder PDF. Ohne Abo, Exposé-Check kostenlos.`,
    canonical: 'https://immopruef.de/',
    type: 'website',
    jsonLd: [
      organizationSchema(),
      webSiteSchema(),
      productSchema(),
      faqSchema(FAQS.map(f => ({ question: f.q, answer: f.a }))),
    ],
  })
  const formRef = useRef<HTMLDivElement>(null)
  const scrollToForm = () => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })

  // Links wie /#analyse-form direkt zum Formular führen. /#analyse-premium wählt dort gleich den Premium-Report,
  // /#analyse-upload das Hochladen (kommt aus der Browser-Erweiterung auf Seiten von Maklern).
  useEffect(() => {
    if (/^#(?:analyse-|angebot=)/.test(window.location.hash)) {
      const t = setTimeout(() => formRef.current?.scrollIntoView({ block: 'start' }), 150)
      return () => clearTimeout(t)
    }
  }, [])
  // Zurück von der Bezahlseite: Die Eingaben von eben stehen wieder im Formular. Ihr Pfeil führt an den Anfang
  // der Seite, deshalb der Sprung zur Zahlungsart. Nach „Zurück“ im Browser steht die Seite schon richtig.
  const [perPfeil] = useState(() => vonDerKasseZurueck(window.location.search))
  const [vorher] = useState(() => {
    const [aufruf] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
    return vonDerKasseZurueck(window.location.search, aufruf?.type) ? gemerktesFormular() : null
  })
  const zahlungRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!perPfeil || !vorher) return
    const t = setTimeout(() => (vorher.eingabe === 'upload'
      ? formRef.current?.scrollIntoView({ block: 'start' }) // die Dateien muss man neu auswählen
      : zahlungRef.current?.scrollIntoView({ block: 'center' })), 150)
    return () => clearTimeout(t)
  }, [perPfeil, vorher])
  const [zahlungsart, setZahlungsart] = useState<Wahl>(vorher?.zahlungsart ?? 'andere')
  const [pkg, setPkg] = useState<Package>(() => vorher?.paket ?? (window.location.hash === '#analyse-premium' ? 'premium' : 'single'))
  const [urls, setUrls] = useState<string[]>(() => vorher?.links ?? [linkAusAdresse()])
  const [errors, setErrors] = useState<string[]>([])
  // Eingabeweg: Portal-Link oder hochgeladenes Exposé (PDF/Fotos) — Upload nur bei 1-Objekt-Paketen
  const [inputMode, setInputMode] = useState<'link' | 'upload'>(() => vorher?.eingabe ?? (window.location.hash === '#analyse-upload' ? 'upload' : 'link'))
  const [files, setFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState('')
  const [uploading, setUploading] = useState(false)
  // Optionale Käuferangaben → persönliches Szenario + Stresstest auf echter Basis
  const [eigenkapital, setEigenkapital] = useState(vorher?.eigenkapital ?? '')
  const [haushaltsnetto, setHaushaltsnetto] = useState(vorher?.haushaltsnetto ?? '')
  const [nutzung, setNutzung] = useState<'' | 'selbstnutzung' | 'vermietung'>(vorher?.nutzung ?? '')
  const [showKaeufer, setShowKaeufer] = useState(Boolean(eigenkapital || haushaltsnetto || nutzung))
  const parseEuro = (s: string): number | null => {
    const n = parseFloat(s.replace(/[^\d,]/g, '').replace(',', '.'))
    return Number.isFinite(n) && n > 0 ? Math.round(n) : null
  }
  const options = {
    makleranschreiben: true,
    verhandlungstipps: true,
    risiken: true,
    eigenkapital: parseEuro(eigenkapital),
    haushaltsnetto: parseEuro(haushaltsnetto),
    nutzung: nutzung || null,
  }
  const [email, setEmail] = useState(vorher?.email ?? '')
  const [emailError, setEmailError] = useState('')
  const [agbAccepted, setAgbAccepted] = useState(false)
  const [widerrufAccepted, setWiderrufAccepted] = useState(false)
  const [consentError, setConsentError] = useState('')
  const [loading, setLoading] = useState(false)
  // „Zurück“ im Browser zeigt die Seite so, wie man sie verlassen hat, also mit gesperrtem Knopf.
  useEffect(() => {
    if (!loading) return
    const wiederDa = (e: PageTransitionEvent) => {
      if (!e.persisted) return
      setLoading(false)
      weg.zurueck()
    }
    window.addEventListener('pageshow', wiederDa)
    return () => window.removeEventListener('pageshow', wiederDa)
  }, [loading])
  const [globalError, setGlobalError] = useState('')
  // Zählt Klicks auf „Bestellen“ mit unvollständigem Formular: springt dann zum ersten offenen Feld.
  const [versuche, setVersuche] = useState(0)
  useEffect(() => {
    if (!versuche) return
    const feld = formRef.current?.querySelector<HTMLElement>('[data-offen="true"]')
    feld?.scrollIntoView({ block: 'center', behavior: 'smooth' })
    feld?.focus({ preventScroll: true })
  }, [versuche])

  const config = PACKAGE_CONFIG[pkg]
  const urlCount = config.urls
  const hasIs24 = inputMode === 'link' && urls.slice(0, urlCount).some((u) => /immobilienscout24\./i.test(u))

  const handlePackageChange = (newPkg: Package) => {
    setPkg(newPkg)
    const newCount = PACKAGE_CONFIG[newPkg].urls
    setUrls((prev) => {
      const updated = [...prev]
      while (updated.length < newCount) updated.push('')
      return updated.slice(0, newCount)
    })
    setErrors([])
    // Mehrere Immobilien gehen ausschließlich über Links
    if (newCount > 1) {
      setInputMode('link')
      setFileError('')
    }
  }

  const validateEmail = (value: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
  }

  // Wie weit kommt jemand, und woran hakt es? Gezählt wird nur der Schritt, nie die Eingabe (lib/bestellweg.ts).
  const links = urls.slice(0, urlCount)
  const angaben = {
    inserat: inputMode === 'upload' ? (files.length > 0 ? 'upload' as const : null)
      : links.every(isValidPropertyUrl) ? (hasIs24 ? 'is24' as const : 'link' as const) : null,
    email: validateEmail(email.trim()),
    zustimmung: agbAccepted && widerrufAccepted,
  }
  useBestellweg(formRef, angaben, perPfeil || vorher !== null)
  // Einen Link, den wir nicht lesen können, meldet das Formular erst beim Klick auf „Bestellen“. Manche gehen vorher.
  const fremderLink = inputMode === 'link' ? links.find((u) => u.trim() && !isValidPropertyUrl(u)) : undefined
  useEffect(() => {
    if (!fremderLink) return
    const t = setTimeout(() => weg.hindernis('fremder-link'), 3000) // erst wenn niemand mehr tippt
    return () => clearTimeout(t)
  }, [fremderLink])

  const validate = (): boolean => {
    const newErrors: string[] = []
    let valid = true

    // Validate email
    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setEmailError('Bitte eine E-Mail-Adresse eingeben.')
      valid = false
    } else if (!validateEmail(trimmedEmail)) {
      setEmailError('Bitte eine gültige E-Mail-Adresse eingeben.')
      valid = false
    } else {
      setEmailError('')
    }

    // Validate input (Link ODER Datei-Upload)
    if (inputMode === 'upload') {
      if (files.length === 0) {
        setFileError('Bitte ein Exposé-PDF oder Fotos hochladen.')
        valid = false
      } else {
        setFileError('')
      }
    } else {
      for (let i = 0; i < urlCount; i++) {
        const url = urls[i]?.trim() || ''
        if (!url) {
          newErrors[i] = 'Bitte einen Link eingeben.'
          valid = false
        } else if (!isValidPropertyUrl(url)) {
          newErrors[i] = 'Dieses Portal können wir nicht automatisch lesen. Laden Sie das Exposé stattdessen als PDF oder Foto hoch.'
          valid = false
        } else {
          newErrors[i] = ''
        }
      }
      setErrors(newErrors)
    }

    // Validate consents
    if (!agbAccepted || !widerrufAccepted) {
      setConsentError('Bitte bestätigen Sie beide Zustimmungen, um fortzufahren.')
      valid = false
    } else {
      setConsentError('')
    }

    return valid
  }

  const handleSubmit = async () => {
    setGlobalError('')
    if (!validate()) {
      setVersuche((v) => v + 1)
      track('bestellung_unvollstaendig', WEG)
      fehlendes(angaben, { inserat: links.some((u) => u.trim()), email: email.trim() !== '' }).forEach(weg.hindernis)
      return
    }
    if (angaben.inserat) weg.geklickt(angaben.inserat)

    setLoading(true)
    let scheitertAn: Hindernis = 'kasse-gescheitert'
    try {
      const consents = {
        agbAccepted,
        widerrufWaived: widerrufAccepted,
        timestamp: new Date().toISOString(),
      }

      let checkoutUrl: string
      if (inputMode === 'upload') {
        // Erst Dateien in den Storage laden, dann Checkout mit den Pfaden starten
        setUploading(true)
        scheitertAn = 'hochladen-gescheitert'
        let paths: string[]
        try {
          paths = await uploadExposeFiles(files)
        } finally {
          setUploading(false)
        }
        scheitertAn = 'kasse-gescheitert'
        checkoutUrl = await startCheckout([], options, pkg, email.trim(), consents, zahlungsart, paths)
      } else {
        checkoutUrl = await startCheckout(urls.slice(0, urlCount).map(normalizePropertyUrl), options, pkg, email.trim(), consents, zahlungsart)
      }
      formularMerken({ paket: pkg, links: urls, eingabe: inputMode, email, eigenkapital, haushaltsnetto, nutzung, zahlungsart })
      if (angaben.inserat) weg.kasse(angaben.inserat, zahlungsart)
      window.location.href = checkoutUrl
    } catch (err) {
      weg.hindernis(scheitertAn)
      setGlobalError(err instanceof Error && err.message && !err.message.startsWith('HTTP')
        ? err.message
        : 'Verbindungsfehler. Bitte erneut versuchen.')
      setLoading(false)
    }
  }

  const inputFilled = inputMode === 'upload'
    ? files.length > 0
    : urls.slice(0, urlCount).every((u) => u.trim().length > 0)

  const offeneZustimmungen = [agbAccepted, widerrufAccepted].filter((z) => !z).length
  const fehlt = [
    inputFilled ? '' : inputMode === 'upload' ? 'Exposé als PDF oder Fotos' : urlCount > 1 ? `${urlCount} Links zu Inseraten` : 'Link zum Inserat',
    email.trim() ? '' : 'E-Mail-Adresse',
    offeneZustimmungen === 2 ? 'beide Zustimmungen' : offeneZustimmungen === 1 ? 'zweite Zustimmung' : '',
  ].filter(Boolean)

  const ctaLabel =
    pkg === 'premium'
      ? `Kostenpflichtig bestellen — Premium-Report (${config.price})`
      : pkg === 'single'
      ? `Kostenpflichtig bestellen (${config.price})`
      : `Kostenpflichtig bestellen — ${config.urls} Analysen (${config.price})`

  return (
    <>
      {/* Hero zuerst: Erstbesucher sollen das Produkt verstehen, bevor sie die
          Kasse sehen (Audit-Befund: Formular vor H1 wirkte wie Kasse ohne Kontext). */}
      <HeroSection onCta={scrollToForm} />

      <div className="text-center mb-6 mt-2">
        <h2 className="font-display text-2xl font-medium text-green leading-tight mb-1">
          Analyse starten
        </h2>
        <p className="text-ink-light text-sm">
          Ergebnis per E-Mail, meist innerhalb von 30 Minuten
        </p>
        <p className="text-[12px] text-green/90 font-medium mt-1.5">
          Käuferseitig · keine Makler-Leads · keine Werbeanrufe
        </p>
        {/* Art. 50 Abs. 1 u. 5 KI-VO: Hinweis auf das KI-System spätestens bei der
            ersten Interaktion — also vor der Bestellung, nicht erst im Ergebnis. */}
        <p className="text-[12px] text-ink-light mt-1.5">
          Die Analyse wird von einem KI-System erstellt.{' '}
          <a href="/ki-transparenz" className="underline hover:text-green transition-colors">
            Wie wir KI einsetzen
          </a>
        </p>
      </div>

      <div ref={formRef} id="analyse-form" className="scroll-mt-20 bg-white border border-ink/20 rounded-xl p-6 shadow-sm">
        {urlCount === 1 && (
          <div className="mb-4 grid grid-cols-2 gap-1 bg-cream border border-ink/15 rounded-lg p-1" role="tablist" aria-label="Eingabeart">
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === 'link'}
              onClick={() => { setInputMode('link'); setFileError('') }}
              className={`py-2 rounded-md text-[13px] font-medium transition-colors ${
                inputMode === 'link' ? 'bg-white text-green shadow-sm border border-ink/10' : 'text-ink-light hover:text-ink-mid'
              }`}
            >
              Link zum Inserat
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={inputMode === 'upload'}
              onClick={() => { setInputMode('upload'); setErrors([]) }}
              className={`py-2 rounded-md text-[13px] font-medium transition-colors ${
                inputMode === 'upload' ? 'bg-white text-green shadow-sm border border-ink/10' : 'text-ink-light hover:text-ink-mid'
              }`}
            >
              PDF / Fotos hochladen
            </button>
          </div>
        )}

        {inputMode === 'upload' && urlCount === 1 ? (
          <ExposeUploadInput files={files} onChange={setFiles} error={fileError} onAbgelehnt={() => weg.hindernis('datei-abgelehnt')} />
        ) : (
          <UrlInputGroup
            urls={urls}
            onChange={(u) => { setUrls(u); setErrors([]) }}
            errors={errors}
            count={urlCount}
            onUpload={() => { setInputMode('upload'); setErrors([]) }}
          />
        )}

        <div className="mt-6" />
        <PricingToggle selected={pkg} onChange={handlePackageChange} />

        <div className="mb-4">
          <label htmlFor="bestell-email" className="block text-[13px] font-medium text-ink-mid mb-1.5">
            E-Mail-Adresse <span className="text-ink-light font-normal">— Ihre Analyse wird an diese Adresse gesendet</span>
          </label>
          <input
            id="bestell-email"
            type="email"
            autoComplete="email"
            aria-invalid={emailError ? true : undefined}
            aria-describedby={emailError ? 'bestell-email-fehler' : undefined}
            data-offen={Boolean(emailError)}
            value={email}
            onChange={(e) => { setEmail(e.target.value); setEmailError('') }}
            placeholder="ihre@email.de"
            className={`w-full border rounded-lg px-3.5 py-2.5 text-sm bg-cream placeholder:text-ink-light focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-colors ${
              emailError ? 'border-red-400 bg-red-50/50' : 'border-ink/20'
            }`}
          />
          {emailError && (
            <p id="bestell-email-fehler" className="text-red-700 text-xs mt-1">{emailError}</p>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-[12px] text-ink-light">
          <span className="inline-flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-green" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
            Makleranschreiben
          </span>
          <span className="inline-flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-green" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
            Verhandlungstipps
          </span>
          <span className="inline-flex items-center gap-1">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-green" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
            Risikohinweise
          </span>
          <span className="text-ink-light">— immer enthalten</span>
        </div>

        {hasIs24 && (
          <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 text-[12.5px] text-amber-900 leading-relaxed">
            <span className="font-medium">Hinweis zu ImmoScout24:</span> Das Portal blockiert automatische Abrufe häufig; die Analyse muss das Exposé dann über die Web-Suche rekonstruieren und kann lückenhafter ausfallen.
            {urlCount === 1
              ? <> Für das beste Ergebnis: Exposé im Browser als PDF speichern (Drucken → „Als PDF speichern“) und oben über <span className="font-medium">Upload</span> einreichen.</>
              : <> Für das beste Ergebnis bei einzelnen Objekten: Exposé als PDF speichern und als Einzel-Analyse über „Upload“ einreichen.</>}
          </div>
        )}

        {/* Optionale Käuferangaben: machen Finanzierung und Stresstest persönlich */}
        <div className="mt-4 border border-ink/10 rounded-lg">
          <button
            type="button"
            onClick={() => setShowKaeufer((v) => !v)}
            aria-expanded={showKaeufer}
            className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left text-[13px] text-ink-mid hover:text-ink transition-colors"
          >
            <span><span className="font-medium text-ink">Optional:</span> Ihre Angaben für ein persönliches Finanzierungsszenario</span>
            <span aria-hidden="true" className="text-ink-light">{showKaeufer ? '−' : '+'}</span>
          </button>
          {showKaeufer && (
            <div className="px-4 pb-4 grid sm:grid-cols-3 gap-3">
              <label className="block text-[12px] text-ink-mid">
                Eigenkapital (€)
                <input
                  type="text" inputMode="numeric" value={eigenkapital} onChange={(e) => setEigenkapital(e.target.value)}
                  placeholder="z. B. 60.000"
                  className="mt-1 w-full border border-ink/20 rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-green"
                />
              </label>
              <label className="block text-[12px] text-ink-mid">
                Haushaltsnetto / Monat (€)
                <input
                  type="text" inputMode="numeric" value={haushaltsnetto} onChange={(e) => setHaushaltsnetto(e.target.value)}
                  placeholder="z. B. 4.200"
                  className="mt-1 w-full border border-ink/20 rounded-lg px-3 py-2 text-sm text-ink focus:outline-none focus:border-green"
                />
              </label>
              <label className="block text-[12px] text-ink-mid">
                Geplante Nutzung
                <select
                  value={nutzung} onChange={(e) => setNutzung(e.target.value as '' | 'selbstnutzung' | 'vermietung')}
                  className="mt-1 w-full border border-ink/20 rounded-lg px-3 py-2 text-sm text-ink bg-white focus:outline-none focus:border-green"
                >
                  <option value="">Keine Angabe</option>
                  <option value="selbstnutzung">Selbst bewohnen</option>
                  <option value="vermietung">Vermieten</option>
                </select>
              </label>
              <p className="sm:col-span-3 text-[11px] text-ink-light leading-snug">
                Ohne Angaben rechnet die Analyse mit Standard-Eigenkapitalquoten (10/20/30 %) und einem Beispielhaushalt. Mit Angaben erhalten Sie ein viertes Szenario „Ihr Szenario“ und einen Stresstest auf Basis Ihres Einkommens. Die Werte werden nur für diese Analyse verwendet.
              </p>
            </div>
          )}
        </div>

        <div ref={zahlungRef} className="mt-5">
          <Zahlungsart wahl={zahlungsart} onChange={setZahlungsart} />
        </div>

        {globalError && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-red-800 text-[13px]">
            {globalError}
          </div>
        )}

        {/* Legal consents — Pflicht vor Checkout */}
        <div className="mt-5 space-y-2.5 text-[12px] text-ink-mid leading-snug">
          <label className="flex items-start gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              data-offen={Boolean(consentError) && !agbAccepted}
              checked={agbAccepted}
              onChange={(e) => { setAgbAccepted(e.target.checked); setConsentError('') }}
              className="w-4 h-4 accent-green cursor-pointer mt-0.5 shrink-0"
              aria-describedby="agb-label"
            />
            <span id="agb-label">
              Ich habe die{' '}
              <a href="/agb" target="_blank" rel="noopener noreferrer" className="text-green hover:text-green-mid underline">AGB</a>
              {' '}und die{' '}
              <a href="/widerruf" target="_blank" rel="noopener noreferrer" className="text-green hover:text-green-mid underline">Widerrufsbelehrung</a>
              {' '}gelesen und akzeptiere sie.
            </span>
          </label>
          <label className="flex items-start gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              data-offen={Boolean(consentError) && !widerrufAccepted}
              checked={widerrufAccepted}
              onChange={(e) => { setWiderrufAccepted(e.target.checked); setConsentError('') }}
              className="w-4 h-4 accent-green cursor-pointer mt-0.5 shrink-0"
              aria-describedby="widerruf-label"
            />
            <span id="widerruf-label">
              Ich stimme ausdrücklich zu, dass die Analyse unmittelbar nach der Zahlung
              erstellt wird, und bestätige meine Kenntnis, dass ich damit mein
              Widerrufsrecht verliere (§ 356 Abs. 5 BGB).
            </span>
          </label>
          {consentError && (
            <p className="text-red-700 text-xs pl-6">{consentError}</p>
          )}
        </div>

        {/* Der Knopf bleibt klickbar: ein grauer Knopf sagt niemandem, was noch fehlt. */}
        {versuche > 0 && fehlt.length > 0 && (
          <p role="alert" className="mt-4 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2.5 text-[13px] text-amber-900">
            <span className="font-medium">Bitte noch ergänzen:</span> {fehlt.join(', ')}
          </p>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          disabled={loading}
          className={`mt-4 w-full bg-green text-cream py-3 ${pkg === 'single' ? '' : 'px-4 text-balance'} rounded-lg font-medium text-sm flex items-center justify-center gap-2 transition-colors hover:bg-green-mid active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {loading ? (
            <>
              <span className="w-4 h-4 border-2 border-cream/30 border-t-cream rounded-full animate-spin" />
              {uploading ? 'Dateien werden hochgeladen…' : 'Weiterleitung zur Bezahlung…'}
            </>
          ) : (
            <>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" className="shrink-0" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
              {ctaLabel}
            </>
          )}
        </button>

        <p className="text-[12px] text-ink-mid text-center mt-3">
          Einmalzahlung. Kein Abo, kein Konto.
        </p>
        <p className="text-[11px] text-ink-light text-center mt-2">
          Mit Ihrer Bestellung erklären Sie sich mit unserer{' '}
          <a href="/datenschutz" target="_blank" rel="noopener noreferrer" className="underline hover:text-ink-mid">Datenschutzerklärung</a>
          {' '}einverstanden.
        </p>
      </div>

      <FeatureGrid />

      <AnalysisPreview />

      <FAQ />

      <Themen />

      <BlogPreview />
    </>
  )
}
