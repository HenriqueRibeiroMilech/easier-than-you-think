import {
  clamp,
  mapDuckChannels,
  readDuckChannel,
  type DuckControls,
  type DuckPose,
} from '../../components/character/rig/controls.ts';
import {
  resolveDuckPose,
  type DuckExpression,
} from '../../components/character/rig/expressions.ts';
import { smoothstep } from '../../components/character/rig/geometry.ts';
import type { CharacterView } from '../../components/character/types.ts';

export type MotionCurve =
  'linear' | 'smooth' | 'ease-out' | ((progress: number) => number);
export type MotionOptions = {
  start?: number;
  duration?: number;
  intensity?: number;
  amplitude?: number;
  direction?: -1 | 1;
  curve?: MotionCurve;
  after?: 'release' | 'hold';
};

type MotionContext = { frame: number; view: CharacterView; pose: DuckPose };
export type MotionContribution = {
  add?: DuckControls;
  set?: DuckControls;
  weight?: number;
  face?: { expression: DuckExpression; weight: number };
};
export type DuckMotion = (
  context: MotionContext,
) => MotionContribution | undefined;

type MotionClock = MotionContext & {
  elapsed: number;
  duration: number;
  progress: number;
  time: number;
  strength: number;
  intensity: number;
  direction: -1 | 1;
  ease: (progress: number) => number;
};

const faceGroups: ReadonlySet<keyof DuckPose> = new Set([
  'eyeRight',
  'eyeLeft',
  'pupilRight',
  'pupilLeft',
  'browRight',
  'browLeft',
  'bill',
  'billUpper',
  'billLower',
  'accents',
]);

export function composeDuckMotion(
  view: CharacterView,
  frame: number,
  layers: readonly DuckMotion[],
  base: { expression?: DuckExpression; controls?: DuckControls } = {},
): DuckPose {
  if (!Number.isFinite(frame))
    throw new RangeError('O frame da atuação deve ser finito.');
  let pose = resolveDuckPose(view, base.expression, base.controls);
  for (const motion of layers) {
    const contribution = motion({ frame, view, pose });
    if (!contribution) continue;
    const { add, set, face, weight = 1 } = contribution;
    const mix = Number.isFinite(weight) ? clamp(weight) : 0;
    const faceMix =
      face && Number.isFinite(face.weight) ? clamp(face.weight) : 0;
    const resolvedFace =
      face && faceMix > 0 ? resolveDuckPose(view, face.expression) : undefined;
    if (mix === 0 && faceMix === 0) continue;
    const previous = pose;
    pose = mapDuckChannels(
      (group, channel, [initial, min, max]) => {
        const start = readDuckChannel(previous, group, channel) ?? initial;
        // Blink is an overlay. A facial pose can change openness while the eyelid is closed.
        const facial =
          faceGroups.has(group) &&
          channel !== 'blink' &&
          channel !== 'thinkingWing'
            ? readDuckChannel(resolvedFace, group, channel)
            : undefined;
        const acted =
          facial === undefined ? start : start + (facial - start) * faceMix;
        const target = readDuckChannel(set, group, channel);
        const offset = readDuckChannel(add, group, channel) ?? 0;
        const value =
          target === undefined ? acted : acted + (target - acted) * mix;
        return clamp(value + offset * mix, min, max);
      },
      {
        pose: previous,
        affects: (group) =>
          (faceMix > 0 && faceGroups.has(group)) ||
          (mix > 0 &&
            (add?.[group] !== undefined || set?.[group] !== undefined)),
      },
    );
  }
  return pose;
}

export function curveProgress(progress: number, curve: MotionCurve) {
  const time = clamp(progress);
  if (time === 0 || time === 1) return time;
  const value =
    typeof curve === 'function'
      ? curve(time)
      : curve === 'smooth'
        ? smoothstep(time)
        : curve === 'ease-out'
          ? 1 - (1 - time) ** 3
          : time;
  return Number.isFinite(value) ? clamp(value) : time;
}

export function motionClip(
  options: MotionOptions,
  defaultDuration: number,
  draw: (clock: MotionClock) => MotionContribution | undefined,
  defaultAfter: 'release' | 'hold' = 'release',
): DuckMotion {
  const {
    start = 0,
    duration = defaultDuration,
    intensity = 1,
    amplitude = 1,
    direction = 1,
    curve = 'linear',
    after = defaultAfter,
  } = options;
  if (
    !Number.isInteger(start) ||
    start < 0 ||
    !Number.isInteger(duration) ||
    duration < 1
  ) {
    throw new RangeError(
      'A atuação exige início não negativo e duração positiva em frames inteiros.',
    );
  }
  if (
    ![intensity, amplitude].every(Number.isFinite) ||
    intensity < 0 ||
    intensity > 1 ||
    amplitude < 0 ||
    amplitude > 2
  ) {
    throw new RangeError(
      'Use intensidade entre 0 e 1 e amplitude entre 0 e 2.',
    );
  }
  const ease = (progress: number) => curveProgress(progress, curve);
  return (context) => {
    const elapsed = context.frame - start;
    if (
      elapsed < 0 ||
      (elapsed >= duration && after === 'release') ||
      intensity === 0
    )
      return undefined;
    const local = Math.min(elapsed, duration);
    const progress = local / duration;
    return draw({
      ...context,
      duration,
      progress,
      elapsed: local,
      time: ease(progress),
      intensity,
      strength: intensity * amplitude,
      direction,
      ease,
    });
  };
}

export function track(
  time: number,
  keys: readonly (readonly [number, number])[],
) {
  const last = keys.at(-1)!;
  const nextIndex = keys.findIndex(([frame]) => frame > time);
  if (nextIndex === -1) return last[1];
  if (nextIndex === 0) return keys[0][1];
  const [from, initial] = keys[nextIndex - 1];
  const [to, target] = keys[nextIndex];
  return initial + (target - initial) * smoothstep((time - from) / (to - from));
}

export const gesture = (time: number) =>
  track(time, [
    [0, 0],
    [0.14, -0.1],
    [0.36, 1],
    [0.66, 1],
    [1, 0],
  ]);
export const arrive = (time: number) =>
  track(time, [
    [0, 0],
    [0.48, 0.87],
    [0.72, 1],
    [1, 1],
  ]);
