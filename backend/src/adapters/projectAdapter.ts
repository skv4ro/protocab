import { attachAssembliesToWalls } from "./assembly/assemblyAdapter.js";
import { closePolygon, resolveRoomPoints } from "./room/roomResolver.js";
import { convertPointsToCVWalls, validateWalls } from "../geometry/walls.js";
import type { ConvertResult, CVProject } from "../models/cvProject.js";
import type { ConvertOptions } from "../models/convertOptions.js";
import { DEFAULT_CONVERT_OPTIONS } from "../models/convertOptions.js";
import { parseProdboardJson, type NormalizedProdboardProject } from "../parser/prodboard.js";
import { renderOrdx } from "../renderer/ordxRenderer.js";

export function convertProdboardToOrdx(
  data: unknown,
  options: ConvertOptions = DEFAULT_CONVERT_OPTIONS
): ConvertResult {
  const errors: ConvertResult["errors"] = [];
  const warnings: ConvertResult["warnings"] = [];

  let projectData: NormalizedProdboardProject;

  try {
    projectData = parseProdboardJson(data);
  } catch (error) {
    return {
      success: false,
      errors: [{
        code: "INVALID_JSON",
        message: error instanceof Error ? error.message : "Neplatný JSON.",
      }],
      warnings,
    };
  }

  if (projectData.format === "constructor" && !projectData.template) {
    return {
      success: false,
      errors: [{
        code: "UNSUPPORTED_FORMAT",
        message: "Constructor export zatiaľ neobsahuje geometriu miestnosti. Použi OPC export so specification.environment.plan.",
      }],
      warnings,
    };
  }

  if (!projectData.template) {
    return {
      success: false,
      errors: [{
        code: "MISSING_TEMPLATE",
        message: "V JSON chýba definícia miestnosti (plan.template).",
      }],
      warnings,
    };
  }

  let points;
  let wallNames: string[];

  try {
    const resolved = resolveRoomPoints(projectData.template);
    points = closePolygon(resolved.points);
    wallNames = resolved.wallNames;
  } catch (error) {
    return {
      success: false,
      errors: [{
        code: "ROOM_RESOLVE_FAILED",
        message: error instanceof Error ? error.message : "Nepodarilo sa vytvoriť geometriu miestnosti.",
      }],
      warnings,
    };
  }

  const walls = convertPointsToCVWalls({
    points,
    wallNames,
    roomHeight: projectData.roomHeight,
  });

  const wallErrors = validateWalls(walls);
  if (wallErrors.length > 0) {
    return {
      success: false,
      errors: wallErrors,
      warnings,
    };
  }

  const assemblyWarnings = attachAssembliesToWalls(walls, data, options);
  warnings.push(...assemblyWarnings);

  const now = new Date();
  const created = `${String(now.getDate()).padStart(2, "0")}.${String(now.getMonth() + 1).padStart(2, "0")}.${now.getFullYear()} ${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;

  const project: CVProject = {
    created,
    unit: "mm",
    job: {
      name: projectData.jobName,
      description: projectData.jobDescription,
      purchaseOrder: projectData.purchaseOrder,
      customerName: projectData.customerName,
      customerPhone: projectData.customerPhone,
      customerEmail: projectData.customerEmail,
    },
    rooms: [{
      name: "Room 1",
      description: "Room",
      height: projectData.roomHeight,
      walls,
    }],
  };

  const ordx = renderOrdx(project);

  return {
    success: true,
    project,
    ordx,
    errors,
    warnings,
  };
}
