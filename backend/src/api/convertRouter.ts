import { Router } from "express";
import multer from "multer";
import { convertProdboardToOrdx } from "../adapters/projectAdapter.js";
import { parseConvertOptions } from "../models/convertOptions.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

export const convertRouter = Router();

convertRouter.post("/convert", upload.single("file"), (req, res) => {
  let jsonData: unknown;

  try {
    if (req.file) {
      jsonData = JSON.parse(req.file.buffer.toString("utf8"));
    } else if (req.body && Object.keys(req.body).length > 0) {
      jsonData = req.body;
    } else {
      res.status(400).json({
        success: false,
        errors: [{ code: "NO_INPUT", message: "Nahraj JSON súbor alebo pošli JSON v tele požiadavky." }],
        warnings: [],
      });
      return;
    }
  } catch {
    res.status(400).json({
      success: false,
      errors: [{ code: "INVALID_JSON", message: "Súbor nie je platný JSON." }],
      warnings: [],
    });
    return;
  }

  const options = parseConvertOptions(req.body as Record<string, unknown>);
  const result = convertProdboardToOrdx(jsonData, options);

  if (!result.success || !result.ordx) {
    res.status(400).json({
      success: false,
      errors: result.errors,
      warnings: result.warnings,
    });
    return;
  }

  const fileName = sanitizeFileName(
    result.project?.job.name || "projekt"
  );

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${fileName}.ordx"`);
  res.setHeader("X-Conversion-Warnings", JSON.stringify(result.warnings));
  res.send(result.ordx);
});

function sanitizeFileName(name: string): string {
  return name.replace(/[^\w\- .]/g, "_").trim() || "projekt";
}
