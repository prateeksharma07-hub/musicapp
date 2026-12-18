import React, { useState, useRef, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { weeks } from "./course";
import { videoId } from "./video";
const key = import.meta.env.VITE_YOUTUBE_KEY;
let api;
function load() {
  if (window.YT?.Player) return Promise.resolve();
  return (api ??= new Promise((ok, no) => {
    let script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    window.onYouTubeIframeAPIReady = ok;
    script.onerror = no;
    document.head.append(script);
    setTimeout(no, 12000);
  }).catch((e) => {
    api = null;
    throw e;
  }));
}
function Player({ id, m, edit }) {
  const host = useRef(),
    player = useRef(),
    [state, S] = useState("Load online to play here."),
    [loop, L] = useState(false),
    [rates, R] = useState([]);
  const ready = state === "Ready",
    clock = () => Math.round(player.current?.getCurrentTime?.() * 10) / 10 || 0;
  useEffect(() => {
    let alive = true;
    const fallback = () =>
      alive && S("Embed unavailable. Open on YouTube or reload when online.");
    if (navigator.onLine) {
      S("Loading player…");
      load()
        .then(() => {
          if (!alive) return;
          let div = document.createElement("div");
          host.current.replaceChildren(div);
          player.current = new window.YT.Player(div, {
            width: "100%",
            height: "100%",
            videoId: id,
            playerVars: { playsinline: 1, origin: location.origin },
            events: {
              onReady: (e) => {
                if (alive) {
                  S("Ready");
                  R(e.target.getAvailablePlaybackRates());
                }
              },
              onError: fallback,
            },
          });
        })
        .catch(fallback);
    }
    return () => {
      alive = false;
      player.current?.destroy();
    };
  }, [id]);
  useEffect(() => {
    if (!loop || !ready) return;
    let timer = setInterval(() => {
      if (clock() >= m.b && player.current?.getPlayerState() === 1)
        player.current.seekTo(m.a, true);
    }, 120);
    return () => clearInterval(timer);
  }, [loop, m.a, m.b, ready]);
  return (
    <>
      <div
        ref={host}
        className="w-full aspect-video min-h-[200px] bg-black rounded-xl overflow-hidden"
      />
      <div className="row">
        <a
          className="btn"
          href={"https://www.youtube.com/watch?v=" + id}
          target="_blank"
          rel="noreferrer"
        >
          Open YouTube ↗
        </a>
        {!ready && <p>{state}</p>}
      </div>
      <fieldset className="row" disabled={!ready}>
        {[0.5, 0.75, 1, 1.25].map((n) => (
          <button
            disabled={!rates.includes(n)}
            key={n}
            onClick={() => player.current.setPlaybackRate(n)}
          >
            {n}×
          </button>
        ))}
        {["a", "b"].map((k) => (
          <button
            key={k}
            onClick={() => {
              L(false);
              edit({ [k]: clock() });
            }}
          >
            Set {k.toUpperCase()} · {m[k] ?? "—"}
          </button>
        ))}
        <button
          disabled={!(m.b > m.a + 0.5)}
          aria-pressed={loop}
          onClick={() => {
            if (!loop) {
              player.current.seekTo(m.a, true);
              player.current.playVideo();
            }
            L(!loop);
          }}
        >
          {loop ? "Stop loop" : "Loop A–B"}
        </button>
        <button
          onClick={() =>
            edit({ marks: [...new Set([...(m.marks || []), clock()])] })
          }
        >
          + Bookmark
        </button>
        {m.marks?.map((t) => (
          <button key={t} onClick={() => player.current.seekTo(t, true)}>
            ↪ {t}s
          </button>
        ))}
      </fieldset>
      <p>Set A at the beginning, B at least 0.6 seconds later.</p>
    </>
  );
}
export default function Library({ s, put }) {
  const [q] = useSearchParams(),
    [filter, F] = useState(""),
    [msg, M] = useState(""),
    [results, R] = useState([]);
  const list = [
    ...s.videos,
    ...weeks.map((w, j) => ({
      id: w[4],
      title: w[0],
      tag: "Week " + (j + 1) + " • " + w[5],
    })),
  ];
  const [selected, V] = useState(
    list.find((x) => x.tag.startsWith("Week " + q.get("week") + " •")) ||
      list[0],
  );
  const { id, title } = selected,
    m = s.meta[id] || {},
    edit = (o) => put({ meta: { ...s.meta, [id]: { ...m, ...o } } });
  function add(v) {
    if (!v.id) return M("Paste a full YouTube video URL.");
    put({ videos: [v, ...s.videos.filter((x) => x.id !== v.id)] });
    V(v);
    F("");
    M("Saved to library");
  }
  async function search() {
    try {
      M("Searching…");
      const res = await fetch(
        "https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=5&q=" +
          encodeURIComponent(filter) +
          "&key=" +
          encodeURIComponent(key),
      );
      if (!res.ok) throw Error();
      R((await res.json()).items);
      M("Click a result to save it.");
    } catch {
      M("Search unavailable. Use YouTube search and paste a link.");
    }
  }
  const rows = list.filter((x) =>
    (x.title + " " + x.tag).toLowerCase().includes(filter.toLowerCase()),
  );
  return (
    <div className="grid gap-5 lg:grid-cols-[1.65fr_1fr]">
      <section className="card stack">
        <small>{selected.tag}</small>
        <h2>{title}</h2>
        <Player key={id} {...{ id, m, edit }} />
        <textarea
          aria-label="Video notes"
          placeholder="Phrase to repeat, timestamp, breath marks…"
          value={m.notes || ""}
          onChange={(e) => edit({ notes: e.target.value })}
        />
      </section>
      <section className="card stack">
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            let f = e.target;
            add({
              id: videoId(f.url.value),
              title: f.caption.value.trim() || "My lesson",
              tag: f.tags.value || "Personal",
            });
          }}
        >
          <input
            required
            className="w-full"
            name="url"
            aria-label="Video URL"
            placeholder="Paste YouTube URL"
          />
          <input name="caption" aria-label="Title" placeholder="Lesson name" />
          <input name="tags" aria-label="Tags" placeholder="Week 2 • ghazal" />
          <button className="primary">Add video</button>
        </form>
        <p role="status">{msg}</p>
        <input
          type="search"
          aria-label="Filter videos"
          value={filter}
          onChange={(e) => F(e.target.value)}
          placeholder="Filter by week or topic"
        />
        <div className="row">
          {key && <button onClick={search}>Find videos</button>}
          <a
            className="btn"
            target="_blank"
            rel="noreferrer"
            href={
              "https://www.youtube.com/results?search_query=" +
              encodeURIComponent(filter || "Hindustani vocal beginner")
            }
          >
            YouTube search ↗
          </a>
        </div>
        {results.map((x) => (
          <button
            key={x.id.videoId}
            onClick={() =>
              add({ id: x.id.videoId, title: x.snippet.title, tag: filter })
            }
          >
            + {x.snippet.title}
          </button>
        ))}
        {!rows.length && <p>No matches. Try a shorter topic.</p>}
        <div className="stack max-h-96 overflow-auto">
          {rows.map((x) => (
            <button
              className="w-full flex-col"
              aria-pressed={selected.tag === x.tag && x.id === id}
              key={x.id + x.tag}
              onClick={() => {
                V(x);
                window.scrollTo(0, 0);
              }}
            >
              <small>{x.tag}</small>
              {x.title}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

