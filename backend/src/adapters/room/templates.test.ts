import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { closePolygon, resolveRoomPoints } from "./roomResolver.js";
import { convertPointsToCVWalls } from "../../geometry/walls.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const samplesDir = join(__dirname, "..", "..", "..", "..", "dev", "empty_rooms");

function loadSample(name: string) {
  const json = JSON.parse(readFileSync(join(samplesDir, `${name}.json`), "utf8"));
  return json.specification.environment.plan.template;
}

function getWalls(name: string) {
  const template = loadSample(name);
  const { points, wallNames } = resolveRoomPoints(template);
  const closed = closePolygon(points);
  const walls = convertPointsToCVWalls({
    points: closed,
    wallNames,
    roomHeight: 2800,
  });

  return { template, walls };
}

function wallLengths(name: string): number[] {
  return getWalls(name).walls.map((wall) => Math.round(wall.length));
}

test("rect — 4 steny", () => {
  assert.deepEqual(wallLengths("rect"), [3500, 4000, 3500, 4000]);
});

test("plane — rovnaké ako rect", () => {
  assert.deepEqual(wallLengths("plane"), [3500, 4000, 3500, 4000]);
});

test("quoter — zárez vpravo hore", () => {
  assert.deepEqual(wallLengths("quoter"), [3500, 3000, 600, 1000, 2900, 4000]);
});

test("facet — skosený roh vpravo hore", () => {
  const lengths = wallLengths("corner_facet");
  assert.equal(lengths[0], 3500);
  assert.equal(lengths[1], 2834);
  assert.equal(lengths[2], 2334);
  assert.equal(lengths[4], 4000);
});

test("double_facet — horný lomený výklenok", () => {
  const lengths = wallLengths("double_facet");
  assert.equal(lengths[0], 3000);
  assert.equal(lengths[1], 1649);
  assert.equal(lengths[2], 1668);
  assert.equal(lengths[3], 1649);
  assert.equal(lengths[4], 3000);
  assert.equal(lengths[5], 4000);
});

test("complex — horný lomený výklenok s AB' a BC'", () => {
  const lengths = wallLengths("complex");
  assert.deepEqual(lengths, [3500, 600, 1649, 1668, 1649, 600, 3500, 5200]);
});

test("side_quoter — horný obdĺžnikový výklenok", () => {
  const lengths = wallLengths("side_quoter");
  assert.deepEqual(lengths, [3500, 1000, 600, 2000, 600, 1000, 3500, 4000]);
});

test("double_quoter — horný obdĺžnikový výklenok", () => {
  const lengths = wallLengths("double_quoter");
  assert.deepEqual(lengths, [2900, 1000, 500, 2000, 500, 1000, 2900, 4000]);
});

test("lines — vlastné názvy stien", () => {
  const { walls } = getWalls("lines");
  assert.equal(walls.length, 4);
  assert.deepEqual(walls.map((wall) => wall.description), ["A", "B", "C", "D"]);
});

test("prvá stena je vždy ľavá (a)", () => {
  const samples = [
    "rect",
    "quoter",
    "corner_facet",
    "double_facet",
    "complex",
    "side_quoter",
    "double_quoter",
  ];

  for (const sample of samples) {
    const { walls, template } = getWalls(sample);
    assert.equal(walls[0].length, template.params.a, `${sample}: ľavá stena`);
    assert.equal(walls[0].startX, 0, `${sample}: startX`);
    assert.equal(walls[0].endX, 0, `${sample}: endX`);
  }
});

test("všetky vzorky sú uzavreté", () => {
  const samples = [
    "rect",
    "plane",
    "quoter",
    "corner_facet",
    "double_facet",
    "complex",
    "side_quoter",
    "double_quoter",
    "lines",
  ];

  for (const sample of samples) {
    const { walls } = getWalls(sample);
    assert.ok(walls.length >= 3, `${sample}: málo stien`);
    assert.equal(walls[walls.length - 1].endX, walls[0].startX, `${sample}: nie je uzavretá`);
    assert.equal(walls[walls.length - 1].endY, walls[0].startY, `${sample}: nie je uzavretá`);
  }
});
