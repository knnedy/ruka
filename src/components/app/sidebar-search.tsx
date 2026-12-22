"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { SearchIcon } from "@/components/ruka/icons";

/** Searches Links from anywhere; ⌘K or / focuses it. */
export function SidebarSearch() {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, select, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return (
    <form
      role="search"
      className="my-1.5 mb-2.5 flex h-[34px] items-center gap-2 rounded-[9px] bg-surface px-2.5 text-muted-foreground shadow-[0_0_0_1px_var(--line),0_1px_2px_rgb(0_0_0/0.04)] focus-within:shadow-[0_0_0_1.5px_var(--ink)]"
      onSubmit={(e) => {
        e.preventDefault();
        const q = input.current?.value.trim();
        router.push(q ? `/links?q=${encodeURIComponent(q)}` : "/links");
        input.current?.blur();
      }}
    >
      <SearchIcon width={15} height={15} />
      <label htmlFor="global-search" className="sr-only">Search links</label>
      <input ref={input} id="global-search" type="search" placeholder="Search" className="min-w-0 flex-1 bg-transparent text-[13.5px] text-ink outline-none placeholder:text-muted-foreground" />
      <kbd className="grid h-5 min-w-5 place-items-center rounded-[5px] px-1 font-sans text-[11px] font-semibold shadow-[inset_0_0_0_1px_var(--line-2)]">⌘K</kbd>
    </form>
  );
}
