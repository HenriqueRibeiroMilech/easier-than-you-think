import { clamp } from '../../components/character/rig/controls.ts';
import { smoothstep } from '../../components/character/rig/geometry.ts';
import { wingForm } from './gestures.ts';
import { motionClip, track, type MotionOptions } from './motion.ts';

type TravelOptions = MotionOptions & { distance?: number; cycles?: number };

function gait(options: TravelOptions, kind: 'walk' | 'run' | 'enter' | 'exit') {
  const running = kind === 'run';
  const crossing = kind === 'enter' || kind === 'exit';
  const {
    distance = crossing ? 610 : running ? 360 : 250,
    cycles = crossing ? 4 : running ? 3 : 2,
  } = options;
  if (
    !Number.isFinite(distance) ||
    distance < 0 ||
    !Number.isInteger(cycles) ||
    cycles < 1
  ) {
    throw new RangeError(
      'Use distância finita não negativa e ciclos inteiros positivos.',
    );
  }
  const duration = crossing ? 52 : running ? 60 : 76;
  return motionClip(
    options,
    duration,
    ({ time, strength, direction }) => {
      const stance = running ? 0.41 : 0.62;
      const travel = Math.min(
        620,
        distance * strength,
        (240 * cycles) / stance,
      );
      const step = travel / cycles;
      const cycle = time * cycles;
      const settle = smoothstep(time / 0.115) * smoothstep((1 - time) / 0.115);
      const pulse = cycle % 0.5;
      const fly =
        running && pulse > stance
          ? Math.sin(Math.PI * ((pulse - stance) / (0.5 - stance))) * 20
          : 0;
      const bodyY =
        -settle *
        strength *
        (running ? fly : Math.sin(2 * Math.PI * cycle) ** 2 * 5);
      const ankle = (offset: number) => {
        const phase = (cycle + offset) % 1;
        const swing = clamp((phase - stance) / (1 - stance));
        const stride =
          phase <= stance
            ? stance / 2 - phase
            : (smoothstep(swing) - 0.5) * stance;
        const arc = Math.sin(swing * Math.PI) ** 1.3;
        const reach = running
          ? -Math.sin(swing * 2 * Math.PI) * 23 * strength
          : 0;
        return {
          leg: {
            x: (stride * step + reach) * settle * direction,
            y: -arc * (running ? 64 : 32) * settle * strength - bodyY,
            bend:
              -direction * arc * (running ? 0.72 : 0.36) * settle * strength,
          },
          foot: {
            rotation:
              Math.sin(swing * 2 * Math.PI) *
              (running ? 22 : 14) *
              settle *
              strength *
              direction,
          },
        };
      };
      const right = ankle(0);
      const left = ankle(0.5);
      const swing =
        Math.cos(cycle * 2 * Math.PI) * settle * strength * direction;
      const lean = (running ? 9 : 4) * settle * strength * direction;
      return {
        add: {
          root: {
            x: travel * (time - (kind === 'enter' ? 1 : 0)) * direction,
            y: bodyY,
          },
          legRight: right.leg,
          legLeft: { ...left.leg, profileVisibility: settle },
          footRight: right.foot,
          footLeft: left.foot,
          wingRight: { rotation: -swing * (running ? 24 : 14) },
          wingLeft: { rotation: -swing * (running ? 24 : 14) },
          neck: { rotation: lean * 0.55 },
          head: { rotation: lean * 0.45 },
        },
        set:
          settle > 0
            ? {
                wingRight: wingForm(
                  'tuck',
                  (running ? 0.84 : 0.68) * settle * strength,
                ),
                wingLeft: wingForm(
                  'tuck',
                  (running ? 0.84 : 0.68) * settle * strength,
                ),
              }
            : undefined,
      };
    },
    'hold',
  );
}

export const walk = (options: TravelOptions = {}) => gait(options, 'walk');
export const run = (options: TravelOptions = {}) => gait(options, 'run');
export function enterScene(options: TravelOptions = {}) {
  const entry = gait(options, 'enter');
  const start = options.start ?? 0;
  return (context: Parameters<typeof entry>[0]) =>
    entry({ ...context, frame: Math.max(context.frame, start) });
}
export const exitScene = (options: TravelOptions = {}) => gait(options, 'exit');

export function jump(
  options: MotionOptions & { height?: number; distance?: number } = {},
) {
  const { height = 125, distance = 30 } = options;
  if (
    ![height, distance].every(Number.isFinite) ||
    height < 0 ||
    distance < 0
  ) {
    throw new RangeError(
      'Altura e distância do salto devem ser finitas e não negativas.',
    );
  }
  return motionClip(
    options,
    55,
    ({ time, strength, direction }) => {
      const flight = clamp((time - 0.24) / 0.48);
      const air = 4 * flight * (1 - flight);
      const compress =
        track(time, [
          [0, 0],
          [0.17, 18],
          [0.24, 0],
          [0.72, 0],
          [0.82, 21],
          [1, 0],
        ]) * strength;
      const y = compress - air * Math.min(320, height * strength);
      return {
        add: {
          root: {
            x: Math.min(620, distance * strength) * flight * direction,
            y,
          },
          legRight: {
            x: air * -23 * strength,
            y: -compress - air * 29 * strength,
            bend: -0.55 * air,
          },
          legLeft: {
            x: air * 29 * strength,
            y: -compress - air * 23 * strength,
            bend: 0.56 * air,
            profileVisibility: air,
          },
          wingRight: { rotation: 26 * air * strength },
          wingLeft: { rotation: -26 * air * strength },
          head: { rotation: -9 * air * direction * strength },
          crest: { rotation: 13 * air * direction * strength },
        },
      };
    },
    'hold',
  );
}

export function sit(options: MotionOptions = {}) {
  return motionClip(
    options,
    55,
    ({ time, strength, direction, view }) => {
      const settle = track(time, [
        [0, 0],
        [0.18, 0.08],
        [0.56, 1.045],
        [0.7, 1],
        [1, 1],
      ]);
      const weight =
        options.after === 'release'
          ? settle * (1 - smoothstep((time - 0.68) / 0.32))
          : settle;
      const down = 79 * clamp(weight * strength, 0, 1.06);
      const bend = clamp(weight * strength);
      return {
        add: {
          root: { y: down },
          legRight: {
            x: (view === 'side' ? 43 : -17) * bend * direction,
            y: -down - 1 * bend,
            bend: -direction * bend * 0.71,
          },
          legLeft: {
            x: 66 * bend * direction,
            y: -down - 2 * bend,
            bend: -direction * bend * 0.56,
            profileVisibility: bend,
          },
          head: { rotation: -6 * bend * direction },
        },
        set:
          bend > 0
            ? {
                wingRight: wingForm('tuck', 0.74 * bend),
                wingLeft: wingForm('tuck', 0.68 * bend),
              }
            : undefined,
      };
    },
    'hold',
  );
}
