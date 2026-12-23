"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "cn";
import { CheckIcon, SearchIcon, SortIcon, TagIcon } from "@/components/ruka/icons";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { tagColor } from "@/lib/links/tag-color";

type Counts = { all: number; active: number; paused: number; expired: number };
const STATUSES = [["all", "All"], ["active", "Active"], ["paused", "Paused"], ["expired", "Expired"]] as const;
const ghost = "inline-flex h-[30px] items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none aria-expanded:bg-sunken";

export function LinksToolbar({ counts, tags }: { counts: Counts; tags: { id: string; name: string; color: string | null; count: number }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [tagQuery, setTagQuery] = useState("");
  const first = useRef(true);
  const status = params.get("status") ?? "all";
  const sort = params.get("sort") ?? "recent";
  const tag = params.get("tag");
  const visibleTags = useMemo(() => tags.filter((t) => t.name.toLowerCase().includes(tagQuery.toLowerCase())), [tags, tagQuery]);

  const go = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) if (v) next.set(k, v); else next.delete(k);
    next.delete("page");
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const id = setTimeout(() => go({ q: q.trim() || null }), 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only typing triggers a search
  }, [q]);

  return (
    <div className="flex flex-wrap items-center gap-2 border-b px-4 py-2 md:px-6">
      <div role="group" aria-label="Filter by status" className="flex items-center gap-0.5 rounded-[10px] bg-sunken p-[3px] max-md:w-full">
        {STATUSES.map(([value, label]) => {
          const on = status === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={on}
              onClick={() => go({ status: value === "all" ? null : value })}
              className={cn(
                "inline-flex h-7 items-center justify-center gap-1.5 rounded-[7px] px-2.5 text-[13px] font-semibold whitespace-nowrap text-muted-foreground transition-colors hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none max-md:flex-1",
                on && "bg-surface text-ink shadow-[0_1px_2px_rgb(0_0_0/0.08),0_0_0_1px_var(--line)]",
              )}
            >
              {label}
              <span className={cn("rounded-full px-1.5 text-[11px] leading-[18px] font-semibold tabular-nums", on ? "bg-sunken text-ink-2" : "text-muted-foreground/80")}>{counts[value]}</span>
            </button>
          );
        })}
      </div>
      <div className="ml-auto flex items-center gap-1.5 max-md:w-full">
        <label className="flex h-[30px] items-center gap-2 rounded-lg bg-sunken px-2.5 text-muted-foreground focus-within:shadow-[0_0_0_1.5px_var(--ink)] max-md:flex-1 md:w-[220px]">
          <SearchIcon width={15} height={15} />
          <span className="sr-only">Search links</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search links" className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-muted-foreground" />
        </label>
        {tags.length > 0 && (
          <Popover>
            <PopoverTrigger className={ghost}>
              <TagIcon width={15} height={15} />
              Tags
              {tag && <span className="grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1.5 text-[11px] text-bg">1</span>}
            </PopoverTrigger>
            <PopoverContent align="end" className="w-60 gap-0 p-1.5">
              <label className="mb-1 flex h-8 items-center gap-2 border-b px-2 text-muted-foreground">
                <SearchIcon width={14} height={14} />
                <span className="sr-only">Find a tag</span>
                <input autoFocus value={tagQuery} onChange={(e) => setTagQuery(e.target.value)} placeholder="Find a tag" className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-muted-foreground" />
              </label>
              <div className="max-h-64 overflow-y-auto" role="listbox" aria-label="Tags">
                {visibleTags.map((t) => {
                  const on = tag === t.id;
                  return (
                    <button key={t.id} type="button" role="option" aria-selected={on} onClick={() => go({ tag: on ? null : t.id })} className="flex h-8 w-full items-center gap-2.5 rounded-[7px] px-2 text-left text-[13.5px] hover:bg-sunken focus-visible:bg-sunken focus-visible:outline-none">
                      <span className={cn("grid size-4 place-items-center rounded-[5px] shadow-[inset_0_0_0_1.5px_var(--line-2)]", on && "bg-ink text-bg shadow-none")}>{on && <CheckIcon width={11} height={11} />}</span>
                      <i className="size-2 rounded-[3px]" style={{ background: tagColor(t.name, t.color) }} />
                      <span className="truncate">{t.name}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{t.count}</span>
                    </button>
                  );
                })}
                {visibleTags.length === 0 && <p className="px-2 py-2 text-[13px] text-muted-foreground">No tags match.</p>}
              </div>
            </PopoverContent>
          </Popover>
        )}
        <button type="button" className={ghost} onClick={() => go({ sort: sort === "clicks" ? null : "clicks" })} aria-label={`Sorted by ${sort === "clicks" ? "most clicked" : "newest"}. Change sort`}>
          <SortIcon width={15} height={15} />
          <span className="max-sm:hidden">{sort === "clicks" ? "Most clicked" : "Newest"}</span>
        </button>
      </div>
    </div>
  );
}
