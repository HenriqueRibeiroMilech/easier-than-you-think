import type { ReactNode } from 'react';
import {
  attachTo,
  localAnchorFrames,
  type DuckAnchor,
} from './anchor-frames.ts';
import { invertMatrix, multiply, svgMatrix, type Matrix } from './geometry.ts';
import type { rigLayout } from './layout.ts';

export type DuckLayer =
  'behind' | 'over-body' | 'under-wing-right' | 'under-wing-left' | 'front';

export type DuckAttachment = {
  id: string;
  layer: DuckLayer;
  children: ReactNode;
  placement:
    | ({ anchor: DuckAnchor } & NonNullable<Parameters<typeof attachTo>[1]>)
    | { stage: Matrix };
};

export function AttachmentLayer({
  attachments,
  layer,
  layout,
}: {
  attachments: readonly DuckAttachment[];
  layer: DuckLayer;
  layout: ReturnType<typeof rigLayout>;
}) {
  const items = attachments.filter((item) => item.layer === layer);
  if (items.length === 0) return null;
  const local = localAnchorFrames(layout);
  const body = multiply(layout.matrices.root, layout.matrices.body);
  const stageLayer = layer === 'behind' || layer === 'front';
  return items.map(({ id, placement, children }) => {
    const toMatrix = () => {
      if ('stage' in placement)
        return stageLayer
          ? placement.stage
          : multiply(invertMatrix(body), placement.stage);
      const anchor = local[placement.anchor];
      if (!anchor) return undefined;
      // Resolve upright in stage space so it also cancels root/body rotation.
      if (stageLayer || placement.upright) {
        const matrix = attachTo(multiply(body, anchor), placement);
        return stageLayer ? matrix : multiply(invertMatrix(body), matrix);
      }
      return attachTo(anchor, placement);
    };
    const matrix = toMatrix();
    return (
      matrix && (
        <g key={id} data-duck-attachment={id} transform={svgMatrix(matrix)}>
          {children}
        </g>
      )
    );
  });
}
