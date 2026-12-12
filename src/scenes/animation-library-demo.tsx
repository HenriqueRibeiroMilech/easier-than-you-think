import { Sequence, useCurrentFrame } from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import {
  composeDuckMotion,
  naturalBlink,
  tiltHead,
} from '../animations/character/index.ts';
import { sampleProgress } from '../animations/layer-motion.ts';
import {
  sampleLayerKeyframes,
  sampleParallax,
  wipeClip,
} from '../animations/object-motion.ts';
import {
  ComparisonPanel,
  DetailInset,
  ProgressDiagram,
} from '../components/animation-graphics.tsx';
import { useBrandFonts } from '../components/brand-fonts.ts';
import { brandDuckScenes } from '../components/brand-media.ts';
import {
  costumePieces,
  duckCostume,
} from '../components/character/costumes.tsx';
import { DuckRig } from '../components/character/duck-rig.tsx';
import { FocusOverlay } from '../components/focus-overlay.tsx';
import { CameraFrame, SceneFrame } from '../components/scene-frame.tsx';
import { SceneImage } from '../components/scene-image.tsx';
import { LayeredReveal } from '../components/scene-timing.tsx';
import { VisualLayer } from '../components/visual-layer.tsx';

const number = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const camera = {
  startFrame: 38,
  endFrame: 101,
  from: { x: 0, y: 0, scale: 1 },
  to: { x: -86, y: 22, scale: 1.09 },
  easing: 'ease-in-out',
} as const;

function DiagramCard({ title, body }: { title: string; body: string }) {
  return (
    <div
      style={{
        border: `3px solid ${palette.ink}`,
        borderRadius: 14,
        background: palette.white,
        padding: 24,
      }}
    >
      <div style={{ fontWeight: 740, fontSize: 32 }}>{title}</div>
      <div style={{ fontSize: 24, marginTop: 8 }}>{body}</div>
    </div>
  );
}

function SceneHeading({ children }: { children: string }) {
  return (
    <h1
      style={{
        position: 'absolute',
        top: 69,
        left: 85,
        margin: 0,
        fontFamily: 'Bangers',
        fontWeight: 400,
        fontSize: 87,
      }}
    >
      {children}
    </h1>
  );
}

function EvidenceAndFlow() {
  const frame = useCurrentFrame();
  const emphasis =
    sampleProgress(frame, { startFrame: 113, endFrame: 122 }) *
    (1 - sampleProgress(frame, { startFrame: 138, endFrame: 148 }));
  return (
    <SceneFrame style={{ fontFamily: 'Inter', color: palette.ink }}>
      <SceneHeading>Do sinal à comparação</SceneHeading>
      <VisualLayer box={{ x: 100, y: 267, width: 1710, height: 311 }}>
        <ProgressDiagram
          nodes={[
            {
              id: 'Ler',
              at: 0,
              box: { x: 0, y: 46, width: 410, height: 128 },
              children: (
                <DiagramCard title="Ler" body="Receber o sinal do medidor" />
              ),
            },
            {
              id: 'Registrar',
              at: 31,
              box: { x: 594, y: 46, width: 440, height: 128 },
              children: (
                <DiagramCard title="Registrar" body="Guardar duas leituras" />
              ),
            },
            {
              id: 'Comparar',
              at: 67,
              box: { x: 1217, y: 46, width: 470, height: 128 },
              children: (
                <DiagramCard
                  title="Comparar"
                  body="Conferir os valores na mesma escala"
                />
              ),
            },
          ]}
          edges={[
            {
              id: 'sinal',
              from: { x: 425, y: 105 },
              to: { x: 574, y: 105 },
              draw: { startFrame: 17, endFrame: 37 },
              flow: { startFrame: 35, endFrame: 52 },
            },
            {
              id: 'registro',
              from: { x: 1049, y: 105 },
              to: { x: 1197, y: 105 },
              draw: { startFrame: 53, endFrame: 75 },
              flow: { startFrame: 68, endFrame: 86 },
            },
          ]}
        />
      </VisualLayer>
      <LayeredReveal
        from={77}
        name="Comparação na mesma escala"
        wipe={{ frames: 13, towards: 'down', easing: 'ease-out' }}
      >
        <VisualLayer box={{ x: 420, y: 510, width: 1080, height: 420 }}>
          <ComparisonPanel
            title="Tempo de resposta"
            source="Valores sintéticos para demonstrar a escala."
            maximum={24}
            unit="s"
            format={(value) => number.format(value)}
            rows={[
              {
                label: 'Leitura A',
                value: 12,
                reveal: { startFrame: 13, endFrame: 26, easing: 'ease-out' },
              },
              {
                label: 'Leitura B',
                value: 18,
                reveal: { startFrame: 26, endFrame: 40, easing: 'ease-out' },
              },
            ]}
          />
        </VisualLayer>
      </LayeredReveal>
      <FocusOverlay
        color="#B89100"
        thickness={5}
        opacity={emphasis}
        mark={{
          kind: 'outline',
          box: { x: 459, y: 679, width: 1002, height: 51 },
        }}
      />
    </SceneFrame>
  );
}

function SceneCrop({
  x,
  y,
  magnification,
}: {
  x: number;
  y: number;
  magnification: number;
}) {
  return (
    <SceneImage
      path={brandDuckScenes}
      style={{
        position: 'absolute',
        width: 1446 * magnification,
        height: 1088 * magnification,
        left: -x * magnification,
        top: -y * magnification,
      }}
    />
  );
}

function CollageAndFocus() {
  const frame = useCurrentFrame();
  const spotlight = sampleProgress(frame, {
    startFrame: 94,
    endFrame: 107,
    easing: 'ease-out',
  });
  const foreground = sampleParallax(frame, camera, 0.74);
  const background = sampleParallax(frame, camera, 0.3);
  const reveal = sampleProgress(frame, {
    startFrame: 15,
    endFrame: 47,
    easing: 'ease-in-out',
  });
  const collageTilt = sampleLayerKeyframes(frame, [
    { frame: 0, transform: { rotation: -7, scale: 0.94 } },
    { frame: 31, transform: { rotation: -3, scale: 1 }, easing: 'ease-out' },
  ]);
  const pose = composeDuckMotion('three-quarter', frame, [
    tiltHead({ start: 45, duration: 48, direction: -1 }),
    naturalBlink({ start: 99 }),
  ]);
  return (
    <SceneFrame
      background="#E8D8BE"
      style={{ fontFamily: 'Inter', color: palette.ink }}
    >
      <CameraFrame move={camera}>
        <VisualLayer
          box={{ x: 182, y: 207, width: 1046, height: 615 }}
          transform={background}
          style={{ background: '#D3B694', borderRadius: 27 }}
        />
        <VisualLayer
          box={{ x: 224, y: 234, width: 737, height: 485 }}
          transform={collageTilt}
          style={{
            overflow: 'hidden',
            border: '14px solid white',
            boxShadow: '4px 10px 20px #17171724',
            background: palette.white,
          }}
        >
          <SceneCrop x={379} y={686} magnification={2.22} />
        </VisualLayer>
        <LayeredReveal from={15} name="Segundo recorte da prancha">
          <VisualLayer
            box={{ x: 534, y: 481, width: 695, height: 370 }}
            transform={{ ...foreground, rotation: 6 }}
            style={{
              background: palette.white,
              border: '12px solid white',
              overflow: 'hidden',
              boxShadow: '4px 12px 20px #17171726',
              clipPath: wipeClip(reveal, 'right'),
            }}
          >
            <SceneCrop x={7} y={710} magnification={2.05} />
          </VisualLayer>
        </LayeredReveal>
      </CameraFrame>
      <FocusOverlay
        color={palette.ink}
        opacity={spotlight * 0.33}
        mark={{
          kind: 'spotlight',
          box: { x: 474, y: 538, width: 287, height: 237 },
          radius: 26,
        }}
      />
      <DetailInset
        origin={{ x: 745, y: 650 }}
        box={{ x: 860, y: 503, width: 370, height: 303 }}
        entry={{ startFrame: 102, endFrame: 126, easing: 'ease-out' }}
      >
        <SceneCrop x={69} y={725} magnification={3.05} />
      </DetailInset>
      <VisualLayer box={{ x: 1320, y: 293, width: 435, height: 648 }}>
        <DuckRig
          view="three-quarter"
          pose={pose}
          attachments={duckCostume('three-quarter', costumePieces.detectiveHat)}
          style={{ width: '100%' }}
        />
      </VisualLayer>
      <SceneHeading>Da colagem ao detalhe</SceneHeading>
      <p
        style={{
          position: 'absolute',
          bottom: 84,
          left: 85,
          margin: 0,
          fontSize: 28,
          fontWeight: 700,
          background: palette.paper,
          borderRadius: 9,
          padding: '11px 18px',
        }}
      >
        Recortes da prancha de cenas do canal
      </p>
    </SceneFrame>
  );
}

export function AnimationLibraryDemo() {
  useBrandFonts();
  return (
    <>
      <Sequence name="Diagrama e comparação" durationInFrames={150}>
        <EvidenceAndFlow />
      </Sequence>
      <Sequence
        name="Colagem e mudança de foco"
        from={150}
        durationInFrames={150}
      >
        <CollageAndFocus />
      </Sequence>
    </>
  );
}
