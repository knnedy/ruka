import { Check } from "lucide-react";
import { cn } from "cn";

export const card = "rounded-[14px] bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.04),0_0_0_1px_var(--line)]";
export const field = "flex h-[38px] min-w-0 items-center gap-2 rounded-[10px] bg-surface px-3 shadow-[inset_0_0_0_1px_var(--line-2)] focus-within:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_var(--sunken)]";
export const input = "min-w-0 flex-1 bg-transparent text-[14px] text-ink outline-none placeholder:text-muted-foreground";

export function Section({ id, title, lead, children }: { id: string; title: string; lead: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="mb-9 scroll-mt-5">
      <h2 id={`${id}-h`} className="text-[16px] font-bold tracking-[-0.015em]">{title}</h2>
      <p className="mt-1 mb-3.5 text-[13.5px] text-muted-foreground">{lead}</p>
      {children}
    </section>
  );
}

export function Row({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("flex items-center gap-3.5 px-4 py-3.5 [&+&]:border-t [&+&]:border-line", className)}>{children}</div>;
}

export function Label({ title, hint, children }: { title: React.ReactNode; hint?: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="min-w-0 flex-1 max-sm:basis-[calc(100%-60px)]">
      <b className="flex items-center gap-2 font-semibold">{title}{children}</b>
      {hint && <small className="mt-px block text-[12.5px] text-muted-foreground">{hint}</small>}
    </div>
  );
}

export function Saved({ show }: { show: boolean }) {
  return (
    <span aria-live="polite" className={cn("inline-flex items-center gap-1 text-[12.5px] font-semibold text-ok transition-opacity duration-200", show ? "opacity-100" : "opacity-0")}>
      {show && <><Check className="size-3.5" aria-hidden />Saved</>}
    </span>
  );
}
