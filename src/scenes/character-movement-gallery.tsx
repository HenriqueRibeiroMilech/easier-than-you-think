import {
  AbsoluteFill,
  Sequence,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import {
  anticipateReveal,
  awkwardPause,
  breathe,
  changeGaze,
  composeDuckMotion,
  crossWings,
  delayedReaction,
  disappointment,
  doubleReaction,
  enterScene,
  exitScene,
  exaggeratedSurprise,
  explainWithWings,
  indignation,
  judgmentLook,
  jump,
  lookAtCamera,
  naturalBlink,
  pointWing,
  reactToObject,
  run,
  shrug,
  sit,
  tiltHead,
  walk,
  waveWing,
  wingsOnHips,
  type DuckMotion,
} from '../animations/character/index.ts';
import { useBrandFonts } from '../components/brand-fonts.ts';
import {
  DuckRig,
  type DuckControls,
  type DuckExpression,
} from '../components/character/duck-rig.tsx';
import type { CharacterView, Point } from '../components/character/types.ts';

type Sample = {
  label: string;
  view?: CharacterView;
  close?: boolean;
  lane?: boolean;
  entrance?: boolean;
  expression?: DuckExpression;
  pose?: DuckControls;
  prop?: { target: Point; showAt: number; revealAt?: number };
  layers: readonly DuckMotion[];
};

const observation: Point = [449, 220];
const samples = {
  posture: [
    {
      label: 'Piscada natural',
      close: true,
      layers: [
        naturalBlink({ start: 22 }),
        naturalBlink({ start: 82, duration: 10 }),
      ],
    },
    {
      label: 'Respiração sutil',
      lane: true,
      layers: [breathe({ start: 8, duration: 89 })],
    },
    {
      label: 'Mudança de olhar',
      close: true,
      layers: [
        changeGaze({ start: 15, target: [-0.9, -0.2] }),
        changeGaze({ start: 56, target: [0.95, 0.22] }),
      ],
    },
    {
      label: 'Inclinação da cabeça',
      close: true,
      layers: [tiltHead({ start: 13, duration: 77, direction: -1 })],
    },
    {
      label: 'Dar de ombros',
      expression: 'confuso',
      layers: [shrug({ start: 14, duration: 79 })],
    },
  ],
  wings: [
    {
      label: 'Aceno',
      layers: [
        waveWing({ start: 9, duration: 94 }),
        naturalBlink({ start: 74 }),
      ],
    },
    {
      label: 'Apontar',
      layers: [
        changeGaze({ start: 8, target: [0.85, 0.42] }),
        pointWing({ start: 20, duration: 74 }),
      ],
    },
    {
      label: 'Explicar com as asas',
      layers: [
        explainWithWings({ start: 7, duration: 101 }),
        changeGaze({ start: 61, target: [-0.6, 0], intensity: 0.78 }),
      ],
    },
    {
      label: 'Cruzar as asas',
      expression: 'irritado',
      layers: [crossWings({ start: 13, duration: 81 })],
    },
    {
      label: 'Asas na cintura',
      view: 'front',
      expression: 'desconfiado',
      layers: [wingsOnHips({ start: 12, duration: 82 })],
    },
  ],
  locomotion: [
    {
      label: 'Caminhar',
      view: 'side',
      lane: true,
      pose: { root: { x: -185 } },
      layers: [walk({ start: 10, duration: 86, distance: 365, cycles: 3 })],
    },
    {
      label: 'Correr',
      view: 'three-quarter',
      lane: true,
      expression: 'desesperado',
      pose: { root: { x: -223 } },
      layers: [run({ start: 11, duration: 72, distance: 440, cycles: 4 })],
    },
    {
      label: 'Saltar',
      lane: true,
      expression: 'feliz',
      layers: [jump({ start: 12, duration: 82, height: 127, distance: 96 })],
    },
    {
      label: 'Sentar',
      view: 'three-quarter',
      lane: true,
      layers: [sit({ start: 13, duration: 64 })],
    },
    {
      label: 'Entrar e sair de cena',
      view: 'side',
      lane: true,
      entrance: true,
      layers: [
        enterScene({ start: 0, duration: 45 }),
        exitScene({ start: 72, duration: 47 }),
      ],
    },
  ],
  reactions: [
    {
      label: 'Olhar de julgamento',
      close: true,
      layers: [judgmentLook({ start: 12, duration: 91, direction: -1 })],
    },
    {
      label: 'Reação atrasada',
      close: true,
      layers: [delayedReaction({ start: 8, duration: 105, delay: 49 })],
    },
    {
      label: 'Dupla reação',
      close: true,
      layers: [
        doubleReaction({ start: 5, duration: 107, first: 13, second: 58 }),
      ],
    },
    {
      label: 'Surpresa exagerada',
      close: true,
      layers: [exaggeratedSurprise({ start: 17, duration: 86 })],
    },
    {
      label: 'Indignação',
      close: true,
      layers: [indignation({ start: 15, duration: 84 })],
    },
  ],
  timing: [
    {
      label: 'Decepção',
      close: true,
      expression: 'neutro',
      layers: [disappointment({ start: 9, duration: 103 })],
    },
    {
      label: 'Olhar para a câmera',
      view: 'front',
      close: true,
      layers: [lookAtCamera({ start: 13, duration: 46 })],
    },
    {
      label: 'Pausa desconfortável',
      view: 'front',
      close: true,
      expression: 'neutro',
      layers: [awkwardPause({ start: 8, duration: 107 })],
    },
    {
      label: 'Reação a um objeto',
      pose: { root: { x: -60 } },
      prop: { target: observation, showAt: 27 },
      layers: [
        reactToObject({
          start: 6,
          duration: 109,
          target: observation,
          visibleAt: 27,
          delay: 16,
        }),
      ],
    },
    {
      label: 'Antecipação e revelação',
      pose: { root: { x: -60 } },
      prop: { target: observation, showAt: 0, revealAt: 58 },
      layers: [
        anticipateReveal({ start: 8, duration: 103, revealAt: 58 }),
        pointWing({ start: 65, duration: 48, intensity: 0.92 }),
      ],
    },
  ],
} satisfies Record<string, readonly Sample[]>;

function Display({ changed, covered }: { changed: boolean; covered: boolean }) {
  return (
    <svg viewBox="0 0 96 87" width="100%" height="100%" aria-hidden>
      <rect x="5" y="5" width="86" height="76" rx="15" fill={palette.ink} />
      <rect x="10" y="10" width="76" height="66" rx="11" fill={palette.paper} />
      <rect
        x="19"
        y="20"
        width="58"
        height="32"
        rx="5"
        fill={covered ? palette.gray : changed ? palette.primary : '#d6e6da'}
        stroke={palette.ink}
        strokeWidth="3"
      />
      <path
        d={
          covered
            ? 'M 40 36 H 56'
            : changed
              ? 'M 48 27 V 39 M 48 44 v 1'
              : 'M 35 37 l 8 7 16 -16'
        }
        fill="none"
        stroke={palette.ink}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="48" cy="64" r="4" fill={palette.ink} />
    </svg>
  );
}

function ActingStage({ sample }: { sample: Sample }) {
  const frame = useCurrentFrame();
  const view = sample.view ?? 'three-quarter';
  const pose = composeDuckMotion(view, frame, sample.layers, {
    expression: sample.expression,
    controls: sample.pose,
  });
  const width = sample.entrance ? 365 : 550;
  const scale = sample.close ? 0.82 : sample.lane ? 0.46 : 0.52;
  const left = (width - 450 * scale) / 2;
  const top = sample.close ? 7 : 319 - 613 * scale;
  const prop = sample.prop;
  return (
    <div
      style={{ position: 'relative', width, height: 324, overflow: 'hidden' }}
    >
      {sample.lane && (
        <div
          style={{
            position: 'absolute',
            left: 1,
            right: 1,
            bottom: 3,
            borderBottom: '2px solid #d7cdbd',
          }}
        />
      )}
      <DuckRig
        view={view}
        pose={pose}
        style={{
          position: 'absolute',
          left,
          top,
          width: 450 * scale,
          height: 620 * scale,
        }}
      />
      {prop && frame >= prop.showAt && (
        <div
          style={{
            position: 'absolute',
            width: 74,
            height: 68,
            left: left + prop.target[0] * scale - 37,
            top: top + prop.target[1] * scale - 34,
          }}
        >
          <Display
            changed={prop.revealAt !== undefined && frame >= prop.revealAt}
            covered={prop.revealAt !== undefined && frame < prop.revealAt}
          />
        </div>
      )}
    </div>
  );
}

function GalleryPage({
  title,
  entries,
}: {
  title: string;
  entries: readonly Sample[];
}) {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: palette.paper,
        color: palette.ink,
        padding: '34px 64px 38px',
        fontFamily: 'Inter, sans-serif',
        gap: 20,
      }}
    >
      <h1 style={{ font: '74px/1 Bangers, sans-serif', margin: 0 }}>{title}</h1>
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          alignContent: 'center',
          gap: 16,
        }}
      >
        {entries.map((sample) => (
          <section
            key={sample.label}
            style={{
              display: 'flex',
              alignItems: 'center',
              flexDirection: 'column',
              justifyContent: 'center',
              width: 584,
              height: 420,
              borderRadius: 18,
              border: '1px solid #e2d8c8',
              backgroundColor: palette.white,
              overflow: 'hidden',
            }}
          >
            <ActingStage sample={sample} />
            <h2
              style={{
                fontSize: 26,
                margin: '14px 12px 2px',
                lineHeight: 1.15,
              }}
            >
              {sample.label}
            </h2>
          </section>
        ))}
      </div>
    </AbsoluteFill>
  );
}

export function CharacterMovementGallery() {
  useBrandFonts();
  const { fps } = useVideoConfig();
  return (
    <>
      <Sequence name="Rosto e postura" from={0} durationInFrames={4 * fps}>
        <GalleryPage title="Rosto e postura" entries={samples.posture} />
      </Sequence>
      <Sequence name="Gestos de asa" from={4 * fps} durationInFrames={4 * fps}>
        <GalleryPage title="Gestos de asa" entries={samples.wings} />
      </Sequence>
      <Sequence
        name="Deslocamento e apoio"
        from={8 * fps}
        durationInFrames={4 * fps}
      >
        <GalleryPage
          title="Deslocamento e apoio"
          entries={samples.locomotion}
        />
      </Sequence>
      <Sequence name="Reações" from={12 * fps} durationInFrames={4 * fps}>
        <GalleryPage title="Reações" entries={samples.reactions} />
      </Sequence>
      <Sequence
        name="Pausa e revelação"
        from={16 * fps}
        durationInFrames={4 * fps}
      >
        <GalleryPage title="Pausa e revelação" entries={samples.timing} />
      </Sequence>
    </>
  );
}
