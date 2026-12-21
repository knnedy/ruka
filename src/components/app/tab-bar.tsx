"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, FileText, Link2, Plus, Settings } from "lucide-react";
import { cn } from "cn";
import { isCurrent } from "./nav";

const tabs = [
  { label: "Links", href: "/links", icon: Link2 },
  { label: "Bio page", href: "/bio", icon: FileText },
  null,
  { label: "Stats", href: "/stats", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
] as const;

/** Phones only: replaces the sidebar, with New link in the middle. */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-40 grid h-[72px] grid-cols-5 border-t bg-surface px-2 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] md:hidden"
    >
      {tabs.map((t) =>
        t === null ? (
          <Link key="new" href="/links?new=1" aria-label="New link" className="grid place-items-center">
            <span className="grid size-[46px] place-items-center rounded-[15px] bg-brand-fill text-white">
              <Plus className="size-5" />
            </span>
          </Link>
        ) : (
          <Link
            key={t.href}
            href={t.href}
            aria-current={isCurrent(pathname, t.href) ? "page" : undefined}
            className={cn(
              "flex flex-col items-center justify-center gap-[3px] text-[11px] font-semibold text-muted-foreground",
              isCurrent(pathname, t.href) && "text-ink"
            )}
          >
            <t.icon className="size-5" />
            {t.label}
          </Link>
        )
      )}
    </nav>
  );
}
