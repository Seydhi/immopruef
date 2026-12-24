import { useState } from 'react'
import { schalteZaehlung, zaehlungAus } from '../../lib/zaehlung'

/** Knopf in der Datenschutzerklärung: diesen Browser nicht mitzählen (Widerspruch nach Art. 21 DSGVO). */
export default function ZaehlungSchalter() {
  const [aus, setAus] = useState(() => zaehlungAus())
  const [gescheitert, setGescheitert] = useState(false)
  const umschalten = () => {
    const jetzt = schalteZaehlung(!aus)
    setGescheitert(jetzt === aus)
    setAus(jetzt)
  }
  return (
    <div className="mt-2">
      <button type="button" onClick={umschalten} className="border border-green text-green rounded-lg px-3.5 py-2 text-[13px] font-medium hover:bg-green-light transition-colors">
        {aus ? 'Diesen Browser wieder mitzählen' : 'Diesen Browser nicht mitzählen'}
      </button>
      <p role="status" className="mt-1.5 text-[13px]">
        {gescheitert ? 'Das hat nicht geklappt. Ihr Browser verbietet dieser Website, sich etwas zu merken.' : aus ? 'Dieser Browser wird nicht mitgezählt.' : ''}
      </p>
    </div>
  )
}
