// Lage-Check im Artikel: zehn amtliche Karten öffnen, abhaken und eine Notiz mitnehmen
import { useState } from 'react'
import { LAGEKARTEN, type Lagekarte } from '../../lib/lagekarten'
import { zahlMitEinheit } from '../../lib/text'
import { track } from '../../lib/track'
import { mitZaehlung } from './artikelCheckHilfen'
import { Abhakliste, Ergebnis, Hinweis, KopierText, Rahmen, Textfeld } from './artikelCheckTeile'

type Befund = 'gut' | 'auffaellig'
const ANTWORTEN: { id: Befund; label: string }[] = [{ id: 'gut', label: 'Unauffällig' }, { id: 'auffaellig', label: 'Auffällig' }]

const themen = (karten: Lagekarte[]) => karten.map((k) => k.thema).join(', ')

function notiz(adresse: string, auffaellig: Lagekarte[], gut: Lagekarte[], offen: Lagekarte[]) {
  return [
    `Lage-Check: ${adresse.trim() || '[Adresse]'}`,
    auffaellig.length > 0 && `Auffällig:\n${auffaellig.map((k) => `- ${k.thema}: ${k.schritt}`).join('\n')}`,
    gut.length > 0 && `Unauffällig: ${themen(gut)}`,
    offen.length > 0 && `Noch offen: ${themen(offen)}`,
  ].filter(Boolean).join('\n\n')
}

export default function ArtikelCheckLage() {
  const [stand, setStand] = useState<Partial<Record<string, Befund>>>({})
  const [adresse, setAdresse] = useState('')
  const mit = (b?: Befund) => LAGEKARTEN.filter((k) => stand[k.id] === b)
  const [gut, auffaellig, offen] = [mit('gut'), mit('auffaellig'), mit()]
  const geprueft = gut.length + auffaellig.length

  return (
    <Rahmen
      titel="Lage-Check: zehn Karten zum Abhaken"
      einleitung="Öffnen Sie die Karten nacheinander und tippen Sie an, was Sie sehen. Am Ende haben Sie eine Notiz mit den nächsten Schritten."
      frage="Die Lage passt? Dann prüfen Sie den Rest des Angebots: Preis je Quadratmeter, Monatsrate und fehlende Angaben."
    >
      <Abhakliste punkte={LAGEKARTEN} name={(k) => k.thema} antworten={ANTWORTEN} stand={stand} onChange={mitZaehlung(setStand)}>
        {(k) => (
          <>
            <p className="text-sm font-medium text-ink leading-snug">{k.frage}</p>
            <a
              href={k.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('artikel_rechner')}
              className="inline-block py-1 text-sm text-green underline underline-offset-2 hover:text-green-mid"
            >
              {k.karte}
            </a>
            <p className="text-[13px] text-ink-mid leading-snug">{zahlMitEinheit(k.tipp)}</p>
          </>
        )}
      </Abhakliste>

      <Ergebnis label="Ihr Stand" wert={`${geprueft} von ${LAGEKARTEN.length} geprüft`} farbe={auffaellig.length > 0 ? 'text-amber-800' : 'text-ink'}>
        {geprueft === 0
          ? 'Fangen Sie mit Lärm und Hochwasser an. Beides lässt sich nach dem Kauf nicht ändern.'
          : auffaellig.length > 0
            ? `Auffällig: ${themen(auffaellig)}. Was Sie jetzt tun können, steht in der Notiz.`
            : 'Bisher ist nichts auffällig.'}
      </Ergebnis>

      {geprueft > 0 && (
        <>
          <Textfeld label="Adresse für die Notiz (bleibt auf Ihrem Gerät)" wert={adresse} onChange={setAdresse} platzhalter="Musterstraße 1, Musterstadt" />
          <KopierText text={notiz(adresse, auffaellig, gut, offen)} knopf="Notiz kopieren" />
        </>
      )}
      <Hinweis>Alle Karten sind kostenlos und kommen von Behörden. Einen Besuch vor Ort ersetzen sie nicht.</Hinweis>
    </Rahmen>
  )
}
