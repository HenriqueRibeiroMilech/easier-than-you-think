import { useMemo } from 'react';
import {
  AbsoluteFill,
  Img,
  Interactive,
  Sequence,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import {
  changeGaze,
  compileDuckSpeech,
  composeDuckMotion,
  exaggeratedSurprise,
  explainWithWings,
  judgmentLook,
  naturalBlink,
  tiltHead,
  type DuckSpeechTrack,
} from '../animations/character/index.ts';
import { useBrandFonts } from '../components/brand-fonts.ts';
import { brandDuckMouths } from '../components/brand-media.ts';
import {
  DuckRig,
  duckMouthShapes,
  holdDuckMouth,
  type DuckMouthShape,
} from '../components/character/duck-rig.tsx';
import type { CharacterView } from '../components/character/types.ts';
import { SceneAudio } from '../components/scene-audio.tsx';
import { editingDemoAudio } from '../compositions/editing-demo-assets.ts';

const mouthLabels = {
  rest: 'Fechado · repouso',
  mbp: 'Fechado · M, B, P',
  wide: 'Bem aberto · A',
  slight: 'Leve · E, I',
  round: 'Redondo · O, U',
  fv: 'Semiaberto · F, V',
  smile: 'Sorriso',
  shout: 'Grito',
} satisfies Record<DuckMouthShape, string>;

const modeLabels = {
  dialogue: 'O pato fala',
  narration: 'O pato escuta',
  silent: 'Silêncio',
};

const demoSegments = [
  {
    mode: 'dialogue',
    startFrame: 0,
    endFrame: 72,
    events: [
      { kind: 'viseme', startFrame: 5, endFrame: 11, shape: 'mbp' },
      { kind: 'viseme', startFrame: 11, endFrame: 20, shape: 'wide' },
      { kind: 'viseme', startFrame: 20, endFrame: 26, shape: 'slight' },
      {
        kind: 'viseme',
        startFrame: 26,
        endFrame: 34,
        shape: 'round',
        transition: { outFrames: 0 },
      },
      { kind: 'pause', startFrame: 34, endFrame: 56 },
      {
        kind: 'viseme',
        startFrame: 56,
        endFrame: 63,
        shape: 'fv',
        transition: { inFrames: 0 },
      },
      {
        kind: 'viseme',
        startFrame: 63,
        endFrame: 72,
        shape: 'smile',
        intensity: 0.76,
      },
    ],
  },
  { mode: 'narration', startFrame: 72, endFrame: 140 },
  { mode: 'silent', startFrame: 140, endFrame: 168 },
  {
    mode: 'dialogue',
    startFrame: 168,
    endFrame: 224,
    events: [
      { kind: 'pause', startFrame: 168, endFrame: 176 },
      { kind: 'viseme', startFrame: 176, endFrame: 186, shape: 'round' },
      {
        kind: 'viseme',
        startFrame: 186,
        endFrame: 197,
        shape: 'shout',
        transition: { inFrames: 0 },
      },
      {
        kind: 'viseme',
        startFrame: 197,
        endFrame: 204,
        shape: 'mbp',
        transition: { inFrames: 0 },
      },
      {
        kind: 'viseme',
        startFrame: 204,
        endFrame: 211,
        shape: 'slight',
        intensity: 0.72,
      },
      { kind: 'viseme', startFrame: 211, endFrame: 220, shape: 'smile' },
    ],
  },
  { mode: 'silent', startFrame: 224, endFrame: 240 },
] satisfies DuckSpeechTrack['segments'];

const demoLayers = [
  changeGaze({ start: 7, target: [-0.7, -0.15] }),
  explainWithWings({ start: 8, duration: 67, intensity: 0.62 }),
  naturalBlink({ start: 24 }),
  tiltHead({ start: 34, duration: 24, intensity: 0.4 }),
  judgmentLook({ start: 85, duration: 50, direction: 1, intensity: 0.78 }),
  changeGaze({ start: 74, target: [0.75, 0.22] }),
  naturalBlink({ start: 119 }),
  changeGaze({ start: 149, target: [-0.45, 0.12] }),
  tiltHead({ start: 151, duration: 57, intensity: 0.65, direction: -1 }),
  explainWithWings({ start: 175, duration: 51, direction: -1 }),
  exaggeratedSurprise({ start: 183, duration: 29, intensity: 0.8 }),
  naturalBlink({ start: 224 }),
];

const viewTitles: Record<CharacterView, string> = {
  front: 'Frontal',
  'three-quarter': 'Três quartos',
  side: 'Lateral',
};

function MouthAtlas({ view }: { view: CharacterView }) {
  return (
    <AbsoluteFill style={{ padding: '72px 66px' }}>
      <Interactive.H1
        name="Título da prancha"
        style={{ margin: 0, fontSize: 84, fontFamily: 'Bangers' }}
      >
        Oito formas de boca
      </Interactive.H1>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '850px 1fr',
          gap: 40,
          marginTop: 36,
        }}
      >
        <section>
          <Interactive.H2
            name="Título da referência"
            style={{ fontSize: 36, margin: '0 0 20px' }}
          >
            Prancha oficial
          </Interactive.H2>
          <Img
            src={staticFile(brandDuckMouths)}
            style={{ width: '100%', display: 'block', borderRadius: 18 }}
          />
        </section>
        <section>
          <h2 style={{ fontSize: 36, margin: '0 0 20px' }}>
            {viewTitles[view]} · rig
          </h2>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 12,
            }}
          >
            {duckMouthShapes.map((shape) => (
              <div
                key={shape}
                style={{
                  display: 'grid',
                  gridTemplateRows: '229px 54px',
                  textAlign: 'center',
                  background: palette.white,
                  borderRadius: 15,
                  overflow: 'hidden',
                }}
              >
                <div style={{ position: 'relative', overflow: 'hidden' }}>
                  <DuckRig
                    view={view}
                    mouth={holdDuckMouth({ shape, intensity: 1 })}
                    style={{
                      width: '95%',
                      position: 'absolute',
                      top: -2,
                      left: '2.5%',
                      transform: 'scale(1.1)',
                      transformOrigin: 'top center',
                    }}
                  />
                </div>
                <div
                  style={{ fontSize: 21, fontWeight: 700, padding: '12px 4px' }}
                >
                  {mouthLabels[shape]}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </AbsoluteFill>
  );
}

function SpeechPerformance({
  track,
}: {
  track: ReturnType<typeof compileDuckSpeech>;
}) {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const sample = track.sample(frame);
  const pose = composeDuckMotion('three-quarter', frame, demoLayers);
  const source =
    sample.mode === 'narration'
      ? 'Voz externa sintética · bico em repouso'
      : sample.mode === 'dialogue'
        ? 'Eventos manuais · fala sem gravação'
        : 'Sem fala';
  const word =
    sample.event?.kind === 'viseme'
      ? mouthLabels[sample.event.shape]
      : sample.event?.kind === 'pause'
        ? 'Pausa dramática'
        : 'Repouso';

  return (
    <AbsoluteFill style={{ padding: '75px 90px 65px' }}>
      <Interactive.H1
        name="Título da demonstração"
        style={{ margin: 0, fontSize: 86, fontFamily: 'Bangers' }}
      >
        Fala, reação e pausa
      </Interactive.H1>
      <div
        style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          alignItems: 'center',
          minHeight: 0,
        }}
      >
        <DuckRig
          view="three-quarter"
          pose={pose}
          mouth={sample.mouth}
          style={{ height: 690, marginLeft: 160, width: 510 }}
        />
        <section
          style={{
            borderLeft: `8px solid ${palette.primary}`,
            paddingLeft: 42,
          }}
        >
          <h2 style={{ margin: '0 0 14px', fontSize: 69 }}>
            {modeLabels[sample.mode]}
          </h2>
          <p style={{ margin: '0 0 30px', fontSize: 32 }}>{source}</p>
          <p style={{ margin: 0, fontSize: 44, fontWeight: 700 }}>{word}</p>
        </section>
      </div>
      <div style={{ position: 'relative', display: 'flex', gap: 3 }}>
        {demoSegments.map(({ startFrame, endFrame, mode }) => (
          <div
            key={startFrame}
            style={{
              flex: endFrame - startFrame,
              textAlign: 'center',
              fontWeight: 700,
              fontSize: 23,
              padding: '14px 0',
              background:
                frame >= startFrame && frame < endFrame
                  ? palette.primary
                  : '#E5DED1',
            }}
          >
            {modeLabels[mode]}
          </div>
        ))}
        <div
          style={{
            position: 'absolute',
            left: `${(frame / durationInFrames) * 100}%`,
            top: -6,
            width: 3,
            height: 7,
            background: palette.ink,
          }}
        />
      </div>
    </AbsoluteFill>
  );
}

export function CharacterSpeechDemo() {
  useBrandFonts();
  const { fps } = useVideoConfig();
  const track = useMemo(
    () => compileDuckSpeech({ language: 'pt-BR', fps, segments: demoSegments }),
    [fps],
  );
  const narration = demoSegments[1];
  return (
    <AbsoluteFill
      style={{
        background: palette.paper,
        color: palette.ink,
        fontFamily: 'Inter',
      }}
    >
      <Sequence name="Prancha em três quartos" durationInFrames={50}>
        <MouthAtlas view="three-quarter" />
      </Sequence>
      <Sequence name="Prancha frontal" from={50} durationInFrames={50}>
        <MouthAtlas view="front" />
      </Sequence>
      <Sequence name="Prancha lateral" from={100} durationInFrames={50}>
        <MouthAtlas view="side" />
      </Sequence>
      <Sequence
        name="Atuação com eventos manuais"
        from={150}
        durationInFrames={240}
      >
        <SpeechPerformance track={track} />
        <SceneAudio
          name="Narração sintética de referência"
          path={editingDemoAudio.narration}
          from={narration.startFrame}
          durationInFrames={narration.endFrame - narration.startFrame}
          volume={0.85}
        />
      </Sequence>
    </AbsoluteFill>
  );
}
