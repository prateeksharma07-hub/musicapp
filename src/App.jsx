import React, { useState, useRef, useEffect } from "react";
import {
  Link,
  NavLink,
  Route,
  Routes,
  useNavigate,
  useLocation,
  Navigate,
} from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import {
  House,
  AudioLines,
  Mic,
  Radio,
  Map,
  BookOpen,
  NotebookPen,
  ChartSpline,
  Settings as Gear,
  Clapperboard,
  Play,
  Square,
  ArrowUpRight,
  ArrowRight,
  Flame,
} from "lucide-react";
import { initial, name, streak } from "./core";
import { drone } from "./audio";
import Room, { Art } from "./Room";
import Voice from "./Voice";
import Studio from "./Studio";
import Library from "./Library";
import { Journal, Progress, Settings, Glossary } from "./Records";
import { plan, weeks } from "./course";
const pages = [
  ["", "Home", House, Home],
  ["tanpura", "Tanpura", AudioLines, Room],
  ["analyzer", "Voice analyzer", Mic, Voice],
  ["studio", "Riyaz studio", Radio, Studio],
  ["path", "Learning path", Map, Path],
  ["library", "Video library", Clapperboard, Library],
  ["journal", "Journal", NotebookPen, Journal],
  ["progress", "Progress", ChartSpline, Progress],
  ["glossary", "Glossary", BookOpen, Glossary],
  ["settings", "Settings", Gear, Settings],
];
const dest = (id, m, w) =>
  id === -2
    ? "/journal"
    : id === -1
      ? "/library?week=" + (w + 1)
      : "/studio?id=" + id + "&min=" + m;
const num = (n) => String(n).padStart(2, "0");
function Lesson({ d, s, put }) {
  const { blocks, check, task, w, why, i } = plan(d),
    done = s.days.includes(d),
    ticks = s.ticks?.[d] || [];
  return (
    <section className="card stack">
      <div className="row justify-between">
        <h2>
          Day {num(d)} ·{" "}
          {i === 6 ? "Review" : i === 5 ? "Checkpoint" : "Practice"}
        </h2>
        <small>60 minutes</small>
      </div>
      <p>{why}</p>
      <b>{task}</b>
      {blocks.map(([m, id, title], j) => (
        <div key={j} className="row blockrow">
          <input
            type="checkbox"
            aria-label={"Complete " + title}
            checked={ticks.includes(j)}
            onChange={() =>
              put({
                ticks: {
                  ...s.ticks,
                  [d]: ticks.includes(j)
                    ? ticks.filter((n) => n !== j)
                    : [...ticks, j],
                },
              })
            }
          />
          <Link className="row flex-1" to={dest(id, m, w)}>
            {title}
            <span className="ml-auto text-sm">{m} min</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>
      ))}
      <small>Weekly checkpoint</small>
      <p>{check}</p>
      <button
        className="primary"
        disabled={done || ticks.length !== 6}
        onClick={() => put({ days: [...s.days, d] })}
      >
        {done
          ? "✓ Completed"
          : ticks.length === 6
            ? "Complete day →"
            : ticks.length + "/6 blocks · tick each after practice"}
      </button>
    </section>
  );
}
function Home(props) {
  const { s, d, on, toggle } = props,
    p = plan(d);
  return (
    <div className="stack">
      <div className="hero">
        <div className="halo">
          <Art />
        </div>
        <div className="intro stack">
          <small>
            Week {num(p.w + 1)}　 /　 Day {num(d)}
          </small>
          <h1>
            {s.days.length === 90 ? "Your recital" : p.title}
            <i>.</i>
          </h1>
          <p>{p.task}</p>
          <div className="row">
            <Link className="btn primary" to="/studio?id=0&min=5">
              <Play size={15} fill="currentColor" /> Start warm-up
            </Link>
            <button onClick={toggle}>
              <AudioLines size={16} /> {on ? "Stop" : "Play"} tanpura
            </button>
          </div>
        </div>
      </div>
      <div className="dash">
        <Lesson {...props} />
        <div className="stack">
          <section className="card stack">
            <small>My journey</small>
            <div className="row">
              <div
                className="ring"
                style={{ "--p": s.days.length * 4 + "deg" }}
              >
                <span>
                  {s.days.length}
                  <em>/90</em>
                </span>
              </div>
              <div>
                <h3>{streak(s)} day streak</h3>
                <Link to="/progress">View progress ↗</Link>
              </div>
            </div>
          </section>
          <Link className="card launch" to="/analyzer">
            <Mic />
            <div>
              <h3>Check your sur</h3>
              <p>Match a note in your key</p>
            </div>
            <ArrowRight />
          </Link>
          <Link className="card launch" to={"/library?week=" + (p.w + 1)}>
            <Clapperboard />
            <div>
              <h3>{weeks[p.w][5]}</h3>
              <p>This week’s listening</p>
            </div>
            <ArrowRight />
          </Link>
          <p className="card">
            60 minutes includes rest and listening. Alternate short phrases with
            equal silence. Keep the volume easy. Skip singing if your voice
            feels sore.
          </p>
        </div>
      </div>
    </div>
  );
}
function Path(props) {
  const { s, d } = props,
    [day, D] = useState(d);
  return (
    <div className="dash">
      <div className="stack">
        <p>
          12 weeks + 6 recital days. Each completed day opens the next. Days 6
          and 7 are your test and lighter review.
        </p>
        {weeks.map(([title, id, why, check], w) => (
          <section key={title} className="card stack">
            <small>
              {w === 12 ? "Coda" : "Week " + num(w + 1)}{" "}
              {d < w * 7 + 1 ? " · Locked" : ""}
            </small>
            <h3>{title}</h3>
            <p>{why}</p>
            <p>Goal • {check}</p>
            <div className="row">
              {Array.from({ length: w === 12 ? 6 : 7 }, (_, j) => {
                const n = w * 7 + 1 + j;
                return (
                  <button
                    key={n}
                    disabled={n > d}
                    aria-pressed={day === n}
                    onClick={() => {
                      D(n);
                      document.querySelector("#lesson").scrollIntoView();
                    }}
                  >
                    {s.days.includes(n) ? "✓ " : ""}
                    {n}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      <div id="lesson">
        <Lesson {...props} d={day} />
      </div>
    </div>
  );
}
export default function App() {
  const [s, S] = useState(() => {
      try {
        return { ...initial, ...JSON.parse(localStorage.getItem("mehfil1")) };
      } catch {
        return initial;
      }
    }),
    [on, O] = useState(false),
    [err, E] = useState("");
  const ref = useRef(s),
    loc = useLocation(),
    navigate = useNavigate();
  function put(p) {
    let next = { ...ref.current, ...p };
    ref.current = next;
    S(next);
    try {
      localStorage.setItem("mehfil1", JSON.stringify(next));
      E("");
    } catch {
      E("Storage full or unavailable. Export now before closing.");
    }
  }
  function log(x) {
    put({ sessions: [x, ...ref.current.sessions] });
  }
  function toggle() {
    try {
      drone(() => ref.current, !on);
      O(!on);
    } catch {
      E("Audio unavailable. Please use a modern browser.");
    }
  }
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title =
      (pages.find((p) => "/" + p[0] === loc.pathname)?.[1] || "Home") +
      " · Mehfil";
  }, [loc]);
  const d =
    Array.from({ length: 90 }, (_, i) => i + 1).find(
      (i) => !s.days.includes(i),
    ) || 90;
  return (
    <MotionConfig reducedMotion="user">
      <div className={"shell " + s.theme}>
        <aside>
          <Link to="/" className="brand">
            <img src="/mark.svg" width="41" alt="" />
            Mehfil
          </Link>
          <select
            className="mobileJump"
            aria-label="Open page"
            value={loc.pathname}
            onChange={(e) => navigate(e.target.value)}
          >
            {pages.map(([path, title]) => (
              <option key={path} value={"/" + path}>
                {title}
              </option>
            ))}
          </select>
          <nav>
            {pages.map(([path, title, Icon]) => (
              <NavLink key={path} end to={"/" + path}>
                <Icon size={18} />
                {title}
              </NavLink>
            ))}
          </nav>
        </aside>
        <main>
          <header className="row justify-between">
            <small>
              Vocal practice　 /　{" "}
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}
            </small>
            <Link to="/progress" className="row">
              <Flame size={17} />
              {streak(s)} days
            </Link>
          </header>
          {err && <p role="alert">{err}</p>}
          <motion.div
            key={loc.pathname + loc.search}
            initial={{ opacity: 0, y: 7 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
          >
            <Routes>
              {pages.map(([path, title, Icon, Page]) => (
                <Route
                  key={path}
                  path={"/" + path}
                  element={
                    <>
                      {path && (
                        <h1 className="mb-7">
                          {title}
                          <i>.</i>
                        </h1>
                      )}
                      <Page {...{ s, put, log, d, on, toggle }} />
                    </>
                  }
                />
              ))}
              <Route path="*" element={<Navigate to="/" />} />
            </Routes>
          </motion.div>
        </main>
        <footer className="row">
          <button
            className="primary"
            aria-label={on ? "Stop drone" : "Start drone"}
            onClick={toggle}
          >
            {on ? <Square size={16} /> : <Play size={16} />}
          </button>
          <Link to="/tanpura">
            Tanpura　
            <small>
              {name(s.sa)} · {s.partner}
            </small>
          </Link>
          <div className={"wave " + (on ? "playing" : "")}>
            {Array.from({ length: 32 }, (_, i) => (
              <span
                key={i}
                style={{
                  height: 4 + Math.abs(Math.sin(i * 0.75)) * 18,
                  animationDelay: -i * 0.12 + "s",
                }}
              />
            ))}
          </div>
          <Link className="ml-auto" to="/analyzer" aria-label="Voice analyzer">
            <Mic size={20} />
          </Link>
        </footer>
      </div>
    </MotionConfig>
  );
}
