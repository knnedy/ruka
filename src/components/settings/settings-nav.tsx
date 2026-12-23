"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";

export const SECTIONS = [
  { id: "profile", label: "Profile", short: "Profile" },
  { id: "security", label: "Sign-in and devices", short: "Sign-in" },
  { id: "appearance", label: "Appearance", short: "Appearance" },
  { id: "workspace", label: "Workspace", short: "Workspace" },
  { id: "data", label: "Import and export", short: "Import" },
  { id: "privacy", label: "Privacy", short: "Privacy" },
  { id: "delete", label: "Delete account", short: "Delete account" },
] as const;

/** The section list: sticky on wide screens, a row of chips on narrow ones. */
export function SettingsNav({ variant }: { variant: "side" | "chips" }) {
  const [current, setCurrent] = useState<string>("profile");
  useEffect(() => {
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) seen.set(e.target.id, e.isIntersecting);
      const first = SECTIONS.find((s) => seen.get(s.id));
      if (first) setCurrent(first.id);
    }, { rootMargin: "-8% 0px -65% 0px" });
    for (const s of SECTIONS) { const el = document.getElementById(s.id); if (el) io.observe(el); }
    return () => io.disconnect();
  }, []);

  if (variant === "chips") {
    return (
      <nav aria-label="Settings sections" className="-mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 [scrollbar-width:none] @[64rem]:hidden">
        {SECTIONS.map((s) => (
          <a key={s.id} href={`#${s.id}`} className="inline-flex h-[30px] shrink-0 items-center rounded-full bg-sunken px-3 text-[12.5px] font-semibold text-ink-2 shadow-[inset_0_0_0_1px_var(--line)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{s.short}</a>
        ))}
      </nav>
    );
  }
  return (
    <nav aria-label="Settings sections" className="sticky top-5 hidden flex-col gap-0.5 @[64rem]:flex">
      {SECTIONS.map((s) => (
        <a key={s.id} href={`#${s.id}`} aria-current={current === s.id ? "true" : undefined}
          className={cn("flex h-8 items-center rounded-lg px-2.5 text-[13.5px] font-semibold hover:bg-hover focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            s.id === "delete" ? "text-danger" : current === s.id ? "text-ink" : "text-muted-foreground hover:text-ink",
            current === s.id && "bg-sunken shadow-[inset_0_0_0_1px_var(--line)]")}>
          {s.label}
        </a>
      ))}
    </nav>
  );
}
