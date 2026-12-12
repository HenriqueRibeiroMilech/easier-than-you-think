import { z } from 'zod';

export const editingExamples = [
  'scene',
  'layers',
  'image',
  'text',
  'evidence',
  'focus',
  'reveal',
  'transform',
  'camera',
  'transition',
  'audio',
] as const;

export const editingDemoSchema = z.strictObject({
  example: z.enum(['all', ...editingExamples]),
  exampleFrames: z.int().min(90).max(240),
  effectFrames: z.int().min(2).max(60),
  intensity: z.number().min(0).max(1),
  offsetX: z.number().min(-12).max(12),
  offsetY: z.number().min(-12).max(12),
  tone: z.enum(['paper', 'ink']),
  imageFit: z.enum(['contain', 'cover']),
  text: z.string().trim().min(1).max(55),
  textEntrance: z.enum(['static', 'fade', 'slide']),
  annotationStyle: z.enum(['outline', 'arrow', 'underline']),
  transition: z.enum(['cut', 'crossfade']),
  narrationVolume: z.number().min(0).max(1),
  effectVolume: z.number().min(0).max(1),
});

export type EditingDemoProps = z.infer<typeof editingDemoSchema>;
export type EditingExample = (typeof editingExamples)[number];
