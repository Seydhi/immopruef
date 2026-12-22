import type { Floskel } from '../../lib/maklersprache'

/** Links der Satz aus dem Angebot, darunter, was er heißen kann */
export default function Klartext({ floskeln }: { floskeln: Floskel[] }) {
  return (
    <ul className="space-y-3">
      {floskeln.map((f) => (
        <li key={f.klartext} className="border-l-2 border-gold pl-3">
          <div className="text-sm font-medium text-ink">„{f.zitat}“</div>
          <p className="text-[13px] text-ink-mid leading-relaxed">{f.klartext}</p>
        </li>
      ))}
    </ul>
  )
}
