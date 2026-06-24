import type { Point } from "../../models/cvProject.js";

/**
 * Cabinet Vision očakáva, že prvá stena začína v ľavom dolnom rohu
 * a ide nahor (smerom k y=0). Šablóny generujú body proti smeru hodinových,
 * preto ich pred konverziou znormalizujeme.
 */
export function normalizeForCabinetVision(points: Point[]): Point[] {
  if (points.length < 3) {
    return points;
  }

  const startIndex = findBottomLeftIndex(points);
  const rotated = rotateFrom(points, startIndex);
  const first = rotated[0];
  const second = rotated[1];

  const startsAlongBottom = second.x > first.x && Math.abs(second.y - first.y) < 0.001;
  if (!startsAlongBottom) {
    return rotated;
  }

  const rest = rotated.slice(1).reverse();
  return [first, ...rest];
}

function findBottomLeftIndex(points: Point[]): number {
  let index = 0;

  for (let i = 1; i < points.length; i++) {
    const current = points[i];
    const best = points[index];

    if (current.y > best.y + 0.001) {
      index = i;
      continue;
    }

    if (Math.abs(current.y - best.y) < 0.001 && current.x < best.x) {
      index = i;
    }
  }

  return index;
}

function rotateFrom(points: Point[], startIndex: number): Point[] {
  return [...points.slice(startIndex), ...points.slice(0, startIndex)];
}
