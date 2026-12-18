import React, { useState, useRef, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { drills, taal } from "./course";
import { useVoice, Trace } from "./Voice";
import { tone, audio } from "./audio";
import { sw, date, hz } from "./core";
import { Slider } from "./Room";
import { take } from "./db";
export function Clip({ id }) {
  const [src, set] = useState("");
  useEffect(() => {
    let active = true,
      u;
    take(id)
      .then((b) => {
        if (active) set((u = URL.createObjectURL(b)));
      })
      .catch(() => set("error"));
    return () => {
      active = false;
      if (u) URL.revokeObjectURL(u);
    };
  }, [id]);
  return src === "error" ? (
    <p>Recording unavailable on this device.</p>
  ) : src ? (
    <audio controls className="w-full" src={src} />
  ) : (
    <p>Loading take…</p>
  );
}
function beat(b, first) {
  if (!b) return;
  if (["Dha", "Dhin", "Ge", "Dhi"].includes(b))
    tone(145, 0.42, first ? 0.15 : 0.09, false, 0, true);
  if (b !== "Ge")
    tone(
      { Tin: 650, Ka: 105, Ti: 850, Na: 720 }[b] || 415,
      0.23,
      first ? 0.105 : 0.065,
      false,
      0,
      true,
    );
}
export default function Studio({ s, log }) {
  const [q] = useSearchParams(),
    [id, I] = useState(drills[+q.get("id")] ? +q.get("id") : 0),
    [bpm, B] = useState(60),
    [rhythm, H] = useState("Off"),
    [status, S] = useState(""),
    [time, T] = useState(0),
    [limit, L] = useState(Math.max(1, Math.min(30, +q.get("min") || 5))),
    [active, A] = useState(false),
    [busy, U] = useState(false);
  const run = useRef(),
    alive = useRef(true),
    [title, notes, tip] = drills[id];
  const v = useVoice(s, (p) => {
    const j = run.current;
    if (p && j && j.target != null && performance.now() - j.at > 160) {
      j.count++;
      if (Math.abs(p.delta - j.target) <= 0.25) j.good++;
    }
  });
  async function begin(record) {
    audio();
    U(true);
    try {
      const stream = record ? v.mic.current?.stream || (await v.start()) : null;
      if (!alive.current || (record && !stream)) return;
      const j = {
        start: performance.now(),
        good: 0,
        count: 0,
        parts: [],
        target: null,
      };
      if (record) {
        j.rec = new MediaRecorder(stream);
        j.rec.ondataavailable = (e) => {
          if (e.data.size) j.parts.push(e.data);
        };
        j.rec.start(1000);
        stream
          .getAudioTracks()[0]
          .addEventListener("ended", () => stop.current());
      }
      run.current = j;
      A(true);
      let k = 0;
      function step() {
        const elapsed = performance.now() - j.start;
        if (elapsed - (k * 60000) / bpm > 1500) {
          finish();
          return;
        }
        if (elapsed >= limit * 60000) return finish();
        T(Math.floor(elapsed / 1000));
        const beats = taal[rhythm],
          b = k % beats.length,
          bol = beats[b];
        beat(bol, b === 0);
        const n = notes.length,
          pos = k % (2 * n + 4),
          listen = pos < n,
          idx = listen ? pos : pos - n - 2,
          note = notes[idx];
        j.target = listen ? null : note;
        j.at = performance.now();
        if (listen && (id !== 1 || idx === 0))
          tone(hz(s.sa + s.fine / 100 + note), id === 1 ? 240 / bpm : 54 / bpm);
        const label =
          note == null
            ? "Rest"
            : (listen ? "Listen · " : "Sing · ") +
              (note < 0 ? "Low " : note === 12 ? "High " : "") +
              sw[(note + 12) % 12];
        S(
          (id === 0
            ? k % 8 < 3
              ? "Easy inhale"
              : "Hum gently"
            : id === 9
              ? "Your phrase"
              : label) + (bol ? "　" + (b + 1) + " " + bol : ""),
        );
        k++;
        j.timer = setTimeout(
          step,
          Math.max(10, j.start + (k * 60000) / bpm - performance.now()),
        );
      }
      step();
    } catch (e) {
      S("Recording unavailable. Try guided audio without recording. " + e.name);
      v.close();
    } finally {
      U(false);
    }
  }
  function finish() {
    const j = run.current;
    if (!j) return;
    run.current = null;
    clearTimeout(j.timer);
    A(false);
    const x = {
      title,
      date: date(),
      sec: Math.max(1, Math.round((performance.now() - j.start) / 1000)),
      frames: j.count,
    };
    if (j.count >= 10) x.accuracy = Math.round((j.good * 100) / j.count);
    const done = () => {
      log(x);
      S(
        "Saved • " +
          x.sec +
          " sec • " +
          (x.accuracy == null
            ? "No score"
            : x.accuracy + "% on target · " + x.frames + " frames"),
      );
      U(false);
    };
    if (j.rec) {
      U(true);
      j.rec.onstop = async () => {
        try {
          const blob = new Blob(j.parts, { type: j.rec.mimeType }),
            key = crypto.randomUUID();
          if (!blob.size) throw Error();
          await take(key, blob);
          x.clip = key;
          done();
        } catch {
          done();
          S("Audio could not be saved. Check device storage.");
        }
      };
      if (j.rec.state !== "inactive") j.rec.stop();
      else done();
      v.close();
    } else done();
  }
  const stop = useRef();
  stop.current = finish;
  useEffect(() => {
    const hide = () => stop.current();
    window.addEventListener("pagehide", hide);
    return () => {
      alive.current = false;
      window.removeEventListener("pagehide", hide);
      hide();
    };
  }, []);
  const last = s.sessions.find((x) => x.clip);
  return (
    <div className="cols">
      <section className="card stack">
        <fieldset disabled={active || busy} className="stack">
          <label>
            Exercise　
            <select
              value={id}
              onChange={(e) => {
                I(+e.target.value);
                S("");
                T(0);
              }}
            >
              {drills.map(([t], j) => (
                <option value={j} key={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <p>{tip}</p>
          <p>
            {notes
              .map(
                (x) => (x === 12 ? "↑" : x < 0 ? "↓" : "") + sw[(x + 12) % 12],
              )
              .join(" · ")}
          </p>
          <label>
            Tabla　
            <select value={rhythm} onChange={(e) => H(e.target.value)}>
              {Object.keys(taal).map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <p>{taal[rhythm].join(" ")}</p>
          <Slider label="BPM" min={40} max={110} value={bpm} set={B} />
          <Slider label="Minutes" min={1} max={30} value={limit} set={L} />
        </fieldset>
        <h2>{status || "Ready when you are"}</h2>
        <progress className="w-full" value={time} max={limit * 60} /> {time} /{" "}
        {limit * 60} sec
        <div className="row">
          {active ? (
            <button className="primary" onClick={finish}>
              Finish & save
            </button>
          ) : (
            <>
              <button disabled={busy} onClick={() => begin(false)}>
                Guide only
              </button>
              <button
                disabled={busy}
                className="primary"
                onClick={() => begin(true)}
              >
                ● Record + guide
              </button>
            </>
          )}
        </div>
      </section>
      <section className="card stack">
        <Trace v={v} />
        <p>
          Use headphones. Listen, rest two beats, sing the same phrase. Score =
          voiced frames within ±25¢ during Sing only, after 160 ms. At least 10
          frames needed. Breath and free takes are ungraded.
        </p>
        <p>
          Rest between rounds. Stop for pain or hoarseness. Keep the screen
          awake. Leaving saves a partial session.
        </p>
        {last && (
          <>
            <h3>Latest take</h3>
            <Clip key={last.clip} id={last.clip} />
          </>
        )}
        <Link to="/journal" className="btn">
          Review in journal →
        </Link>
      </section>
    </div>
  );
}
