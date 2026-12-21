import { cn } from "cn";
import { siteTile } from "@/lib/links/site-color";

export function SiteTile({ url, className }: { url: string; className?: string }) {
  const { color, initial } = siteTile(url);
  return (
    <span
      className={cn("grid size-[34px] shrink-0 place-items-center rounded-[9px] text-sm font-bold text-white", className)}
      style={{ backgroundColor: color }}
      aria-hidden
    >
      {initial}
    </span>
  );
}
