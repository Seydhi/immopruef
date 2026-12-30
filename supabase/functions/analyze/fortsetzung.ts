// Sucht das Modell lange im Netz, hält die API den Lauf an (stop_reason "pause_turn").
// Er wird mit derselben Eingabe und dem bisherigen Inhalt fortgesetzt. Seit Sonnet 5.6 muss
// die Eingabe Zeichen für Zeichen gleich sein, sonst lehnt die API ab (400). Darum merkt sich
// die Zeile die gestellte Frage, statt Inserat und Datum neu zu holen.

export type Fortsetzung = { n: number; content: unknown[]; frage?: string; container?: string }

type Block = Record<string, unknown>
type Intern = { _frage?: string; _continue?: Fortsetzung }
type Antwort = { content: unknown[]; container?: { id?: string } | null }

/** Danach greift der normale Neustart. */
const HOECHSTENS = 4

const intern = (zeile: unknown): Intern => (zeile as { result?: Intern | null } | null)?.result ?? {}

/** Gespeicherter Zwischenstand einer angehaltenen Analyse */
export function fortsetzungVon(zeile: unknown): Fortsetzung | null {
  const f = intern(zeile)._continue
  return f && Array.isArray(f.content) && f.content.length > 0 ? f : null
}

/** Neuer Zwischenstand nach einer Pause, oder null, wenn zu oft pausiert wurde */
export function pausiert(zeile: unknown, antwort: Antwort): Fortsetzung | null {
  const bisher = fortsetzungVon(zeile)
  const n = (bisher?.n ?? 0) + 1
  if (n > HOECHSTENS) return null
  const frage = bisher?.frage ?? intern(zeile)._frage
  // Dateien aus der Arbeitsumgebung bleiben nur erhalten, wenn ihre Kennung mitgeht
  const container = antwort.container?.id ?? bisher?.container
  return { n, content: [...(bisher?.content ?? []), ...antwort.content], ...(frage ? { frage } : {}), ...(container ? { container } : {}) }
}

/** Der Fragetext steht immer im letzten Block, davor stehen nur Dateien. */
export const frageVon = (eingabe: Block[]): string | undefined => eingabe.at(-1)?.text as string | undefined

export const mitFrage = (eingabe: Block[], frage: string | undefined): Block[] =>
  frage ? [...eingabe.slice(0, -1), { ...eingabe.at(-1), text: frage }] : eingabe

/** Zwischenstände und Diagnose gehören nicht in die Antwort an den Browser. */
export function ohneInternes<T extends { result?: unknown }>(zeilen: T[] | null | undefined): T[] {
  return (zeilen || []).map((zeile) => {
    const r = zeile.result as Record<string, unknown> | null | undefined
    if (!r || typeof r !== 'object' || !('_frage' in r || '_continue' in r || '_debug_last_error' in r)) return zeile
    const { _frage, _continue, _debug_last_error, ...rest } = r
    return { ...zeile, result: Object.keys(rest).length ? rest : null }
  })
}
