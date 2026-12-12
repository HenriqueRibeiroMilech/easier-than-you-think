export const duckMouthShapes = [
  'rest',
  'mbp',
  'wide',
  'slight',
  'round',
  'fv',
  'smile',
  'shout',
] as const;

export type DuckMouthShape = (typeof duckMouthShapes)[number];
export type DuckMouthTarget = Readonly<{
  shape: DuckMouthShape;
  intensity: number;
}>;

export type DuckMouthPose = Readonly<{
  from: DuckMouthTarget;
  to: DuckMouthTarget;
  mix: number;
}>;

export const restingMouth: DuckMouthTarget = { shape: 'rest', intensity: 1 };

export function holdDuckMouth(target: DuckMouthTarget): DuckMouthPose {
  return { from: target, to: target, mix: 1 };
}
