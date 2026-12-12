import type { ReactNode } from 'react';
import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { z } from 'zod';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import { useBrandFonts } from '../components/brand-fonts.ts';
import {
  characterHeight,
  characterWidth,
} from '../components/character/duck-character.tsx';
import {
  blinkAtFrame,
  DuckRig,
  duckExpressions,
  resolveDuckPose,
  sampleDuckPose,
  type DuckControls,
  type DuckExpression,
  type DuckKeyframe,
  type DuckRigProps,
} from '../components/character/duck-rig.tsx';

const views = {
  front: 'Frontal',
  'three-quarter': 'Três quartos',
  side: 'Lateral',
} as const;

const viewIds = ['front', 'three-quarter', 'side'] as const;
const expressionIds = Object.keys(duckExpressions) as DuckExpression[];

function Board({
  title,
  detail,
  children,
}: {
  title: string;
  detail: string;
  children: ReactNode;
}) {
  useBrandFonts();
  return (
    <AbsoluteFill
      style={{
        padding: '48px 62px 44px',
        backgroundColor: palette.paper,
        color: palette.ink,
        fontFamily: 'Inter, sans-serif',
        gap: 24,
      }}
    >
      <header
        style={{
          display: 'flex',
          alignItems: 'baseline',
          justifyContent: 'space-between',
          gap: 34,
        }}
      >
        <h1 style={{ font: '76px/1 Bangers, sans-serif', margin: 0 }}>
          {title}
        </h1>
        <p
          style={{
            fontSize: 23,
            fontWeight: 500,
            margin: 0,
            textAlign: 'right',
          }}
        >
          {detail}
        </p>
      </header>
      <div style={{ flex: 1, minHeight: 0, display: 'flex' }}>{children}</div>
    </AbsoluteFill>
  );
}

function Stage({
  width,
  height,
  close,
  zoom = 1,
  ...rig
}: DuckRigProps & {
  width: number;
  height: number;
  close?: boolean;
  zoom?: number;
}) {
  const scale =
    zoom *
    (close
      ? Math.min(width / 486, height / 450)
      : 0.94 * Math.min(width / characterWidth, height / characterHeight));
  const center = close ? 210 : characterHeight / 2;
  return (
    <div style={{ position: 'relative', width, height, overflow: 'hidden' }}>
      <DuckRig
        {...rig}
        style={{
          position: 'absolute',
          left: (width - scale * characterWidth) / 2,
          top: height / 2 - scale * center,
          width: scale * characterWidth,
          height: scale * characterHeight,
        }}
      />
    </div>
  );
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minWidth: 0,
        flex: 1,
        backgroundColor: palette.white,
        border: '1px solid #ded6c9',
        borderRadius: 16,
        overflow: 'hidden',
      }}
    >
      {children}
      <h2
        style={{ fontSize: 24, margin: '8px 12px 14px', textAlign: 'center' }}
      >
        {title}
      </h2>
    </section>
  );
}

type ControlSample = {
  title: string;
  detail: string;
  close?: boolean;
  controls: (value: number, time: number) => DuckControls;
};

const controlSamples: readonly ControlSample[] = [
  {
    title: 'Posição, escala e rotação',
    detail: 'Raiz e corpo · o conjunto acompanha o tronco',
    controls: (value) => ({
      root: { x: 16 * value, scale: 1 + 0.07 * value, rotation: 3 * value },
      body: { y: -9 * value, rotation: 7 * value },
    }),
  },
  {
    title: 'Cabeça, pescoço e topete',
    detail: 'Inclinação em torno do pescoço e flexão na base do topete',
    controls: (value) => ({
      neck: { rotation: -7 * value, y: -7 * value },
      head: { x: 8 * value, rotation: -14 * value },
      crest: { rotation: 21 * value, y: -7 * value },
    }),
  },
  {
    title: 'Direção do olhar',
    detail: 'Olhar conjunto e ajuste da pupila direita',
    close: true,
    controls: (value) => ({
      eyeRight: { opening: 0.77 },
      eyeLeft: { opening: 0.81 },
      gaze: { x: value, y: -0.52 * value },
      pupilRight: { scale: 0.75, y: 4 * value },
    }),
  },
  {
    title: 'Abertura e piscada',
    detail: 'Os dois olhos piscam juntos e a pálpebra direita fecha sozinha',
    close: true,
    controls: (value, time) => {
      const blink = blinkAtFrame(time, 0.27, 0.09, 0.15);
      return {
        eyeRight: {
          opening: 0.72 + 0.21 * value,
          blink: Math.max(blink, blinkAtFrame(time, 0.71, 0.09, 0.16)),
        },
        eyeLeft: { opening: 0.72 - 0.23 * value, blink },
      };
    },
  },
  {
    title: 'Sobrancelhas',
    detail: 'Inclinações e arcos distintos nos dois lados',
    close: true,
    controls: (value) => ({
      browRight: {
        rotation: 24 * value,
        y: -10 * value,
        arch: value * 0.72,
        opacity: 1,
      },
      browLeft: { rotation: 18 * value, y: 10 * value },
    }),
  },
  {
    title: 'Bico e mandíbula',
    detail: 'Fechamento, abertura ampla e inclinação da parte superior',
    close: true,
    controls: (value) => ({
      bill: { opening: 0.5 + 0.48 * value, curl: -0.36 * value },
      billUpper: { rotation: -8 * value },
      billLower: { rotation: 8 * value },
    }),
  },
  {
    title: 'Asas e pés',
    detail: 'Apoio nos tornozelos e gestos independentes de cada lado',
    controls: (value) => ({
      wingRight: { rotation: 27 * value, y: -3 * value },
      wingLeft: { rotation: -23 * value, y: -3 * value },
      footRight: { rotation: -17 * value, x: -4 * value },
      footLeft: { rotation: 12 * value },
    }),
  },
  {
    title: 'Controles combinados',
    detail:
      'Olhar, inclinação, gesto de asa e abertura do bico no mesmo quadro',
    controls: (value, time) => {
      const blink = blinkAtFrame(time, 0.68, 0.07, 0.13);
      return {
        neck: { rotation: 6 * value },
        head: { rotation: -11 * value, y: -8 * value },
        gaze: { x: -value * 0.9, y: -value * 0.32 },
        eyeRight: { opening: 0.65, blink },
        eyeLeft: { opening: 0.86, blink },
        browLeft: { rotation: 17 * value, y: -7 * value },
        bill: { opening: 0.43 + value * 0.37 },
        wingRight: { rotation: 22 * value },
        wingLeft: { rotation: -14 * value },
      };
    },
  },
];

export function CharacterRigControls() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sectionLength = 2 * fps;
  const sample =
    controlSamples[Math.floor(frame / sectionLength)] ?? controlSamples[0];
  const time = (frame % sectionLength) / sectionLength;
  const value = interpolate(time, [0, 0.23, 0.48, 0.73, 1], [0, 1, 0, -1, 0], {
    easing: (t) => t * t * (3 - 2 * t),
  });
  return (
    <Board title={sample.title} detail={sample.detail}>
      <div style={{ display: 'flex', width: '100%', gap: 20 }}>
        {viewIds.map((view) => (
          <Card key={view} title={views[view]}>
            <Stage
              view={view}
              controls={sample.controls(value, time)}
              width={550}
              height={sample.close ? 560 : 720}
              close={sample.close}
              zoom={sample.close ? 1 : 0.89}
            />
          </Card>
        ))}
      </div>
    </Board>
  );
}

function ExpressionGallery() {
  return (
    <Board
      title="Expressões oficiais"
      detail="16 presets · vista em três quartos"
    >
      <div
        style={{
          display: 'grid',
          width: '100%',
          gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
          gridTemplateRows: 'repeat(4, 1fr)',
          gap: 12,
          minHeight: 0,
        }}
      >
        {expressionIds.map((expression) => (
          <Card key={expression} title={duckExpressions[expression].label}>
            <Stage
              view="three-quarter"
              expression={expression}
              width={402}
              height={165}
              close
            />
          </Card>
        ))}
      </div>
    </Board>
  );
}

export function CharacterExpressions() {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const time = frame - 4 * fps;
  if (time < 0) return <ExpressionGallery />;
  const keys: DuckKeyframe[] = [
    { frame: 0, expression: 'debochado' },
    { frame: 2 * fps, expression: 'confuso' },
    { frame: 4 * fps, expression: 'surpreso' },
    { frame: 6 * fps, expression: 'entediado' },
  ];
  const cut = keys.map((key): DuckKeyframe => ({ ...key, transition: 'cut' }));
  return (
    <Board
      title="Transições entre emoções"
      detail="Debochado, Confuso, Surpreso e Entediado"
    >
      <div style={{ display: 'flex', width: '100%', gap: 20 }}>
        <Card title="Transição suave">
          <Stage
            view="three-quarter"
            pose={sampleDuckPose('three-quarter', keys, time)}
            close
            width={830}
            height={710}
          />
        </Card>
        <Card title="Mudança instantânea">
          <Stage
            view="three-quarter"
            pose={sampleDuckPose('three-quarter', cut, time)}
            close
            width={830}
            height={710}
          />
        </Card>
      </div>
    </Board>
  );
}

export const characterRigPlaygroundSchema = z.object({
  view: z.enum(viewIds),
  expression: z.enum(expressionIds),
  headTilt: z.number().min(-15).max(15),
  gazeX: z.number().min(-1).max(1),
  gazeY: z.number().min(-1).max(1),
  eyeOpeningOffset: z.number().min(-1).max(1),
  blink: z.number().min(0).max(1),
  billOpeningOffset: z.number().min(-1).max(1),
  wingRight: z.number().min(-28).max(28),
  wingLeft: z.number().min(-28).max(28),
});

export function CharacterRigPlayground(
  props: z.infer<typeof characterRigPlaygroundSchema>,
) {
  const base = resolveDuckPose(props.view, props.expression);
  return (
    <Board
      title="Ajuste manual"
      detail="Altere a vista, a expressão e os controles em Props"
    >
      <Card title={duckExpressions[props.expression].label}>
        <Stage
          view={props.view}
          expression={props.expression}
          controls={{
            head: { rotation: base.head.rotation + props.headTilt },
            gaze: {
              x: base.gaze.x + props.gazeX,
              y: base.gaze.y + props.gazeY,
            },
            eyeRight: {
              opening: base.eyeRight.opening + props.eyeOpeningOffset,
              blink: props.blink,
            },
            eyeLeft: {
              opening: base.eyeLeft.opening + props.eyeOpeningOffset,
              blink: props.blink,
            },
            bill: { opening: base.bill.opening + props.billOpeningOffset },
            wingRight: { rotation: props.wingRight },
            wingLeft: { rotation: props.wingLeft },
          }}
          width={1550}
          height={760}
        />
      </Card>
    </Board>
  );
}
