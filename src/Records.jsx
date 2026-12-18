import React, { useState } from "react";
import { date, name, streak } from "./core";
import { Key } from "./Room";
import { pack, unpack } from "./db";
import { Clip } from "./Studio";
export function Journal({ s, put, log }) {
  const [d, D] = useState(date()),
    entry = s.log[d] || {},
    edit = (o) => put({ log: { ...s.log, [d]: { ...entry, ...o } } }),
    clips = s.sessions.filter(
      (x) => x.clip && (x.date === d || entry.attach?.includes(x.clip)),
    );
  return (
    <div className="cols">
      <section className="card stack">
        <small>Autosaved on this device</small>
        <input
          type="date"
          aria-label="Journal date"
          max={date()}
          value={d}
          onChange={(e) => e.target.value && D(e.target.value)}
        />
        <label className="block">
          Voice today　
          <select
            value={entry.voice || "Unrated"}
            onChange={(e) => edit({ voice: e.target.value })}
          >
            {["Unrated", "Easy", "Dry", "Tired", "Hoarse • rest"].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        {["What I practised", "One thing to fix"].map((k) => (
          <label className="block" key={k}>
            {k}
            <textarea
              value={entry[k] || ""}
              onChange={(e) => edit({ [k]: e.target.value })}
            />
          </label>
        ))}
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            log({
              title: "Offline practice",
              date: d,
              sec: +e.target.minutes.value * 60,
            });
            e.target.reset();
          }}
        >
          <input
            type="number"
            name="minutes"
            required
            min="1"
            max="180"
            placeholder="Minutes"
            aria-label="Untracked minutes"
          />
          <button>Add untracked time</button>
        </form>
        <p>
          Studio sessions count automatically. Today’s total here •{" "}
          {Math.round(
            s.sessions
              .filter((x) => x.date === d)
              .reduce((a, x) => a + x.sec, 0) / 60,
          )}{" "}
          min
        </p>
      </section>
      <section className="card stack">
        <h2>Listening shelf</h2>
        <p>Same-day recordings attach automatically.</p>
        <select
          aria-label="Attach recording"
          value=""
          onChange={(e) =>
            e.target.value &&
            edit({
              attach: [...new Set([...(entry.attach || []), e.target.value])],
            })
          }
        >
          <option value="">Attach another take</option>
          {s.sessions
            .filter((x) => x.clip && !clips.includes(x))
            .map((x, i) => (
              <option key={x.clip} value={x.clip}>
                {i + 1} · {x.date} · {x.title} · {x.sec}s
              </option>
            ))}
        </select>
        {clips.map((x) => (
          <div key={x.clip}>
            <small>
              {x.date} • {x.title} · {x.sec}s
            </small>
            <Clip id={x.clip} />
          </div>
        ))}
        {!clips.length && <p>Your first recorded take will appear here.</p>}
        <h3>Recent entries</h3>
        <div className="row">
          {Object.keys(s.log)
            .sort()
            .reverse()
            .map((k) => (
              <button key={k} onClick={() => D(k)}>
                {k}
              </button>
            ))}
        </div>
      </section>
    </div>
  );
}
function Trend({ rows, range = false }) {
  const data = rows
    .filter((x) => (range ? x.range : x.accuracy != null))
    .slice(0, 15)
    .reverse();
  return (
    <section className="card stack">
      <h2>{range ? "Comfortable span" : "Pitch accuracy"}</h2>
      {!data.length ? (
        <p>
          {range
            ? "Try the 15-second range finder."
            : "Finish a target test or scored studio take."}
        </p>
      ) : (
        <>
          <div className="flex items-end gap-1 h-36">
            {data.map((x, i) => {
              let n = range ? x.range[1] - x.range[0] : x.accuracy;
              return (
                <div
                  key={i}
                  title={x.date + " · " + n}
                  className="flex-1 bg-[var(--gold)] rounded-t-lg"
                  style={{
                    height:
                      Math.max(2, Math.min(100, range ? n * 2.5 : n)) + "%",
                  }}
                />
              );
            })}
          </div>
          <p>
            Oldest → latest ·{" "}
            {data
              .map((x) =>
                range ? x.range.map(name).join("–") : x.accuracy + "%",
              )
              .join(" / ")}
          </p>
        </>
      )}
    </section>
  );
}
export function Progress({ s }) {
  const rows = s.sessions,
    days = Array.from({ length: 91 }, (_, i) => date(i - 90)),
    week = rows.filter((x) => days.slice(-7).includes(x.date)),
    sum = (a) => Math.round(a.reduce((n, x) => n + x.sec, 0) / 60),
    scores = week.filter((x) => x.accuracy != null),
    avg = scores.length
      ? Math.round(scores.reduce((a, x) => a + x.accuracy, 0) / scores.length)
      : null;
  return (
    <div className="stack">
      <section className="card stack">
        <small>Last seven days</small>
        <h2>
          {sum(week)} minutes · {new Set(week.map((x) => x.date)).size} active
          days
        </h2>
        <p>
          {week.filter((x) => x.clip).length} saved takes ·{" "}
          {avg == null
            ? "No scored takes yet"
            : avg + "% mean of " + scores.length + " scored sessions"}
          .{" "}
          {avg == null
            ? "Try a Sa test."
            : avg < 70
              ? "Slow down and repeat your anchor note."
              : "Try the same pattern without the cue."}
        </p>
        <div className="row">
          {[
            sum(rows) > 0 && "First minute",
            streak(s) >= 3 && "Three in a row",
            s.days.length >= 7 && "First week",
            rows.some((x) => x.clip) && "First recording",
            s.days.length === 90 && "Recital",
          ]
            .filter(Boolean)
            .map((t) => (
              <small key={t}>✦ {t}</small>
            ))}
        </div>
      </section>
      <div className="cols">
        <Trend rows={rows} />
        <Trend rows={rows} range />
      </div>
      <section className="card stack">
        <h2>
          {streak(s)} day streak · {sum(rows)} min total
        </h2>
        <p>13 weeks ending today · gold marks practice</p>
        <div className="calendar">
          {days.map((d) => (
            <span
              key={d}
              title={d}
              className={rows.some((x) => x.date === d) ? "gold" : ""}
            >
              {+d.slice(-2)}
            </span>
          ))}
        </div>
      </section>
      <section className="card stack">
        <h3>Session history</h3>
        {rows.slice(0, 30).map((x, i) => (
          <p key={i}>
            {x.date} · {x.title} · {x.sec}s{" "}
            {x.accuracy != null ? " · " + x.accuracy + "%" : ""}
          </p>
        ))}
      </section>
    </div>
  );
}
export function Settings({ s, put }) {
  const [msg, M] = useState("");
  return (
    <div className="cols">
      <section className="card stack">
        <h2>My reference</h2>
        <Key {...{ s, put }} />
        <label>
          Theme　
          <select
            value={s.theme}
            onChange={(e) => put({ theme: e.target.value })}
          >
            <option>Stage</option>
            <option>Ember</option>
          </select>
        </label>
        <p>
          Choose the Sa nearest an easy hum. Move lower if upper notes feel
          strained.
        </p>
      </section>
      <section className="card stack">
        <h2>Keep your work</h2>
        <p>
          Only this browser stores your notes, settings and audio. Export before
          changing devices or clearing site data. Large audio backups need extra
          memory.
        </p>
        <button
          onClick={async () => {
            try {
              M("Packing recordings…");
              await pack(s);
              M("Backup prepared. Check Downloads.");
            } catch {
              M("Export failed. Check storage.");
            }
          }}
        >
          Export all JSON
        </button>
        <label className="block">
          Restore JSON
          <input
            className="block"
            type="file"
            accept=".json"
            onChange={async (e) => {
              const f = e.target.files[0];
              if (
                !f ||
                !confirm(
                  "Replace current data with this trusted backup? Export first.",
                )
              )
                return;
              try {
                M("Restoring…");
                const data = await unpack(f);
                localStorage.setItem("mehfil1", JSON.stringify(data));
                location.reload();
              } catch {
                M("Invalid backup or insufficient space.");
              }
            }}
          />
        </label>
        <p role="status">{msg}</p>
        <h3>Offline</h3>
        <p>
          Open online once. In Chrome use Install app, or on iPhone use Share →
          Add to Home Screen. Videos need internet.
        </p>
      </section>
    </div>
  );
}
const glossary =
  `Swar|Sur ki ek pehchaan • A musical note measured here relative to Sa.
Sa|Ghar ka sur • A movable tonic. Use your own easy pitch.
Shruti|Sur ka bareek farq • A fine pitch distinction in Indian theory. Traditional systems describe 22 shrutis per octave.
Saptak|Saat swaron ka daayra • Octave. The next Sa doubles frequency.
Shuddha|Swar ka natural roop • The basic form of a note.
Komal|Neecha roop • Lowered Re, Ga, Dha or Ni, shown with ♭.
Tivra|Uncha Ma • Raised fourth, marked Ma♯ here.
Thaat|Swaron ka parivaar • Seven-note framework used to classify ragas.
Raga|Sur chalne ka andaaz • Melodic identity shaped by phrases, emphasis and movement.
Aroh / Avroh|Chadhna aur utarna • Ascending and descending motion.
Taal|Beats ka chakra • Repeating rhythmic cycle.
Matra|Ek beat • One pulse of a taal.
Sam|Pehli matra • The cycle’s point of return.
Khali|Haath ki lehar • A wave marks a lighter division.
Laya|Chaal • Speed of the pulse.
Alankar|Suron ka pattern • A patterned exercise or ornament.
Palta|Badalta kram • A note pattern moved through the scale.
Meend|Do suron ko jodna • A continuous glide.
Andolan|Dheema jhoola • A raga-specific slow pitch oscillation.
Jawari|Taar ki jhankaar • Buzz and overtone colour produced at the bridge.
Cent|Sur ki naap • 100 equal cents make one equal-tempered semitone.`.split(
    "\n",
  );
export function Glossary() {
  const [q, Q] = useState(""),
    list = glossary.filter((x) => x.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="stack">
      <input
        className="w-full"
        type="search"
        aria-label="Search glossary"
        placeholder="Try sam, beat or sur…"
        onChange={(e) => Q(e.target.value)}
      />
      <div className="cols">
        {list.map((x) => (
          <section className="card" key={x}>
            <h3>{x.split("|")[0]}</h3>
            <p>{x.split("|")[1]}</p>
          </section>
        ))}
        {!list.length && <p>Try a shorter word or its English meaning.</p>}
      </div>
    </div>
  );
}
