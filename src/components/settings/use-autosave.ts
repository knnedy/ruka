"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

type Result = { ok: true } | { ok: false; error: { message: string } };

/** Saves a text value a moment after typing stops; shows "Saved" briefly, toasts on failure. */
export function useAutosave(initial: string, save: (value: string) => Promise<Result>, valid: (v: string) => boolean = (v) => v.trim().length > 0) {
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(false);
  const last = useRef(initial);
  const fns = useRef({ save, valid });
  useEffect(() => { fns.current = { save, valid }; });
  useEffect(() => {
    if (value === last.current || !fns.current.valid(value)) return;
    const t = setTimeout(async () => {
      const r = await fns.current.save(value);
      if (!r.ok) return void toast(r.error.message);
      last.current = value;
      setSaved(true);
      setTimeout(() => setSaved(false), 1800);
    }, 700);
    return () => clearTimeout(t);
  }, [value]);
  return { value, setValue, saved };
}
