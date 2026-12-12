import { AbsoluteFill, useCurrentFrame, useVideoConfig } from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import {
  composeDuckMotion,
  naturalBlink,
  pointAtObject,
  reactToObject,
  samplePropTransfer,
  trackObject,
  type DuckMotion,
} from '../animations/character/index.ts';
import { sampleProgress } from '../animations/layer-motion.ts';
import {
  mergeLayerTransforms,
  sampleImpact,
  sampleLayerKeyframes,
} from '../animations/object-motion.ts';
import { MotionLines } from '../components/animation-graphics.tsx';
import { useBrandFonts } from '../components/brand-fonts.ts';
import {
  costumePieces,
  duckCostume,
} from '../components/character/costumes.tsx';
import {
  attachTo,
  DuckRig,
  getDuckAnchorFrames,
  propPlacement,
  type DuckAttachment,
} from '../components/character/duck-rig.tsx';
import type { Point } from '../components/character/types.ts';
import { FocusOverlay } from '../components/focus-overlay.tsx';
import { SceneFrame } from '../components/scene-frame.tsx';

const view = 'three-quarter';
const surface: Point = [461, 445];
const mount = propPlacement(surface);
const slide = [
  { frame: 0, transform: { x: 239, opacity: 0 } },
  { frame: 5, transform: { x: 227 } },
  { frame: 12, transform: { x: 248 }, easing: 'ease-in-out' },
  { frame: 38, transform: { x: 0 }, easing: 'ease-out' },
  { frame: 174, transform: { x: 0 } },
  { frame: 182, transform: { x: -13 }, easing: 'ease-in-out' },
  { frame: 206, transform: { x: 237, opacity: 0 }, easing: 'ease-in-out' },
] as const;

function objectMotion(frame: number) {
  return mergeLayerTransforms(
    sampleLayerKeyframes(frame, slide),
    sampleImpact(frame, {
      startFrame: 38,
      endFrame: 58,
      x: -8,
      rotation: -7,
      scale: 0.07,
    }),
  );
}

function visibleObject(frame: number): Point | undefined {
  if (frame < 5 || frame >= 206) return undefined;
  const motion = objectMotion(frame);
  return [surface[0] + motion.x, surface[1] + motion.y - 45];
}

const liftWing: DuckMotion = ({ frame }) => {
  const reach =
    sampleProgress(frame, {
      startFrame: 84,
      endFrame: 100,
      easing: 'ease-in-out',
    }) *
    (1 -
      sampleProgress(frame, {
        startFrame: 157,
        endFrame: 169,
        easing: 'ease-in-out',
      }));
  const rise = sampleProgress(frame, {
    startFrame: 100,
    endFrame: 121,
    easing: 'ease-in-out',
  });
  const settle =
    1 -
    sampleProgress(frame, {
      startFrame: 136,
      endFrame: 154,
      easing: 'ease-in-out',
    });
  const amount = rise * settle;
  return {
    add: {
      wingLeft: {
        x: 25 * reach + 29 * amount,
        rotation: -25 * amount,
        y: -10 * amount,
      },
    },
  };
};

const motions = [
  reactToObject({
    target: visibleObject,
    visibleAt: 7,
    delay: 33,
    duration: 92,
    expression: 'confuso',
  }),
  trackObject({
    target: visibleObject,
    start: 2,
    duration: 77,
    intensity: 0.72,
  }),
  pointAtObject({ start: 34, duration: 48, target: [481, 399], side: 'left' }),
  pointAtObject({ start: 73, duration: 100, target: [456, 446], side: 'left' }),
  liftWing,
  naturalBlink({ start: 121, duration: 12 }),
  trackObject({
    target: visibleObject,
    start: 169,
    duration: 39,
    intensity: 0.8,
  }),
];

function Workbench() {
  return (
    <g stroke={palette.ink} strokeWidth={6}>
      <ellipse
        cx="230"
        cy="600"
        rx="151"
        ry="11"
        stroke="none"
        fill="#E3D8C4"
      />
      <path
        d="M 414 474 H 438 L 430 582 H 407 Z M 738 475 H 761 L 769 582 H 745 Z"
        fill="#AC7649"
      />
      <path d="M 391 445 H 787 L 807 465 H 374 Z" fill="#E4B882" />
      <path d="M 374 465 H 807 V 485 H 374 Z" fill="#B9824E" />
      <path d="M 508 474 H 678" stroke="#7D512F" strokeWidth={3} />
    </g>
  );
}

function Meter({ confirmed }: { confirmed: boolean }) {
  return (
    <g stroke={palette.ink} strokeWidth={5.5}>
      <rect x="-33" y="-16" width="66" height="19" rx="6" fill="#857562" />
      <rect x="-54" y="-98" width="108" height="86" rx="16" fill="#F6F1E5" />
      <rect
        x="-41"
        y="-85"
        width="82"
        height="46"
        rx="8"
        fill={confirmed ? '#E2F0D7' : '#FFFFFF'}
        strokeWidth={4}
      />
      {confirmed ? (
        <path d="M -13 -62 L -5 -54 L 14 -73" fill="none" />
      ) : (
        <path d="M -13 -62 H 13" />
      )}
      <circle cx="0" cy="-25" r="4" fill={palette.ink} stroke="none" />
    </g>
  );
}

function WorkbenchPerformance() {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  const observingPose = composeDuckMotion(view, frame, motions);
  const grip = getDuckAnchorFrames(view, observingPose).wingLeft!;
  // Live gaze at the carried meter, computed without feeding gaze back into the prop position.
  const pose = composeDuckMotion(
    view,
    frame,
    [
      trackObject({
        target: [grip[4], grip[5] - 53],
        start: 105,
        duration: 52,
        intensity: 0.8,
      }),
    ],
    { controls: observingPose },
  );
  const carried = attachTo(grip, { upright: true, rotation: -6 });
  const motion = objectMotion(frame);
  const moving = propPlacement(
    [surface[0] + motion.x, surface[1] + motion.y],
    motion.rotation,
    motion.scale,
  );
  const pickup = samplePropTransfer(
    frame,
    { startFrame: 96, endFrame: 105, easing: 'ease-in-out' },
    mount,
    carried,
    8,
  );
  const setDown = samplePropTransfer(
    frame,
    { startFrame: 143, endFrame: 167, easing: 'ease-in-out' },
    carried,
    mount,
    7,
  );
  const placement =
    frame < 96 || frame >= 174 ? moving : frame < 143 ? pickup : setDown;
  const inWing = frame >= 103 && frame < 148;
  const kit: DuckAttachment[] = [
    {
      id: 'table',
      layer: 'behind',
      placement: { stage: propPlacement([0, 0]) },
      children: <Workbench />,
    },
    ...duckCostume(view, costumePieces.labCoat),
  ];
  if (frame < 206) {
    kit.push({
      id: 'meter',
      layer: inWing ? 'under-wing-left' : 'front',
      placement: { stage: placement },
      children: (
        <g opacity={motion.opacity}>
          <Meter confirmed={frame >= 112} />
        </g>
      ),
    });
  }
  const stageScale = portrait ? 1.15 : 1.24;
  const origin = portrait ? [37, 552] : [434, 246];
  const arrow = sampleProgress(frame, { startFrame: 47, endFrame: 57 });
  const motionCue =
    sampleProgress(frame, { startFrame: 8, endFrame: 17 }) *
    (1 - sampleProgress(frame, { startFrame: 28, endFrame: 38 }));
  const phase =
    frame < 38
      ? 'Entrada do medidor'
      : frame < 96
        ? 'Olhar e apontar'
        : frame < 105
          ? 'Retirada da mesa'
          : frame < 143
            ? 'Medidor apoiado na asa'
            : frame < 174
              ? 'De volta à mesa'
              : 'Saída do medidor';

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: origin[0],
          top: origin[1],
          width: 870,
          height: 620,
          transform: `scale(${stageScale})`,
          transformOrigin: '0 0',
        }}
      >
        <DuckRig
          view={view}
          pose={pose}
          attachments={kit}
          style={{ position: 'absolute', inset: 0, width: 450, height: 620 }}
        />
        {frame >= 47 && frame < 66 && (
          <FocusOverlay
            thickness={4}
            color={palette.ink}
            mark={{
              kind: 'arrow',
              from: { x: surface[0] + 59, y: surface[1] - 158 },
              to: { x: surface[0] + 29, y: surface[1] - 110 },
              progress: arrow,
            }}
          />
        )}
        <svg
          aria-hidden="true"
          width={870}
          height={620}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            overflow: 'visible',
          }}
        >
          <MotionLines
            at={{ x: placement[4] + 63, y: placement[5] - 56 }}
            direction={180}
            progress={motionCue}
          />
        </svg>
      </div>
      <div
        style={{
          position: 'absolute',
          left: portrait ? 88 : 88,
          bottom: portrait ? 165 : 85,
          padding: '13px 22px',
          borderRadius: 12,
          background: palette.primary,
          fontSize: portrait ? 36 : 33,
          fontWeight: 700,
        }}
      >
        {phase}
      </div>
    </>
  );
}

export function ObjectInteractionDemo() {
  useBrandFonts();
  const { width, height } = useVideoConfig();
  const portrait = height > width;
  return (
    <SceneFrame style={{ fontFamily: 'Inter, sans-serif', color: palette.ink }}>
      <AbsoluteFill style={{ padding: portrait ? '124px 80px' : '72px 84px' }}>
        <h1
          style={{
            margin: 0,
            fontFamily: 'Bangers',
            fontWeight: 400,
            fontSize: portrait ? 100 : 88,
          }}
        >
          Da mesa à asa
        </h1>
        <p style={{ margin: '12px 0 0', fontSize: portrait ? 38 : 32 }}>
          O pato acompanha, aponta e devolve o medidor.
        </p>
      </AbsoluteFill>
      <WorkbenchPerformance />
    </SceneFrame>
  );
}
