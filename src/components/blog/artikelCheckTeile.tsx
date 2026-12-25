// Gemeinsame Bausteine der kleinen Rechner und Textvorlagen in den Ratgeberartikeln.
import { useId, useState, type ReactNode } from 'react'
import { PREIS } from '../../lib/preise'
import { track } from '../../lib/track'

/** Werte stehen hinter dem #, werden also nie an den Server übertragen. */
const zumCheck = (werte: Record<string, string | number>) => {
  const p = new URLSearchParams(Object.entries(werte).map(([k, v]) => [k, String(v)])).toString()
  return `/kostenloser-expose-check${p ? `#${p}` : ''}`
}

export function Chip({ aktiv, onClick, children }: { aktiv: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={aktiv}
      onClick={onClick}
      className={`px-3.5 py-2 rounded-lg text-sm font-medium border transition-colors ${aktiv ? 'bg-green text-cream border-green' : 'bg-white text-ink-mid border-ink/15 hover:border-green/50'}`}
    >
      {children}
    </button>
  )
}

/** Eine Auswahl aus mehreren Möglichkeiten, mit sichtbarer Beschriftung */
export function Auswahl<T extends string | number>({ titel, wert, moeglich, onChange }: {
  titel: string; wert?: T; moeglich: { id: T; label: string }[]; onChange: (wert: T) => void
}) {
  return (
    <fieldset className="mt-4 first-of-type:mt-0">
      <legend className="text-[13px] font-medium text-ink-mid mb-1.5">{titel}</legend>
      <div className="flex flex-wrap gap-2">
        {moeglich.map((m) => (
          <Chip key={m.id} aktiv={wert === m.id} onClick={() => onChange(m.id)}>{m.label}</Chip>
        ))}
      </div>
    </fieldset>
  )
}

/** Liste zum Abhaken mit zwei Antworten je Punkt. Ein zweiter Klick nimmt die Antwort zurück. */
export function Abhakliste<P extends { id: string }, A extends string>({ punkte, name, antworten, stand, onChange, children }: {
  punkte: P[]
  name: (punkt: P) => string
  antworten: { id: A; label: string }[]
  stand: Partial<Record<string, A>>
  onChange: (stand: Partial<Record<string, A>>) => void
  children: (punkt: P) => ReactNode
}) {
  return (
    <ul>
      {punkte.map((p) => (
        <li key={p.id} className="py-3.5 border-b border-ink/10 first:pt-0 sm:flex sm:items-center sm:justify-between sm:gap-5">
          <div className="mb-2.5 sm:mb-0">{children(p)}</div>
          <div role="group" aria-label={name(p)} className="flex gap-2 shrink-0">
            {antworten.map((a) => (
              <Chip key={a.id} aktiv={stand[p.id] === a.id} onClick={() => onChange({ ...stand, [p.id]: stand[p.id] === a.id ? undefined : a.id })}>
                {a.label}
              </Chip>
            ))}
          </div>
        </li>
      ))}
    </ul>
  )
}

export function Textfeld({ label, wert, onChange, platzhalter }: {
  label: string; wert: string; onChange: (wert: string) => void; platzhalter: string
}) {
  const id = useId()
  return (
    <div className="mt-4">
      <label htmlFor={id} className="block text-[13px] font-medium text-ink-mid mb-1.5">{label}</label>
      <input
        id={id}
        type="text"
        maxLength={80}
        value={wert}
        onChange={(e) => onChange(e.target.value)}
        placeholder={platzhalter}
        className="w-full border border-ink/20 rounded-lg px-3.5 py-2.5 text-sm bg-cream focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-colors"
      />
    </div>
  )
}

/** Das wichtigste Ergebnis, groß und mit einem erklärenden Satz */
export function Ergebnis({ label, wert, farbe = 'text-ink', children }: {
  label: string; wert: string; farbe?: string; children?: ReactNode
}) {
  return (
    <div className="mt-4 bg-cream rounded-lg p-4">
      <div className="text-[13px] text-ink-mid">{label}</div>
      <div className={`font-display text-2xl font-semibold tabular-nums ${farbe}`}>{wert}</div>
      {children && <p className="text-sm text-ink-mid leading-relaxed mt-1">{children}</p>}
    </div>
  )
}

/** Vorschau eines Textes mit Kopierknopf. Steht der Text schon auf der Seite, reicht der Knopf. */
export function KopierText({ text, betreff, knopf, vorschau = true }: { text: string; betreff?: string; knopf: string; vorschau?: boolean }) {
  const [kopiert, setKopiert] = useState<{ text: string; ok: boolean } | null>(null)
  // Nach jeder Änderung am Text gilt die alte Meldung nicht mehr
  const stand = kopiert?.text === text ? kopiert : null

  const kopieren = async () => {
    track('artikel_rechner')
    try {
      await navigator.clipboard.writeText(text)
      setKopiert({ text, ok: true })
    } catch {
      setKopiert({ text, ok: false })
    }
  }

  return (
    <>
      {vorschau && <div className="mt-4 bg-cream rounded-lg p-4 text-sm text-ink leading-relaxed">
        {betreff && <p className="break-words mb-3"><span className="text-ink-mid">Betreff:</span> {betreff}</p>}
        <p className="whitespace-pre-line break-words">{text}</p>
      </div>}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mt-3">
        <button type="button" onClick={() => void kopieren()} className="border border-green text-green font-medium text-sm px-5 py-2.5 rounded-lg hover:bg-green/5 transition-colors">
          {knopf}
        </button>
        <span role="status" className="text-sm text-ink-mid">
          {stand?.ok === true && 'Kopiert. Jetzt nur noch einfügen.'}
          {stand?.ok === false && 'Das hat nicht geklappt. Bitte markieren Sie den Text und kopieren Sie ihn von Hand.'}
        </span>
      </div>
    </>
  )
}

/** Ohne `frage` ist es der zweite Rechner im selben Artikel: Die Links zum Check stehen dann schon unter dem ersten. */
export function Rahmen({ titel, einleitung, children, frage, werte = {} }: {
  titel: string; einleitung: ReactNode; children: ReactNode; frage?: string; werte?: Record<string, string | number>
}) {
  const id = useId()
  const Titel = frage ? 'h2' : 'h3'
  return (
    <section aria-labelledby={id} className="werkzeug mb-8 bg-white border border-gold/40 rounded-xl p-5 shadow-sm">
      <Titel id={id} className="font-display text-xl font-semibold text-ink leading-snug mb-1">{titel}</Titel>
      <p className="text-ink-mid text-sm leading-relaxed mb-4">{einleitung}</p>
      {children}
      {frage && (
        <div className="mt-4 pt-4 border-t border-ink/10">
          <p className="text-sm text-ink leading-relaxed mb-3">{frage}</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <a
              href={zumCheck(werte)}
              onClick={() => track('artikel_zum_check')}
              className="inline-block bg-green text-cream font-medium text-sm px-5 py-2.5 rounded-lg hover:bg-green-mid transition-colors"
            >
              Kostenlos weiterprüfen
            </a>
            <a
              href="/expose-pruefen-lassen"
              onClick={() => track('artikel_zur_analyse')}
              className="text-sm text-green underline underline-offset-2 hover:text-green-mid"
            >
              Exposé auswerten lassen, ab {PREIS.einzel}
            </a>
          </div>
        </div>
      )}
    </section>
  )
}

/** Kleine Erläuterung unter den Ergebnissen */
export function Hinweis({ children }: { children: ReactNode }) {
  return <p className="text-[13px] text-ink-mid leading-relaxed mt-3">{children}</p>
}
