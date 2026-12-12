import type { CharacterPath, Point } from '../types.ts';
import { blendPoint, smoothstep } from './geometry.ts';
import type { wingDeformation, WingForm } from './limbs.ts';

const contours: Record<WingForm, string> = {
  point:
    'M 0 -12 C 19 -20 43 -18 67 -16 C 82 -15 97 -17 103 -13 C 113 -5 105 3 94 3 L 72 4 C 81 11 75 21 64 17 C 67 24 57 26 49 21 C 32 20 15 17 1 12 Q -7 2 0 -12 Z',
  cross:
    'M 0 -17 C 15 -24 29 -18 47 -12 C 66 -8 80 -21 94 -16 C 106 -13 106 -1 96 2 C 105 8 98 16 89 16 C 76 15 67 18 57 22 C 37 29 11 27 0 16 Q -10 0 0 -17 Z',
  hip: 'M 0 -12 C 17 -18 32 -19 50 -17 C 66 -14 81 -19 93 -15 C 108 -12 108 -1 100 3 C 107 11 101 20 89 17 C 86 25 74 24 65 21 C 47 18 22 18 1 13 Q -7 2 0 -12 Z',
  tuck: 'M 0 -13 C 19 -22 45 -17 61 -15 C 77 -14 88 -20 95 -13 C 104 -7 104 5 94 9 C 101 15 93 24 83 19 C 75 25 67 20 57 20 C 36 23 17 20 2 14 Q -6 2 0 -13 Z',
};

const count = 40;
const outlines = new Map<string, readonly Point[]>();

function sampleOutline(path: string) {
  const cached = outlines.get(path);
  if (cached) return cached;
  const segments = path.match(/[MLCQZ][^MLCQZ]*/g) ?? [];
  const points: Point[] = [];
  for (const segment of segments) {
    const numbers = segment.slice(1).trim().split(/\s+/).map(Number);
    const point = (index: number): Point => [
      numbers[index],
      numbers[index + 1],
    ];
    const from = points.at(-1) ?? point(0);
    if (segment[0] === 'M' || segment[0] === 'L') points.push(point(0));
    if (segment[0] === 'C' || segment[0] === 'Q') {
      const cubic = segment[0] === 'C';
      for (let index = 1; index <= 12; index++) {
        const t = index / 12;
        const first = blendPoint(from, point(0), t);
        const middle = blendPoint(point(0), point(2), t);
        const low = blendPoint(first, middle, t);
        points.push(
          cubic
            ? blendPoint(
                low,
                blendPoint(middle, blendPoint(point(2), point(4), t), t),
                t,
              )
            : low,
        );
      }
    }
  }
  points.push(points[0]);
  const lengths = [0];
  for (let index = 1; index < points.length; index++) {
    const [x, y] = points[index];
    const [previousX, previousY] = points[index - 1];
    lengths.push(lengths[index - 1] + Math.hypot(x - previousX, y - previousY));
  }
  const length = lengths.at(-1)!;
  const outline = Array.from({ length: count }, (_, index) => {
    const target = (index / count) * length;
    const end = lengths.findIndex((distance) => distance > target);
    return blendPoint(
      points[end - 1],
      points[end],
      (target - lengths[end - 1]) / (lengths[end] - lengths[end - 1]),
    );
  });
  outlines.set(path, outline);
  return outline;
}

function area(points: readonly Point[]) {
  return points.reduce((total, [x, y], index) => {
    const [nextX, nextY] = points[(index + 1) % points.length];
    return total + x * nextY - y * nextX;
  }, 0);
}

function outlinePath(points: readonly Point[]) {
  const at = (index: number) => points[(index + count) % count];
  const coordinates = (point: Point) =>
    point.map((value) => value.toFixed(2)).join(' ');
  const segments = points.map(([x, y], index) => {
    const [previousX, previousY] = at(index - 1);
    const [nextX, nextY] = at(index + 1);
    const [afterX, afterY] = at(index + 2);
    const a: Point = [x + (nextX - previousX) / 6, y + (nextY - previousY) / 6];
    const b: Point = [nextX - (afterX - x) / 6, nextY - (afterY - y) / 6];
    return `C ${coordinates(a)} ${coordinates(b)} ${coordinates(at(index + 1))}`;
  });
  return `M ${coordinates(points[0])} ${segments.join(' ')} Z`;
}

export function posedWingPaths(
  source: CharacterPath,
  form: NonNullable<ReturnType<typeof wingDeformation>>,
) {
  const base = sampleOutline(source.d).map(form.point);
  const shape = sampleOutline(contours[form.form]).map(form.local);
  const direction = Math.sign(area(base)) === Math.sign(area(shape)) ? 1 : -1;
  const mix = smoothstep((form.weight - 0.03) / 0.72);
  return [
    {
      d: outlinePath(
        base.map((point, index) =>
          blendPoint(point, shape[(count + index * direction) % count], mix),
        ),
      ),
      fill: 'white',
      strokeWidth: 9.7,
    },
  ] satisfies CharacterPath[];
}
