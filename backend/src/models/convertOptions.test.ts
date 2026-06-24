import assert from "node:assert/strict";
import test from "node:test";
import { DEFAULT_CONVERT_OPTIONS, parseConvertOptions } from "./convertOptions.js";

test("parseConvertOptions — predvolené hodnoty", () => {
  assert.deepEqual(parseConvertOptions(undefined), DEFAULT_CONVERT_OPTIONS);
  assert.deepEqual(parseConvertOptions({}), DEFAULT_CONVERT_OPTIONS);
});

test("parseConvertOptions — číta boolean z reťazca", () => {
  assert.deepEqual(
    parseConvertOptions({
      subtractToeFromPosition: "false",
      addToeToHeight: "true",
    }),
    {
      subtractToeFromPosition: false,
      addToeToHeight: true,
    }
  );
});
