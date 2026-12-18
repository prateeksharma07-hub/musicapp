import React, { useState, useRef, useEffect } from "react";
import { audio, tone } from "./audio";
import { hz, sw, identify, name, date } from "./core";
import { Art, Slider, Key } from "./Room";
import url from "./pitch.worker.js?worker&url";
export function useVoice(s, receive) {
  const [msg, set] = useState(
      "Headphones lagao. Calibrate in silence for 3 seconds.",
    ),
    [live, L] = useState(false),
    [pitch, P] = useState(null);
  const mic = useRef(),
    points = useRef(Array(120).fill(0)),
    fn = useRef(),
    gen = useRef(0);
  fn.current = ({ data: { db, f } }) => {
    let p = f && db > s.gate ? identify(f, s.sa + s.fine / 100) : null;
    P(p);
    points.current.shift();
    points.current.push(p ? Math.max(-16, Math.min(16, p.delta)) : 0);
    receive(p, db);
  };
  function close() {
    gen.current++;
    mic.current?.stop();
    mic.current = null;
    L(false);
    P(null);
    set("Mic off");
  }
  async function start() {
    if (
      !isSecureContext ||
      !navigator.mediaDevices?.getUserMedia ||
      !window.AudioWorkletNode
    ) {
      set("Use HTTPS or localhost in an updated Chrome, Edge or Safari.");
      return;
    }
    if (mic.current) return;
    const id = ++gen.current;
    let stream;
    try {
      let c = audio();
      set("Waiting for mic permission…");
      await c.audioWorklet.addModule(url);
      stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          autoGainControl: false,
          noiseSuppression: false,
        },
      });
      if (id !== gen.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const src = c.createMediaStreamSource(stream),
        node = new AudioWorkletNode(c, "voice-meter");
      node.port.onmessage = (e) => fn.current(e);
      src.connect(node);
      node.connect(c.destination);
      mic.current = {
        stream,
        stop() {
          node.port.onmessage = null;
          node.disconnect();
          src.disconnect();
          stream.getTracks().forEach((t) => t.stop());
        },
      };
      stream.getAudioTracks()[0].onended = close;
      L(true);
      set("Listening on device • one voice only");
      return stream;
    } catch (e) {
      stream?.getTracks().forEach((t) => t.stop());
      set(
        e.name === "NotAllowedError"
          ? "Mic blocked. Open site permissions → Microphone → Allow, then retry."
          : "Mic unavailable. Close other audio apps and retry on HTTPS. " +
              e.name,
      );
    }
  }
  useEffect(
    () => () => {
      gen.current++;
      mic.current?.stop();
    },
    [],
  );
  return { start, close, live, pitch, points, msg, mic };
}
export function Trace({ v }) {
  const p = v.pitch;
  return (
    <div className="stack">
      <div className="row justify-between">
        <h2>{p ? p.swar + " · " + p.western : "Sing a steady vowel"}</h2>
        <b
          style={{
            color: p && Math.abs(p.cents) <= 25 ? "#9ae2b9" : "var(--gold)",
          }}
        >
          {p
            ? (p.cents > 0 ? "+" : "") +
              p.cents +
              " ¢ " +
              (Math.abs(p.cents) <= 25
                ? "✓ In tune"
                : p.cents < 0
                  ? "Flat"
                  : "Sharp")
            : "—"}
        </b>
      </div>
      <div className="trace">
        <Art points={v.points} />
      </div>
      <p>{v.msg}</p>
    </div>
  );
}
export default function Voice({ s, put, log }) {
  const [target, T] = useState(0),
    [mode, M] = useState(""),
    [result, R] = useState(""),
    job = useRef(null);
  const v = useVoice(s, (p, db) => {
    const j = job.current;
    if (!j) return;
    if (performance.now() >= j.start) {
      j.noise.push(db);
      if (p) j.a.push(p);
    }
  });
  function run(kind, seconds) {
    const start = performance.now() + (kind === "Target" ? 1300 : 0);
    if (kind === "Target") tone(hz(s.sa + s.fine / 100 + target));
    M(kind);
    R("");
    let j = (job.current = { a: [], noise: [], start });
    j.timer = setTimeout(
      () => {
        job.current = null;
        M("");
        if (kind === "Calibration") {
          if (!j.noise.length) return R("No input. Restart mic.");
          let gate = Math.max(
            -75,
            Math.min(
              -20,
              Math.round(
                j.noise.sort((a, b) => a - b)[
                  Math.floor(j.noise.length * 0.9)
                ] + 9,
              ),
            ),
          );
          put({ gate });
          return R("Noise gate set to " + gate + " dB");
        }
        if (j.a.length < 10)
          return R("Too few clear notes. Try again in a quieter room.");
        const info = { date: date(), sec: seconds, title: kind };
        if (kind === "Range") {
          const a = j.a.map((x) => x.midi).sort((a, b) => a - b),
            range = [0.05, 0.95].map((n) =>
              Math.round(a[Math.floor(a.length * n)]),
            );
          R("Comfortable sample • " + range.map(name).join(" – "));
          log({ ...info, range });
        } else {
          const accuracy = Math.round(
            (100 *
              j.a.filter((x) => Math.abs(x.delta - target) <= 0.25).length) /
              j.a.length,
          );
          R(accuracy + "% on target • " + j.a.length + " voiced frames");
          log({ ...info, accuracy });
        }
      },
      start - performance.now() + seconds * 1000,
    );
  }
  useEffect(() => () => clearTimeout(job.current?.timer), []);
  return (
    <div className="cols">
      <section className="card stack">
        <Trace v={v} />
        <div className="row">
          <button
            className="primary"
            disabled={!!mode}
            onClick={v.live ? v.close : v.start}
          >
            {v.live ? "Stop mic" : "Enable mic"}
          </button>
          <button
            disabled={!v.live || !!mode}
            onClick={() => run("Calibration", 3)}
          >
            Calibrate
          </button>
        </div>
        <Slider
          min={-75}
          max={-20}
          label="Noise gate · dB"
          value={s.gate}
          set={(gate) => put({ gate })}
        />
        <p role="status">{mode ? mode + " running…" : result}</p>
      </section>
      <section className="card stack">
        <h2>Echo a note</h2>
        <fieldset disabled={!!mode} className="stack">
          <Key {...{ s, put }} />
          <select
            aria-label="Target"
            value={target}
            onChange={(e) => T(+e.target.value)}
          >
            {[...sw, "High Sa"].map((x, j) => (
              <option key={j} value={j}>
                {x}
              </option>
            ))}
          </select>{" "}
          <button onClick={() => tone(hz(s.sa + s.fine / 100 + target))}>
            Hear it
          </button>
          <p>
            Listen, then sing for 5 seconds. Score counts voiced frames within
            ±25 cents of this exact target. The live indicator compares the
            nearest swar.
          </p>
          <button disabled={!v.live} onClick={() => run("Target", 5)}>
            Start target test
          </button>
          <h3>Find your range</h3>
          <p>
            15 seconds • glide gently from easy low to easy high and back. No
            pushing. Estimate excludes extreme 5% at both ends.
          </p>
          <button disabled={!v.live} onClick={() => run("Range", 15)}>
            Measure range
          </button>
        </fieldset>
      </section>
    </div>
  );
}
