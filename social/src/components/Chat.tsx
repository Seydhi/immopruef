import React from 'react'
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { C, body, display } from '../brand'

// Eigener, schlichter Chat für die Reels: kein Nachbau einer bestimmten App. Personen und Nachrichten sind erfunden.
const MEINE = '#f4e3bd', SEINE = '#ffffff'

/** Ganzer Bildschirm: Kopfzeile mit Namen und Zustand, darunter die Nachrichten */
export const Chat: React.FC<{ name: string; zustand: string; roll?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ name, zustand, roll = 0, style, children }) => (
  <AbsoluteFill style={{ background: '#e9e3d4', overflow: 'hidden', ...style }}>
    <AbsoluteFill style={{ backgroundImage: 'radial-gradient(rgba(45,74,62,.12) 3px, transparent 3.500px)', backgroundSize: '46px 46px' }} />
    <div style={{ position: 'absolute', inset: 0, transform: `translateY(${-roll}px)` }}>{children}</div>
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 296, background: C.green, boxShadow: '0 10px 30px rgba(0,0,0,.22)' }}>
      <svg width="40" height="64" viewBox="0 0 20 32" style={{ position: 'absolute', left: 66, top: 198 }} fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M16 4 L5 16 L16 28" /></svg>
      <div style={{ position: 'absolute', left: 140, top: 178, width: 100, height: 100, borderRadius: '50%', background: C.goldLight, color: C.green, fontFamily: display, fontWeight: 700, fontSize: 62, lineHeight: '92px', textAlign: 'center' }}>{name.split(' ').at(-1)![0]}</div>
      <div style={{ position: 'absolute', left: 270, top: 176, fontFamily: body, fontWeight: 700, fontSize: 52, lineHeight: 1.15, color: '#fff', whiteSpace: 'nowrap' }}>{name}</div>
      <div style={{ position: 'absolute', left: 270, top: 236, fontFamily: body, fontSize: 34, color: 'rgba(255,255,255,.8)', whiteSpace: 'nowrap' }}>{zustand}</div>
    </div>
  </AbsoluteFill>
)

/** Sprechblase, springt bei `ab` auf. ab < 0: steht schon da */
export const Blase: React.FC<{ ab: number; ich?: boolean; y: number; w?: number; uhr?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({ ab, ich, y, w, uhr, style, children }) => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig()
  if (frame < ab) return null
  const p = ab < 0 ? 1 : spring({ frame: frame - ab, fps, config: { damping: 15, stiffness: 220 }, durationInFrames: 14 })
  return (
    <div style={{ position: 'absolute', top: y, ...(ich ? { right: 60 } : { left: 60 }), width: w, background: ich ? MEINE : SEINE, borderRadius: 40, borderTopRightRadius: ich ? 10 : 40, borderTopLeftRadius: ich ? 40 : 10, padding: 18, boxShadow: '0 6px 18px rgba(40,40,30,.16)', transformOrigin: ich ? '100% 0' : '0 0', transform: `scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, p * 2), fontFamily: body, color: C.ink, ...style }}>
      {children}
      {uhr ? <div style={{ position: 'absolute', right: 30, bottom: 14, fontSize: 28, color: C.inkLight }}>{uhr}</div> : null}
    </div>
  )
}

export const Text: React.FC<{ groesse?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({ groesse = 54, style, children }) => (
  <div style={{ fontSize: groesse, fontWeight: 500, lineHeight: 1.25, letterSpacing: -0.6, padding: '8px 16px 10px', whiteSpace: 'pre-line', ...style }}>{children}</div>
)

/** Sprachnachricht: spielt von `von` bis `bis`. `pegel` ist die Lautstärke der echten Stimme in genau diesen Bildern (0 bis 99), daraus entstehen die Wellen */
export const Sprache: React.FC<{ von: number; bis: number; pegel: number[]; breit?: number }> = ({ von, bis, pegel, breit = 34 }) => {
  const frame = useCurrentFrame(), p = interpolate(frame, [von, bis], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), laeuft = frame >= von && frame < bis, laenge = Math.max(1, Math.floor((bis - von) / 30))
  const sek = laeuft ? Math.min(laenge, Math.floor((frame - von) / 30)) : laenge, breite = breit * 17 - 8
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 26, padding: '8px 12px 6px 6px' }}>
      <div style={{ flex: '0 0 auto', width: 112, height: 112, borderRadius: '50%', background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="52" height="52" viewBox="0 0 24 24" fill="#fff">{laeuft ? <path d="M5 3h5v18H5zM14 3h5v18h-5z" /> : <path d="M6 3 L21 12 L6 21Z" />}</svg>
      </div>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, height: 120 }}>
        {Array.from({ length: breit }, (_, i) => {
          const laut = Math.max(0, ...pegel.slice(Math.floor((i / breit) * pegel.length), Math.ceil(((i + 1) / breit) * pegel.length)))
          return <div key={i} style={{ width: 9, height: 10 + laut * 1.06, borderRadius: 5, background: (i + 0.5) / breit < p ? C.gold : 'rgba(45,74,62,.32)' }} />
        })}
        {laeuft ? <div style={{ position: 'absolute', left: p * breite - 15, top: 45, width: 30, height: 30, borderRadius: '50%', background: C.gold, boxShadow: '0 2px 8px rgba(0,0,0,.3)' }} /> : null}
      </div>
      <div style={{ fontSize: 34, color: C.inkMid, fontVariantNumeric: 'tabular-nums' }}>0:{String(sek).padStart(2, '0')}</div>
    </div>
  )
}

/** Kleiner Abspieler am oberen Rand, wenn die Sprachnachricht außerhalb des Chats weiterläuft. `bild` zählt ab Beginn des Videos, `pegel` ist die Stimme des ganzen Videos */
export const Weiter: React.FC<{ name: string; bild: number; pegel: number[]; style?: React.CSSProperties }> = ({ name, bild, pegel, style }) => (
  <div style={{ position: 'absolute', display: 'flex', alignItems: 'center', gap: 14, height: 58, padding: '0 24px 0 8px', borderRadius: 29, background: 'rgba(255,255,255,.16)', fontFamily: body, fontWeight: 700, fontSize: 30, color: '#fff', ...style }}>
    <div style={{ width: 44, height: 44, borderRadius: '50%', background: C.goldLight, color: C.green, fontFamily: display, fontSize: 28, lineHeight: '40px', textAlign: 'center' }}>{name[0]}</div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, height: 46 }}>
      {Array.from({ length: 13 }, (_, i) => <div key={i} style={{ width: 6, height: 6 + (pegel[bild - 12 + i] ?? 0) * 0.4, borderRadius: 3, background: C.goldLight }} />)}
    </div>
  </div>
)

/** Vorschau eines Links: Bild, Titel, Zeile darunter */
export const Vorschau: React.FC<{ bild: string; bildHoehe: number; lage?: string; titel: string; zeile: string }> = ({ bild, bildHoehe, lage = '50% 50%', titel, zeile }) => (
  <div style={{ borderRadius: 26, overflow: 'hidden', background: 'rgba(255,255,255,.66)' }}>
    <Img src={staticFile(bild)} style={{ display: 'block', width: '100%', height: bildHoehe, objectFit: 'cover', objectPosition: lage }} />
    <div style={{ padding: '16px 24px 20px' }}>
      <div style={{ fontWeight: 700, fontSize: 48, lineHeight: 1.15, letterSpacing: -1 }}>{titel}</div>
      <div style={{ fontSize: 38, color: C.inkMid, marginTop: 4 }}>{zeile}</div>
    </div>
  </div>
)
