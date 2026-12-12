export type MarkPoint = { x: number; y: number };

export function interpolateMark(
  from: MarkPoint,
  to: MarkPoint,
  progress: number,
): MarkPoint {
  const t = Math.max(0, Math.min(1, progress));
  return { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t };
}

export function arrowGeometry(
  from: MarkPoint,
  to: MarkPoint,
  thickness: number,
  progress = 1,
) {
  const tip = interpolateMark(from, to, progress);
  const dx = tip.x - from.x;
  const dy = tip.y - from.y;
  const length = Math.hypot(dx, dy);
  if (length === 0) return undefined;
  const head = Math.min(thickness * 3, length / 2);
  const x = (dx / length) * head;
  const y = (dy / length) * head;
  return {
    tip,
    left: { x: tip.x - x + y * 0.7, y: tip.y - y - x * 0.7 },
    right: { x: tip.x - x - y * 0.7, y: tip.y - y + x * 0.7 },
  };
}
