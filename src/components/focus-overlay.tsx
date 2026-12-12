import palette from '../../brand/colors/palette.json' with { type: 'json' };
import type { LayerBox } from './visual-layer.tsx';

type Point = { x: number; y: number };
type Mark =
  | { kind: 'outline' | 'underline'; box: LayerBox }
  | { kind: 'arrow'; from: Point; to: Point };

function Arrow({
  from,
  to,
  thickness,
}: {
  from: Point;
  to: Point;
  thickness: number;
}) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const length = Math.hypot(dx, dy);
  if (length === 0) return null;
  const head = Math.min(thickness * 3, length / 2);
  const x = (dx / length) * head;
  const y = (dy / length) * head;
  const left = `${to.x - x + y * 0.7},${to.y - y - x * 0.7}`;
  const right = `${to.x - x - y * 0.7},${to.y - y + x * 0.7}`;
  return (
    <>
      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} />
      <polyline points={`${left} ${to.x},${to.y} ${right}`} />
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
        <Arrow from={mark.from} to={mark.to} thickness={thickness} />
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
