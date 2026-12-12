import palette from '../../../../brand/colors/palette.json' with { type: 'json' };
import type { Point } from '../types.ts';
import { clamp, type DuckPose } from './controls.ts';
import { applyMatrix, multiply } from './geometry.ts';
import type { rigLayout } from './layout.ts';

export function FaceAccents({
  cheek,
  accent,
  state,
}: {
  cheek: Point;
  accent: Point;
  state: DuckPose['accents'];
}) {
  return (
    <>
      <g
        data-accent="blush"
        transform={`translate(${cheek.join(' ')})`}
        opacity={state.blush}
      >
        <path
          d="M -21 18 l 12 -17 M -7 20 L 7 0 M 7 22 L 21 2 M 21 22 L 33 5"
          fill="none"
          stroke={palette.alert}
          strokeWidth={5}
        />
      </g>
      <g
        data-accent="sweat"
        transform={`translate(${cheek.join(' ')})`}
        opacity={state.sweat}
      >
        <path
          d="M -18 -19 C -24 -3 -34 10 -28 19 C -23 28 -13 25 -10 17 C -6 8 -14 -6 -18 -19 Z M 9 16 C 5 28 -5 39 0 47 C 5 55 15 51 17 44 C 19 37 11 25 9 16 Z"
          fill={palette.white}
          stroke={palette.ink}
          strokeWidth={5.5}
        />
      </g>
      <g transform={`translate(${accent.join(' ')})`}>
        <g
          data-accent="rays"
          opacity={state.rays * (1 - clamp(state.question * 2))}
        >
          <path
            d="M 0 10 L 12 -25 L 23 -19 Z M 15 22 L 39 -4 L 45 8 Z M 22 37 L 52 22 L 55 35 Z"
            fill={palette.primary}
            stroke={palette.ink}
            strokeWidth={4.5}
          />
        </g>
        <g data-accent="question" opacity={clamp(state.question * 2 - 1)}>
          <path
            d="M -8 -3 C -10 -29 24 -37 37 -21 C 48 -8 41 4 26 14 C 18 20 18 22 18 31 L 5 30 C 4 16 9 11 20 3 C 29 -4 26 -14 16 -14 C 8 -14 4 -9 5 -2 Z"
            fill={palette.primary}
            stroke={palette.ink}
            strokeWidth={5}
          />
          <circle
            cx="10"
            cy="48"
            r="7"
            fill={palette.primary}
            stroke={palette.ink}
            strokeWidth={5}
          />
        </g>
      </g>
    </>
  );
}

export function ThinkingWing({
  layout,
  opacity,
}: {
  layout: ReturnType<typeof rigLayout>;
  opacity: number;
}) {
  if (opacity <= 0) return null;
  const { matrices, pivots, marks } = layout;
  const [x, y] = applyMatrix(
    multiply(matrices.head, matrices.bill),
    marks.chin,
  );
  const [sx, sy] = pivots.wingLeft ?? pivots.wingRight;
  const [ex, ey] = applyMatrix(
    pivots.wingLeft ? matrices.wingLeft : matrices.wingRight,
    [sx + 42, sy - 12],
  );
  return (
    <g data-part="thinking-wing" opacity={opacity}>
      <path
        d={`M ${sx - 4} ${sy + 17} C ${sx + 14} ${sy + 25} ${ex + 6} ${ey + 21} ${ex + 6} ${ey} C ${ex + 6} ${ey - 19} ${x + 37} ${y + 32} ${x + 27} ${y + 18} C ${x + 25} ${y + 7} ${x + 29} ${y - 2} ${x + 18} ${y - 9} C ${x + 6} ${y - 17} ${x - 7} ${y - 6} ${x - 18} ${y + 5} C ${x - 30} ${y + 19} ${x - 18} ${y + 27} ${x - 4} ${y + 15} C ${x - 13} ${y + 26} ${x - 9} ${y + 34} ${x + 3} ${y + 30} Q ${x + 9} ${y + 28} ${x + 12} ${y + 24} C ${x + 8} ${y + 37} ${x + 16} ${y + 39} ${x + 22} ${y + 34} C ${ex - 2} ${ey + 4} ${sx + 16} ${sy - 10} ${sx - 2} ${sy - 6} Q ${sx - 9} ${sy + 4} ${sx - 4} ${sy + 17} Z`}
        stroke={palette.ink}
        fill={palette.white}
        strokeWidth={9}
      />
    </g>
  );
}
