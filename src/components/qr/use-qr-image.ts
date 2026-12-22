"use client";

import { useEffect, useState } from "react";

/** The picture for the middle once it has loaded; null while loading or when it fails, so the Ruka mark shows. */
export function useQrImage(src: string | null) {
  const [loaded, setLoaded] = useState<string | null>(null);
  useEffect(() => {
    if (!src) return;
    let live = true;
    const img = new Image();
    img.onload = () => { if (live && img.naturalWidth > 1) setLoaded(src); };
    img.src = src;
    return () => { live = false; };
  }, [src]);
  return src && loaded === src ? src : null;
}
