"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { GearIcon, LinksIcon, PageIcon, PlusIcon, StatsIcon } from "@/components/ruka/icons";
import { isCurrent } from "./nav";

const tabs = [
  { label: "Links", href: "/links", icon: LinksIcon },
  { label: "Link in bio", href: "/bio", icon: PageIcon },
  null,
  { label: "Stats", href: "/stats", icon: StatsIcon },
  { label: "Settings", href: "/settings", icon: GearIcon },
] as const;

/** Phones only: replaces the sidebar, with New link in the middle. */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 grid h-[68px] grid-cols-5 border-t bg-surface px-1.5 pt-1.5 pb-[max(10px,env(safe-area-inset-bottom))] md:hidden">
      {tabs.map((t) =>
        t === null ? (
          <Link key="new" href="/links?new=1" scroll={false} aria-label="New link" className="grid place-items-center">
            <span className="grid size-11 place-items-center rounded-[14px] bg-brand-fill text-white"><PlusIcon /></span>
          </Link>
        ) : (
          <Link key={t.href} href={t.href} aria-current={isCurrent(pathname, t.href) ? "page" : undefined} className={cn("flex flex-col items-center justify-center gap-[3px] text-[11px] font-semibold text-muted-foreground", isCurrent(pathname, t.href) && "text-ink [--fo:.2] [&_svg]:text-brand")}>
            <t.icon width={20} height={20} />
            {t.label}
          </Link>
        ),
      )}
    </nav>
  );
}
