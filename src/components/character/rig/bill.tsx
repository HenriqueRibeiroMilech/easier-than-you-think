import { useId } from 'react';
import palette from '../../../../brand/colors/palette.json' with { type: 'json' };
import { CharacterPaths } from '../duck-character.tsx';
import type { CharacterPart, Point } from '../types.ts';
import { clamp, restBillOpening, type DuckPose } from './controls.ts';
import {
  applyMatrix,
  blendPoint,
  deformPaths,
  identity,
  svgMatrix,
} from './geometry.ts';
import type { rigLayout } from './layout.ts';

export function RigBill({
  upper,
  lower,
  layout,
  pose,
}: {
  upper: CharacterPart;
  lower: CharacterPart;
  layout: ReturnType<typeof rigLayout>;
  pose: DuckPose;
}) {
  const mouthId = useId();
  const { opening, curl, jawCurve, tongue } = pose.bill;
  const { marks, matrices } = layout;
  const [[hingeX, hingeY], [endX, endY]] = marks.rim;
  const rimWidth = endX - hingeX;
  const rimY = (x: number) =>
    hingeY + ((x - hingeX) / rimWidth) * (endY - hingeY);
  const bend = ([x, y]: Point): Point => [
    x,
    y + curl * 18 * clamp((x - hingeX) / (rimWidth + 30)) ** 1.7,
  ];
  const lowerPoint = ([x, y]: Point, lining = 0): Point => {
    const depth = Math.max(0, y - rimY(x) - lining);
    const wide = clamp((opening - restBillOpening) / (1 - restBillOpening));
    const depthScale =
      opening < restBillOpening ? opening / restBillOpening : 1 + wide * 1.37;
    const fullness = 0.85 - 1.05 * clamp((x - hingeX) / rimWidth);
    const newPoint: Point = [
      x,
      y + depth * (depthScale - 1 + jawCurve * fullness * 0.72),
    ];
    return bend(
      blendPoint(
        newPoint,
        applyMatrix(matrices.jaw, newPoint),
        clamp(depth / 31),
      ),
    );
  };
  const upperPaths = curl ? deformPaths(upper.paths, bend) : upper.paths;
  const lowerPaths =
    opening === restBillOpening &&
    curl === 0 &&
    jawCurve === 0 &&
    matrices.jaw === identity
      ? lower.paths
      : lower.paths.flatMap((path) =>
          deformPaths([path], (point) =>
            lowerPoint(
              point,
              path.fill === 'ink' ? 8 * clamp(opening / 0.32) : 0,
            ),
          ),
        );
  const [closedRim] = deformPaths([{ d: marks.closedRim }], bend);
  const openingPath = lowerPaths.find(({ fill }) => fill === 'ink');
  const tonguePoint = lowerPoint([
    hingeX + rimWidth * 0.57,
    rimY(hingeX + rimWidth * 0.57) + 22,
  ]);

  return (
    <g transform={svgMatrix(matrices.bill)}>
      <g
        data-part="bill-lower"
        data-pivot={lower.pivot?.join(' ')}
        opacity={clamp(opening / 0.16)}
      >
        <CharacterPaths paths={lowerPaths} />
        {tongue > 0 && openingPath && (
          <>
            <defs>
              <clipPath id={mouthId}>
                <path d={openingPath.d} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${mouthId})`} opacity={tongue}>
              <path
                d="M -36 11 C -35 -15 -15 -24 -1 -11 C 12 -16 32 -1 34 14 Z"
                transform={`translate(${tonguePoint.join(' ')})`}
                fill={palette.primary}
              />
            </g>
          </>
        )}
      </g>
      <g data-part="bill-upper" data-pivot={upper.pivot?.join(' ')}>
        <path
          d={closedRim.d}
          fill={palette.primary}
          stroke={palette.ink}
          strokeWidth={8.5}
          opacity={1 - clamp(opening / 0.27)}
        />
        <CharacterPaths paths={upperPaths} />
      </g>
    </g>
  );
}
