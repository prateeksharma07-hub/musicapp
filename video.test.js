import test from "node:test";
import assert from "node:assert/strict";
import { videoId } from "./src/video.js";
test("YouTube links", () => {
  for (const p of [
    "youtu.be/",
    "www.youtube.com/watch?v=",
    "youtube.com/shorts/",
  ])
    assert.equal(videoId("https://" + p + "MJyKN-8UncM"), "MJyKN-8UncM");
  assert.ok(!videoId("https://bad.com/watch?v=MJyKN-8UncM"));
});
