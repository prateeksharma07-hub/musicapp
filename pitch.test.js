import { PitchDetector } from "pitchy";
import test from "node:test";
import assert from "node:assert/strict";
test("McLeod detects synthetic vocal tones", () => {
  for (let rate of [44100, 48000])
    for (let f of [96, 130.81, 220, 440, 523.25]) {
      const [p, q] = PitchDetector.forFloat32Array(4096).findPitch(
        Float32Array.from(
          { length: 4096 },
          (_, i) => 0.3 * Math.sin((i * 2 * Math.PI * f) / rate),
        ),
        rate,
      );
      assert.ok(q > 0.9 && Math.abs(p - f) < 1);
    }
});
