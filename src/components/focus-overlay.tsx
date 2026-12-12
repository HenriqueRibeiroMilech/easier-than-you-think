import { useId } from 'react';
import palette from '../../brand/colors/palette.json' with { type: 'json' };
import { arrowGeometry, type MarkPoint } from '../animations/mark-motion.ts';
import type { LayerBox } from './visual-layer.tsx';

type Mark =
  | { kind: 'outline' | 'underline'; box: LayerBox }
  | { kind: 'arrow'; from: MarkPoint; to: MarkPoint; progress?: number }
  | { kind: 'spotlight'; box: LayerBox; radius?: number };

export function ArrowMark({
  from,
  to,
  thickness,
  progress,
}: {
  from: MarkPoint;
  to: MarkPoint;
  thickness: number;
  progress?: number;
}) {
  const geometry = arrowGeometry(from, to, thickness, progress);
  if (!geometry) return null;
  const { tip, left, right } = geometry;
  return (
    <>
      <line
        x1={from.x}
        y1={from.y}
        x2={tip.x}
        y2={tip.y}
        strokeWidth={thickness}
      />
      <polyline
        points={`${left.x},${left.y} ${tip.x},${tip.y} ${right.x},${right.y}`}
        strokeWidth={thickness}
      />
    </>
  );
}

export function FocusOverlay({
  mark,
  color = palette.primary,
  thickness = 8,
  opacity = 1,
}: {
  mark: Mark;
  color?: string;
  thickness?: number;
  opacity?: number;
}) {
  const spotlight = useId();
  return (
    <svg
      aria-hidden="true"
      width="100%"
      height="100%"
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'visible',
        pointerEvents: 'none',
        opacity,
      }}
      fill="none"
      stroke={color}
      strokeWidth={thickness}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {mark.kind === 'arrow' && (
        <ArrowMark
          from={mark.from}
          to={mark.to}
          thickness={thickness}
          progress={mark.progress}
        />
      )}
      {mark.kind === 'spotlight' && (
        <>
          <defs>
            <mask id={spotlight}>
              <rect width="100%" height="100%" fill="#fff" stroke="none" />
              <rect
                {...mark.box}
                rx={mark.radius ?? 12}
                fill="#000"
                stroke="none"
              />
            </mask>
          </defs>
          <rect
            width="100%"
            height="100%"
            fill={color}
            stroke="none"
            mask={`url(#${spotlight})`}
          />
        </>
      )}
      {mark.kind === 'outline' && <rect {...mark.box} rx={12} />}
      {mark.kind === 'underline' && (
        <line
          x1={mark.box.x}
          x2={mark.box.x + mark.box.width}
          y1={mark.box.y + mark.box.height}
          y2={mark.box.y + mark.box.height}
        />
      )}
    </svg>
  );
}
