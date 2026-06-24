import type { Point } from "../../models/cvProject.js";
import type { ProdboardPlanTemplate } from "../../parser/prodboard.js";
import { templateBuilders } from "./templates.js";
import { normalizeForCabinetVision } from "./winding.js";

export function resolveRoomPoints(template: ProdboardPlanTemplate): {
  points: Point[];
  wallNames: string[];
} {
  if (!template.id) {
    throw new Error("Chýba identifikátor šablóny miestnosti.");
  }

  if (template.id === "lines") {
    const points = template.shape?.points ?? [];
    if (points.length < 3) {
      throw new Error("Typ lines vyžaduje aspoň 3 body v shape.points.");
    }

    const indexes = template.shape?.indexes ?? [];
    const wallNames = indexes.length === points.length
      ? indexes.map((name: string) => String(name))
      : points.map((_point: Point, index: number) => `Wall ${index + 1}`);

    return { points, wallNames };
  }

  const builder = templateBuilders[template.id];
  if (!builder) {
    const supported = Object.keys(templateBuilders).concat("lines").join(", ");
    throw new Error(`Šablóna miestnosti "${template.id}" nie je podporovaná. Podporované: ${supported}.`);
  }

  const points = normalizeForCabinetVision(builder(template.params ?? {}));
  const segmentCount = template.segments?.length;
  if (segmentCount !== undefined && segmentCount !== points.length) {
    throw new Error(
      `Počet bodov (${points.length}) nezodpovedá počtu stien v šablóne (${segmentCount}).`
    );
  }

  const wallNames = points.map((_, index) => `Wall ${index + 1}`);

  return {
    points: applyRotationAndFlip(points, template.rotation ?? 0, template.flip ?? []),
    wallNames,
  };
}

function applyRotationAndFlip(points: Point[], rotation: number, flip: string[]): Point[] {
  if (rotation === 0 && flip.length === 0) {
    return points;
  }

  const rotated = points.map((point) => rotatePoint(point, rotation));
  return flip.length > 0 ? flipPoints(rotated, flip) : rotated;
}

function rotatePoint(point: Point, degrees: number): Point {
  if (degrees === 0) {
    return point;
  }

  const radians = (degrees * Math.PI) / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);

  return {
    x: point.x * cos - point.y * sin,
    y: point.x * sin + point.y * cos,
  };
}

function flipPoints(points: Point[], flip: string[]): Point[] {
  const flipX = flip.includes("x");
  const flipY = flip.includes("y");

  if (!flipX && !flipY) {
    return points;
  }

  return points.map((point) => ({
    x: flipX ? -point.x : point.x,
    y: flipY ? -point.y : point.y,
  }));
}

export function closePolygon(points: Point[]): Point[] {
  if (points.length < 2) {
    return points;
  }

  const first = points[0];
  const last = points[points.length - 1];

  if (first.x === last.x && first.y === last.y) {
    return points;
  }

  return [...points, { ...first }];
}
