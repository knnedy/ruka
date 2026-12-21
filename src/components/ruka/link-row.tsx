"use client";

import Link from "next/link";
import { Copy, Pencil } from "lucide-react";
import { cn } from "cn";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Arc } from "./arc";
import { SiteTile } from "./site-tile";

export type LinkRowData = {
  href: string;
  editHref?: string;
  host: string;
  slug: string;
  destination: string;
  meta: string;
  status?: { label: string; variant?: "default" | "live" | "warn" | "destructive" };
  clicks: number;
  change?: string;
  inactive?: boolean;
};

/** One Link: site tile, short link, arc, destination. Actions show on hover and focus. */
export function LinkRow({ link, onCopy }: { link: LinkRowData; onCopy?: () => void }) {
  return (
    <div className={cn("group relative grid grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-4 px-[18px] py-[13px] hover:bg-hover focus-within:bg-hover md:grid-cols-[34px_minmax(0,1fr)_110px_110px_136px]", link.inactive && "text-muted-foreground")}>
      <SiteTile url={link.destination} className={cn(link.inactive && "opacity-50")} />
      <div className="min-w-0">
        <div className="flex min-w-0 flex-col gap-px md:flex-row md:items-center md:gap-2">
          <Link href={link.href} className="truncate text-[15px] font-semibold tracking-[-0.01em] text-ink after:absolute after:inset-0 focus-visible:outline-none md:shrink-0">
            <span className="font-normal text-muted-foreground">{link.host}/</span>
            {link.slug}
          </Link>
          <Arc className="hidden text-line-2 transition-colors group-hover:text-brand group-focus-within:text-brand md:block" label="goes to" />
          <span className="truncate text-[13px] text-muted-foreground md:text-sm">{link.destination}</span>
        </div>
        <p className="mt-0.5 hidden text-[12.5px] text-muted-foreground md:block">{link.meta}</p>
      </div>
      <div className="hidden md:block">{link.status && <Badge variant={link.status.variant ?? "default"}>{link.status.label}</Badge>}</div>
      <div className="text-right">
        <b className="block text-base font-semibold text-ink">{link.clicks.toLocaleString("en-US")}</b>
        {link.change && <small className={cn("text-[12.5px]", link.inactive ? "text-muted-foreground" : "text-ok")}>{link.change}</small>}
      </div>
      <div className="relative z-10 hidden justify-end gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 md:flex">
        <Button size="sm" variant="outline" onClick={onCopy}>
          <Copy />
          Copy
        </Button>
        {link.editHref && (
          <Link href={link.editHref} scroll={false} className={buttonVariants({ size: "icon-sm", variant: "outline" })} aria-label={`Edit ${link.host}/${link.slug}`}>
            <Pencil />
          </Link>
        )}
      </div>
    </div>
  );
}
