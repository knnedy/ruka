import { cn } from "cn";

/** The jump on its own (dot, arc, arrowhead). No tile, so it never reads as a link's site icon. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 30" className={cn("h-[22px] w-[30px] shrink-0 text-brand", className)} aria-hidden>
      <circle cx="6" cy="24" r="4.2" fill="currentColor" />
      <path d="M6 24C10 6 28 2 33.5 20" fill="none" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" />
      <path d="M27.3 18.8 34 22.4l2.6-7" fill="none" stroke="currentColor" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-[7px] text-[22px] font-extrabold tracking-[-0.045em] text-ink", className)}>
      <LogoMark />
      ruka
    </span>
  );
}
