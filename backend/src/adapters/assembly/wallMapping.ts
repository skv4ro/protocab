import type { CVWall } from "../../models/cvProject.js";

export function resolveWallNumber(
  wallRef: string | undefined,
  moduleIndex: number | undefined,
  walls: CVWall[]
): number | null {
  const label = parseWallLabel(wallRef);
  if (label) {
    const byDescription = walls.find(
      (wall) => wall.description.toLowerCase() === label.toLowerCase()
    );
    if (byDescription) {
      return byDescription.number;
    }

    const letterIndex = label.charCodeAt(0) - "A".charCodeAt(0);
    if (letterIndex >= 0 && letterIndex < walls.length) {
      return walls[letterIndex].number;
    }
  }

  if (moduleIndex && moduleIndex >= 1 && moduleIndex <= walls.length) {
    return moduleIndex;
  }

  return null;
}

function parseWallLabel(wallRef?: string): string | null {
  if (!wallRef) {
    return null;
  }

  const match = wallRef.match(/^wall-(.+)$/i);
  return match?.[1] ?? null;
}
