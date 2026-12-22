// Werkzeug im Glossar: Text aus einem Angebot einfügen, Klartext lesen. Nichts verlässt den Browser.
import { useId, useRef, useState } from 'react'
import { uebersetze } from '../../lib/maklersprache'
import Klartext from '../check/Klartext'
import { mitZaehlung } from './artikelCheckHilfen'
import { KopierText, Rahmen } from './artikelCheckTeile'

const BEISPIEL = 'Gepflegtes Reihenhaus mit viel Potenzial in ruhiger und dennoch verkehrsgünstiger Lage. Das Bad versprüht den Charme der 70er Jahre. Hobbyraum im Keller, ausbaufähiges Dachgeschoss. 389.000 € VB, sofort bezugsfrei für Schnellentschlossene.'

export default function MaklerUebersetzer() {
  const id = useId()
  const feld = useRef<HTMLTextAreaElement>(null)
  const [text, setText] = useState(BEISPIEL)
  const beispiel = text === BEISPIEL
  const floskeln = uebersetze(text)

  return (
    <Rahmen
      titel="Maklersprache übersetzen"
      einleitung="Fügen Sie den Text aus einem Angebot ein. Darunter steht, was hinter den Floskeln stecken kann. Der Text bleibt in Ihrem Browser."
      frage="Der kostenlose Exposé-Check liest auch den Rest des Angebots: Preis im Vergleich, fehlende Angaben und Nebenkosten."
    >
      <label htmlFor={id} className="block text-[13px] font-medium text-ink-mid mb-1.5">{beispiel ? 'Beispiel, frei erfunden' : 'Text aus dem Angebot'}</label>
      <textarea
        id={id}
        ref={feld}
        rows={5}
        maxLength={80000}
        value={text}
        onChange={(e) => mitZaehlung(setText)(e.target.value)}
        className="w-full border border-ink/20 rounded-lg px-3.5 py-3 text-base sm:text-sm leading-relaxed bg-cream focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-colors"
      />
      {text && (
        <button type="button" onClick={() => { setText(''); feld.current?.focus() }} className="mt-1 py-1 text-sm text-green underline underline-offset-2 hover:text-green-mid">
          {beispiel ? 'Beispiel löschen und eigenen Text einfügen' : 'Text löschen'}
        </button>
      )}

      <div role="status" className="mt-4">
        {floskeln.length > 0 && <p className="font-medium text-ink text-sm mb-3">{floskeln.length === 1 ? 'Eine Floskel' : `${floskeln.length} Floskeln`} im Klartext</p>}
        {floskeln.length === 0 && text.trim().length > 20 && <p className="text-sm text-ink-mid">Keine bekannte Floskel gefunden. Umso besser: Dann stehen dort vor allem Fakten.</p>}
      </div>
      <Klartext floskeln={floskeln} />
      {!beispiel && floskeln.length > 0 && (
        <KopierText
          vorschau={false}
          text={`${floskeln.map((f) => `„${f.zitat}“\n${f.klartext}`).join('\n\n')}\n\nÜbersetzt mit https://immopruef.de/blog/maklersprache-glossar`}
          knopf="Klartext kopieren"
        />
      )}
    </Rahmen>
  )
}
