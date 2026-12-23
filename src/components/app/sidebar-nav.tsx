"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "cn";
import { tagColor } from "@/lib/links/tag-color";
import { isCurrent, mainNav, workspaceNav } from "./nav";

const item =
  "flex h-[34px] items-center gap-2.5 rounded-[9px] px-2.5 text-[14px] font-medium text-ink-2 transition-colors hover:bg-black/[.04] hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none dark:hover:bg-white/[.05]";
const active = "bg-surface font-semibold text-ink shadow-[0_0_0_1px_var(--line),0_1px_2px_rgb(0_0_0/0.04)] [--fo:.2] [&_svg]:text-brand hover:bg-surface dark:hover:bg-surface";

export function SidebarNav({ linkCount, tags }: { linkCount: number; tags: { id: string; name: string; color: string | null; count: number }[] }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const tagParam = pathname === "/links" ? params.get("tag") : null;
  return (
    <nav aria-label="Main" className="flex flex-col gap-0.5">
      {mainNav.map(({ label, href, icon: Icon }) => (
        <Link key={href} href={href} aria-current={isCurrent(pathname, href) && !tagParam ? "page" : undefined} className={cn(item, isCurrent(pathname, href) && !tagParam && active)}>
          <Icon />
          {label}
          {href === "/links" && <span className="ml-auto text-xs font-normal text-muted-foreground">{linkCount}</span>}
        </Link>
      ))}
      {tags.length > 0 && (
        <>
          <p className="mx-2.5 mt-4 mb-1 text-[11.5px] font-semibold text-muted-foreground">Tags</p>
          {tags.slice(0, 8).map((t) => (
            <Link key={t.id} href={`/links?tag=${t.id}`} aria-current={tagParam === t.id ? "page" : undefined} className={cn(item, "h-[30px] text-[13.5px]", tagParam === t.id && active)}>
              <i className="size-2 rounded-[3px]" style={{ background: tagColor(t.name, t.color) }} aria-hidden />
              <span className="truncate">{t.name}</span>
              <span className="ml-auto text-xs font-normal text-muted-foreground">{t.count}</span>
            </Link>
          ))}
        </>
      )}
      <p className="mx-2.5 mt-4 mb-1 text-[11.5px] font-semibold text-muted-foreground">Workspace</p>
      {workspaceNav.map(({ label, href, icon: Icon }) => (
        <Link key={href} href={href} aria-current={isCurrent(pathname, href) ? "page" : undefined} className={cn(item, isCurrent(pathname, href) && active)}>
          <Icon />
          {label}
        </Link>
      ))}
    </nav>
  );
}
