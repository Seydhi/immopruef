// Eckdaten eintragen oder berichtigen, gleich auf der Website und in der Browser-Erweiterung.
import { useState } from 'react'
import { HAUSARTEN, type Eingabe } from '../../lib/check'
import type { Hausart, Objekt } from '../../lib/expose'
import { GREST, MAKLER_DEFAULT, pct } from '../../lib/kaufnebenkosten'
import { Auswahl } from '../blog/artikelCheckTeile'
import { Field } from '../calcUi'

const NAME = 'block text-[13px] font-medium text-ink-mid mb-1.5'

/** Für einen neuen Text mit neuem key einsetzen: Das Baujahr merkt sich die Eingabe, solange getippt wird. */
export default function Eckdatenfelder({ e, makler, spalten = 'sm:grid-cols-2 gap-4', aendere }: {
  e: Eingabe
  /** Käuferanteil aus dem Angebot, sonst gilt der übliche Satz */
  makler?: number
  spalten?: string
  aendere: (teil: Partial<Eingabe>) => void
}) {
  const [baujahr, setBaujahr] = useState(e.baujahr ? String(e.baujahr) : '')
  const satz = makler || MAKLER_DEFAULT
  const tippe = (text: string) => {
    const ziffern = text.replace(/\D/g, ''), jahr = Number(ziffern)
    setBaujahr(ziffern)
    aendere({ baujahr: jahr >= 1500 && jahr <= 2040 ? jahr : undefined })
  }
  return (
    <>
      <Auswahl titel="Was wird angeboten?" wert={e.art} moeglich={[{ id: 'wohnung', label: 'Wohnung' }, { id: 'haus', label: 'Haus' }]} onChange={(art: Objekt) => aendere({ art })} />
      {e.art === 'haus' && <Auswahl titel="Welche Art von Haus?" wert={e.haus} moeglich={HAUSARTEN} onChange={(haus: Hausart) => aendere({ haus })} />}
      <div className={`grid mt-4 ${spalten}`}>
        <Field label="Kaufpreis" value={e.preis} onChange={(preis) => aendere({ preis })} suffix="€" step={5000} />
        <Field label="Wohnfläche" value={e.flaeche} onChange={(flaeche) => aendere({ flaeche })} suffix="m²" />
        <div>
          <label htmlFor="sc-baujahr" className={NAME}>Baujahr (falls angegeben)</label>
          <input id="sc-baujahr" type="text" inputMode="numeric" maxLength={4} value={baujahr} onChange={(ev) => tippe(ev.target.value)} placeholder="z. B. 1975" className="w-full border border-ink/20 rounded-lg px-3.5 py-2.5 text-sm bg-cream focus:outline-none focus:ring-2 focus:ring-green/30 focus:border-green transition-colors tabular-nums" />
        </div>
        <div>
          <label htmlFor="sc-land" className={NAME}>Bundesland</label>
          <select id="sc-land" value={e.land} onChange={(ev) => aendere({ land: ev.target.value })} className="w-full bg-cream border border-ink/15 rounded-lg px-3 py-2.5 text-sm text-ink focus:outline-none focus:border-green">
            {!e.land && <option value="" disabled>Bitte wählen</option>}
            {GREST.map((g) => <option key={g.land} value={g.land}>{g.land}</option>)}
          </select>
        </div>
      </div>
      <label className="flex items-center gap-2 mt-4 text-sm text-ink-mid">
        <input type="checkbox" checked={e.provision > 0} onChange={(ev) => aendere({ provision: ev.target.checked ? satz : 0 })} className="w-4 h-4 accent-green" />
        Kauf über Makler (Käuferanteil {pct(e.provision || satz)})
      </label>
    </>
  )
}
