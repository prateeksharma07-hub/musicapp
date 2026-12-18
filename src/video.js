export function videoId(value) {
  try {
    const u = new URL(value.trim()),
      host = u.hostname.replace(/^(www\.|m\.|music\.)/, "");
    if (!["youtu.be", "youtube.com", "youtube-nocookie.com"].includes(host))
      return;
    const v =
      host === "youtu.be"
        ? u.pathname.slice(1)
        : u.searchParams.get("v") ||
          u.pathname.match(/^\/(shorts|embed|live)\/([^/]+)/)?.[2];
    return /^[\w-]{11}$/.test(v) ? v : null;
  } catch {
    return null;
  }
}
