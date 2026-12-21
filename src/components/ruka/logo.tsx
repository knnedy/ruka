import { cn } from "cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("grid size-[30px] shrink-0 place-items-center rounded-[9px] bg-brand", className)} aria-hidden>
      <svg viewBox="0 0 30 30" className="size-full">
        <circle cx="8" cy="20" r="2.6" fill="#fff" />
        <path d="M8 20C10 9 20 7 23.5 18" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        <path d="M19.6 17.2 23.8 19.2l1.4-4.4" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 text-[21px] font-extrabold tracking-[-0.04em] text-ink", className)}>
      <LogoMark />
      ruka
    </span>
  );
}
