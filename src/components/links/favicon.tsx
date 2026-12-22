"use client";

import { useState } from "react";
import { cn } from "cn";
import { WebIcon } from "@/components/ruka/icons";

/** The destination's real icon, fetched and cached by Ruka; a neutral globe when it has none. */
export function Favicon({ host, className }: { host: string; className?: string }) {
  const [failed, setFailed] = useState(!host);
  const [loaded, setLoaded] = useState(false);
  return (
    <span className={cn("grid size-[30px] shrink-0 place-items-center rounded-lg", failed ? "bg-sunken text-muted-foreground" : loaded ? "bg-white shadow-[inset_0_0_0_1px_var(--line)]" : "animate-pulse bg-sunken motion-reduce:animate-none", className)} aria-hidden>
      {failed ? (
        <WebIcon width={16} height={16} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- served by Ruka's own icon cache
        <img src={`/api/favicon?host=${encodeURIComponent(host)}`} alt="" width={16} height={16} loading="lazy" onLoad={() => setLoaded(true)} onError={() => setFailed(true)} className={loaded ? undefined : "opacity-0"} />
      )}
    </span>
  );
}
