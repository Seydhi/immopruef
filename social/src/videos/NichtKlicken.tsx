import React from 'react'
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { loadFont } from '@remotion/google-fonts/PermanentMarker'
import { Brand } from '../components/Chrome'
import { Highlight, type Box } from '../components/Screen'
import { C, W, body, display } from '../brand'
import { Nachrichtenkarte, Zeiger, folge, grenzen } from './Erweiterung'
import { AB, DAUER, FLOSKEL, SCHRIFT, STRICH, T } from './nichtklicken-takt'
import aufnahme from '../nichtklicken.json'

// „Bitte nicht klicken. Sonst wird es ehrlich.“: freches Reel zur Browser-Erweiterung.
// Das Angebot ist erfunden (public/expose/floskelhaus.html). Preise, Erklärungen und Lücken zeigt das echte Fenster
// der Erweiterung dazu. Der Rotstift fasst sie nur frecher zusammen. Vor dem Rendern einmal ausführen:
//   node scripts/capture-erweiterung.mjs public/expose/floskelhaus.html ../dist-erweiterung/chrome nichtklicken
//   node scripts/ton-mischen.mjs public/ton/roh public/ton/nicht-klicken.wav musik-a public/ton/stimmen/julian.mp3   (Klänge und Stimme: scripts/ton-klaenge.json)

const stift = loadFont('normal', { weights: ['400'], subsets: ['latin'] }).fontFamily
const NACHT = '#0f1f19', ROT = '#ff5440'
const { inserat, fenster, nachricht } = aufnahme
const M = fenster.marken

/** Kurzes Wackeln nach einem Einschlag */
export const wackeln = (frame: number, ab: number, staerke = 16) => {
  const d = frame - ab, k = d < 0 || d > 9 ? 0 : staerke * (1 - d / 10) ** 2
  return `translate(${(random(`x${ab}/${d}`) - 0.5) * 2 * k}px, ${(random(`y${ab}/${d}`) - 0.5) * 2 * k}px)`
}

/** Knallt groß herein und sitzt nach fünf Bildern. ab < 0: steht schon da */
export const Rums: React.FC<{ ab: number; dreh?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ ab, dreh = 0, style, children }) => {
  const d = useCurrentFrame() - ab
  if (d < 0) return null
  return <div style={{ ...style, transform: `rotate(${dreh}deg) scale(${interpolate(d, [0, 4, 7], [1.55, 0.97, 1], grenzen)})`, opacity: interpolate(d, [0, 2], [0.2, 1], grenzen) }}>{children}</div>
}

/** Handschrift mit rotem Stift, schreibt sich Zeile für Zeile */
export const Rotstift: React.FC<{ ab: number; text: string; groesse: number; dreh?: number; farbe?: string; tempo?: number; style?: React.CSSProperties }> = ({ ab, text, groesse, dreh = -3, farbe = ROT, tempo = 7, style }) => {
  const frame = useCurrentFrame()
  if (frame < ab) return null
  return (
    <div style={{ fontFamily: stift, fontSize: groesse, lineHeight: 1.08, color: farbe, whiteSpace: 'nowrap', transform: `rotate(${dreh}deg)`, ...style }}>
      {text.split('\n').map((zeile, i) => (
        <div key={i} style={{ clipPath: `inset(-20% ${100 - interpolate(frame, [ab + i * tempo, ab + (i + 1) * tempo], [0, 104], grenzen)}% -20% -4%)` }}>{zeile}</div>
      ))}
    </div>
  )
}

/** Weißer Zettel mit dem Wortlaut aus dem Exposé, auf Wunsch rot durchgestrichen */
const Zettel: React.FC<{ ab: number; text: string; groesse: number; strich?: number; dreh?: number; style?: React.CSSProperties }> = ({ ab, text, groesse, strich, dreh = -1.5, style }) => {
  const frame = useCurrentFrame()
  return (
    <Rums ab={ab} dreh={dreh} style={style}>
      {text.split('\n').map((zeile, i) => {
        const p = strich === undefined ? 0 : interpolate(frame, [strich + i * 3, strich + i * 3 + 5], [0, 100], { ...grenzen, easing: Easing.out(Easing.quad) })
        return (
          <div key={i} style={{ width: 'fit-content', position: 'relative', marginTop: i ? -8 : 0, padding: '10px 28px 12px', background: '#fff', borderRadius: 10, fontFamily: body, fontWeight: 700, fontSize: groesse, lineHeight: 1.12, letterSpacing: -1, color: C.ink, whiteSpace: 'nowrap', boxShadow: '0 14px 34px rgba(0,0,0,.35)' }}>
            {zeile}
            <svg viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: 'absolute', left: -14, top: '40%', width: 'calc(100% + 28px)', height: '27%', clipPath: `inset(-30% ${100 - p}% -30% 0)` }}>
              <path d="M0 5.6 C18 3.4 52 6.4 100 2.6 L99.6 5 C60 8.8 24 6.4 .4 8.2Z" fill={ROT} />
            </svg>
          </div>
        )
      })}
    </Rums>
  )
}

/** Von Hand gezogener Kreis um eine Stelle */
export const Kreis: React.FC<{ ab: number; box: Box; dicke?: number }> = ({ ab, box: { x, y, w, h }, dicke = 9 }) => {
  const frame = useCurrentFrame()
  if (frame < ab) return null
  const px = (a: number, b: number) => `${x + w * a} ${y + h * b}`
  const d = `M${px(0.62, -0.02)} C${px(0.2, -0.1)} ${px(-0.06, 0.2)} ${px(-0.02, 0.56)} C${px(0.02, 0.98)} ${px(0.42, 1.08)} ${px(0.68, 0.99)} C${px(1.02, 0.88)} ${px(1.1, 0.4)} ${px(0.94, 0.16)} C${px(0.8, -0.06)} ${px(0.5, -0.06)} ${px(0.3, 0.05)}`
  return <svg style={{ position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'visible' }}><path d={d} pathLength={1} fill="none" stroke={ROT} strokeWidth={dicke} strokeLinecap="round" strokeDasharray="1.02" strokeDashoffset={interpolate(frame, [ab, ab + 9], [1.02, 0], grenzen)} /></svg>
}

/** Pfeil von Hand: Bogen über den Punkt (mx, my), dann die Spitze */
export const Pfeil: React.FC<{ ab: number; von: [number, number]; mitte: [number, number]; nach: [number, number]; dicke?: number }> = ({ ab, von, mitte, nach, dicke = 10 }) => {
  const frame = useCurrentFrame()
  if (frame < ab) return null
  const w = Math.atan2(nach[1] - mitte[1], nach[0] - mitte[0]), l = dicke * 4.4
  const seite = (a: number) => `${nach[0] - Math.cos(w + a) * l} ${nach[1] - Math.sin(w + a) * l}`
  return (
    <svg style={{ position: 'absolute', left: 0, top: 0, width: 1, height: 1, overflow: 'visible' }} fill="none" stroke={ROT} strokeWidth={dicke} strokeLinecap="round" strokeLinejoin="round">
      <path d={`M${von.join(' ')} Q${mitte.join(' ')} ${nach.join(' ')}`} pathLength={1} strokeDasharray="1.02" strokeDashoffset={interpolate(frame, [ab, ab + 7], [1.02, 0], grenzen)} />
      {frame >= ab + 6 ? <path d={`M${seite(0.55)} L${nach.join(' ')} L${seite(-0.55)}`} /> : null}
    </svg>
  )
}

const Etikett: React.FC<{ style?: React.CSSProperties; children: React.ReactNode }> = ({ style, children }) => (
  <div style={{ position: 'absolute', fontFamily: body, fontWeight: 700, fontSize: 30, letterSpacing: 2.5, textTransform: 'uppercase', color: C.goldLight, ...style }}>{children}</div>
)

/** Ausschnitt aus dem echten Fenster der Erweiterung, roll = oberste sichtbare Zeile in CSS-Pixeln, daten = Aufnahme */
export const Fenster: React.FC<{ y: number; h: number; roll: number; w?: number; daten?: Pick<typeof fenster, 'w' | 'kacheln'>; style?: React.CSSProperties; children?: (scale: number) => React.ReactNode }> = ({ y, h, roll, w = 920, daten = fenster, style, children }) => (
  <div style={{ position: 'absolute', left: (W - w) / 2, top: y, width: w, height: h, borderRadius: 30, overflow: 'hidden', background: C.cream, boxShadow: '0 30px 80px rgba(0,0,0,.5), 0 0 0 8px rgba(255,255,255,.12)', ...style }}>
    <div style={{ position: 'absolute', left: 0, top: 0, width: daten.w, transformOrigin: '0 0', transform: `scale(${w / daten.w}) translateY(${-roll}px)` }}>
      {daten.kacheln.map((k) => <Img key={k.datei} src={staticFile(k.datei)} style={{ position: 'absolute', left: 0, top: k.y, width: daten.w, height: k.h }} />)}
      {children?.(w / daten.w)}
    </div>
  </div>
)

const Nacht: React.FC<{ wackelt?: number[]; children: React.ReactNode }> = ({ wackelt = [0], children }) => {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{ background: NACHT, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: -200, top: -300, width: 1200, height: 1200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(61,100,85,.6), rgba(61,100,85,0) 70%)' }} />
      <div style={{ position: 'absolute', right: -420, bottom: -380, width: 1200, height: 1200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(184,151,90,.3), rgba(184,151,90,0) 70%)' }} />
      <AbsoluteFill style={{ transform: `${wackelt.map((ab) => wackeln(frame, ab)).join(' ')} scale(${interpolate(frame, [0, 6], [1.06, 1], { ...grenzen, easing: Easing.out(Easing.cubic) })})` }}>{children}</AbsoluteFill>
    </AbsoluteFill>
  )
}

const titel: React.CSSProperties = { position: 'absolute', left: 76, fontFamily: display, fontWeight: 700, color: '#fff', lineHeight: 1.02, letterSpacing: -1.5, whiteSpace: 'pre-line', fontVariantNumeric: 'lining-nums' }

// ---------- 1. Das Bad. Text steht ab dem ersten Bild, damit auch das Titelbild funktioniert

const Bad: React.FC = () => {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{ background: NACHT, overflow: 'hidden', transform: wackeln(frame, AB.zettel) }}>
      <Img src={staticFile('expose/img/bad.jpg')} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: '80% 50%', transformOrigin: '40% 74%', transform: `scale(${interpolate(frame, [0, DAUER.bad], [1.03, 1.2])})` }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(8,18,14,.9) 0%, rgba(8,18,14,.7) 28%, rgba(8,18,14,.12) 52%, rgba(8,18,14,0) 74%, rgba(8,18,14,.6) 100%)' }} />
      <div style={{ ...titel, top: 232, fontSize: 196, letterSpacing: -5 }}>749.000&nbsp;€</div>
      <Rotstift ab={-99} text="Für das hier?" groesse={124} style={{ position: 'absolute', left: 82, top: 470 }} />
      <Zettel ab={AB.zettel} text={'„Gepflegtes Reihenhaus\nmit viel Potenzial“'} groesse={64} style={{ position: 'absolute', left: 80, top: 690 }} />
      <Rotstift ab={AB.aha} text="Aha." groesse={150} dreh={-7} tempo={5} style={{ position: 'absolute', left: 640, top: 850 }} />
    </AbsoluteFill>
  )
}

// ---------- 2. Der Knopf, auf den bitte niemand klickt

const LEISTE = 52, SYMBOL = { x: 566, y: LEISTE / 2 }, AUSSCHNITT = { x: 70, y: 812, w: 940, h: 708 }
const Knopf: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const zoom = folge(frame, [[0, 1.5], [AB.klick - 6, 2.3], [AB.klick + 2, 2.3], [AB.klick + 16, 1]])
  const s = (AUSSCHNITT.w / inserat.w) * zoom, links = Math.min(inserat.w - AUSSCHNITT.w / s, SYMBOL.x - (AUSSCHNITT.w - 150) / s)
  const symbol = [AUSSCHNITT.x + (SYMBOL.x - links) * s, AUSSCHNITT.y + SYMBOL.y * s] as const
  const auf = spring({ frame: frame - AB.klick - 2, fps, config: { damping: 15, stiffness: 210 }, durationInFrames: 16 })
  const weg: [number, number, number][] = [[4, 420, 210], [22, 505, 105], [31, 520, 92], [AB.klick - 2, SYMBOL.x + 2, SYMBOL.y + 3]]
  return (
    <Nacht wackelt={[0, AB.klick]}>
      <Rums ab={-99} style={{ ...titel, top: 226, fontSize: 176, letterSpacing: -4 }}>{'Bitte nicht\nklicken.'}</Rums>
      <Rotstift ab={AB.ehrlich} text={'Sonst wird\nes ehrlich.'} groesse={84} dreh={-3} tempo={6} style={{ position: 'absolute', left: 86, top: 590 }} />
      <div style={{ position: 'absolute', left: AUSSCHNITT.x, top: AUSSCHNITT.y, width: AUSSCHNITT.w, height: AUSSCHNITT.h, borderRadius: 34, overflow: 'hidden', background: '#fff', boxShadow: '0 30px 80px rgba(0,0,0,.5), 0 0 0 8px rgba(255,255,255,.12)' }}>
        <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${s}) translateX(${-links}px)` }}>
          <Img src={staticFile(inserat.datei)} style={{ position: 'absolute', left: 0, top: LEISTE, width: inserat.w, height: inserat.h }} />
          <div style={{ position: 'absolute', left: 0, top: 0, width: inserat.w, height: LEISTE, background: '#e6e8ec', display: 'flex', alignItems: 'center', padding: '0 16px', boxSizing: 'border-box' }}>
            <div style={{ marginLeft: 60, marginRight: 52, flex: 1, height: 32, lineHeight: '32px', borderRadius: 16, background: '#fff', color: '#555b66', fontFamily: body, fontSize: 15, paddingLeft: 16 }}>makler.example/expose/2711</div>
          </div>
          <div style={{ position: 'absolute', left: SYMBOL.x - 18, top: SYMBOL.y - 18, width: 36, height: 36, borderRadius: 9, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Img src={staticFile('logo-c.png')} style={{ width: 26, height: 26 }} />
          </div>
          {frame >= AB.klick + 2 ? (
            <div style={{ position: 'absolute', left: 164, top: LEISTE + 4, width: fenster.w, height: 600, borderRadius: 12, overflow: 'hidden', background: C.cream, boxShadow: '0 18px 44px rgba(0,0,0,.4), 0 0 0 1px rgba(0,0,0,.12)', transform: `scale(${0.4 + 0.6 * auf})`, transformOrigin: `${SYMBOL.x - 164}px ${SYMBOL.y - LEISTE}px` }}>
              <Img src={staticFile(fenster.kacheln[0].datei)} style={{ width: fenster.w, height: fenster.kacheln[0].h }} />
            </div>
          ) : null}
          <Zeiger x={folge(frame, weg.map(([f, x]) => [f, x]))} y={folge(frame, weg.map(([f, , y]) => [f, y]))} klick={AB.klick} von={4} bis={DAUER.knopf} scale={s / 1.5} />
        </div>
      </div>
      {frame < AB.klick + 2 ? (
        <>
          <Kreis ab={AB.pfeil - 5} box={{ x: symbol[0] - 30 * s, y: symbol[1] - 25 * s, w: 60 * s, h: 50 * s }} dicke={11} />
          <Pfeil ab={AB.pfeil} von={[735, 540]} mitte={[930, 560]} nach={[symbol[0] + 6, symbol[1] - 30 * s]} dicke={11} />
        </>
      ) : null}
      <AbsoluteFill style={{ background: '#fff', opacity: interpolate(frame, [AB.klick, AB.klick + 1, AB.klick + 7], [0, 0.85, 0], grenzen) }} />
    </Nacht>
  )
}

// ---------- 3. Maklersprache mit dem Rotstift

const FLOSKELN: { steht: string; heisst: string; gross?: number; stelle: Box }[] = [
  { steht: '„Ideal für Handwerker“', heisst: 'Der Handwerker\nsind Sie.', stelle: M.handwerker },
  { steht: '„viel Potenzial“', heisst: 'Viel zu tun.', gross: 146, stelle: M.potenzial },
  { steht: '„verkehrsgünstige Lage“', heisst: 'Ohrstöpsel\nmitbringen?', stelle: M.lage },
  { steht: '„Nur für\nSchnellentschlossene!“', heisst: 'Bitte nicht\nnachrechnen.', stelle: M.schnell },
]
const SICHT = { y: 860, h: 660 }
const Klartext: React.FC = () => {
  const frame = useCurrentFrame()
  const hoch = SICHT.h / (920 / fenster.w)
  const roll = folge(frame, FLOSKELN.flatMap(({ stelle }, i): [number, number][] => {
    const r = stelle.y + stelle.h / 2 - hoch / 2
    return i ? [[FLOSKEL[i] - 1, FLOSKELN[i - 1].stelle.y + FLOSKELN[i - 1].stelle.h / 2 - hoch / 2], [FLOSKEL[i] + 8, r]] : [[0, r]]
  }))
  return (
    <Nacht wackelt={FLOSKEL.slice(0, 4)}>
      <Etikett style={{ left: 80, top: 214 }}>Im Exposé steht</Etikett>
      {FLOSKELN.map(({ steht, heisst, gross = 112 }, i) => {
        const zeilen = steht.split('\n').length
        return (
          <Sequence key={steht} from={FLOSKEL[i]} durationInFrames={FLOSKEL[i + 1] - FLOSKEL[i]} layout="none">
            <Zettel ab={0} text={steht} groesse={72} strich={STRICH} style={{ position: 'absolute', left: 76, top: 274 }} />
            <Rotstift ab={SCHRIFT} text={heisst} tempo={5} groesse={zeilen > 1 ? 104 : gross} style={{ position: 'absolute', left: 86, top: zeilen > 1 ? 494 : 436 }} />
          </Sequence>
        )
      })}
      <Etikett style={{ left: 80, top: 800 }}>ImmoPrüf übersetzt</Etikett>
      <Fenster y={SICHT.y} h={SICHT.h} roll={roll}>
        {(s) => FLOSKELN.map(({ steht, stelle }, i) => <Highlight key={steht} box={stelle} from={FLOSKEL[i] + 10} to={FLOSKEL[i + 1] - 4} scale={s} pad={9} />)}
      </Fenster>
    </Nacht>
  )
}

// ---------- 4. Der Preis

const Preis: React.FC = () => (
  <Nacht wackelt={[0, AB.teurer]}>
    <Rums ab={0} style={{ position: 'absolute', left: 80, top: 214 }}><Rotstift ab={-99} text="Zu spät." groesse={190} /></Rums>
    <Rums ab={AB.nachgerechnet} style={{ ...titel, top: 478, fontSize: 84 }}>Schon nachgerechnet.</Rums>
    <Fenster y={640} h={478} roll={M.preis.y - 14}>
      {() => <Kreis ab={AB.teurer - 6} box={{ x: M.mehr.x - 10, y: M.mehr.y - 7, w: M.mehr.w + 20, h: M.mehr.h + 13 }} dicke={4} />}
    </Fenster>
    <Rums ab={AB.teurer} style={{ ...titel, top: 1190, fontSize: 164, letterSpacing: -4.5 }}>43 % teurer</Rums>
    <Rums ab={AB.teurer + 6} style={{ ...titel, top: 1380, fontFamily: body, fontWeight: 500, fontSize: 52, letterSpacing: -0.5, color: C.goldLight }}>als üblich in Köln</Rums>
  </Nacht>
)

// ---------- 5. Der Eimer

/** Ausschnitt aus dem Foto (1400 × 1058) auf dem Abzug */
const FOTO = { x: 630, y: 420, w: 560, h: 437 }, ABZUG = { x: 120, y: 760, w: 840, h: 656 }
const Eimer: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const k = ABZUG.w / FOTO.w, rein = spring({ frame, fps, config: { damping: 15, stiffness: 150 }, durationInFrames: 18 })
  return (
    <Nacht wackelt={[0, AB.inklusive]}>
      <Rums ab={-99} style={{ ...titel, top: 226, fontSize: 118, letterSpacing: -3 }}>{'Rund 225.000 €\nüber dem Schnitt.'}</Rums>
      <Rotstift ab={AB.inklusive} text="Der Eimer ist inklusive." groesse={77} tempo={9} style={{ position: 'absolute', left: 84, top: 540 }} />
      <div style={{ position: 'absolute', left: ABZUG.x, top: ABZUG.y, width: ABZUG.w, height: ABZUG.h, transform: `translateY(${(1 - rein) * 900}px) rotate(${2.5 + (1 - rein) * 14}deg)` }}>
        <div style={{ position: 'absolute', inset: '-26px -26px -84px', background: '#fff', borderRadius: 8, boxShadow: '0 40px 90px rgba(0,0,0,.55)' }} />
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
          <Img src={staticFile('expose/img/bad.jpg')} style={{ position: 'absolute', left: -FOTO.x * k, top: -FOTO.y * k, width: 1400 * k }} />
        </div>
        <Kreis ab={AB.kreis} box={{ x: (795 - FOTO.x) * k, y: (629 - FOTO.y) * k, w: 118 * k, h: 120 * k }} dicke={12} />
      </div>
    </Nacht>
  )
}

// ---------- 6. Was fehlt, und die Fragen dazu

const LUECKEN = ['Baujahr', 'Energiewert', 'Alter der Heizung', 'Dach und Fenster', 'Genaue Adresse']
const Fehlt: React.FC = () => (
  <Nacht wackelt={LUECKEN.map((_, i) => (i + 1) * AB.luecke)}>
    <Rums ab={-99} style={{ ...titel, top: 226, fontSize: 118, letterSpacing: -3 }}>Und was fehlt?</Rums>
    {LUECKEN.map((name, i) => (
      <Rums key={name} ab={(i + 1) * AB.luecke} dreh={i % 2 ? 0.8 : -1} style={{ position: 'absolute', left: 80, top: 408 + i * 112, display: 'flex', alignItems: 'center', gap: 22, background: '#fff', borderRadius: 12, padding: '14px 34px 14px 24px', boxShadow: '0 14px 34px rgba(0,0,0,.35)', fontFamily: body, fontWeight: 700, fontSize: 54, letterSpacing: -0.5, lineHeight: 1.2, color: C.ink }}>
        <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke={ROT} strokeWidth="4.4" strokeLinecap="round"><path d="M4.5 5C10 10 14 14.500 19.500 19.500M19 4.500C14.500 10 10 14 5 19.500" /></svg>
        {name}
      </Rums>
    ))}
    <Rotstift ab={AB.ups} text="Ups." groesse={170} dreh={-9} tempo={5} style={{ position: 'absolute', left: 690, top: 560 }} />
    <Fenster y={1010} h={510} roll={M.fehlt.y - 26}>{(s) => <Highlight box={M.fehlt} from={8} scale={s} pad={8} />}</Fenster>
  </Nacht>
)

const Fragen: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const k = fenster.knopf, hoch = 870 / (920 / fenster.w), karte = spring({ frame: frame - AB.kopieren - 3, fps, config: { damping: 17, stiffness: 160 }, durationInFrames: 18 })
  const roll = folge(frame, [[0, k.y - hoch * 0.9], [8, k.y - hoch * 0.45]])
  return (
    <Nacht wackelt={[0, AB.kopieren]}>
      <Rums ab={-99} style={{ ...titel, top: 226, fontSize: 124, letterSpacing: -3 }}>{'5 Fragen.\nEin Klick.'}</Rums>
      <Fenster y={650} h={870} roll={roll}>
        {(s) => <Zeiger x={k.x + k.w * 0.86} y={k.y + k.h * 0.5} klick={AB.kopieren} von={0} bis={AB.kopieren + 8} scale={s} />}
      </Fenster>
      <div style={{ position: 'absolute', left: 80, right: 80, top: 640, transform: `translateY(${(1 - karte) * 1300}px) rotate(${-1.2 + (1 - karte) * 6}deg)` }}><Nachrichtenkarte text={nachricht} /></div>
      <Rotstift ab={AB.antworten} text={'Viel Spaß\nbeim Antworten!'} groesse={92} dreh={-5} style={{ position: 'absolute', left: 96, top: 1296, padding: '14px 34px', background: '#fff', borderRadius: 14, boxShadow: '0 24px 60px rgba(0,0,0,.45)' }} />
    </Nacht>
  )
}

// ---------- 7. Schluss

const Ende: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = (ab: number) => spring({ frame: frame - ab, fps, config: { damping: 200 }, durationInFrames: 14 })
  const puls = frame < AB.endklick ? (frame % 18) / 18 : 0
  const druck = interpolate(frame, [AB.endklick - 2, AB.endklick + 1, AB.endklick + 6], [1, 0.9, 1], grenzen)
  return (
    <AbsoluteFill style={{ background: C.green, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', right: -260, top: 420, width: 1100, height: 1100, borderRadius: '50%', background: 'radial-gradient(circle, rgba(212,184,122,.28), rgba(212,184,122,0) 70%)' }} />
      <Rums ab={0} style={{ position: 'absolute', left: 80, top: 214 }}><Rotstift ab={-99} text="Okay." groesse={150} farbe={C.goldLight} /></Rums>
      <Rums ab={AB.duerfen} style={{ ...titel, top: 412, fontSize: 136, letterSpacing: -3.5 }}>{'Jetzt dürfen\nSie klicken.'}</Rums>
      <div style={{ position: 'absolute', left: 80, top: 790, display: 'flex', alignItems: 'center', gap: 44, opacity: p(29), transform: `translateY(${(1 - p(29)) * 40}px)` }}>
        <div style={{ position: 'relative', width: 230, height: 230, borderRadius: 52, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 ${puls * 44}px rgba(212,184,122,${0.5 * (1 - puls)}), 0 26px 60px rgba(0,0,0,.35)`, transform: `scale(${druck})` }}>
          <Img src={staticFile('logo-c.png')} style={{ width: 164, height: 164 }} />
          <Zeiger x={folge(frame, [[36, 420], [AB.endklick - 2, 138]])} y={folge(frame, [[36, 330], [AB.endklick - 2, 132]])} klick={AB.endklick} von={36} bis={999} scale={0.62} />
        </div>
        <div style={{ color: '#fff', fontFamily: body, fontWeight: 700, fontSize: 62, lineHeight: 1.14, letterSpacing: -1 }}>ImmoPrüf<br />für Chrome<div style={{ fontWeight: 500, fontSize: 38, letterSpacing: 0, color: C.goldLight, marginTop: 12 }}>Kostenlos, ohne Anmeldung</div></div>
      </div>
      <div style={{ position: 'absolute', left: 80, top: 1110, opacity: p(37), transform: `translateY(${(1 - p(37)) * 30}px)` }}>
        <div style={{ width: 'fit-content', fontFamily: body, fontWeight: 700, fontSize: 70, letterSpacing: -1, color: C.green, background: '#fff', padding: '22px 48px 26px', borderRadius: 22 }}>immopruef.de</div>
        <div style={{ fontFamily: body, fontSize: 38, lineHeight: 1.4, color: '#fff', marginTop: 26 }}>Am Handy: Exposé-Text dort einfügen.</div>
      </div>
      <div style={{ position: 'absolute', left: 80, right: 150, top: 1420, fontFamily: body, fontSize: 25, lineHeight: 1.45, color: 'rgba(255,255,255,.72)', opacity: p(37) }}>Angebot frei erfunden. Vergleichswert: Durchschnitt aus 250 Verkäufen von Reihenmittelhäusern in Köln 2025, Gutachterausschüsse NRW. Kein Gutachten. Chrome ist eine Marke von Google LLC.</div>
    </AbsoluteFill>
  )
}

export const NichtKlicken: React.FC = () => {
  const frame = useCurrentFrame()
  const szene = (name: keyof typeof T, Inhalt: React.FC) => <Sequence from={T[name]} durationInFrames={DAUER[name]}><Inhalt /></Sequence>
  return (
    <AbsoluteFill style={{ background: NACHT }}>
      {szene('bad', Bad)}
      {szene('knopf', Knopf)}
      {szene('klartext', Klartext)}
      {szene('preis', Preis)}
      {szene('eimer', Eimer)}
      {szene('fehlt', Fehlt)}
      {szene('fragen', Fragen)}
      {szene('ende', Ende)}
      <Brand light />
      <Html5Audio src={staticFile('ton/nicht-klicken.wav')} />
      {frame < T.ende ? <div style={{ position: 'absolute', left: 80, top: 1560, fontFamily: body, fontSize: 26, color: 'rgba(255,255,255,.66)' }}>Angebot frei erfunden, Vergleichswerte echt</div> : null}
    </AbsoluteFill>
  )
}
