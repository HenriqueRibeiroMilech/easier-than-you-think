import {
  clamp,
  type DuckPose,
} from '../../components/character/rig/controls.ts';
import {
  applyMatrix,
  invertMatrix,
  multiply,
} from '../../components/character/rig/geometry.ts';
import { rigLayout } from '../../components/character/rig/layout.ts';
import type { CharacterView, Point } from '../../components/character/types.ts';

export type ObjectTarget = Point | ((frame: number) => Point | undefined);

export function readObjectTarget(target: ObjectTarget, frame: number) {
  const point = typeof target === 'function' ? target(frame) : target;
  if (point && !point.every(Number.isFinite))
    throw new RangeError('O alvo deve ter coordenadas finitas.');
  return point;
}

export function gazeForObject(
  view: CharacterView,
  pose: DuckPose,
  target: Point,
) {
  const { matrices, marks } = rigLayout(view, pose);
  const head = multiply(multiply(matrices.root, matrices.body), matrices.head);
  const [x, y] = applyMatrix(invertMatrix(head), target);
  return {
    x: clamp((x - marks.face[0]) / 145, -1, 1),
    y: clamp((y - marks.face[1]) / 135, -1, 1),
  };
}
