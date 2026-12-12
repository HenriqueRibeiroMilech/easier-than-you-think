import type { ReactNode } from 'react';
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';
import {
  sampleProgress,
  type FrameWindow,
} from '../animations/layer-motion.ts';
import { wipeClip } from '../animations/object-motion.ts';

type Wipe = {
  frames: number;
  towards: Parameters<typeof wipeClip>[1];
  easing?: FrameWindow['easing'];
};

function WipeReveal({ children, wipe }: { children: ReactNode; wipe: Wipe }) {
  const progress = sampleProgress(useCurrentFrame(), {
    startFrame: 0,
    endFrame: wipe.frames,
    easing: wipe.easing,
  });
  return (
    <AbsoluteFill
      style={{
        clipPath: wipeClip(progress, wipe.towards),
        visibility: progress === 0 ? 'hidden' : undefined,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

export function LayeredReveal({
  children,
  name,
  from,
  durationInFrames,
  wipe,
}: {
  children: ReactNode;
  name: string;
  from: number;
  durationInFrames?: number;
  wipe?: Wipe;
}) {
  return (
    <Sequence
      layout="none"
      name={name}
      from={from}
      durationInFrames={durationInFrames}
    >
      {wipe ? <WipeReveal wipe={wipe}>{children}</WipeReveal> : children}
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
