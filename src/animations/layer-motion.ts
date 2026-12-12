import type { CSSProperties } from 'react';
import { Easing, interpolate, useCurrentFrame } from 'remotion';

export type LayerTransform = {
  x?: number;
  y?: number;
  scale?: number;
  rotation?: number;
  opacity?: number;
};

const neutral = { x: 0, y: 0, scale: 1, rotation: 0, opacity: 1 };
const easings = {
  linear: Easing.linear,
  'ease-out': Easing.out(Easing.cubic),
  'ease-in-out': Easing.inOut(Easing.cubic),
};

export type LayerMotion = {
  startFrame: number;
  endFrame: number;
  from?: LayerTransform;
  to?: LayerTransform;
  easing?: keyof typeof easings;
};

export type FrameWindow = Pick<
  LayerMotion,
  'startFrame' | 'endFrame' | 'easing'
>;

export function sampleProgress(
  frame: number,
  { startFrame, endFrame, easing = 'linear' }: FrameWindow,
) {
  return endFrame > startFrame
    ? interpolate(frame, [startFrame, endFrame], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easings[easing],
      })
    : Number(frame >= startFrame);
}

export function transformStyle(transform: LayerTransform = {}): CSSProperties {
  const { x, y, scale, rotation, opacity } = transform;
  return {
    ...(x !== undefined || y !== undefined
      ? { translate: `${x ?? 0}px ${y ?? 0}px` }
      : {}),
    ...(scale !== undefined ? { scale } : {}),
    ...(rotation !== undefined ? { rotate: `${rotation}deg` } : {}),
    ...(opacity !== undefined ? { opacity } : {}),
  };
}

export function sampleLayerMotion(
  frame: number,
  { from, to, ...window }: LayerMotion,
  transform?: LayerTransform,
): Required<LayerTransform> {
  const progress = sampleProgress(frame, window);
  const tween = (key: keyof LayerTransform) => {
    const base = transform?.[key] ?? neutral[key];
    const initial = from?.[key] ?? base;
    const final = to?.[key] ?? base;
    return initial + (final - initial) * progress;
  };

  return {
    x: tween('x'),
    y: tween('y'),
    scale: tween('scale'),
    rotation: tween('rotation'),
    opacity: tween('opacity'),
  };
}

export function useLayerMotion(
  motion: LayerMotion,
  transform?: LayerTransform,
) {
  return transformStyle(
    sampleLayerMotion(useCurrentFrame(), motion, transform),
  );
}
