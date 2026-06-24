import type { CVWall, Point, ValidationIssue } from "../models/cvProject.js";

export interface WallSegmentInput {
  points: Point[];
  wallNames: string[];
  roomHeight: number;
}

export function convertPointsToCVWalls(input: WallSegmentInput): CVWall[] {
  const { points, wallNames, roomHeight } = input;

  if (!points || points.length < 2) {
    return [];
  }

  const walls: CVWall[] = [];
  const totalWalls = points.length - 1;

  for (let i = 0; i < totalWalls; i++) {
    const start = points[i];
    const end = points[i + 1];
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const radians = Math.atan2(-dy, dx);
    let angleDegrees = radians * (180 / Math.PI);

    if (Object.is(angleDegrees, -0)) {
      angleDegrees = 0;
    }

    const leftWallNumber = i === 0 ? totalWalls : i;

    walls.push({
      number: i + 1,
      description: wallNames[i] ?? `Wall ${i + 1}`,
      leftWallNumber,
      startX: round(start.x),
      startY: round(start.y),
      endX: round(end.x),
      endY: round(end.y),
      angle: round(angleDegrees, 4),
      length: round(length, 4),
      height: roomHeight,
      thick: 100,
      soffit: 4,
      vaultHeight: 48,
      assemblies: [],
    });
  }

  return walls;
}

export function validateWalls(walls: CVWall[]): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (walls.length < 3) {
    issues.push({
      code: "ROOM_TOO_FEW_WALLS",
      message: "Miestnosť musí mať aspoň 3 steny.",
    });
  }

  for (const wall of walls) {
    if (wall.length <= 0) {
      issues.push({
        code: "WALL_ZERO_LENGTH",
        message: `Stena "${wall.description}" má nulovú dĺžku.`,
      });
    }

    if (!Number.isFinite(wall.angle)) {
      issues.push({
        code: "WALL_INVALID_ANGLE",
        message: `Stena "${wall.description}" má neplatný uhol.`,
      });
    }
  }

  if (walls.length >= 3) {
    const first = walls[0];
    const last = walls[walls.length - 1];

    if (first.startX !== last.endX || first.startY !== last.endY) {
      issues.push({
        code: "ROOM_NOT_CLOSED",
        message: "Miestnosť nie je uzavretá — prvý a posledný bod sa nezhodujú.",
      });
    }
  }

  return issues;
}

function round(value: number, decimals = 0): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}
