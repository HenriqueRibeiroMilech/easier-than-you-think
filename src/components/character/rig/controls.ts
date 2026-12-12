type ControlRange = readonly [initial: number, min: number, max: number];

const transform = (
  distance: number,
  angle: number,
  minScale: number,
  maxScale: number,
) =>
  ({
    x: [0, -distance, distance],
    y: [0, -distance, distance],
    rotation: [0, -angle, angle],
    scale: [1, minScale, maxScale],
  }) satisfies Record<string, ControlRange>;

export const restEyeOpening = 0.52;
export const restBillOpening = 0.32;

const eye = {
  ...transform(12, 20, 0.78, 1.15),
  opening: [restEyeOpening, 0, 1],
  blink: [0, 0, 1],
  lidCurve: [0, -1, 1],
  lidTilt: [0, -20, 20],
} satisfies Record<string, ControlRange>;

const brow = {
  ...transform(24, 68, 0.5, 1.17),
  arch: [0, -1, 1],
  opacity: [1, 0, 1],
} satisfies Record<string, ControlRange>;

const wing = {
  ...transform(5, 28, 0.9, 1.1),
  point: [0, 0, 1],
  cross: [0, 0, 1],
  hip: [0, 0, 1],
  tuck: [0, 0, 1],
  pointDirection: [0, -1, 1],
} satisfies Record<string, ControlRange>;

const leg = {
  x: [0, -132, 132],
  y: [0, -125, 42],
  bend: [0, -1, 1],
} satisfies Record<string, ControlRange>;

export const duckControlRanges = {
  root: transform(620, 180, 0.15, 3),
  body: transform(28, 14, 0.85, 1.15),
  neck: transform(8, 8, 0.92, 1.08),
  head: transform(12, 15, 0.92, 1.08),
  crest: transform(10, 22, 0.78, 1.18),
  eyeRight: eye,
  eyeLeft: eye,
  pupilRight: transform(14, 20, 0.35, 1.15),
  pupilLeft: transform(14, 20, 0.35, 1.15),
  browRight: brow,
  browLeft: brow,
  gaze: { x: [0, -1, 1], y: [0, -1, 1] },
  billUpper: transform(5, 12, 0.92, 1.08),
  billLower: transform(6, 18, 0.82, 1.18),
  bill: {
    opening: [restBillOpening, 0, 1],
    curl: [0, -1, 1],
    jawCurve: [0, -1, 1],
    tongue: [0, 0, 1],
  },
  wingRight: wing,
  wingLeft: wing,
  footRight: transform(5, 22, 0.9, 1.12),
  footLeft: transform(5, 22, 0.9, 1.12),
  legRight: leg,
  legLeft: { ...leg, profileVisibility: [0, 0, 1] },
  accents: {
    blush: [0, 0, 1],
    sweat: [0, 0, 1],
    question: [0, 0, 1],
    rays: [0, 0, 1],
    thinkingWing: [0, 0, 1],
  },
} as const satisfies Record<string, Record<string, ControlRange>>;

type ControlRanges = typeof duckControlRanges;
type ControlGroup = keyof ControlRanges;
const controlEntries = Object.entries(duckControlRanges).map(
  ([group, ranges]) => [group as ControlGroup, Object.entries(ranges)] as const,
);

export type DuckPose = {
  [Group in ControlGroup]: { [Channel in keyof ControlRanges[Group]]: number };
};

export type DuckControls = {
  [Group in ControlGroup]?: Partial<DuckPose[Group]>;
};

export type PoseTransform = Pick<
  DuckPose['root'],
  'x' | 'y' | 'rotation' | 'scale'
>;

export const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

export function readDuckChannel(
  controls: DuckControls | undefined,
  group: ControlGroup,
  channel: string,
) {
  const channels: Readonly<Record<string, number | undefined>> | undefined =
    controls?.[group];
  const value = channels?.[channel];
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
}

export function mapDuckChannels(
  read: (group: ControlGroup, channel: string, range: ControlRange) => number,
  reuse?: { pose: DuckPose; affects: (group: ControlGroup) => boolean },
): DuckPose {
  return Object.fromEntries(
    controlEntries.map(([group, ranges]) => [
      group,
      reuse && !reuse.affects(group)
        ? reuse.pose[group]
        : Object.fromEntries(
            ranges.map(([channel, range]) => [
              channel,
              read(group, channel, range),
            ]),
          ),
    ]),
  ) as DuckPose;
}
