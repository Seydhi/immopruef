// Zugriff auf Supabase direkt über die REST-Schnittstelle. Das offizielle Paket wog 180 KB auf
// jeder Seite, gebraucht werden nur ein Funktionsaufruf und das Hochladen einer Datei.
const url = import.meta.env.VITE_SUPABASE_URL || ''
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''
const kopf = { apikey: anonKey, Authorization: `Bearer ${anonKey}` }

export const eingerichtet = Boolean(url && anonKey)

export function getSupabaseFunctionUrl(fnName: string): string {
  return `${url}/functions/v1/${fnName}`
}

/** Datenbankfunktion aufrufen */
export async function rpc(name: string, args: Record<string, unknown>, keepalive = false): Promise<unknown> {
  const res = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { ...kopf, 'Content-Type': 'application/json' },
    body: JSON.stringify(args),
    keepalive,
  })
  if (!res.ok) throw new Error(`${name}: HTTP ${res.status}`)
  const text = await res.text()
  return text ? JSON.parse(text) : null
}

/** Datei in einen Bucket legen, vorhandene Dateien werden nicht überschrieben */
export async function hochladen(bucket: string, pfad: string, datei: Blob): Promise<void> {
  const body = new FormData()
  body.append('cacheControl', '3600')
  body.append('', datei)
  const res = await fetch(`${url}/storage/v1/object/${bucket}/${pfad}`, { method: 'POST', headers: { ...kopf, 'x-upsert': 'false' }, body })
  if (!res.ok) throw new Error(`Upload: HTTP ${res.status}`)
}
