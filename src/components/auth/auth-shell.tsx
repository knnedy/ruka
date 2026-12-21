import Link from "next/link";
import { Lock } from "lucide-react";
import { Logo } from "@/components/ruka/logo";

/** Split layout: the form on the left, what Ruka does on the right (hidden on small screens). */
export function AuthShell({ children, showcase, fine }: { children: React.ReactNode; showcase: React.ReactNode; fine: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="flex flex-col bg-surface px-6 py-7 sm:px-10 dark:bg-bg">
        <Link href="/" className="self-start rounded-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
          <Logo />
        </Link>
        <div className="mx-auto my-auto w-full max-w-[380px] py-10">{children}</div>
        <p className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
          <Lock className="size-3.5" aria-hidden />
          {fine}
        </p>
      </section>
      <aside className="hidden flex-col justify-center overflow-hidden bg-[#131316] p-14 text-[#f3f3f1] lg:flex dark:border-l dark:bg-[#1b1b1f]" aria-hidden>
        {showcase}
      </aside>
    </div>
  );
}

export function Showcase({ title, lead, children }: { title: string; lead: string; children: React.ReactNode }) {
  return (
    <>
      <h2 className="max-w-[520px] text-[40px] leading-[1.08] font-bold tracking-[-0.035em]">{title}</h2>
      <p className="mt-2.5 mb-9 max-w-[460px] text-base text-[#a8a8b0]">{lead}</p>
      <div className="relative max-w-[540px]">{children}</div>
    </>
  );
}
