export interface Point {
  x: number;
  y: number;
}

export interface CVParameter {
  name: string;
  type: string;
  value: string;
  description?: string;
}

export interface CVAssemblyPulls {
  offsetVertical?: number;
  rotatePull?: boolean;
}

export interface CVInteriorOpen {
  type?: string;
  split?: CVInteriorSplit;
}

export interface CVInteriorSplit {
  direction: "h" | "v";
  splitType?: string;
  position?: number;
  relative?: string;
  open1: CVInteriorOpen;
  open2: CVInteriorOpen;
}

export interface CVAssemblySection {
  side: number;
  type: string;
  faceType?: string;
  hinge?: string;
  pulls?: CVAssemblyPulls;
  interiorSplit?: CVInteriorSplit;
}

export interface CVAssembly {
  catalog: string;
  name: string;
  description: string;
  width: number;
  height: number;
  depth: number;
  positionX: number;
  positionY: number;
  positionZ: number;
  sections: CVAssemblySection[];
  outputModifications: boolean;
  doorMaterial?: string;
  doorStyle?: string;
  pullSchedule?: string;
  caseMaterial?: string;
  toeHeight?: number;
}

export interface CVWall {
  number: number;
  description: string;
  leftWallNumber: number;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  angle: number;
  length: number;
  height: number;
  thick: number;
  soffit: number;
  vaultHeight: number;
  assemblies: CVAssembly[];
}

export interface CVRoom {
  name: string;
  description: string;
  height: number;
  walls: CVWall[];
}

export interface CVJob {
  name: string;
  description: string;
  purchaseOrder: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
}

export interface CVProject {
  created: string;
  unit: "mm";
  job: CVJob;
  rooms: CVRoom[];
}

export interface ValidationIssue {
  code: string;
  message: string;
}

export interface ConvertResult {
  success: boolean;
  project?: CVProject;
  ordx?: string;
  errors: ValidationIssue[];
  warnings: ValidationIssue[];
}
