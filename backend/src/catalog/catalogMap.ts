import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ValidationIssue } from "../models/cvProject.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const mapPath = path.join(__dirname, "..", "..", "data", "catalog-map.json");

export interface CatalogMapEntry {
  prodboard: string;
  catalog: string;
  cvName: string;
}

export interface CatalogMapFile {
  defaultCatalog: string;
  entries: CatalogMapEntry[];
}

export interface ResolvedCatalogEntry {
  catalog: string;
  cvName: string;
}

function defaultMap(): CatalogMapFile {
  return {
    defaultCatalog: "OPC",
    entries: [],
  };
}

export function loadCatalogMap(): CatalogMapFile {
  if (!fs.existsSync(mapPath)) {
    return defaultMap();
  }

  const raw = JSON.parse(fs.readFileSync(mapPath, "utf8")) as CatalogMapFile;
  return {
    defaultCatalog: raw.defaultCatalog || "OPC",
    entries: Array.isArray(raw.entries) ? raw.entries : [],
  };
}

export function saveCatalogMap(map: CatalogMapFile): void {
  fs.mkdirSync(path.dirname(mapPath), { recursive: true });
  fs.writeFileSync(mapPath, `${JSON.stringify(map, null, 2)}\n`, "utf8");
}

export function resolveCatalogEntry(
  prodboardCode: string,
  map: CatalogMapFile
): { entry: ResolvedCatalogEntry | null; warning?: ValidationIssue } {
  const found = map.entries.find((entry) => entry.prodboard === prodboardCode);

  if (found) {
    return {
      entry: {
        catalog: found.catalog || map.defaultCatalog,
        cvName: found.cvName,
      },
    };
  }

  return {
    entry: null,
    warning: {
      code: "CATALOG_MAP_MISSING",
      message: `Chýba mapovanie katalógu pre "${prodboardCode}".`,
    },
  };
}
