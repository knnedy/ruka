import Link from "next/link";
import { Logo } from "@/components/ruka/logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "cn";

const NAV = [["#links", "Links"], ["#bio", "Link in bio"], ["#qr", "QR codes"], ["#stats", "Stats"]] as const;

export function HomeHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="sticky top-0 z-40 border-b border-transparent bg-bg/85 backdrop-blur-md supports-[backdrop-filter]:bg-bg/70">
      <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-6 px-5 md:px-9">
        <Link href="/" aria-label="Ruka home"><Logo /></Link>
        <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
          {NAV.map(([href, label]) => (
            <a key={href} href={href} className="rounded-lg px-3 py-2 text-[14px] font-medium text-ink-2 transition-colors hover:bg-sunken hover:text-ink focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">{label}</a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          {signedIn ? (
            <Link href="/links" className={buttonVariants()}>Open Ruka</Link>
          ) : (
            <>
              <Link href="/sign-in" className={cn(buttonVariants({ variant: "ghost" }), "max-[380px]:hidden")}>Sign in</Link>
              <Link href="/sign-up" className={buttonVariants()}>Get started</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
