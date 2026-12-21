import { cn } from "cn";

/** The Ruka arc: a dot, a curve and an arrowhead, from short link to destination. */
export function Arc({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 30 14"
      className={cn("h-3.5 w-[30px] shrink-0", className)}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <circle cx="3" cy="11" r="2" fill="currentColor" />
      <path d="M3 11C7 1.5 21 1.5 25.5 10" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M21.8 9.8 25.8 11l.7-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
