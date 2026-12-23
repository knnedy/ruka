// Turns a shared YouTube, Spotify or SoundCloud URL into its privacy-friendlier embed URL.
export function embedUrl(provider: "youtube" | "spotify" | "soundcloud", raw: string): string | null {
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  const host = url.hostname.replace(/^(www\.|m\.|music\.)/, "");
  if (provider === "youtube") {
    let id: string | null = null;
    if (host === "youtu.be") id = url.pathname.slice(1);
    else if (host === "youtube.com") id = url.searchParams.get("v") ?? /^\/(?:shorts|embed|live)\/([^/]+)/.exec(url.pathname)?.[1] ?? null;
    return id && /^[\w-]{6,20}$/.test(id) ? `https://www.youtube-nocookie.com/embed/${id}` : null;
  }
  if (provider === "spotify") {
    const m = host === "open.spotify.com" ? /^\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]{10,40})/.exec(url.pathname) : null;
    return m ? `https://open.spotify.com/embed/${m[1]}/${m[2]}` : null;
  }
  if (host === "soundcloud.com" && url.pathname.split("/").filter(Boolean).length >= 2) {
    return `https://w.soundcloud.com/player/?url=${encodeURIComponent(`https://soundcloud.com${url.pathname}`)}&visual=true`;
  }
  return null;
}
