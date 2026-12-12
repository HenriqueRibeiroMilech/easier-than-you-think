import {
  sampleLayerMotion,
  sampleProgress,
  type FrameWindow,
  type LayerMotion,
  type LayerTransform,
} from './layer-motion.ts';

export type LayerKeyframe = {
  frame: number;
  transform: LayerTransform;
  easing?: FrameWindow['easing'];
};

export function sampleLayerKeyframes(
  frame: number,
  keys: readonly [LayerKeyframe, ...LayerKeyframe[]],
  base?: LayerTransform,
) {
  if (
    keys.some(
      (key, index) =>
        !Number.isFinite(key.frame) ||
        (index > 0 && key.frame <= keys[index - 1].frame),
    )
  ) {
    throw new RangeError(
      'Os quadros-chave devem ser finitos e estar em ordem crescente.',
    );
  }
  const next = keys.findIndex((key) => key.frame > frame);
  const target = keys[next < 0 ? keys.length - 1 : next];
  const origin = next <= 0 ? target : keys[next - 1];
  return sampleLayerMotion(
    frame,
    {
      startFrame: origin.frame,
      endFrame: target.frame,
      from: origin.transform,
      to: target.transform,
      easing: target.easing,
    },
    base,
  );
}

export function sampleImpact(
  frame: number,
  {
    startFrame,
    endFrame,
    easing,
    x = 0,
    y = 0,
    rotation = 0,
    scale = 0,
    cycles = 2,
  }: FrameWindow & {
    x?: number;
    y?: number;
    rotation?: number;
    scale?: number;
    cycles?: number;
  },
): LayerTransform {
  if (frame < startFrame || frame >= endFrame) return {};
  const t = sampleProgress(frame, { startFrame, endFrame, easing });
  const damped = Math.cos(t * Math.PI * 2 * cycles) * (1 - t) ** 2;
  return {
    x: x * damped,
    y: y * damped,
    rotation: rotation * damped,
    scale: 1 + scale * damped,
  };
}

export function mergeLayerTransforms(
  base: LayerTransform,
  effect: LayerTransform,
): Required<LayerTransform> {
  return {
    x: (base.x ?? 0) + (effect.x ?? 0),
    y: (base.y ?? 0) + (effect.y ?? 0),
    rotation: (base.rotation ?? 0) + (effect.rotation ?? 0),
    scale: (base.scale ?? 1) * (effect.scale ?? 1),
    opacity: (base.opacity ?? 1) * (effect.opacity ?? 1),
  };
}

export function sampleParallax(
  frame: number,
  camera: LayerMotion,
  depth: number,
): LayerTransform {
  const { x, y, scale } = sampleLayerMotion(frame, camera);
  return { x: x * depth, y: y * depth, scale: 1 + (scale - 1) * depth };
}

export function sampleCounter(
  frame: number,
  window: FrameWindow,
  from: number,
  to: number,
) {
  return from + (to - from) * sampleProgress(frame, window);
}

export function wipeClip(
  progress: number,
  towards: 'right' | 'left' | 'up' | 'down',
) {
  const remaining = `${(1 - Math.min(1, Math.max(0, progress))) * 100}%`;
  const faces = {
    right: `0 ${remaining} 0 0`,
    left: `0 0 0 ${remaining}`,
    up: `${remaining} 0 0 0`,
    down: `0 0 ${remaining} 0`,
  };
  return `inset(${faces[towards]})`;
}
