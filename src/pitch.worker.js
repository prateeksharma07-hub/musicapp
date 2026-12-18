import { PitchDetector } from "pitchy";
class Voice extends AudioWorkletProcessor {
  constructor() {
    super();
    this.a = new Float32Array(4096);
    this.k = 0;
    this.det = PitchDetector.forFloat32Array(4096);
  }
  process(inputs) {
    const b = inputs[0]?.[0];
    if (!b) return true;
    this.a.set(b, this.k);
    this.k += b.length;
    if (this.k === 4096) {
      let sum = 0;
      for (const x of this.a) sum += x * x;
      const db = 10 * Math.log10(sum / 4096 + 1e-12);
      let [f, q] = db > -85 ? this.det.findPitch(this.a, sampleRate) : [0, 0];
      this.port.postMessage({
        db,
        f: q > 0.9 && f >= 65 && f <= 1200 ? f : null,
      });
      this.a.copyWithin(0, 2048);
      this.k = 2048;
    }
    return true;
  }
}
registerProcessor("voice-meter", Voice);
