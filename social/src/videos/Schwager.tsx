import React from 'react'
import { AbsoluteFill, Easing, Html5Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion'
import { Blase, Chat, Sprache, Text, Vorschau, Weiter } from '../components/Chat'
import { Highlight } from '../components/Screen'
import { C, body, display } from '../brand'
import { folge, grenzen } from './Erweiterung'
import { Kreis, Rotstift, Rums, wackeln } from './NichtKlicken'
import { ADRESSE, ALTER, ANTWORT, DAUER, DU, FRAGE, FUND, GUCK, HANDWERKER, JA, KANNST, LESEN, LINK, MEMO_ENDE, NIX, POTENZIAL, SCHWAGER_FRAMES, SUMME, T, TRAUM, WA, type Szene } from './schwager-takt'
import aufnahme from '../schwager.json'
import stimme from '../schwager-stimme.json'

// „Du Idiot!“: Der Schwager schickt eine Sprachnachricht und zeigt, was ein ImmoPrüf-Bericht über das Traumhaus sagt.
// Haus und Chat sind erfunden, den Bericht dazu hat das echte Programm geschrieben. Vor dem Rendern einmal ausführen:
//   node scripts/capture-bericht.mjs <Kennung des eigenen Testberichts>
//   node scripts/ton-mischen.mjs public/ton/roh public/ton/schwager.wav musik-sketch-b public/ton/stimmen/ralf-a.mp3 --reel=schwager

const ROT = '#e3331d', KANTE = 14, LEISTE = 92
const { inserat, bericht } = aufnahme
const M = bericht.marken
type Stelle = { x: number; y: number; w: number; h: number }

/** Fette Untertitel in einem Kasten, knallt schräg ins Bild */
const Knall: React.FC<{ ab: number; text: string; groesse: number; grund?: string; farbe?: string; dreh?: number; style?: React.CSSProperties }> = ({ ab, text, groesse, grund = ROT, farbe = '#fff', dreh = -3, style }) => (
  <Rums ab={ab} dreh={dreh} style={{ position: 'absolute', ...style }}>
    <div style={{ background: grund, color: farbe, fontFamily: body, fontWeight: 700, fontSize: groesse, lineHeight: 1.04, letterSpacing: -groesse * 0.035, padding: `${groesse * 0.1}px ${groesse * 0.2}px ${groesse * 0.16}px`, borderRadius: groesse * 0.14, whiteSpace: 'pre', boxShadow: '0 22px 50px rgba(30,20,10,.35)' }}>{text}</div>
  </Rums>
)

/** Steht in jeder Szene dort, wo die Knöpfe der Apps nichts verdecken */
const Hinweis: React.FC<{ hell?: boolean; style: React.CSSProperties }> = ({ hell, style }) => (
  <div style={{ position: 'absolute', fontFamily: body, fontWeight: 500, fontSize: 30, color: hell ? 'rgba(26,26,24,.66)' : 'rgba(255,255,255,.82)', ...style }}>Haus und Chat erfunden, Bericht echt</div>
)

// ---------- 1. Der Chat: stolze Nachricht, wütende Antwort

const Anfang: React.FC = () => {
  const frame = useCurrentFrame()
  return (
    <AbsoluteFill style={{ transform: [DU, WA].map((ab) => wackeln(frame, ab, 20)).join(' ') }}>
      <Chat name="Schwager Ralf" zustand="online">
        <Hinweis hell style={{ left: 60, right: 60, top: 316, textAlign: 'center' }} />
        <Blase ab={-1} ich y={370} w={800}>
          <Vorschau bild="expose/img/gewitter.jpg" bildHoehe={286} lage="4% 60%" titel="Traumhaus mit viel Potenzial!" zeile="449.000 € · 59065 Hamm" />
          <Text groesse={50} style={{ paddingBottom: 4, whiteSpace: 'nowrap' }}>Kaufe ich gleich morgen 😍</Text>
        </Blase>
        <Blase ab={-1} y={920}><Sprache von={0} bis={MEMO_ENDE} pegel={stimme.slice(0, MEMO_ENDE)} /></Blase>
      </Chat>
      {frame < DU + 3 ? <Knall ab={ALTER} text="Alter!" groesse={150} grund="#fff" farbe={C.ink} dreh={-3} style={{ left: 60, top: 1118 }} /> : null}
      <Knall ab={DU} text="DU IDIOT!" groesse={196} dreh={-4} style={{ left: 54, top: 1100 }} />
      <Knall ab={KANNST} text="Kannst wieder kein" groesse={94} grund="#fff" farbe={C.ink} dreh={-2} style={{ left: 60, top: 1344 }} />
      <Knall ab={LESEN} text="Exposé lesen," groesse={94} grund="#fff" farbe={C.ink} dreh={-2} style={{ left: 60, top: 1458 }} />
      <Knall ab={WA} text="wa?" groesse={122} grund={C.gold} dreh={6} style={{ left: 696, top: 1452 }} />
    </AbsoluteFill>
  )
}

// ---------- 2. Das „Traumhaus“ unter Gewitterwolken

const Haus: React.FC = () => {
  const frame = useCurrentFrame(), ab = TRAUM - T.haus, blitz = interpolate(frame, [ab, ab + 1, ab + 4, ab + 6, ab + 12], [0, 0.9, 0.15, 0.6, 0], grenzen)
  return (
    <AbsoluteFill style={{ background: '#22262d', overflow: 'hidden' }}>
      <Img src={staticFile('expose/img/gewitter.jpg')} style={{ position: 'absolute', left: -300, top: 0, height: 1920, transformOrigin: '22% 60%', transform: `scale(${interpolate(frame, [0, 100], [1, 1.12])}) ${wackeln(frame, ab, 24)}` }} />
      <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(20,22,28,.55) 0%, rgba(20,22,28,0) 34%, rgba(20,22,28,0) 62%, rgba(20,22,28,.6) 100%)' }} />
      <AbsoluteFill style={{ background: '#dfe8ff', opacity: blitz }} />
      <Rums ab={ab} dreh={-3} style={{ position: 'absolute', left: 60, top: 290, fontFamily: display, fontWeight: 700, fontSize: 166, lineHeight: 1, letterSpacing: -7, color: '#fff', textShadow: '0 12px 40px rgba(0,0,0,.6)', whiteSpace: 'nowrap' }}>Traumhaus?</Rums>
      <Hinweis style={{ left: 66, top: 236 }} />
      <Weiter name="Ralf" bild={frame + T.haus} pegel={stimme} style={{ right: 140, top: 204 }} />
      <Knall ab={GUCK - T.haus} text={'Guck mal\nin den Bericht!'} groesse={104} grund="#fff" farbe={C.ink} dreh={-2} style={{ left: 60, top: 1250 }} />
    </AbsoluteFill>
  )
}

// ---------- 3. Der Bericht am Handy: drei Funde

/** Alle Zahlen stehen so im Bericht: Klasse G, Abweichung +27,2 %, Sanierung ca. 105.000 €, Gesamtinvestition 608.194 € */
const FUNDE: { ab: number; kopf: string; zahl: string; groesse: number; stelle: Stelle }[] = [
  { ab: FUND[0], kopf: 'Energieklasse', zahl: 'G', groesse: 250, stelle: M.energie },
  { ab: FUND[1], kopf: 'Preis über dem Schnitt', zahl: '+27 %', groesse: 250, stelle: M.preis },
  { ab: FUND[2], kopf: 'Sanierung', zahl: '105.000 €', groesse: 190, stelle: M.sanierung },
  { ab: SUMME, kopf: 'Zusammen statt 449.000 €', zahl: '608.194 €', groesse: 190, stelle: M.gesamt },
]

const Bericht: React.FC = () => {
  const lokal = useCurrentFrame(), frame = lokal + T.bericht, { fps } = useVideoConfig()
  const auf = spring({ frame: lokal, fps, config: { damping: 17, stiffness: 150 }, durationInFrames: 18 })
  const x = 80, y = 640, w = 880, s = (w - KANTE * 2) / bericht.w
  const ziel = FUNDE.map(({ stelle }) => Math.max(0, stelle.y + stelle.h / 2 - 190))
  const roll = folge(frame, [[T.bericht, ziel[0] - 120], [FUND[0] + 14, ziel[0]], [FUND[1] - 12, ziel[0]], [FUND[1] + 2, ziel[1]], [FUND[2] - 22, ziel[1]], [FUND[2] + 6, ziel[2]], [SUMME - 12, ziel[2]], [SUMME, ziel[3]]])
  const i = Math.max(0, FUNDE.filter(({ ab }) => frame >= ab).length - 1)
  return (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 30%, #3d6455 0%, ${C.green} 55%, #1f362d 100%)`, overflow: 'hidden', transform: FUNDE.map(({ ab }) => wackeln(frame, ab)).join(' ') }}>
      <Hinweis style={{ left: 84, top: 236 }} />
      <Weiter name="Ralf" bild={frame} pegel={stimme} style={{ right: 140, top: 226 }} />
      {FUNDE.map(({ ab, kopf, zahl, groesse }, n) => n === i ? (
        <React.Fragment key={kopf}>
          <div style={{ position: 'absolute', left: 84, top: 284, fontFamily: body, fontWeight: 700, fontSize: 60, color: C.goldLight }}>{kopf}</div>
          <Rums ab={ab - T.bericht} dreh={-2} style={{ position: 'absolute', left: 74, top: 360, fontFamily: display, fontWeight: 700, fontSize: groesse, lineHeight: 1.05, letterSpacing: -groesse * 0.035, fontVariantNumeric: 'lining-nums', color: '#fff', whiteSpace: 'nowrap' }}>{zahl}</Rums>
        </React.Fragment>
      ) : null)}
      <div style={{ position: 'absolute', left: x, top: y + (1 - auf) * 900, width: w, height: 1980 - y, background: '#111', borderRadius: '74px 74px 0 0', boxShadow: '0 30px 80px rgba(0,0,0,.55), 0 0 0 4px rgba(255,255,255,.16)' }}>
        <div style={{ position: 'absolute', left: KANTE, right: KANTE, top: KANTE, bottom: 0, borderRadius: '60px 60px 0 0', overflow: 'hidden', background: C.cream }}>
          <div style={{ position: 'absolute', left: 0, top: LEISTE, transformOrigin: '0 0', transform: `scale(${s}) translateY(${-roll}px)` }}>
            {bericht.kacheln.map((k) => <Img key={k.datei} src={staticFile(k.datei)} style={{ position: 'absolute', left: 0, top: k.y, width: bericht.w, height: k.h }} />)}
            {FUNDE.map(({ ab, stelle, kopf }) => <Highlight key={kopf} box={stelle} from={ab - T.bericht + 4} scale={s} pad={7} color={ROT} />)}
          </div>
          <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: LEISTE, background: '#e6e8ec', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ width: '74%', height: 60, lineHeight: '58px', borderRadius: 30, background: '#fff', textAlign: 'center', fontFamily: body, fontWeight: 700, fontSize: 36, color: '#23272e' }}>immopruef.de</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  )
}

// ---------- 4. „Viel Potenzial“, übersetzt

const Potenzial: React.FC = () => {
  const frame = useCurrentFrame(), w = 960, s = w / inserat.w, { potenzial } = inserat.marken, das = HANDWERKER - T.potenzial, oben = 330
  const kreis = { x: potenzial.x * s - 6, y: (potenzial.y - 250) * s - 24, w: potenzial.w * s + 34, h: potenzial.h * s + 48 }
  return (
    <AbsoluteFill style={{ background: '#22262d', overflow: 'hidden', transform: wackeln(frame, das, 22) }}>
      <div style={{ position: 'absolute', left: 60, top: oben, width: w, height: 330 * s, overflow: 'hidden', background: '#fff', borderRadius: 14, boxShadow: '0 30px 80px rgba(0,0,0,.6)', transform: 'rotate(-1.2deg)' }}>
        <Img src={staticFile(inserat.datei)} style={{ position: 'absolute', left: 0, top: -250 * s, width: w, height: inserat.h * s }} />
        <Kreis ab={POTENZIAL - T.potenzial + 6} box={kreis} dicke={16} />
      </div>
      <Hinweis style={{ left: 66, top: 250 }} />
      <Weiter name="Ralf" bild={frame + T.potenzial} pegel={stimme} style={{ right: 140, top: 240 }} />
      <Rotstift ab={JA - T.potenzial} text="Ja." groesse={190} farbe="#ff6a52" dreh={-5} tempo={5} style={{ position: 'absolute', left: 80, top: 940 }} />
      <Rotstift ab={das} text={'Für den\nHandwerker!'} groesse={134} farbe="#ff6a52" dreh={-5} tempo={5} style={{ position: 'absolute', left: 80, top: 1120 }} />
    </AbsoluteFill>
  )
}

// ---------- 5. Zurück im Chat: die Adresse, und eine unangenehme Rückfrage

const Tipp: React.FC = () => {
  const lokal = useCurrentFrame(), z = (b: number) => b - T.tipp, frame = lokal + T.tipp
  const an = interpolate(frame, [ADRESSE, ADRESSE + 5, ADRESSE + 14], [1, 1.04, 1], grenzen)
  const zustand = frame >= FRAGE + 10 && frame < ANTWORT ? 'nimmt eine Sprachnachricht auf …' : 'online'
  return (
    <Chat name="Schwager Ralf" zustand={zustand}>
      <Hinweis hell style={{ left: 60, right: 60, top: 316, textAlign: 'center' }} />
      <Blase ab={-1} y={370}><Text groesse={60} style={{ fontWeight: 700, whiteSpace: 'nowrap', paddingRight: 24 }}>Nächstes Mal erst prüfen:</Text></Blase>
      <Blase ab={z(LINK)} y={510} w={880} style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ background: C.green, padding: '40px 44px 44px', transform: `scale(${an})` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
            <Img src={staticFile('logo-white.png')} style={{ width: 84, height: 84 }} />
            <div style={{ fontFamily: display, fontWeight: 600, fontSize: 62, color: '#fff' }}>Immo<span style={{ color: C.goldLight }}>Prüf</span></div>
          </div>
          <div style={{ fontWeight: 700, fontSize: 81, letterSpacing: -2.4, color: '#fff', marginTop: 24, whiteSpace: 'nowrap' }}>immopruef.de<span style={{ color: C.goldLight }}>/check</span></div>
        </div>
        <div style={{ padding: '26px 44px 34px', position: 'relative' }}>
          <div style={{ fontWeight: 700, fontSize: 62, letterSpacing: -1.4, whiteSpace: 'nowrap' }}>Kostenloser Sofort-Check</div>
          <div style={{ fontSize: 38, color: C.inkMid, marginTop: 6, whiteSpace: 'nowrap' }}>Ganzer Bericht wie im Video: 9 €</div>
        </div>
      </Blase>
      <Knall ab={z(NIX)} text="Kostet nix!" groesse={96} dreh={-5} style={{ left: 390, top: 985 }} />
      <Blase ab={z(FRAGE)} ich y={1124} style={{ right: 150 }}><Text groesse={62} style={{ padding: '8px 24px 10px', whiteSpace: 'nowrap' }}>Und bei deinem Haus?</Text></Blase>
      {frame >= ANTWORT ? <Blase ab={z(ANTWORT)} y={1258}><Sprache von={z(ANTWORT)} bis={z(ANTWORT) + 24} pegel={stimme.slice(ANTWORT, ANTWORT + 24)} breit={26} /></Blase> : null}
      <Knall ab={z(ANTWORT)} text="Frag nicht." groesse={110} grund="#fff" farbe={C.ink} dreh={-3} style={{ left: 60, top: 1412 }} />
    </Chat>
  )
}

export const Schwager: React.FC = () => {
  const frame = useCurrentFrame()
  const szene = (name: Szene, kind: React.ReactNode) => <Sequence from={T[name]} durationInFrames={DAUER[name]}>{kind}</Sequence>
  return (
    <AbsoluteFill style={{ background: C.green }}>
      {szene('chat', <Anfang />)}
      {szene('haus', <Haus />)}
      {szene('bericht', <Bericht />)}
      {szene('potenzial', <Potenzial />)}
      {szene('tipp', <Tipp />)}
      <Html5Audio src={staticFile('ton/schwager.wav')} />
      <div style={{ position: 'absolute', left: 0, top: 0, height: 10, width: `${interpolate(frame, [0, SCHWAGER_FRAMES], [0, 100], { easing: Easing.linear })}%`, background: C.goldLight }} />
    </AbsoluteFill>
  )
}
