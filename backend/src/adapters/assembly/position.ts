export interface ModuleDimensions {
  width: number;
  height: number;
  depth: number;
}

export interface ModuleCenter {
  x: number;
  y: number;
  z: number;
}

export function centerToCabinetVisionPosition(
  center: ModuleCenter,
  size: ModuleDimensions,
  toeHeight = 0
): { x: number; y: number; z: number } {
  const carcassBottom = center.y - size.height / 2;

  return {
    x: normalizeZero(round(center.x - size.width / 2)),
    y: normalizeZero(round(carcassBottom - toeHeight)),
    z: normalizeZero(round(center.z - size.depth / 2)),
  };
}

function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value;
}

function round(value: number): number {
  return Math.round(value);
}
