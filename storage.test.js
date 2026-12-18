import "fake-indexeddb/auto";
import { take, unpack } from "./src/db.js";
import { initial } from "./src/core.js";
import test from "node:test";
import assert from "node:assert/strict";
test("restore recording and journal link without overwriting earlier audio", async () => {
  await take("one", new Blob(["old"]));
  const data = {
    version: 1,
    s: {
      ...initial,
      sessions: [{ clip: "one" }],
      log: { day: { attach: ["one"] } },
    },
    blobs: { one: "data:audio/webm;codecs=opus;base64,YWJj" },
  };
  const s = await unpack(new Blob([JSON.stringify(data)]));
  assert.equal(await (await take("one")).text(), "old");
  assert.equal(await (await take(s.sessions[0].clip)).text(), "abc");
  assert.equal(s.log.day.attach[0], s.sessions[0].clip);
});
test("reject broken backup", async () =>
  assert.rejects(unpack(new Blob(["{}"]))));
