import type { CharacterView } from '../types.ts';
import {
  clamp,
  mapDuckChannels,
  readDuckChannel as channelValue,
  type DuckControls,
  type DuckPose,
} from './controls.ts';

export const duckExpressions = {
  neutro: {
    label: 'Neutro',
    controls: { bill: { opening: 0 } },
  },
  debochado: {
    label: 'Debochado',
    controls: {},
  },
  feliz: {
    label: 'Feliz',
    controls: {
      eyeRight: { opening: 0, lidCurve: -0.95 },
      eyeLeft: { opening: 0, lidCurve: -0.95 },
      browRight: { y: -11, opacity: 1 },
      browLeft: { y: -8, rotation: 13 },
      bill: { opening: 0.83, curl: -0.35, jawCurve: -0.5 },
      accents: { rays: 0.64 },
    },
  },
  'rindo-exagerado': {
    label: 'Rindo Exagerado',
    controls: {
      eyeRight: { opening: 0, lidCurve: -0.45, lidTilt: -13 },
      eyeLeft: { opening: 0, lidCurve: 0.32, lidTilt: -15 },
      browRight: { y: -7, arch: 0.36, rotation: 12, opacity: 1 },
      browLeft: { y: -8, rotation: -5 },
      head: { rotation: -8 },
      bill: { opening: 1, curl: -0.85, jawCurve: 0.42, tongue: 0.85 },
      accents: { rays: 1 },
    },
  },
  irritado: {
    label: 'Irritado',
    controls: {
      eyeRight: { opening: 0.39, lidTilt: 13 },
      eyeLeft: { opening: 0.43, lidTilt: 1 },
      browRight: { y: 2, rotation: 13, opacity: 1 },
      browLeft: { y: 6, rotation: 9 },
      bill: { opening: 0.05 },
      accents: { rays: 0.35 },
    },
  },
  furioso: {
    label: 'Furioso',
    controls: {
      eyeRight: { opening: 0.78, lidTilt: 20 },
      eyeLeft: { opening: 0.86, lidTilt: -12 },
      browRight: { rotation: 30, y: 7, opacity: 1 },
      browLeft: { rotation: -9, y: 9 },
      gaze: { x: -0.12, y: 0.02 },
      bill: { opening: 1, curl: -0.15, jawCurve: 0.95 },
      accents: { rays: 0.84 },
    },
  },
  confuso: {
    label: 'Confuso',
    controls: {
      eyeRight: { opening: 0.96 },
      eyeLeft: { opening: 0.89, y: -2 },
      pupilRight: { scale: 0.68 },
      pupilLeft: { scale: 0.68 },
      gaze: { x: -0.21, y: -0.53 },
      browRight: { rotation: -4, y: -24, opacity: 1 },
      browLeft: { y: -7 },
      head: { rotation: 6 },
      bill: { opening: 0.02 },
      accents: { question: 1 },
    },
  },
  surpreso: {
    label: 'Surpreso',
    controls: {
      eyeRight: { opening: 1 },
      eyeLeft: { opening: 1 },
      pupilRight: { scale: 0.61 },
      pupilLeft: { scale: 0.61 },
      gaze: { x: -0.22, y: 0.43 },
      browRight: {
        y: -24,
        x: -10,
        rotation: -12,
        arch: 0.95,
        scale: 0.55,
        opacity: 1,
      },
      browLeft: { y: -17, x: 8, rotation: 45, arch: 0.78, scale: 0.6 },
      bill: { opening: 0.86, curl: -0.26, jawCurve: 0.12 },
      accents: { rays: 0.88 },
    },
  },
  desconfiado: {
    label: 'Desconfiado',
    controls: {
      eyeRight: { opening: 0.35, lidTilt: -5 },
      eyeLeft: { opening: 0.4 },
      browRight: { rotation: -7, opacity: 1 },
      browLeft: { y: -1 },
      gaze: { x: 0.38 },
      bill: { opening: 0.06 },
      head: { rotation: -3 },
    },
  },
  entediado: {
    label: 'Entediado',
    controls: {
      eyeRight: { opening: 0.32, lidTilt: 5 },
      eyeLeft: { opening: 0.31, lidTilt: 5 },
      browRight: { opacity: 0 },
      browLeft: { opacity: 0 },
      gaze: { x: -0.1, y: 0.25 },
      bill: { opening: 0.025 },
    },
  },
  triste: {
    label: 'Triste',
    controls: {
      eyeRight: { opening: 0.48, lidCurve: 0.38, lidTilt: -5 },
      eyeLeft: { opening: 0.47, lidCurve: 0.23, lidTilt: 19 },
      browRight: { y: 20, rotation: -15, arch: -0.7, opacity: 1 },
      browLeft: { y: 23, rotation: 63, arch: -0.8 },
      gaze: { x: -0.39, y: 0.91 },
      bill: { opening: 0.04, curl: 0.95 },
      head: { rotation: 3, y: 3 },
    },
  },
  desesperado: {
    label: 'Desesperado',
    controls: {
      eyeRight: { opening: 1 },
      eyeLeft: { opening: 1, y: -3 },
      pupilRight: { scale: 0.56 },
      pupilLeft: { scale: 0.55 },
      gaze: { x: -0.19, y: 0.54 },
      browRight: { y: -21, rotation: -15, arch: -0.65, opacity: 1 },
      browLeft: { y: -1, rotation: -6 },
      bill: { opening: 1, curl: -0.72, jawCurve: 1, tongue: 1 },
      accents: { sweat: 1, rays: 0.7 },
    },
  },
  convencido: {
    label: 'Convencido',
    controls: {
      eyeRight: { opening: 0, lidCurve: 0.79 },
      eyeLeft: { opening: 0, lidCurve: 0.75 },
      browRight: { rotation: -10, y: -4, opacity: 1 },
      bill: { opening: 0.48, curl: -0.36, jawCurve: 0.1 },
      head: { rotation: -7 },
      accents: { rays: 0.45 },
    },
  },
  pensativo: {
    label: 'Pensativo',
    controls: {
      eyeRight: { opening: 0.49, lidTilt: -10 },
      eyeLeft: { opening: 0.91 },
      pupilRight: { y: 14 },
      browRight: { rotation: -10, y: -4, opacity: 1 },
      gaze: { x: -0.16, y: -0.91 },
      bill: { opening: 0.04 },
      accents: { thinkingWing: 1 },
    },
  },
  envergonhado: {
    label: 'Envergonhado',
    controls: {
      eyeRight: { opening: 0.7, lidTilt: -9 },
      eyeLeft: { opening: 0.65, lidTilt: 10 },
      browRight: { rotation: -19, arch: -0.38, y: 12, opacity: 1 },
      browLeft: { rotation: 55, arch: -0.7, y: 14 },
      gaze: { x: 0.45, y: 0.94 },
      bill: { opening: 0.025 },
      head: { rotation: 4 },
      accents: { blush: 1, rays: 0.3 },
    },
  },
  indignado: {
    label: 'Indignado',
    controls: {
      eyeRight: { opening: 0.81, lidTilt: 20 },
      eyeLeft: { opening: 1, y: -2 },
      pupilLeft: { scale: 0.69 },
      gaze: { x: 0.05, y: -0.35 },
      browRight: { rotation: 32, y: 6, opacity: 1 },
      browLeft: { rotation: -8, y: 4 },
      bill: { opening: 0.92, jawCurve: 1, curl: 0.05 },
      accents: { rays: 0.94 },
    },
  },
} as const satisfies Record<string, { label: string; controls: DuckControls }>;

export type DuckExpression = keyof typeof duckExpressions;

export function resolveDuckPose(
  view: CharacterView,
  expression: DuckExpression = 'debochado',
  overrides?: DuckControls,
): DuckPose {
  const preset = duckExpressions[expression].controls;
  return mapDuckChannels((group, channel, [initial, min, max]) => {
    const startsHidden =
      view === 'side' && group === 'browRight' && channel === 'opacity';
    return clamp(
      channelValue(overrides, group, channel) ??
        channelValue(preset, group, channel) ??
        (startsHidden ? 0 : initial),
      min,
      max,
    );
  });
}

export type DuckKeyframe = {
  frame: number;
  expression?: DuckExpression;
  controls?: DuckControls;
  transition?: 'smooth' | 'cut';
};

export function sampleDuckPose(
  view: CharacterView,
  keys: readonly DuckKeyframe[],
  frame: number,
): DuckPose {
  if (!Number.isFinite(frame))
    throw new RangeError('O frame do pato deve ser finito.');
  let previousFrame = -1;
  for (const key of keys) {
    if (!Number.isInteger(key.frame) || key.frame <= previousFrame) {
      throw new RangeError(
        'Os frames do pato devem ser inteiros, não negativos e crescentes.',
      );
    }
    previousFrame = key.frame;
  }

  const nextIndex = keys.findIndex((key) => key.frame > frame);
  const next = keys[nextIndex];
  const current =
    nextIndex === -1 ? keys.at(-1) : keys[Math.max(0, nextIndex - 1)];
  const from = resolveDuckPose(view, current?.expression, current?.controls);
  if (!next || !current || next === current || next.transition === 'cut')
    return from;

  const to = resolveDuckPose(view, next.expression, next.controls);
  const time = (frame - current.frame) / (next.frame - current.frame);
  const progress = time * time * (3 - 2 * time);
  return mapDuckChannels((group, channel, [initial]) => {
    const start = channelValue(from, group, channel) ?? initial;
    const end = channelValue(to, group, channel) ?? initial;
    return start + (end - start) * progress;
  });
}

export function blinkAtFrame(
  frame: number,
  peak: number,
  closing = 3,
  opening = 5,
) {
  if (
    ![frame, peak, closing, opening].every(Number.isFinite) ||
    closing <= 0 ||
    opening <= 0
  ) {
    throw new RangeError(
      'A piscada exige frames finitos e durações positivas.',
    );
  }
  const duration = frame < peak ? closing : opening;
  const time = clamp(1 - Math.abs(frame - peak) / duration);
  return time * time * (3 - 2 * time);
}
