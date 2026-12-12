import type {
  CharacterPart,
  CharacterSide,
  CharacterView,
  Point,
} from '../types.ts';
import { clamp, type DuckPose } from './controls.ts';
import { applyMatrix, deformPaths } from './geometry.ts';

type Wing = DuckPose['wingRight'];
const forms = ['point', 'cross', 'hip', 'tuck'] as const;
export type WingForm = (typeof forms)[number];

export function wingDeformation(
  view: CharacterView,
  side: CharacterSide,
  pivot: Point,
  tip: Point,
  wing: Wing,
) {
  const form = forms.reduce((selected, candidate) =>
    wing[candidate] > wing[selected] ? candidate : selected,
  );
  const weight = wing[form];
  if (weight === 0) return undefined;
  const [px, py] = pivot;
  const dx = tip[0] - px;
  const dy = tip[1] - py;
  const length = Math.hypot(dx, dy);
  const ux = dx / length;
  const uy = dy / length;
  const outward = side === 'right' ? -1 : 1;
  const targetDirection =
    Math.sign(wing.pointDirection) || (view === 'side' ? 1 : outward);
  const targets = {
    point: { x: targetDirection * 153, y: -52, width: 0.36, bend: 5 },
    cross: {
      x: -outward * (view === 'side' ? 68 : 123),
      y: side === 'right' ? 49 : 41,
      width: 0.48,
      bend: outward * 11,
    },
    hip: {
      x: -outward * (view === 'side' ? 16 : 20),
      y: 85,
      width: 0.43,
      bend: -outward * 36,
    },
    tuck: {
      x: -outward * (view === 'side' ? 41 : 31),
      y: 76,
      width: 0.56,
      bend: -outward * 15,
    },
  };
  const target = targets[form];
  const startAngle = Math.atan2(dy, dx);
  const targetAngle = Math.atan2(target.y, target.x);
  const angleDelta = Math.atan2(
    Math.sin(targetAngle - startAngle),
    Math.cos(targetAngle - startAngle),
  );
  const rotation = startAngle + angleDelta * weight;
  const cos = Math.cos(rotation);
  const sin = Math.sin(rotation);
  const stretch = 1 + (Math.hypot(target.x, target.y) / length - 1) * weight;
  const width = 1 + (target.width - 1) * weight;
  return {
    form,
    weight,
    local: ([fraction, across]: Point): Point => {
      const along = fraction / 100;
      const parallel = along * length * stretch;
      const perpendicular =
        across + Math.sin(Math.PI * clamp(along)) * target.bend * weight;
      return [
        px + parallel * cos - perpendicular * sin,
        py + parallel * sin + perpendicular * cos,
      ];
    },
    point: ([x, y]: Point): Point => {
      const along = (x - px) * ux + (y - py) * uy;
      const across = (y - py) * ux - (x - px) * uy;
      const bend =
        Math.sin(Math.PI * clamp(along / length)) * target.bend * weight;
      const parallel = along * stretch;
      const perpendicular = across * width + bend;
      return [
        px + parallel * cos - perpendicular * sin,
        py + parallel * sin + perpendicular * cos,
      ];
    },
  };
}

export function drawArticulatedLeg(
  part: CharacterPart,
  foot: Parameters<typeof applyMatrix>[0],
  bend: number,
) {
  // The approved leg is two straight M/L edges. Retain both hip points and
  // follow the ankle matrix at the ends, including the adjoining foot fill.
  const [fill, edge] = part.paths;
  const vertices = (d: string) =>
    [...d.matchAll(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)].map(
      ([, x, y]): Point => [Number(x), Number(y)],
    );
  const [outerHip, outerAnkle, innerHip, innerAnkle] = vertices(edge.d);
  const endOuter = applyMatrix(foot, outerAnkle);
  const endInner = applyMatrix(foot, innerAnkle);
  const knee = (hip: Point, ankle: Point): Point => [
    (hip[0] + ankle[0]) / 2 + bend * 46,
    (hip[1] + ankle[1]) / 2 + Math.abs(bend) * 13,
  ];
  const outerKnee = knee(outerHip, endOuter);
  const innerKnee = knee(innerHip, endInner);
  const fillEnds = vertices(fill.d)
    .slice(2)
    .map((point) => applyMatrix(foot, point));
  return [
    {
      ...fill,
      d: `M ${outerHip.join(' ')} Q ${outerKnee.join(' ')} ${fillEnds[1].join(' ')} L ${fillEnds[0].join(' ')} Q ${innerKnee.join(' ')} ${innerHip.join(' ')} Z`,
    },
    {
      ...edge,
      d: `M ${outerHip.join(' ')} Q ${outerKnee.join(' ')} ${endOuter.join(' ')} M ${innerHip.join(' ')} Q ${innerKnee.join(' ')} ${endInner.join(' ')}`,
    },
  ];
}

export function profileFarLeg(
  drawing: readonly CharacterPart[],
): CharacterPart[] {
  return drawing
    .filter(({ name }) => name === 'leg-right' || name === 'foot-right')
    .map((part) => ({
      ...part,
      name: part.name === 'leg-right' ? 'leg-left' : 'foot-left',
      pivot: part.pivot && [part.pivot[0] + 7, part.pivot[1]],
      paths: deformPaths(part.paths, ([x, y]) => [x + 7, y]),
    }));
}
