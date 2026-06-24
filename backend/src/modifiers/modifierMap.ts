import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CVAssemblyPulls } from "../models/cvProject.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mapPath = path.join(__dirname, "..", "..", "data", "modifier-map.json");

export interface ModifierValueMapping {
  doorHinge?: string;
  pullOffsetVertical?: number;
  rotatePull?: boolean;
}

export interface ModifierMapEntry {
  prodboard: string;
  values: Record<string, ModifierValueMapping>;
}

export interface ModifierMapFile {
  entries: ModifierMapEntry[];
}

export interface ResolvedModifiers {
  doorHinge?: string;
  pulls?: CVAssemblyPulls;
}

export function loadModifierMap(): ModifierMapFile {
  if (!fs.existsSync(mapPath)) {
    return { entries: [] };
  }

  const raw = JSON.parse(fs.readFileSync(mapPath, "utf8")) as ModifierMapFile;
  return {
    entries: Array.isArray(raw.entries) ? raw.entries : [],
  };
}

export function saveModifierMap(map: ModifierMapFile): void {
  fs.mkdirSync(path.dirname(mapPath), { recursive: true });
  fs.writeFileSync(mapPath, `${JSON.stringify(map, null, 2)}\n`, "utf8");
}

export function resolveModifiers(
  options: Record<string, string>,
  map: ModifierMapFile
): ResolvedModifiers {
  const result: ResolvedModifiers = {};
  let pulls: CVAssemblyPulls | undefined;

  for (const entry of map.entries) {
    const prodboardValue = options[entry.prodboard];
    if (!prodboardValue) {
      continue;
    }

    const mapping = entry.values[prodboardValue];
    if (!mapping) {
      continue;
    }

    if (mapping.doorHinge) {
      result.doorHinge = mapping.doorHinge;
    }

    if (mapping.pullOffsetVertical !== undefined || mapping.rotatePull) {
      pulls = {
        ...pulls,
        ...(mapping.pullOffsetVertical !== undefined
          ? { offsetVertical: mapping.pullOffsetVertical }
          : {}),
        ...(mapping.rotatePull ? { rotatePull: true } : {}),
      };
    }
  }

  if (pulls) {
    result.pulls = pulls;
  }

  return result;
}
