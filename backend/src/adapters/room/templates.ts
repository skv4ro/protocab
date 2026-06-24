import type { Point } from "../../models/cvProject.js";

type TemplateBuilder = (params: Record<string, number>) => Point[];

function p(x: number, y: number): Point {
  return { x, y };
}

function param(params: Record<string, number>, key: string): number {
  const value = params[key];
  if (value === undefined || !Number.isFinite(value)) {
    throw new Error(`Chýba parameter miestnosti "${key}".`);
  }
  return value;
}

function diagonalOffset(length: number): number {
  return length / Math.SQRT2;
}

/** Obdĺžniková miestnosť — A vľavo, B hore, C vpravo, D dole */
const rect: TemplateBuilder = (params) => {
  const a = param(params, "a");
  const b = param(params, "b");

  return [
    p(0, a),
    p(0, 0),
    p(b, 0),
    p(b, a),
  ];
};

/**
 * Corner quoter — L-miestnosť so zárezom vpravo hore.
 * a=ľavá, b=horná ľavá, c=pravá, d=spodná
 */
const quoter: TemplateBuilder = (params) => {
  const a = param(params, "a");
  const b = param(params, "b");
  const c = param(params, "c");
  const d = param(params, "d");

  return [
    p(0, a),
    p(0, 0),
    p(b, 0),
    p(b, a - c),
    p(d, a - c),
    p(d, a),
  ];
};

/** Corner facet — skosený roh vpravo hore */
const facet: TemplateBuilder = (params) => {
  const a = param(params, "a");
  const b = param(params, "b");
  const c = param(params, "c");
  const d = param(params, "d");

  const y = Math.sqrt(c * c - (d - b) ** 2);
  if (!Number.isFinite(y)) {
    throw new Error("Neplatné rozmery pre facet — skosená stena sa nezmestí.");
  }

  return [
    p(0, a),
    p(0, 0),
    p(b, 0),
    p(d, y),
    p(d, a),
  ];
};

/** Double facet — obdĺžnik s horným lomeným výklenkom (AB, B, BC) */
const doubleFacet: TemplateBuilder = (params) => {
  const a = param(params, "a");
  const b = param(params, "b");
  const ab = param(params, "ab");
  const bc = param(params, "bc");

  const abDx = diagonalOffset(ab);
  const abDy = diagonalOffset(ab);
  const bcDx = diagonalOffset(bc);
  const width = abDx + b + bcDx;

  return [
    p(0, a),
    p(0, 0),
    p(abDx, -abDy),
    p(abDx + b, -abDy),
    p(width, 0),
    p(width, a),
  ];
};

/** Obdĺžnik s obdĺžnikovým výklenkom hore (Side quoter / Double quoter) */
const topBayRoom: TemplateBuilder = (params) => {
  const a = param(params, "a");
  const ab1 = param(params, "ab1");
  const ab2 = param(params, "ab2");
  const b = param(params, "b");
  const bc2 = param(params, "bc2");
  const width = ab1 + b + bc2;

  return [
    p(0, a),
    p(0, 0),
    p(ab1, 0),
    p(ab1, -ab2),
    p(ab1 + b, -ab2),
    p(ab1 + b, 0),
    p(width, 0),
    p(width, a),
  ];
};

/** Complex — obdĺžnik s lomeným výklenkom hore vrátane rovných úsekov AB' a BC' */
const complex: TemplateBuilder = (params) => {
  const a = param(params, "a");
  const ab1 = param(params, "ab1");
  const ab = param(params, "ab");
  const b = param(params, "b");
  const bc = param(params, "bc");
  const bc1 = param(params, "bc1");

  const abDx = diagonalOffset(ab);
  const abDy = diagonalOffset(ab);
  const bcDx = diagonalOffset(bc);
  const width = ab1 + abDx + b + bcDx + bc1;

  return [
    p(0, a),
    p(0, 0),
    p(ab1, 0),
    p(ab1 + abDx, -abDy),
    p(ab1 + abDx + b, -abDy),
    p(ab1 + abDx + b + bcDx, 0),
    p(width, 0),
    p(width, a),
  ];
};

export const templateBuilders: Record<string, TemplateBuilder> = {
  rect,
  plane: rect,
  quoter,
  facet,
  double_facet: doubleFacet,
  side_quoter: topBayRoom,
  double_quoter: topBayRoom,
  complex,
};
