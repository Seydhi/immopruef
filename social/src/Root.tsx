import React from 'react'
import { Composition, Still } from 'remotion'
import { Avatar, FbCover } from './stills/ProfileAssets'
import { FPS, H, W } from './brand'
import { ExposeCheck, EXPOSE_CHECK_FRAMES } from './videos/ExposeCheck'
import { AnalyseDemo, ANALYSE_DEMO_FRAMES } from './videos/AnalyseDemo'
import { NebenkostenLaender, NEBENKOSTEN_FRAMES } from './videos/NebenkostenLaender'
import { Erweiterung, ERWEITERUNG_FRAMES } from './videos/Erweiterung'
import { NichtKlicken } from './videos/NichtKlicken'
import { NICHT_KLICKEN_FRAMES } from './videos/nichtklicken-takt'
import { ZuBloed } from './videos/ZuBloed'
import { Schwager } from './videos/Schwager'
import { ZU_BLOED_FRAMES } from './videos/zubloed-takt'
import { SCHWAGER_FRAMES } from './videos/schwager-takt'

export const Root: React.FC = () => (
  <>
    <Composition id="ExposeCheck" component={ExposeCheck} durationInFrames={EXPOSE_CHECK_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="AnalyseDemo" component={AnalyseDemo} durationInFrames={ANALYSE_DEMO_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="NebenkostenLaender" component={NebenkostenLaender} durationInFrames={NEBENKOSTEN_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Erweiterung" component={Erweiterung} durationInFrames={ERWEITERUNG_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="NichtKlicken" component={NichtKlicken} durationInFrames={NICHT_KLICKEN_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="ZuBloed" component={ZuBloed} durationInFrames={ZU_BLOED_FRAMES} fps={FPS} width={W} height={H} />
    <Composition id="Schwager" component={Schwager} durationInFrames={SCHWAGER_FRAMES} fps={FPS} width={W} height={H} />
    <Still id="Avatar" component={Avatar} width={720} height={720} />
    <Still id="FbCover" component={FbCover} width={1640} height={624} />
  </>
)
