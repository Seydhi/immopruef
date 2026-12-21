import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { ohneSchraegstrich, seiteZu } from './seiten'
import './index.css'

// Nach einem Update liegen die alten Seitendateien nicht mehr auf dem Server. Wer noch ein altes
// Fenster offen hat, bekommt beim nächsten Klick die neue Version statt einer Fehlermeldung.
window.addEventListener('vite:preloadError', (e) => {
  const [aufruf] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[]
  if (aufruf?.type === 'reload') return // schon neu geladen, nicht im Kreis laden
  e.preventDefault()
  window.location.reload()
})

const starte = () =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  )

// Erst die Seite holen, dann anzeigen (siehe lib/seite.ts). Bis dahin steht der vorgerenderte Text.
const pfad = ohneSchraegstrich(window.location.pathname)
const bestellung = pfad === '/' && /[?&](session_id|result)=/.test(window.location.search)
const erste = bestellung ? null : seiteZu(pfad)
if (erste) erste.laden().then(starte, starte)
else starte()
