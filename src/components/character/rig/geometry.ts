import type { CharacterPath, Point } from '../types.ts';
import { clamp, type PoseTransform } from './controls.ts';

export type Matrix = readonly [number, number, number, number, number, number];
export const identity: Matrix = [1, 0, 0, 1, 0, 0];

export function around(
  [px, py]: Point,
  { x, y, rotation, scale }: PoseTransform,
): Matrix {
  if (x === 0 && y === 0 && rotation === 0 && scale === 1) return identity;
  const radians = (rotation * Math.PI) / 180;
  const cos = Math.cos(radians) * scale;
  const sin = Math.sin(radians) * scale;
  return [
    cos,
    sin,
    -sin,
    cos,
    x + px - cos * px + sin * py,
    y + py - sin * px - cos * py,
  ];
}

export function multiply(outer: Matrix, inner: Matrix): Matrix {
  if (outer === identity) return inner;
  if (inner === identity) return outer;
  const [a, b, c, d, e, f] = outer;
  const [g, h, i, j, k, l] = inner;
  return [
    a * g + c * h,
    b * g + d * h,
    a * i + c * j,
    b * i + d * j,
    a * k + c * l + e,
    b * k + d * l + f,
  ];
}

export function applyMatrix([a, b, c, d, e, f]: Matrix, [x, y]: Point): Point {
  return [a * x + c * y + e, b * x + d * y + f];
}

export function invertMatrix([a, b, c, d, e, f]: Matrix): Matrix {
  const determinant = a * d - b * c;
  return [
    d / determinant,
    -b / determinant,
    -c / determinant,
    a / determinant,
    (c * f - d * e) / determinant,
    (b * e - a * f) / determinant,
  ];
}

export function svgMatrix(matrix: Matrix) {
  return matrix === identity ? undefined : `matrix(${matrix.join(' ')})`;
}

export function blendPoint(point: Point, target: Point, weight: number): Point {
  const [x, y] = point;
  return [x + (target[0] - x) * weight, y + (target[1] - y) * weight];
}

export function smoothstep(value: number) {
  const time = clamp(value);
  return time * time * (3 - 2 * time);
}

export function deformPaths(
  paths: readonly CharacterPath[],
  deform: (point: Point) => Point,
) {
  // The authored paths use absolute M/L/Q/C/Z commands, with every coordinate in an x/y pair.
  return paths.map((path) => ({
    ...path,
    d: path.d.replace(
      /(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g,
      (_pair, x: string, y: string) => {
        const next = deform([Number(x), Number(y)]);
        return next
          .map((coordinate) => Number(coordinate.toFixed(4)))
          .join(' ');
      },
    ),
  }));
}
