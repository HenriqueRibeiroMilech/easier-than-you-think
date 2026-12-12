import type { CSSProperties, ReactNode } from 'react';
import {
  useLayerMotion,
  transformStyle,
  type LayerMotion,
  type LayerTransform,
} from '../animations/layer-motion.ts';

export type LayerBox = { x: number; y: number; width: number; height: number };

type LayerProps = {
  children?: ReactNode;
  box?: LayerBox;
  zIndex?: number;
  style?: CSSProperties;
  transform?: LayerTransform;
  motion?: LayerMotion;
};

function MovingLayer({
  children,
  style,
  transform,
  motion,
}: Pick<LayerProps, 'children' | 'style' | 'transform'> & {
  motion: LayerMotion;
}) {
  const animated = useLayerMotion(motion, transform);
  return <div style={{ ...style, ...animated }}>{children}</div>;
}

export function VisualLayer({
  children,
  box,
  zIndex,
  style,
  transform,
  motion,
}: LayerProps) {
  const layout: CSSProperties = box
    ? {
        position: 'absolute',
        left: box.x,
        top: box.y,
        width: box.width,
        height: box.height,
        zIndex,
        ...style,
      }
    : { zIndex, ...style };
  if (motion) {
    return (
      <MovingLayer style={layout} transform={transform} motion={motion}>
        {children}
      </MovingLayer>
    );
  }
  return (
    <div style={{ ...layout, ...transformStyle(transform) }}>{children}</div>
  );
}
