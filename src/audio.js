import { hz } from "./core";
let ctx, bus, loop;
export const strikes = [-10000, -10000, -10000, -10000];
export function audio() {
  if (!ctx) {
    ctx = new AudioContext();
    const comp = ctx.createDynamicsCompressor();
    comp.connect(ctx.destination);
    bus = ctx.createGain();
    bus.connect(comp);
  }
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}
export function tone(
  f,
  d = 0.9,
  v = 0.12,
  pluck = false,
  shine = 0.4,
  drum = false,
) {
  const c = audio(),
    t = c.currentTime;
  for (let k = 1; k <= (pluck ? 12 : 2); k++) {
    const o = c.createOscillator(),
      g = c.createGain();
    o.frequency.value = f * k;
    if (drum) o.frequency.setTargetAtTime(f * k * 0.64, t, 0.034);
    if (pluck) {
      const l = c.createOscillator(),
        a = c.createGain();
      l.frequency.value = 2.2 + k * 0.31;
      a.gain.value = shine * k * 1.4;
      l.connect(a).connect(o.detune);
      l.start();
      l.stop(t + d);
    }
    const peak =
      v *
      (pluck
        ? (1 + shine * Math.sin(k * 1.2) * 0.6) / k ** 0.97
        : k === 1
          ? 1
          : 0.19);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + 0.009);
    g.gain.exponentialRampToValueAtTime(0.000001, t + d);
    o.connect(g).connect(pluck ? bus : c.destination);
    o.start();
    o.stop(t + d + 0.02);
  }
}
export function drone(get, on) {
  clearTimeout(loop);
  const c = audio();
  bus.gain.setTargetAtTime(on ? 1 : 0, c.currentTime, 0.04);
  if (!on) {
    strikes.fill(-10000);
    return;
  }
  let i = 0;
  function play() {
    const s = get(),
      freq = hz(s.sa + s.fine / 100),
      vol = s.levels[i] / 100;
    if (vol) {
      strikes[i] = performance.now();
      tone(
        freq *
          [{ Pa: 0.75, Ma: 2 / 3, Ni: 15 / 16 }[s.partner], 1, 1.0007, 0.5][i],
        6,
        0.11 * vol,
        true,
        s.shine / 100,
      );
    }
    i = (i + 1) % 4;
    loop = setTimeout(play, s.speed * (i ? 1 : 1.52));
  }
  play();
}
