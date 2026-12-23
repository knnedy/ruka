import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";
import { pageFontVariables } from "@/lib/pages/fonts";
import { HeroDemo } from "./hero-demo";

export function Hero({ signedIn }: { signedIn: boolean }) {
  return (
    <section className={cn(pageFontVariables, "mx-auto grid max-w-[1180px] grid-cols-[minmax(0,1fr)] items-center gap-12 px-5 pt-14 pb-20 md:px-9 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] xl:gap-14 lg:pt-20 lg:pb-20")}>
      <div>
        <h1 className="text-[39px] leading-[1.02] font-extrabold tracking-[-0.045em] min-[400px]:text-[42px] sm:text-[60px] lg:text-[64px] xl:text-[57px]">
          <span className="block xl:whitespace-nowrap">Make it short.</span>
          <span className="block text-ink-2/70 xl:whitespace-nowrap">See where it lands.</span>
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

      <div className="w-full max-w-[640px] xl:max-w-none"><HeroDemo /></div>
    </section>
  );
}
