import { Router } from "express";
import {
  loadModifierMap,
  saveModifierMap,
  type ModifierMapEntry,
  type ModifierMapFile,
} from "../modifiers/modifierMap.js";

export const modifierRouter = Router();

modifierRouter.get("/modifier-map", (_req, res) => {
  res.json(loadModifierMap());
});

modifierRouter.put("/modifier-map", (req, res) => {
  const body = req.body as ModifierMapFile;

  if (!body || !Array.isArray(body.entries)) {
    res.status(400).json({
      success: false,
      message: "Neplatný formát mapy modifikátorov.",
    });
    return;
  }

  const entries: ModifierMapEntry[] = body.entries
    .filter((entry) => entry?.prodboard?.trim() && entry.values && typeof entry.values === "object")
    .map((entry) => ({
      prodboard: entry.prodboard.trim(),
      values: entry.values,
    }));

  const map: ModifierMapFile = { entries };
  saveModifierMap(map);
  res.json({ success: true, map });
});
