import palette from '../../../brand/colors/palette.json' with { type: 'json' };
import type { DuckAttachment } from './rig/attachments.tsx';
import type { CharacterView } from './types.ts';

export type CostumePiece = (view: CharacterView) => DuckAttachment;

export const costumePieces = {
  detectiveHat: (view) => ({
    id: 'detective-hat',
    layer: 'front',
    placement: {
      anchor: 'crown',
      offset: view === 'side' ? [-12, 0] : [0, 0],
      rotation: view === 'front' ? -10 : -14,
      scale: view === 'side' ? 0.87 : 1,
    },
    children: (
      <g stroke={palette.ink} strokeWidth={8}>
        <path
          d="M -76 -8 C -77 -30 -70 -64 -48 -68 C -34 -71 -26 -54 -10 -56 C 9 -59 16 -76 37 -71 C 57 -67 74 -37 75 -12 Z"
          fill="#CC9857"
        />
        <path
          d="M -74 -24 C -30 -15 29 -18 71 -25 L 75 -8 L -76 1 Z"
          fill="#775137"
        />
        <path
          d="M -118 0 C -101 -13 -45 -14 5 -13 C 51 -12 102 -16 120 -2 C 138 15 73 23 9 24 C -50 24 -122 22 -123 10 Q -124 5 -118 0 Z"
          fill="#DDB071"
        />
      </g>
    ),
  }),
  labCoat: (view) => ({
    id: 'lab-coat',
    layer: 'over-body',
    placement: { anchor: 'torso', offset: view === 'side' ? [12, 12] : [0, 0] },
    children: (
      <g stroke={palette.ink} strokeWidth={7}>
        <path
          d="M -15 -132 L 35 -133 C 57 -109 77 -82 86 -55 L 93 33 C 49 53 -40 55 -92 32 L -75 -55 C -63 -90 -34 -107 -15 -132 Z"
          fill="#F5F7F9"
        />
        <path
          d="M -13 -123 L 19 -91 L 36 -126 L 36 -66 L 21 -42 L -25 -86 Z"
          fill={palette.white}
        />
        <path d="M 21 -42 L 21 44" fill="none" />
        <path
          d="M -61 -18 L -26 -16 L -27 12 Q -44 21 -63 10 Z"
          fill={palette.white}
          strokeWidth={5}
        />
        <path
          d="M 49 -57 L 70 -59 L 74 -43 L 50 -41 Z"
          fill={palette.primary}
          strokeWidth={4}
        />
        <circle cx="10" cy="-22" r="3" fill={palette.ink} strokeWidth={2} />
        <circle cx="10" cy="1" r="3" fill={palette.ink} strokeWidth={2} />
        <circle cx="10" cy="24" r="3" fill={palette.ink} strokeWidth={2} />
      </g>
    ),
  }),
} satisfies Record<string, CostumePiece>;

export function duckCostume(
  view: CharacterView,
  ...pieces: readonly CostumePiece[]
): DuckAttachment[] {
  return pieces.map((piece) => piece(view));
}
