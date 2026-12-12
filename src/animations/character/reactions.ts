import { clamp } from '../../components/character/rig/controls.ts';
import {
  blinkAtFrame,
  type DuckExpression,
} from '../../components/character/rig/expressions.ts';
import {
  arrive,
  gesture,
  motionClip,
  track,
  type DuckMotion,
  type MotionOptions,
} from './motion.ts';
import {
  gazeForObject,
  readObjectTarget,
  type ObjectTarget,
} from './object-target.ts';

const reactionEnvelope = (time: number) =>
  track(time, [
    [0, 0],
    [0.17, 1],
    [0.58, 0.9],
    [1, 0],
  ]);

function checkCue(frame: number, duration: number) {
  if (!Number.isInteger(frame) || frame < 0 || frame >= duration) {
    throw new RangeError(
      'A marca da reação deve estar dentro do movimento, em frames inteiros.',
    );
  }
}

export function judgmentLook(options: MotionOptions = {}) {
  return motionClip(options, 58, ({ time, direction, strength, intensity }) => {
    const eye = track(time, [
      [0, 0],
      [0.16, 1],
      [0.77, 1],
      [1, 0],
    ]);
    const head = track(time, [
      [0.12, 0],
      [0.38, 1],
      [0.73, 1],
      [1, 0],
    ]);
    return {
      face: { expression: 'desconfiado', weight: eye * intensity },
      set: { gaze: { x: direction * 0.75, y: 0.13 } },
      weight: eye * strength,
      add: { head: { rotation: -5 * head * direction } },
    };
  });
}

export function delayedReaction(
  options: MotionOptions & { delay?: number; expression?: DuckExpression } = {},
) {
  const duration = options.duration ?? 78;
  const delay = options.delay ?? Math.floor(duration * 0.45);
  checkCue(delay, duration);
  return motionClip(
    options,
    duration,
    ({ elapsed, duration, intensity, direction, strength, ease }) => {
      if (elapsed < delay) return undefined;
      const beat = reactionEnvelope(
        ease((elapsed - delay) / (duration - delay)),
      );
      return {
        face: {
          expression: options.expression ?? 'surpreso',
          weight: beat * intensity,
        },
        add: {
          head: { rotation: -7 * beat * strength * direction },
          neck: { y: -3 * beat * strength },
        },
      };
    },
  );
}

export function doubleReaction(
  options: MotionOptions & { first?: number; second?: number } = {},
) {
  const duration = options.duration ?? 95;
  const firstAt = options.first ?? Math.floor(duration * 0.11);
  const secondAt = options.second ?? Math.floor(duration * 0.55);
  checkCue(firstAt, duration);
  checkCue(secondAt, duration);
  if (secondAt <= firstAt)
    throw new RangeError('A segunda reação deve vir após a primeira.');
  return motionClip(
    options,
    duration,
    ({ elapsed, duration, intensity, strength, direction, ease }) => {
      if (elapsed < firstAt) return undefined;
      const secondary = elapsed >= secondAt;
      const start = secondary ? secondAt : firstAt;
      const end = secondary ? duration : firstAt + (secondAt - firstAt) * 0.71;
      const beat = reactionEnvelope(ease((elapsed - start) / (end - start)));
      if (beat === 0) return undefined;
      return {
        face: {
          expression: secondary ? 'surpreso' : 'confuso',
          weight: (secondary ? 1 : 0.52) * beat * intensity,
        },
        add: {
          head: {
            rotation: (secondary ? -13 : 4) * beat * direction * strength,
          },
          neck: { y: (secondary ? -6 : 1) * beat * strength },
        },
      };
    },
  );
}

export function exaggeratedSurprise(options: MotionOptions = {}) {
  return motionClip(options, 58, ({ time, strength, intensity, direction }) => {
    const recoil = track(time, [
      [0, 0],
      [0.15, -0.23],
      [0.28, 1],
      [0.49, 0.73],
      [0.72, 0.52],
      [1, 0],
    ]);
    const visible = Math.max(0, recoil);
    return {
      face: {
        expression: 'surpreso',
        weight: clamp(visible * intensity * 1.15),
      },
      add: {
        root: { x: -17 * recoil * strength * direction },
        head: {
          rotation: -14 * recoil * direction * strength,
          y: -11 * recoil * strength,
        },
        wingRight: { rotation: 24 * visible * strength },
        wingLeft: { rotation: -24 * visible * strength },
        bill: { opening: 0.14 * visible * strength },
      },
    };
  });
}

export function indignation(options: MotionOptions = {}) {
  return motionClip(options, 65, ({ time, intensity, strength, direction }) => {
    const beat = track(time, [
      [0, 0],
      [0.14, 0],
      [0.25, 1],
      [0.51, 0.91],
      [0.7, 0.72],
      [1, 0],
    ]);
    return {
      face: { expression: 'indignado', weight: beat * intensity },
      add: {
        head: {
          x: 11 * beat * direction * strength,
          rotation: 9 * beat * direction * strength,
        },
        wingRight: { rotation: 21 * beat * strength },
        wingLeft: { rotation: -14 * beat * strength },
      },
    };
  });
}

export function disappointment(options: MotionOptions = {}) {
  return motionClip(options, 77, ({ time, intensity, strength, direction }) => {
    const beat = track(time, [
      [0, 0],
      [0.12, -0.05],
      [0.51, 1],
      [0.81, 1],
      [1, 0],
    ]);
    return {
      face: { expression: 'triste', weight: Math.max(0, beat) * intensity },
      add: {
        head: {
          y: 10 * beat * strength,
          rotation: 8 * beat * strength * direction,
        },
        neck: { y: 5 * beat * strength },
        gaze: { y: 0.66 * beat * strength },
        wingRight: { rotation: -13 * beat * strength },
        wingLeft: { rotation: 13 * beat * strength },
      },
    };
  });
}

export function lookAtCamera(options: MotionOptions = {}) {
  return motionClip(
    options,
    40,
    ({ time, strength, view }) => {
      const centering = view === 'front' ? -0.08 : -0.53;
      return {
        set: {
          gaze: { x: centering, y: 0.17 },
          pupilRight: { x: -14 },
          pupilLeft: { x: view === 'front' ? 14 : -5 },
        },
        weight:
          (options.after === 'release' ? gesture(time) : arrive(time)) *
          strength,
      };
    },
    'hold',
  );
}

export function awkwardPause(options: MotionOptions = {}) {
  const holdLook = lookAtCamera({
    ...options,
    duration: options.duration ?? 88,
    after: 'release',
  });
  return motionClip(
    options,
    88,
    ({ time, duration, strength, frame, view, pose }) => {
      const blink = blinkAtFrame(
        time * duration,
        duration * 0.72,
        duration * 0.035,
        duration * 0.061,
      );
      const look = holdLook({ frame, view, pose });
      return {
        set: look?.set,
        weight: look?.weight,
        add: {
          eyeRight: { blink: blink * strength },
          eyeLeft: { blink: blink * strength },
        },
      };
    },
  );
}

export function reactToObject(
  options: MotionOptions & {
    target: ObjectTarget;
    visibleAt?: number;
    delay?: number;
    expression?: DuckExpression;
  },
): DuckMotion {
  const start = options.start ?? 0;
  const duration = options.duration ?? 78;
  const visible = (options.visibleAt ?? start) - start;
  const delay = options.delay ?? 9;
  checkCue(visible, duration);
  if (typeof options.target !== 'function')
    readObjectTarget(options.target, start);
  if (!Number.isInteger(delay) || delay < 0)
    throw new RangeError('O atraso do objeto deve ser inteiro e não negativo.');
  checkCue(visible + delay, duration);
  return motionClip(
    options,
    duration,
    ({ elapsed, duration, frame, pose, view, intensity, strength, ease }) => {
      if (elapsed < visible) return undefined;
      const target = readObjectTarget(options.target, frame);
      if (!target) return undefined;
      const gaze = gazeForObject(view, pose, target);
      const focus = track(ease((elapsed - visible) / (duration - visible)), [
        [0, 0],
        [0.15, 1],
        [0.83, 1],
        [1, 0],
      ]);
      const beat = reactionEnvelope(
        ease((elapsed - visible - delay) / (duration - visible - delay)),
      );
      return {
        face: {
          expression: options.expression ?? 'confuso',
          weight: beat * intensity,
        },
        set: { gaze },
        weight: focus * strength,
        add: { head: { rotation: 6 * beat * gaze.x } },
      };
    },
  );
}

export function anticipateReveal(
  options: MotionOptions & {
    revealAt?: number;
    expression?: DuckExpression;
  } = {},
) {
  const start = options.start ?? 0;
  const duration = options.duration ?? 100;
  const reveal =
    (options.revealAt ?? start + Math.floor(duration * 0.54)) - start;
  checkCue(reveal, duration);
  return motionClip(
    options,
    duration,
    ({ elapsed, duration, strength, intensity, direction, ease }) => {
      const before = elapsed < reveal;
      const anticipation = before
        ? track(ease(elapsed / reveal), [
            [0, 0],
            [0.31, 1],
            [1, 1],
          ])
        : 0;
      const reactionTime = ease((elapsed - reveal) / (duration - reveal));
      const payoff = before
        ? 0
        : track(reactionTime, [
            [0, 0.75],
            [0.14, 1],
            [0.63, 0.84],
            [1, 0],
          ]);
      const release = before
        ? anticipation
        : reveal > 0
          ? 1 - clamp(reactionTime / 0.17)
          : 0;
      return {
        face: {
          expression: options.expression ?? 'surpreso',
          weight: payoff * intensity,
        },
        add: {
          gaze: { x: 0.41 * (anticipation + payoff) * strength * direction },
          neck: { y: (3 * release - 5 * payoff) * strength },
          head: {
            rotation: (7 * release - 13 * payoff) * direction * strength,
          },
          wingRight: { rotation: 20 * payoff * strength },
          wingLeft: { rotation: -20 * payoff * strength },
        },
      };
    },
  );
}
