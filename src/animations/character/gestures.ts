import { blinkAtFrame } from '../../components/character/rig/expressions.ts';
import {
  clamp,
  type DuckControls,
} from '../../components/character/rig/controls.ts';
import type { WingForm } from '../../components/character/rig/limbs.ts';
import type { CharacterSide, Point } from '../../components/character/types.ts';
import {
  arrive,
  gesture,
  motionClip,
  track,
  type MotionOptions,
} from './motion.ts';

type WingOptions = MotionOptions & { side?: CharacterSide };

export function wingForm(
  form: WingForm,
  amount: number,
  direction: number = 0,
) {
  return {
    point: 0,
    cross: 0,
    hip: 0,
    tuck: 0,
    [form]: clamp(amount),
    pointDirection: direction,
  };
}

export function naturalBlink(options: MotionOptions = {}) {
  return motionClip(options, 12, ({ time, duration, strength }) => {
    const blink =
      blinkAtFrame(
        time * duration,
        duration * 0.32,
        duration * 0.24,
        duration * 0.43,
      ) * strength;
    return { add: { eyeRight: { blink }, eyeLeft: { blink } } };
  });
}

export function breathe(options: MotionOptions & { cycles?: number } = {}) {
  const { cycles = 1 } = options;
  if (!Number.isInteger(cycles) || cycles < 1)
    throw new RangeError('A respiração exige um número inteiro de ciclos.');
  return motionClip(options, 100, ({ time, strength }) => {
    const breath =
      track((time * cycles) % 1, [
        [0, 0],
        [0.43, 1],
        [0.51, 1],
        [1, 0],
      ]) * strength;
    return {
      add: {
        root: { scale: 0.013 * breath },
        neck: { y: -1.8 * breath },
        crest: { rotation: -1.2 * breath },
      },
    };
  });
}

export function changeGaze(
  options: MotionOptions & { target?: Point; returnToRest?: boolean } = {},
) {
  return motionClip(
    options,
    28,
    ({ time, strength, direction }) => {
      const [x, y] = options.target ?? [direction * 0.78, 0];
      const weight = options.returnToRest
        ? track(time, [
            [0, 0],
            [0.19, 1],
            [0.7, 1],
            [1, 0],
          ])
        : track(time, [
            [0, 0],
            [0.23, 1],
            [1, 1],
          ]);
      return { set: { gaze: { x, y } }, weight: strength * weight };
    },
    options.returnToRest ? 'release' : 'hold',
  );
}

export function tiltHead(options: MotionOptions = {}) {
  return motionClip(options, 45, ({ time, strength, direction }) => {
    const tilt = gesture(time) * strength * direction;
    return {
      add: {
        head: { rotation: 12 * tilt, x: 4 * tilt },
        neck: { rotation: -2.5 * tilt },
        crest: { rotation: -5 * tilt },
      },
    };
  });
}

export function waveWing(options: WingOptions = {}) {
  return motionClip(options, 58, ({ time, strength, direction, view }) => {
    const right =
      view === 'side' ||
      (options.side ?? (direction < 0 ? 'right' : 'left')) === 'right';
    const rise =
      track(time, [
        [0, 0],
        [0.12, -0.16],
        [0.26, 1],
        [0.38, 0.59],
        [0.51, 1],
        [0.64, 0.58],
        [0.75, 0.91],
        [1, 0],
      ]) * strength;
    return {
      add: {
        [right ? 'wingRight' : 'wingLeft']: {
          rotation: (right ? 27 : -27) * rise,
          y: -3 * rise,
        },
      },
    };
  });
}

export function pointWing(options: WingOptions = {}) {
  return motionClip(options, 52, ({ time, strength, direction, view }) => {
    const right =
      view === 'side' ||
      (options.side ?? (direction < 0 ? 'right' : 'left')) === 'right';
    const reach = gesture(time) * strength;
    return {
      set:
        reach > 0
          ? {
              [right ? 'wingRight' : 'wingLeft']: wingForm(
                'point',
                reach,
                direction,
              ),
            }
          : undefined,
      add: {
        [right ? 'wingRight' : 'wingLeft']: {
          y: -2 * reach,
          rotation: direction * -4 * reach,
        },
      },
    };
  });
}

export function explainWithWings(options: MotionOptions = {}) {
  return motionClip(options, 90, ({ time, strength, direction }) => {
    const first = track(time, [
      [0, 0],
      [0.11, -0.11],
      [0.25, 1],
      [0.41, 0.53],
      [0.57, 0.08],
      [1, 0],
    ]);
    const second = track(time, [
      [0.33, 0],
      [0.47, 0.27],
      [0.61, 0.94],
      [0.74, 0.58],
      [1, 0],
    ]);
    const right = (direction < 0 ? first : second) * strength;
    const left = (direction < 0 ? second : first) * strength;
    return {
      add: {
        wingRight: { rotation: 27 * right, y: -3 * right },
        wingLeft: { rotation: -27 * left, y: -3 * left },
        head: { rotation: 4 * (left - right) },
      },
    };
  });
}

function foldWings(options: MotionOptions, form: 'cross' | 'hip') {
  return motionClip(options, 58, ({ time, strength }) => {
    const weight =
      (options.after === 'hold' ? arrive(time) : gesture(time)) * strength;
    if (weight <= 0) return undefined;
    const shapes: DuckControls = {
      wingRight: wingForm(form, weight),
      wingLeft: wingForm(form, weight),
    };
    return {
      set: shapes,
      add: { head: { rotation: (form === 'cross' ? 4 : -5) * weight } },
    };
  });
}

export const crossWings = (options: MotionOptions = {}) =>
  foldWings(options, 'cross');
export const wingsOnHips = (options: MotionOptions = {}) =>
  foldWings(options, 'hip');

export function shrug(options: MotionOptions = {}) {
  return motionClip(options, 47, ({ time, strength, direction }) => {
    const rise = gesture(time) * strength;
    return {
      add: {
        wingRight: { rotation: 23 * rise, y: -4.5 * rise },
        wingLeft: { rotation: -22 * rise, y: -4.5 * rise },
        neck: { y: 5 * rise },
        head: { rotation: 6 * rise * direction, y: 3 * rise },
        browRight: { y: -6 * rise },
      },
    };
  });
}
