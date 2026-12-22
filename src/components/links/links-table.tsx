"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { cn } from "cn";
import { Arc } from "@/components/ruka/arc";
import { CopyIcon, LockIcon, PencilIcon, QrSmallIcon } from "@/components/ruka/icons";
import { tagColor } from "@/lib/links/tag-color";
import { Favicon } from "./favicon";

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
};

const action = "grid size-[30px] place-items-center rounded-[7px] text-muted-foreground transition-colors hover:bg-surface hover:text-ink hover:shadow-[inset_0_0_0_1px_var(--line-2)] focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export function LinksTable({ rows }: { rows: LinkTableRow[] }) {
  const router = useRouter();
  async function copy(r: LinkTableRow) {
    const short = `${r.host}/${r.slug}`;
    const ok = await navigator.clipboard?.writeText(`https://${short}`).then(() => true, () => false);
    toast(ok ? `Copied ${short}` : `Couldn't copy. The link is ${short}`);
  }
  return (
    <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
      <thead className="max-md:sr-only">
        <tr className="text-left text-xs font-semibold text-muted-foreground [&>th]:sticky [&>th]:top-0 [&>th]:z-[1] [&>th]:h-9 [&>th]:border-b [&>th]:bg-surface [&>th]:px-3 [&>th]:font-semibold">
          <th className="pl-4 md:w-[30%] md:pl-6">Short link</th>
          <th className="hidden md:table-cell">Goes to</th>
          <th className="hidden w-[150px] lg:table-cell">Tags</th>
          <th className="w-[96px] text-right md:w-[118px]">Clicks</th>
          <th className="hidden w-[112px] pr-4 text-right md:table-cell">Created</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} onClick={(e) => { if (!(e.target as HTMLElement).closest("a, button")) router.push(`/links/${r.id}`); }} className={cn("group cursor-pointer [&>td]:h-[52px] [&>td]:border-b [&>td]:px-3 [&>td]:transition-colors hover:[&>td]:bg-hover", r.state?.inactive && "[&_.dim]:opacity-45")}>
            <td className="pl-4 md:pl-6">
              <div className="flex min-w-0 items-center gap-[11px]">
                <Favicon host={r.destHost} className="dim" />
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
  );
}
