import assert from "node:assert/strict";
import test from "node:test";
import { parseOptionJsonCode, resolveFinishes } from "../../catalog/finishMap.js";

const finishMap = {
  materials: [
    { prodboard: "0344 BS", cv: "0344-BS-ceresna-DTD-18,2mm" },
    { prodboard: "8685 BS", cv: "8685-BS-dub-bardolino-prirodny-DTD-18,2mm" },
  ],
  pulls: [{ prodboard: "UKW 7", cv: "UKW 7" }],
  textures: [{ prodboard: "y", cv: "Horizontální textura" }],
};

test("parseOptionJsonCode — JSON aj plain text", () => {
  assert.equal(parseOptionJsonCode('{"code":"0344 BS"}'), "0344 BS");
  assert.equal(parseOptionJsonCode("y"), "y");
});

test("resolveFinishes — materiál a textúra bez madla z door kódu", () => {
  const { finishes } = resolveFinishes({
    "door.decor": '{"code":"0344 BS"}',
    "door.texture": "y",
    door: '{"code":"DTDL01 Integrated UKW 7"}',
  }, finishMap);

  assert.equal(finishes.doorMaterial, "0344-BS-ceresna-DTD-18,2mm");
  assert.equal(finishes.doorStyle, "Horizontální textura");
  assert.equal(finishes.pullSchedule, undefined);
  assert.equal(finishes.caseMaterial, undefined);
});

test("resolveFinishes — materiál korpusu z mfc", () => {
  const { finishes } = resolveFinishes({
    mfc: '{"id":24012,"source":"materials","code":"8685 BS"}',
  }, finishMap);

  assert.equal(finishes.caseMaterial, "8685-BS-dub-bardolino-prirodny-DTD-18,2mm");
  assert.equal(finishes.doorMaterial, undefined);
});

test("resolveFinishes — klasické madlo z handle.handle_select", () => {
  const map = {
    ...finishMap,
    pulls: [{ prodboard: "Campana", cv: "Madlo-U09-R9-150" }],
  };

  const { finishes } = resolveFinishes({
    "handle.handle_select": '{"code":"Campana"}',
  }, map);

  assert.equal(finishes.pullSchedule, "Madlo-U09-R9-150");
});
