"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowDownUp, Search } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";

type Counts = { all: number; active: number; paused: number; expired: number };
const STATUSES = [["all", "All"], ["active", "Active"], ["paused", "Paused"], ["expired", "Expired"]] as const;

export function LinkFilters({ counts, tags }: { counts: Counts; tags: { id: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const first = useRef(true);

  const go = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    next.delete("page");
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const id = setTimeout(() => go({ q: q.trim() || null }), 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only the typed query should trigger this
  }, [q]);

  const status = params.get("status") ?? "all";
  const sort = params.get("sort") ?? "recent";
  return (
    <div className="mb-2.5 flex flex-wrap items-center gap-2">
      <nav aria-label="Filter by status" className="flex rounded-md bg-sunken p-[3px]">
        {STATUSES.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={status === value}
            onClick={() => go({ status: value === "all" ? null : value })}
            className={cn(
              "rounded-sm px-3 py-1.5 text-[13.5px] font-semibold text-muted-foreground transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              status === value && "bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:shadow-[0_0_0_1px_var(--line-2)]"
            )}
          >
            {label}
            <span className="ml-1 font-medium opacity-70">{counts[value]}</span>
          </button>
        ))}
      </nav>
      {tags.length > 0 && (
        <select
          aria-label="Filter by tag"
          value={params.get("tag") ?? ""}
          onChange={(e) => go({ tag: e.target.value || null })}
          className="h-9 rounded-md border border-line-2 bg-surface px-2.5 text-sm font-semibold"
        >
          <option value="">All tags</option>
          {tags.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      )}
      <div className="ml-auto flex w-full gap-2 sm:w-auto">
        <label className="flex h-9 flex-1 items-center gap-2 rounded-md border border-line-2 bg-surface px-2.5 text-muted-foreground focus-within:border-ink sm:w-64 sm:flex-none">
          <Search className="size-4" aria-hidden />
          <span className="sr-only">Search links</span>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search links"
            className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted-foreground"
          />
        </label>
        <Button variant="outline" onClick={() => go({ sort: sort === "clicks" ? null : "clicks" })} aria-label={`Sort: ${sort === "clicks" ? "most clicked" : "newest"}. Change sort`}>
          <ArrowDownUp />
          {sort === "clicks" ? "Most clicked" : "Newest"}
        </Button>
      </div>
    </div>
  );
}
