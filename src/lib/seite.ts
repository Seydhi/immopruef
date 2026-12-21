import { createElement, lazy, useState, type ComponentType } from 'react'

/**
 * Seite, die erst bei Bedarf geladen wird. `laden()` holt sie vorab, darauf wartet main.tsx
 * vor dem ersten Anzeigen. Sonst ersetzt React den fertigen Text kurz durch „wird geladen“,
 * und wer am Handy schon liest, landet wieder am Seitenanfang.
 */
export function seite<P extends object>(holen: () => Promise<{ default: ComponentType<P> }>) {
  let fertig: ComponentType<P> | undefined
  const laden = () => holen().then((modul) => { fertig = modul.default; return modul })
  const Spaeter = lazy(laden) as unknown as ComponentType<P>
  const Seite = (props: P) => {
    const [Inhalt] = useState<ComponentType<P>>(() => fertig ?? Spaeter)
    return createElement(Inhalt, props)
  }
  return Object.assign(Seite, { laden, geladen: () => fertig !== undefined })
}
