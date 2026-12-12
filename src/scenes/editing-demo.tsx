import type { ReactNode } from 'react';
import { AbsoluteFill, Sequence, useVideoConfig } from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import { AnimatedText } from '../components/animated-text.tsx';
import { useBrandFonts } from '../components/brand-fonts.ts';
import { brandDuckImage } from '../components/brand-media.ts';
import { EvidencePanel } from '../components/evidence-panel.tsx';
import { FocusOverlay } from '../components/focus-overlay.tsx';
import { SceneAudio } from '../components/scene-audio.tsx';
import { CameraFrame, SceneFrame } from '../components/scene-frame.tsx';
import { SceneImage } from '../components/scene-image.tsx';
import { LayeredReveal, SceneTransition } from '../components/scene-timing.tsx';
import { VisualLayer } from '../components/visual-layer.tsx';
import { editingDemoAudio } from '../compositions/editing-demo-assets.ts';
import {
  editingExamples,
  type EditingDemoProps,
  type EditingExample,
} from '../schemas/editing-demo.ts';

const stageWidth = 864;
const stageHeight = 650;
const stage = { x: 0, y: 0, width: stageWidth, height: stageHeight };

const labels: Record<EditingExample, [title: string, description: string]> = {
  scene: ['Container de cena', 'Fundo e limites do quadro.'],
  layers: ['Camadas visuais', 'A legenda fica à frente da ilustração.'],
  image: ['Imagem oficial', 'Ajuste o encaixe e o ponto de recorte.'],
  text: ['Texto animado', 'Veja a entrada e depois leia com o quadro estável.'],
  evidence: [
    'Painel de evidência',
    'Leitura, unidade e fonte no mesmo quadro.',
  ],
  focus: ['Marcação', 'O destaque aponta para o segundo valor.'],
  reveal: [
    'Revelação em camadas',
    'A segunda leitura entra antes da diferença.',
  ],
  transform: ['Transformações', 'Posição, escala, rotação e opacidade.'],
  camera: ['Câmera', 'O quadro se aproxima da leitura à direita.'],
  transition: ['Transição', 'Compare o corte direto com a dissolução.'],
  audio: [
    'Narração e efeito',
    'Escute a indicação antes do toque de destaque.',
  ],
};

function ExampleLayout({
  example,
  tone,
  children,
}: {
  example: EditingExample;
  tone: EditingDemoProps['tone'];
  children: ReactNode;
}) {
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const dark = tone === 'ink';
  const [title, description] = labels[example];
  return (
    <SceneFrame background={dark ? palette.ink : palette.paper}>
      <AbsoluteFill
        style={{
          display: 'grid',
          gridTemplateColumns: portrait ? '1fr' : `1fr ${stageWidth}px`,
          alignItems: 'center',
          alignContent: 'center',
          justifyItems: portrait ? 'center' : 'stretch',
          gap: portrait ? 100 : 92,
          padding: portrait ? '156px 108px' : '110px 112px',
        }}
      >
        <header
          style={{
            color: dark ? palette.white : palette.ink,
            textAlign: portrait ? 'center' : 'left',
          }}
        >
          <h1
            style={{
              fontFamily: 'Bangers, sans-serif',
              fontSize: portrait ? 100 : 112,
              fontWeight: 400,
              lineHeight: 0.96,
              margin: 0,
            }}
          >
            {title}
          </h1>
          <p
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: 42,
              lineHeight: 1.18,
              margin: '32px 0 0',
            }}
          >
            {description}
          </p>
        </header>
        <div
          style={{
            position: 'relative',
            width: stageWidth,
            height: stageHeight,
          }}
        >
          {children}
        </div>
      </AbsoluteFill>
    </SceneFrame>
  );
}

function IllustrationExample({
  example,
  props,
}: {
  example: 'scene' | 'layers' | 'image' | 'transform' | 'camera';
  props: EditingDemoProps;
}) {
  const { exampleFrames, effectFrames, intensity, offsetX, offsetY, imageFit } =
    props;
  const x = (stageWidth * offsetX) / 100;
  const y = (stageHeight * offsetY) / 100;
  const motionEnd = Math.min(exampleFrames - 1, 19 + effectFrames);
  const illustration = (
    <>
      <VisualLayer
        box={{ x: -58, y: 112, width: 510, height: 510 }}
        zIndex={0}
        style={{ borderRadius: '50%', backgroundColor: palette.primary }}
      />
      <VisualLayer
        box={
          example === 'image'
            ? stage
            : { x: 75, y: 24, width: 670, height: 584 }
        }
        zIndex={1}
        transform={example === 'layers' ? { x, y } : undefined}
        motion={
          example === 'transform'
            ? {
                startFrame: 20,
                endFrame: motionEnd,
                from: {
                  x: -100 * intensity,
                  y: 35 * intensity,
                  rotation: -18 * intensity,
                  scale: 1 - 0.26 * intensity,
                  opacity: 1 - 0.78 * intensity,
                },
                to: { x, y },
                easing: 'ease-out',
              }
            : undefined
        }
        style={example === 'image' ? { padding: 24 } : undefined}
      >
        <SceneImage
          path={brandDuckImage}
          alt="Pose neutra do pato"
          fit={example === 'image' ? imageFit : 'contain'}
          position={`${50 + offsetX * 3}% ${50 + offsetY * 3}%`}
        />
      </VisualLayer>
      {(example === 'layers' || example === 'camera') && (
        <VisualLayer
          box={{ x: 478, y: 376, width: 294, height: 108 }}
          zIndex={2}
          style={{
            backgroundColor: palette.ink,
            borderRadius: 15,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <AnimatedText
            text={example === 'camera' ? '18 s' : 'Parece simples.'}
            font={example === 'camera' ? 'Inter' : 'Kalam'}
            fontSize={example === 'camera' ? 52 : 37}
            color={palette.white}
          />
        </VisualLayer>
      )}
    </>
  );
  return (
    <SceneFrame
      background={palette.white}
      style={{ borderRadius: 22, border: `3px solid ${palette.ink}` }}
    >
      {example === 'camera' ? (
        <CameraFrame
          move={{
            startFrame: 20,
            endFrame: motionEnd,
            easing: 'ease-in-out',
            to: {
              x: -135 * intensity + x,
              y: -80 * intensity + y,
              scale: 1 + 0.6 * intensity,
            },
          }}
        >
          {illustration}
        </CameraFrame>
      ) : (
        illustration
      )}
    </SceneFrame>
  );
}

function TextExample({ props }: { props: EditingDemoProps }) {
  const { text, textEntrance, intensity, effectFrames, offsetX, offsetY } =
    props;
  return (
    <SceneFrame
      background={palette.primary}
      style={{
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <VisualLayer
        transform={{
          x: (stageWidth * offsetX) / 100,
          y: (stageHeight * offsetY) / 100,
        }}
        style={{ width: '70%', textAlign: 'center' }}
      >
        <AnimatedText
          text={text}
          font="Bangers"
          fontSize={116}
          entrance={
            textEntrance === 'static'
              ? undefined
              : {
                  startFrame: 16,
                  endFrame: 15 + effectFrames,
                  distance: textEntrance === 'slide' ? 88 * intensity : 0,
                  opacityFrom: 1 - intensity,
                }
          }
        />
      </VisualLayer>
    </SceneFrame>
  );
}

function Reading({ label, value }: { label: string; value?: string }) {
  return (
    <div
      style={{
        boxSizing: 'border-box',
        borderBottom: `2px solid ${palette.gray}`,
        height: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 34px 0 8px',
        fontSize: 39,
      }}
    >
      <span>{label}</span>
      <strong style={{ fontSize: 51, fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </strong>
    </div>
  );
}

function EvidenceExample({
  example,
  props,
}: {
  example: 'evidence' | 'focus' | 'reveal' | 'audio';
  props: EditingDemoProps;
}) {
  const {
    exampleFrames,
    annotationStyle,
    intensity,
    offsetX,
    offsetY,
    tone,
    narrationVolume,
    effectVolume,
  } = props;
  const cue = Math.floor(exampleFrames * 0.72);
  const secondReading = Math.floor(exampleFrames * 0.4);
  const markBox = {
    x: 562 + offsetX * 4,
    y: 108 + offsetY * 3,
    width: 180,
    height: 78,
  };
  const mark =
    annotationStyle === 'arrow'
      ? {
          kind: 'arrow' as const,
          from: { x: markBox.x - 135, y: markBox.y + 73 },
          to: { x: markBox.x + 8, y: markBox.y + 40 },
        }
      : { kind: annotationStyle, box: markBox };
  const anchored = example === 'focus' || example === 'audio';
  return (
    <AbsoluteFill style={{ justifyContent: 'center' }}>
      <EvidencePanel
        title="Tempo de carregamento"
        source="Simulação local · valores em segundos"
        tone={tone}
      >
        <Reading label="Amostra A" value="12 s" />
        {example === 'reveal' ? (
          <>
            <Reading label="Amostra B" />
            <LayeredReveal name="Segunda leitura" from={secondReading}>
              <VisualLayer
                box={{ x: 510, y: 100, width: 214, height: 100 }}
                style={{
                  display: 'grid',
                  alignItems: 'center',
                  justifyContent: 'end',
                  fontSize: 51,
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                18 s
              </VisualLayer>
            </LayeredReveal>
            <LayeredReveal name="Diferença" from={cue}>
              <VisualLayer
                box={{ x: 408, y: 125, width: 132, height: 52 }}
                style={{
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: 8,
                  backgroundColor: palette.primary,
                }}
              >
                <AnimatedText text="+6 s" font="Kalam" fontSize={34} />
              </VisualLayer>
            </LayeredReveal>
          </>
        ) : (
          <Reading label="Amostra B" value="18 s" />
        )}
        {anchored && (
          <LayeredReveal
            name="Marcação da segunda leitura"
            from={example === 'audio' ? cue : 20}
          >
            <FocusOverlay
              mark={mark}
              color={tone === 'ink' ? palette.primary : palette.ink}
              thickness={5 + 9 * intensity}
              opacity={intensity}
            />
          </LayeredReveal>
        )}
      </EvidencePanel>
      {example === 'audio' && (
        <>
          <SceneAudio
            path={editingDemoAudio.narration}
            name="Locução sintética"
            from={8}
            durationInFrames={60}
            volume={narrationVolume}
          />
          <SceneAudio
            path={editingDemoAudio.effect}
            name="Toque da marcação"
            from={cue}
            durationInFrames={6}
            volume={effectVolume}
          />
        </>
      )}
    </AbsoluteFill>
  );
}

function TransitionExample({ props }: { props: EditingDemoProps }) {
  const halfway = Math.floor(props.exampleFrames / 2);
  const overlap =
    props.transition === 'crossfade'
      ? Math.min(halfway, props.effectFrames)
      : 0;
  return (
    <SceneFrame style={{ borderRadius: 22 }}>
      <Sequence name="Amostra A" durationInFrames={halfway + overlap}>
        <SceneFrame
          background={palette.primary}
          style={{ alignItems: 'center', justifyContent: 'center' }}
        >
          <AnimatedText text="A · 12 s" font="Bangers" fontSize={132} />
        </SceneFrame>
      </Sequence>
      <Sequence name="Amostra B" from={halfway}>
        <SceneTransition
          transition={
            overlap
              ? { kind: 'crossfade', durationInFrames: overlap }
              : { kind: 'cut' }
          }
        >
          <SceneFrame
            background={palette.ink}
            style={{ alignItems: 'center', justifyContent: 'center' }}
          >
            <AnimatedText
              text="B · 18 s"
              font="Bangers"
              fontSize={132}
              color={palette.white}
            />
          </SceneFrame>
        </SceneTransition>
      </Sequence>
    </SceneFrame>
  );
}

function DemoExample({
  example,
  props,
}: {
  example: EditingExample;
  props: EditingDemoProps;
}) {
  let content: ReactNode;
  switch (example) {
    case 'text':
      content = <TextExample props={props} />;
      break;
    case 'transition':
      content = <TransitionExample props={props} />;
      break;
    case 'evidence':
    case 'focus':
    case 'reveal':
    case 'audio':
      content = <EvidenceExample example={example} props={props} />;
      break;
    default:
      content = <IllustrationExample example={example} props={props} />;
  }
  return (
    <ExampleLayout example={example} tone={props.tone}>
      {content}
    </ExampleLayout>
  );
}

export function EditingDemo(props: EditingDemoProps) {
  useBrandFonts();
  if (props.example !== 'all')
    return <DemoExample example={props.example} props={props} />;
  return editingExamples.map((example, index) => (
    <Sequence
      key={example}
      name={labels[example][0]}
      from={index * props.exampleFrames}
      durationInFrames={props.exampleFrames}
    >
      <DemoExample example={example} props={props} />
    </Sequence>
  ));
}
