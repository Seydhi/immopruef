import React from 'react'
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { loadFont } from '@remotion/google-fonts/CabinSketch'
import { Brand } from '../components/Chrome'
import { Highlight } from '../components/Screen'
import { C, W, body, display } from '../brand'
import { Zeiger, folge, grenzen } from './Erweiterung'
import { Fenster, Kreis, Pfeil, Rotstift, Rums, wackeln } from './NichtKlicken'
import { DAUER, DREI, EINS, ENDKLICK, ERLAUBT, FRAGE, HAKEN, KLICK, KNOPF, NOTE, T, WENDE, type Szene } from './zubloed-takt'
import aufnahme from '../zubloed.json'

// „Zu blöd, um ein Exposé zu checken?“: Schultest mit drei Fragen, null Punkten und der Erweiterung als Hilfsmittel.
// Das Angebot ist erfunden (public/expose/liebhaberhaus.html). Antworten und Nebenkosten zeigt das echte Fenster der Erweiterung dazu.
// Vor dem Rendern einmal ausführen:
//   node scripts/capture-erweiterung.mjs public/expose/liebhaberhaus.html ../dist-erweiterung/chrome zubloed
//   node scripts/ton-mischen.mjs public/ton/roh public/ton/zu-bloed.wav musik-quiz-b public/ton/stimmen/julian-2d.mp3 --reel=zubloed   (Klänge und Stimme: scripts/ton-klaenge.json)

const kreide = loadFont('normal', { weights: ['700'], subsets: ['latin'] }).fontFamily
const TAFEL = '#1f3a2f', ROT = '#e3331d', BLAU = '#2547b8', GRUEN = '#1f8a4c', WEISS = '#f6f3e8'
const { inserat, fenster } = aufnahme
const M = fenster.marken

// ---------- Untergründe

/** Schultafel mit Wischspuren und Holzrahmen */
const Tafel: React.FC<{ wackelt?: number[]; children: React.ReactNode }> = ({ wackelt = [], children }) => {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 38%, #2f5344 0%, ${TAFEL} 62%, #152a22 100%)`, overflow: 'hidden' }}>
      {Array.from({ length: 7 }, (_, i) => (
        <div key={i} style={{ position: 'absolute', left: random(`l${i}`) * 900 - 200, top: random(`t${i}`) * 1700, width: 700 + random(`w${i}`) * 500, height: 90 + random(`h${i}`) * 120, borderRadius: '50%', background: 'rgba(255,255,255,.045)', filter: 'blur(26px)', transform: `rotate(${-24 + random(`r${i}`) * 30}deg)` }} />
      ))}
      <AbsoluteFill style={{ boxShadow: 'inset 0 0 0 20px #8d6540, inset 0 0 0 24px rgba(0,0,0,.35), inset 0 0 90px rgba(0,0,0,.45)' }} />
      <AbsoluteFill style={{ transform: wackelt.map((ab) => wackeln(frame, ab)).join(' ') || undefined }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  )
}

const KARO = { background: '#fdfcf6', backgroundImage: 'linear-gradient(rgba(84,130,196,.2) 2px, transparent 2px), linear-gradient(90deg, rgba(84,130,196,.2) 2px, transparent 2px)', backgroundSize: '54px 54px' }
/** Kariertes Blatt, füllt das Bild. Rechts der rote Korrekturrand */
const Blatt: React.FC<{ wackelt?: number[]; children: React.ReactNode }> = ({ wackelt = [], children }) => {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{ ...KARO, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 54, top: 0, width: 3, height: '100%', background: 'rgba(227,51,29,.45)' }} />
      <AbsoluteFill style={{ transform: wackelt.map((ab) => wackeln(frame, ab)).join(' ') || undefined }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  )
}

/** Mit Kreide geschrieben, Zeile für Zeile. ab < 0: steht schon da */
const Kreide: React.FC<{ ab: number; text: string; groesse: number; farbe?: string; tempo?: number; dreh?: number; style?: React.CSSProperties }> = ({ ab, text, groesse, farbe = WEISS, tempo = 8, dreh = -1.5, style }) => (
  <Rotstift ab={ab} text={text} groesse={groesse} farbe={farbe} tempo={tempo} dreh={dreh} style={{ fontFamily: kreide, fontWeight: 700, letterSpacing: -1, position: 'absolute', textShadow: '0 0 10px rgba(255,255,255,.22)', ...style }} />
)

/** Gummistempel: knallt schräg aufs Blatt */
const Stempel: React.FC<{ ab: number; text: string; groesse: number; farbe?: string; dreh?: number; style?: React.CSSProperties }> = ({ ab, text, groesse, farbe = ROT, dreh = -9, style }) => (
  <Rums ab={ab} dreh={dreh} style={{ position: 'absolute', ...style }}>
    <div style={{ border: `${groesse * 0.075}px solid ${farbe}`, borderRadius: groesse * 0.16, padding: `${groesse * 0.02}px ${groesse * 0.26}px ${groesse * 0.06}px`, fontFamily: body, fontWeight: 700, fontSize: groesse, lineHeight: 1.1, letterSpacing: groesse * 0.03, color: farbe, textTransform: 'uppercase', whiteSpace: 'nowrap', background: 'rgba(253,252,246,.9)', boxShadow: `inset 0 0 0 ${groesse * 0.03}px rgba(253,252,246,.9), inset 0 0 0 ${groesse * 0.045}px ${farbe}` }}>{text}</div>
  </Rums>
)

/** Strich von Hand: Kreuz oder Haken in einem Feld von 100 × 100 */
const Zeichen: React.FC<{ ab: number; art: 'kreuz' | 'haken'; farbe: string; groesse: number; dicke?: number; style?: React.CSSProperties }> = ({ ab, art, farbe, groesse, dicke = 13, style }) => {
  const frame = useCurrentFrame()
  if (frame < ab) return null
  const zug = (von: number) => interpolate(frame, [ab + von, ab + von + 4], [1.05, 0], grenzen)
  return (
    <svg viewBox="0 0 100 100" width={groesse} height={groesse} style={{ position: 'absolute', overflow: 'visible', ...style }} fill="none" stroke={farbe} strokeWidth={dicke} strokeLinecap="round" strokeLinejoin="round">
      {(art === 'kreuz' ? ['M8 6 C34 34 66 62 96 98', 'M94 2 C64 30 34 64 4 96'] : ['M4 54 C16 66 26 80 34 96 C48 58 72 22 112 -12']).map((d, i) => <path key={d} d={d} pathLength={1} strokeDasharray="1.05" strokeDashoffset={zug(i * 4)} />)}
    </svg>
  )
}

const klein: React.CSSProperties = { position: 'absolute', fontFamily: body, fontWeight: 700, color: C.inkMid }

/** Streifen aus dem gezeigten Exposé: Foto und Überschrift, die Stelle gelb angestrichen */
const Expose: React.FC<{ von: number; bis: number; stelle: { x: number; y: number; w: number; h: number }; anstrich: number; w?: number; dreh?: number; style?: React.CSSProperties }> = ({ von, bis, stelle, anstrich, w = 900, dreh = -1.2, style }) => {
  const frame = useCurrentFrame(), s = w / inserat.w
  return (
    <div style={{ position: 'absolute', width: w, height: (bis - von) * s, overflow: 'hidden', background: '#fff', borderRadius: 6, boxShadow: '0 18px 44px rgba(30,30,20,.3)', transform: `rotate(${dreh}deg)`, ...style }}>
      <Img src={staticFile(inserat.datei)} style={{ position: 'absolute', left: 0, top: -von * s, width: w, height: inserat.h * s }} />
      <div style={{ position: 'absolute', left: (stelle.x - 5) * s, top: (stelle.y - von - 1) * s, width: (stelle.w + 10) * s * interpolate(frame, [anstrich, anstrich + 9], [0, 1], { ...grenzen, easing: Easing.out(Easing.quad) }), height: (stelle.h + 2) * s, background: '#ffe14a', mixBlendMode: 'multiply', borderRadius: 8, transform: 'rotate(-.6deg)' }} />
    </div>
  )
}

// ---------- 1. Die Frage an der Tafel, ab dem ersten Bild lesbar (Titelbild)

const Frage0: React.FC = () => {
  const frame = useCurrentFrame()
  return (
    <Tafel wackelt={[0]}>
      <AbsoluteFill style={{ transform: `scale(${interpolate(frame, [0, 80], [1, 1.035])})` }}>
        <Kreide ab={-99} text="Zu blöd," groesse={250} style={{ left: 74, top: 236 }} />
        <Kreide ab={-99} text={'um ein Exposé\nzu checken'} groesse={124} style={{ left: 84, top: 520 }} />
        <Expose von={96} bis={446} stelle={inserat.worte.Liebhaberobjekt} anstrich={999} w={820} dreh={3} style={{ left: 120, top: 880 }} />
        {/* Klebestreifen */}
        <div style={{ position: 'absolute', left: 420, top: 852, width: 200, height: 60, background: 'rgba(240,226,178,.86)', transform: 'rotate(1.5deg)', boxShadow: '0 4px 10px rgba(0,0,0,.18)' }} />
        <Kreide ab={-99} text="?" groesse={250} dreh={10} farbe="#ffe14a" style={{ left: 730, top: 622 }} />
      </AbsoluteFill>
    </Tafel>
  )
}

// ---------- 2. Das Blatt knallt auf den Tisch

const Kopf: React.FC = () => {
  const frame = useCurrentFrame()
  const zeile = (name: string, wert: string, top: number, farbe = BLAU) => (
    <div style={{ position: 'absolute', left: 96, right: 90, top, display: 'flex', alignItems: 'baseline', gap: 26, fontFamily: body, fontWeight: 700, fontSize: 50, color: C.ink }}>
      <span style={{ whiteSpace: 'nowrap' }}>{name}</span>
      <span style={{ flex: 1, borderBottom: '4px dotted rgba(26,26,24,.4)', paddingBottom: 4 }}><Rotstift ab={-99} text={wert} groesse={66} dreh={-1} farbe={farbe} style={{ display: 'inline-block' }} /></span>
    </div>
  )
  return (
    <Tafel wackelt={[2]}>
      <div style={{ position: 'absolute', left: 60, top: 230, width: 960, height: 1230, ...KARO, boxShadow: '0 40px 90px rgba(0,0,0,.5)', transform: `rotate(${interpolate(frame, [0, 4, 7], [-9, -1.2, -1.8], grenzen)}deg) scale(${interpolate(frame, [0, 3, 6], [1.5, 0.98, 1], grenzen)})` }}>
        <div style={{ position: 'absolute', left: 54, top: 0, width: 3, height: '100%', background: 'rgba(227,51,29,.45)' }} />
        <div style={{ position: 'absolute', left: 96, top: 80, fontFamily: display, fontWeight: 700, fontSize: 150, lineHeight: 1, letterSpacing: -4, color: C.ink }}>Kleiner<br />Test</div>
        {zeile('Name:', 'Sie', 470)}
        {zeile('Fach:', 'Exposé lesen', 630)}
        {zeile('Hilfsmittel:', 'keine', 790)}
        {zeile('Punkte:', '\u00a0\u00a0\u00a0\u00a0\u00a0von 3', 950)}
      </div>
    </Tafel>
  )
}

// ---------- 3. Drei Fragen

type Aufgabe = { nr: number; von: number; bis: number; stelle: { x: number; y: number; w: number; h: number }; frage: string; a: string; b: string; rot: string; gross?: number; rechnung?: string }
const AUFGABEN: Aufgabe[] = [
  { nr: 1, von: 200, bis: 446, stelle: inserat.worte.Liebhaberobjekt, frage: 'Was heißt das?', a: 'Zum Verlieben', b: 'Schwer zu bewerten', rot: 'Ihre Bank\nliebt es nicht.', gross: 124 },
  { nr: 2, von: 200, bis: 446, stelle: inserat.worte['sofort bezugsfrei'], frage: 'Und das?', a: 'Glück gehabt', b: 'Das Haus steht leer', rot: 'Fragen Sie mal,\nwarum.', gross: 118 },
  { nr: 3, von: 290, bis: 536, stelle: inserat.preis, frage: 'Was zahlen Sie am Ende?', a: '389.000 €, steht da', b: 'Da kommt was drauf', rot: 'Eher\n436.000 €', gross: 158, rechnung: 'mit Grunderwerbsteuer,\nNotar und Makler' },
]
const Aufgabenblatt: React.FC<{ i: number }> = ({ i }) => {
  const frame = useCurrentFrame()
  const { nr, von, bis, stelle, frage, a, b, rot, gross = 110, rechnung } = AUFGABEN[i]
  const z = Object.fromEntries(Object.entries(FRAGE[i]).map(([k, v]) => [k, v - FRAGE[i].ab])) as (typeof FRAGE)[number]
  const antwort = (text: string, top: number, kind: React.ReactNode) => (
    <div style={{ position: 'absolute', left: 96, top, height: 84, display: 'flex', alignItems: 'center', gap: 34, fontFamily: body, fontWeight: 700, fontSize: 66, letterSpacing: -1.2, color: C.ink, whiteSpace: 'nowrap' }}>
      <div style={{ position: 'relative', width: 76, height: 76, border: `6px solid ${C.ink}`, borderRadius: 10, background: '#fff', boxSizing: 'border-box' }}>{kind}</div>
      {text}
    </div>
  )
  return (
    <Blatt wackelt={[z.falsch]}>
      <div style={{ ...klein, left: 96, top: 200, fontSize: 44, letterSpacing: 1 }}>Frage {nr} von 3</div>
      <div style={{ ...klein, right: 90, top: 200, fontSize: 44 }}>___ / 1 Punkt</div>
      <Rotstift ab={z.falsch + 6} text="0" groesse={92} dreh={-6} farbe={ROT} style={{ position: 'absolute', left: 742, top: 158 }} />
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${interpolate(frame, [0, 6], [70, 0], { ...grenzen, easing: Easing.out(Easing.cubic) })}px)` }}>
        <Expose von={von} bis={bis} stelle={stelle} anstrich={2} style={{ left: 90, top: 292 }} />
        <div style={{ position: 'absolute', left: 96, top: 712, fontFamily: display, fontWeight: 700, fontSize: 78, letterSpacing: -1.8, color: C.ink, whiteSpace: 'nowrap' }}>{frage}</div>
        {antwort(a, 850, <Zeichen ab={z.kreuz} art="kreuz" farbe={BLAU} groesse={84} style={{ left: -10, top: -12 }} />)}
        {antwort(b, 966, <Zeichen ab={z.richtig} art="haken" farbe={ROT} groesse={84} style={{ left: -4, top: -16 }} />)}
      </div>
      <Stempel ab={z.falsch} text="Falsch" groesse={116} dreh={-7} style={{ left: 540, top: 818 }} />
      <Rotstift ab={z.zusatz} text={rot} groesse={gross} farbe={ROT} dreh={-3} tempo={7} style={{ position: 'absolute', left: 96, top: 1120 }} />
      {rechnung ? <Rums ab={z.zusatz + 16} style={{ position: 'absolute', left: 520, top: 1130, fontFamily: body, fontWeight: 700, fontSize: 38, lineHeight: 1.3, color: C.inkMid, whiteSpace: 'pre-line' }}>{rechnung}</Rums> : null}
    </Blatt>
  )
}

// ---------- 4. Null von drei. Setzen, sechs.

const Zeugnis: React.FC = () => {
  const ab = NOTE - T.note
  return (
    <Blatt wackelt={[0, ab]}>
      <div style={{ ...klein, left: 96, top: 226, fontSize: 56 }}>Ergebnis</div>
      <Rums ab={-99} style={{ position: 'absolute', left: 88, top: 300, fontFamily: display, fontWeight: 700, fontSize: 210, lineHeight: 1, letterSpacing: -7, fontVariantNumeric: 'lining-nums', color: C.ink, whiteSpace: 'nowrap' }}>0 von 3</Rums>
      <div style={{ ...klein, left: 96, top: 660, fontSize: 56 }}>Note</div>
      <Rums ab={ab} dreh={-6} style={{ position: 'absolute', left: 410, top: 650 }}><Rotstift ab={-99} text="6" groesse={620} farbe={ROT} dreh={0} style={{ lineHeight: 0.95 }} /></Rums>
      <Kreis ab={ab + 4} box={{ x: 320, y: 640, w: 600, h: 640 }} dicke={20} />
      <Rotstift ab={ab + 10} text="Setzen!" groesse={120} farbe={ROT} dreh={-8} style={{ position: 'absolute', left: 470, top: 1316 }} />
    </Blatt>
  )
}

// ---------- 5. Die Wende: Blatt zerknüllt, Tafel

/** Zwölf Ecken: aus dem Blatt wird eine Papierkugel */
const RAND = [[0, 0], [33, 0], [67, 0], [100, 0], [100, 33], [100, 67], [100, 100], [67, 100], [33, 100], [0, 100], [0, 67], [0, 33]]
const KUGEL = RAND.map((_, i) => { const w = ((i * 30 - 135) * Math.PI) / 180, r = 40 + random(`k${i}`) * 9; return [50 + Math.cos(w) * r, 50 + Math.sin(w) * r * (W / 1920)] })
const Kugel: React.FC = () => {
  const frame = useCurrentFrame()
  if (frame > 24) return null
  const p = interpolate(frame, [0, 9], [0, 1], { ...grenzen, easing: Easing.inOut(Easing.quad) }), weg = interpolate(frame, [9, 22], [0, 1], { ...grenzen, easing: Easing.in(Easing.quad) })
  const ecken = RAND.map(([x, y], i) => `${x + (KUGEL[i][0] - x) * p}% ${y + (KUGEL[i][1] - y) * p}%`).join(', ')
  return (
    <AbsoluteFill style={{ transform: `translate(${weg * 900}px, ${-weg * 500 + Math.sin(weg * Math.PI) * -500}px) rotate(${p * 40 + weg * 300}deg) scale(${1 - p * 0.5})`, filter: 'drop-shadow(0 30px 40px rgba(0,0,0,.45))' }}>
      <AbsoluteFill style={{ ...KARO, clipPath: `polygon(${ecken})` }}>
        <Rotstift ab={-99} text="6" groesse={620} farbe={ROT} dreh={-6} style={{ position: 'absolute', left: 410, top: 650, lineHeight: 0.95 }} />
        {Array.from({ length: 9 }, (_, i) => <div key={i} style={{ position: 'absolute', left: 80 + random(`fx${i}`) * 700, top: 420 + random(`fy${i}`) * 900, width: 420, height: 150, background: 'linear-gradient(180deg, rgba(40,40,30,.34), rgba(255,255,255,0))', transform: `rotate(${random(`fr${i}`) * 180}deg)`, opacity: p }} />)}
      </AbsoluteFill>
    </AbsoluteFill>
  )
}
const Wende: React.FC = () => {
  const z = { bloed: WENDE.bloed - T.wende, verkaufen: WENDE.verkaufen - T.wende, erklaeren: WENDE.erklaeren - T.wende }
  const frame = useCurrentFrame(), strich = interpolate(frame, [z.erklaeren + 12, z.erklaeren + 19], [0, 100], grenzen)
  return (
    <Tafel wackelt={[z.bloed + 17]}>
      <Kreide ab={z.bloed} text="Sie sind" groesse={150} style={{ left: 80, top: 236 }} tempo={8} />
      <Rums ab={z.bloed + 17} dreh={-2} style={{ position: 'absolute', left: 74, top: 388 }}><Kreide ab={-99} text="NICHT" groesse={300} farbe="#ffe14a" style={{ position: 'relative' }} /></Rums>
      <Kreide ab={z.bloed + 26} text="zu blöd." groesse={190} style={{ left: 84, top: 696 }} />
      <Kreide ab={z.verkaufen} text={'Exposés wollen\nverkaufen.'} groesse={124} style={{ left: 84, top: 1010 }} tempo={13} />
      <Kreide ab={z.erklaeren} text="Nicht erklären." groesse={124} farbe="#ff9c86" style={{ left: 84, top: 1300 }} tempo={12} />
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: 'absolute', left: 96, top: 1440, width: 800, height: 40, clipPath: `inset(-40% ${100 - strich}% -40% 0)`, transform: 'rotate(-2deg)' }}><path d="M0 6 C25 3 60 7 100 3 L99.6 5.4 C60 9 30 5.6 .4 8.4Z" fill="#ff9c86" /></svg>
      <Kugel />
    </Tafel>
  )
}

// ---------- 6. Hilfsmittel erlaubt: ein Klick, drei Antworten

const LEISTE = 52, SYMBOL = { x: 566, y: LEISTE / 2 }, AUSSCHNITT = { x: 70, y: 800, w: 940, h: 700 }
const TREFFER = [
  { stelle: M.liebhaber, kurz: 'Schwer zu bewerten' },
  { stelle: M.bezugsfrei, kurz: 'Steht leer. Nachfragen!' },
  { stelle: M.gesamt, kurz: '435.952 € statt 389.000 €' },
]
const Hilfsmittel: React.FC = () => {
  const frame = useCurrentFrame() + T.klick
  const { fps } = useVideoConfig()
  const klick = KLICK, offen = frame >= klick + 14
  const zoom = folge(frame, [[T.klick, 1.5], [klick - 6, 2.2], [klick + 2, 2.2], [klick + 13, 1]])
  const s = (AUSSCHNITT.w / inserat.w) * zoom, links = Math.min(inserat.w - AUSSCHNITT.w / s, SYMBOL.x - (AUSSCHNITT.w - 150) / s)
  const auf = spring({ frame: frame - klick - 2, fps, config: { damping: 15, stiffness: 210 }, durationInFrames: 14 })
  const weg: [number, number, number][] = [[T.klick + 6, 430, 220], [T.klick + 40, 500, 120], [klick - 3, SYMBOL.x + 2, SYMBOL.y + 3]]
  const hoch = 860 / (920 / fenster.w), oben = M.klartext.y - 18, unten = M.gesamt.y - hoch * 0.6
  const roll = folge(frame, [[klick + 14, oben], [HAKEN[1] + 10, oben], [HAKEN[2] - 6, unten]])
  return (
    <Tafel wackelt={[KLICK - T.klick, EINS - T.klick]}>
      {offen ? (
        <>
          {TREFFER.map(({ kurz }, i) => (
            <div key={kurz} style={{ position: 'absolute', left: 84, top: 218 + i * 112, height: 96, display: 'flex', alignItems: 'center', gap: 34, fontFamily: body, fontWeight: 700, fontSize: 60, letterSpacing: -1, color: frame >= HAKEN[i] ? '#fff' : 'rgba(255,255,255,.4)', whiteSpace: 'nowrap' }}>
              <div style={{ position: 'relative', width: 74, height: 74, border: '6px solid currentColor', borderRadius: 12, boxSizing: 'border-box' }}><Zeichen ab={HAKEN[i] - T.klick} art="haken" farbe="#5fe39a" groesse={78} dicke={15} style={{ left: -4, top: -14 }} /></div>
              {frame >= HAKEN[i] ? kurz : `Frage ${i + 1}`}
            </div>
          ))}
          <Fenster y={640} h={860} roll={roll} daten={fenster}>
            {(k) => TREFFER.map(({ stelle, kurz }, i) => <Highlight key={kurz} box={stelle} from={HAKEN[i] - T.klick - 4} to={i < 2 ? HAKEN[1] - T.klick + 14 : undefined} scale={k} pad={8} color={GRUEN} />)}
          </Fenster>
          <Stempel ab={DREI - T.klick} text="3 von 3" groesse={124} farbe={GRUEN} dreh={-7} style={{ left: 96, top: 1050 }} />
          <Rums ab={EINS - T.klick} dreh={5} style={{ position: 'absolute', left: 600, top: 1090, width: 380, height: 380, borderRadius: '50%', background: '#fdfcf6', boxShadow: '0 26px 60px rgba(0,0,0,.4)' }}>
            <Kreis ab={-99} box={{ x: 26, y: 24, w: 328, h: 332 }} dicke={16} />
            <svg viewBox="0 0 100 100" width={230} height={230} style={{ position: 'absolute', left: 66, top: 74 }} fill="none" stroke={ROT} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"><path d="M22 44 C36 34 50 20 60 6 C58 36 55 66 52 96" /></svg>
          </Rums>
        </>
      ) : (
        <>
          <Kreide ab={2} text={'Unsere\nChrome-Erweiterung'} groesse={97} style={{ left: 80, top: 236 }} tempo={12} />
          <div style={{ position: 'absolute', left: 80, top: 530, width: 900, height: 170, ...KARO, transform: 'rotate(-1.4deg)', boxShadow: '0 20px 50px rgba(0,0,0,.4)', borderRadius: 4 }}>
            <div style={{ position: 'absolute', left: 36, top: 52, fontFamily: body, fontWeight: 700, fontSize: 54, color: C.ink }}>Hilfsmittel:</div>
            <Rotstift ab={-99} text="keine" groesse={72} farbe={BLAU} dreh={-1} style={{ position: 'absolute', left: 366, top: 44 }} />
            <svg viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: 'absolute', left: 350, top: 76, width: 220, height: 34, clipPath: `inset(-40% ${100 - interpolate(frame, [ERLAUBT - 8, ERLAUBT - 2], [0, 100], grenzen)}% -40% 0)` }}><path d="M0 6 C25 3 60 7 100 3 L99.6 6 C60 9 30 6 .4 9Z" fill={ROT} /></svg>
            <Rotstift ab={ERLAUBT - T.klick} text="erlaubt!" groesse={76} farbe={ROT} dreh={-4} style={{ position: 'absolute', left: 586, top: 38 }} />
          </div>
          <div style={{ position: 'absolute', left: AUSSCHNITT.x, top: AUSSCHNITT.y, width: AUSSCHNITT.w, height: AUSSCHNITT.h, borderRadius: 34, overflow: 'hidden', background: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,.5), 0 0 0 8px rgba(255,255,255,.14)' }}>
            <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${s}) translateX(${-links}px)` }}>
              <Img src={staticFile(inserat.datei)} style={{ position: 'absolute', left: 0, top: LEISTE, width: inserat.w, height: inserat.h }} />
              <div style={{ position: 'absolute', left: 0, top: 0, width: inserat.w, height: LEISTE, background: '#e6e8ec', display: 'flex', alignItems: 'center', padding: '0 16px', boxSizing: 'border-box' }}>
                <div style={{ marginLeft: 60, marginRight: 52, flex: 1, height: 32, lineHeight: '32px', borderRadius: 16, background: '#fff', color: '#555b66', fontFamily: body, fontSize: 15, paddingLeft: 16 }}>makler.example/expose/2711</div>
              </div>
              <div style={{ position: 'absolute', left: SYMBOL.x - 18, top: SYMBOL.y - 18, width: 36, height: 36, borderRadius: 9, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Img src={staticFile('logo-c.png')} style={{ width: 26, height: 26 }} /></div>
              {frame >= klick + 2 ? (
                <div style={{ position: 'absolute', left: 164, top: LEISTE + 4, width: fenster.w, height: 600, borderRadius: 12, overflow: 'hidden', background: C.cream, boxShadow: '0 18px 44px rgba(0,0,0,.4), 0 0 0 1px rgba(0,0,0,.12)', transform: `scale(${0.4 + 0.6 * auf})`, transformOrigin: `${SYMBOL.x - 164}px ${SYMBOL.y - LEISTE}px` }}>
                  <Img src={staticFile(fenster.kacheln[0].datei)} style={{ width: fenster.w, height: fenster.kacheln[0].h }} />
                </div>
              ) : null}
              <Zeiger x={folge(frame, weg.map(([f, x]) => [f, x]))} y={folge(frame, weg.map(([f, , y]) => [f, y]))} klick={klick - T.klick} von={6} bis={DAUER.klick} scale={s / 1.5} />
            </div>
          </div>
        </>
      )}
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(frame, [klick, klick + 1, klick + 6], [0, 0.8, 0], grenzen) }} />
    </Tafel>
  )
}

// ---------- 7. Schluss: Den Knopf finden Sie aber, oder?

const Ende: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = (ab: number) => spring({ frame: frame - ab, fps, config: { damping: 200 }, durationInFrames: 12 })
  const klick = ENDKLICK - T.ende, knopf = KNOPF - T.ende, puls = frame < klick && frame > knopf ? ((frame - knopf) % 20) / 20 : 0
  const druck = interpolate(frame, [klick - 2, klick + 1, klick + 6], [1, 0.93, 1], grenzen)
  const chip = (text: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '12px 28px 14px 22px', borderRadius: 99, background: 'rgba(255,255,255,.14)', fontFamily: body, fontWeight: 700, fontSize: 38, whiteSpace: 'nowrap', color: '#fff' }}>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#5fe39a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13 L9.500 18.500 L20 6" /></svg>{text}
    </div>
  )
  return (
    <AbsoluteFill style={{ background: C.green, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', right: -260, top: 420, width: 1100, height: 1100, borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,184,122,.28), rgba(212,184,122,0) 70%)' }} />
      <Rums ab={0} style={{ position: 'absolute', left: 78, top: 212, fontFamily: display, fontWeight: 700, fontSize: 178, lineHeight: 1, letterSpacing: -6, color: '#fff' }}>Kostenlos.</Rums>
      <div style={{ position: 'absolute', left: 80, top: 456, display: 'flex', alignItems: 'center', gap: 40, opacity: p(5), transform: `translateY(${(1 - p(5)) * 40}px)` }}>
        <div style={{ width: 190, height: 190, borderRadius: 44, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 26px 60px rgba(0,0,0,.35)' }}><Img src={staticFile('logo-c.png')} style={{ width: 136, height: 136 }} /></div>
        <div style={{ color: '#fff', fontFamily: body, fontWeight: 700, fontSize: 70, lineHeight: 1.12, letterSpacing: -1.4 }}>ImmoPrüf<div style={{ fontWeight: 700, fontSize: 50, letterSpacing: -0.5, color: C.goldLight, marginTop: 6 }}>Unsere Chrome-Erweiterung</div></div>
      </div>
      <div style={{ position: 'absolute', left: 80, top: 712, display: 'flex', gap: 18, opacity: p(12), transform: `translateY(${(1 - p(12)) * 30}px)` }}>{chip('Chrome')}{chip('Brave')}{chip('ohne Anmeldung')}</div>
      <Rotstift ab={knopf} text={'Den Knopf finden\nSie aber, oder?'} groesse={96} farbe={C.goldLight} dreh={-3} tempo={14} style={{ position: 'absolute', left: 86, top: 862 }} />
      <Pfeil ab={knopf + 26} von={[880, 990]} mitte={[1010, 1100]} nach={[930, 1176]} dicke={11} />
      <Rums ab={8} style={{ position: 'absolute', left: 80, top: 1140, width: 'fit-content' }}>
        <div style={{ position: 'relative', fontFamily: body, fontWeight: 700, fontSize: 62, letterSpacing: -1, color: C.green, background: '#fff', padding: '30px 54px 34px', borderRadius: 24, whiteSpace: 'nowrap', transform: `scale(${druck})`, boxShadow: `0 0 0 ${puls * 34}px rgba(212,184,122,${0.55 * (1 - puls)}), 0 26px 60px rgba(0,0,0,.3)` }}>
          Zum Chrome Web Store
          <Zeiger x={folge(frame, [[knopf + 14, 900], [klick - 3, 560]])} y={folge(frame, [[knopf + 14, 420], [klick - 3, 74]])} klick={klick} von={knopf + 14} bis={999} scale={0.62} />
        </div>
      </Rums>
      <div style={{ position: 'absolute', left: 80, top: 1318, fontFamily: body, fontSize: 37, lineHeight: 1.4, color: '#fff', opacity: p(14) }}>Am Handy: Exposé-Text einfügen auf <b>immopruef.de</b></div>
      <div style={{ position: 'absolute', left: 80, right: 150, top: 1412, fontFamily: body, fontSize: 25, lineHeight: 1.45, color: 'rgba(255,255,255,.72)', opacity: p(14) }}>Angebot frei erfunden. Nebenkosten für NRW: 6,5 % Grunderwerbsteuer, rund 2 % Notar und Grundbuch, 3,57 % Makler. Chrome ist eine Marke von Google LLC, Brave von Brave Software, Inc.</div>
    </AbsoluteFill>
  )
}

export const ZuBloed: React.FC = () => {
  const frame = useCurrentFrame()
  const szene = (name: Szene, kind: React.ReactNode) => <Sequence from={T[name]} durationInFrames={DAUER[name]}>{kind}</Sequence>
  const papier = frame >= T.frage1 && frame < T.wende
  return (
    <AbsoluteFill style={{ background: TAFEL }}>
      {szene('tafel', <Frage0 />)}
      {szene('test', <Kopf />)}
      {szene('frage1', <Aufgabenblatt i={0} />)}
      {szene('frage2', <Aufgabenblatt i={1} />)}
      {szene('frage3', <Aufgabenblatt i={2} />)}
      {szene('note', <Zeugnis />)}
      {szene('wende', <Wende />)}
      {szene('klick', <Hilfsmittel />)}
      {szene('ende', <Ende />)}
      <Brand light={!papier} />
      <Html5Audio src={staticFile('ton/zu-bloed.wav')} />
      {frame < T.ende ? <div style={{ position: 'absolute', left: 80, top: 1560, fontFamily: body, fontSize: 26, color: papier ? 'rgba(26,26,24,.6)' : 'rgba(255,255,255,.66)' }}>Angebot frei erfunden</div> : null}
    </AbsoluteFill>
  )
}
