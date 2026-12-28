import React from 'react'
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { loadFont } from '@remotion/google-fonts/CabinSketch'
import { Brand } from '../components/Chrome'
import { Highlight } from '../components/Screen'
import { C, W, body, display } from '../brand'
import { folge, grenzen } from './Erweiterung'
import { Kreis, Pfeil, Rotstift, Rums, wackeln } from './NichtKlicken'
import { ADRESSE, DAUER, DREI, EINS, ENDKLICK, ERLAUBT, FRAGE, HAKEN, KLICK, KNOPF, NOTE, T, TEXT, WENDE, type Szene } from './zubloed-takt'
import aufnahme from '../zubloed.json'
import check from '../sofortcheck.json'

// „Zu blöd, um ein Exposé zu checken?“: Schultest mit drei Fragen, null Punkten und dem kostenlosen Sofort-Check als Hilfsmittel.
// Das Angebot ist erfunden (public/expose/liebhaberhaus.html). Antworten und Nebenkosten zeigt der echte Sofort-Check auf immopruef.de dazu.
// Vor dem Rendern einmal ausführen:
//   node scripts/capture-erweiterung.mjs public/expose/liebhaberhaus.html ../dist-erweiterung/chrome zubloed
//   node scripts/capture-sofortcheck.mjs
//   node scripts/ton-mischen.mjs public/ton/roh public/ton/zu-bloed.wav musik-quiz-b public/ton/stimmen/julian-2d.mp3 --reel=zubloed   (Klänge und Stimme: scripts/ton-klaenge.json)

const kreide = loadFont('normal', { weights: ['700'], subsets: ['latin'] }).fontFamily
const TAFEL = '#1f3a2f', ROT = '#e3331d', BLAU = '#2547b8', GRUEN = '#1f8a4c', WEISS = '#f6f3e8'
const { inserat } = aufnahme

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

// ---------- 6. Hilfsmittel erlaubt: der kostenlose Sofort-Check am Handy, drei Antworten

const E = check.ergebnis.marken, LEISTE = 92, KANTE = 14
const TREFFER = [
  { stelle: E.liebhaber, kurz: 'Schwer zu bewerten' },
  { stelle: E.bezugsfrei, kurz: 'Steht leer. Nachfragen!' },
  { stelle: E.gesamt, kurz: '435.952 € statt 389.000 €' },
]

/** Handy mit der echten Seite, läuft unten aus dem Bild. children bekommt den Maßstab und zeichnet in Seitenpunkten */
const Handy: React.FC<{ x: number; y: number; w: number; roll: number; kacheln: { datei: string; y: number; h: number }[]; style?: React.CSSProperties; children?: (s: number) => React.ReactNode }> = ({ x, y, w, roll, kacheln, style, children }) => {
  const s = (w - KANTE * 2) / check.w
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: w, height: 1980 - y, background: '#111', borderRadius: '74px 74px 0 0', boxShadow: '0 30px 80px rgba(0,0,0,.55), 0 0 0 4px rgba(255,255,255,.16)', ...style }}>
      <div style={{ position: 'absolute', left: KANTE, right: KANTE, top: KANTE, bottom: 0, borderRadius: '60px 60px 0 0', overflow: 'hidden', background: C.cream }}>
        <div style={{ position: 'absolute', left: 0, top: LEISTE, transformOrigin: '0 0', transform: `scale(${s}) translateY(${-roll}px)` }}>
          {kacheln.map((k) => <Img key={k.datei} src={staticFile(k.datei)} style={{ position: 'absolute', left: 0, top: k.y, width: check.w, height: k.h }} />)}
          {children?.(s)}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: LEISTE, background: '#e6e8ec', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: '74%', height: 60, lineHeight: '58px', borderRadius: 30, background: '#fff', textAlign: 'center', fontFamily: body, fontWeight: 700, fontSize: 36, color: '#23272e' }}>immopruef.de</div>
        </div>
      </div>
    </div>
  )
}

/** Fingerkuppe: drückt bei jedem Tipp und schlägt eine Welle */
const Finger: React.FC<{ x: number; y: number; tipps: number[]; von: number; bis?: number; g: number }> = ({ x, y, tipps, von, bis = 9999, g }) => {
  const frame = useCurrentFrame()
  if (frame < von || frame > bis) return null
  const druck = Math.min(...tipps.map((t) => interpolate(frame, [t - 4, t, t + 6], [1, 0.76, 1], grenzen))), welle = tipps.map((t) => frame - t).find((d) => d >= 0 && d < 16)
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 0, height: 0, opacity: interpolate(frame, [von, von + 5], [0, 1], grenzen) }}>
      {welle !== undefined ? <div style={{ position: 'absolute', left: -g / 2, top: -g / 2, width: g, height: g, borderRadius: '50%', boxSizing: 'border-box', border: `${g * 0.09}px solid ${C.gold}`, transform: `scale(${1 + welle / 9})`, opacity: 1 - welle / 16 }} /> : null}
      <div style={{ position: 'absolute', left: -g / 2, top: -g / 2, width: g, height: g, borderRadius: '50%', boxSizing: 'border-box', background: 'rgba(212,184,122,.62)', border: `${g * 0.06}px solid #fff`, boxShadow: '0 4px 14px rgba(0,0,0,.4)', transform: `scale(${druck})` }} />
    </div>
  )
}

const Hilfsmittel: React.FC = () => {
  const lokal = useCurrentFrame(), frame = lokal + T.check
  const { fps } = useVideoConfig()
  const z = (bild: number) => bild - T.check, offen = frame >= KLICK + 3, voll = frame >= TEXT + 1
  const auf = spring({ frame: lokal - 2, fps, config: { damping: 17, stiffness: 150 }, durationInFrames: 18 })
  const oben = E.liebhaber.y - 92, unten = E.gesamt.y - 178
  const roll = folge(frame, [[KLICK + 3, oben - 330], [KLICK + 16, oben], [HAKEN[1] + 12, oben], [HAKEN[2] - 4, unten]])
  const { feld, knopf } = check.voll, einfuegen = { x: feld.x + 62, y: feld.y + 66 }
  return (
    <Tafel wackelt={[z(KLICK), z(EINS)]}>
      {offen ? (
        <>
          {TREFFER.map(({ kurz }, i) => (
            <div key={kurz} style={{ position: 'absolute', left: 84, top: 218 + i * 108, height: 96, display: 'flex', alignItems: 'center', gap: 34, fontFamily: body, fontWeight: 700, fontSize: 60, letterSpacing: -1, color: frame >= HAKEN[i] ? '#fff' : 'rgba(255,255,255,.4)', whiteSpace: 'nowrap' }}>
              <div style={{ position: 'relative', width: 74, height: 74, border: '6px solid currentColor', borderRadius: 12, boxSizing: 'border-box' }}><Zeichen ab={z(HAKEN[i])} art="haken" farbe="#5fe39a" groesse={78} dicke={15} style={{ left: -4, top: -14 }} /></div>
              {frame >= HAKEN[i] ? kurz : `Frage ${i + 1}`}
            </div>
          ))}
          <Handy x={80} y={590} w={860} roll={roll} kacheln={check.ergebnis.kacheln}>
            {(s) => TREFFER.map(({ stelle, kurz }, i) => <Highlight key={kurz} box={stelle} from={z(HAKEN[i]) - 4} to={i < 2 ? z(HAKEN[1]) + 14 : undefined} scale={s} pad={7} color={GRUEN} />)}
          </Handy>
          <Stempel ab={z(DREI)} text="3 von 3" groesse={106} farbe={GRUEN} dreh={-7} style={{ left: 72, top: 1196, background: 'rgba(253,252,246,.94)', borderRadius: 20 }} />
          <Rums ab={z(EINS)} dreh={5} style={{ position: 'absolute', left: 600, top: 1142, width: 360, height: 360, borderRadius: '50%', background: '#fdfcf6', boxShadow: '0 26px 60px rgba(0,0,0,.4)' }}>
            <Kreis ab={-99} box={{ x: 24, y: 22, w: 312, h: 316 }} dicke={16} />
            <svg viewBox="0 0 100 100" width={218} height={218} style={{ position: 'absolute', left: 62, top: 70 }} fill="none" stroke={ROT} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round"><path d="M22 44 C36 34 50 20 60 6 C58 36 55 66 52 96" /></svg>
          </Rums>
        </>
      ) : (
        <>
          <Kreide ab={2} text="Unser kostenloser" groesse={96} style={{ left: 80, top: 222 }} tempo={10} />
          <Kreide ab={12} text="Sofort-Check" groesse={158} farbe="#ffe14a" style={{ left: 78, top: 318 }} tempo={10} />
          <div style={{ position: 'absolute', left: 80, top: 524, width: 860, height: 132, ...KARO, transform: 'rotate(-1.4deg)', boxShadow: '0 20px 50px rgba(0,0,0,.4)', borderRadius: 4 }}>
            <div style={{ position: 'absolute', left: 36, top: 34, fontFamily: body, fontWeight: 700, fontSize: 50, color: C.ink }}>Hilfsmittel:</div>
            <Rotstift ab={-99} text="keine" groesse={64} farbe={BLAU} dreh={-1} style={{ position: 'absolute', left: 332, top: 28 }} />
            <svg viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: 'absolute', left: 318, top: 56, width: 196, height: 32, clipPath: `inset(-40% ${100 - interpolate(frame, [ERLAUBT - 8, ERLAUBT - 2], [0, 100], grenzen)}% -40% 0)` }}><path d="M0 6 C25 3 60 7 100 3 L99.6 6 C60 9 30 6 .4 9Z" fill={ROT} /></svg>
            <Rotstift ab={z(ERLAUBT)} text="erlaubt!" groesse={66} farbe={ROT} dreh={-3} style={{ position: 'absolute', left: 538, top: 26 }} />
          </div>
          <Handy x={110} y={694 + (1 - auf) * 900} w={760} roll={522} kacheln={voll ? check.voll.kacheln : check.leer.kacheln}>
            {(s) => (
              <>
                {frame >= TEXT - 16 && !voll ? (
                  <div style={{ position: 'absolute', left: einfuegen.x - 62, top: einfuegen.y - 24, width: 124, height: 48, lineHeight: '47px', borderRadius: 12, background: '#23272e', color: '#fff', textAlign: 'center', fontFamily: body, fontWeight: 700, fontSize: 21, boxShadow: '0 6px 18px rgba(0,0,0,.35)' }}>Einfügen</div>
                ) : null}
                {voll ? <div style={{ position: 'absolute', left: feld.x - 3, top: feld.y - 3, width: feld.w, height: feld.h, borderRadius: 12, border: `3px solid ${GRUEN}`, background: 'rgba(95,227,154,.35)', opacity: interpolate(frame, [TEXT + 1, TEXT + 14], [1, 0], grenzen) }} /> : null}
                <Finger x={folge(frame, [[TEXT - 14, einfuegen.x + 110], [TEXT - 5, einfuegen.x + 26], [TEXT + 8, einfuegen.x + 26], [KLICK - 6, knopf.x + knopf.w * 0.72]])} y={folge(frame, [[TEXT - 14, einfuegen.y + 150], [TEXT - 5, einfuegen.y + 14], [TEXT + 8, einfuegen.y + 14], [KLICK - 6, knopf.y + knopf.h * 0.6]])} tipps={[z(TEXT), z(KLICK)]} von={z(TEXT) - 14} g={78 / s} />
              </>
            )}
          </Handy>
        </>
      )}
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(frame, [KLICK, KLICK + 2, KLICK + 8], [0, 0.8, 0], grenzen) }} />
    </Tafel>
  )
}

// ---------- 7. Schluss: kostenlos, die Adresse, der Knopf

const Ende: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = (ab: number) => spring({ frame: frame - ab, fps, config: { damping: 200 }, durationInFrames: 12 })
  const klick = ENDKLICK - T.ende, knopf = KNOPF - T.ende, adresse = ADRESSE - T.ende, puls = frame < klick && frame > knopf ? ((frame - knopf) % 20) / 20 : 0
  const druck = interpolate(frame, [klick - 2, klick + 1, klick + 6], [1, 0.93, 1], grenzen)
  const chip = (text: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 26px 14px 20px', borderRadius: 99, background: 'rgba(255,255,255,.14)', fontFamily: body, fontWeight: 700, fontSize: 36, whiteSpace: 'nowrap', color: '#fff' }}>
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#5fe39a" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 13 L9.500 18.500 L20 6" /></svg>{text}
    </div>
  )
  return (
    <AbsoluteFill style={{ background: C.green, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', right: -260, top: 420, width: 1100, height: 1100, borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,184,122,.28), rgba(212,184,122,0) 70%)' }} />
      <Rums ab={0} style={{ position: 'absolute', left: 78, top: 212, fontFamily: display, fontWeight: 700, fontSize: 178, lineHeight: 1, letterSpacing: -6, color: '#fff' }}>Kostenlos.</Rums>
      <div style={{ position: 'absolute', left: 80, top: 440, width: 920, height: 176, borderRadius: 88, background: '#fff', boxShadow: '0 26px 60px rgba(0,0,0,.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: p(8), transform: `translateY(${(1 - p(8)) * 40}px) scale(${interpolate(frame, [adresse, adresse + 5, adresse + 14], [1, 1.045, 1], grenzen)})` }}>
        <div style={{ fontFamily: body, fontWeight: 700, fontSize: 84, letterSpacing: -2, color: C.green, whiteSpace: 'nowrap', marginTop: -8 }}>immopruef.de<span style={{ color: frame >= adresse ? ROT : C.green }}>/check</span></div>
      </div>
      <div style={{ position: 'absolute', left: 80, top: 664, display: 'flex', gap: 18, opacity: p(14), transform: `translateY(${(1 - p(14)) * 30}px)` }}>{chip('am Handy')}{chip('ohne Anmeldung')}{chip('sofort')}</div>
      <Rotstift ab={knopf} text={'Den Knopf finden\nSie aber, oder?'} groesse={96} farbe={C.goldLight} dreh={-3} tempo={14} style={{ position: 'absolute', left: 86, top: 812 }} />
      <Pfeil ab={knopf + 26} von={[850, 940]} mitte={[960, 1040]} nach={[800, 1126]} dicke={11} />
      <Rums ab={20} style={{ position: 'absolute', left: 80, top: 1080, width: 'fit-content' }}>
        <div style={{ position: 'relative', fontFamily: body, fontWeight: 700, fontSize: 66, letterSpacing: -1, color: C.green, background: '#fff', padding: '30px 58px 36px', borderRadius: 24, whiteSpace: 'nowrap', transform: `scale(${druck})`, boxShadow: `0 0 0 ${puls * 34}px rgba(212,184,122,${0.55 * (1 - puls)}), 0 26px 60px rgba(0,0,0,.3)` }}>
          Kostenlos testen
          <Finger x={folge(frame, [[knopf + 30, 760], [klick - 5, 520]])} y={folge(frame, [[knopf + 30, 380], [klick - 5, 92]])} tipps={[klick]} von={knopf + 30} g={96} />
        </div>
      </Rums>
      <div style={{ position: 'absolute', left: 80, top: 1282, display: 'flex', alignItems: 'center', gap: 22, fontFamily: body, fontSize: 38, color: '#fff', whiteSpace: 'nowrap', opacity: p(26) }}>
        <div style={{ width: 68, height: 68, borderRadius: 16, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Img src={staticFile('logo-c.png')} style={{ width: 48, height: 48 }} /></div>
        Am Computer auch als Chrome-Erweiterung
      </div>
      <div style={{ position: 'absolute', left: 80, right: 160, top: 1392, fontFamily: body, fontSize: 25, lineHeight: 1.45, color: 'rgba(255,255,255,.72)', opacity: p(26) }}>Angebot frei erfunden. Nebenkosten für NRW: 6,5 % Grunderwerbsteuer, rund 2 % Notar und Grundbuch, 3,57 % Makler. Chrome ist eine Marke von Google LLC.</div>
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
      {szene('check', <Hilfsmittel />)}
      {szene('ende', <Ende />)}
      <Brand light={!papier} />
      <Html5Audio src={staticFile('ton/zu-bloed.wav')} />
      {frame < T.ende ? <div style={{ position: 'absolute', ...(frame < T.check ? { left: 80, top: 1560 } : { right: 80, top: 84 }), fontFamily: body, fontSize: 26, color: papier ? 'rgba(26,26,24,.6)' : 'rgba(255,255,255,.72)' }}>Angebot frei erfunden</div> : null}
    </AbsoluteFill>
  )
}
