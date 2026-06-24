import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { centerToCabinetVisionPosition } from "./position.js";
import { resolveWallNumber } from "./wallMapping.js";
import { attachAssembliesToWalls } from "./assemblyAdapter.js";
import { extractModuleOptions } from "./optionExtractor.js";
import { convertProdboardToOrdx } from "../projectAdapter.js";
import { loadCatalogMap } from "../../catalog/catalogMap.js";
import { closePolygon, resolveRoomPoints } from "../room/roomResolver.js";
import { convertPointsToCVWalls } from "../../geometry/walls.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const samplesDir = join(__dirname, "..", "..", "..", "..", "dev", "samples");

function loadSample(name: string) {
  return JSON.parse(readFileSync(join(samplesDir, `${name}.json`), "utf8"));
}

function buildWallsFromJson(json: unknown) {
  const template = (json as { specification: { environment: { plan: { template: unknown; height: number } } } })
    .specification.environment.plan.template;
  const roomHeight = (json as { specification: { environment: { plan: { height: number } } } })
    .specification.environment.plan.height;
  const { points, wallNames } = resolveRoomPoints(template as Parameters<typeof resolveRoomPoints>[0]);
  const closed = closePolygon(points);
  return convertPointsToCVWalls({ points: closed, wallNames, roomHeight });
}

test("centerToCabinetVisionPosition — stred na ľavý dolný roh", () => {
  const position = centerToCabinetVisionPosition(
    { x: 1300, y: 490, z: 185 },
    { width: 600, height: 730, depth: 370 }
  );

  assert.deepEqual(position, { x: 1000, y: 125, z: 0 });
});

test("centerToCabinetVisionPosition — narysna pozícia nad soklom", () => {
  const position = centerToCabinetVisionPosition(
    { x: 1300, y: 490, z: 185 },
    { width: 600, height: 730, depth: 370 },
    125
  );

  assert.deepEqual(position, { x: 1000, y: 0, z: 0 });
});

test("resolveWallNumber — wall-B na stenu 2", () => {
  const walls = buildWallsFromJson(loadSample("jedna_skrinka"));
  assert.equal(resolveWallNumber("wall-B", 1, walls), 2);
});

test("resolveWallNumber — wall-A na stenu 1", () => {
  const walls = buildWallsFromJson(loadSample("jedna_skrinka_lava_stena"));
  assert.equal(resolveWallNumber("wall-A", 1, walls), 1);
});

test("extractModuleOptions — číta door_orientation a madlo", () => {
  const json = loadSample("jedna_skrinka_lava_stena_zmeny");
  const module = json.specification.modules.find(
    (item: { code?: string }) => item.code === "S-1DV-1P"
  );
  const options = extractModuleOptions(module);

  assert.equal(options.door_orientation, "left");
  assert.equal(options["handle.handle_select.orientation"], "vertical");
});

test("attachAssembliesToWalls — jedna skrinka na stene 2", () => {
  const json = loadSample("jedna_skrinka");
  const walls = buildWallsFromJson(json);
  attachAssembliesToWalls(walls, json);
  const catalog = loadCatalogMap().entries.find((entry) => entry.prodboard === "S-1DV-1P");

  const wall2 = walls.find((wall) => wall.number === 2);
  assert.ok(wall2);
  assert.equal(wall2.assemblies.length, 1);

  const assembly = wall2.assemblies[0];
  assert.equal(assembly.catalog, catalog?.catalog);
  assert.equal(assembly.name, catalog?.cvName);
  assert.equal(assembly.width, 600);
  assert.equal(assembly.height, 730);
  assert.equal(assembly.depth, 370);
  assert.equal(assembly.positionX, 1000);
  assert.equal(assembly.positionY, 0);
  assert.equal(assembly.positionZ, 0);
  assert.equal(assembly.toeHeight, 125);
  assert.equal(assembly.sections.length, 0);
});

test("attachAssembliesToWalls — zmena hlbky a strany dverí", () => {
  const json = loadSample("jedna_skrinka_lava_stena_zmeny");
  const walls = buildWallsFromJson(json);
  attachAssembliesToWalls(walls, json);

  const assembly = walls.flatMap((wall) => wall.assemblies)[0];
  assert.ok(assembly);
  assert.equal(assembly.depth, 570);
  assert.equal(assembly.positionX, 1800);
  assert.equal(assembly.sections.length, 0);
});

test("convertProdboardToOrdx — jedna skrinka obsahuje Assembly v ORDX", () => {
  const result = convertProdboardToOrdx(loadSample("jedna_skrinka"));
  assert.equal(result.success, true);
  const catalog = loadCatalogMap().entries.find((entry) => entry.prodboard === "S-1DV-1P");

  const ordx = result.ordx ?? "";
  assert.match(ordx, new RegExp(`<Catalog>${catalog?.catalog}<\\/Catalog>`));
  assert.match(ordx, new RegExp(`<Name>${catalog?.cvName}<\\/Name>`));
  assert.match(ordx, /<X>1000<\/X>/);
  assert.match(ordx, /<Y>0<\/Y>/);
  assert.match(ordx, /<BaseMaterialSchedules>/);
  assert.match(ordx, /<Standard>8685-BS-dub-bardolino-prirodny-DTD-18,2mm<\/Standard>/);
  assert.match(ordx, /<ToeHeight>125<\/ToeHeight>/);
  assert.doesNotMatch(ordx, /<Sections>/);
  assert.doesNotMatch(ordx, /<DefaultAssembly>/);
  assert.match(ordx, /<PullSchedule>Madlo-U09-R9-150<\/PullSchedule>/);
});

test("convertProdboardToOrdx — out.json exportuje materiál a textúru na skrinke", () => {
  const json = JSON.parse(
    readFileSync("c:/Users/skv4ro/Desktop/out.json", "utf8")
  );
  const result = convertProdboardToOrdx(json);
  assert.equal(result.success, true);

  const ordx = result.ordx ?? "";
  assert.match(ordx, /<Material>0344-BS-ceresna-DTD-18,2mm<\/Material>/);
  assert.match(ordx, /<Style>Horizontální textura<\/Style>/);
  assert.match(ordx, /<Y>0<\/Y>/);
  assert.match(ordx, /<ToeHeight>125<\/ToeHeight>/);
  assert.doesNotMatch(ordx, /<PullSchedule>UKW 7<\/PullSchedule>/);
  assert.doesNotMatch(ordx, /<Sections>/);
  assert.doesNotMatch(ordx, /<DefaultAssembly>/);
});

test("convertProdboardToOrdx — zmeny exportujú hĺbku bez sekcií", () => {
  const result = convertProdboardToOrdx(loadSample("jedna_skrinka_lava_stena_zmeny"));
  assert.equal(result.success, true);

  const ordx = result.ordx ?? "";
  assert.match(ordx, /<Depth>570<\/Depth>/);
  assert.match(ordx, /<X>1800<\/X>/);
  assert.match(ordx, /<Y>0<\/Y>/);
  assert.match(ordx, /<ToeHeight>125<\/ToeHeight>/);
  assert.doesNotMatch(ordx, /<Sections>/);
  assert.doesNotMatch(ordx, /<DefaultAssembly>/);
});

test("convertProdboardToOrdx — voliteľné nastavenia sokla", () => {
  const json = loadSample("jedna_skrinka");
  const result = convertProdboardToOrdx(json, {
    subtractToeFromPosition: false,
    addToeToHeight: true,
  });
  assert.equal(result.success, true);

  const ordx = result.ordx ?? "";
  assert.match(ordx, /<Y>125<\/Y>/);
  assert.match(ordx, /<Height>855<\/Height>/);
});
