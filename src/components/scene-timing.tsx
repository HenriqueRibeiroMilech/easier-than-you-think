import type { ReactNode } from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';

export function LayeredReveal({
  children,
  name,
  from,
  durationInFrames,
}: {
  children: ReactNode;
  name: string;
  from: number;
  durationInFrames?: number;
}) {
  return (
    <Sequence
      layout="none"
      name={name}
      from={from}
      durationInFrames={durationInFrames}
    >
      {children}
    </Sequence>
  );
}

export type PictureTransition =
  { kind: 'cut' } | { kind: 'crossfade'; durationInFrames: number };

function Crossfade({
  children,
  frames,
}: {
  children: ReactNode;
  frames: number;
}) {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: interpolate(frame, [0, frames - 1], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        }),
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

export function SceneTransition({
  children,
  transition,
}: {
  children: ReactNode;
  transition?: PictureTransition;
}) {
  return transition?.kind === 'crossfade' && transition.durationInFrames > 1 ? (
    <Crossfade frames={transition.durationInFrames}>{children}</Crossfade>
  ) : (
    children
  );
}
