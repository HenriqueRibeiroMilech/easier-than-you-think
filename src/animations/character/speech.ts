import { z } from 'zod';
import {
  duckMouthShapes,
  holdDuckMouth,
  restingMouth,
  type DuckMouthPose,
} from '../../components/character/mouth-shapes.ts';
import { smoothstep } from '../../components/character/rig/geometry.ts';
import { languageSchema } from '../../schemas/storyboard.ts';

const frame = z.int().nonnegative();
const frameRange = { startFrame: frame, endFrame: frame };
const fpsSchema = z.number().positive();
const transitionSchema = z.strictObject({
  inFrames: frame.optional(),
  outFrames: frame.optional(),
  curve: z.enum(['smooth', 'linear']).optional(),
});

const visemeFields = {
  kind: z.literal('viseme'),
  shape: z.enum(duckMouthShapes),
  intensity: z.number().min(0).max(1).optional(),
  transition: transitionSchema.optional(),
};
const pauseFields = { kind: z.literal('pause') };

const speechEventSchema = z.discriminatedUnion('kind', [
  z.strictObject({ ...frameRange, ...visemeFields }),
  z.strictObject({ ...frameRange, ...pauseFields }),
]);

const speechSegmentSchema = z.discriminatedUnion('mode', [
  z.strictObject({
    ...frameRange,
    mode: z.literal('dialogue'),
    events: z.array(speechEventSchema),
  }),
  z.strictObject({ ...frameRange, mode: z.enum(['narration', 'silent']) }),
]);

export const duckSpeechTrackSchema = z.strictObject({
  language: languageSchema,
  fps: fpsSchema,
  segments: z.array(speechSegmentSchema),
});

export type DuckSpeechEvent = z.infer<typeof speechEventSchema>;
export type DuckSpeechTrack = z.infer<typeof duckSpeechTrackSchema>;

type FrameRange = z.infer<z.ZodObject<typeof frameRange>>;
type SpeechSample = {
  mode: 'dialogue' | 'narration' | 'silent';
  event?: Readonly<DuckSpeechEvent>;
  mouth: DuckMouthPose;
};

function validateRanges(
  ranges: readonly FrameRange[],
  label: string,
  bounds: FrameRange = { startFrame: 0, endFrame: Number.MAX_SAFE_INTEGER },
) {
  let earliest = bounds.startFrame;
  for (const [index, { startFrame, endFrame }] of ranges.entries()) {
    if (
      startFrame < earliest ||
      endFrame > bounds.endFrame ||
      endFrame <= startFrame
    ) {
      throw new RangeError(
        `${label}[${index}] deve ter duração positiva, estar em ordem e caber no intervalo sem sobreposição.`,
      );
    }
    earliest = endFrame;
  }
}

function eventAt(ranges: readonly FrameRange[], current: number) {
  let low = 0;
  let high = ranges.length - 1;
  while (low <= high) {
    const middle = (low + high) >>> 1;
    const { startFrame, endFrame } = ranges[middle];
    if (current < startFrame) high = middle - 1;
    else if (current >= endFrame) low = middle + 1;
    else return middle;
  }
  return -1;
}

const isNeighbor = (left?: DuckSpeechEvent, right?: DuckSpeechEvent) =>
  left?.kind === 'viseme' &&
  right?.kind === 'viseme' &&
  left.endFrame === right.startFrame;

const restingPose = holdDuckMouth(restingMouth);

function eventSampler(events: readonly DuckSpeechEvent[]) {
  const timings = events.map((event, index) => {
    if (event.kind === 'pause') return undefined;
    const duration = event.endFrame - event.startFrame;
    const contiguous = isNeighbor(event, events[index + 1]);
    const { inFrames, outFrames, curve = 'smooth' } = event.transition ?? {};
    const incoming =
      inFrames ?? Math.min(2, Math.max(0, duration - (outFrames ?? 0) - 1));
    const outgoing =
      outFrames ?? Math.min(2, Math.max(0, duration - incoming - 1));
    if (incoming + outgoing >= duration) {
      throw new RangeError(
        `events[${index}].transition precisa reservar um frame para a forma de boca.`,
      );
    }
    return {
      target: { shape: event.shape, intensity: event.intensity ?? 1 },
      incoming,
      outgoing: contiguous ? 0 : outgoing,
      ease: curve === 'smooth' ? smoothstep : (t: number) => t,
    };
  });

  return (current: number): SpeechSample => {
    const index = eventAt(events, current);
    const event = events[index];
    const timing = timings[index];
    if (!event || !timing) {
      return { mode: 'dialogue', event, mouth: restingPose };
    }

    const { target, incoming, outgoing, ease } = timing;
    const elapsed = current - event.startFrame;
    const remaining = event.endFrame - current;
    let mouth = holdDuckMouth(target);
    if (elapsed < incoming) {
      const previous = isNeighbor(events[index - 1], event)
        ? timings[index - 1]?.target
        : undefined;
      mouth = {
        from: previous ?? restingMouth,
        to: target,
        mix: ease(elapsed / incoming),
      };
    } else if (remaining <= outgoing) {
      mouth = {
        from: target,
        to: restingMouth,
        mix: ease(1 - remaining / outgoing),
      };
    }
    return { mode: 'dialogue', event, mouth };
  };
}

export function compileDuckSpeech(input: DuckSpeechTrack) {
  const { language, fps, segments } = duckSpeechTrackSchema.parse(input);
  validateRanges(segments, 'segments');
  const samplers = segments.map((segment, index) => {
    if (segment.mode !== 'dialogue') return undefined;
    validateRanges(segment.events, `segments[${index}].events`, segment);
    return eventSampler(segment.events);
  });
  return {
    language,
    fps,
    sample(current: number): SpeechSample {
      if (!Number.isSafeInteger(current))
        throw new RangeError('O frame da fala deve ser inteiro.');
      const index = eventAt(segments, current);
      return (
        samplers[index]?.(current) ?? {
          mode: segments[index]?.mode ?? 'silent',
          mouth: restingPose,
        }
      );
    },
  };
}

const timestampRange = {
  startMs: z.number().nonnegative(),
  endMs: z.number().nonnegative(),
};
const timestampEventSchema = z.discriminatedUnion('kind', [
  z.strictObject({ ...timestampRange, ...visemeFields }),
  z.strictObject({ ...timestampRange, ...pauseFields }),
]);
export type TimestampSpeechEvent = z.infer<typeof timestampEventSchema>;

export function speechEventsFromMilliseconds(
  input: readonly TimestampSpeechEvent[],
  fps: number,
): DuckSpeechEvent[] {
  const framesPerSecond = fpsSchema.parse(fps);
  let lastEnd = 0;
  const events = z
    .array(timestampEventSchema)
    .parse(input)
    .map(({ startMs, endMs, ...event }, index) => {
      if (startMs < lastEnd || endMs <= startMs) {
        throw new RangeError(
          `events[${index}] deve ter timestamps em ordem e sem sobreposição.`,
        );
      }
      lastEnd = endMs;
      return speechEventSchema.parse({
        ...event,
        startFrame: Math.round((startMs * framesPerSecond) / 1000),
        endFrame: Math.round((endMs * framesPerSecond) / 1000),
      });
    });
  validateRanges(events, 'Eventos convertidos de milissegundos');
  return events;
}
