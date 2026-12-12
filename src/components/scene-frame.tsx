import type { CSSProperties, ReactNode } from 'react';
import { AbsoluteFill } from 'remotion';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import type {
  LayerMotion,
  LayerTransform,
} from '../animations/layer-motion.ts';
import { VisualLayer } from './visual-layer.tsx';

export function SceneFrame({
  background = palette.paper,
  children,
  style,
}: {
  background?: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: background,
        overflow: 'hidden',
        isolation: 'isolate',
        ...style,
      }}
    >
      {children}
    </AbsoluteFill>
  );
}

export function CameraFrame({
  children,
  view,
  move,
  origin = 'center',
}: {
  children: ReactNode;
  view?: Pick<LayerTransform, 'x' | 'y' | 'scale'>;
  move?: Omit<LayerMotion, 'from' | 'to'> & {
    from?: Pick<LayerTransform, 'x' | 'y' | 'scale'>;
    to: Pick<LayerTransform, 'x' | 'y' | 'scale'>;
  };
  origin?: CSSProperties['transformOrigin'];
}) {
  return (
    <VisualLayer
      style={{ position: 'absolute', inset: 0, transformOrigin: origin }}
      transform={view}
      motion={move}
    >
      {children}
    </VisualLayer>
  );
}
