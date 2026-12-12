import type { CharacterSide, CharacterView, Point } from '../types.ts';
import type { DuckAttachment } from './attachments.tsx';
import type { DuckPose } from './controls.ts';
import { around, multiply, type Matrix } from './geometry.ts';
import { rigLayout } from './layout.ts';

export type DuckAnchor =
  'wingRight' | 'wingLeft' | 'face' | 'crown' | 'torso' | 'bill';
export type DuckAnchorFrames = Record<DuckAnchor, Matrix | undefined>;

export function wingHasAttachment(
  attachments:
    readonly Pick<DuckAttachment, 'layer' | 'placement'>[] | undefined,
  side: CharacterSide,
) {
  const anchor = side === 'right' ? 'wingRight' : 'wingLeft';
  return (
    attachments?.some(({ layer, placement }) =>
      'anchor' in placement
        ? placement.anchor === anchor
        : layer === `under-wing-${side}`,
    ) ?? false
  );
}

export function propPlacement(at: Point, rotation = 0, scale = 1): Matrix {
  return around([0, 0], { x: at[0], y: at[1], rotation, scale });
}

export function localAnchorFrames(
  layout: ReturnType<typeof rigLayout>,
): DuckAnchorFrames {
  const { matrices, pivots, marks, wingForms, wingTips } = layout;
  const wing = (side: CharacterSide) => {
    const right = side === 'right';
    const form = right ? wingForms.right : wingForms.left;
    const tip = right ? wingTips.right : wingTips.left;
    const pivot = right ? pivots.wingRight : pivots.wingLeft;
    if (!tip || !pivot) return undefined;
    const bent = form?.point(tip) ?? tip;
    const bend =
      Math.atan2(bent[1] - pivot[1], bent[0] - pivot[0]) -
      Math.atan2(tip[1] - pivot[1], tip[0] - pivot[0]);
    return multiply(
      right ? matrices.wingRight : matrices.wingLeft,
      propPlacement(bent, (bend * 180) / Math.PI),
    );
  };
  return {
    wingRight: wing('right'),
    wingLeft: wing('left'),
    face: multiply(matrices.head, propPlacement(marks.face)),
    crown: multiply(matrices.head, propPlacement(marks.crown)),
    torso: propPlacement(pivots.body),
    bill: multiply(
      multiply(matrices.head, matrices.bill),
      propPlacement(pivots.beak),
    ),
  };
}

export function getDuckAnchorFrames(
  view: CharacterView,
  pose: DuckPose,
): DuckAnchorFrames {
  const layout = rigLayout(view, pose);
  const body = multiply(layout.matrices.root, layout.matrices.body);
  const local = localAnchorFrames(layout);
  return {
    wingRight: local.wingRight && multiply(body, local.wingRight),
    wingLeft: local.wingLeft && multiply(body, local.wingLeft),
    face: local.face && multiply(body, local.face),
    crown: local.crown && multiply(body, local.crown),
    torso: local.torso && multiply(body, local.torso),
    bill: local.bill && multiply(body, local.bill),
  };
}

export function attachTo(
  anchor: Matrix,
  options: {
    offset?: Point;
    rotation?: number;
    scale?: number;
    upright?: boolean;
  } = {},
): Matrix {
  const { offset = [0, 0], rotation = 0, scale = 1, upright = false } = options;
  const [a, b, , , x, y] = anchor;
  // For an upright prop the offset is along the stage axes, in rig units.
  return upright
    ? multiply(
        propPlacement([x, y], 0, Math.hypot(a, b)),
        propPlacement(offset, rotation, scale),
      )
    : multiply(anchor, propPlacement(offset, rotation, scale));
}
