import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { findToeHeight } from "./toekick.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const samplesDir = join(__dirname, "..", "..", "..", "..", "dev", "samples");

test("findToeHeight — nájde sokel cez inline base_line", () => {
  const json = JSON.parse(
    readFileSync(join(samplesDir, "jedna_skrinka.json"), "utf8")
  );
  const modules = json.specification.modules;
  const cabinet = modules.find((item: { code?: string }) => item.code === "S-1DV-1P");

  assert.equal(findToeHeight(cabinet, modules), 125);
});
