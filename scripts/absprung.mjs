#!/usr/bin/env node
// Zeigt, an welcher Stelle Besucher abspringen, die ein Inserat prüfen wollen. Schreibt eine Seite und öffnet sie.
//   npm run absprung                     → im Browser öffnen
//   npm run absprung -- --nur-datei      → nur schreiben
// Nur Tagessummen aus page_events und die Zahl der Bestellungen, keine Namen und keine Adressen.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { CHECK, WEG, groessterVerlust, gruende, nachHerkunft, nachInserat, nachZahlungsart, proTag, seit, stufen } from './absprung-rechnen.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
/** Erster voller Tag der neuen Zählung. Der kostenlose Check war davor nur zum Teil erfasst. */
const CHECK_AB = '2026-12-25'
const WENIG = 30

const TESTPOST = `stripe_session_id not like 'qa-%' and email <> 'info@immopruef.com'`
const ABFRAGE = `select json_build_object(
  'heute', (now() at time zone 'Europe/Berlin')::date,
  'uhr', to_char(now() at time zone 'Europe/Berlin', 'DD.MM.YYYY, HH24:MI'),
  'zeilen', (select coalesce(json_agg(e), '[]') from (select tag, name, path, ref, sum(n)::int n from page_events
    where ref <> 'localhost' and (path like '/bestellung%' or (path like '/kostenloser-expose-check%' and tag >= '${CHECK_AB}')) group by 1, 2, 3, 4) e),
  'bezahlt', (select coalesce(json_agg(b), '[]') from (select (created_at at time zone 'Europe/Berlin')::date tag, count(*)::int n from orders
    where status <> 'pending' and created_at >= '2026-12-24' and ${TESTPOST} group by 1) b),
  'vorher', (select json_build_object('start', coalesce(sum(n) filter (where name = 'seite'), 0), 'angefangen', coalesce(sum(n) filter (where name = 'formular_gestartet'), 0))
    from page_events where path = '/' and tag between '2026-12-14' and '2026-12-23')
) d`

const html = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const zahl = (n) => n.toLocaleString('de-DE')
const prozent = (n, von) => (von ? `${Math.round((n / von) * 100)} %` : '')
const datum = (tag) => new Date(`${tag}T12:00:00Z`).toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' })

/** Balken je Schritt. Der größte Absprung ist hervorgehoben. */
function trichter(zeilen, weg, beschreibung) {
  const s = stufen(zeilen, weg)
  const max = Math.max(1, ...s.map((x) => x.n))
  const wo = groessterVerlust(s)
  return `<div class="trichter" role="table" aria-label="${html(beschreibung)}">
  <div class="kopf" role="row"><span role="columnheader">Schritt</span><span role="columnheader">So viele Besuche kamen bis hier</span><span role="columnheader">Hier gegangen</span></div>
  ${s.map((x, i) => `<div class="stufe${i === wo ? ' wo' : ''}" role="row" title="${html(i ? `${prozent(x.n, s[0].n) || '0 %'} aller Besuche kommen bis hier` : 'Ausgangspunkt')}">
    <span role="cell">${html(x.titel)}</span>
    <span role="cell" class="bahn">${x.n ? `<i style="width:${(x.n / max) * 100}%"></i>` : ''}<b>${zahl(x.n)}</b></span>
    <span role="cell" class="weg">${x.gegangen ? `<b>${zahl(x.gegangen)}</b> <small>${prozent(x.gegangen, x.n)}</small><em>${html(x.ende)}</em>` : ''}</span>
  </div>`).join('\n  ')}
</div>`
}

const liste = (eintraege, leer) => eintraege.length
  ? `<ul class="gruende">${eintraege.map((g) => `<li><b>${zahl(g.n)}</b><span>${html(g.text)}</span></li>`).join('')}</ul>`
  : `<p class="leer">${leer}</p>`

const tabelle = (kopf, zeilen) => `<div class="rollen"><table><thead><tr>${kopf.map((k) => `<th scope="col">${html(k)}</th>`).join('')}</tr></thead><tbody>${zeilen.map((z) => `<tr>${z.map((w, i) => (i ? `<td>${w}</td>` : `<th scope="row">${html(w)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`

const KURZ = ['Nur Start\u00adseite', 'Formular gesehen', 'Ange\u00adfangen', 'Inserat', 'E-Mail', 'Haken', 'Bestellen', 'Bezahl\u00adseite', 'Bezahlt']
/** Je Tag, nach welchem Schritt die Besuche geendet haben. Dunkler = mehr. */
function tage(zeilen) {
  const t = proTag(zeilen, WEG)
  if (!t.length) return '<p class="leer">Noch kein Tag gezählt.</p>'
  const max = Math.max(1, ...t.flatMap((x) => x.enden))
  const zelle = (n) => (n ? `<span class="feld" style="--anteil:${Math.round(10 + (n / max) * 50)}%">${zahl(n)}</span>` : '<span class="null">·</span>')
  return tabelle(['Tag', 'Besuche', ...KURZ], t.map((x) => [datum(x.tag), zahl(x.besuche), ...x.enden.map(zelle)]))
}

const INSERAT = { is24: 'Link von ImmoScout24', link: 'Link von Immowelt, Immonet oder Kleinanzeigen', upload: 'PDF oder Fotos' }
const ZAHLUNG = { paypal: 'PayPal', andere: 'Karte, Klarna, Apple Pay' }
const HERKUNFT = { '': 'Direkt oder unbekannt', intern: 'Andere Seite von immopruef.de', erweiterung: 'Browser-Erweiterung' }

function zeitraum(alle, laenge, d) {
  const zeilen = seit(alle, laenge, d.heute)
  const s = stufen(zeilen, WEG)
  const besuche = s[0].n
  const wo = groessterVerlust(s)
  const lange = zeilen.reduce((n, z) => (z.name === 'start_geblieben' ? n + z.n : n), 0)
  const inserate = nachInserat(zeilen)
  const zahlungen = nachZahlungsart(zeilen)
  const kopf = wo < 0
    ? `<p class="gross">Noch keine Besuche</p><p>Die Messung läuft seit dem 24.12.2026. Hier steht etwas, sobald der erste Besucher da war.</p>`
    : `<p class="klein">Größter Absprung</p><p class="gross">${zahl(s[wo].gegangen)} von ${zahl(s[wo].n)} <span>Besuchen</span></p><p class="satz">${html(s[wo].ende)}.</p>`
  const hinweise = [
    besuche && `${zahl(lange)} von ${zahl(besuche)} Besuchen blieben länger als 10 Sekunden auf der Startseite.`,
    besuche > 0 && besuche < WENIG && `Das sind noch wenige Besuche. Ab etwa ${WENIG} kannst du dich auf das Bild verlassen.`,
    besuche < WENIG && d.vorher.start > 0 && `Zum Vergleich, einfache Zählung vom 14. bis 23. Dezember: Startseite ${zahl(d.vorher.start)}-mal geöffnet, Formular ${zahl(d.vorher.angefangen)}-mal angefangen.`,
  ].filter(Boolean)
  return `<section data-tage="${laenge}"${laenge === 30 ? '' : ' hidden'}>
  <div class="karte haupt">${kopf}${hinweise.map((h) => `<p class="hinweis">${h}</p>`).join('')}</div>
  <div class="karte"><h2>Der Weg zur bezahlten Analyse</h2>${trichter(zeilen, WEG, 'Weg zur bezahlten Analyse')}</div>
  <div class="zwei">
    <div class="karte"><h2>Was sie aufgehalten hat</h2>${liste(gruende(zeilen, WEG), 'Bisher keine Fehlermeldung und kein Abbruch auf der Bezahlseite.')}</div>
    <div class="karte"><h2>Woher sie kamen</h2>${besuche ? tabelle(['Website', 'Startseite', 'Formular gesehen', 'Angefangen', 'Bezahlseite'], nachHerkunft(zeilen).slice(0, 8).map((h) => [HERKUNFT[h.ref] ?? h.ref, ...h.n.map(zahl)])) : '<p class="leer">Noch keine Besuche.</p>'}</div>
  </div>
  ${inserate.length || zahlungen.length ? `<div class="zwei">
    <div class="karte"><h2>Womit sie es versucht haben</h2>${inserate.length ? tabelle(['Inserat', 'Eingetragen', 'Bezahlseite'], inserate.map((x) => [INSERAT[x.art], zahl(x.eingetragen), zahl(x.kasse)])) : '<p class="leer">Noch kein Inserat eingetragen.</p>'}</div>
    <div class="karte"><h2>Gewählte Zahlungsart</h2>${liste(zahlungen.map((x) => ({ n: x.n, text: ZAHLUNG[x.art] })), 'Noch niemand auf der Bezahlseite.')}</div>
  </div>` : ''}
  <div class="karte"><h2>Tag für Tag: Wo der Besuch endete</h2>${tage(zeilen)}</div>
  <div class="karte"><h2>Der kostenlose Check</h2>${trichter(zeilen, CHECK, 'Weg durch den kostenlosen Check')}<p>Ohne Check direkt zur Analyse, über den Button ganz oben: ${zeilen.filter((z) => z.name === 'check_zur_analyse' && z.path === '/kostenloser-expose-check/oben').reduce((s, z) => s + z.n, 0)}</p><h3>Was sie aufgehalten hat</h3>${liste(gruende(zeilen, CHECK), 'Bisher nichts.')}</div>
</section>`
}

const ZEITRAEUME = [[7, '7 Tage'], [30, '30 Tage'], [90, '90 Tage'], [0, 'Alles']]
export function seite(d) {
  const alle = [...d.zeilen, ...d.bezahlt.map((b) => ({ tag: b.tag, name: 'bezahlt', path: '/bestellung', ref: '', n: b.n }))]
  return `<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Wo springen Besucher ab? ImmoPrüf</title>
<style>
:root{--gruen:#2d4a3e;--creme:#f5f2eb;--linie:#ded9cc;--tinte:#1a1a18;--grau:#5f5f58;--gold:#b8975a}
*{box-sizing:border-box}
body{margin:0;background:var(--creme);color:var(--tinte);font:15px/1.5 "Segoe UI",system-ui,sans-serif}
main{max-width:1060px;margin:0 auto;padding:28px 20px 60px}
header{display:flex;flex-wrap:wrap;gap:12px 24px;align-items:end;justify-content:space-between;margin-bottom:20px}
h1{font-size:26px;line-height:1.2;margin:0;color:var(--gruen)}h2{font-size:17px;margin:0 0 14px;color:var(--gruen)}h3{font-size:14px;margin:22px 0 8px}
p{margin:0}.stand{color:var(--grau);font-size:13px}
nav{display:flex;gap:4px;background:#fff;border:1px solid var(--linie);border-radius:10px;padding:4px}
nav button{font:inherit;font-size:14px;border:0;background:none;color:var(--tinte);padding:6px 14px;border-radius:7px;cursor:pointer}
nav button[aria-pressed=true]{background:var(--gruen);color:#fff}
nav button:focus-visible{outline:2px solid var(--gold);outline-offset:1px}
.karte{background:#fff;border:1px solid var(--linie);border-radius:14px;padding:20px 22px;margin-bottom:16px;min-width:0}
.zwei{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.klein{color:var(--grau);font-size:13px}.gross{font-size:48px;line-height:1.1;font-weight:600;color:var(--gruen)}.gross span{font-size:22px;font-weight:400}.satz{font-size:18px;margin-top:4px}
.hinweis{color:var(--grau);font-size:14px;margin-top:10px}
.stufe,.kopf{display:grid;grid-template-columns:210px 1fr 260px;gap:6px 18px;align-items:center}
.kopf{font-size:12px;color:var(--grau);padding-bottom:6px;border-bottom:1px solid var(--linie)}
.stufe{padding:9px 0;border-bottom:1px solid #efebe1}.stufe:last-child{border:0}.stufe:hover{background:#faf8f3}
.bahn{display:flex;align-items:center;gap:8px}.bahn i{display:block;height:18px;min-width:3px;background:var(--gruen);border-radius:0 4px 4px 0;max-width:calc(100% - 44px)}
.bahn b,.weg b{font-variant-numeric:tabular-nums}
.weg{font-size:14px}.weg small{color:var(--grau);font-size:13px}.weg em{display:block;font-style:normal;color:var(--grau);font-size:13px;line-height:1.35}
.wo .weg{border-left:3px solid var(--gold);padding-left:10px;margin-left:-13px}.wo .weg em{color:var(--tinte)}
.gruende{list-style:none;margin:0;padding:0}.gruende li{display:flex;gap:12px;padding:6px 0;border-bottom:1px solid #efebe1}.gruende li:last-child{border:0}.gruende b{min-width:28px;text-align:right;font-variant-numeric:tabular-nums}
.leer{color:var(--grau);font-size:14px}
.rollen{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:14px}
th,td{text-align:right;padding:6px 6px;border-bottom:1px solid #efebe1;font-variant-numeric:tabular-nums}th:first-child{text-align:left}
thead th{font-size:12px;font-weight:400;color:var(--grau);vertical-align:bottom;line-height:1.25}tbody th{font-weight:400;white-space:nowrap}
.zwei tbody th{white-space:normal}tbody tr:last-child>*{border:0}
.feld{display:inline-block;min-width:34px;text-align:center;border-radius:5px;padding:2px 6px;background:color-mix(in srgb,var(--gruen) var(--anteil),#fff)}.null{color:#bdb8aa;padding:0 14px}
footer{color:var(--grau);font-size:13px}footer p{margin-top:6px}footer a{color:var(--gruen)}
@media (max-width:760px){.zwei{grid-template-columns:1fr}.kopf{display:none}.stufe{grid-template-columns:1fr}.wo .weg{margin-left:0}.gross{font-size:40px}}
</style></head><body><main>
<header><div><h1>Wo springen Besucher ab?</h1><p class="stand">ImmoPrüf, Stand ${html(d.uhr)} Uhr</p></div>
<nav aria-label="Zeitraum">${ZEITRAEUME.map(([t, n]) => `<button type="button" data-zeige="${t}" aria-pressed="${t === 30}">${n}</button>`).join('')}</nav></header>
${ZEITRAEUME.map(([t]) => zeitraum(alle, t, d)).join('\n')}
<footer><p>Ein Besuch ist ein Aufruf der Startseite, keine Person. Wer die Seite neu lädt oder wiederkommt, zählt noch einmal. Jeder Schritt zählt je Besuch einmal und erst, wenn alle davor geschafft sind. Was jemand einträgt, wird nicht gespeichert.</p>
<p>Deine eigenen Besuche zählen mit. Schalte das in jedem Browser, den du benutzt, einmal aus: <a href="https://immopruef.de/datenschutz#nicht-mitzaehlen" target="_blank" rel="noopener">Datenschutzseite öffnen</a> und „Diesen Browser nicht mitzählen“ anklicken.</p></footer>
</main><script>
document.querySelector('nav').addEventListener('click', (e) => {
  const t = e.target.dataset.zeige
  if (t === undefined) return
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-pressed', b.dataset.zeige === t)
  for (const s of document.querySelectorAll('main > section')) s.hidden = s.dataset.tage !== t
})
</script></body></html>`
}

async function hole() {
  const tok = readFileSync(resolve(ROOT, '.supabase-token'), 'utf8').trim()
  const r = await fetch('https://api.supabase.com/v1/projects/nhziphgjgodwttypmqgy/database/query', { method: 'POST', headers: { Authorization: 'Bearer ' + tok, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: ABFRAGE }) })
  if (!r.ok) throw new Error(`Die Datenbank antwortet nicht (${r.status}). ${(await r.text()).slice(0, 200)}`)
  return (await r.json())[0].d
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const ordner = resolve(ROOT, '../immopruef')
  const datei = resolve(existsSync(ordner) ? ordner : ROOT, 'absprung.html')
  writeFileSync(datei, seite(await hole()))
  console.log('Geschrieben:', datei)
  if (!process.argv.includes('--nur-datei')) spawn('cmd', ['/c', 'start', '', datei], { detached: true, stdio: 'ignore' }).unref()
}
