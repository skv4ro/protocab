import { Router } from "express";
import {
  loadFinishMap,
  saveFinishMap,
  type FinishMapEntry,
  type FinishMapFile,
} from "../catalog/finishMap.js";

export const finishRouter = Router();

finishRouter.get("/finish-map", (_req, res) => {
  res.json(loadFinishMap());
});

finishRouter.put("/finish-map", (req, res) => {
  const body = req.body as FinishMapFile;

  if (!body || !Array.isArray(body.materials) || !Array.isArray(body.pulls) || !Array.isArray(body.textures)) {
    res.status(400).json({
      success: false,
      message: "Neplatný formát mapy povrchov.",
    });
    return;
  }

  const normalize = (entries: FinishMapEntry[]) =>
    entries
      .filter((entry) => entry?.prodboard?.trim() && entry?.cv?.trim())
      .map((entry) => ({
        prodboard: entry.prodboard.trim(),
        cv: entry.cv.trim(),
      }));

  const map: FinishMapFile = {
    materials: normalize(body.materials),
    pulls: normalize(body.pulls),
    textures: normalize(body.textures),
  };

  saveFinishMap(map);
  res.json({ success: true, map });
});
