import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ValidationIssue } from "../models/cvProject.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mapPath = path.join(__dirname, "..", "..", "data", "finish-map.json");

export interface FinishMapEntry {
  prodboard: string;
  cv: string;
}

export interface FinishMapFile {
  materials: FinishMapEntry[];
  pulls: FinishMapEntry[];
  textures: FinishMapEntry[];
}

export interface ResolvedFinishes {
  doorMaterial?: string;
  doorStyle?: string;
  pullSchedule?: string;
  caseMaterial?: string;
}

function defaultMap(): FinishMapFile {
  return { materials: [], pulls: [], textures: [] };
}

function mergeMaterials(
  primary: FinishMapEntry[],
  extra: FinishMapEntry[]
): FinishMapEntry[] {
  const merged = [...primary];
  for (const entry of extra) {
    if (!merged.some((item) => item.prodboard === entry.prodboard)) {
      merged.push(entry);
    }
  }
  return merged;
}

export function loadFinishMap(): FinishMapFile {
  if (!fs.existsSync(mapPath)) {
    return defaultMap();
  }

  const raw = JSON.parse(fs.readFileSync(mapPath, "utf8")) as FinishMapFile & {
    doorMaterials?: FinishMapEntry[];
    caseMaterials?: FinishMapEntry[];
  };

  const legacyMaterials = Array.isArray(raw.materials)
    ? raw.materials
    : Array.isArray(raw.doorMaterials)
      ? raw.doorMaterials
      : [];

  return {
    materials: mergeMaterials(
      legacyMaterials,
      Array.isArray(raw.caseMaterials) ? raw.caseMaterials : []
    ),
    pulls: Array.isArray(raw.pulls) ? raw.pulls : [],
    textures: Array.isArray(raw.textures) ? raw.textures : [],
  };
}

export function saveFinishMap(map: FinishMapFile): void {
  fs.mkdirSync(path.dirname(mapPath), { recursive: true });
  const payload = {
    materials: map.materials,
    pulls: map.pulls,
    textures: map.textures,
  };
  fs.writeFileSync(mapPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

function mapEntry(
  entries: FinishMapEntry[],
  prodboard: string,
  label: string
): { cv?: string; warning?: ValidationIssue } {
  const found = entries.find((entry) => entry.prodboard === prodboard);
  if (found) {
    return { cv: found.cv };
  }

  return {
    warning: {
      code: "FINISH_MAP_MISSING",
      message: `Chýba mapovanie ${label} pre "${prodboard}".`,
    },
  };
}

export function parseOptionJsonCode(value: string | undefined): string | null {
  if (!value?.trim()) {
    return null;
  }

  try {
    const parsed = JSON.parse(value) as { code?: string };
    return parsed.code?.trim() ?? null;
  } catch {
    return value.trim();
  }
}

export function resolveFinishes(
  options: Record<string, string>,
  map: FinishMapFile
): { finishes: ResolvedFinishes; warnings: ValidationIssue[] } {
  const warnings: ValidationIssue[] = [];
  const finishes: ResolvedFinishes = {};

  const decorCode = parseOptionJsonCode(options["door.decor"]);
  if (decorCode) {
    const resolved = mapEntry(map.materials, decorCode, "materiálu");
    if (resolved.cv) {
      finishes.doorMaterial = resolved.cv;
    } else if (resolved.warning) {
      warnings.push(resolved.warning);
    }
  }

  const caseCode = parseOptionJsonCode(options.mfc);
  if (caseCode) {
    const resolved = mapEntry(map.materials, caseCode, "materiálu");
    if (resolved.cv) {
      finishes.caseMaterial = resolved.cv;
    } else if (resolved.warning) {
      warnings.push(resolved.warning);
    }
  }

  const textureValue = options["door.texture"]?.trim();
  if (textureValue) {
    const resolved = mapEntry(map.textures, textureValue, "textúry");
    if (resolved.cv) {
      finishes.doorStyle = resolved.cv;
    } else if (resolved.warning) {
      warnings.push(resolved.warning);
    }
  }

  const pullCode = resolvePullProdboardCode(options);
  if (pullCode) {
    const resolved = mapEntry(map.pulls, pullCode, "madla");
    if (resolved.cv) {
      finishes.pullSchedule = resolved.cv;
    } else if (resolved.warning) {
      warnings.push(resolved.warning);
    }
  }

  return { finishes, warnings };
}

function resolvePullProdboardCode(options: Record<string, string>): string | null {
  return parseOptionJsonCode(options["handle.handle_select"]);
}
