import Link from "next/link";
import {
  Clock,
  Lock,
  Pause,
  ShieldCheck,
  TriangleAlert,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "cn";
import { LogoMark } from "@/components/ruka/logo";

const ICONS = {
  lock: { icon: Lock, tone: "bg-sunken text-ink" },
  clock: { icon: Clock, tone: "bg-sunken text-ink" },
  pause: { icon: Pause, tone: "bg-sunken text-ink" },
  warn: { icon: TriangleAlert, tone: "bg-warn/12 text-warn" },
  blocked: { icon: X, tone: "bg-danger/10 text-danger" },
  check: { icon: ShieldCheck, tone: "bg-brand-soft text-brand-ink" },
} satisfies Record<string, { icon: LucideIcon; tone: string }>;

/** Shared frame for visitor-facing Link pages: one icon, one sentence, one next step. */
export function Interstitial({
  title,
  icon,
  description,
  reportSlug,
  children,
}: {
  title: string;
  icon: keyof typeof ICONS;
  description?: React.ReactNode;
  reportSlug?: string;
  children?: React.ReactNode;
}) {
  const { icon: Icon, tone } = ICONS[icon];
  return (
    <div className="flex min-h-screen flex-col bg-bg px-5">
      <main className="mx-auto my-auto w-full max-w-90 py-12 text-center">
        <div
          className={cn(
            "mx-auto mb-4 grid size-12 place-items-center rounded-[14px]",
            tone,
          )}>
          <Icon className="size-6" aria-hidden />
        </div>
        <h1 className="text-[22px] font-bold tracking-[-0.02em]">{title}</h1>
        {description && (
          <p className="mt-1.5 text-[15px] text-ink-2">{description}</p>
        )}
        {children && (
          <div className="mt-5 flex flex-col gap-3 text-left">{children}</div>
        )}
      </main>
      <footer className="flex items-center justify-center gap-1.5 pb-6 text-[12.5px] text-muted-foreground">
        <LogoMark className="size-4.5 rounded-[5px]" />
        <span>
          Short link by{" "}
          <Link href="/" className="underline-offset-2 hover:underline">
            Ruka
          </Link>
          {reportSlug && (
            <>
              {" · "}
              <a
                href={`/${reportSlug}+`}
                className="underline underline-offset-2 hover:text-ink">
                Report this link
              </a>
            </>
          )}
        </span>
      </footer>
    </div>
  );
}

/** A destination URL, set apart so visitors can read exactly where it goes. */
export function DestinationBox({
  label = "It goes to",
  url,
}: {
  label?: string;
  url: string;
}) {
  return (
    <div className="rounded-xl border bg-surface px-3 py-2.5 text-sm break-all">
      <small className="mb-0.5 block text-[12.5px] text-muted-foreground">
        {label}
      </small>
      {url}
    </div>
  );
}
