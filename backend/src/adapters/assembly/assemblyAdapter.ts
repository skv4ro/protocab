import { loadCatalogMap, resolveCatalogEntry } from "../../catalog/catalogMap.js";
import { loadFinishMap, resolveFinishes } from "../../catalog/finishMap.js";
import type { CVAssembly, CVWall, ValidationIssue } from "../../models/cvProject.js";
import type { ConvertOptions } from "../../models/convertOptions.js";
import { DEFAULT_CONVERT_OPTIONS } from "../../models/convertOptions.js";
import { centerToCabinetVisionPosition } from "./position.js";
import { extractModuleOptions } from "./optionExtractor.js";
import { findToeHeight } from "./toekick.js";
import { resolveWallNumber } from "./wallMapping.js";

interface ProdboardModule {
  code?: string;
  index?: number;
  type?: string;
  isSystem?: boolean;
  moduleUuid?: string;
  physicalSize?: { x?: number; y?: number; z?: number };
  moduleSize?: { x?: number; y?: number; z?: number };
  position?: {
    cs?: string;
    center?: { x?: number; y?: number; z?: number };
  };
  design?: {
    injectedTo?: unknown[];
  };
  options?: unknown[];
  inline?: unknown[];
}

const SKIP_CODES = new Set(["worktop", "toekick", "plinth"]);

export function attachAssembliesToWalls(
  walls: CVWall[],
  rawData: unknown,
  options: ConvertOptions = DEFAULT_CONVERT_OPTIONS
): ValidationIssue[] {
  const warnings: ValidationIssue[] = [];
  const modules = extractModules(rawData);
  const catalogMap = loadCatalogMap();
  const finishMap = loadFinishMap();

  for (const wall of walls) {
    wall.assemblies = [];
  }

  for (const module of modules) {
    if (!shouldExportModule(module)) {
      continue;
    }

    const prodboardCode = module.code?.trim();
    if (!prodboardCode) {
      warnings.push({
        code: "MODULE_MISSING_CODE",
        message: "Modul bez kódu bol preskočený.",
      });
      continue;
    }

    const wallNumber = resolveWallNumber(
      module.position?.cs,
      module.index,
      walls
    );

    if (!wallNumber) {
      warnings.push({
        code: "MODULE_WALL_NOT_FOUND",
        message: `Modul "${prodboardCode}" nemá platnú stenu (${module.position?.cs ?? "bez cs"}).`,
      });
      continue;
    }

    const wall = walls.find((item) => item.number === wallNumber);
    if (!wall) {
      continue;
    }

    const resolved = resolveCatalogEntry(prodboardCode, catalogMap);
    if (!resolved.entry) {
      if (resolved.warning) {
        warnings.push(resolved.warning);
      }
      continue;
    }

    const size = readModuleSize(module);
    const center = module.position?.center;
    if (!center || center.x === undefined || center.y === undefined || center.z === undefined) {
      warnings.push({
        code: "MODULE_MISSING_POSITION",
        message: `Modul "${prodboardCode}" nemá pozíciu.`,
      });
      continue;
    }

    const toeHeight = findToeHeight(module, modules);
    const toeOffset = options.subtractToeFromPosition ? (toeHeight ?? 0) : 0;
    const position = centerToCabinetVisionPosition(
      { x: center.x, y: center.y, z: center.z },
      size,
      toeOffset
    );

    const exportHeight =
      options.addToeToHeight && toeHeight
        ? size.height + toeHeight
        : size.height;

    const moduleOptions = extractModuleOptions(module);
    const { finishes, warnings: finishWarnings } = resolveFinishes(moduleOptions, finishMap);
    warnings.push(...finishWarnings);

    const assembly: CVAssembly = {
      catalog: resolved.entry.catalog,
      name: resolved.entry.cvName,
      description: resolved.entry.cvName,
      width: size.width,
      height: exportHeight,
      depth: size.depth,
      positionX: position.x,
      positionY: position.y,
      positionZ: position.z,
      sections: [],
      outputModifications: false,
      doorMaterial: finishes.doorMaterial,
      doorStyle: finishes.doorStyle,
      pullSchedule: finishes.pullSchedule,
      caseMaterial: finishes.caseMaterial,
      toeHeight,
    };

    wall.assemblies.push(assembly);
  }

  return warnings;
}

function extractModules(rawData: unknown): ProdboardModule[] {
  if (!rawData || typeof rawData !== "object") {
    return [];
  }

  const specification = (rawData as { specification?: { modules?: ProdboardModule[] } }).specification;
  return specification?.modules ?? [];
}

function shouldExportModule(module: ProdboardModule): boolean {
  if (module.type && module.type !== "module") {
    return false;
  }

  if (module.isSystem) {
    return false;
  }

  if (module.design?.injectedTo?.length) {
    return false;
  }

  const cs = module.position?.cs ?? "";
  if (!cs.toLowerCase().startsWith("wall-")) {
    return false;
  }

  const code = module.code?.toLowerCase() ?? "";
  if (SKIP_CODES.has(code)) {
    return false;
  }

  return true;
}

function readModuleSize(module: ProdboardModule) {
  const size = module.physicalSize ?? module.moduleSize ?? {};
  return {
    width: size.x ?? 0,
    height: size.y ?? 0,
    depth: size.z ?? 0,
  };
}
