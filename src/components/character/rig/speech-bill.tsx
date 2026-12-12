import { useId } from 'react';
import palette from '../../../../brand/colors/palette.json' with { type: 'json' };
import type { DuckMouthPose } from '../mouth-shapes.ts';
import type { CharacterView } from '../types.ts';
import { svgMatrix } from './geometry.ts';
import type { rigLayout } from './layout.ts';
import { speechBillGeometry } from './speech-bill-geometry.ts';

export function SpeechBill({
  view,
  mouth,
  layout,
  curl,
}: {
  view: CharacterView;
  mouth: DuckMouthPose;
  layout: ReturnType<typeof rigLayout>;
  curl: number;
}) {
  const cavityId = useId();
  const shape = speechBillGeometry(view, mouth, layout, curl);
  return (
    <g transform={svgMatrix(layout.matrices.bill)} data-joint="speech-bill">
      <path
        d={shape.silhouette}
        fill={palette.primary}
        stroke={palette.ink}
        strokeWidth={8.5}
      />
      {shape.cavityVisible > 0 && (
        <g opacity={shape.cavityVisible}>
          <path d={shape.cavity} fill={palette.ink} />
          {shape.lining > 0 && (
            <path
              d={shape.cavity}
              fill={palette.white}
              stroke={palette.ink}
              strokeWidth={3.5}
              opacity={shape.lining}
            />
          )}
          {shape.tongue > 0 && (
            <>
              <defs>
                <clipPath id={cavityId}>
                  <path d={shape.cavity} />
                </clipPath>
              </defs>
              <g clipPath={`url(#${cavityId})`} opacity={shape.tongue}>
                <path d={shape.tonguePath} fill={palette.primary} />
                <path
                  d={shape.tongueCrease}
                  fill="none"
                  stroke={palette.ink}
                  strokeWidth={2.6}
                />
              </g>
            </>
          )}
        </g>
      )}
      {shape.nostrils.map(([x, y], index) => (
        <ellipse
          key={index}
          cx={x}
          cy={y}
          rx={view === 'side' || index === 1 ? 4.5 : 6.8}
          ry={2.6}
          transform={`rotate(-26 ${x} ${y})`}
          fill={palette.ink}
        />
      ))}
    </g>
  );
}
