// Rechner zu Vermietung, Sonderumlage und laufenden Kosten. Formeln: lib/artikelrechner.ts
import { useState } from 'react'
import { Field, Row } from '../calcUi'
import { eur } from '../../lib/kaufnebenkosten'
import { laufendeKosten, mietcheck, sonderumlage, type Heizart } from '../../lib/artikelrechner'
import { Auswahl, Ergebnis, Hinweis, Rahmen } from './artikelCheckTeile'
import { mitZaehlung, prozent, spanne } from './artikelCheckHilfen'

// ─── Trägt sich die Wohnung selbst? ───

export function MietCheck() {
  const [kaufpreis, setKaufpreis] = useState(300000)
  const [kaltmiete, setKaltmiete] = useState(1000)
  const [kosten, setKosten] = useState(220)
  const [eigenkapital, setEigenkapital] = useState(120000)
  const [zins, setZins] = useState(4)
  const [tilgung, setTilgung] = useState(2)
  const [nebenkosten, setNebenkosten] = useState(10)
  const r = mietcheck({ kaufpreis, nebenkosten, kaltmiete, kosten, eigenkapital, zins, tilgung })
  const ergebnis = r ? Math.round(r.ergebnis) : 0

  return (
    <Rahmen
      titel="Trägt sich die Wohnung selbst?"
      einleitung="Tragen Sie die Zahlen aus dem Exposé ein. Voreingestellt ist das Beispiel aus diesem Artikel."
      frage="Ist der Kaufpreis fair? Der kostenlose Check zeigt Quadratmeterpreis, Nebenkosten und Monatsrate für Ihr Angebot."
      werte={{ art: 'wohnung', ...(kaufpreis >= 1000 ? { preis: kaufpreis } : {}) }}
    >
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
        <Field label="Kaufpreis" value={kaufpreis} onChange={mitZaehlung(setKaufpreis)} suffix="€" step={10000} />
        <Field label="Kaltmiete im Monat" value={kaltmiete} onChange={mitZaehlung(setKaltmiete)} suffix="€" step={50} />
        <Field label="Eigene Kosten im Monat" value={kosten} onChange={mitZaehlung(setKosten)} suffix="€" step={10} />
        <Field label="Eigenkapital" value={eigenkapital} onChange={mitZaehlung(setEigenkapital)} suffix="€" step={5000} />
        <Field label="Sollzins" value={zins} onChange={mitZaehlung(setZins)} suffix="%" step={0.1} max={15} />
        <Field label="Tilgung am Anfang" value={tilgung} onChange={mitZaehlung(setTilgung)} suffix="%" step={0.5} max={10} />
        <Field label="Kaufnebenkosten" value={nebenkosten} onChange={mitZaehlung(setNebenkosten)} suffix="%" step={0.5} max={20} />
      </div>
      <div aria-live="polite">
        {r ? (
          <>
            <Ergebnis
              label="Ergebnis im Monat vor Steuer"
              wert={`${ergebnis > 0 ? '+' : ergebnis < 0 ? '−' : ''}${eur(Math.abs(ergebnis))}`}
              farbe={ergebnis < 0 ? 'text-red-700' : 'text-green'}
            >
              {ergebnis < 0
                ? 'So viel zahlen Sie jeden Monat dazu.'
                : ergebnis > 0
                  ? 'So viel bleibt jeden Monat übrig.'
                  : 'Die Miete deckt genau Kosten und Rate.'}
            </Ergebnis>
            <Row label="Darlehen, das die Miete trägt" value={eur(r.tragbar)} />
            <Row label="Darlehen, das Sie brauchen" value={eur(r.darlehen)} />
            <Row label="Eigenkapital, damit nichts fehlt" value={eur(r.noetigesEigenkapital)} />
            <Row label="Nettomietrendite" value={prozent(r.netto, 1)} />
          </>
        ) : (
          <p className="text-sm text-ink-mid mt-4">Bitte tragen Sie Kaufpreis, Kaltmiete und Zins ein.</p>
        )}
      </div>
      <Hinweis>
        Eigene Kosten sind Verwaltung, Rücklage, Reparaturen und Mietausfall. Rechnen Sie mit 20 bis 25&nbsp;% der Kaltmiete. Das ist keine Anlageberatung.
      </Hinweis>
    </Rahmen>
  )
}

// ─── Sonderumlage ───

export function SonderumlageCheck() {
  const [kosten, setKosten] = useState(120000)
  const [ruecklage, setRuecklage] = useState(40000)
  const [anteil, setAnteil] = useState(85)
  const [alle, setAlle] = useState(1000)
  const r = sonderumlage({ kosten, ruecklage, anteil, alle })

  return (
    <Rahmen
      titel="Sonderumlage berechnen: Ihr Anteil"
      einleitung="Die Kosten stehen im Protokoll oder im Angebot. Ihr Miteigentumsanteil steht in der Teilungserklärung."
      frage="Passt der Kaufpreis trotzdem? Der kostenlose Check zeigt Quadratmeterpreis, Nebenkosten und Monatsrate für Ihr Angebot."
      werte={{ art: 'wohnung' }}
    >
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
        <Field label="Kosten der Arbeiten" value={kosten} onChange={mitZaehlung(setKosten)} suffix="€" step={5000} />
        <Field label="Geld aus der Rücklage" value={ruecklage} onChange={mitZaehlung(setRuecklage)} suffix="€" step={5000} />
        <Field label="Ihr Miteigentumsanteil" value={anteil} onChange={mitZaehlung(setAnteil)} suffix="" />
        <Field label="Anteile insgesamt" value={alle} onChange={mitZaehlung(setAlle)} suffix="" step={1000} />
      </div>
      <div aria-live="polite">
        {r ? (
          <>
            <Ergebnis label="Ihre Sonderumlage" wert={eur(r.anteil)}>
              {r.luecke > 0
                ? `Es fehlen ${eur(r.luecke)}. Davon tragen Sie ${prozent(r.prozent, r.prozent < 1 ? 2 : 1)}.`
                : 'Die Rücklage deckt die Kosten. Eine Sonderumlage ist dafür nicht nötig.'}
            </Ergebnis>
            <Row label="Ganz ohne Rücklage wären es" value={eur((kosten * anteil) / alle)} />
          </>
        ) : (
          <p className="text-sm text-ink-mid mt-4">Bitte füllen Sie alle Felder aus. Ihr Anteil kann nicht größer sein als alle Anteile zusammen.</p>
        )}
      </div>
      <Hinweis>
        Gerechnet nach Miteigentumsanteilen (§ 16 Abs. 2 WEG). Hat die Gemeinschaft einen anderen Schlüssel beschlossen, gilt dieser.
      </Hinweis>
    </Rahmen>
  )
}

// ─── Laufende Kosten im Monat ───

const HEIZARTEN: { id: Heizart; label: string }[] = [
  { id: 'gas', label: 'Gas' },
  { id: 'oel', label: 'Öl' },
  { id: 'fernwaerme', label: 'Fernwärme' },
  { id: 'waermepumpe', label: 'Wärmepumpe' },
  { id: 'pellets', label: 'Pellets' },
]

const BAUJAHRE = [
  { id: 1985, label: 'bis 1990' },
  { id: 2000, label: '1991 bis 2009' },
  { id: 2015, label: 'ab 2010' },
]

export function LaufendeKostenCheck() {
  const [art, setArt] = useState<'haus' | 'wohnung'>('haus')
  const [groesse, setGroesse] = useState({ haus: 130, wohnung: 80 })
  const [personen, setPersonen] = useState({ haus: 4, wohnung: 2 })
  const [heizung, setHeizung] = useState<Heizart>('gas')
  const [baujahr, setBaujahr] = useState(2000)
  const flaeche = groesse[art]
  const r = laufendeKosten({ art, flaeche, heizung, personen: personen[art], baujahr })

  return (
    <Rahmen
      titel="Nebenkosten-Rechner: Was kostet es im Monat?"
      einleitung="Mit Durchschnittswerten für 2025 und 2026, ohne Kreditrate. Die Quellen stehen in den Tabellen darunter."
      frage="Passt die Kreditrate noch dazu? Der kostenlose Check zeigt Monatsrate, Kaufnebenkosten und Quadratmeterpreis für Ihr Angebot."
      werte={{ art, ...(flaeche > 0 ? { flaeche } : {}) }}
    >
      <Auswahl
        titel="Was möchten Sie kaufen?"
        wert={art}
        onChange={mitZaehlung(setArt)}
        moeglich={[{ id: 'haus', label: 'Haus' }, { id: 'wohnung', label: 'Eigentumswohnung' }]}
      />
      <div className="mt-4 max-w-[220px]">
        <Field key={art} label="Wohnfläche" value={flaeche} onChange={mitZaehlung((n: number) => setGroesse({ ...groesse, [art]: n }))} suffix="m²" step={5} max={1000} />
      </div>
      <Auswahl
        titel="Personen im Haushalt"
        wert={personen[art]}
        onChange={mitZaehlung((n: number) => setPersonen({ ...personen, [art]: n }))}
        moeglich={[1, 2, 3, 4].map((n) => ({ id: n, label: n === 4 ? '4 oder mehr' : String(n) }))}
      />
      {art === 'haus' && (
        <>
          <Auswahl titel="Heizung" wert={heizung} onChange={mitZaehlung(setHeizung)} moeglich={HEIZARTEN} />
          <Auswahl titel="Baujahr" wert={baujahr} onChange={mitZaehlung(setBaujahr)} moeglich={BAUJAHRE} />
        </>
      )}
      <div aria-live="polite">
        {!r && <p className="text-sm text-ink-mid mt-4">Bitte tragen Sie die Wohnfläche ein.</p>}
        {r?.art === 'haus' && (
          <>
            <Ergebnis label="Nebenkosten im Monat" wert={`rund\u00a0${eur(Math.round(r.summe / 5) * 5)}`} farbe="text-green">
              {`Davon sind ${eur(r.posten.ruecklage)} eine Rücklage für Reparaturen.`}
            </Ergebnis>
            <Row label="Heizung und Warmwasser" value={eur(r.posten.heizen)} />
            <Row label="Strom" value={eur(r.posten.strom)} />
            <Row label="Grundsteuer, Müll und Abwasser" sub="Vier-Personen-Haus in einer mittleren Stadt" value={eur(r.posten.gebuehren)} />
            <Row label="Gebäudeversicherung" sub="sehr guter Tarif in günstiger Lage" value={eur(r.posten.versicherung)} />
            <Row label="Trinkwasser" value={eur(r.posten.wasser)} />
            <Row label={r.posten.schornstein > 0 ? 'Rundfunkbeitrag und Schornsteinfeger' : 'Rundfunkbeitrag'} value={eur(r.posten.rundfunk + r.posten.schornstein)} />
          </>
        )}
        {r?.art === 'wohnung' && (
          <>
            <Ergebnis label="Nebenkosten im Monat" wert={spanne(r.von, r.bis)} farbe="text-green">
              Das Hausgeld macht den größten Teil aus. Den genauen Betrag nennt das Exposé.
            </Ergebnis>
            <Row label="Hausgeld" sub="mit Heizung und Rücklage, 3,00 bis 4,50 €/m²" value={spanne(r.posten.hausgeldVon, r.posten.hausgeldBis)} />
            <Row label="Strom" value={eur(r.posten.strom)} />
            <Row label="Grundsteuer" value={eur(r.posten.grundsteuer)} />
            <Row label="Rundfunkbeitrag" value={eur(r.posten.rundfunk)} />
          </>
        )}
      </div>
      <Hinweis>
        Ihr Ergebnis kann abweichen. Ein schlecht gedämmtes Haus braucht mehr Energie, und Gebühren legt jede Gemeinde selbst fest.
      </Hinweis>
    </Rahmen>
  )
}
