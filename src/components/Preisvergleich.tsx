// Vergleicht den Preis je m² eines Angebots mit dem, was Käufer in der Region bezahlt haben.
import { ARTEN, inselhinweis, spanne, type Art, type Region } from '../lib/landkreise'
import { jeQm } from '../lib/orte'
import { Auswahl, Ergebnis } from './blog/artikelCheckTeile'
import { Field } from './calcUi'

export default function Preisvergleich({ region, art, setArt, preis, setPreis, flaeche, setFlaeche }: {
  region: Region | null; art: Art; setArt: (a: Art) => void
  preis: number; setPreis: (n: number) => void; flaeche: number; setFlaeche: (n: number) => void
}) {
  const angebot = Math.round(preis / flaeche)
  const { mehrere } = ARTEN.find((a) => a.id === art)!
  const s = region && spanne(region[art], art)
  const prozent = (grenze: number) => Math.round(Math.abs(angebot / grenze - 1) * 100)
  const drueber = !!s?.bis && angebot > s.bis
  const drunter = !!s && angebot < s.von
  return (
    <>
      <Auswahl titel="Was wird angeboten?" wert={art} moeglich={ARTEN.map((a) => ({ id: a.id, label: a.name }))} onChange={setArt} />
      <div className="grid sm:grid-cols-2 gap-4 mt-4">
        <Field label="Kaufpreis" value={preis} onChange={setPreis} suffix="€" min={1000} max={50_000_000} step={5000} />
        <Field label="Wohnfläche" value={flaeche} onChange={setFlaeche} suffix="m²" min={10} max={2000} />
      </div>
      <Ergebnis label="Das Angebot kostet" wert={jeQm(angebot)}>
        {!region && 'Wählen Sie oben eine Region, dann sehen Sie, was Käufer dort im Durchschnitt bezahlt haben.'}
        {region && !s && 'Für diese Region liegt kein Wert vor.'}
        {s && (
          <>
            {`Der Durchschnitt für ${mehrere} liegt in dieser Region ${s.von ? 'zwischen ' + s.text.replace(' bis ', ' und ') : s.text}. `.replace(/zwischen (über)/, '$1')}
            {drueber && <><strong className="text-ink">Das Angebot liegt {prozent(s.bis!)}&nbsp;% über {s.von ? 'der oberen Grenze' : 'dieser Grenze'}.</strong></>}
            {drunter && <><strong className="text-ink">Das Angebot liegt {prozent(s.von)}&nbsp;% unter {s.bis ? 'der unteren Grenze' : 'dieser Grenze'}.</strong></>}
            {!drueber && !drunter && (s.bis
              ? <strong className="text-ink">Das Angebot liegt genau in diesem Bereich.</strong>
              : 'Eine obere Grenze nennt der Bericht nicht. Ob das Angebot teuer ist, lässt sich daran also nicht ablesen.')}
          </>
        )}
      </Ergebnis>
      {s && (
        <p className="text-sm text-ink-mid leading-relaxed mt-3">
          {drueber && 'Das kann an einer guten Lage, einem großen Grundstück oder einer frischen Sanierung liegen. Lassen Sie sich den Grund zeigen. Fehlt er, haben Sie einen Ansatz für die Preisverhandlung.'}
          {drunter && 'Ein niedriger Preis hat oft einen Grund. Fragen Sie nach Sanierungsbedarf, Erbbaurecht, bestehenden Mietverträgen und Einträgen im Grundbuch.'}
          {!drueber && !drunter && 'Prüfen Sie jetzt Zustand und genaue Lage. Innerhalb eines Landkreises liegen zwischen Kreisstadt und Dorf oft große Unterschiede.'}
          {inselhinweis(region) && ` ${inselhinweis(region)}`}
        </p>
      )}
    </>
  )
}
