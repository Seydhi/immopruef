// Checkliste Eigentumswohnung zum Abhaken: Aus allem, was offen ist, entsteht die Nachricht an den Makler
import { useState } from 'react'
import { WOHNUNGSPUNKTE, WOHNUNGSTEILE, type Wohnungspunkt } from '../../lib/wohnungspunkte'
import { zahlMitEinheit } from '../../lib/text'
import { track } from '../../lib/track'
import { mitZaehlung } from './artikelCheckHilfen'
import { Abhakliste, Ergebnis, KopierText, Rahmen, Textfeld } from './artikelCheckTeile'

type Antwort = 'gut' | 'offen'
const ANTWORTEN: { id: Antwort; label: string }[] = [{ id: 'gut', label: 'In Ordnung' }, { id: 'offen', label: 'Nachfragen' }]
const PDF = '/checklisten/checkliste-eigentumswohnung.pdf'

const nachricht = (wohnung: string, offen: Wohnungspunkt[]) => `Guten Tag,

zu der Wohnung „${wohnung}“ habe ich noch diese Fragen:

${offen.map((p) => `- ${p.frage}`).join('\n')}

Wenn etwas nicht vorliegt, genügt ein kurzer Hinweis.

Viele Grüße
[Name]`

export default function ArtikelCheckWohnung() {
  const [stand, setStand] = useState<Partial<Record<string, Antwort>>>({})
  const [titel, setTitel] = useState('')
  const wohnung = titel.trim() || '[Titel oder Adresse]'
  const offen = WOHNUNGSPUNKTE.filter((p) => stand[p.id] === 'offen')
  const geprueft = WOHNUNGSPUNKTE.filter((p) => stand[p.id]).length

  return (
    <Rahmen
      titel={`Checkliste Eigentumswohnung: ${WOHNUNGSPUNKTE.length} Punkte`}
      einleitung={(
        <>
          Tippen Sie bei jedem Punkt an, ob er passt. Aus allen offenen Punkten entsteht unten eine fertige Nachricht an den Makler. Lieber auf Papier?{' '}
          <a href={PDF} target="_blank" rel="noopener" onClick={() => track('artikel_rechner')} className="text-green underline underline-offset-2 hover:text-green-mid">
            Checkliste als PDF
          </a>{' '}
          (2 Seiten, kostenlos)
        </>
      )}
      frage="Preis, Monatsrate und fehlende Angaben prüft der kostenlose Check für Sie."
      werte={{ art: 'wohnung' }}
    >
      {WOHNUNGSTEILE.map((teil) => (
        <div key={teil.titel} className="mt-6">
          <h3 className="text-[15px] font-semibold text-green leading-snug mb-3">{teil.titel}</h3>
          <Abhakliste punkte={teil.punkte} name={(p) => p.name} antworten={ANTWORTEN} stand={stand} onChange={mitZaehlung(setStand)}>
            {(p) => (
              <>
                <p className="text-sm font-medium text-ink leading-snug">{WOHNUNGSPUNKTE.indexOf(p) + 1}. {p.name}</p>
                <p className="text-[13px] text-ink-mid leading-snug mt-0.5">{zahlMitEinheit(p.gut)}</p>
              </>
            )}
          </Abhakliste>
        </div>
      ))}

      <Ergebnis label="Ihr Stand" wert={`${geprueft} von ${WOHNUNGSPUNKTE.length} geprüft`} farbe={offen.length > 0 ? 'text-amber-800' : 'text-ink'}>
        {geprueft === 0
          ? 'Fangen Sie mit Preis, Wohnfläche und Hausgeld an. Das steht meist schon im Exposé.'
          : offen.length > 0
            ? `Offen: ${offen.map((p) => p.name).join(', ')}.`
            : 'Bisher ist nichts offen.'}
      </Ergebnis>

      {offen.length > 0 && (
        <>
          <Textfeld label="Titel oder Adresse der Wohnung" wert={titel} onChange={setTitel} platzhalter="z. B. 3-Zimmer-Wohnung, Lindenstraße 5" />
          <KopierText betreff={`Fragen zur Wohnung ${wohnung}`} text={nachricht(wohnung, offen)} knopf="Nachricht kopieren" />
        </>
      )}
    </Rahmen>
  )
}
