import Link from "next/link";
import { Logo } from "@/components/ruka/logo";
import { AccountMenu } from "./account-menu";
import { SidebarNav } from "./sidebar-nav";
import { TabBar } from "./tab-bar";

export function AppShell({ user, workspace, children }: { user: { name: string }; workspace: { name: string }; children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen md:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-screen flex-col gap-0.5 border-r px-3 py-[18px] md:flex">
        <Link href="/links" className="mb-[18px] self-start rounded-md px-2 py-0.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <Logo />
        </Link>
        <SidebarNav />
        <div className="mt-auto">
          <AccountMenu name={user.name} workspace={workspace.name} />
        </div>
      </aside>
      <main className="min-w-0 px-4 pt-4 pb-24 md:px-9 md:pt-[22px] md:pb-10">{children}</main>
      <TabBar />
    </div>
  );
}

export function PageHeader({ title, recap, actions }: { title: string; recap?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="mb-5">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-bold tracking-[-0.03em] md:text-[26px]">{title}</h1>
        {actions && <div className="ml-auto flex gap-2">{actions}</div>}
      </div>
      {recap && <p className="mt-1 text-[15px] text-ink-2 [&_b]:font-semibold [&_b]:text-ink">{recap}</p>}
    </header>
  );
}
