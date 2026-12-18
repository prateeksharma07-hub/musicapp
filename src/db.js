const db = new Promise((ok, no) => {
  const req = indexedDB.open("mehfil", 1);
  req.onupgradeneeded = () => req.result.createObjectStore("takes");
  req.onsuccess = () => ok(req.result);
  req.onerror = () => no(req.error);
});
export async function take(id, data) {
  const store = (await db).transaction(
    "takes",
    data ? "readwrite" : "readonly",
  );
  const req = data
    ? store.objectStore("takes").put(data, id)
    : store.objectStore("takes").get(id);
  return new Promise((ok, no) => {
    store.oncomplete = () => ok(req.result);
    store.onabort = () => no(store.error);
  });
}
export async function pack(s) {
  const blobs = {};
  for (const x of s.sessions)
    if (x.clip) {
      const b = await take(x.clip);
      if (!b) throw Error("Missing recording");
      blobs[x.clip] = await new Promise((ok, no) => {
        const r = new FileReader();
        r.onload = () => ok(r.result);
        r.onerror = no;
        r.readAsDataURL(b);
      });
    }
  const a = document.createElement("a");
  a.download = "Mehfil-backup.json";
  a.href = URL.createObjectURL(
    new Blob([JSON.stringify({ version: 1, s, blobs })], {
      type: "application/json",
    }),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
export async function unpack(file) {
  const { s, version, blobs } = JSON.parse(await file.text());
  if (
    !Number.isFinite(s?.speed) ||
    !Number.isFinite(s?.fine) ||
    s.sa < 39 ||
    s.sa > 68 ||
    !s.levels?.every?.((x) => Number.isFinite(x) && x >= 0 && x <= 100) ||
    version !== 1 ||
    ![s.days, s.sessions, s.videos, s.levels].every(Array.isArray) ||
    !s.meta ||
    !s.log ||
    !Number.isFinite(s.sa) ||
    !["Pa", "Ma", "Ni"].includes(s.partner) ||
    s.speed < 550 ||
    s.speed > 2200 ||
    s.levels.length !== 4
  )
    throw Error("Invalid backup");
  const ids = new Map();
  for (const x of s.sessions)
    if (x.clip) {
      let d = blobs[x.clip];
      if (!/^data:audio\/[\w.+;-]+(?:=[\w.+-]+)?;base64,/.test(d))
        throw Error("Missing audio");
      const id = crypto.randomUUID();
      await take(id, await (await fetch(d)).blob());
      ids.set(x.clip, id);
      x.clip = id;
    }
  for (const e of Object.values(s.log))
    if (e.attach) e.attach = e.attach.map((k) => ids.get(k)).filter(Boolean);
  return s;
}
