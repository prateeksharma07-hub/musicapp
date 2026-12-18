import { plan, drills, taal } from "./src/course.js";
import test from "node:test";
import assert from "node:assert/strict";
test("90 one-hour plans", () => {
  for (let d = 1; d <= 90; d++) {
    const p = plan(d);
    assert.ok(p.task && drills[p.id]);
    assert.equal(
      p.blocks.reduce((a, b) => a + b[0], 0),
      60,
    );
  }
});
test("taal counts", () =>
  assert.deepEqual(
    Object.values(taal).map((a) => a.length),
    [0, 16, 8, 6],
  ));
