// Lange Analysen pausieren und werden fortgesetzt. Sonnet 5.6 lehnt die Fortsetzung ab, wenn sich an der Eingabe etwas geändert hat.
import test from 'node:test'
import assert from 'node:assert/strict'
import { fortsetzungVon, frageVon, mitFrage, ohneInternes, pausiert } from '../supabase/functions/analyze/fortsetzung.ts'

const pdf = { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: 'AAAA' } }
const text = (t) => ({ type: 'text', text: t, cache_control: { type: 'ephemeral' } })

test('Die Fortsetzung stellt dieselbe Frage wie der erste Versuch, auch wenn sich Datum oder Inserat geändert haben', () => {
  const erst = [pdf, text('HEUTIGES DATUM: 30.12.2026 — Kaufpreis 300.000 €')]
  const neu = [pdf, text('HEUTIGES DATUM: 31.12.2026 — Kaufpreis 290.000 €')]
  assert.deepEqual(mitFrage(neu, frageVon(erst)), erst)
})

test('Ohne gemerkte Frage bleibt die neue Eingabe, wie sie ist', () => {
  const neu = [pdf, text('Frage')]
  assert.deepEqual(mitFrage(neu, undefined), neu)
})

test('Eine Pause merkt sich Inhalt, Frage und Arbeitsumgebung', () => {
  const zeile = { result: { _frage: 'Frage' } }
  const f = pausiert(zeile, { content: [{ type: 'thinking' }, { type: 'server_tool_use' }], container: { id: 'container_1' } })
  assert.deepEqual(f, { n: 1, content: [{ type: 'thinking' }, { type: 'server_tool_use' }], frage: 'Frage', container: 'container_1' })
})

test('Eine zweite Pause hängt an und behält Frage und Arbeitsumgebung, wenn die Antwort keine neue nennt', () => {
  const zeile = { result: { _frage: 'Frage', _continue: { n: 1, content: [{ type: 'a' }], frage: 'Frage', container: 'container_1' } } }
  assert.deepEqual(pausiert(zeile, { content: [{ type: 'b' }] }), { n: 2, content: [{ type: 'a' }, { type: 'b' }], frage: 'Frage', container: 'container_1' })
})

test('Nach vier Fortsetzungen ist Schluss', () => {
  assert.equal(pausiert({ result: { _continue: { n: 4, content: [{ type: 'a' }] } } }, { content: [] }), null)
})

test('Ohne gespeicherten Inhalt gibt es nichts fortzusetzen', () => {
  assert.equal(fortsetzungVon({ result: null }), null)
  assert.equal(fortsetzungVon({ result: { _frage: 'Frage' } }), null)
  assert.equal(fortsetzungVon({ result: { _continue: { n: 1, content: [] } } }), null)
})

test('Interne Zwischenstände gehen nicht an den Browser, fertige Berichte bleiben unverändert', () => {
  const fertig = { id: 'b', result: { objektdaten: [] } }
  assert.deepEqual(
    ohneInternes([{ id: 'a', result: { _frage: 'Frage', _continue: { n: 1, content: [] }, _debug_last_error: {} } }, fertig, { id: 'c', result: null }]),
    [{ id: 'a', result: null }, fertig, { id: 'c', result: null }],
  )
  assert.deepEqual(ohneInternes([{ id: 'd', result: { error: 'analysis_failed', _debug_last_error: {} } }]), [{ id: 'd', result: { error: 'analysis_failed' } }])
  assert.deepEqual(ohneInternes(null), [])
})
