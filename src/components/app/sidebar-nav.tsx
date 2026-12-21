"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "cn";
import { appNav, isCurrent } from "./nav";

export function SidebarNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-0.5">
      {appNav.map(({ label, href, icon: Icon }) => {
        const current = isCurrent(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={current ? "page" : undefined}
            className={cn(
              "flex h-9 items-center gap-2.5 rounded-[9px] px-2.5 font-medium text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
              current && "bg-surface text-ink shadow-[0_0_0_1px_var(--line)] hover:bg-surface"
            )}
          >
            <Icon className="size-[18px]" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
