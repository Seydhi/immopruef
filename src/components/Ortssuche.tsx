import { useId, useState } from 'react'

/** Suchfeld für Orte oder Landkreise. Die Treffer stehen als Knöpfe darunter, Enter nimmt den ersten. */
export default function Ortssuche<T>({ label, platzhalter, suche, schluessel, name, onWahl, leer }: {
  label: string
  platzhalter: string
  suche: (text: string) => T[]
  schluessel: (t: T) => string
  name: (t: T) => string
  onWahl: (t: T) => void
  leer: string
}) {
  const id = useId()
  const [text, setText] = useState('')
  const treffer = suche(text)
  const waehle = (t: T) => { onWahl(t); setText('') }
  return (
    <div>
      <label htmlFor={id} className="block text-[13px] font-medium text-ink-mid mb-1.5">{label}</label>
      <input
        id={id}
        type="search"
        autoComplete="off"
        value={text}
        placeholder={platzhalter}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && treffer[0]) { e.preventDefault(); waehle(treffer[0]) } }}
        className="w-full border border-ink/20 rounded-lg px-3.5 py-2.5 text-base bg-cream focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-colors"
      />
      <div role="status">
        {text.trim() && (treffer.length ? (
          <ul className="flex flex-wrap gap-2 mt-2">
            {treffer.map((t) => (
              <li key={schluessel(t)}>
                <button type="button" onClick={() => waehle(t)} className="px-3.5 py-2 rounded-lg text-sm text-left font-medium border bg-white text-green border-green/40 hover:border-green transition-colors">
                  {name(t)}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-[13px] text-ink-mid mt-2">{leer}</p>
        ))}
      </div>
    </div>
  )
}
