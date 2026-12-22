"use client";

import { useCallback, useState } from "react";
import { Play } from "lucide-react";

/** Loads the third-party player only when the visitor asks for it (spec #97). */
export function ClickToPlay({ src, title, provider, style }: { src: string; title: string; provider: string; style: React.CSSProperties }) {
  const [on, setOn] = useState(false);
  const tall = provider === "youtube";
  if (on) {
    return <iframe src={`${src}${src.includes("?") ? "&" : "?"}autoplay=1`} title={title} className="w-full border-0" style={{ ...style, aspectRatio: tall ? "16 / 9" : undefined, height: tall ? undefined : 152 }} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" loading="lazy" />;
  }
  const name = { youtube: "YouTube", spotify: "Spotify", soundcloud: "SoundCloud" }[provider] ?? provider;
  return (
    <button type="button" onClick={() => setOn(true)} className="flex w-full items-center justify-center gap-2 px-4 py-4 text-[15px] font-semibold" style={style}>
      <Play className="size-4" aria-hidden />
      Play on {name}
      <span className="sr-only">: {title}</span>
    </button>
  );
}

/** Hides a sensitive Block until the visitor chooses to see it. */
export function SensitiveGate({ children, style }: { children: React.ReactNode; style: React.CSSProperties }) {
  const [shown, setShown] = useState(false);
  if (shown) return <>{children}</>;
  return (
    <button type="button" onClick={() => setShown(true)} className="w-full px-4 py-3.5 text-left text-sm" style={style}>
      <b className="block">Sensitive content</b>
      <span className="opacity-80">Tap to show it.</span>
    </button>
  );
}

/** A site icon that swaps to its fallback if it can't load (some sites refuse icon requests). */
export function SiteIcon({ src, fallback, className }: { src: string; fallback: React.ReactNode; className?: string }) {
  const [failed, setFailed] = useState(false);
  const check = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && !img.naturalWidth) setFailed(true);
  }, []);
  if (failed) return <>{fallback}</>;
  // eslint-disable-next-line @next/next/no-img-element -- cached site icons
  return <img ref={check} src={src} alt="" className={className} onError={() => setFailed(true)} />;
}
