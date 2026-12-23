import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/ruka/logo";
import { AccountMenu } from "./account-menu";
import { SidebarNav } from "./sidebar-nav";
import { JumpMenu } from "./jump-menu";
import { MobileSearch, SidebarSearch } from "./sidebar-search";
import { TabBar } from "./tab-bar";

type Tag = { id: string; name: string; color: string | null; count: number };

/** Sidebar on the page background; the page itself sits in one inset panel. */
export function AppShell({ user, workspace, linkCount, tags, children }: { user: { name: string; email: string; image?: string | null }; workspace: { name: string }; linkCount: number; tags: Tag[]; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg md:grid md:h-screen md:grid-cols-[244px_minmax(0,1fr)]">
      <aside className="hidden min-h-0 flex-col gap-1 overflow-y-auto py-3.5 pr-2.5 pl-3.5 md:flex">
        <Link href="/links" className="mb-2 self-start rounded-md px-1.5 py-1 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"><Logo /></Link>
        <div className="flex items-center gap-2.5 rounded-[10px] px-2 py-1.5">
          <span className="grid size-[26px] shrink-0 place-items-center rounded-[7px] bg-linear-140 from-brand to-amber-500 text-xs font-extrabold text-white" aria-hidden>{workspace.name.charAt(0).toUpperCase()}</span>
          <span className="min-w-0"><b className="block truncate text-[13.5px] leading-tight font-semibold">{workspace.name}</b><small className="text-xs text-muted-foreground">Personal</small></span>
        </div>
        <SidebarSearch />
        <Suspense>
          <SidebarNav linkCount={linkCount} tags={tags} />
        </Suspense>
        <div className="mt-auto pt-3"><AccountMenu name={user.name} detail={user.email} image={user.image} /></div>
      </aside>
      <div className="flex min-h-0 flex-col md:py-2 md:pr-2">
        <header className="flex items-center gap-3 px-4 pt-3 md:hidden">
          <Link href="/links"><Logo className="text-xl" /></Link>
          <div className="ml-auto flex items-center gap-1"><MobileSearch /><AccountMenu name={user.name} detail={user.email} image={user.image} compact /></div>
        </header>
        {/* relative: absolutely placed children (sr-only inputs) stay inside the scroller, so the window never scrolls. */}
        <main className="relative min-h-0 flex-1 overflow-y-auto bg-surface pb-24 md:rounded-[14px] md:pb-0 md:shadow-[0_0_0_1px_var(--line),0_1px_2px_rgb(0_0_0/0.04)]">{children}</main>
      </div>
      <TabBar />
      <JumpMenu />
    </div>
  );
}

export function PageHeader({ title, recap, actions, badge }: { title: string; recap?: React.ReactNode; actions?: React.ReactNode; badge?: React.ReactNode }) {
  return (
    <header className="px-4 pt-4 md:px-6 md:pt-[18px]">
      <div className="flex items-center gap-3">
        <h1 className="text-[22px] font-bold tracking-[-0.03em]">{title}</h1>
        {badge}
        {actions && <div className="ml-auto flex gap-2">{actions}</div>}
      </div>
      {recap && <p className="mt-1 text-[13.5px] text-muted-foreground [&_b]:font-semibold [&_b]:text-ink">{recap}</p>}
    </header>
  );
}

export function PageBody({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={["px-4 py-4 md:px-6 md:py-5", className].filter(Boolean).join(" ")}>{children}</div>;
}
