import { z } from 'zod';

export const sceneIdSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
export const languageSchema = z.enum(['pt-BR', 'en-US', 'es']);
const formatSchema = z.enum(['landscape', 'portrait']);
const frame = z.int().nonnegative();
const frameCount = z.int().positive();
const scale = z.number().positive();
const color = z.string().regex(/^#[0-9a-f]{6}$/i);
const copy = z.string().trim().min(1).normalize();

const mediaPath = z
  .string()
  .refine(
    (path) =>
      /^(?:brand\/|assets\/|episodes\/[a-z0-9-]+\/(?:assets\/|(?:pt-BR|en-US|es)\/audio\/))/.test(
        path,
      ) &&
      path
        .split('/')
        .every(
          (part) =>
            /^[\p{L}\p{N}][\p{L}\p{N} ._()[\]-]*$/u.test(part) &&
            !/[. ]$/.test(part) &&
            !/^(?:con|prn|aux|nul|(?:com|lpt)[1-9¹²³]) *(?:\.|$)/i.test(part),
        ),
    'Use um caminho de mídia relativo ao projeto, dentro de brand/, assets/ ou da pasta de mídia do episódio.',
  );

export const storyboardAssetSchema = z.strictObject({
  kind: z.enum(['image', 'video', 'audio']),
  path: mediaPath,
});

const placement = z.strictObject({
  x: z.number(),
  y: z.number(),
  width: z.number().positive(),
  height: z.number().positive(),
  scale: scale.optional(),
  rotation: z.number().optional(),
  opacity: z.number().min(0).max(1).optional(),
});

const layer = {
  id: sceneIdSchema,
  zIndex: z.int().nonnegative(),
  layout: z.strictObject({ landscape: placement, portrait: placement }),
  revealAt: sceneIdSchema.optional(),
};

const visual = z.discriminatedUnion('kind', [
  z.strictObject({ ...layer, kind: z.literal('image'), asset: sceneIdSchema }),
  z.strictObject({ ...layer, kind: z.literal('video'), asset: sceneIdSchema }),
  z.strictObject({
    ...layer,
    kind: z.literal('shape'),
    fill: color,
    radius: z.number().nonnegative().optional(),
  }),
  z.strictObject({
    ...layer,
    kind: z.literal('text'),
    text: sceneIdSchema,
    font: z.enum(['Bangers', 'Inter', 'Kalam']),
    fontSize: z.number().positive(),
    color,
    align: z.enum(['left', 'center', 'right']).optional(),
  }),
]);

export const storyboardSchema = z.strictObject({
  episodeId: sceneIdSchema,
  assets: z.record(sceneIdSchema, storyboardAssetSchema),
  scenes: z
    .array(
      z.strictObject({
        id: sceneIdSchema,
        background: color,
        visuals: z.array(visual),
        renderer: sceneIdSchema.optional(),
      }),
    )
    .min(1),
});

const audioCue = z.strictObject({
  asset: sceneIdSchema,
  at: sceneIdSchema,
  durationInFrames: frameCount,
  trimBefore: frame.optional(),
  volume: z.number().min(0).max(1).optional(),
});

const timing = z.strictObject({
  durationInFrames: frameCount,
  events: z.record(sceneIdSchema, frame),
  narrationAudio: audioCue.optional(),
  soundEffects: z.array(audioCue).optional(),
  camera: z
    .strictObject({
      start: sceneIdSchema,
      end: sceneIdSchema,
      to: z.strictObject({ x: z.number(), y: z.number(), scale }),
    })
    .optional(),
  transitionOut: z
    .discriminatedUnion('kind', [
      z.strictObject({ kind: z.literal('cut') }),
      z.strictObject({
        kind: z.literal('crossfade'),
        durationInFrames: z.int().min(2),
      }),
    ])
    .optional(),
});

export const localizedStoryboardSchema = z.strictObject({
  episodeId: sceneIdSchema,
  language: languageSchema,
  fps: z.int().positive(),
  assets: z.record(sceneIdSchema, storyboardAssetSchema).optional(),
  scenes: z.record(
    sceneIdSchema,
    z.strictObject({
      narration: copy.optional(),
      texts: z.record(sceneIdSchema, copy),
      timing,
      portraitTiming: timing.optional(),
    }),
  ),
});

export const storyboardPropsSchema = z.strictObject({
  episodeId: sceneIdSchema,
  language: languageSchema,
  format: formatSchema,
  sceneId: sceneIdSchema.optional(),
});

export type Storyboard = z.infer<typeof storyboardSchema>;
export type LocalizedStoryboard = z.infer<typeof localizedStoryboardSchema>;
export type StoryboardProps = z.infer<typeof storyboardPropsSchema>;
export type StoryboardAsset = z.infer<typeof storyboardAssetSchema>;
