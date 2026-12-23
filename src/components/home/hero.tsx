import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

const ARC = "[stroke-dasharray:1] motion-safe:animate-[ruka-arc_0.9s_0.25s_cubic-bezier(0.65,0,0.35,1)_both]";
const HEAD = "motion-safe:animate-[ruka-rise_0.25s_1.05s_ease-out_both]";
const LONG = "https://www.cafezawadi.co.ke/menus/2026/winter-menu-final-v3.pdf?utm_source=instagram&utm_medium=bio";

/** A long link becomes ruka.to/winter, and the arc jumps from it to where it goes. */
export function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <section className="mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 pt-14 pb-20 md:px-9 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-14 lg:pt-20 lg:pb-20">
      <div>
        <h1 className="text-[39px] leading-[1.02] font-extrabold tracking-[-0.045em] min-[400px]:text-[42px] sm:text-[60px] lg:text-[50px] xl:text-[57px]">
          <span className="block lg:whitespace-nowrap">Make it short.</span>
          <span className="block text-ink-2/70 lg:whitespace-nowrap">See where it lands.</span>
        </h1>
        <p className="mt-6 max-w-[470px] text-[17px] leading-relaxed text-ink-2">
          Ruka turns long links into short ones, makes QR codes for anything you print, and builds your link in bio. Every click is counted, and nobody is tracked.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href={signedIn ? "/links" : "/sign-up"} className={cn(buttonVariants({ variant: "brand" }), "h-12 px-6 text-[15px]")}>{signedIn ? "Open Ruka" : "Make your first link"}</Link>
          {!signedIn && <Link href="/sign-in" className={cn(buttonVariants({ variant: "ghost" }), "h-12 px-5 text-[15px]")}>Sign in</Link>}
        </div>
        <p className="mt-6 text-[13px] text-muted-foreground"><i className="not-italic font-semibold text-ink-2">Ruka</i> is Swahili for &ldquo;jump&rdquo;.</p>
      </div>

      <div aria-label={`Example: ${LONG} becomes ruka.to/winter`} role="img" className="relative rounded-[22px] bg-surface p-5 shadow-[0_0_0_1px_var(--line),0_24px_60px_-28px_rgb(0_0_0/0.22)] sm:p-7">
        <div className="flex items-center gap-2.5 rounded-xl bg-sunken px-3.5 py-3 text-[13.5px] text-muted-foreground">
          <span className="shrink-0 font-semibold text-ink-2">Paste</span>
          <span className="truncate line-through decoration-line-2">{LONG.replace("https://", "")}</span>
        </div>

        <div className="relative mt-7 aspect-[4/3] sm:aspect-[2/1]">
          {/* One path per stage shape, drawn in the stage's own proportions so nothing stretches. */}
          <svg viewBox="0 0 400 300" className="absolute inset-0 size-full overflow-visible text-brand sm:hidden" aria-hidden>
            <path d="M110 30C220 -24 344 10 342 196" pathLength="1" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" className={ARC} />
            <path d="M329 182 342 199l14-16" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className={HEAD} />
          </svg>
          <svg viewBox="0 0 400 200" className="absolute inset-0 size-full overflow-visible text-brand max-sm:hidden" aria-hidden>
            <path d="M110 22C210 -26 334 -8 338 124" pathLength="1" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className={ARC} />
            <path d="M328 113 338 127l11-13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className={HEAD} />
          </svg>

          <div className="absolute top-0 left-0 z-10 inline-flex items-center gap-2.5 rounded-2xl bg-ink px-4 py-3 text-bg shadow-[0_10px_30px_-12px_rgb(0_0_0/0.45)]">
            <span className="size-2 rounded-full bg-brand" />
            <span className="text-[19px] font-bold tracking-[-0.02em] sm:text-[22px]"><span className="font-medium opacity-60">ruka.to/</span>winter</span>
          </div>

          <div className="absolute right-0 bottom-0 w-[min(290px,86%)] rounded-2xl bg-surface p-3.5 shadow-[0_0_0_1px_var(--line-2),0_14px_34px_-18px_rgb(0_0_0/0.3)] motion-safe:animate-[ruka-rise_0.4s_1.1s_ease-out_both]">
            <div className="flex items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-[11px] bg-[#7a4a2a] text-[17px] font-bold text-white">C</span>
              <span className="min-w-0">
                <b className="block truncate text-[14.5px] font-semibold">Winter menu · Café Zawadi</b>
                <span className="block truncate text-[12.5px] text-muted-foreground">cafezawadi.co.ke/winter-menu.pdf</span>
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t pt-5 motion-safe:animate-[ruka-rise_0.4s_1.35s_ease-out_both]">
          <Chip><b className="font-semibold text-ink">212</b> clicks this week <span className="font-semibold text-ok">+18%</span></Chip>
          <Chip><b className="font-semibold text-ink">41%</b> from Instagram</Chip>
          <Chip>Mostly <b className="font-semibold text-ink">Nairobi</b></Chip>
        </div>
      </div>
    </section>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-sunken px-3 text-[13px] text-ink-2">{children}</span>;
}
