// Sanierungspreise: Die Tabelle im Artikel sanierungskosten-tabelle-2026 ist die Vorlage.
// Alle anderen Seiten, die Rechner und die bezahlte Analyse müssen dieselben Spannen nennen.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { MASSNAHMEN } from '../src/lib/artikelrechner.ts'

const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..')
const lies = (datei) => readFileSync(join(WURZEL, datei), 'utf8')
const POSTS = 'src/components/blog/posts'
const VORLAGE = `${POSTS}/sanierungskosten-tabelle-2026.tsx`

const zahl = (t) => Number(t.replace(/\./g, ''))
const klartext = (t) => t.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\u00a0|\{' '\}/g, ' ').replace(/\s+/g, ' ')
/** „15.000–30.000 €“, „15.000 bis 30.000 Euro“, „100 bis 200 € je m²“, „zwischen 15.000 und 30.000 €“ */
const SPANNE = /(\d{1,3}(?:\.\d{3})+|\d{2,3})(?: €)? ?(?:–|-|bis(?: zu)?|(?<=zwischen [\d.]+(?: €)? )und) ?(\d{1,3}(?:\.\d{3})+|\d{2,3}) ?(?:€|Euro)/g
const spannen = (t) => [...klartext(t).matchAll(SPANNE)].map((m) => ({ von: zahl(m[1]), bis: zahl(m[2]), stelle: m.index, text: m[0] }))
const zeilen = (html) => [...html.matchAll(/<tr[^>]*>(.*?)<\/tr>/gs)].map((m) => [...m[1].matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map((z) => klartext(z[1]).trim())).filter((z) => z.length)

const tabelle = zeilen(lies(VORLAGE))
/** Alle Spannen aus der Tabellenzeile, deren erste Zelle so beginnt */
const preis = (anfang) => {
  const zeile = tabelle.find((z) => z[0].startsWith(anfang))
  assert.ok(zeile, `Zeile „${anfang}“ fehlt in der Kostentabelle`)
  return { einheit: spannen(zeile[1])[0], haus: spannen(zeile[2])[0] }
}

test('Der Beispielwert passt zum Preis je Einheit und zur angenommenen Fläche', () => {
  const text = klartext(lies(VORLAGE))
  // Die Annahmen stehen im Artikel, damit Leser nachrechnen können
  for (const annahme of ['150 m² Dachfläche', '150 m² Fassade', '80 m² Kellerdecke', '35 bis 40 m Kellerwand']) assert.ok(text.includes(annahme), `Annahme „${annahme}“ fehlt im Artikel`)
  const flaechen = { 'Dach neu eindecken': [150, 150], 'Dach inkl. Dämmung': [150, 150], 'Dach zwischen den Sparren': [150, 150], 'Flachdach': [100, 100], 'Oberste Geschossdecke': [80, 80], 'Fassadendämmung': [150, 150], 'Kellerdecke': [80, 80], 'Elektrik': [140, 140], 'Keller abdichten (außen': [35, 40], 'Bad': [5, 6] }
  for (const [anfang, [klein, gross]] of Object.entries(flaechen)) {
    const { einheit, haus } = preis(anfang)
    for (const [soll, ist] of [[einheit.von * klein, haus.von], [einheit.bis * gross, haus.bis]]) assert.ok(Math.abs(soll - ist) <= Math.max(500, soll * 0.04), `${anfang}: ${soll} € gerechnet, ${ist} € in der Tabelle`)
  }
})

test('Eine Kernsanierung kostet so viel wie die Summe ihrer Gewerke', () => {
  const gewerke = ['Dach inkl. Dämmung', 'Fassadendämmung', 'Kellerdecke', 'Fenster', 'Haustür', 'Wärmepumpe', 'Bad', 'Elektrik', 'Wasserleitungen', 'Böden', 'Malerarbeiten'].map((g) => preis(g).haus)
  const { einheit, haus } = preis('Kernsanierung')
  assert.deepEqual([haus.von, haus.bis], [einheit.von * 140, einheit.bis * 140])
  const [von, bis] = [gewerke.reduce((s, g) => s + g.von, 0), gewerke.reduce((s, g) => s + g.bis, 0)]
  assert.ok(Math.abs(von - haus.von) <= haus.von * 0.1 && Math.abs(bis - haus.bis) <= haus.bis * 0.1, `Gewerke zusammen ${von}–${bis} €, Kernsanierung ${haus.von}–${haus.bis} €`)
  const text = klartext(lies(VORLAGE))
  assert.deepEqual(text.match(/zusammen ([\d.]+) bis ([\d.]+) €/).slice(1).map(zahl), [von, bis])
  const siebziger = ['Wärmepumpe', 'Fenster', 'Fassadendämmung', 'Bad', 'Elektrik'].map((g) => preis(g).haus)
  assert.deepEqual(text.match(/Haus aus den 1970ern[^€]*?([\d.]+) bis ([\d.]+) €/).slice(1).map(zahl), [siebziger.reduce((s, g) => s + g.von, 0), siebziger.reduce((s, g) => s + g.bis, 0)])
})

test('Die Kostentabelle nennt ihre Quellen', () => {
  const eintrag = lies(`${POSTS}/index.ts`).match(/slug: 'sanierungskosten-tabelle-2026'[\s\S]*?faq:/)[0]
  for (const quelle of ['verbraucherzentrale', 'co2online.de', 'finanztip.de', 'sparkasse.de', 'schwaebisch-hall.de', 'lbs.de']) assert.match(eintrag, new RegExp(`url: 'https://[^']*${quelle}`), `${quelle} fehlt bei den Quellen`)
})

test('Der Sanierungsrechner rechnet mit den Preisen der Tabelle', () => {
  const zeile = { dach: 'Dach neu eindecken', fassade: 'Fassadendämmung', fenster: 'Fenster', waermepumpe: 'Wärmepumpe', bad: 'Bad', elektrik: 'Elektrik', leitungen: 'Wasserleitungen', boeden: 'Böden', maler: 'Malerarbeiten' }
  assert.deepEqual(MASSNAHMEN.map((m) => m.id).sort(), Object.keys(zeile).sort(), 'Neue Maßnahme im Rechner: hier der passenden Tabellenzeile zuordnen')
  assert.deepEqual(MASSNAHMEN.map((m) => `${m.id} ${m.von}–${m.bis}`), MASSNAHMEN.map((m) => { const { haus } = preis(zeile[m.id]); return `${m.id} ${haus.von}–${haus.bis}` }))
})

test('Der Nachlass-Rechner nimmt die Mitte der Spannen aus der Tabelle', () => {
  const posten = [...lies('src/components/blog/NachlassKompass.tsx').matchAll(/key: '(\w+)', label: '[^']*', spanne: '([^']+)', wert: (\d+)/g)]
  const zeile = { heizung: 'Heizung tauschen', dach: 'Dach neu eindecken', fenster: 'Fenster', bad: 'Bad', elektrik: 'Elektrik' }
  for (const [, key, text, wert] of posten.filter((p) => zeile[p[1]])) {
    const { haus } = preis(zeile[key])
    assert.deepEqual([spannen(text)[0].von, spannen(text)[0].bis, Number(wert)], [haus.von, haus.bis, (haus.von + haus.bis) / 2], key)
  }
  assert.ok(posten.length >= 5, 'Posten nicht gefunden')
})

// ---- Alle anderen Seiten ----

/** Je Gewerk: Suchwort, die Zeilen der Kostentabelle, deren Spannen dort stehen dürfen, und weitere belegte Spannen */
const GEWERKE = {
  Kernsanierung: [/kernsanier\w*/i, ['Kernsanierung']],
  Teilmodernisierung: [/teilmodernisierung/i, ['Teilmodernisierung']],
  Wärmepumpe: [/wärmepumpen?\b/i, ['Wärmepumpe']],
  Pellet: [/pellet[\w/-]*/i, ['Pelletheizung']],
  Gas: [/gas-?brennwert\w*|gasheizung\w*/i, ['Gas-Brennwert']],
  Öl: [/öl-?brennwert\w*|ölheizung\w*/i, ['Öl-Brennwert']],
  // Nicht der hintere Teil von Ölheizung, Pelletheizung oder Holzheizung
  Heizung: [/(?<![a-zäöüß])heizung(?:stausch|saustausch)?\b/i, ['Heizung tauschen']],
  Geschossdecke: [/geschossdecken?\b/i, ['Oberste Geschossdecke']],
  Kellerdecke: [/kellerdecken?\b/i, ['Kellerdecke']],
  Dachdämmung: [/dachdämmung/i, ['Dach zwischen den Sparren']],
  Flachdach: [/flachdach\w*/i, ['Flachdach']],
  Dach: [/\bdach(?:s|es)?\b(?! (?:und|oder))|dacheindeckung|dachsanierung|steildachs?/i, ['Dach neu eindecken', 'Dach inkl. Dämmung']],
  // Schiefer steht nicht in der Tabelle: rund 267 €/m² nach Baukosten-Kennwerten, dazu Lattung und Gerüst
  Schiefer: [/schiefer\w*/i, [], ['25000-50000']],
  Fassade: [/fassade(?:n?dämmung)?\b|wdvs/i, ['Fassadendämmung']],
  Fenster: [/fenster(?:tausch|austausch)?\b/i, ['Fenster']],
  Bad: [/\bbad\b|\bbäder\b|badsanierung|badezimmer\b|bad-erneuerung/i, ['Bad']],
  Elektrik: [/elektrik\b|elektroinstallation\b|neuverkabelung/i, ['Elektrik']],
  Leitungen: [/wasserleitung\w*|bleileitung\w*/i, ['Wasserleitungen']],
  Keller: [/kellerabdichtung/i, ['Keller abdichten (außen']],
}

/** Andere Dinge, die in der Nähe eines Gewerks stehen. Datei → Spannen, die dort etwas anderes meinen */
const ANDERES = {
  // Nur die Fliesen, nicht das ganze Bad
  'fliesen-qualitaetsmerkmal-immobilie.tsx': 'alles',
  // Rauchspuren entfernen, keine Sanierung der Technik
  'rauchen-dampfen-wohnqualitaet.tsx': 'alles',
  // Sichtbare Teile einer Wohnung: Schalter, Steckdosen, Armaturen
  'innenausbau-bewerten.tsx': 'alles',
}
/** Der Betrag meint nicht den Preis des Gewerks: Summen (eigener Test), Umlage in der Eigentümergemeinschaft, Schalter und Steckdosen */
const KEIN_GEWERKEPREIS = /summiert sich|sonderumlage|sichtbare elektrik/i

const seiten = [
  ...readdirSync(join(WURZEL, POSTS)).filter((d) => d.endsWith('.tsx') && !VORLAGE.endsWith(d)).map((d) => `${POSTS}/${d}`),
  `${POSTS}/index.ts`, 'src/components/ImmobilienpreiseNrw.tsx', 'src/components/blog/NachlassKompass.tsx', 'public/llms.txt',
]

/** Kleinere Beträge meinen Reparaturen, Prüfungen oder laufende Kosten */
const gross = (s, nachher) => s.von >= 5_000 || /^ ?(?:\/|je|pro)? ?(?:m²|qm|Quadratmeter|lfm|Fenster|Stück|Standardfenster)/.test(nachher)

function abweichungen(datei) {
  const erlaubt = Object.fromEntries(Object.entries(GEWERKE).map(([g, [, reihen, weitere = []]]) => [g, [...reihen.flatMap((r) => Object.values(preis(r))).filter(Boolean).map((s) => `${s.von}-${s.bis}`), ...weitere]]))
  const funde = []
  for (const zeile of lies(datei).split('\n')) {
    const text = klartext(zeile)
    for (const s of spannen(zeile)) {
      if (!gross(s, text.slice(s.stelle + s.text.length))) continue
      // Das Gewerk steht vor dem Betrag, im selben Satz und nicht hinter einem anderen Betrag. Aufzählungen in Klammern zählen nicht
      const davor = text.slice(Math.max(0, s.stelle - 90), s.stelle).replace(/\([^),]*,[^)]*\)/g, ' ').split(/[.;?!] (?=[A-ZÄÖÜ„])|€/).at(-1)
      if (KEIN_GEWERKEPREIS.test(davor)) continue
      const treffer = Object.entries(GEWERKE).map(([g, [wort]]) => [g, [...davor.matchAll(new RegExp(wort.source, 'gi'))].at(-1)?.index ?? -1]).filter(([, i]) => i >= 0)
      if (!treffer.length) continue
      const gewerk = treffer.reduce((a, b) => (b[1] > a[1] ? b : a))[0]
      if (!erlaubt[gewerk].includes(`${s.von}-${s.bis}`)) funde.push(`${datei.split('/').at(-1)}: ${gewerk} ${s.text} (erlaubt: ${erlaubt[gewerk].join(', ')}) … ${davor.slice(-60)}`)
    }
  }
  return funde
}

test('Alle Seiten nennen dieselben Preise wie die Kostentabelle', () => {
  for (const datei of Object.keys(ANDERES)) assert.ok(seiten.some((s) => s.endsWith(`/${datei}`)), `Ausnahme für ${datei}, die Datei gibt es nicht`)
  const funde = seiten.filter((d) => ANDERES[d.split('/').at(-1)] !== 'alles').flatMap(abweichungen)
  assert.deepEqual(funde, [])
})

test('Summen über mehrere Gewerke sind richtig addiert', () => {
  /** Datei, Anfang der Zeilen, Muster für die genannte Summe */
  const summen = [
    ['angebotspreis-fair', ['Heizung tauschen', 'Dach erneuern', 'Alle Fenster', 'Bad', 'Elektrik'], /Alles zusammen[^€]*?([\d.]+) bis ([\d.]+)/],
    ['altbau-oder-neubau-kaufen', ['Heizungstausch', 'Fenster', 'Fassadendämmung', 'Badsanierung', 'Elektrik'], /summiert sich damit[^€]*?([\d.]+) bis ([\d.]+)/],
    ['sanierungsbedarf-erkennen', ['Heizung', 'Fenster', 'Elektrik', 'Wasserleitungen', 'Dach', 'Bäder'], /Gesamter Sanierungsstau[^€]*?([\d.]+)–([\d.]+)/],
    ['zustand-folgekosten', ['Heizung', 'Fenster', 'Dach', 'Elektrik', 'Wasserleitungen', 'Bäder', 'Fassade'], /Gesamter Sanierungsstau[^€]*?([\d.]+)–([\d.]+)/],
  ]
  for (const [datei, posten, muster] of summen) {
    const quelle = lies(`${POSTS}/${datei}.tsx`)
    const reihen = zeilen(quelle)
    const werte = posten.map((p) => {
      const reihe = reihen.find((r) => r[0].startsWith(p) && spannen(r.at(-1)).length)
      assert.ok(reihe, `${datei}: Zeile „${p}“ fehlt`)
      return spannen(reihe.at(-1))[0]
    })
    const [, von, bis] = klartext(quelle).match(muster) ?? []
    assert.deepEqual([zahl(von ?? '0'), zahl(bis ?? '0')], [werte.reduce((s, w) => s + w.von, 0), werte.reduce((s, w) => s + w.bis, 0)], `${datei}: Summe`)
  }
  // Dach und Elektrik zusammen, zweimal im selben Artikel
  const [dach, elektrik] = [preis('Dach neu eindecken').haus, preis('Elektrik').haus]
  const beide = [...klartext(lies(`${POSTS}/baujahr-und-modernisierung.tsx`)).matchAll(/(?:Zusammen sind das|Geschätzter Restbedarf:) ([\d.]+)(?:–| bis )([\d.]+) €/g)].map((m) => [zahl(m[1]), zahl(m[2])])
  assert.deepEqual(beide, Array(2).fill([dach.von + elektrik.von, dach.bis + elektrik.bis]))
})

test('Der Sanierungsbedarf nach Baujahr ist überall gleich', () => {
  const bedarf = (jahre) => { const s = spannen(tabelle.find((z) => z[0] === jahre)[2])[0]; return [s.von, s.bis] }
  const erkennen = zeilen(lies(`${POSTS}/sanierungsbedarf-erkennen.tsx`))
  for (const [hier, vorlage] of [['Vor 1950', 'vor 1950'], ['1950–1979', '1950–1979'], ['1980–1999', '1980–1999'], ['2000–2015', '2000–2015']]) {
    const reihe = erkennen.find((z) => z[0] === hier)
    assert.ok(reihe, `sanierungsbedarf-erkennen: Zeile „${hier}“ fehlt`)
    assert.deepEqual([spannen(reihe.at(-1))[0].von, spannen(reihe.at(-1))[0].bis], bedarf(vorlage), hier)
  }
  // Das unsanierte Haus von 1975 kommt in mehreren Texten vor. Es zählt der erste große Betrag nach der Jahreszahl
  const siebziger = bedarf('1950–1979')
  const stellen = [...seiten, VORLAGE].flatMap((datei) => klartext(lies(datei).replace(/<table/g, '. <table').replace(/<\/table>/g, '</table>. ')).split(/(?<=[.?!“]) |answer:|kurzantwort:/).filter((s) => /\b197\d(?:er)?\b/.test(s) && /unsaniert|ohne Sanierung|Sanierungsbedarf/i.test(s) && !KEIN_GEWERKEPREIS.test(s)).flatMap((s) => spannen(s.slice(s.search(/\b197\d/))).filter((x) => x.von >= 40_000).slice(0, 1).map((x) => ({ datei, satz: s, x }))))
  assert.ok(stellen.length >= 4, `nur ${stellen.length} Stellen gefunden`)
  for (const { datei, satz, x } of stellen) assert.deepEqual([x.von, x.bis], siebziger, `${datei}: ${satz.slice(0, 160)}`)
})

test('Der Musterbericht rechnet richtig und bleibt in den Preisen der Tabelle', () => {
  const muster = lies('src/lib/mock-data.ts')
  const posten = Object.fromEntries([...muster.matchAll(/bauteil: '([^']+)'[^}]*?geschaetzteKosten: '([^']+)'/g)].map(([, b, k]) => [b, spannen(k)[0]]))
  const summe = (liste) => [liste.reduce((s, p) => s + p.von, 0), liste.reduce((s, p) => s + p.bis, 0)]
  const angabe = (t) => { const s = spannen(t)[0]; return [s.von, s.bis] }
  const betrag = (feld) => zahl(muster.match(new RegExp(`${feld}: '(?:ca\\. )?([\\d.]+) €`))[1])
  const arbeiten = (...namen) => summe(namen.map((n) => Object.entries(posten).find(([b]) => b.startsWith(n))[1]))
  const zeile = (zeitraum) => { const m = muster.match(new RegExp(`zeitraum: '${zeitraum}'[^}]*?kosten: '([^']+)'`)); assert.ok(m, `Zeile „${zeitraum}“ fehlt im Musterbericht`); return angabe(m[1]) }
  // Dieselbe Gliederung und dieselbe Rechnung, die auch der Auftrag an die KI verlangt
  const [erste, zweite] = [zeile('0–5 Jahre'), zeile('5–10 Jahre')]
  assert.deepEqual([erste, zweite, zeile('10–20 Jahre')], [arbeiten('Elektro', 'Bad'), arbeiten('Fenster', 'Heizung'), arbeiten('Dach', 'Fassade')])
  assert.deepEqual(angabe(muster.match(/sanierungsstauGesamt: '([^']+)'/)[1]), [erste[0] + zweite[0], erste[1] + zweite[1]])
  assert.equal(betrag('geschaetzteSanierung'), Math.round((erste[0] + erste[1]) / 2_000) * 1_000)
  assert.match(muster, new RegExp(`Gesamtinvestition bei rund ${(Math.round(betrag('gesamtinvestition') / 1_000) * 1_000).toLocaleString('de-DE')} €`))
  // 78 m² Wohnfläche, Bad mit 5 m²
  const elektrik = preis('Elektrik').einheit, bad = preis('Bad').einheit
  for (const [ist, soll] of [[posten.Elektroinstallation, [elektrik.von * 78, elektrik.bis * 78]], [posten.Badezimmer, [bad.von * 5, bad.bis * 5]]]) {
    assert.ok(Math.abs(ist.von - soll[0]) <= 500 && Math.abs(ist.bis - soll[1]) <= 500, `Musterbericht ${ist.von}–${ist.bis} €, nach Tabelle ${soll.join('–')} €`)
  }
  // Gesamtinvestition = Kaufpreis + Nebenkosten + Sanierung
  assert.equal(betrag('gesamtinvestition'), betrag('kaufpreis') + betrag('gesamt') + betrag('geschaetzteSanierung'))
})

test('Die bezahlte Analyse rechnet mit denselben Preisen', () => {
  const auftrag = lies('supabase/functions/analyze/index.ts')
  const block = auftrag.match(/- KOSTENRICHTWERTE[\s\S]*?(?=\n- )/)?.[0]
  assert.ok(block, 'Block KOSTENRICHTWERTE fehlt im Auftrag an die KI')
  const im = spannen(block).map((s) => `${s.von}-${s.bis}`)
  for (const zeile of tabelle.filter((z) => z.length === 3 && !/^(?:vor|ab|\d)/.test(z[0]))) {
    const { einheit, haus } = preis(zeile[0])
    const spanne = einheit ?? haus
    if (spanne) assert.ok(im.includes(`${spanne.von}-${spanne.bis}`), `${zeile[0]}: ${spanne.text} fehlt in den Kostenrichtwerten`)
  }
  // Was in „Geschätzte Sanierung“ steckt, muss festliegen. Vorher rechnete die KI mal mit 5, mal mit 10 Jahren
  for (const feld of ['geschaetzteSanierung =', 'sanierungsstauGesamt =', '„0–5 Jahre“', '„5–10 Jahre“', '„10–20 Jahre“']) assert.ok(block.includes(feld), `${feld} fehlt in den Kostenrichtwerten`)
  // Beispiele im Auftrag prägen die Antworten: keine alten Preise
  assert.doesNotMatch(auftrag, /15\.000–25\.000 € Erneuerungskosten|Heizungstausch kostet 15-30k/)
  assert.deepEqual(abweichungen('supabase/functions/analyze/index.ts'), [])
})

// ---- Förderung ----

test('Die bezahlte Analyse kennt die aktuellen Förderregeln', () => {
  const block = lies('supabase/functions/analyze/index.ts').match(/- FÖRDERUNG[\s\S]*?(?=\n- )/)?.[0]
  assert.ok(block, 'Block FÖRDERUNG fehlt im Auftrag an die KI')
  // Dieselben Eckwerte wie im Artikel, der auf KfW und BAFA verweist
  const artikel = klartext(lies(`${POSTS}/energetische-sanierung-foerderung-2026.tsx`))
  for (const wert of ['30 %', '16 %', '70 %', '80 %', '28.000 €', '22.400 €', '15 %', '30.000 €', '60.000 €', '15.000 €', '8.000 €', '1. Februar 2027']) {
    assert.ok(artikel.includes(wert), `${wert} fehlt im Artikel`)
    assert.ok(block.includes(wert), `${wert} fehlt in den Förderregeln`)
  }
})

test('Die Obergrenze beim BAFA gilt nur für die erste Wohnung im Haus', () => {
  const falsch = [...seiten, 'supabase/functions/analyze/index.ts'].filter((d) => /[36]0\.000 (?:€|Euro) (?:je|pro) Wohneinheit/.test(klartext(lies(d))))
  assert.deepEqual(falsch, [])
})

test('Der Musterbericht verspricht keinen iSFP-Bonus für kleine Beträge', () => {
  // Den Bonus gibt es seit Juli 2026 nur für den Teil über 30.000 €
  const muster = lies('src/lib/mock-data.ts') + lies('src/lib/mock-premium.ts')
  const posten = [...muster.matchAll(/kosten: '([^']+)'[^}]*?foerderung: '([^']+)'/g)]
  assert.ok(posten.length >= 4, `nur ${posten.length} Maßnahmen mit Förderung gefunden`)
  for (const [, kosten, foerderung] of posten) if (/iSFP/.test(foerderung)) assert.ok(spannen(kosten)[0].bis > 30_000, `${kosten}: ${foerderung}`)
})

// ---- Bausachverständiger ----

test('Der Artikel zum Bausachverständigen nennt seine Quellen', () => {
  const eintrag = lies(`${POSTS}/index.ts`).match(/slug: 'bausachverstaendiger-hauskauf-kosten'[\s\S]*?faq:/)[0]
  for (const quelle of ['commerzbank.de', 'drklein.de', 'wohnglueck.de']) assert.match(eintrag, new RegExp(`url: 'https://[^']*${quelle}`), `${quelle} fehlt bei den Quellen`)
})

test('Ein Bausachverständiger kostet auf allen Seiten gleich viel', () => {
  // Vorlage ist die Tabelle im Artikel bausachverstaendiger-hauskauf-kosten
  const [begleitung, gutachten] = zeilen(lies(`${POSTS}/bausachverstaendiger-hauskauf-kosten.tsx`)).slice(0, 2).map((z) => spannen(z[1])[0])
  assert.deepEqual([begleitung.von, begleitung.bis, gutachten.von, gutachten.bis], [300, 800, 800, 2000])
  const erlaubt = ['300-800', '800-2000', '300-2000']
  const falsch = []
  for (const datei of [...seiten, 'src/lib/mock-data.ts', 'src/lib/mock-premium.ts', 'src/components/ExposePruefenLassen.tsx', 'supabase/functions/analyze/index.ts']) {
    const text = klartext(lies(datei))
    for (const s of spannen(text)) {
      const davor = text.slice(Math.max(0, s.stelle - 75), s.stelle).split(/[.?!·] (?=[A-ZÄÖÜ])/).at(-1)
      // nächstliegender Begriff vor dem Betrag entscheidet, was gemeint ist
      const begriff = [...davor.matchAll(/Bausachverständige|Baugutachte|Kaufberatung|Kaufbegleitgutachten|Sachverständige|Verkehrswertgutachten|Vollgutachten|Ein (?:schriftliches )?Gutachten|Horizontalsperre|Schadstoff|Wohnfläche|misst|Dach/g)].at(-1)?.[0]
      if (/^(Bausach|Baugutachte|Kaufb|Sachv|Vollgut|Ein )/.test(begriff ?? '') && !erlaubt.includes(`${s.von}-${s.bis}`)) falsch.push(`${datei}: ${s.text} ⟵ …${davor.slice(-60)}`)
    }
  }
  assert.deepEqual(falsch, [])
})

test('Maler und Böden zusammen entsprechen der Tabelle', () => {
  const [boeden, maler] = [preis('Böden').haus, preis('Malerarbeiten').haus]
  const text = klartext(lies(`${POSTS}/kaufnebenkosten-immobilienkauf.tsx`))
  const [wohnung, haus] = spannen(text.match(/Malerarbeiten und Bodenbeläge:(.*?)Badezimmer/)[1])
  assert.deepEqual([haus.von, haus.bis], [boeden.von + maler.von, boeden.bis + maler.bis])
  assert.ok(Math.abs(wohnung.von - haus.von / 2) <= 500 && Math.abs(wohnung.bis - haus.bis / 2) <= 500, 'Wohnung mit 70 m² ist die Hälfte vom Haus mit 140 m²')
})

test('Ausgedachte Rechenbeispiele stehen nicht als Fall aus der Praxis da', () => {
  const falsch = seiten.filter((d) => /Beispiel aus (?:der|unserer) Praxis|(?:Richt|Orientierungs)werte aus (?:der|unserer) Praxis/i.test(klartext(lies(d))))
  assert.deepEqual(falsch, [])
})
