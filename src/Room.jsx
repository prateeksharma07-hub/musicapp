import React, { lazy, Suspense, useState, useEffect } from "react";
import { name, hz } from "./core";
import { strikes } from "./audio";
const Scene = lazy(() => import("./Scene"));
const low =
  matchMedia("(prefers-reduced-motion: reduce)").matches ||
  navigator.hardwareConcurrency <= 4 ||
  navigator.deviceMemory <= 2 ||
  !document.createElement("canvas").getContext("webgl2");
class Guard extends React.Component {
  state = { fail: false };
  static getDerivedStateFromError() {
    return { fail: true };
  }
  render() {
    return this.state.fail ? this.props.fallback : this.props.children;
  }
}
function Flat({ points }) {
  const [, render] = useState(0);
  useEffect(() => {
    if (points || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const t = setInterval(() => render(performance.now()), 50);
    return () => clearInterval(t);
  }, []);
  return points ? (
    <svg viewBox="0 0 360 150" width="100%" height="100%">
      <polyline
        fill="none"
        stroke="#ffbf69"
        strokeWidth="2"
        points={points.current
          .map((y, j) => [3 * j, 75 - 4 * y].join(","))
          .join(" ")}
      />
    </svg>
  ) : (
    <svg width="100%" height="100%" viewBox="0 0 240 340">
      <g transform="rotate(23 120 170)" stroke="#ffcb78" fill="#843e22">
        <rect x="108" y="12" width="24" height="240" />
        <circle cx="120" cy="252" r="57" />
        <circle cx="120" cy="252" r="50" />
        {strikes.map((t, i) => (
          <path
            key={i}
            d={
              "M" +
              (112 + 5 * i) +
              " 21 q" +
              Math.exp((t - performance.now()) / 520) *
                6 *
                Math.sin(performance.now() / 40) +
              " 130 0 251"
            }
          />
        ))}
      </g>
    </svg>
  );
}
export function Art({ points }) {
  let flat = <Flat points={points} />;
  return low ? (
    flat
  ) : (
    <Guard fallback={flat}>
      <Suspense fallback={flat}>
        <Scene points={points} />
      </Suspense>
    </Guard>
  );
}
export function Slider({ label, value, min = 0, max = 100, set }) {
  return (
    <label className="block">
      {label} · {value}
      <input
        type="range"
        className="block w-full"
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
    </label>
  );
}
export function Key({ s, put }) {
  return (
    <>
      <label>
        Sa　
        <select value={s.sa} onChange={(e) => put({ sa: +e.target.value })}>
          {Array.from({ length: 30 }, (_, j) => (
            <option key={j} value={j + 39}>
              {name(j + 39)}
            </option>
          ))}
        </select>
        　{hz(s.sa + s.fine / 100).toFixed(1)} Hz
      </label>
      <Slider
        label="Fine tune · cents"
        min={-50}
        max={50}
        value={s.fine}
        set={(fine) => put({ fine })}
      />
    </>
  );
}
export default function Room({ s, put, toggle, on }) {
  return (
    <div className="cols">
      <div className="card stack">
        <div className="h-80">
          <Art />
        </div>
        <button className="primary w-full" onClick={toggle}>
          {on ? "Stop" : "Play"} tanpura
        </button>
        <Key {...{ s, put }} />
      </div>
      <div className="card stack">
        <h2>Four strings</h2>
        <div className="row">
          {["Pa", "Ma", "Ni"].map((partner) => (
            <button
              key={partner}
              aria-pressed={s.partner === partner}
              onClick={() => put({ partner })}
            >
              {partner}
            </button>
          ))}
        </div>
        {[s.partner, "Sa I", "Sa II", "Low Sa"].map((label, i) => (
          <Slider
            key={i}
            label={label}
            value={s.levels[i]}
            set={(v) =>
              put({ levels: s.levels.map((x, j) => (j === i ? v : x)) })
            }
          />
        ))}
        <Slider
          label="Pluck interval · ms"
          value={s.speed}
          min={550}
          max={2200}
          set={(speed) => put({ speed })}
        />
        <Slider
          label="Jawari shimmer"
          value={s.shine}
          set={(shine) => put({ shine })}
        />
        <p>Changes apply on the next pluck. Start softly with headphones.</p>
      </div>
    </div>
  );
}
