"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Re-reads the screen every minute while the tab is visible, so new clicks show up. */
export function AutoRefresh({ every = 60_000 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, every);
    return () => clearInterval(t);
  }, [router, every]);
  return null;
}
