// Rechner zu Kredit, Förderung und Grundbuch. Formeln: lib/artikelrechner.ts
import { useState } from 'react'
import { Field, Row } from '../calcUi'
import { eur } from '../../lib/kaufnebenkosten'
import {
  eigenheimrente, elternzeitBudget, kfwFamilien, KFW_ZINS_FAMILIEN, vergleicheZinsbindung, vorfaelligkeit, vormerkungKosten, type KfwWeg,
} from '../../lib/artikelrechner'
import { Auswahl, Ergebnis, Hinweis, Rahmen } from './artikelCheckTeile'
import { centgenau, hundert, mitZaehlung, prozent } from './artikelCheckHilfen'

// ─── Zinsbindung ───

export function ZinsbindungCheck() {
  const [darlehen, setDarlehen] = useState(300000)
  const [tilgung, setTilgung] = useState(2)
  const [zins10, setZins10] = useState(3.92)
  const [zins15, setZins15] = useState(4.12)
  const r = vergleicheZinsbindung({ darlehen, zins10, zins15, tilgung })
  const faelle = r && [
    { zins: Math.max(0, Math.round((zins10 - 1) * 10) / 10), wort: 'fällt auf' },
    { zins: Math.round((zins10 + 2) * 10) / 10, wort: 'steigt auf' },
  ].map((f) => ({ ...f, vorteil: r.vorteil15(f.zins) }))

  return (
    <Rahmen
      titel="10 oder 15 Jahre? Ihr Angebot im Vergleich"
      einleitung="Tragen Sie die zwei Zinssätze ein, die Ihnen die Bank nennt. Voreingestellt sind Bestzinsen vom 21. Dezember 2026."
      frage="Passt die Immobilie zu dieser Rate? Der kostenlose Check zeigt Quadratmeterpreis, Nebenkosten und Monatsrate für Ihr Angebot."
    >
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
        <Field label="Darlehen" value={darlehen} onChange={mitZaehlung(setDarlehen)} suffix="€" step={10000} />
        <Field label="Tilgung im ersten Jahr" value={tilgung} onChange={mitZaehlung(setTilgung)} suffix="%" step={0.5} max={10} />
        <Field label="Zins bei 10 Jahren" value={zins10} onChange={mitZaehlung(setZins10)} suffix="%" step={0.05} max={15} />
        <Field label="Zins bei 15 Jahren" value={zins15} onChange={mitZaehlung(setZins15)} suffix="%" step={0.05} max={15} />
      </div>
      <div aria-live="polite">
        {r && faelle ? (
          <>
            <Ergebnis label="15 Jahre lohnen sich, wenn der Bauzins in zehn Jahren höher liegt als" wert={prozent(r.grenze)} farbe="text-green">
              {zins15 <= zins10
                ? 'Die längere Bindung kostet hier nichts extra. Dann spricht alles für 15 Jahre.'
                : 'Liegt er dann niedriger, sind 10 Jahre günstiger.'}
            </Ergebnis>
            {faelle.map((f) => (
              <Row
                key={f.wort}
                label={`Der Zins ${f.wort} ${prozent(f.zins, 1)}`}
                sub={`${f.vorteil > 0 ? '15' : '10'} Jahre sind günstiger, gerechnet auf 15 Jahre`}
                value={`um\u00a0${hundert(Math.abs(f.vorteil))}`}
              />
            ))}
            <Row label="Monatsrate in beiden Fällen" value={eur(r.rate)} />
          </>
        ) : (
          <p className="text-sm text-ink-mid mt-4">
            Bitte füllen Sie alle Felder aus. Bei einer sehr hohen Tilgung ist der Kredit schon vor Ablauf der 15 Jahre abbezahlt.
          </p>
        )}
      </div>
      <Hinweis>
        Beide Varianten rechnen wir mit derselben Rate. Bei gefallenen Zinsen nutzt die Rechnung Ihr Recht, nach zehn Jahren und sechs Monaten zu kündigen.
      </Hinweis>
    </Rahmen>
  )
}

// ─── Vorfälligkeitsentschädigung ───

export function VorfaelligkeitsCheck() {
  const [schuld, setSchuld] = useState(200000)
  const [zins, setZins] = useState(1.5)
  const [rate, setRate] = useState(900)
  const [jahre, setJahre] = useState(5)
  const [sondertilgung, setSondertilgung] = useState(0)
  const [rendite, setRendite] = useState(3.5)
  const r = vorfaelligkeit({ schuld, zins, rate, jahre, sondertilgung, rendite })

  return (
    <Rahmen
      titel="Vorfälligkeitsentschädigung schätzen"
      einleitung="Die Zahlen stehen im Kreditvertrag und im letzten Kontoauszug zum Darlehen. Die Eingaben bleiben in Ihrem Browser."
      frage="Sie verkaufen, um etwas Neues zu kaufen? Der kostenlose Check zeigt für das neue Angebot Quadratmeterpreis, Nebenkosten und Monatsrate."
    >
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
        <Field label="Restschuld" value={schuld} onChange={mitZaehlung(setSchuld)} suffix="€" step={5000} />
        <Field label="Sollzins im Vertrag" value={zins} onChange={mitZaehlung(setZins)} suffix="%" step={0.1} max={15} />
        <Field label="Monatsrate" value={rate} onChange={mitZaehlung(setRate)} suffix="€" step={50} />
        <Field label="Jahre bis zum Ende der Zinsbindung" value={jahre} onChange={mitZaehlung(setJahre)} suffix="J." step={0.5} max={10.5} />
        <Field label="Erlaubte Sondertilgung im Jahr" value={sondertilgung} onChange={mitZaehlung(setSondertilgung)} suffix="€" step={1000} />
        <Field label="Rendite der Pfandbriefe" value={rendite} onChange={mitZaehlung(setRendite)} suffix="%" step={0.1} max={15} />
      </div>
      <div aria-live="polite">
        {r === null ? (
          <p className="text-sm text-ink-mid mt-4">Bitte prüfen Sie die Eingaben. Die Monatsrate muss höher sein als die monatlichen Zinsen.</p>
        ) : r < 50 ? (
          <Ergebnis label="Voraussichtliche Entschädigung" wert={'0\u00a0€'} farbe="text-green">
            Ihr Vertragszins liegt unter der Rendite, zu der die Bank das Geld neu anlegen kann. Ihr entsteht dann in der Regel kein Schaden.
          </Ergebnis>
        ) : (
          <Ergebnis label="Mehr als das sollte die Bank nicht verlangen" wert={`rund\u00a0${hundert(r)}`}>
            Davon muss sie noch ersparte Risiko- und Verwaltungskosten abziehen. Verlangt sie mehr, lassen Sie die Abrechnung prüfen.
          </Ergebnis>
        )}
      </div>
      <Hinweis>
        Schätzung nach der Aktiv-Passiv-Methode mit einer einheitlichen Rendite. Mitte Dezember 2026 brachten Pfandbriefe gut 3,5&nbsp;%.
        Bei Verträgen über zehn Jahre zählen die Jahre nur bis zu Ihrem Kündigungsrecht, also höchstens 10,5 Jahre nach der Auszahlung.
      </Hinweis>
    </Rahmen>
  )
}

// ─── Auflassungsvormerkung ───

export function VormerkungCheck() {
  const [preis, setPreis] = useState(350000)
  const r = vormerkungKosten(preis)

  return (
    <Rahmen
      titel="Was kostet die Auflassungsvormerkung?"
      einleitung="Tragen Sie den Kaufpreis ein. Die Eingabe bleibt in Ihrem Browser."
      frage="Noch vor dem Notartermin? Der kostenlose Check zeigt Quadratmeterpreis, Gesamtkosten und die offenen Fragen zu Ihrem Objekt."
      werte={preis >= 1000 ? { preis } : {}}
    >
      <div className="max-w-[260px]">
        <Field label="Kaufpreis" value={preis} onChange={mitZaehlung(setPreis)} suffix="€" step={10000} />
      </div>
      <div className="mt-3" aria-live="polite">
        <Row label="Eintragung im Grundbuch" sub="halbe Gebühr nach dem GNotKG" value={centgenau(r.eintragung)} />
        <Row label="Löschung nach dem Eigentumswechsel" sub="fester Betrag" value={centgenau(r.loeschung)} />
        <Row label="Zusammen" value={centgenau(r.summe)} strong />
      </div>
      <Hinweis>
        Das Grundbuchamt berechnet keine Umsatzsteuer. Notar, Umschreibung und Grundschuld kommen dazu. Alles zusammen rechnet der{' '}
        <a href="/notarkosten-rechner" className="text-green underline underline-offset-2 hover:text-green-mid">Notarkosten-Rechner</a>.
      </Hinweis>
    </Rahmen>
  )
}

// ─── Eigenheimrente ab 2027 ───

export function ZulagenCheck() {
  const [monat, setMonat] = useState(100)
  const [kinder, setKinder] = useState(1)
  const jahr = monat * 12
  const r = eigenheimrente(jahr, kinder)

  return (
    <Rahmen
      titel="Zulagen-Rechner: Eigenheimrente ab 2027"
      einleitung="Tragen Sie ein, was Sie im Monat selbst einzahlen oder tilgen. Die Eingaben bleiben in Ihrem Browser."
      frage="Schon eine Immobilie im Blick? Der kostenlose Check zeigt Quadratmeterpreis, Nebenkosten und die Monatsrate, die dazugehört."
    >
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
        <Field label="Eigener Beitrag im Monat" value={monat} onChange={mitZaehlung(setMonat)} suffix="€" step={10} />
        <Field label="Kinder" value={kinder} onChange={mitZaehlung(setKinder)} suffix="" max={12} />
      </div>
      <div aria-live="polite">
        <Ergebnis label="Zulagen vom Staat im Jahr" wert={eur(r.summe)} farbe="text-green">
          {r.summe === 0
            ? 'Zulagen gibt es ab 120 € Eigenbeitrag im Jahr, also ab 10 € im Monat.'
            : jahr > 1800
              ? 'Mehr geht nicht: Gefördert werden höchstens 1.800 € im Jahr, also 150 € im Monat.'
              : `Das sind ${prozent((r.summe / jahr) * 100, 0)} auf Ihren eigenen Beitrag von ${eur(jahr)}.`}
        </Ergebnis>
        <Row label="Grundzulage" sub="50 Cent je Euro bis 360 €, danach 25 Cent" value={eur(r.grundzulage)} />
        <Row label="Kinderzulage" sub="1 € je Euro, höchstens 300 € je Kind" value={eur(r.kinderzulage)} />
      </div>
      <Hinweis>
        Regeln des Altersvorsorgereformgesetzes, gültig ab 1. Januar 2027. Die Kinderzulage gibt es je Kind nur einmal, nicht für beide Eltern.
      </Hinweis>
    </Rahmen>
  )
}

// ─── Elternzeit ───

export function ElternzeitCheck() {
  const [zuHause, setZuHause] = useState(2000)
  const [arbeitet, setArbeitet] = useState(2800)
  const [ausgaben, setAusgaben] = useState(1900)
  const [wohnen, setWohnen] = useState(1700)
  const r = elternzeitBudget({ zuHause, arbeitet, ausgaben, wohnen })
  const farbe = (n: number) => (n < 0 ? 'text-red-700' : n < 200 ? 'text-amber-800' : 'text-green')

  return (
    <Rahmen
      titel="Reicht das Geld auch in der Elternzeit?"
      einleitung="Tragen Sie Ihre Beträge pro Monat ein. Die Eingaben bleiben in Ihrem Browser."
      frage="Schon ein Haus im Blick? Der kostenlose Check zeigt Quadratmeterpreis, Nebenkosten und die Monatsrate für Ihr Angebot."
    >
      <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-4">
        <Field label="Netto von dem, der zu Hause bleibt" value={zuHause} onChange={mitZaehlung(setZuHause)} suffix="€" step={100} />
        <Field label="Netto von dem, der arbeitet" value={arbeitet} onChange={mitZaehlung(setArbeitet)} suffix="€" step={100} />
        <Field label="Ausgaben ohne Wohnen" value={ausgaben} onChange={mitZaehlung(setAusgaben)} suffix="€" step={100} />
        <Field label="Kreditrate und Hauskosten" value={wohnen} onChange={mitZaehlung(setWohnen)} suffix="€" step={100} />
      </div>
      <div aria-live="polite">
        <Ergebnis label={r.mitGeld < 0 ? 'In der Elternzeit fehlen im Monat' : 'In der Elternzeit bleiben im Monat'} wert={eur(Math.abs(r.mitGeld))} farbe={farbe(r.mitGeld)}>
          {r.mitGeld < 0
            ? `Für zwölf Monate brauchen Sie rund ${hundert(-r.mitGeld * 12)} Rücklage oder eine kleinere Rate.`
            : r.mitGeld < 200
              ? 'Das ist knapp. Eine Reparatur oder ein teurer Monat bringt Sie schon ins Minus.'
              : 'Mit Elterngeld geht die Rechnung auf. Prüfen Sie auch die Zeit danach.'}
        </Ergebnis>
        <Row label="Heute mit zwei Gehältern" value={eur(r.heute)} />
        <Row label="Geschätztes Elterngeld" sub="höchstens zwölf Monate je Elternteil" value={eur(r.geld)} />
        <Row label="Nach dem Elterngeld mit einem Gehalt" value={eur(r.danach)} />
      </div>
      <Hinweis>
        Vereinfachte Schätzung nach § 2 BEEG ohne Kindergeld und Geschwisterbonus. Die genaue Höhe nennt die Elterngeldstelle.
        Über 175.000&nbsp;€ zu versteuerndem Einkommen gibt es kein Elterngeld.
      </Hinweis>
    </Rahmen>
  )
}

// ─── KfW-Kredite für Familien ───

const WEGE: { id: KfwWeg; label: string }[] = [
  { id: 'neubau', label: 'Neubau' },
  { id: 'neubau-qng', label: 'Neubau mit QNG-Siegel' },
  { id: 'altbau', label: 'Altbau Klasse F, G, H' },
]

const KINDER = [1, 2, 3, 4, 5].map((n) => ({ id: n, label: n === 5 ? '5 und mehr' : String(n) }))

export function KfwCheck() {
  const [weg, setWeg] = useState<KfwWeg>('neubau')
  const [kinder, setKinder] = useState(2)
  const [bankzins, setBankzins] = useState(4)
  const r = kfwFamilien(weg, kinder, bankzins)

  return (
    <Rahmen
      titel="KfW-Kredit für Ihre Familie berechnen"
      einleitung="Wählen Sie Vorhaben und Kinderzahl. Die Eingaben bleiben in Ihrem Browser."
      frage="Schon ein Haus gefunden? Der kostenlose Check zeigt Quadratmeterpreis, Nebenkosten und welche Angaben zu Energie und Zustand fehlen."
      werte={weg === 'altbau' ? { art: 'haus' } : {}}
    >
      <Auswahl titel="Ihr Vorhaben" wert={weg} moeglich={WEGE} onChange={mitZaehlung(setWeg)} />
      <Auswahl titel="Kinder unter 18 Jahren" wert={kinder} moeglich={KINDER} onChange={mitZaehlung(setKinder)} />
      <div className="max-w-[260px] mt-4">
        <Field label="Zins Ihrer Bank zum Vergleich" value={bankzins} onChange={mitZaehlung(setBankzins)} suffix="%" step={0.1} max={15} />
      </div>
      <div aria-live="polite">
        <Ergebnis label={`Höchster Kredit, Programm ${weg === 'altbau' ? '308' : '300'}`} wert={`${eur(r.betrag)} zu ${prozent(KFW_ZINS_FAMILIEN)}`} farbe="text-green" />
        <Row label="Einkommensgrenze" sub="zu versteuern, Schnitt aus zwei Jahren" value={`${eur(r.einkommen)}${kinder === 5 ? ' und mehr' : ''}`} />
        <Row label="Zinsen in zehn Jahren bei der KfW" value={`rund\u00a0${hundert(r.zinsenKfw)}`} />
        <Row label="Dieselbe Summe bei Ihrer Bank" sub={`zu ${prozent(bankzins, 1)}`} value={`rund\u00a0${hundert(r.zinsenBank)}`} />
        <Row label="Ihr Vorteil" value={`rund\u00a0${hundert(Math.max(0, r.vorteil))}`} strong />
      </div>
      <Hinweis>
        Sollzins der KfW vom 17. Dezember 2026 für 25 Jahre Laufzeit, davon 3 ohne Tilgung, und 10 Jahre Zinsbindung. Es gilt der Zins am Tag der Zusage.
      </Hinweis>
    </Rahmen>
  )
}
