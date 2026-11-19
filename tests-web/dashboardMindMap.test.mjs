import assert from "node:assert/strict";
import test from "node:test";
import { buildMindMapCurve } from "../src/services/dashboardMindMap.ts";

test("builds a smooth horizontal curve for a desktop navigation branch", () => {
  assert.equal(
    buildMindMapCurve({ x: 120, y: 80 }, { x: 360, y: 160 }, "horizontal"),
    "M 120 80 C 240 80, 240 160, 360 160",
  );
});

test("builds a smooth vertical curve for a narrow navigation branch", () => {
  assert.equal(
    buildMindMapCurve({ x: 120, y: 80 }, { x: 180, y: 240 }, "vertical"),
    "M 120 80 C 120 160, 180 160, 180 240",
  );
});
