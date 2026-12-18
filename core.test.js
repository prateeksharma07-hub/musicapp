import test from "node:test";
import assert from "node:assert/strict";
import { sw, identify, hz, streak, date } from "./src/core.js";
test("all chromatic notes relative to a fine-tuned Sa", () =>
  sw.forEach((x, i) => {
    let p = identify(hz(48.22 + i), 48.22);
    assert.equal(p.swar, x);
    assert.ok(Math.abs(p.cents) < 1);
  }));
test("streak uses distinct local days", () =>
  assert.equal(
    streak({
      sessions: [0, 0, -1, -3].map((n) => ({ date: date(n), sec: 10 })),
    }),
    2,
  ));
