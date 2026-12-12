import type { ReactNode } from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import {
  changeGaze,
  composeDuckMotion,
  judgmentLook,
  naturalBlink,
  pointAtObject,
  tiltHead,
} from '../animations/character/index.ts';
import { AnimatedText } from '../components/animated-text.tsx';
import {
  DuckRig,
  holdDuckMouth,
  restingMouth,
} from '../components/character/duck-rig.tsx';
import { CameraFrame, SceneFrame } from '../components/scene-frame.tsx';
import { LayeredReveal } from '../components/scene-timing.tsx';
import { VisualLayer, type LayerBox } from '../components/visual-layer.tsx';
import type { PreparedScene } from '../compositions/storyboard-plan.ts';
import { PrinterArt } from './printer-art.tsx';

const wide = {
  worktop: 850,
  monitor: { x: 990, y: 110, width: 750, height: 302 },
  duck: { x: 151, y: 204, width: 720, height: 702 },
  printer: { x: 895, y: 390, width: 850, height: 540 },
  detail: { x: 315, y: 55, width: 1290, height: 860 },
  evidence: { x: 117, y: 145, width: 470, height: 125 },
  reaction: { x: 257, y: 129, width: 760, height: 670 },
  witness: { x: 1090, y: 392, width: 390, height: 100 },
  exhibit: { x: 970, y: 405, width: 705, height: 470 },
  model: { x: 811, y: 205, width: 985, height: 508 },
  modelTitle: { x: 109, y: 165, width: 666, height: 244 },
  modelDuck: { x: 45, y: 464, width: 350, height: 385 },
  modelPrinter: { x: 320, y: 560, width: 440, height: 300 },
  definition: { x: 845, y: 735, width: 905, height: 112 },
};

const tall: typeof wide = {
  worktop: 1320,
  monitor: { x: 99, y: 273, width: 882, height: 327 },
  duck: { x: 16, y: 689, width: 596, height: 686 },
  printer: { x: 469, y: 977, width: 570, height: 411 },
  detail: { x: 36, y: 573, width: 1008, height: 755 },
  evidence: { x: 102, y: 377, width: 776, height: 130 },
  reaction: { x: 185, y: 337, width: 686, height: 605 },
  witness: { x: 606, y: 945, width: 360, height: 91 },
  exhibit: { x: 326, y: 942, width: 672, height: 448 },
  model: { x: 92, y: 562, width: 896, height: 535 },
  modelTitle: { x: 104, y: 295, width: 872, height: 246 },
  modelDuck: { x: 42, y: 1233, width: 292, height: 274 },
  modelPrinter: { x: 686, y: 1310, width: 320, height: 211 },
  definition: { x: 103, y: 1116, width: 874, height: 118 },
};

function Workbench({ top, children }: { top: number; children: ReactNode }) {
  return (
    <SceneFrame
      style={{
        backgroundImage:
          'radial-gradient(ellipse at 68% 33%, #FFFDF6 0%, #FAF6ED 49%, #E9DFCB 100%)',
      }}
    >
      <AbsoluteFill
        style={{
          backgroundImage:
            'radial-gradient(circle, #6F5B34 1.35px, transparent 1.9px)',
          backgroundSize: '28px 28px',
          opacity: 0.16,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          inset: `${top}px 0 0`,
          background:
            'repeating-linear-gradient(168deg, transparent 0 47px, #73614219 48px 50px), linear-gradient(#D6BD85, #BA9E66)',
          borderTop: `7px solid ${palette.ink}`,
        }}
      />
      {children}
    </SceneFrame>
  );
}

function Monitor({
  title,
  tag,
  children,
}: {
  title: string;
  tag: string;
  children: ReactNode;
}) {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.ink,
        border: '7px solid #0B0B0B',
        borderRadius: 28,
        boxShadow: '13px 16px 0 #2C231C28',
        color: palette.white,
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 16,
          padding: '18px 31px',
          borderBottom: '2px solid #FFFFFF36',
          minHeight: 72,
          fontFamily: 'Inter, sans-serif',
          fontSize: 29,
          fontWeight: 700,
        }}
      >
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              width: 14,
              height: 14,
              background: palette.primary,
              borderRadius: '50%',
            }}
          />
          {title}
        </span>
        <span
          style={{
            color: palette.paper,
            opacity: 0.88,
            fontSize: 27,
            fontWeight: 500,
          }}
        >
          {tag}
        </span>
      </div>
      <div style={{ flex: 1, position: 'relative' }}>{children}</div>
    </AbsoluteFill>
  );
}

function Guide({
  label,
  text,
  portrait,
}: {
  label: string;
  text: string;
  portrait: boolean;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: portrait ? 175 : 65,
        display: 'flex',
        justifyContent: 'center',
        zIndex: 10,
        padding: '0 60px',
      }}
    >
      <div
        style={{
          maxWidth: portrait ? 870 : 1450,
          textAlign: 'center',
          color: palette.white,
          background: palette.ink,
          border: '2px solid #FFFFFF38',
          borderRadius: 18,
          padding: portrait ? '17px 28px 22px' : '13px 35px 19px',
          boxShadow: '0 9px 0 #17171735',
        }}
      >
        <div
          style={{
            fontFamily: 'Inter, sans-serif',
            fontSize: portrait ? 23 : 21,
            letterSpacing: '0.065em',
            color: palette.primary,
            fontWeight: 700,
            marginBottom: 9,
            textTransform: 'uppercase',
          }}
        >
          {label}
        </div>
        <AnimatedText
          text={text}
          color={palette.white}
          fontSize={portrait ? 37 : 38}
          style={{ fontWeight: 600, lineHeight: 1.2 }}
        />
      </div>
    </div>
  );
}

function OpeningTray({
  start,
  reveal,
  stop,
}: {
  start: number;
  reveal: number;
  stop: number;
}) {
  const frame = useCurrentFrame();
  const opening = interpolate(frame, [start, stop], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: Easing.out(Easing.cubic),
  });
  return <PrinterArt opening={opening} paper={frame >= reveal} />;
}

const restingBill = holdDuckMouth(restingMouth);
const fittedDuck = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
} as const;

function DeskDuck({ cut }: { cut: number }) {
  const frame = useCurrentFrame();
  const pose = composeDuckMotion('three-quarter', frame, [
    changeGaze({
      start: Math.max(0, cut - 27),
      duration: 21,
      target: [0.85, 0.27],
    }),
    naturalBlink({ start: Math.max(0, cut - 52) }),
  ]);
  return (
    <DuckRig
      view="three-quarter"
      pose={pose}
      mouth={restingBill}
      style={fittedDuck}
    />
  );
}

function ReactionCrop({
  width,
  punchline,
}: {
  width: number;
  punchline: number;
}) {
  const frame = useCurrentFrame();
  const scale = width / 420;
  const pose = composeDuckMotion(
    'three-quarter',
    frame,
    [
      judgmentLook({
        start: punchline,
        duration: 44,
        direction: 1,
        intensity: 0.85,
      }),
      naturalBlink({ start: punchline + 21 }),
    ],
    { expression: 'debochado' },
  );
  return (
    <DuckRig
      view="three-quarter"
      label="Pato com expressão debochada"
      pose={pose}
      mouth={restingBill}
      style={{
        position: 'absolute',
        left: -39 * scale,
        top: 4,
        width: 450 * scale,
        height: 620 * scale,
      }}
    />
  );
}

export function PrintContradiction({ scene }: { scene: PreparedScene }) {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const layout = portrait ? tall : wide;
  const { texts, events, durationInFrames } = scene;
  const cut = events['tray-cut'];
  const reaction = events['reaction-cut'];
  const portraitFrame = layout.reaction;
  const faceInset: LayerBox = {
    x: 27,
    y: 27,
    width: portraitFrame.width - 54,
    height: portraitFrame.height - 54,
  };

  return (
    <>
      <LayeredReveal
        name="Diagnóstico do chatbot"
        from={0}
        durationInFrames={cut}
      >
        <Workbench top={layout.worktop}>
          <VisualLayer box={layout.monitor}>
            <Monitor title={texts.chatbot} tag={texts.simulation}>
              <AbsoluteFill
                style={{ justifyContent: 'center', padding: '0 34px' }}
              >
                <AnimatedText
                  text={texts.diagnosis}
                  fontSize={portrait ? 70 : 66}
                  color={palette.white}
                  style={{ fontWeight: 750 }}
                  entrance={{
                    startFrame: 1,
                    endFrame: 13,
                    distance: 11,
                    opacityFrom: 0.36,
                  }}
                />
              </AbsoluteFill>
            </Monitor>
          </VisualLayer>
          <VisualLayer box={layout.printer}>
            <PrinterArt />
          </VisualLayer>
          <VisualLayer
            box={layout.duck}
            motion={{
              startFrame: cut - 17,
              endFrame: cut - 1,
              to: { x: 25, y: 11, rotation: 3 },
              easing: 'ease-out',
            }}
          >
            <DeskDuck cut={cut} />
          </VisualLayer>
        </Workbench>
      </LayeredReveal>

      <LayeredReveal
        name="Detalhe da bandeja"
        from={cut}
        durationInFrames={reaction - cut}
      >
        <Workbench top={layout.worktop - (portrait ? 33 : 90)}>
          <CameraFrame
            move={{
              startFrame: events['tray-start'] - cut,
              endFrame: events['tray-stop'] - cut,
              to: { scale: 1.065, x: 9, y: portrait ? -19 : -17 },
              easing: 'ease-out',
            }}
          >
            <VisualLayer box={layout.detail}>
              <OpeningTray
                start={events['tray-start'] - cut}
                reveal={events['paper-visible'] - cut}
                stop={events['tray-stop'] - cut}
              />
            </VisualLayer>
          </CameraFrame>
          <LayeredReveal
            name="Evidência visível"
            from={events['tray-stop'] - cut}
          >
            <VisualLayer box={layout.evidence}>
              <AnimatedText
                text={texts['paper-evidence']}
                font="Kalam"
                fontSize={portrait ? 51 : 52}
                style={{ fontWeight: 700 }}
              />
            </VisualLayer>
          </LayeredReveal>
        </Workbench>
      </LayeredReveal>

      <LayeredReveal
        name="Reação do pato"
        from={reaction}
        durationInFrames={durationInFrames - reaction}
      >
        <Workbench top={layout.worktop}>
          <VisualLayer
            box={portraitFrame}
            zIndex={1}
            style={{
              backgroundColor: palette.white,
              border: `6px solid ${palette.ink}`,
              borderRadius: 34,
              boxShadow: '15px 16px 0 #1717172B',
              overflow: 'hidden',
            }}
            motion={{
              startFrame: 0,
              endFrame: 11,
              from: { scale: 0.975, rotation: -2 },
              easing: 'ease-out',
            }}
          >
            <VisualLayer box={faceInset} style={{ overflow: 'hidden' }}>
              <ReactionCrop
                width={faceInset.width}
                punchline={events.punchline - reaction}
              />
            </VisualLayer>
          </VisualLayer>
          <VisualLayer box={layout.exhibit}>
            <PrinterArt opening={1} paper />
          </VisualLayer>
          <LayeredReveal
            name="Anotação da testemunha"
            from={events.witness - reaction}
          >
            <VisualLayer
              box={layout.witness}
              zIndex={2}
              transform={{ rotation: -5 }}
              style={{
                display: 'grid',
                placeItems: 'center',
                backgroundColor: palette.primary,
                borderRadius: 12,
                border: `3px solid ${palette.ink}`,
                boxShadow: '6px 8px 0 #17171736',
              }}
            >
              <AnimatedText
                text={texts.witness}
                font="Kalam"
                fontSize={portrait ? 45 : 47}
                style={{ fontWeight: 700 }}
              />
            </VisualLayer>
          </LayeredReveal>
        </Workbench>
      </LayeredReveal>

      <LayeredReveal
        name="Fala estimada · diagnóstico"
        from={events['voice-start']}
        durationInFrames={cut - events['voice-start']}
      >
        <Guide
          label={texts.guide}
          text={texts['voice-diagnosis']}
          portrait={portrait}
        />
      </LayeredReveal>
      <LayeredReveal name="Fala estimada · reação" from={events.punchline}>
        <Guide
          label={texts.guide}
          text={texts['voice-punchline']}
          portrait={portrait}
        />
      </LayeredReveal>
    </>
  );
}

function TextRail({
  scene,
  portrait,
}: {
  scene: PreparedScene;
  portrait: boolean;
}) {
  const { texts, events } = scene;
  return (
    <div style={{ padding: portrait ? '66px 36px 30px' : '63px 43px 30px' }}>
      <VisualLayer
        motion={{
          startFrame: 0,
          endFrame: events['rail-stop'] - events['rail-start'],
          from: { x: portrait ? 33 : 64, y: 16, opacity: 0.28 },
          easing: 'ease-out',
        }}
      >
        <AnimatedText
          text={texts['next-piece']}
          fontSize={31}
          color={palette.primary}
          style={{ fontWeight: 700, marginBottom: 21 }}
        />
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 174px',
            alignItems: 'stretch',
            gap: 12,
            position: 'relative',
          }}
        >
          <div
            style={{
              display: 'grid',
              alignItems: 'center',
              padding: '18px 24px',
              minHeight: 123,
              backgroundColor: palette.paper,
              borderRadius: 13,
            }}
          >
            <AnimatedText
              text={texts.phrase}
              fontSize={portrait ? 47 : 52}
              style={{ fontWeight: 750, lineHeight: 1.13 }}
            />
          </div>
          <div
            style={{
              position: 'relative',
              display: 'grid',
              placeItems: 'center',
              minHeight: 123,
              border: '3px dashed #D9D2BF',
              borderRadius: 13,
              fontFamily: 'Inter, sans-serif',
              fontSize: 46,
              color: palette.paper,
            }}
          >
            ?
            <LayeredReveal
              name="Continuação prevista"
              from={events.piece - events['rail-start']}
            >
              <VisualLayer
                style={{
                  position: 'absolute',
                  inset: -3,
                  display: 'grid',
                  placeItems: 'center',
                  backgroundColor: palette.primary,
                  borderRadius: 13,
                }}
                motion={{
                  startFrame: 0,
                  endFrame: 12,
                  from: { y: -14, opacity: 0 },
                  easing: 'ease-out',
                }}
              >
                <AnimatedText
                  text={texts['paper-word']}
                  font="Bangers"
                  fontSize={60}
                />
              </VisualLayer>
            </LayeredReveal>
          </div>
        </div>
        <LayeredReveal
          name="Rótulo da hipótese"
          from={events.piece - events['rail-start'] + 10}
        >
          <AnimatedText
            text={texts.possible}
            fontSize={29}
            color={palette.paper}
            style={{ marginTop: 21, textAlign: 'right', fontWeight: 500 }}
          />
        </LayeredReveal>
      </VisualLayer>
    </div>
  );
}

function ModelDuck({
  events,
  portrait,
}: {
  events: PreparedScene['events'];
  portrait: boolean;
}) {
  const frame = useCurrentFrame();
  const pose = composeDuckMotion('three-quarter', frame, [
    changeGaze({
      start: events['rail-start'],
      target: [0.78, portrait ? -0.72 : -0.38],
    }),
    pointAtObject({
      start: Math.max(0, events.piece - 11),
      duration: 43,
      target: portrait ? [620, -95] : [644, 87],
      intensity: 0.82,
    }),
    tiltHead({
      start: events.definition,
      duration: 37,
      direction: -1,
      intensity: 0.62,
    }),
    naturalBlink({ start: events.definition + 28 }),
  ]);
  return (
    <DuckRig
      view="three-quarter"
      pose={pose}
      mouth={restingBill}
      style={fittedDuck}
    />
  );
}

export function TokenDefinition({ scene }: { scene: PreparedScene }) {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const layout = portrait ? tall : wide;
  const { texts, events } = scene;
  return (
    <>
      <Workbench top={portrait ? 1490 : 845}>
        <VisualLayer box={layout.modelTitle} zIndex={1}>
          <AnimatedText
            text={texts['model-title']}
            font="Bangers"
            fontSize={portrait ? 105 : 123}
            style={{ lineHeight: 0.92 }}
          />
        </VisualLayer>
        <VisualLayer box={layout.modelDuck}>
          <ModelDuck events={events} portrait={portrait} />
        </VisualLayer>
        <VisualLayer box={layout.modelPrinter}>
          <PrinterArt opening={1} paper />
        </VisualLayer>
        <CameraFrame
          origin={portrait ? '50% 43%' : '77% 43%'}
          move={{
            startFrame: events['rail-start'],
            endFrame: events['rail-stop'],
            to: { scale: 1.065, x: portrait ? 0 : -6, y: -10 },
            easing: 'ease-in-out',
          }}
        >
          <VisualLayer box={layout.model}>
            <Monitor title={texts.chatbot} tag={texts.example}>
              {events['rail-start'] > 0 && (
                <LayeredReveal
                  name="Frase a completar"
                  from={0}
                  durationInFrames={events['rail-start']}
                >
                  <AbsoluteFill
                    style={{ justifyContent: 'center', padding: '0 42px' }}
                  >
                    <AnimatedText
                      text={texts.phrase}
                      fontSize={portrait ? 65 : 74}
                      color={palette.white}
                      style={{ fontWeight: 750 }}
                    />
                  </AbsoluteFill>
                </LayeredReveal>
              )}
              <LayeredReveal
                name="Trilho do próximo pedaço"
                from={events['rail-start']}
              >
                <TextRail scene={scene} portrait={portrait} />
              </LayeredReveal>
            </Monitor>
          </VisualLayer>
        </CameraFrame>
        <LayeredReveal name="Definição de token" from={events.definition}>
          <VisualLayer
            box={layout.definition}
            zIndex={2}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 37,
              backgroundColor: palette.primary,
              border: `4px solid ${palette.ink}`,
              borderRadius: 16,
              boxShadow: '8px 10px 0 #17171736',
            }}
            motion={{
              startFrame: 0,
              endFrame: 12,
              from: { y: 18, opacity: 0 },
              easing: 'ease-out',
            }}
          >
            <AnimatedText
              text={texts['definition-title']}
              font="Bangers"
              fontSize={72}
            />
            <AnimatedText
              text={texts['definition-text']}
              fontSize={portrait ? 47 : 45}
              style={{
                fontWeight: 680,
                borderLeft: `3px solid ${palette.ink}`,
                paddingLeft: 37,
              }}
            />
          </VisualLayer>
        </LayeredReveal>
      </Workbench>
      <LayeredReveal
        name="Fala estimada · gancho explicativo"
        from={events['voice-start']}
        durationInFrames={events.prediction - events['voice-start']}
      >
        <Guide
          label={texts.guide}
          text={texts['voice-bridge']}
          portrait={portrait}
        />
      </LayeredReveal>
      <LayeredReveal
        name="Fala estimada · previsão"
        from={events.prediction}
        durationInFrames={events.definition - events.prediction}
      >
        <Guide
          label={texts.guide}
          text={texts['voice-prediction']}
          portrait={portrait}
        />
      </LayeredReveal>
      <LayeredReveal name="Fala estimada · token" from={events.definition}>
        <Guide
          label={texts.guide}
          text={texts['voice-definition']}
          portrait={portrait}
        />
      </LayeredReveal>
    </>
  );
}
