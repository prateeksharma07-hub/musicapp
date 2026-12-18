export const sw = "Sa,re♭,Re,ga♭,Ga,Ma,Ma♯,Pa,dha♭,Dha,ni♭,Ni".split(",");
export const name = (n) =>
  "C C♯ D D♯ E F F♯ G G♯ A A♯ B".split(" ")[(n + 120) % 12] +
  (Math.floor(n / 12) - 1);
export const hz = (n) => 440 * 2 ** ((n - 69) / 12);
export function identify(f, base) {
  const midi = 69 + 12 * Math.log2(f / 440),
    delta = midi - base,
    n = Math.round(delta);
  return {
    midi,
    delta,
    western: name(Math.round(midi)),
    swar: sw[(n + 120) % 12],
    cents: Math.round((delta - n) * 100),
  };
}
export function date(offset = 0) {
  let d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
export const initial = {
  sa: 48,
  fine: 0,
  partner: "Pa",
  speed: 1150,
  levels: [62, 82, 76, 66],
  shine: 45,
  theme: "Stage",
  days: [],
  log: {},
  sessions: [],
  videos: [],
  meta: {},
  gate: -49,
};
export function streak(s) {
  let days = new Set(s.sessions.filter((x) => x.sec > 0).map((x) => x.date)),
    n = 0,
    start = days.has(date()) ? 0 : 1;
  while (days.has(date(-n - start))) n++;
  return n;
}
