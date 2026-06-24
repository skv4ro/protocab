import type { Point } from "../models/cvProject.js";

export interface ProdboardPlanTemplate {
  id: string;
  rotation?: number;
  flip?: string[];
  params?: Record<string, number>;
  shape?: {
    points: Point[];
    indexes?: string[];
  };
  segments?: Array<{ visible?: boolean; decor?: unknown }>;
}

export interface ProdboardPlan {
  height?: number;
  template?: ProdboardPlanTemplate;
}

export interface ProdboardEnvironment {
  plan?: ProdboardPlan;
}

export interface ProdboardSpecification {
  environment?: ProdboardEnvironment;
}

export interface ProdboardHeader {
  number?: string;
  guid?: string;
  links?: Array<{ code?: string; url?: string }>;
}

export interface ProdboardOpcExport {
  header?: ProdboardHeader;
  specification?: ProdboardSpecification;
}

export interface ProdboardConstructorExport {
  number?: string;
  url?: string;
  customer?: {
    name?: string;
    phone?: string;
    email?: string;
  };
  plan?: {
    room?: {
      dimensions?: { x?: number; y?: number; z?: number };
    };
  };
}

export type ProdboardJson = ProdboardOpcExport | ProdboardConstructorExport;

export interface NormalizedProdboardProject {
  format: "opc" | "constructor";
  jobName: string;
  jobDescription: string;
  purchaseOrder: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  roomHeight: number;
  template: ProdboardPlanTemplate | null;
}

export function parseProdboardJson(data: unknown): NormalizedProdboardProject {
  if (!data || typeof data !== "object") {
    throw new Error("Neplatný JSON súbor.");
  }

  const json = data as ProdboardJson;

  if ("specification" in json && json.specification?.environment?.plan) {
    return normalizeOpcExport(json as ProdboardOpcExport);
  }

  if ("plan" in json && json.plan) {
    return normalizeConstructorExport(json as ProdboardConstructorExport);
  }

  throw new Error(
    "Nepodporovaný formát JSON. Očakáva sa OPC export (specification.environment.plan) alebo constructor export (plan)."
  );
}

function normalizeOpcExport(json: ProdboardOpcExport): NormalizedProdboardProject {
  const plan = json.specification?.environment?.plan;
  const editLink = json.header?.links?.find((link) => link.code === "edit")?.url ?? "";

  return {
    format: "opc",
    jobName: json.header?.number?.trim() || "Projekt",
    jobDescription: editLink,
    purchaseOrder: json.header?.guid || "",
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    roomHeight: plan?.height ?? 2800,
    template: plan?.template ?? null,
  };
}

function normalizeConstructorExport(json: ProdboardConstructorExport): NormalizedProdboardProject {
  return {
    format: "constructor",
    jobName: json.number?.trim() || "Projekt",
    jobDescription: json.url || "",
    purchaseOrder: String((json as { id?: number }).id ?? ""),
    customerName: json.customer?.name || "",
    customerPhone: json.customer?.phone || "",
    customerEmail: json.customer?.email || "",
    roomHeight: json.plan?.room?.dimensions?.y ?? 2800,
    template: null,
  };
}
