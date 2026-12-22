"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { setDefaultDomainAction } from "@/app/(app)/domains/actions";
import { Button } from "@/components/ui/button";

export function SharedCard({ hostname, links, isDefault, bio }: { hostname: string; links: number; isDefault: boolean; bio: string | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <article aria-label={hostname} className="flex items-center gap-3.5 rounded-[14px] bg-surface p-4 shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)] max-sm:flex-wrap">
      <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-brand-soft text-brand">
        <svg viewBox="0 0 40 30" className="h-4 w-5" aria-hidden><circle cx="6" cy="24" r="4.2" fill="currentColor" /><path d="M6 24C10 6 28 2 33.5 20" fill="none" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" /><path d="M27.3 18.8 34 22.4l2.6-7" fill="none" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="flex flex-wrap items-center gap-2 text-[15.5px] font-bold tracking-[-0.015em]">{hostname}
          <span className="inline-flex h-[22px] items-center gap-1.5 rounded-full bg-ok/12 px-2 text-[12px] font-bold text-ok"><i className="size-1.5 rounded-full bg-current" />Always on</span>
          {isDefault && <span className="inline-flex h-[22px] items-center rounded-full bg-sunken px-2 text-[12px] font-bold text-ink-2 shadow-[inset_0_0_0_1px_var(--line-2)]">Default for new links</span>}
        </h2>
        <p className="mt-0.5 text-[12.5px] text-muted-foreground">Ruka&apos;s shared domain · {links} {links === 1 ? "link" : "links"}{bio && ` · ${bio}`}</p>
      </div>
      {!isDefault && (
        <Button variant="outline" size="sm" className="max-sm:w-full" disabled={pending} onClick={() => start(async () => {
          const r = await setDefaultDomainAction({ id: null });
          if (!r.ok) return void toast(r.error.message);
          toast(`New links will use ${hostname}`);
          router.refresh();
        })}>Use for new links</Button>
      )}
    </article>
  );
}
