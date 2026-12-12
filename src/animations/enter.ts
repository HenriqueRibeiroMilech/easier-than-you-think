import { Easing, interpolate, useCurrentFrame, useVideoConfig } from 'remotion';

export function useEntrance(durationInSeconds: number) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return interpolate(frame / fps, [0, durationInSeconds], [0, 1], {
    easing: Easing.out(Easing.cubic),
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
}
