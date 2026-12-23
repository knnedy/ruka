"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { cn } from "cn";
import { Arc } from "@/components/ruka/arc";
import { CopyIcon, LockIcon, PencilIcon, QrSmallIcon } from "@/components/ruka/icons";
import { tagColor } from "@/lib/links/tag-color";
import { Checkbox } from "@/components/ui/checkbox";
import { BulkBar } from "./bulk-bar";
import { Favicon } from "./favicon";
import { copyText } from "@/lib/copy-text";

export type LinkTableRow = {
  id: string;
  host: string;
  slug: string;
  destHost: string;
  destPath: string;
  tags: { id: string; name: string }[];
  clicks: number;
  weekClicks: number;
  created: string;
  state: { label: string; tone: "muted" | "warn" | "danger"; inactive: boolean } | null;
  hasPassword: boolean;
  paused: boolean;
};

const action = "grid size-[30px] place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-surface hover:text-ink hover:shadow-[inset_0_0_0_1px_var(--line-2)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export function LinksTable({ rows, tags }: { rows: LinkTableRow[]; tags: { id: string; name: string }[] }) {
  const router = useRouter();
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  // Only rows still on screen count, so paging or filtering drops the rest.
  const selected = useMemo(() => rows.filter((r) => picked.has(r.id)), [rows, picked]);
  const selecting = selected.length > 0;
  const allOn = selected.length === rows.length;
  const toggle = (id: string, on: boolean) => setPicked((p) => { const n = new Set(p); if (on) n.add(id); else n.delete(id); return n; });
  const clear = () => setPicked(new Set());

  useEffect(() => {
    if (!selecting) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented || document.querySelector("[role=dialog], [data-slot=popover-content]")) return;
      setPicked(new Set());
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selecting]);

  async function copy(r: LinkTableRow) {
    const short = `${r.host}/${r.slug}`;
    const ok = await copyText(`https://${short}`);
    toast(ok ? `Copied ${short}` : `Couldn't copy. The link is ${short}`);
  }
  return (
    <>
    <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
      <thead className="max-md:sr-only">
        <tr className="text-left text-xs font-semibold text-muted-foreground [&>th]:sticky [&>th]:top-0 [&>th]:z-[1] [&>th]:h-9 [&>th]:border-b [&>th]:bg-surface [&>th]:px-3 [&>th]:font-semibold">
          <th className="pl-4 md:w-[30%] md:pl-6">
            <span className="flex items-center gap-[11px]">
              <span className="group/all grid size-[30px] shrink-0 place-items-center">
                <Checkbox
                  checked={selecting && allOn}
                  indeterminate={selecting && !allOn}
                  onCheckedChange={(on) => setPicked(on && !selecting ? new Set(rows.map((r) => r.id)) : new Set())}
                  aria-label={selecting ? "Clear selection" : "Select all links on this page"}
                  className={cn("size-[18px] rounded-[5px] border-line-2 bg-surface transition-opacity data-indeterminate:border-primary data-indeterminate:bg-primary dark:data-indeterminate:bg-primary data-indeterminate:text-primary-foreground data-indeterminate:[&_svg]:hidden data-indeterminate:before:h-[2px] data-indeterminate:before:w-2 data-indeterminate:before:rounded-full data-indeterminate:before:bg-current", !selecting && "opacity-0 group-hover/all:opacity-100 focus-visible:opacity-100")}
                />
              </span>
              Short link
            </span>
          </th>
          <th className="hidden md:table-cell">Goes to</th>
          <th className="hidden w-[150px] lg:table-cell">Tags</th>
          <th className="w-[96px] text-right md:w-[118px]">Clicks</th>
          <th className="hidden w-[112px] pr-4 text-right md:table-cell">Created</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} data-selected={picked.has(r.id) || undefined} onClick={(e) => {
            if ((e.target as HTMLElement).closest("a, button, [role=checkbox], input")) return;
            if (selecting) toggle(r.id, !picked.has(r.id)); else router.push(`/links/${r.id}`);
          }} className={cn("group cursor-pointer [&>td]:h-[52px] [&>td]:border-b [&>td]:px-3 [&>td]:transition-colors hover:[&>td]:bg-hover data-selected:[&>td]:bg-sunken", r.state?.inactive && "[&_.dim]:opacity-45")}>
            <td className="pl-4 md:pl-6">
              <div className="flex min-w-0 items-center gap-[11px]">
                {/* The site icon turns into a checkbox on hover or focus; on phones, tapping it selects. */}
                <span className="relative size-[30px] shrink-0">
                  <Favicon host={r.destHost} className={cn("dim", selecting ? "invisible" : "md:group-hover:invisible md:group-focus-within:invisible")} />
                  <Checkbox
                    checked={picked.has(r.id)}
                    onCheckedChange={(on) => toggle(r.id, on)}
                    aria-label={`Select ${r.host}/${r.slug}`}
                    className={cn("absolute inset-0 m-auto size-[18px] rounded-[5px] border-line-2 bg-surface transition-opacity", selecting ? "opacity-100" : "opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100")}
                  />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <Link href={`/links/${r.id}`} className="dim truncate text-[14.5px] font-semibold tracking-[-0.01em] text-ink focus-visible:underline focus-visible:outline-none">
                      <span className="font-medium text-muted-foreground"><span className="max-sm:hidden">{r.host}</span>/</span>{r.slug}
                    </Link>
                    {r.hasPassword && !r.state && <span className="inline-flex h-5 shrink-0 items-center gap-1 rounded-md bg-sunken px-1.5 text-[11.5px] font-semibold text-ink-2"><LockIcon width={11} height={11} />Password</span>}
                    {r.state && (
                      <span className={cn("inline-flex h-5 shrink-0 items-center gap-1.5 rounded-md px-1.5 text-[11.5px] font-semibold before:size-1.5 before:rounded-full before:bg-current before:opacity-70", r.state.tone === "warn" ? "bg-warn/12 text-warn" : r.state.tone === "danger" ? "bg-danger/10 text-danger" : "bg-sunken text-ink-2")}>{r.state.label}</span>
                    )}
                  </div>
                  <p className="truncate text-[13px] text-muted-foreground md:hidden"><b className="font-medium text-ink-2">{r.destHost}</b>{r.destPath}</p>
                </div>
              </div>
            </td>
            <td className="hidden md:table-cell">
              <div className="flex min-w-0 items-center gap-2 text-muted-foreground">
                <Arc className="h-[11px] w-[22px] text-line-2 transition-colors group-hover:text-brand" label="goes to" />
                <span className="truncate"><b className="font-medium text-ink-2">{r.destHost}</b>{r.destPath}</span>
              </div>
            </td>
            <td className="hidden lg:table-cell">
              <div className="flex gap-1 overflow-hidden">
                {r.tags.slice(0, 2).map((t) => (
                  <span key={t.id} className="inline-flex h-[22px] shrink-0 items-center gap-[5px] rounded-full px-2 text-xs text-ink-2 shadow-[inset_0_0_0_1px_var(--line-2)]">
                    <i className="size-1.5 rounded-[2px]" style={{ background: tagColor(t.name) }} />
                    {t.name}
                  </span>
                ))}
                {r.tags.length > 2 && <span className="text-xs text-muted-foreground">+{r.tags.length - 2}</span>}
              </div>
            </td>
            <td className="text-right">
              <b className="font-semibold">{r.clicks.toLocaleString("en-US")}</b>
              <small className={cn("ml-1.5 text-xs font-semibold max-md:block max-md:ml-0", r.state?.inactive || !r.weekClicks ? "font-medium text-muted-foreground" : "text-ok")}>
                {r.state?.inactive ? r.state.label.split(" ")[0].toLowerCase() : r.weekClicks ? `+${r.weekClicks.toLocaleString("en-US")}` : "—"}
              </small>
            </td>
            <td className="hidden pr-4 text-right md:table-cell">
              <span className="text-muted-foreground group-hover:hidden group-focus-within:hidden">{r.created}</span>
              <span className="hidden justify-end gap-0.5 group-hover:flex group-focus-within:flex">
                <button type="button" className={action} onClick={() => copy(r)} aria-label={`Copy ${r.host}/${r.slug}`}><CopyIcon width={16} height={16} /></button>
                <Link href={`/links/${r.id}#qr`} className={action} aria-label={`QR code for ${r.host}/${r.slug}`}><QrSmallIcon width={16} height={16} /></Link>
                <Link href={`/links?edit=${r.id}`} scroll={false} className={action} aria-label={`Edit ${r.host}/${r.slug}`}><PencilIcon width={16} height={16} /></Link>
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
    <BulkBar selected={selected} total={rows.length} tags={tags} onSelectAll={() => setPicked(new Set(rows.map((r) => r.id)))} onClear={clear} />
    </>
  );
}
