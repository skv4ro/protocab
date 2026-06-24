import { Router } from "express";
import {
  loadCatalogMap,
  saveCatalogMap,
  type CatalogMapEntry,
  type CatalogMapFile,
} from "../catalog/catalogMap.js";

export const catalogRouter = Router();

catalogRouter.get("/catalog-map", (_req, res) => {
  res.json(loadCatalogMap());
});

catalogRouter.put("/catalog-map", (req, res) => {
  const body = req.body as CatalogMapFile;

  if (!body || !Array.isArray(body.entries)) {
    res.status(400).json({
      success: false,
      message: "Neplatný formát mapy katalógu.",
    });
    return;
  }

  const entries: CatalogMapEntry[] = body.entries
    .filter((entry) => entry?.prodboard?.trim() && entry?.cvName?.trim())
    .map((entry) => ({
      prodboard: entry.prodboard.trim(),
      catalog: entry.catalog?.trim() || body.defaultCatalog || "OPC",
      cvName: entry.cvName.trim(),
    }));

  const map: CatalogMapFile = {
    defaultCatalog: body.defaultCatalog?.trim() || "OPC",
    entries,
  };

  saveCatalogMap(map);
  res.json({ success: true, map });
});
