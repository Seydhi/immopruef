import React from 'react'
import { AbsoluteFill, Easing, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Background, Brand, Caption, EndCard, Footnote, Progress } from '../components/Chrome'
import { Highlight, camAt, type Box, type Key } from '../components/Screen'
import { C, SCREEN, body, display } from '../brand'
import aufnahme from '../erweiterung.json'

// Die Erweiterung im Einsatz: Angebot, Klick, Preis, Klartext, Lücken, Kosten (720 Frames = 24 s).
// Alle Zahlen stammen aus dem echten Fenster mit dem erfundenen Beispielangebot (scripts/capture-erweiterung.mjs).
export const ERWEITERUNG_FRAMES = 720

const { inserat, fenster, nachricht } = aufnahme
const M = fenster.marken
/** Beginn der Abschnitte */
const T = { klick: 84, preis: 136, klartext: 262, fehlt: 372, fragen: 452, kosten: 560, ende: 640 }

// Browserfenster in CSS-Pixeln: Leiste, darunter das Angebot, rechts das Fenster der Erweiterung
const LEISTE = 52, FENSTER = { x: 164, y: LEISTE + 4, w: 420, h: 600 }, SYMBOL = { x: 566, y: LEISTE / 2 }
const GRUND = SCREEN.w / inserat.w
const weich = Easing.bezier(0.65, 0, 0.35, 1)
export const grenzen = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const

/** Wert zwischen Stützstellen, weich angefahren und gebremst */
export const folge = (frame: number, stellen: [number, number][]) => {
  const i = stellen.findIndex(([f]) => frame < f)
  if (i === 0) return stellen[0][1]
  if (i < 0) return stellen[stellen.length - 1][1]
  return interpolate(frame, [stellen[i - 1][0], stellen[i][0]], [stellen[i - 1][1], stellen[i][1]], { ...grenzen, easing: weich })
}

const KAMERA: Key[] = [
  { f: 0, cy: 333, cx: 300, zoom: 1 },
  { f: 10, cy: 333, cx: 300, zoom: 1 },
  { f: 44, cy: 470, cx: 232, zoom: 1.3 },
  { f: 58, cy: 470, cx: 232, zoom: 1.3 },
  { f: 82, cy: 333, cx: 300, zoom: 1 },
  { f: 116, cy: 333, cx: 300, zoom: 1 },
  { f: 146, cy: 300, cx: 374, zoom: 1.5 },
  { f: T.ende, cy: 300, cx: 374, zoom: 1.5 },
]
/** So weit rollen, dass die Überschrift der Karte frei unter dem oberen Rand steht */
const bis = (m: Box) => m.y - 54
const SCROLL: [number, number][] = [
  [T.preis - 4, 0], [T.preis + 26, bis(M.preis)],
  [T.klartext - 6, bis(M.preis)], [T.klartext + 24, bis(M.klartext)],
  [T.fehlt - 6, bis(M.klartext)], [T.fehlt + 24, bis(M.fehlt)],
  [T.fragen - 16, bis(M.fehlt)], [T.fragen + 16, M.kopieren.y - 322],
  [T.kosten - 10, M.kopieren.y - 322], [T.kosten + 18, bis(M.kosten)],
]
const ZEIGER: [number, number, number][] = [
  [T.klick - 32, 330, 690], [T.klick, SYMBOL.x + 2, SYMBOL.y + 2], [T.klick + 14, SYMBOL.x + 2, SYMBOL.y + 2],
]

/** Mauszeiger mit Klickwelle, bleibt bei jeder Vergrößerung gleich groß */
export const Zeiger: React.FC<{ x: number; y: number; klick: number; von: number; bis: number; scale: number }> = ({ x, y, klick, von, bis, scale }) => {
  const frame = useCurrentFrame()
  if (frame < von || frame > bis) return null
  const g = 74 / scale, d = frame - klick
  const druck = interpolate(d, [-3, 1, 7], [1, 0.82, 1], grenzen), welle = interpolate(d, [0, 20], [0, 1], grenzen)
  return (
    <div style={{ position: 'absolute', left: x, top: y, opacity: interpolate(frame, [von, von + 6, bis - 6, bis], [0, 1, 1, 0], grenzen) }}>
      {d >= 0 && d < 20 ? <div style={{ position: 'absolute', left: -g * welle, top: -g * welle, width: g * 2 * welle, height: g * 2 * welle, borderRadius: '50%', border: `${6 / scale}px solid ${C.gold}`, opacity: 1 - welle }} /> : null}
      <svg width={g} height={g} viewBox="0 0 24 24" style={{ position: 'absolute', left: 0, top: 0, transform: `scale(${druck})`, transformOrigin: '0 0', filter: 'drop-shadow(0 1px 1.5px rgba(0,0,0,.4))' }}>
        <path d="M1 1v17.2l4.7-4.4 2.9 6.6 3.4-1.5-2.9-6.4h6.4z" fill="#111" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
      </svg>
    </div>
  )
}

const Browserfenster: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const cam = camAt(KAMERA, frame), s = GRUND * (cam.zoom ?? 1)
  const breit = SCREEN.w / s, hoch = SCREEN.h / s
  const links = Math.max(0, Math.min(inserat.w - breit, cam.cx - breit / 2)), oben = Math.max(0, cam.cy - hoch / 2)
  const auf = spring({ frame: frame - T.klick - 5, fps, config: { damping: 16, stiffness: 170 }, durationInFrames: 22 })
  const roll = folge(frame, SCROLL), k = fenster.knopf
  const zx = folge(frame, ZEIGER.map(([f, x]) => [f, x])), zy = folge(frame, ZEIGER.map(([f, , y]) => [f, y]))
  const rahmen = (m: Box, von: number, bis: number, rand = 5) => <Highlight box={m} from={von} to={bis} scale={s} pad={rand} />
  return (
    <div style={{ position: 'absolute', left: SCREEN.x, top: SCREEN.y, width: SCREEN.w, height: SCREEN.h, borderRadius: 44, overflow: 'hidden', background: '#f3f4f6', boxShadow: '0 40px 90px rgba(26,26,24,0.28), 0 0 0 10px rgba(255,255,255,0.65)' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `scale(${s}) translate(${-links}px, ${-oben}px)` }}>
        <Img src={staticFile(inserat.datei)} style={{ position: 'absolute', left: 0, top: LEISTE, width: inserat.w, height: inserat.h }} />
        <div style={{ position: 'absolute', left: 0, top: 0, width: inserat.w, height: LEISTE, background: '#e6e8ec', display: 'flex', alignItems: 'center', padding: '0 16px', gap: 7, boxSizing: 'border-box' }}>
          {[0, 1, 2].map((i) => <div key={i} style={{ width: 11, height: 11, borderRadius: 6, background: '#c3c7ce' }} />)}
          <div style={{ marginLeft: 10, marginRight: 52, flex: 1, height: 32, lineHeight: '32px', borderRadius: 16, background: '#fff', color: '#555b66', fontFamily: body, fontSize: 15, paddingLeft: 16 }}>makler.example/expose/2711</div>
        </div>
        <div style={{ position: 'absolute', left: SYMBOL.x - 18, top: SYMBOL.y - 18, width: 36, height: 36, borderRadius: 9, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 0 0 ${interpolate(frame, [T.klick - 26, T.klick - 14], [0, 2.5], grenzen)}px ${C.gold}` }}>
          <Img src={staticFile('logo-c.png')} style={{ width: 26, height: 26 }} />
        </div>
        {rahmen({ x: inserat.preis.x, y: inserat.preis.y + LEISTE, w: inserat.preis.w, h: inserat.preis.h }, 34, 66)}
        {frame >= T.klick + 5 ? (
          <div style={{ position: 'absolute', left: FENSTER.x, top: FENSTER.y, width: FENSTER.w, height: FENSTER.h, borderRadius: 12, overflow: 'hidden', background: C.cream, boxShadow: '0 18px 44px rgba(0,0,0,.34), 0 0 0 1px rgba(0,0,0,.12)', opacity: Math.min(1, auf * 1.4), transform: `scale(${0.6 + 0.4 * auf})`, transformOrigin: `${SYMBOL.x - FENSTER.x}px ${SYMBOL.y - FENSTER.y}px` }}>
            <div style={{ position: 'absolute', left: 0, top: 0, width: fenster.w, transform: `translateY(${-roll}px)` }}>
              {fenster.kacheln.map((x) => <Img key={x.datei} src={staticFile(x.datei)} style={{ position: 'absolute', left: 0, top: x.y, width: fenster.w, height: x.h }} />)}
              {rahmen(M.mehr, T.preis + 34, T.klartext - 12)}
              {rahmen(M.potenzial, T.klartext + 44, T.fehlt - 10)}
              {rahmen(M.fehlt, T.fehlt + 34, T.fragen - 12)}
              {rahmen(M.gesamt, T.kosten + 28, T.ende)}
              <Zeiger x={k.x + k.w * 0.62} y={k.y + k.h * 0.55} klick={T.fragen + 30} von={T.fragen + 10} bis={T.fragen + 48} scale={s} />
            </div>
          </div>
        ) : null}
        <Zeiger x={zx} y={zy} klick={T.klick} von={T.klick - 32} bis={T.klick + 18} scale={s} />
      </div>
      <Nachricht />
    </div>
  )
}

/** Die kopierte Nachricht, wie sie in der Zwischenablage liegt */
export const Nachrichtenkarte: React.FC<{ text: string }> = ({ text }) => (
  <div style={{ background: '#fff', borderRadius: 26, overflow: 'hidden', boxShadow: '0 30px 70px rgba(0,0,0,.4)' }}>
    <div style={{ background: C.green, color: '#fff', fontFamily: body, fontWeight: 700, fontSize: 32, padding: '22px 34px', display: 'flex', alignItems: 'center', gap: 16 }}>
      <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={C.goldLight} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12.5l5.2 5.2L20 7" /></svg>
      Nachricht kopiert
    </div>
    <div style={{ whiteSpace: 'pre-line', fontFamily: body, fontSize: 28.5, lineHeight: 1.38, color: C.ink, padding: '28px 34px 34px' }}>{text}</div>
  </div>
)

const Nachricht: React.FC = () => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const von = T.fragen + 36, bis = T.kosten - 8
  if (frame < von || frame > bis + 14) return null
  const rein = spring({ frame: frame - von, fps, config: { damping: 19, stiffness: 150 }, durationInFrames: 22 })
  const raus = interpolate(frame, [bis, bis + 14], [0, 1], { ...grenzen, easing: Easing.in(Easing.cubic) })
  return (
    <>
      <div style={{ position: 'absolute', inset: 0, background: `rgba(26,26,24,${0.42 * rein * (1 - raus)})` }} />
      <div style={{ position: 'absolute', left: 44, right: 44, top: 74, transform: `translateY(${(1 - rein + raus) * 1000}px) rotate(${(1 - rein) * 3}deg)` }}><Nachrichtenkarte text={nachricht} /></div>
    </>
  )
}

/** Überschrift mit eigenem Inhalt, gleiche Stelle und gleicher Takt wie <Caption> */
const Kopf: React.FC<{ from: number; to: number; kicker: string; children: React.ReactNode }> = ({ from, to, kicker, children }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  if (frame < from - 2 || frame > to + 10) return null
  const raus = interpolate(frame, [to, to + 10], [0, 1], grenzen), rein = spring({ frame: frame - from, fps, config: { damping: 200 }, durationInFrames: 14 })
  return (
    <div style={{ position: 'absolute', left: 80, right: 80, top: 175, opacity: 1 - raus, transform: `translateY(${raus * -30}px)` }}>
      <div style={{ display: 'inline-block', fontFamily: body, fontWeight: 700, fontSize: 30, letterSpacing: 3, textTransform: 'uppercase', color: '#fff', background: C.gold, padding: '8px 18px', borderRadius: 8, marginBottom: 22, opacity: rein, transform: `translateX(${(1 - rein) * -40}px)` }}>{kicker}</div>
      {children}
    </div>
  )
}

const Rein: React.FC<{ ab: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ ab, style, children }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const p = spring({ frame: frame - ab, fps, config: { damping: 18, stiffness: 160 }, durationInFrames: 18 })
  return <div style={{ ...style, opacity: Math.min(1, p), transform: `translateY(${(1 - p) * 40}px)` }}>{children}</div>
}

const gross: React.CSSProperties = { fontFamily: display, fontWeight: 600, color: C.ink, lineHeight: 1.05, fontVariantNumeric: 'lining-nums' }
const klein: React.CSSProperties = { fontFamily: body, fontSize: 38, lineHeight: 1.35, color: C.inkMid }
const tausend = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, '.')

const Zaehlt: React.FC<{ von: number; bis: number; ab: number; dauer: number }> = ({ von, bis, ab, dauer }) => (
  <>{tausend(interpolate(useCurrentFrame(), [ab, ab + dauer], [von, bis], { ...grenzen, easing: Easing.out(Easing.cubic) }))}</>
)

const PUNKTE: [string, boolean][] = [['Grundstück', true], ['Baujahr', false], ['Energiewert', false], ['Heizung', false], ['Dach und Fenster', false], ['Adresse', false]]

/** Die sechs Punkte, einer steht im Angebot, fünf fehlen */
const Punkte: React.FC<{ ab: number }> = ({ ab }) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 16px', marginTop: 28 }}>
      {PUNKTE.map(([name, da], i) => {
        const p = spring({ frame: frame - ab - i * 5, fps, config: { damping: 14, stiffness: 190 }, durationInFrames: 16 })
        return (
          <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 12, fontFamily: body, fontWeight: 500, fontSize: 34, color: da ? C.greenMid : C.ink, background: '#fff', border: `3px solid ${da ? C.greenMid : C.red}`, borderRadius: 14, padding: '10px 20px', opacity: Math.min(1, p), transform: `scale(${0.7 + 0.3 * p})` }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={da ? C.greenMid : C.red} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round"><path d={da ? 'M4 12.5l5.2 5.2L20 7' : 'M5 5l14 14M19 5L5 19'} /></svg>
            {name}
          </div>
        )
      })}
    </div>
  )
}

export const Erweiterung: React.FC = () => {
  const frame = useCurrentFrame()
  const strich = interpolate(frame, [T.klartext + 34, T.klartext + 46], [0, 100], { ...grenzen, easing: Easing.out(Easing.cubic) })
  return (
    <AbsoluteFill>
      <Background />
      <Brand />
      <Caption from={-40} to={T.klick - 18} big title="589.000 € für dieses Haus." sub="Fair oder zu teuer?" />
      <Caption from={T.klick - 6} to={T.preis - 4} title="Ein Klick neben dem Angebot" sub="ImmoPrüf liest die Seite, die gerade offen ist." />
      <Browserfenster />

      <Kopf from={T.preis + 8} to={T.klartext - 12} kicker="Preis">
        <Rein ab={T.preis + 12} style={{ ...gross, fontSize: 168, color: C.green, lineHeight: 0.95 }}><Zaehlt von={0} bis={22} ab={T.preis + 14} dauer={34} /> % mehr</Rein>
        <Rein ab={T.preis + 40} style={{ ...klein, marginTop: 16 }}>als Käufer in Neuss im Schnitt gezahlt haben</Rein>
      </Kopf>

      <Kopf from={T.klartext + 4} to={T.fehlt - 12} kicker="Maklersprache">
        <Rein ab={T.klartext + 8} style={{ ...gross, fontSize: 88, position: 'relative', display: 'inline-block', color: strich > 50 ? C.inkLight : C.ink }}>
          „viel Potenzial“
          <span style={{ position: 'absolute', left: -8, top: '56%', height: 9, borderRadius: 5, width: `calc(${strich}% + ${strich * 0.16}px)`, background: C.red }} />
        </Rein>
        <Rein ab={T.klartext + 48} style={{ ...gross, fontSize: 88, color: C.green, marginTop: 14 }}>Hier ist viel zu tun.</Rein>
      </Kopf>

      <Kopf from={T.fehlt + 4} to={T.fragen - 6} kicker="Lücken">
        <Rein ab={T.fehlt + 8} style={{ ...gross, fontSize: 74 }}>5 von 6 Angaben fehlen</Rein>
        <Punkte ab={T.fehlt + 24} />
      </Kopf>

      <Caption from={T.fragen + 6} to={T.kosten - 8} kicker="Nachfragen" title="Die Fragen sind fertig" sub="Kopieren und an den Makler schicken." />

      <Kopf from={T.kosten + 6} to={T.ende} kicker="Kosten">
        <Rein ab={T.kosten + 10} style={{ ...gross, fontSize: 132, color: C.green }}><Zaehlt von={589000} bis={660092} ab={T.kosten + 12} dauer={34} />&nbsp;€</Rein>
        <Rein ab={T.kosten + 26} style={{ ...klein, marginTop: 14 }}>mit Steuer, Notar und Makler</Rein>
      </Kopf>

      <Footnote text="Angebot frei erfunden, Vergleichswerte echt" to={T.ende} />
      <EndCard from={T.ende} line1="Kostenlos prüfen" line2={'Am Computer: Erweiterung für Chrome\nAm Handy: Text einfügen'} note="Preisvergleich für Häuser in ganz Deutschland und Wohnungen in NRW. Durchschnittswerte, kein Gutachten. Chrome ist eine Marke von Google LLC." />
      <Progress />
    </AbsoluteFill>
  )
}
